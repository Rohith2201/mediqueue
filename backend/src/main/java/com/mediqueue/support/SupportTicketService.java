package com.mediqueue.support;

import com.mediqueue.auth.User;
import com.mediqueue.auth.UserRepository;
import com.mediqueue.common.Role;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class SupportTicketService {

    private final SupportTicketRepository supportTicketRepository;
    private final UserRepository userRepository;

    /**
     * Create a new support ticket
     */
    public SupportTicketDTO createTicket(CreateSupportTicketRequest request, Authentication authentication) {
        User user = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new EntityNotFoundException("User not found"));

        SupportTicket ticket = new SupportTicket();
        ticket.setUser(user);
        ticket.setSubject(request.getSubject());
        ticket.setDescription(request.getDescription());

        try {
            ticket.setPriority(SupportTicketPriority.valueOf(request.getPriority()));
        } catch (IllegalArgumentException e) {
            ticket.setPriority(SupportTicketPriority.MEDIUM);
        }

        SupportTicket savedTicket = supportTicketRepository.save(ticket);
        return new SupportTicketDTO(savedTicket);
    }

    /**
     * Get all tickets (admin only)
     */
    public List<SupportTicketDTO> getAllTickets() {
        return supportTicketRepository.findAllByOrderByUpdatedAtDesc()
                .stream()
                .map(SupportTicketDTO::new)
                .collect(Collectors.toList());
    }

    /**
     * Get user's own tickets
     */
    public List<SupportTicketDTO> getUserTickets(Authentication authentication) {
        User user = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new EntityNotFoundException("User not found"));

        return supportTicketRepository.findByUserOrderByUpdatedAtDesc(user)
                .stream()
                .map(SupportTicketDTO::new)
                .collect(Collectors.toList());
    }

    /**
     * Get ticket by ID
     */
    public SupportTicketDTO getTicketById(Long ticketId, Authentication authentication) {
        User currentUser = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new EntityNotFoundException("User not found"));

        SupportTicket ticket = supportTicketRepository.findById(ticketId)
                .orElseThrow(() -> new EntityNotFoundException("Ticket not found"));

        boolean isAdmin = currentUser.getRole() == Role.ADMIN;
        boolean isOwner = ticket.getUser() != null && ticket.getUser().getId().equals(currentUser.getId());
        if (!isAdmin && !isOwner) {
            throw new AccessDeniedException("You can only view your own support tickets");
        }

        return new SupportTicketDTO(ticket);
    }

    /**
     * Update ticket (admin only)
     */
    public SupportTicketDTO updateTicket(Long ticketId, UpdateSupportTicketRequest request) {
        SupportTicket ticket = supportTicketRepository.findById(ticketId)
                .orElseThrow(() -> new EntityNotFoundException("Ticket not found"));

        if (request.getStatus() != null && !request.getStatus().isEmpty()) {
            try {
                ticket.setStatus(SupportTicketStatus.valueOf(request.getStatus()));
            } catch (IllegalArgumentException e) {
                // Keep current status if invalid
            }
        }

        if (request.getAdminResponse() != null && !request.getAdminResponse().isEmpty()) {
            ticket.setAdminResponse(request.getAdminResponse());
        }

        SupportTicket updatedTicket = supportTicketRepository.save(ticket);
        return new SupportTicketDTO(updatedTicket);
    }

    /**
     * Delete ticket (admin only)
     */
    public void deleteTicket(Long ticketId) {
        SupportTicket ticket = supportTicketRepository.findById(ticketId)
                .orElseThrow(() -> new EntityNotFoundException("Ticket not found"));
        supportTicketRepository.delete(ticket);
    }

    /**
     * Get tickets by status (admin only)
     */
    public List<SupportTicketDTO> getTicketsByStatus(SupportTicketStatus status) {
        return supportTicketRepository.findByStatusOrderByUpdatedAtDesc(status)
                .stream()
                .map(SupportTicketDTO::new)
                .collect(Collectors.toList());
    }

    /**
     * Get tickets by priority (admin only)
     */
    public List<SupportTicketDTO> getTicketsByPriority(SupportTicketPriority priority) {
        return supportTicketRepository.findByPriorityOrderByUpdatedAtDesc(priority)
                .stream()
                .map(SupportTicketDTO::new)
                .collect(Collectors.toList());
    }
}
