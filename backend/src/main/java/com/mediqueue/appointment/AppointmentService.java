package com.mediqueue.appointment;

import com.mediqueue.auth.User;
import com.mediqueue.auth.UserRepository;
import com.mediqueue.common.event.AppointmentEvent;
import com.mediqueue.doctor.DoctorAvailabilityService;
import com.mediqueue.doctor.Doctor;
import com.mediqueue.doctor.DoctorRepository;
import com.mediqueue.notification.NotificationService;
import com.mediqueue.queue.QueueService;
import jakarta.persistence.EntityNotFoundException;
import jakarta.validation.constraints.NotNull;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

@Service
public class AppointmentService {

    private final AppointmentRepository appointmentRepository;
    private final DoctorRepository doctorRepository;
    private final DoctorAvailabilityService doctorAvailabilityService;
    private final UserRepository userRepository;
    private final QueueService queueService;
    private final NotificationService notificationService;
    private final ApplicationEventPublisher eventPublisher;

    public AppointmentService(AppointmentRepository appointmentRepository,
                              DoctorRepository doctorRepository,
                              DoctorAvailabilityService doctorAvailabilityService,
                              UserRepository userRepository,
                              QueueService queueService,
                              NotificationService notificationService,
                              ApplicationEventPublisher eventPublisher) {
        this.appointmentRepository = appointmentRepository;
        this.doctorRepository = doctorRepository;
        this.doctorAvailabilityService = doctorAvailabilityService;
        this.userRepository = userRepository;
        this.queueService = queueService;
        this.notificationService = notificationService;
        this.eventPublisher = eventPublisher;
    }

    public record BookAppointmentRequest(@NotNull Long doctorId, @NotNull LocalDate appointmentDate, @NotNull LocalTime timeSlot) {
    }

    @Transactional
    public Appointment book(BookAppointmentRequest request, Authentication authentication) {
        User patient = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new EntityNotFoundException("Patient user not found"));

        Doctor doctor = doctorRepository.findById(request.doctorId())
                .orElseThrow(() -> new EntityNotFoundException("Doctor not found"));

        boolean occupied = appointmentRepository.existsByDoctorAndAppointmentDateAndTimeSlot(
                doctor,
                request.appointmentDate(),
                request.timeSlot()
        );
        if (occupied) {
            throw new IllegalArgumentException("Selected slot is already booked");
        }

                boolean bookable = doctorAvailabilityService.isTimeBookable(doctor.getId(), request.appointmentDate(), request.timeSlot());
                if (!bookable) {
                        throw new IllegalArgumentException("Selected time is outside doctor's availability for that date");
                }

        Appointment appointment = new Appointment();
        appointment.setPatient(patient);
        appointment.setDoctor(doctor);
        appointment.setAppointmentDate(request.appointmentDate());
        appointment.setTimeSlot(request.timeSlot());
        appointment.setStatus(AppointmentStatus.BOOKED);

        Appointment saved = appointmentRepository.save(appointment);
        queueService.buildAndCacheSnapshot(doctor.getId(), request.appointmentDate());
        notificationService.sendAppointmentBooked(
                patient.getEmail(),
                "Your appointment is confirmed with Dr. " + doctor.getName() + " on " + request.appointmentDate() + " at " + request.timeSlot()
        );
        // Publish appointment booked event
        eventPublisher.publishEvent(new AppointmentEvent.AppointmentBookedEvent(this, saved));
        return saved;
    }

    public List<Appointment> patientHistory(Authentication authentication) {
        User patient = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new EntityNotFoundException("Patient user not found"));
        return appointmentRepository.findByPatientOrderByAppointmentDateDescTimeSlotDesc(patient);
    }

    public List<Appointment> doctorDaily(Long doctorId, LocalDate date) {
        Doctor doctor = doctorRepository.findById(doctorId)
                .orElseThrow(() -> new EntityNotFoundException("Doctor not found"));
        return appointmentRepository.findByDoctorAndAppointmentDateOrderByTimeSlotAsc(doctor, date);
    }

    @Transactional
    public Appointment updateStatus(Long appointmentId, AppointmentStatus status) {
        Appointment appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new EntityNotFoundException("Appointment not found"));
        
        AppointmentStatus oldStatus = appointment.getStatus();
        appointment.setStatus(status);
        Appointment saved = appointmentRepository.save(appointment);
        queueService.buildAndCacheSnapshot(saved.getDoctor().getId(), saved.getAppointmentDate());
        
        // Publish status-specific events
        switch (status) {
            case IN_PROGRESS:
                eventPublisher.publishEvent(new AppointmentEvent.AppointmentStartedEvent(this, saved));
                break;
            case COMPLETED:
                eventPublisher.publishEvent(new AppointmentEvent.AppointmentCompletedEvent(this, saved));
                break;
            case NO_SHOW:
                eventPublisher.publishEvent(new AppointmentEvent.AppointmentNoShowEvent(this, saved));
                break;
            case CANCELLED:
                eventPublisher.publishEvent(new AppointmentEvent.AppointmentCancelledEvent(this, saved, "Appointment cancelled by system"));
                break;
            default:
                break;
        }
        
        return saved;
    }

    public List<Appointment> getAllAppointments() {
        return appointmentRepository.findAll();
    }

    @Transactional
    public void deleteAppointment(Long appointmentId) {
        Appointment appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new EntityNotFoundException("Appointment not found"));
        
        // Publish cancellation event before deleting
        eventPublisher.publishEvent(new AppointmentEvent.AppointmentCancelledEvent(this, appointment, "Appointment deleted by admin"));
        
        appointmentRepository.deleteById(appointmentId);
        queueService.buildAndCacheSnapshot(appointment.getDoctor().getId(), appointment.getAppointmentDate());
    }
}
