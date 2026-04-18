package com.mediqueue.admin;

import com.mediqueue.auth.User;
import com.mediqueue.auth.UserRepository;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final UserRepository userRepository;

    public AdminController(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @GetMapping("/patients")
    public List<User> patients() {
        return userRepository.findAll().stream()
                .filter(user -> user.getRole().name().equals("PATIENT"))
                .toList();
    }

    @GetMapping("/users")
    public List<User> users() {
        return userRepository.findAll();
    }
}
