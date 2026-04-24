package com.mediqueue.doctor;

import com.mediqueue.appointment.Appointment;
import com.mediqueue.appointment.AppointmentRepository;
import com.mediqueue.appointment.AppointmentSlotHoldRepository;
import com.mediqueue.appointment.AppointmentStatus;
import jakarta.persistence.EntityNotFoundException;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.Instant;
import java.time.LocalTime;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;

@Service
public class DoctorAvailabilityService {

    private final DoctorRepository doctorRepository;
    private final DoctorAvailabilityRepository doctorAvailabilityRepository;
    private final AppointmentRepository appointmentRepository;
    private final AppointmentSlotHoldRepository appointmentSlotHoldRepository;

    public DoctorAvailabilityService(DoctorRepository doctorRepository,
                                     DoctorAvailabilityRepository doctorAvailabilityRepository,
                                     AppointmentRepository appointmentRepository,
                                     AppointmentSlotHoldRepository appointmentSlotHoldRepository) {
        this.doctorRepository = doctorRepository;
        this.doctorAvailabilityRepository = doctorAvailabilityRepository;
        this.appointmentRepository = appointmentRepository;
        this.appointmentSlotHoldRepository = appointmentSlotHoldRepository;
    }

    public record AvailabilitySlotRequest(@NotNull LocalTime startTime, @NotNull LocalTime endTime) {
    }

    public record AvailabilitySlotDto(LocalTime startTime, LocalTime endTime) {
    }

    public List<AvailabilitySlotDto> getAvailability(Long doctorId, LocalDate date) {
        return doctorAvailabilityRepository.findByDoctorIdAndAvailableDateOrderByStartTimeAsc(doctorId, date)
                .stream()
                .map(slot -> new AvailabilitySlotDto(slot.getStartTime(), slot.getEndTime()))
                .toList();
    }

        public List<LocalTime> getAvailableTimeSlots(Long doctorId, LocalDate date) {
        Doctor doctor = doctorRepository.findById(doctorId)
            .orElseThrow(() -> new EntityNotFoundException("Doctor not found"));

        int intervalMinutes = Math.max(5, doctor.getAverageConsultationMinutes() == null ? 15 : doctor.getAverageConsultationMinutes());
        List<DoctorAvailabilitySlot> availabilityRanges = doctorAvailabilityRepository
            .findByDoctorIdAndAvailableDateOrderByStartTimeAsc(doctorId, date);

        if (availabilityRanges.isEmpty()) {
            return List.of();
        }

        Set<LocalTime> candidates = new LinkedHashSet<>();
        for (DoctorAvailabilitySlot range : availabilityRanges) {
            LocalTime current = range.getStartTime();
            while (current.isBefore(range.getEndTime())) {
            candidates.add(current);
            current = current.plusMinutes(intervalMinutes);
            }
        }

        Set<LocalTime> occupied = appointmentRepository
            .findByDoctorIdAndAppointmentDateAndStatusInOrderByTimeSlotAsc(
                doctorId,
                date,
                List.of(AppointmentStatus.BOOKED, AppointmentStatus.IN_PROGRESS)
            )
            .stream()
            .map(Appointment::getTimeSlot)
            .collect(java.util.stream.Collectors.toSet());

        Set<LocalTime> held = appointmentSlotHoldRepository
                .findByDoctorIdAndAppointmentDateAndExpiresAtAfter(doctorId, date, Instant.now())
                .stream()
                .map(hold -> hold.getTimeSlot())
                .collect(java.util.stream.Collectors.toSet());

        return candidates.stream()
            .filter(slot -> !occupied.contains(slot) && !held.contains(slot))
            .toList();
        }

    @Transactional
    public List<AvailabilitySlotDto> replaceAvailability(Long doctorId,
                                                         LocalDate date,
                                                         @Valid List<AvailabilitySlotRequest> slots) {
        Doctor doctor = doctorRepository.findById(doctorId)
                .orElseThrow(() -> new EntityNotFoundException("Doctor not found"));

        for (AvailabilitySlotRequest slot : slots) {
            if (!slot.startTime().isBefore(slot.endTime())) {
                throw new IllegalArgumentException("Each availability range must have startTime earlier than endTime");
            }
        }

        doctorAvailabilityRepository.deleteByDoctorIdAndAvailableDate(doctorId, date);

        List<DoctorAvailabilitySlot> entities = slots.stream().map(slot -> {
            DoctorAvailabilitySlot entity = new DoctorAvailabilitySlot();
            entity.setDoctor(doctor);
            entity.setAvailableDate(date);
            entity.setStartTime(slot.startTime());
            entity.setEndTime(slot.endTime());
            return entity;
        }).toList();

        doctorAvailabilityRepository.saveAll(entities);
        return getAvailability(doctorId, date);
    }

    public boolean isTimeBookable(Long doctorId, LocalDate date, LocalTime time) {
        List<DoctorAvailabilitySlot> slots = doctorAvailabilityRepository.findByDoctorIdAndAvailableDateOrderByStartTimeAsc(doctorId, date);
        if (slots.isEmpty()) {
            return true;
        }

        return slots.stream().anyMatch(slot -> !time.isBefore(slot.getStartTime()) && time.isBefore(slot.getEndTime()));
    }
}
