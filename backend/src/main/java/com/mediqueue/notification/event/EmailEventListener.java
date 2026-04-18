package com.mediqueue.notification.event;

import com.mediqueue.appointment.Appointment;
import com.mediqueue.common.event.AppointmentEvent;
import com.mediqueue.doctor.Doctor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;

/**
 * Email event listener that sends emails triggered by appointment events
 */
@Component
public class EmailEventListener {

    private static final Logger log = LoggerFactory.getLogger(EmailEventListener.class);

    private final EmailService emailService;

    public EmailEventListener(EmailService emailService) {
        this.emailService = emailService;
    }

    /**
     * Listen to appointment booked event and send confirmation email
     */
    @EventListener
    public void onAppointmentBooked(AppointmentEvent.AppointmentBookedEvent event) {
        try {
            Appointment appointment = event.getAppointment();
            String patientEmail = appointment.getPatient().getEmail();
            String patientName = appointment.getPatient().getFullName();
            Doctor doctor = appointment.getDoctor();

            String subject = "MediQueue Appointment Confirmation";
            String htmlContent = EmailTemplates.appointmentConfirmation(
                    patientName,
                    doctor.getName(),
                    doctor.getSpecialty(),
                    appointment.getAppointmentDate().toString(),
                    appointment.getTimeSlot().toString()
            );

            emailService.sendHtmlEmail(patientEmail, subject, htmlContent);
            log.info("Appointment booked email sent to: {}", patientEmail);
        } catch (Exception ex) {
            log.error("Failed to send appointment booked email", ex);
        }
    }

    /**
     * Listen to appointment started event and send consultation started email
     */
    @EventListener
    public void onAppointmentStarted(AppointmentEvent.AppointmentStartedEvent event) {
        try {
            Appointment appointment = event.getAppointment();
            String patientEmail = appointment.getPatient().getEmail();
            String patientName = appointment.getPatient().getFullName();
            Doctor doctor = appointment.getDoctor();

            String subject = "Your Consultation Has Started - MediQueue";
            String htmlContent = EmailTemplates.consultationStarted(
                    patientName,
                    doctor.getName(),
                    doctor.getSpecialty()
            );

            emailService.sendHtmlEmail(patientEmail, subject, htmlContent);
            log.info("Appointment started email sent to: {}", patientEmail);
        } catch (Exception ex) {
            log.error("Failed to send appointment started email", ex);
        }
    }

    /**
     * Listen to appointment completed event and send completion confirmation email
     */
    @EventListener
    public void onAppointmentCompleted(AppointmentEvent.AppointmentCompletedEvent event) {
        try {
            Appointment appointment = event.getAppointment();
            String patientEmail = appointment.getPatient().getEmail();
            String patientName = appointment.getPatient().getFullName();
            Doctor doctor = appointment.getDoctor();

            String subject = "Appointment Completed - Thank You";
            String htmlContent = EmailTemplates.appointmentCompleted(
                    patientName,
                    doctor.getName(),
                    appointment.getAppointmentDate().toString()
            );

            emailService.sendHtmlEmail(patientEmail, subject, htmlContent);
            log.info("Appointment completed email sent to: {}", patientEmail);
        } catch (Exception ex) {
            log.error("Failed to send appointment completed email", ex);
        }
    }

    /**
     * Listen to no-show event and send no-show notification email
     */
    @EventListener
    public void onAppointmentNoShow(AppointmentEvent.AppointmentNoShowEvent event) {
        try {
            Appointment appointment = event.getAppointment();
            String patientEmail = appointment.getPatient().getEmail();
            String patientName = appointment.getPatient().getFullName();
            Doctor doctor = appointment.getDoctor();

            String subject = "Missed Appointment - MediQueue";
            String htmlContent = EmailTemplates.appointmentNoShow(
                    patientName,
                    doctor.getName(),
                    appointment.getAppointmentDate().toString(),
                    appointment.getTimeSlot().toString()
            );

            emailService.sendHtmlEmail(patientEmail, subject, htmlContent);
            log.info("No-show email sent to: {}", patientEmail);
        } catch (Exception ex) {
            log.error("Failed to send no-show email", ex);
        }
    }

    /**
     * Listen to cancellation event and send cancellation email
     */
    @EventListener
    public void onAppointmentCancelled(AppointmentEvent.AppointmentCancelledEvent event) {
        try {
            Appointment appointment = event.getAppointment();
            String patientEmail = appointment.getPatient().getEmail();
            String patientName = appointment.getPatient().getFullName();
            Doctor doctor = appointment.getDoctor();
            String reason = event.getReason();

            String subject = "Appointment Cancelled - MediQueue";
            String htmlContent = EmailTemplates.appointmentCancelled(
                    patientName,
                    doctor.getName(),
                    appointment.getAppointmentDate().toString(),
                    appointment.getTimeSlot().toString(),
                    reason
            );

            emailService.sendHtmlEmail(patientEmail, subject, htmlContent);
            log.info("Cancellation email sent to: {}", patientEmail);
        } catch (Exception ex) {
            log.error("Failed to send cancellation email", ex);
        }
    }

    /**
     * Listen to queue position updated event and send queue update email
     */
    @EventListener
    public void onQueuePositionUpdated(AppointmentEvent.QueuePositionUpdatedEvent event) {
        try {
            Appointment appointment = event.getAppointment();
            String patientEmail = appointment.getPatient().getEmail();
            String patientName = appointment.getPatient().getFullName();
            Doctor doctor = appointment.getDoctor();
            int queuePosition = event.getQueuePosition();
            long estimatedWait = event.getEstimatedWaitMinutes();

            String subject = "Queue Position Update - MediQueue";
            String htmlContent = EmailTemplates.queuePositionUpdate(
                    patientName,
                    doctor.getName(),
                    queuePosition,
                    estimatedWait
            );

            emailService.sendHtmlEmail(patientEmail, subject, htmlContent);
            log.info("Queue update email sent to: {}", patientEmail);
        } catch (Exception ex) {
            log.error("Failed to send queue update email", ex);
        }
    }

    /**
     * Listen to doctor delay event and send delay notification email
     */
    @EventListener
    public void onDoctorDelayNotification(AppointmentEvent.DoctorDelayNotificationEvent event) {
        try {
            Appointment appointment = event.getAppointment();
            String patientEmail = appointment.getPatient().getEmail();
            String patientName = appointment.getPatient().getFullName();
            Doctor doctor = appointment.getDoctor();
            int delayMinutes = event.getDelayMinutes();

            String subject = "Doctor Delay Alert - MediQueue";
            String htmlContent = EmailTemplates.doctorDelayNotification(
                    patientName,
                    doctor.getName(),
                    delayMinutes,
                    appointment.getTimeSlot().toString()
            );

            emailService.sendHtmlEmail(patientEmail, subject, htmlContent);
            log.info("Doctor delay email sent to: {}", patientEmail);
        } catch (Exception ex) {
            log.error("Failed to send doctor delay email", ex);
        }
    }

    /**
     * Listen to appointment reminder event and send reminder email
     */
    @EventListener
    public void onAppointmentReminder(AppointmentEvent.AppointmentReminderEvent event) {
        try {
            Appointment appointment = event.getAppointment();
            String patientEmail = appointment.getPatient().getEmail();
            String patientName = appointment.getPatient().getFullName();
            Doctor doctor = appointment.getDoctor();

            String subject = "Appointment Reminder - Tomorrow at MediQueue";
            String htmlContent = EmailTemplates.appointmentReminder(
                    patientName,
                    doctor.getName(),
                    doctor.getSpecialty(),
                    appointment.getAppointmentDate().toString(),
                    appointment.getTimeSlot().toString()
            );

            emailService.sendHtmlEmail(patientEmail, subject, htmlContent);
            log.info("Reminder email sent to: {}", patientEmail);
        } catch (Exception ex) {
            log.error("Failed to send reminder email", ex);
        }
    }
}
