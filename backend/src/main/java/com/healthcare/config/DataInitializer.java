package com.healthcare.config;

import com.healthcare.entity.Role;
import com.healthcare.entity.User;
import com.healthcare.entity.Doctor;
import com.healthcare.repository.UserRepository;
import com.healthcare.repository.DoctorRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DataInitializer implements CommandLineRunner {
    
    @Autowired
    private UserRepository userRepository;
    
    @Autowired
    private DoctorRepository doctorRepository;
    
    @Autowired
    private PasswordEncoder passwordEncoder;
    
    @Override
    public void run(String... args) throws Exception {
        // Create demo users if they don't exist
        createDemoUserIfNotExists("patient@demo.com", "Patient Demo", Role.PATIENT);
        createDemoUserIfNotExists("doctor@demo.com", "Doctor Demo", Role.DOCTOR);
        createDemoUserIfNotExists("admin@demo.com", "Admin Demo", Role.ADMIN);
    }
    
    private void createDemoUserIfNotExists(String email, String name, Role role) {
        if (!userRepository.existsByEmail(email)) {
            User user = new User();
            user.setEmail(email);
            user.setName(name);
            user.setPassword(passwordEncoder.encode("password123"));
            user.setRole(role);
            user.setIsActive(true);
            User savedUser = userRepository.save(user);
            
            // Create doctor profile if user is a doctor
            if (role == Role.DOCTOR) {
                createDoctorProfile(savedUser);
            }
            
            System.out.println("Created demo user: " + email + " with role: " + role);
        }
    }
    
    private void createDoctorProfile(User user) {
        if (doctorRepository.findByUserId(user.getId()).isEmpty()) {
            Doctor doctor = new Doctor();
            doctor.setUser(user);
            doctor.setSpecialization("General Medicine");
            doctor.setExperience(5);
            doctor.setClinicName("Demo Medical Center");
            doctor.setContactInfo(user.getEmail());
            doctor.setIsAvailable(true);
            doctorRepository.save(doctor);
            System.out.println("Created doctor profile for: " + user.getEmail());
        }
    }
}