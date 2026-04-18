package com.mediqueue.doctor;

import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;

public interface DoctorAvailabilityRepository extends JpaRepository<DoctorAvailabilitySlot, Long> {
    List<DoctorAvailabilitySlot> findByDoctorIdAndAvailableDateOrderByStartTimeAsc(Long doctorId, LocalDate availableDate);

    void deleteByDoctorIdAndAvailableDate(Long doctorId, LocalDate availableDate);
}
