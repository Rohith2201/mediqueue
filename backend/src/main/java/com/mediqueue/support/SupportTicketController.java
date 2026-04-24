package com.mediqueue.support;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/support")
@RequiredArgsConstructor
public class SupportTicketController {

    private final SupportTicketService supportTicketService;

    /**
     * Create a new support ticket (all authenticated users)
     */
    @PostMapping("/tickets")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<SupportTicketDTO> createTicket(
            @Valid @RequestBody CreateSupportTicketRequest request,
            Authentication authentication) {
        SupportTicketDTO ticket = supportTicketService.createTicket(request, authentication);
        return ResponseEntity.status(HttpStatus.CREATED).body(ticket);
    }

    /**
     * Get all tickets (admin only)
     */
    @GetMapping("/tickets")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<SupportTicketDTO>> getAllTickets() {
        List<SupportTicketDTO> tickets = supportTicketService.getAllTickets();
        return ResponseEntity.ok(tickets);
    }

    /**
     * Get user's own tickets
     */
    @GetMapping("/tickets/my")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<SupportTicketDTO>> getUserTickets(Authentication authentication) {
        List<SupportTicketDTO> tickets = supportTicketService.getUserTickets(authentication);
        return ResponseEntity.ok(tickets);
    }

    /**
     * Get single ticket by ID
     */
    @GetMapping("/tickets/{ticketId}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<SupportTicketDTO> getTicket(@PathVariable Long ticketId,
                                                      Authentication authentication) {
        SupportTicketDTO ticket = supportTicketService.getTicketById(ticketId, authentication);
        return ResponseEntity.ok(ticket);
    }

    /**
     * Update ticket status and response (admin only)
     */
    @PutMapping("/tickets/{ticketId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<SupportTicketDTO> updateTicket(
            @PathVariable Long ticketId,
            @Valid @RequestBody UpdateSupportTicketRequest request) {
        SupportTicketDTO ticket = supportTicketService.updateTicket(ticketId, request);
        return ResponseEntity.ok(ticket);
    }

    /**
     * Delete ticket (admin only)
     */
    @DeleteMapping("/tickets/{ticketId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteTicket(@PathVariable Long ticketId) {
        supportTicketService.deleteTicket(ticketId);
        return ResponseEntity.noContent().build();
    }

    /**
     * Get tickets by status (admin only)
     */
    @GetMapping("/tickets/status/{status}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<SupportTicketDTO>> getTicketsByStatus(
            @PathVariable String status) {
        try {
            SupportTicketStatus ticketStatus = SupportTicketStatus.valueOf(status.toUpperCase());
            List<SupportTicketDTO> tickets = supportTicketService.getTicketsByStatus(ticketStatus);
            return ResponseEntity.ok(tickets);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().build();
        }
    }

    /**
     * Get tickets by priority (admin only)
     */
    @GetMapping("/tickets/priority/{priority}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<SupportTicketDTO>> getTicketsByPriority(
            @PathVariable String priority) {
        try {
            SupportTicketPriority ticketPriority = SupportTicketPriority.valueOf(priority.toUpperCase());
            List<SupportTicketDTO> tickets = supportTicketService.getTicketsByPriority(ticketPriority);
            return ResponseEntity.ok(tickets);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().build();
        }
    }
}
