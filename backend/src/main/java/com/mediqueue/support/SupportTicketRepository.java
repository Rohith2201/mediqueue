package com.mediqueue.support;

import com.mediqueue.auth.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SupportTicketRepository extends JpaRepository<SupportTicket, Long> {
    List<SupportTicket> findByUserOrderByUpdatedAtDesc(User user);
    List<SupportTicket> findAllByOrderByUpdatedAtDesc();
    List<SupportTicket> findByStatusOrderByUpdatedAtDesc(SupportTicketStatus status);
    List<SupportTicket> findByPriorityOrderByUpdatedAtDesc(SupportTicketPriority priority);
}
