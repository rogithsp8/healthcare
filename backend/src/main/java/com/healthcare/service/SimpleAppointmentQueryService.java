package com.healthcare.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class SimpleAppointmentQueryService {
    
    @Autowired
    private JdbcTemplate jdbcTemplate;
    
    public List<Map<String, Object>> getAllAppointments() {
        try {
            String sql = "SELECT a.id, a.patient_id, a.doctor_id, a.reason, a.appointment_date, a.appointment_time, a.status, " +
                        "u.name as patient_name, u.email as patient_email " +
                        "FROM appointments a " +
                        "JOIN users u ON a.patient_id = u.id " +
                        "ORDER BY a.created_at DESC";
            
            return jdbcTemplate.query(sql, (rs, rowNum) -> {
                Map<String, Object> appointment = new HashMap<>();
                appointment.put("id", rs.getLong("id"));
                appointment.put("patientId", Map.of(
                    "id", rs.getLong("patient_id"),
                    "name", rs.getString("patient_name"),
                    "email", rs.getString("patient_email")
                ));
                appointment.put("doctorId", rs.getLong("doctor_id"));
                appointment.put("reason", rs.getString("reason"));
                appointment.put("appointmentDate", rs.getDate("appointment_date"));
                appointment.put("appointmentTime", rs.getTime("appointment_time"));
                appointment.put("status", rs.getString("status"));
                return appointment;
            });
            
        } catch (Exception e) {
            System.err.println("Error fetching appointments: " + e.getMessage());
            return new ArrayList<>();
        }
    }
    
    public List<Map<String, Object>> getAppointmentsByDoctorEmail(String doctorEmail) {
        try {
            String sql = "SELECT a.id, a.patient_id, a.doctor_id, a.reason, a.appointment_date, a.appointment_time, a.status, " +
                        "u.name as patient_name, u.email as patient_email, " +
                        "au.name as approved_by_name, ru.name as rejected_by_name, " +
                        "a.approved_at, a.rejected_at " +
                        "FROM appointments a " +
                        "JOIN users u ON a.patient_id = u.id " +
                        "JOIN doctors d ON a.doctor_id = d.id " +
                        "JOIN users du ON d.user_id = du.id " +
                        "LEFT JOIN users au ON a.approved_by = au.id " +
                        "LEFT JOIN users ru ON a.rejected_by = ru.id " +
                        "WHERE du.email = ? " +
                        "ORDER BY a.created_at DESC";
            
            return jdbcTemplate.query(sql, new Object[]{doctorEmail}, (rs, rowNum) -> {
                Map<String, Object> appointment = new HashMap<>();
                appointment.put("id", rs.getLong("id"));
                appointment.put("patientId", Map.of(
                    "id", rs.getLong("patient_id"),
                    "name", rs.getString("patient_name"),
                    "email", rs.getString("patient_email")
                ));
                appointment.put("doctorId", rs.getLong("doctor_id"));
                appointment.put("reason", rs.getString("reason"));
                appointment.put("appointmentDate", rs.getDate("appointment_date"));
                appointment.put("appointmentTime", rs.getTime("appointment_time"));
                appointment.put("status", rs.getString("status"));
                appointment.put("approvedBy", rs.getString("approved_by_name"));
                appointment.put("rejectedBy", rs.getString("rejected_by_name"));
                appointment.put("approvedAt", rs.getTimestamp("approved_at"));
                appointment.put("rejectedAt", rs.getTimestamp("rejected_at"));
                return appointment;
            });
            
        } catch (Exception e) {
            System.err.println("Error fetching doctor appointments: " + e.getMessage());
            return new ArrayList<>();
        }
    }
}