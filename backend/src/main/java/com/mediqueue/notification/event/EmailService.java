package com.mediqueue.notification.event;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;

/**
 * Email service for sending HTML and plain text emails
 */
@Service
public class EmailService {

    private static final Logger log = LoggerFactory.getLogger(EmailService.class);

    private final JavaMailSender mailSender;

    @Value("${spring.mail.username}")
    private String fromEmail;

    public EmailService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    /**
     * Send HTML formatted email
     */
    public void sendHtmlEmail(String to, String subject, String htmlContent) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setFrom(fromEmail);
            helper.setTo(to);
            helper.setSubject(subject);
            helper.setText(htmlContent, true); // true indicates HTML

            mailSender.send(message);
            log.info("HTML email sent successfully to: {} with subject: {}", to, subject);
        } catch (MessagingException ex) {
            log.error("Failed to send HTML email to: {} - Error: {}", to, ex.getMessage(), ex);
            throw new RuntimeException("Failed to send email", ex);
        }
    }

    /**
     * Send plain text email
     */
    public void sendPlainTextEmail(String to, String subject, String textContent) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail);
            message.setTo(to);
            message.setSubject(subject);
            message.setText(textContent);

            mailSender.send(message);
            log.info("Plain text email sent successfully to: {} with subject: {}", to, subject);
        } catch (Exception ex) {
            log.error("Failed to send plain text email to: {} - Error: {}", to, ex.getMessage(), ex);
            throw new RuntimeException("Failed to send email", ex);
        }
    }

    /**
     * Send HTML email to multiple recipients
     */
    public void sendHtmlEmailBulk(String[] recipients, String subject, String htmlContent) {
        try {
            for (String to : recipients) {
                sendHtmlEmail(to, subject, htmlContent);
            }
            log.info("Bulk HTML emails sent to {} recipients with subject: {}", recipients.length, subject);
        } catch (Exception ex) {
            log.error("Failed to send bulk emails - Error: {}", ex.getMessage(), ex);
            throw new RuntimeException("Failed to send bulk emails", ex);
        }
    }
}
