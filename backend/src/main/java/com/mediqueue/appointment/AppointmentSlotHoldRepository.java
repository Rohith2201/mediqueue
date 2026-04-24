package com.mediqueue.appointment;

import org.springframework.data.jpa.repository.JpaRepository;

import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Optional;

public interface AppointmentSlotHoldRepository extends JpaRepository<AppointmentSlotHold, Long> {
    Optional<AppointmentSlotHold> findFirstByDoctorIdAndAppointmentDateAndTimeSlotAndExpiresAtAfter(
            Long doctorId,
            LocalDate appointmentDate,
            LocalTime timeSlot,
            Instant now
    );

    List<AppointmentSlotHold> findByDoctorIdAndAppointmentDateAndExpiresAtAfter(
            Long doctorId,
            LocalDate appointmentDate,
            Instant now
    );

    List<AppointmentSlotHold> findByPatientIdAndExpiresAtAfter(Long patientId, Instant now);

    void deleteByExpiresAtBefore(Instant now);

    void deleteByDoctorIdAndAppointmentDateAndTimeSlot(Long doctorId, LocalDate appointmentDate, LocalTime timeSlot);
}
