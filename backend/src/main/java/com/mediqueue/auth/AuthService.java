package com.mediqueue.auth;

import com.mediqueue.auth.AuthDtos.AuthResponse;
import com.mediqueue.auth.AuthDtos.LoginRequest;
import com.mediqueue.auth.AuthDtos.RegisterRequest;
import com.mediqueue.common.Role;
import com.mediqueue.doctor.Doctor;
import com.mediqueue.doctor.DoctorRepository;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final DoctorRepository doctorRepository;

    public AuthService(UserRepository userRepository,
                       PasswordEncoder passwordEncoder,
                       AuthenticationManager authenticationManager,
                       JwtService jwtService,
                       DoctorRepository doctorRepository) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
        this.doctorRepository = doctorRepository;
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        userRepository.findByEmail(request.email()).ifPresent(user -> {
            throw new IllegalArgumentException("Email already registered");
        });

        User user = new User();
        user.setFullName(request.fullName());
        user.setEmail(request.email().toLowerCase());
        user.setPasswordHash(passwordEncoder.encode(request.password()));
        user.setRole(request.role());

        User saved = userRepository.save(user);

        if (saved.getRole() == Role.DOCTOR) {
            Doctor doctor = new Doctor();
            doctor.setUser(saved);
            doctor.setName(saved.getFullName());
            doctor.setSpecialty("General");
            doctor.setWorkingHours("09:00-17:00");
            doctor.setAverageConsultationMinutes(15);
            doctor.setDelayMinutes(0);
            doctorRepository.save(doctor);
        }

        String token = jwtService.generateToken(saved);
        return new AuthResponse(token, saved.getFullName(), saved.getEmail(), saved.getRole());
    }

    public AuthResponse login(LoginRequest request) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.email(), request.password())
        );

        User user = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new IllegalArgumentException("Invalid credentials"));

        String token = jwtService.generateToken(user);
        return new AuthResponse(token, user.getFullName(), user.getEmail(), user.getRole());
    }
}
