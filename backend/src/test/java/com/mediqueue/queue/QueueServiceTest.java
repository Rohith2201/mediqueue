package com.mediqueue.queue;

import com.mediqueue.appointment.Appointment;
import com.mediqueue.appointment.AppointmentRepository;
import com.mediqueue.appointment.AppointmentStatus;
import com.mediqueue.auth.User;
import com.mediqueue.doctor.Doctor;
import com.mediqueue.doctor.DoctorRepository;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.data.redis.core.ValueOperations;
import org.springframework.messaging.simp.SimpMessagingTemplate;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;

class QueueServiceTest {

    @SuppressWarnings("unchecked")
    @Test
    void shouldCalculateEstimatedWaitTime() {
        AppointmentRepository appointmentRepository = Mockito.mock(AppointmentRepository.class);
        DoctorRepository doctorRepository = Mockito.mock(DoctorRepository.class);
        RedisTemplate<String, Object> redisTemplate = Mockito.mock(RedisTemplate.class);
        ValueOperations<String, Object> valueOperations = Mockito.mock(ValueOperations.class);
        SimpMessagingTemplate messagingTemplate = Mockito.mock(SimpMessagingTemplate.class);

        Mockito.when(redisTemplate.opsForValue()).thenReturn(valueOperations);

        Doctor doctor = new Doctor();
        doctor.setId(1L);
        doctor.setAverageConsultationMinutes(20);
        doctor.setDelayMinutes(10);
        Mockito.when(doctorRepository.findById(1L)).thenReturn(Optional.of(doctor));

        User p1 = new User();
        p1.setFullName("Patient 1");
        User p2 = new User();
        p2.setFullName("Patient 2");

        Appointment a1 = new Appointment();
        a1.setId(100L);
        a1.setPatient(p1);
        a1.setStatus(AppointmentStatus.BOOKED);
        a1.setTimeSlot(LocalTime.of(9, 0));

        Appointment a2 = new Appointment();
        a2.setId(101L);
        a2.setPatient(p2);
        a2.setStatus(AppointmentStatus.BOOKED);
        a2.setTimeSlot(LocalTime.of(9, 30));

        Mockito.when(appointmentRepository.findByDoctorIdAndAppointmentDateAndStatusInOrderByTimeSlotAsc(
                Mockito.eq(1L),
                Mockito.any(LocalDate.class),
                Mockito.anyList()
        )).thenReturn(List.of(a1, a2));

        QueueService service = new QueueService(appointmentRepository, doctorRepository, redisTemplate, messagingTemplate);

        QueueSnapshot snapshot = service.buildAndCacheSnapshot(1L, LocalDate.now());

        assertEquals(10, snapshot.items().get(0).estimatedWaitMinutes());
        assertEquals(30, snapshot.items().get(1).estimatedWaitMinutes());
    }
}
