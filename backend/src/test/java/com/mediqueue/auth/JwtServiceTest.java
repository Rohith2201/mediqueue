package com.mediqueue.auth;

import com.mediqueue.common.Role;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;

class JwtServiceTest {

    @Test
    void shouldGenerateAndParseToken() {
        JwtService jwtService = new JwtService("12345678901234567890123456789012", 60000);

        User user = new User();
        user.setEmail("patient@demo.com");
        user.setFullName("Patient Demo");
        user.setRole(Role.PATIENT);

        String token = jwtService.generateToken(user);

        assertEquals("patient@demo.com", jwtService.getEmail(token));
        assertEquals(Role.PATIENT, jwtService.getRole(token));
    }
}
