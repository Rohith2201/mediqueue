package com.mediqueue.appointment;

import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/appointments")
public class AppointmentController {

    private final AppointmentService appointmentService;

    public AppointmentController(AppointmentService appointmentService) {
        this.appointmentService = appointmentService;
    }

    @PostMapping
    @PreAuthorize("hasRole('PATIENT')")
    public Appointment book(@RequestBody @Valid AppointmentService.BookAppointmentRequest request,
                            Authentication authentication) {
        return appointmentService.book(request, authentication);
    }

    @PostMapping("/holds")
    @PreAuthorize("hasRole('PATIENT')")
    public AppointmentService.SlotHoldDto holdSlot(@RequestBody @Valid AppointmentService.HoldSlotRequest request,
                                                   Authentication authentication) {
        return appointmentService.holdSlot(request, authentication);
    }

    @GetMapping("/history")
    public List<Appointment> history(Authentication authentication) {
        return appointmentService.patientHistory(authentication);
    }

    @GetMapping("/{appointmentId}/rebook-options")
    @PreAuthorize("hasRole('PATIENT')")
    public AppointmentService.RebookOptionsDto rebookOptions(@PathVariable Long appointmentId,
                                                             Authentication authentication) {
        return appointmentService.getRebookOptions(appointmentId, authentication);
    }

    @GetMapping("/all")
    @PreAuthorize("hasRole('ADMIN')")
    public List<Appointment> getAllAppointments() {
        return appointmentService.getAllAppointments();
    }

    @GetMapping("/doctor/{doctorId}/daily")
    @PreAuthorize("hasAnyRole('DOCTOR','ADMIN')")
    public List<Appointment> doctorDaily(@PathVariable Long doctorId,
                                         @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return appointmentService.doctorDaily(doctorId, date);
    }

    @PatchMapping("/{appointmentId}/status")
    @PreAuthorize("hasAnyRole('DOCTOR','ADMIN')")
    public Appointment updateStatus(@PathVariable Long appointmentId,
                                    @RequestParam AppointmentStatus status) {
        return appointmentService.updateStatus(appointmentId, status);
    }

    @DeleteMapping("/{appointmentId}")
    @PreAuthorize("hasRole('ADMIN')")
    public void deleteAppointment(@PathVariable Long appointmentId) {
        appointmentService.deleteAppointment(appointmentId);
    }
}
