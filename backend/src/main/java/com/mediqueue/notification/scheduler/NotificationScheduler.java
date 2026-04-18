package com.mediqueue.notification.scheduler;

import com.mediqueue.appointment.Appointment;
import com.mediqueue.appointment.AppointmentRepository;
import com.mediqueue.appointment.AppointmentStatus;
import com.mediqueue.common.event.AppointmentEvent;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;

/**
 * Scheduler for sending reminder emails and other scheduled notifications
 */
@Component
public class NotificationScheduler {

    private static final Logger log = LoggerFactory.getLogger(NotificationScheduler.class);

    private final AppointmentRepository appointmentRepository;
    private final ApplicationEventPublisher eventPublisher;

    public NotificationScheduler(AppointmentRepository appointmentRepository,
                                ApplicationEventPublisher eventPublisher) {
        this.appointmentRepository = appointmentRepository;
        this.eventPublisher = eventPublisher;
    }

    /**
     * Send reminder emails 24 hours before appointments
     * Runs daily at 10 AM
     */
    @Scheduled(cron = "0 0 10 * * ?")
    public void sendAppointmentReminders() {
        log.info("Starting scheduled task: sendAppointmentReminders");

        try {
            // Get tomorrow's date
            LocalDate tomorrow = LocalDate.now().plusDays(1);

            // Find all appointments for tomorrow with BOOKED status
            List<Appointment> upcomingAppointments = appointmentRepository
                    .findByAppointmentDateAndStatus(tomorrow, AppointmentStatus.BOOKED);

            log.info("Found {} appointments for tomorrow", upcomingAppointments.size());

            for (Appointment appointment : upcomingAppointments) {
                try {
                    // Publish reminder event
                    eventPublisher.publishEvent(
                            new AppointmentEvent.AppointmentReminderEvent(this, appointment)
                    );
                    log.info("Reminder event published for appointment ID: {}", appointment.getId());
                } catch (Exception ex) {
                    log.error("Failed to send reminder for appointment ID: {}", appointment.getId(), ex);
                }
            }

            log.info("Completed sending {} appointment reminders", upcomingAppointments.size());
        } catch (Exception ex) {
            log.error("Error in sendAppointmentReminders scheduler", ex);
        }
    }

    /**
     * Periodically update queue positions
     * Runs every 5 minutes
     */
    @Scheduled(fixedDelay = 300000) // 5 minutes
    public void updateQueuePositions() {
        log.debug("Running queue position update task");

        try {
            LocalDate today = LocalDate.now();

            // Find all appointments for today with IN_PROGRESS status
            List<Appointment> activeAppointments = appointmentRepository
                    .findByAppointmentDateAndStatus(today, AppointmentStatus.IN_PROGRESS);

            log.debug("Found {} active appointments for today", activeAppointments.size());

            // For each active appointment, publish queue update event
            for (Appointment appointment : activeAppointments) {
                try {
                    // Calculate queue position (simplified - in production, use QueueService)
                    int queuePosition = calculateQueuePosition(appointment);
                    long estimatedWait = calculateEstimatedWait(appointment);

                    if (queuePosition > 0) {
                        eventPublisher.publishEvent(
                                new AppointmentEvent.QueuePositionUpdatedEvent(
                                        this,
                                        appointment,
                                        queuePosition,
                                        estimatedWait
                                )
                        );
                    }
                } catch (Exception ex) {
                    log.error("Failed to update queue for appointment ID: {}", appointment.getId(), ex);
                }
            }
        } catch (Exception ex) {
            log.error("Error in updateQueuePositions scheduler", ex);
        }
    }

    /**
     * Clean up old appointments (mark as auto-cancelled if no-show after 2 hours)
     * Runs every hour
     */
    @Scheduled(fixedDelay = 3600000) // 1 hour
    public void cleanupOldAppointments() {
        log.debug("Running cleanup old appointments task");

        try {
            LocalDateTime twoHoursAgo = LocalDateTime.now().minusHours(2);

            // Find all BOOKED appointments that were supposed to start more than 2 hours ago
            List<Appointment> oldAppointments = appointmentRepository
                    .findByStatusAndAppointmentDateBefore(
                            AppointmentStatus.BOOKED,
                            LocalDate.now()
                    );

            log.debug("Found {} old appointments eligible for cleanup", oldAppointments.size());

            for (Appointment appointment : oldAppointments) {
                try {
                    // Check if appointment time + buffer has passed
                    LocalDateTime appointmentEnd = LocalDateTime.of(
                            appointment.getAppointmentDate(),
                            appointment.getTimeSlot().plusHours(2)
                    );

                    if (appointmentEnd.isBefore(twoHoursAgo)) {
                        log.info("Auto-marking appointment ID: {} as no-show", appointment.getId());
                        appointment.setStatus(AppointmentStatus.NO_SHOW);
                        appointmentRepository.save(appointment);

                        eventPublisher.publishEvent(
                                new AppointmentEvent.AppointmentNoShowEvent(this, appointment)
                        );
                    }
                } catch (Exception ex) {
                    log.error("Failed to cleanup appointment ID: {}", appointment.getId(), ex);
                }
            }
        } catch (Exception ex) {
            log.error("Error in cleanupOldAppointments scheduler", ex);
        }
    }

    /**
     * Calculate queue position for an appointment
     * This is a simplified version - in production, use QueueService
     */
    private int calculateQueuePosition(Appointment appointment) {
        return 1; // Placeholder
    }

    /**
     * Calculate estimated wait time in minutes
     * This is a simplified version - in production, use QueueService
     */
    private long calculateEstimatedWait(Appointment appointment) {
        return 15; // Placeholder: 15 minutes
    }
}
