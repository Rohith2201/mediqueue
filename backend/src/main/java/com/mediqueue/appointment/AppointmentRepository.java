package com.mediqueue.appointment;

import com.mediqueue.auth.User;
import com.mediqueue.doctor.Doctor;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

public interface AppointmentRepository extends JpaRepository<Appointment, Long> {
    List<Appointment> findByPatientOrderByAppointmentDateDescTimeSlotDesc(User patient);

    List<Appointment> findByDoctorAndAppointmentDateOrderByTimeSlotAsc(Doctor doctor, LocalDate date);

    List<Appointment> findByDoctorIdAndAppointmentDateAndStatusInOrderByTimeSlotAsc(
            Long doctorId,
            LocalDate date,
            List<AppointmentStatus> statuses
    );

    boolean existsByDoctorAndAppointmentDateAndTimeSlot(Doctor doctor, LocalDate date, LocalTime timeSlot);

    long countByAppointmentDate(LocalDate appointmentDate);

    List<Appointment> findByAppointmentDateAndStatus(LocalDate appointmentDate, AppointmentStatus status);

    List<Appointment> findByStatusAndAppointmentDateBefore(AppointmentStatus status, LocalDate date);
}
