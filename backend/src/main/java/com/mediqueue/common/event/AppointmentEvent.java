package com.mediqueue.common.event;

import com.mediqueue.appointment.Appointment;
import com.mediqueue.appointment.AppointmentStatus;
import org.springframework.context.ApplicationEvent;

import java.time.LocalDateTime;

/**
 * Base class for appointment-related events
 */
public abstract class AppointmentEvent extends ApplicationEvent {

    private final Appointment appointment;
    private final LocalDateTime eventTime;

    public AppointmentEvent(Object source, Appointment appointment) {
        super(source);
        this.appointment = appointment;
        this.eventTime = LocalDateTime.now();
    }

    public Appointment getAppointment() {
        return appointment;
    }

    public LocalDateTime getEventTime() {
        return eventTime;
    }

    /**
     * Appointment booked event - triggers confirmation email
     */
    public static class AppointmentBookedEvent extends AppointmentEvent {
        public AppointmentBookedEvent(Object source, Appointment appointment) {
            super(source, appointment);
        }
    }

    /**
     * Appointment started (IN_PROGRESS) - triggers consultation started email
     */
    public static class AppointmentStartedEvent extends AppointmentEvent {
        public AppointmentStartedEvent(Object source, Appointment appointment) {
            super(source, appointment);
        }
    }

    /**
     * Appointment completed - triggers completion confirmation email
     */
    public static class AppointmentCompletedEvent extends AppointmentEvent {
        public AppointmentCompletedEvent(Object source, Appointment appointment) {
            super(source, appointment);
        }
    }

    /**
     * Appointment marked as no-show - triggers no-show notification email
     */
    public static class AppointmentNoShowEvent extends AppointmentEvent {
        public AppointmentNoShowEvent(Object source, Appointment appointment) {
            super(source, appointment);
        }
    }

    /**
     * Appointment cancelled - triggers cancellation email
     */
    public static class AppointmentCancelledEvent extends AppointmentEvent {
        private final String reason;

        public AppointmentCancelledEvent(Object source, Appointment appointment, String reason) {
            super(source, appointment);
            this.reason = reason;
        }

        public String getReason() {
            return reason;
        }
    }

    /**
     * Queue position updated - triggers queue update email
     */
    public static class QueuePositionUpdatedEvent extends AppointmentEvent {
        private final int queuePosition;
        private final long estimatedWaitMinutes;

        public QueuePositionUpdatedEvent(Object source, Appointment appointment, int queuePosition, long estimatedWaitMinutes) {
            super(source, appointment);
            this.queuePosition = queuePosition;
            this.estimatedWaitMinutes = estimatedWaitMinutes;
        }

        public int getQueuePosition() {
            return queuePosition;
        }

        public long getEstimatedWaitMinutes() {
            return estimatedWaitMinutes;
        }
    }

    /**
     * Doctor delay notification - triggers delay alert email
     */
    public static class DoctorDelayNotificationEvent extends AppointmentEvent {
        private final int delayMinutes;

        public DoctorDelayNotificationEvent(Object source, Appointment appointment, int delayMinutes) {
            super(source, appointment);
            this.delayMinutes = delayMinutes;
        }

        public int getDelayMinutes() {
            return delayMinutes;
        }
    }

    /**
     * Appointment reminder - triggers reminder email (24 hours before)
     */
    public static class AppointmentReminderEvent extends AppointmentEvent {
        public AppointmentReminderEvent(Object source, Appointment appointment) {
            super(source, appointment);
        }
    }
}
