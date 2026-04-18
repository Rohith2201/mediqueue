package com.mediqueue.queue;

import com.mediqueue.appointment.AppointmentStatus;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

public record QueueSnapshot(
        Long doctorId,
        LocalDate date,
        Integer averageConsultationMinutes,
        Integer delayMinutes,
        List<QueueItem> items
) {
    public record QueueItem(
            Long appointmentId,
            String patientName,
            LocalTime timeSlot,
            AppointmentStatus status,
            Integer queuePosition,
            Integer estimatedWaitMinutes
    ) {
    }
}
