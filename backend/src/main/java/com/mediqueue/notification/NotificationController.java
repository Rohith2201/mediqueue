package com.mediqueue.notification;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/notifications")
@Tag(name = "Notifications", description = "Email notification endpoints")
public class NotificationController {

    private final NotificationService notificationService;

    public NotificationController(NotificationService notificationService) {
        this.notificationService = notificationService;
    }

    @PostMapping("/test")
    @Operation(summary = "Send test notification email")
    public ResponseEntity<NotificationResponse> sendTest(
            @RequestBody @Valid TestNotificationRequest request) {
        notificationService.sendTestEmail(request.getTo(), request.getSubject(), request.getMessage());
        return ResponseEntity.ok(
                new NotificationResponse("Test notification sent successfully", request.getTo())
        );
    }

    @PostMapping("/appointment/booked")
    @PreAuthorize("hasAnyRole('ADMIN')")
    @Operation(summary = "Send appointment booking confirmation email")
    public ResponseEntity<NotificationResponse> sendAppointmentBooked(
            @RequestBody @Valid AppointmentNotificationRequest request) {
        String content = buildAppointmentBookedContent(request);
        notificationService.sendAppointmentBooked(request.getPatientEmail(), content);
        return ResponseEntity.status(HttpStatus.CREATED).body(
                new NotificationResponse("Appointment confirmation sent", request.getPatientEmail())
        );
    }

    @PostMapping("/appointment/reminder")
    @PreAuthorize("hasAnyRole('ADMIN')")
    @Operation(summary = "Send appointment reminder email")
    public ResponseEntity<NotificationResponse> sendAppointmentReminder(
            @RequestBody @Valid AppointmentReminderRequest request) {
        String content = buildAppointmentReminderContent(request);
        notificationService.sendAppointmentBooked(request.getPatientEmail(), content);
        return ResponseEntity.ok(
                new NotificationResponse("Appointment reminder sent", request.getPatientEmail())
        );
    }

    @PostMapping("/appointment/cancelled")
    @PreAuthorize("hasAnyRole('ADMIN')")
    @Operation(summary = "Send appointment cancellation email")
    public ResponseEntity<NotificationResponse> sendAppointmentCancelled(
            @RequestBody @Valid AppointmentCancellationRequest request) {
        String content = buildAppointmentCancelledContent(request);
        notificationService.sendAppointmentBooked(request.getPatientEmail(), content);
        return ResponseEntity.ok(
                new NotificationResponse("Cancellation notification sent", request.getPatientEmail())
        );
    }

    @PostMapping("/queue-update")
    @PreAuthorize("hasAnyRole('ADMIN')")
    @Operation(summary = "Send queue position update email")
    public ResponseEntity<NotificationResponse> sendQueueUpdate(
            @RequestBody @Valid QueueUpdateNotificationRequest request) {
        String content = buildQueueUpdateContent(request);
        notificationService.sendAppointmentBooked(request.getPatientEmail(), content);
        return ResponseEntity.ok(
                new NotificationResponse("Queue update notification sent", request.getPatientEmail())
        );
    }

    @PostMapping("/doctor-delay")
    @PreAuthorize("hasAnyRole('ADMIN')")
    @Operation(summary = "Send doctor delay notification email")
    public ResponseEntity<NotificationResponse> sendDoctorDelayNotification(
            @RequestBody @Valid DoctorDelayNotificationRequest request) {
        String content = buildDoctorDelayContent(request);
        notificationService.sendAppointmentBooked(request.getPatientEmail(), content);
        return ResponseEntity.ok(
                new NotificationResponse("Doctor delay notification sent", request.getPatientEmail())
        );
    }

    // Helper methods to build email content
    private String buildAppointmentBookedContent(AppointmentNotificationRequest request) {
        return String.format(
                "Dear %s,\n\n" +
                "Your appointment has been successfully booked!\n\n" +
                "Doctor: %s\n" +
                "Specialty: %s\n" +
                "Date: %s\n" +
                "Time: %s\n\n" +
                "Please arrive 10 minutes before your scheduled time.\n\n" +
                "Regards,\n" +
                "MediQueue Team",
                request.getPatientName(),
                request.getDoctorName(),
                request.getSpecialty(),
                request.getDate(),
                request.getTime()
        );
    }

    private String buildAppointmentReminderContent(AppointmentReminderRequest request) {
        return String.format(
                "Dear %s,\n\n" +
                "This is a friendly reminder about your upcoming appointment.\n\n" +
                "Doctor: %s\n" +
                "Date: %s\n" +
                "Time: %s\n" +
                "Clinic: %s\n\n" +
                "If you need to reschedule, please contact us at least 24 hours in advance.\n\n" +
                "Regards,\n" +
                "MediQueue Team",
                request.getPatientName(),
                request.getDoctorName(),
                request.getDate(),
                request.getTime(),
                request.getClinicName()
        );
    }

    private String buildAppointmentCancelledContent(AppointmentCancellationRequest request) {
        return String.format(
                "Dear %s,\n\n" +
                "Your appointment has been cancelled.\n\n" +
                "Doctor: %s\n" +
                "Date: %s\n" +
                "Time: %s\n\n" +
                "Reason: %s\n\n" +
                "To schedule a new appointment, please visit our website or contact us.\n\n" +
                "Regards,\n" +
                "MediQueue Team",
                request.getPatientName(),
                request.getDoctorName(),
                request.getDate(),
                request.getTime(),
                request.getReason()
        );
    }

    private String buildQueueUpdateContent(QueueUpdateNotificationRequest request) {
        return String.format(
                "Dear %s,\n\n" +
                "Your queue position has been updated.\n\n" +
                "Current Position: %d\n" +
                "Estimated Wait Time: %d minutes\n" +
                "Doctor: %s\n\n" +
                "You will be called when the doctor is ready to see you.\n\n" +
                "Regards,\n" +
                "MediQueue Team",
                request.getPatientName(),
                request.getQueuePosition(),
                request.getEstimatedWaitMinutes(),
                request.getDoctorName()
        );
    }

    private String buildDoctorDelayContent(DoctorDelayNotificationRequest request) {
        return String.format(
                "Dear %s,\n\n" +
                "Please note that Dr. %s is running approximately %d minutes late.\n\n" +
                "Your appointment is still scheduled for: %s\n" +
                "Current Queue Position: %d\n" +
                "Updated Estimated Wait Time: %d minutes\n\n" +
                "We appreciate your patience.\n\n" +
                "Regards,\n" +
                "MediQueue Team",
                request.getPatientName(),
                request.getDoctorName(),
                request.getDelayMinutes(),
                request.getAppointmentTime(),
                request.getQueuePosition(),
                request.getUpdatedEstimatedWait()
        );
    }

    // Request DTOs
    public static class TestNotificationRequest {
        @Email(message = "Invalid email address")
        private String to;
        
        @NotBlank(message = "Subject is required")
        private String subject;
        
        @NotBlank(message = "Message is required")
        private String message;

        public TestNotificationRequest() {}

        public String getTo() {
            return to;
        }

        public void setTo(String to) {
            this.to = to;
        }

        public String getSubject() {
            return subject;
        }

        public void setSubject(String subject) {
            this.subject = subject;
        }

        public String getMessage() {
            return message;
        }

        public void setMessage(String message) {
            this.message = message;
        }
    }

    public static class AppointmentNotificationRequest {
        @Email(message = "Invalid patient email")
        private String patientEmail;
        
        @NotBlank(message = "Patient name is required")
        private String patientName;
        
        @NotBlank(message = "Doctor name is required")
        private String doctorName;
        
        @NotBlank(message = "Specialty is required")
        private String specialty;
        
        @NotBlank(message = "Date is required")
        private String date;
        
        @NotBlank(message = "Time is required")
        private String time;

        public AppointmentNotificationRequest() {}

        public String getPatientEmail() { return patientEmail; }
        public void setPatientEmail(String patientEmail) { this.patientEmail = patientEmail; }
        public String getPatientName() { return patientName; }
        public void setPatientName(String patientName) { this.patientName = patientName; }
        public String getDoctorName() { return doctorName; }
        public void setDoctorName(String doctorName) { this.doctorName = doctorName; }
        public String getSpecialty() { return specialty; }
        public void setSpecialty(String specialty) { this.specialty = specialty; }
        public String getDate() { return date; }
        public void setDate(String date) { this.date = date; }
        public String getTime() { return time; }
        public void setTime(String time) { this.time = time; }
    }

    public static class AppointmentReminderRequest {
        @Email(message = "Invalid patient email")
        private String patientEmail;
        
        @NotBlank(message = "Patient name is required")
        private String patientName;
        
        @NotBlank(message = "Doctor name is required")
        private String doctorName;
        
        @NotBlank(message = "Date is required")
        private String date;
        
        @NotBlank(message = "Time is required")
        private String time;
        
        @NotBlank(message = "Clinic name is required")
        private String clinicName;

        public AppointmentReminderRequest() {}

        public String getPatientEmail() { return patientEmail; }
        public void setPatientEmail(String patientEmail) { this.patientEmail = patientEmail; }
        public String getPatientName() { return patientName; }
        public void setPatientName(String patientName) { this.patientName = patientName; }
        public String getDoctorName() { return doctorName; }
        public void setDoctorName(String doctorName) { this.doctorName = doctorName; }
        public String getDate() { return date; }
        public void setDate(String date) { this.date = date; }
        public String getTime() { return time; }
        public void setTime(String time) { this.time = time; }
        public String getClinicName() { return clinicName; }
        public void setClinicName(String clinicName) { this.clinicName = clinicName; }
    }

    public static class AppointmentCancellationRequest {
        @Email(message = "Invalid patient email")
        private String patientEmail;
        
        @NotBlank(message = "Patient name is required")
        private String patientName;
        
        @NotBlank(message = "Doctor name is required")
        private String doctorName;
        
        @NotBlank(message = "Date is required")
        private String date;
        
        @NotBlank(message = "Time is required")
        private String time;
        
        @NotBlank(message = "Cancellation reason is required")
        private String reason;

        public AppointmentCancellationRequest() {}

        public String getPatientEmail() { return patientEmail; }
        public void setPatientEmail(String patientEmail) { this.patientEmail = patientEmail; }
        public String getPatientName() { return patientName; }
        public void setPatientName(String patientName) { this.patientName = patientName; }
        public String getDoctorName() { return doctorName; }
        public void setDoctorName(String doctorName) { this.doctorName = doctorName; }
        public String getDate() { return date; }
        public void setDate(String date) { this.date = date; }
        public String getTime() { return time; }
        public void setTime(String time) { this.time = time; }
        public String getReason() { return reason; }
        public void setReason(String reason) { this.reason = reason; }
    }

    public static class QueueUpdateNotificationRequest {
        @Email(message = "Invalid patient email")
        private String patientEmail;
        
        @NotBlank(message = "Patient name is required")
        private String patientName;
        
        @NotBlank(message = "Doctor name is required")
        private String doctorName;
        
        private int queuePosition;
        private int estimatedWaitMinutes;

        public QueueUpdateNotificationRequest() {}

        public String getPatientEmail() { return patientEmail; }
        public void setPatientEmail(String patientEmail) { this.patientEmail = patientEmail; }
        public String getPatientName() { return patientName; }
        public void setPatientName(String patientName) { this.patientName = patientName; }
        public String getDoctorName() { return doctorName; }
        public void setDoctorName(String doctorName) { this.doctorName = doctorName; }
        public int getQueuePosition() { return queuePosition; }
        public void setQueuePosition(int queuePosition) { this.queuePosition = queuePosition; }
        public int getEstimatedWaitMinutes() { return estimatedWaitMinutes; }
        public void setEstimatedWaitMinutes(int estimatedWaitMinutes) { this.estimatedWaitMinutes = estimatedWaitMinutes; }
    }

    public static class DoctorDelayNotificationRequest {
        @Email(message = "Invalid patient email")
        private String patientEmail;
        
        @NotBlank(message = "Patient name is required")
        private String patientName;
        
        @NotBlank(message = "Doctor name is required")
        private String doctorName;
        
        private int delayMinutes;
        
        @NotBlank(message = "Appointment time is required")
        private String appointmentTime;
        
        private int queuePosition;
        private int updatedEstimatedWait;

        public DoctorDelayNotificationRequest() {}

        public String getPatientEmail() { return patientEmail; }
        public void setPatientEmail(String patientEmail) { this.patientEmail = patientEmail; }
        public String getPatientName() { return patientName; }
        public void setPatientName(String patientName) { this.patientName = patientName; }
        public String getDoctorName() { return doctorName; }
        public void setDoctorName(String doctorName) { this.doctorName = doctorName; }
        public int getDelayMinutes() { return delayMinutes; }
        public void setDelayMinutes(int delayMinutes) { this.delayMinutes = delayMinutes; }
        public String getAppointmentTime() { return appointmentTime; }
        public void setAppointmentTime(String appointmentTime) { this.appointmentTime = appointmentTime; }
        public int getQueuePosition() { return queuePosition; }
        public void setQueuePosition(int queuePosition) { this.queuePosition = queuePosition; }
        public int getUpdatedEstimatedWait() { return updatedEstimatedWait; }
        public void setUpdatedEstimatedWait(int updatedEstimatedWait) { this.updatedEstimatedWait = updatedEstimatedWait; }
    }

    // Response DTO
    public static class NotificationResponse {
        private String message;
        private String recipientEmail;

        public NotificationResponse(String message, String recipientEmail) {
            this.message = message;
            this.recipientEmail = recipientEmail;
        }

        public String getMessage() { return message; }
        public void setMessage(String message) { this.message = message; }
        public String getRecipientEmail() { return recipientEmail; }
        public void setRecipientEmail(String recipientEmail) { this.recipientEmail = recipientEmail; }
    }
}
