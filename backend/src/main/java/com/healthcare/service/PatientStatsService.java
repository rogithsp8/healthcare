package com.healthcare.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Map;

@Service
public class PatientStatsService {
    
    @Autowired
    private JdbcTemplate jdbcTemplate;
    
    public Map<String, Object> getPatientStats(String patientEmail) {
        try {
            // Get patient ID from email
            Long patientId = jdbcTemplate.queryForObject(
                "SELECT id FROM users WHERE email = ?", 
                Long.class, 
                patientEmail
            );
            
            System.out.println("Getting stats for patient ID: " + patientId + " (" + patientEmail + ")");
            
            // Get appointment counts by status
            String sql = "SELECT status, COUNT(*) as count FROM appointments WHERE patient_id = ? GROUP BY status";
            
            Map<String, Object> stats = new HashMap<>();
            stats.put("totalAppointments", 0);
            stats.put("pendingAppointments", 0);
            stats.put("approvedAppointments", 0);
            stats.put("rejectedAppointments", 0);
            stats.put("completedAppointments", 0);
            stats.put("canceledAppointments", 0);
            
            jdbcTemplate.query(sql, new Object[]{patientId}, (rs) -> {
                String status = rs.getString("status");
                int count = rs.getInt("count");
                
                System.out.println("Found status: " + status + " with count: " + count);
                
                switch (status) {
                    case "PENDING":
                        stats.put("pendingAppointments", count);
                        break;
                    case "APPROVED":
                        stats.put("approvedAppointments", count);
                        break;
                    case "REJECTED":
                        stats.put("rejectedAppointments", count);
                        break;
                    case "COMPLETED":
                        stats.put("completedAppointments", count);
                        break;
                    case "CANCELED":
                        stats.put("canceledAppointments", count);
                        break;
                }
            });
            
            // Calculate total
            int total = (Integer) stats.get("pendingAppointments") + 
                       (Integer) stats.get("approvedAppointments") + 
                       (Integer) stats.get("rejectedAppointments") + 
                       (Integer) stats.get("completedAppointments") + 
                       (Integer) stats.get("canceledAppointments");
            
            stats.put("totalAppointments", total);
            
            return stats;
            
        } catch (Exception e) {
            System.err.println("Error getting patient stats: " + e.getMessage());
            Map<String, Object> emptyStats = new HashMap<>();
            emptyStats.put("totalAppointments", 0);
            emptyStats.put("pendingAppointments", 0);
            emptyStats.put("approvedAppointments", 0);
            emptyStats.put("rejectedAppointments", 0);
            emptyStats.put("completedAppointments", 0);
            emptyStats.put("canceledAppointments", 0);
            return emptyStats;
        }
    }
}