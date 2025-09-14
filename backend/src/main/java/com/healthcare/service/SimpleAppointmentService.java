package com.healthcare.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

@Service
public class SimpleAppointmentService {
    
    @Autowired
    private JdbcTemplate jdbcTemplate;
    
    public Long createSimpleAppointment(String userEmail, Long doctorId, String reason, String appointmentDate, String appointmentTime) {
        try {
            System.out.println("Creating appointment for: " + userEmail);
            System.out.println("Doctor ID: " + doctorId);
            System.out.println("Date: " + appointmentDate + ", Time: " + appointmentTime);
            
            // Get user ID from email
            Long userId = jdbcTemplate.queryForObject(
                "SELECT id FROM users WHERE email = ?", 
                Long.class, 
                userEmail
            );
            
            System.out.println("Found user ID: " + userId);
            
            // Insert appointment
            String sql = "INSERT INTO appointments (patient_id, doctor_id, reason, appointment_date, appointment_time, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, 'PENDING', NOW(), NOW())";
            
            int rowsAffected = jdbcTemplate.update(sql, userId, doctorId, reason, appointmentDate, appointmentTime);
            System.out.println("Rows affected: " + rowsAffected);
            
            // Get the last inserted ID
            Long appointmentId = jdbcTemplate.queryForObject("SELECT LAST_INSERT_ID()", Long.class);
            System.out.println("Created appointment ID: " + appointmentId);
            
            return appointmentId;
            
        } catch (Exception e) {
            System.err.println("Error creating appointment: " + e.getMessage());
            e.printStackTrace();
            throw new RuntimeException("Failed to create appointment: " + e.getMessage());
        }
    }
}