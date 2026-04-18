package com.mediqueue.config;

import com.mediqueue.auth.User;
import com.mediqueue.auth.UserRepository;
import com.mediqueue.common.Role;
import com.mediqueue.doctor.Doctor;
import com.mediqueue.doctor.DoctorRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class SeedDataConfig {

    @Bean
    CommandLineRunner seedUsers(UserRepository userRepository,
                                DoctorRepository doctorRepository,
                                PasswordEncoder passwordEncoder) {
        return args -> {
            if (userRepository.findByEmail("admin@mediqueue.com").isEmpty()) {
                User admin = new User();
                admin.setFullName("MediQueue Admin");
                admin.setEmail("admin@mediqueue.com");
                admin.setPasswordHash(passwordEncoder.encode("Admin@123"));
                admin.setRole(Role.ADMIN);
                userRepository.save(admin);
            }

            User doctorUser = userRepository.findByEmail("doctor@mediqueue.com").orElseGet(() -> {
                User user = new User();
                user.setFullName("Dr. Emma Stone");
                user.setEmail("doctor@mediqueue.com");
                user.setPasswordHash(passwordEncoder.encode("Doctor@123"));
                user.setRole(Role.DOCTOR);
                return userRepository.save(user);
            });

            if (doctorRepository.count() == 0) {
                Doctor doctor = new Doctor();
                doctor.setName("Dr. Emma Stone");
                doctor.setSpecialty("Cardiology");
                doctor.setAverageConsultationMinutes(15);
                doctor.setWorkingHours("09:00-17:00");
                doctor.setUser(doctorUser);
                doctorRepository.save(doctor);
            } else {
                doctorRepository.findByUserEmail(doctorUser.getEmail()).orElseGet(() -> {
                    Doctor doctor = doctorRepository.findAll().stream().findFirst().orElse(null);
                    if (doctor != null) {
                        doctor.setUser(doctorUser);
                        return doctorRepository.save(doctor);
                    }
                    return null;
                });
            }
        };
    }
}
