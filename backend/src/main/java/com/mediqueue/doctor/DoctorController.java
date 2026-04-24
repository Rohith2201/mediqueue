package com.mediqueue.doctor;

import com.mediqueue.auth.User;
import com.mediqueue.auth.UserRepository;
import com.mediqueue.common.Role;
import com.mediqueue.queue.QueueService;
import jakarta.persistence.EntityNotFoundException;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

@RestController
@RequestMapping("/api/doctors")
public class DoctorController {

    private final DoctorRepository doctorRepository;
    private final UserRepository userRepository;
    private final QueueService queueService;
    private final DoctorAvailabilityService doctorAvailabilityService;

    public DoctorController(DoctorRepository doctorRepository,
                            UserRepository userRepository,
                            QueueService queueService,
                            DoctorAvailabilityService doctorAvailabilityService) {
        this.doctorRepository = doctorRepository;
        this.userRepository = userRepository;
        this.queueService = queueService;
        this.doctorAvailabilityService = doctorAvailabilityService;
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('PATIENT','DOCTOR','ADMIN')")
    public List<Doctor> all() {
        return doctorRepository.findAll();
    }

    @GetMapping("/me")
    @PreAuthorize("hasRole('DOCTOR')")
    public Doctor me(Authentication authentication) {
        return doctorRepository.findByUserEmail(authentication.getName())
                .orElseGet(() -> {
                    User user = userRepository.findByEmail(authentication.getName())
                            .orElseThrow(() -> new EntityNotFoundException("User not found"));

                    if (user.getRole() != Role.DOCTOR) {
                        throw new EntityNotFoundException("Doctor profile not found for current user");
                    }

                    Doctor doctor = new Doctor();
                    doctor.setUser(user);
                    doctor.setName(user.getFullName());
                    doctor.setSpecialty("General");
                    doctor.setWorkingHours("09:00-17:00");
                    doctor.setAverageConsultationMinutes(15);
                    doctor.setDelayMinutes(0);
                    return doctorRepository.save(doctor);
                });
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public Doctor create(@RequestBody Doctor doctor) {
        return doctorRepository.save(doctor);
    }

    @PutMapping("/{doctorId}")
    @PreAuthorize("hasAnyRole('DOCTOR','ADMIN')")
    public Doctor update(@PathVariable Long doctorId, @RequestBody Doctor request, Authentication authentication) {
        Doctor doctor = doctorRepository.findById(doctorId)
                .orElseThrow(() -> new EntityNotFoundException("Doctor not found"));
        
        // Allow ADMIN to update any doctor, or DOCTOR to update their own profile
        if (!authentication.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"))) {
            Doctor currentDoctor = doctorRepository.findByUserEmail(authentication.getName())
                    .orElseThrow(() -> new EntityNotFoundException("Current doctor not found"));
            if (!currentDoctor.getId().equals(doctorId)) {
                throw new SecurityException("You can only update your own profile");
            }
        }
        
        doctor.setName(request.getName());
        doctor.setSpecialty(request.getSpecialty());
        doctor.setWorkingHours(request.getWorkingHours());
        doctor.setAverageConsultationMinutes(request.getAverageConsultationMinutes());
        doctor.setDelayMinutes(request.getDelayMinutes());
        return doctorRepository.save(doctor);
    }

    @PatchMapping("/{doctorId}/delay")
    @PreAuthorize("hasAnyRole('DOCTOR','ADMIN')")
    public Doctor updateDelay(@PathVariable Long doctorId,
                              @RequestParam @Min(0) Integer delayMinutes,
                              @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        Doctor doctor = doctorRepository.findById(doctorId)
                .orElseThrow(() -> new EntityNotFoundException("Doctor not found"));
        doctor.setDelayMinutes(delayMinutes);
        Doctor saved = doctorRepository.save(doctor);
        queueService.buildAndCacheSnapshot(doctorId, date);
        return saved;
    }

    @DeleteMapping("/{doctorId}")
    @PreAuthorize("hasRole('ADMIN')")
    public void delete(@PathVariable Long doctorId) {
        doctorRepository.deleteById(doctorId);
    }

    @GetMapping("/{doctorId}/availability")
    @PreAuthorize("hasAnyRole('PATIENT','DOCTOR','ADMIN')")
    public List<DoctorAvailabilityService.AvailabilitySlotDto> availability(@PathVariable Long doctorId,
                                                                             @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return doctorAvailabilityService.getAvailability(doctorId, date);
    }

    @GetMapping("/{doctorId}/available-times")
    @PreAuthorize("hasAnyRole('PATIENT','DOCTOR','ADMIN')")
    public List<LocalTime> availableTimes(@PathVariable Long doctorId,
                                          @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return doctorAvailabilityService.getAvailableTimeSlots(doctorId, date);
    }

    @PutMapping("/{doctorId}/availability")
    @PreAuthorize("hasAnyRole('DOCTOR','ADMIN')")
    public List<DoctorAvailabilityService.AvailabilitySlotDto> replaceAvailability(@PathVariable Long doctorId,
                                                                                    @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
                                                                                    @RequestBody @Valid List<DoctorAvailabilityService.AvailabilitySlotRequest> slots) {
        return doctorAvailabilityService.replaceAvailability(doctorId, date, slots);
    }
}
