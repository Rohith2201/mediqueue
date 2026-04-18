package com.mediqueue.notification.event;

/**
 * Email template generator for various notification types
 */
public class EmailTemplates {

    private static final String HEADER = """
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="UTF-8">
                <style>
                    body {
                        font-family: Arial, sans-serif;
                        background-color: #f5f5f5;
                        margin: 0;
                        padding: 0;
                    }
                    .container {
                        max-width: 600px;
                        margin: 20px auto;
                        background-color: white;
                        border-radius: 8px;
                        box-shadow: 0 2px 4px rgba(0,0,0,0.1);
                        overflow: hidden;
                    }
                    .header {
                        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                        color: white;
                        padding: 30px 20px;
                        text-align: center;
                    }
                    .header h1 {
                        margin: 0;
                        font-size: 24px;
                        font-weight: bold;
                    }
                    .content {
                        padding: 30px 20px;
                        color: #333;
                        line-height: 1.6;
                    }
                    .content p {
                        margin: 15px 0;
                    }
                    .details-box {
                        background-color: #f9f9f9;
                        border-left: 4px solid #667eea;
                        padding: 15px;
                        margin: 20px 0;
                        border-radius: 4px;
                    }
                    .detail-item {
                        margin: 10px 0;
                    }
                    .detail-label {
                        font-weight: bold;
                        color: #667eea;
                        display: inline-block;
                        width: 120px;
                    }
                    .footer {
                        background-color: #f5f5f5;
                        padding: 20px;
                        text-align: center;
                        font-size: 12px;
                        color: #888;
                        border-top: 1px solid #e0e0e0;
                    }
                    .button {
                        display: inline-block;
                        background-color: #667eea;
                        color: white;
                        padding: 12px 30px;
                        text-decoration: none;
                        border-radius: 4px;
                        margin: 20px 0;
                    }
                    .button:hover {
                        background-color: #764ba2;
                    }
                    .alert-warning {
                        background-color: #fff3cd;
                        border-left: 4px solid #ffc107;
                        padding: 15px;
                        border-radius: 4px;
                        margin: 20px 0;
                    }
                    .alert-success {
                        background-color: #d4edda;
                        border-left: 4px solid #28a745;
                        padding: 15px;
                        border-radius: 4px;
                        margin: 20px 0;
                    }
                </style>
            </head>
            <body>
                <div class="container">
            """;

    private static final String FOOTER = """
                </div>
                <div class="footer">
                    <p>&copy; 2026 MediQueue. All rights reserved.</p>
                    <p>Questions? Contact us at support@mediq.com</p>
                </div>
                </div>
            </body>
            </html>
            """;

    public static String appointmentConfirmation(
            String patientName,
            String doctorName,
            String specialty,
            String date,
            String time) {

        String body = """
                <div class="header">
                    <h1>✓ Appointment Confirmed</h1>
                </div>
                <div class="content">
                    <p>Dear <strong>%s</strong>,</p>

                    <p>Your appointment has been successfully booked!</p>

                    <div class="details-box">
                        <div class="detail-item">
                            <span class="detail-label">Doctor:</span>
                            <strong>Dr. %s</strong>
                        </div>
                        <div class="detail-item">
                            <span class="detail-label">Specialty:</span>
                            %s
                        </div>
                        <div class="detail-item">
                            <span class="detail-label">Date:</span>
                            %s
                        </div>
                        <div class="detail-item">
                            <span class="detail-label">Time:</span>
                            %s
                        </div>
                    </div>

                    <div class="alert-success">
                        <strong>Please arrive 10 minutes before your scheduled time.</strong>
                    </div>

                    <p>You can track your queue position in real-time using the MediQueue app.</p>

                    <p>Best regards,<br><strong>MediQueue Team</strong></p>
                </div>
                """;

        return HEADER + String.format(
                body,
                patientName,
                doctorName,
                specialty,
                date,
                time) + FOOTER;
    }

    public static String consultationStarted(
            String patientName,
            String doctorName,
            String specialty) {

        String body = """
                <div class="header">
                    <h1>🔔 Your Consultation Has Started</h1>
                </div>
                <div class="content">
                    <p>Dear <strong>%s</strong>,</p>

                    <p>Your consultation with %s is now in progress.</p>

                    <div class="details-box">
                        <div class="detail-item">
                            <span class="detail-label">Doctor:</span>
                            <strong>%s (%s)</strong>
                        </div>
                    </div>

                    <p>Please ensure you are ready and have all necessary information with you.</p>

                    <p>Thank you for choosing MediQueue!</p>

                    <p>Best regards,<br><strong>MediQueue Team</strong></p>
                </div>
                """;

        return HEADER + String.format(
                body,
                patientName,
                doctorName,
                doctorName, // used again
                specialty) + FOOTER;
    }

    public static String appointmentCompleted(
            String patientName,
            String doctorName,
            String date) {

        String body = """
                <div class="header">
                    <h1>✓ Appointment Completed</h1>
                </div>
                <div class="content">
                    <p>Dear <strong>%s</strong>,</p>

                    <p>Thank you for visiting %s on %s.</p>

                    <div class="alert-success">
                        <strong>Your consultation has been completed successfully.</strong>
                    </div>

                    <p>If you have any follow-up questions or concerns, please don't hesitate to contact us.</p>

                    <p>We look forward to serving you again.</p>

                    <p>Best regards,<br><strong>MediQueue Team</strong></p>
                </div>
                """;

        return HEADER + String.format(
                body,
                patientName,
                doctorName,
                date) + FOOTER;
    }

    public static String appointmentNoShow(
            String patientName,
            String doctorName,
            String date,
            String time) {

        String body = """
                <div class="header">
                    <h1>⚠ Missed Appointment</h1>
                </div>
                <div class="content">
                    <p>Dear <strong>%s</strong>,</p>

                    <p>We noticed that you missed your appointment with %s on %s at %s.</p>

                    <div class="alert-warning">
                        <strong>No-show appointments may affect your ability to book future appointments.</strong>
                    </div>

                    <p>To reschedule your appointment, please visit our website or contact us as soon as possible.</p>

                    <p>We're here to help!</p>

                    <p>Best regards,<br><strong>MediQueue Team</strong></p>
                </div>
                """;

        return HEADER + String.format(
                body,
                patientName,
                doctorName,
                date,
                time) + FOOTER;
    }

  public static String appointmentCancelled(
        String patientName,
        String doctorName,
        String date,
        String time,
        String reason) {

    String body = """
            <div class="header">
                <h1>✗ Appointment Cancelled</h1>
            </div>
            <div class="content">
                <p>Dear <strong>%s</strong>,</p>

                <p>Your appointment with %s on %s at %s has been cancelled.</p>

                <div class="details-box">
                    <div class="detail-item">
                        <span class="detail-label">Reason:</span>
                        %s
                    </div>
                </div>

                <p>To book a new appointment, please visit our website or contact our support team.</p>

                <p>We apologize for any inconvenience.</p>

                <p>Best regards,<br><strong>MediQueue Team</strong></p>
            </div>
            """;

    return HEADER + String.format(
            body,
            patientName,
            doctorName,
            date,
            time,
            reason
    ) + FOOTER;
}

    public static String queuePositionUpdate(
            String patientName,
            String doctorName,
            int position,
            long estimatedWaitMinutes) {

        String waitTimeText = estimatedWaitMinutes <= 1
                ? "almost here!"
                : estimatedWaitMinutes + " minutes";

        String body = """
                <div class="header">
                    <h1>📍 Queue Position Updated</h1>
                </div>
                <div class="content">
                    <p>Dear <strong>%s</strong>,</p>

                    <p>Your queue position has been updated.</p>

                    <div class="details-box">
                        <div class="detail-item">
                            <span class="detail-label">Doctor:</span>
                            <strong>%s</strong>
                        </div>
                        <div class="detail-item">
                            <span class="detail-label">Your Position:</span>
                            <strong>#%d</strong>
                        </div>
                        <div class="detail-item">
                            <span class="detail-label">Estimated Wait:</span>
                            <strong>%s</strong>
                        </div>
                    </div>

                    <p>You will be called when the doctor is ready to see you. Stay tuned!</p>

                    <p>Best regards,<br><strong>MediQueue Team</strong></p>
                </div>
                """;

        return HEADER + String.format(
                body,
                patientName,
                doctorName,
                position,
                waitTimeText) + FOOTER;
    }

    public static String doctorDelayNotification(String patientName, String doctorName, int delayMinutes,
            String appointmentTime) {
        return HEADER + """
                <div class="header">
                    <h1>🚨 Doctor Running Late</h1>
                </div>
                <div class="content">
                    <p>Dear <strong>%s</strong>,</p>

                    <p>Please note that Dr. %s is currently running approximately <strong>%d minutes late</strong>.</p>

                    <div class="details-box">
                        <div class="detail-item">
                            <span class="detail-label">Scheduled Time:</span>
                            %s
                        </div>
                        <div class="detail-item">
                            <span class="detail-label">Estimated Delay:</span>
                            <strong>%d minutes</strong>
                        </div>
                    </div>

                    <p>Your appointment is still confirmed. We appreciate your patience.</p>

                    <p>Best regards,<br><strong>MediQueue Team</strong></p>
                </div>
                """ + FOOTER;
    }

    public static String appointmentReminder(
            String patientName,
            String doctorName,
            String specialty,
            String date,
            String time) {

        String body = """
                <div class="header">
                    <h1>📅 Appointment Reminder</h1>
                </div>
                <div class="content">
                    <p>Dear <strong>%s</strong>,</p>

                    <p>This is a friendly reminder about your upcoming appointment tomorrow!</p>

                    <div class="details-box">
                        <div class="detail-item">
                            <span class="detail-label">Doctor:</span>
                            <strong>%s (%s)</strong>
                        </div>
                        <div class="detail-item">
                            <span class="detail-label">Date:</span>
                            %s
                        </div>
                        <div class="detail-item">
                            <span class="detail-label">Time:</span>
                            %s
                        </div>
                    </div>

                    <div class="alert-success">
                        <strong>Please arrive 10 minutes early.</strong>
                    </div>

                    <p>If you need to reschedule, please do so at least 24 hours in advance.</p>

                    <p>Best regards,<br><strong>MediQueue Team</strong></p>
                </div>
                """;

        return HEADER + String.format(
                body,
                patientName,
                doctorName,
                specialty,
                date,
                time) + FOOTER;
    }
}
