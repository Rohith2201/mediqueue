package com.mediqueue.support;

import lombok.Data;

@Data
public class CreateSupportTicketRequest {
    private String subject;
    private String description;
    private String priority = "MEDIUM";
}
