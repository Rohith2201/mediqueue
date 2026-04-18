package com.mediqueue.queue;

import com.mediqueue.appointment.Appointment;
import com.mediqueue.appointment.AppointmentRepository;
import com.mediqueue.appointment.AppointmentStatus;
import com.mediqueue.doctor.Doctor;
import com.mediqueue.doctor.DoctorRepository;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Service
public class QueueService {

    private static final Logger log = LoggerFactory.getLogger(QueueService.class);

    private final AppointmentRepository appointmentRepository;
    private final DoctorRepository doctorRepository;
    private final RedisTemplate<String, Object> redisTemplate;
    private final SimpMessagingTemplate messagingTemplate;

    public QueueService(AppointmentRepository appointmentRepository,
                        DoctorRepository doctorRepository,
                        RedisTemplate<String, Object> redisTemplate,
                        SimpMessagingTemplate messagingTemplate) {
        this.appointmentRepository = appointmentRepository;
        this.doctorRepository = doctorRepository;
        this.redisTemplate = redisTemplate;
        this.messagingTemplate = messagingTemplate;
    }

    public QueueSnapshot buildAndCacheSnapshot(Long doctorId, LocalDate date) {
        Doctor doctor = doctorRepository.findById(doctorId)
                .orElseThrow(() -> new EntityNotFoundException("Doctor not found"));

        List<Appointment> appointments = appointmentRepository.findByDoctorIdAndAppointmentDateAndStatusInOrderByTimeSlotAsc(
                doctorId,
                date,
                List.of(AppointmentStatus.BOOKED, AppointmentStatus.IN_PROGRESS)
        );

        List<QueueSnapshot.QueueItem> items = new ArrayList<>();
        int position = 1;

        for (Appointment appointment : appointments) {
            int estimatedWait = Math.max(0, ((position - 1) * doctor.getAverageConsultationMinutes()) + doctor.getDelayMinutes());
            items.add(new QueueSnapshot.QueueItem(
                    appointment.getId(),
                    appointment.getPatient().getFullName(),
                    appointment.getTimeSlot(),
                    appointment.getStatus(),
                    position,
                    estimatedWait
            ));
            position++;
        }

        QueueSnapshot snapshot = new QueueSnapshot(
                doctorId,
                date,
                doctor.getAverageConsultationMinutes(),
                doctor.getDelayMinutes(),
                items
        );

        String key = key(doctorId, date);
        try {
            redisTemplate.opsForValue().set(key, snapshot);
        } catch (RuntimeException ex) {
            log.warn("Queue cache write skipped for doctor {} on {}: {}", doctorId, date, ex.getMessage());
        }

        try {
            messagingTemplate.convertAndSend("/topic/queue/" + doctorId, snapshot);
        } catch (RuntimeException ex) {
            log.warn("Queue broadcast skipped for doctor {} on {}: {}", doctorId, date, ex.getMessage());
        }

        return snapshot;
    }

    public QueueSnapshot getSnapshot(Long doctorId, LocalDate date) {
        String key = key(doctorId, date);
        try {
            Object cached = redisTemplate.opsForValue().get(key);
            if (cached instanceof QueueSnapshot snapshot) {
                return snapshot;
            }
        } catch (RuntimeException ex) {
            log.warn("Queue cache read skipped for doctor {} on {}: {}", doctorId, date, ex.getMessage());
        }

        return buildAndCacheSnapshot(doctorId, date);
    }

    public Integer getPatientPosition(Long doctorId, LocalDate date, Long appointmentId) {
        QueueSnapshot snapshot = getSnapshot(doctorId, date);
        return snapshot.items().stream()
                .filter(item -> item.appointmentId().equals(appointmentId))
                .map(QueueSnapshot.QueueItem::queuePosition)
                .findFirst()
                .orElse(null);
    }

    private String key(Long doctorId, LocalDate date) {
        return "queue:" + doctorId + ":" + date;
    }
}
