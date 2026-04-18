package com.mediqueue.doctor;

import com.mediqueue.auth.User;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Entity
@Getter
@Setter
@Table(name = "doctors")
public class Doctor {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false)
    private String specialty;

    @Column(nullable = false)
    private Integer averageConsultationMinutes = 15;

    @Column(nullable = false)
    private String workingHours;

    @Column(nullable = false)
    private Integer delayMinutes = 0;

    @OneToOne
    @JoinColumn(name = "user_id", unique = true)
    private User user;
}
