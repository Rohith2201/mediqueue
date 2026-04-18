package com.mediqueue.support;

import lombok.Data;

@Data
public class UpdateSupportTicketRequest {
    private String status;
    private String adminResponse;
}
