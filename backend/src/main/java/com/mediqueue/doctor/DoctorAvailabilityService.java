package com.mediqueue.doctor;

import jakarta.persistence.EntityNotFoundException;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

@Service
public class DoctorAvailabilityService {

    private final DoctorRepository doctorRepository;
    private final DoctorAvailabilityRepository doctorAvailabilityRepository;

    public DoctorAvailabilityService(DoctorRepository doctorRepository,
                                     DoctorAvailabilityRepository doctorAvailabilityRepository) {
        this.doctorRepository = doctorRepository;
        this.doctorAvailabilityRepository = doctorAvailabilityRepository;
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
