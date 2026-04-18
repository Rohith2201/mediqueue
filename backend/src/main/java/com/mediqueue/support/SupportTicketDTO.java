package com.mediqueue.support;

import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.Instant;

@Data
@NoArgsConstructor
public class SupportTicketDTO {
    private Long id;
    private Long userId;
    private String userName;
    private String userRole;
    private String subject;
    private String description;
    private SupportTicketStatus status;
    private SupportTicketPriority priority;
    private String adminResponse;
    private Instant createdAt;
    private Instant updatedAt;

    public SupportTicketDTO(SupportTicket ticket) {
        this.id = ticket.getId();
        this.userId = ticket.getUser().getId();
        this.userName = ticket.getUser().getFullName();
        this.userRole = ticket.getUser().getRole().toString();
        this.subject = ticket.getSubject();
        this.description = ticket.getDescription();
        this.status = ticket.getStatus();
        this.priority = ticket.getPriority();
        this.adminResponse = ticket.getAdminResponse();
        this.createdAt = ticket.getCreatedAt();
        this.updatedAt = ticket.getUpdatedAt();
    }
}
