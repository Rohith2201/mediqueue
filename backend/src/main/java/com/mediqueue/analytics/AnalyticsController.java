package com.mediqueue.analytics;

import com.mediqueue.appointment.Appointment;
import com.mediqueue.appointment.AppointmentRepository;
import com.mediqueue.appointment.AppointmentStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/analytics")
@PreAuthorize("hasRole('ADMIN')")
public class AnalyticsController {

    private final AppointmentRepository appointmentRepository;

    public AnalyticsController(AppointmentRepository appointmentRepository) {
        this.appointmentRepository = appointmentRepository;
    }

    public record AnalyticsSummary(LocalDate date, long appointmentsCount, double avgWaitingMinutes) {
    }

    @GetMapping("/daily")
    public AnalyticsSummary daily(@RequestParam LocalDate date) {
        long count = appointmentRepository.countByAppointmentDate(date);

        List<Appointment> queueAppointments = appointmentRepository
                .findByDoctorIdAndAppointmentDateAndStatusInOrderByTimeSlotAsc(
                        1L,
                        date,
                        List.of(AppointmentStatus.BOOKED, AppointmentStatus.IN_PROGRESS, AppointmentStatus.COMPLETED)
                );

        double avg = queueAppointments.stream().mapToInt(a -> a.getDoctor().getAverageConsultationMinutes()).average().orElse(0.0);

        return new AnalyticsSummary(date, count, avg);
    }
}
