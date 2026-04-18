package com.mediqueue.notification;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class NotificationService {

    private static final Logger log = LoggerFactory.getLogger(NotificationService.class);

    private final JavaMailSender mailSender;
    @Value("${spring.mail.username}")
private String fromEmail;

    public NotificationService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    /**
     * Send appointment booked confirmation email
     */
    public void sendAppointmentBooked(String to, String content) {
        sendEmail(to, "MediQueue Appointment Confirmation", content);
    }

    /**
     * Send test email notification
     */
    public void sendTestEmail(String to, String subject, String content) {
        sendEmail(to, subject, content);
    }

    /**
     * Generic method to send email notifications
     */
    private void sendEmail(String to, String subject, String content) {
    try {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(fromEmail);
        message.setTo(to);
        message.setSubject(subject);
        message.setText(content);

        mailSender.send(message);

        log.info("Email sent successfully to: {}", to);
    } catch (Exception ex) {
        log.error("Email failed", ex); // 🔥 print full error
    }
}
}
