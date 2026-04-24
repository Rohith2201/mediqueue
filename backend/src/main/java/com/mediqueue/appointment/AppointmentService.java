package com.mediqueue.appointment;

import com.mediqueue.auth.User;
import com.mediqueue.auth.UserRepository;
import com.mediqueue.common.event.AppointmentEvent;
import com.mediqueue.doctor.DoctorAvailabilityService;
import com.mediqueue.doctor.Doctor;
import com.mediqueue.doctor.DoctorRepository;
import com.mediqueue.notification.NotificationService;
import com.mediqueue.queue.QueueService;
import com.mediqueue.common.Role;
import jakarta.persistence.EntityNotFoundException;
import jakarta.validation.constraints.NotNull;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;

@Service
public class AppointmentService {

    private final AppointmentRepository appointmentRepository;
    private final AppointmentSlotHoldRepository appointmentSlotHoldRepository;
    private final DoctorRepository doctorRepository;
    private final DoctorAvailabilityService doctorAvailabilityService;
    private final UserRepository userRepository;
    private final QueueService queueService;
    private final NotificationService notificationService;
    private final ApplicationEventPublisher eventPublisher;

    public AppointmentService(AppointmentRepository appointmentRepository,
                              AppointmentSlotHoldRepository appointmentSlotHoldRepository,
                              DoctorRepository doctorRepository,
                              DoctorAvailabilityService doctorAvailabilityService,
                              UserRepository userRepository,
                              QueueService queueService,
                              NotificationService notificationService,
                              ApplicationEventPublisher eventPublisher) {
        this.appointmentRepository = appointmentRepository;
        this.appointmentSlotHoldRepository = appointmentSlotHoldRepository;
        this.doctorRepository = doctorRepository;
        this.doctorAvailabilityService = doctorAvailabilityService;
        this.userRepository = userRepository;
        this.queueService = queueService;
        this.notificationService = notificationService;
        this.eventPublisher = eventPublisher;
    }

    public record BookAppointmentRequest(@NotNull Long doctorId, @NotNull LocalDate appointmentDate, @NotNull LocalTime timeSlot) {
    }

        public record HoldSlotRequest(@NotNull Long doctorId, @NotNull LocalDate appointmentDate, @NotNull LocalTime timeSlot) {
        }

        public record SlotHoldDto(Long doctorId, LocalDate appointmentDate, LocalTime timeSlot, Instant expiresAt) {
        }

        public record RebookSlotOptionDto(LocalDate appointmentDate, LocalTime timeSlot) {
        }

        public record RebookOptionsDto(Long doctorId, String doctorName, List<RebookSlotOptionDto> options) {
        }

        private static final long HOLD_MINUTES = 3;
        private static final int REBOOK_LOOKAHEAD_DAYS = 14;
        private static final int REBOOK_OPTIONS_LIMIT = 6;

        @Transactional
        public SlotHoldDto holdSlot(HoldSlotRequest request, Authentication authentication) {
        Instant now = Instant.now();
        appointmentSlotHoldRepository.deleteByExpiresAtBefore(now);

        User patient = userRepository.findByEmail(authentication.getName())
            .orElseThrow(() -> new EntityNotFoundException("Patient user not found"));

        Doctor doctor = doctorRepository.findById(request.doctorId())
            .orElseThrow(() -> new EntityNotFoundException("Doctor not found"));

        boolean bookable = doctorAvailabilityService.isTimeBookable(doctor.getId(), request.appointmentDate(), request.timeSlot());
        if (!bookable) {
            throw new IllegalArgumentException("Selected time is outside doctor's availability for that date");
        }

        boolean occupied = appointmentRepository.existsByDoctorAndAppointmentDateAndTimeSlot(
            doctor,
            request.appointmentDate(),
            request.timeSlot()
        );
        if (occupied) {
            throw new IllegalArgumentException("Selected slot is already booked");
        }

        appointmentSlotHoldRepository.findByPatientIdAndExpiresAtAfter(patient.getId(), now)
            .forEach(appointmentSlotHoldRepository::delete);

        AppointmentSlotHold activeHold = appointmentSlotHoldRepository
            .findFirstByDoctorIdAndAppointmentDateAndTimeSlotAndExpiresAtAfter(
                request.doctorId(),
                request.appointmentDate(),
                request.timeSlot(),
                now
            )
            .orElse(null);

        if (activeHold != null && !activeHold.getPatient().getId().equals(patient.getId())) {
            throw new IllegalArgumentException("Selected slot is currently held by another patient");
        }

        AppointmentSlotHold hold = activeHold == null ? new AppointmentSlotHold() : activeHold;
        hold.setPatient(patient);
        hold.setDoctor(doctor);
        hold.setAppointmentDate(request.appointmentDate());
        hold.setTimeSlot(request.timeSlot());
        hold.setExpiresAt(now.plus(HOLD_MINUTES, ChronoUnit.MINUTES));

        AppointmentSlotHold saved = appointmentSlotHoldRepository.save(hold);
        return new SlotHoldDto(saved.getDoctor().getId(), saved.getAppointmentDate(), saved.getTimeSlot(), saved.getExpiresAt());
        }

    @Transactional
    public Appointment book(BookAppointmentRequest request, Authentication authentication) {
        Instant now = Instant.now();
        appointmentSlotHoldRepository.deleteByExpiresAtBefore(now);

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

        AppointmentSlotHold hold = appointmentSlotHoldRepository
            .findFirstByDoctorIdAndAppointmentDateAndTimeSlotAndExpiresAtAfter(
                doctor.getId(),
                request.appointmentDate(),
                request.timeSlot(),
                now
            )
            .orElse(null);
        if (hold != null && !hold.getPatient().getId().equals(patient.getId())) {
            throw new IllegalArgumentException("Selected slot is currently held by another patient");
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
        appointmentSlotHoldRepository.deleteByDoctorIdAndAppointmentDateAndTimeSlot(
            doctor.getId(),
            request.appointmentDate(),
            request.timeSlot()
        );
        queueService.buildAndCacheSnapshot(doctor.getId(), request.appointmentDate());
        notificationService.sendAppointmentBooked(
                patient.getEmail(),
                "Your appointment is confirmed with Dr. " + doctor.getName() + " on " + request.appointmentDate() + " at " + request.timeSlot()
        );
        // Publish appointment booked event
        eventPublisher.publishEvent(new AppointmentEvent.AppointmentBookedEvent(this, saved));
        return saved;
    }

    public RebookOptionsDto getRebookOptions(Long appointmentId, Authentication authentication) {
        User patient = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new EntityNotFoundException("Patient user not found"));

        Appointment source = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new EntityNotFoundException("Appointment not found"));

        if (!source.getPatient().getId().equals(patient.getId()) && patient.getRole() != Role.ADMIN) {
            throw new AccessDeniedException("You can only rebook your own appointment");
        }

        if (source.getStatus() != AppointmentStatus.CANCELLED && source.getStatus() != AppointmentStatus.NO_SHOW) {
            throw new IllegalArgumentException("Rebooking is only available for cancelled or no-show appointments");
        }

        LocalDate startDate = LocalDate.now();
        List<RebookSlotOptionDto> options = new ArrayList<>();

        for (int offset = 0; offset < REBOOK_LOOKAHEAD_DAYS && options.size() < REBOOK_OPTIONS_LIMIT; offset++) {
            LocalDate date = startDate.plusDays(offset);
            List<LocalTime> times = doctorAvailabilityService.getAvailableTimeSlots(source.getDoctor().getId(), date);
            for (LocalTime time : times) {
                options.add(new RebookSlotOptionDto(date, time));
                if (options.size() >= REBOOK_OPTIONS_LIMIT) {
                    break;
                }
            }
        }

        return new RebookOptionsDto(source.getDoctor().getId(), source.getDoctor().getName(), options);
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
