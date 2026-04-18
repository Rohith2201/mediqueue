package com.mediqueue.queue;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;

@RestController
@RequestMapping("/api/queue")
public class QueueController {

    private final QueueService queueService;

    public QueueController(QueueService queueService) {
        this.queueService = queueService;
    }

    @GetMapping("/{doctorId}")
    @PreAuthorize("hasAnyRole('PATIENT','DOCTOR','ADMIN')")
    public QueueSnapshot getQueue(@PathVariable Long doctorId,
                                  @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return queueService.getSnapshot(doctorId, date);
    }

    @PostMapping("/{doctorId}/rebuild")
    @PreAuthorize("hasAnyRole('DOCTOR','ADMIN')")
    public QueueSnapshot rebuild(@PathVariable Long doctorId,
                                 @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return queueService.buildAndCacheSnapshot(doctorId, date);
    }
}
