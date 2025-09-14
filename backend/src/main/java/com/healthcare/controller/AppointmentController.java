package com.healthcare.controller;

import com.healthcare.entity.Appointment;
import com.healthcare.entity.AppointmentStatus;
import com.healthcare.service.AppointmentService;
import com.healthcare.service.SimpleAppointmentService;
import com.healthcare.service.SimpleAppointmentQueryService;
import com.healthcare.service.PatientStatsService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/appointments")
@CrossOrigin(origins = "http://localhost:3000")
public class AppointmentController {
    
    @Autowired
    private AppointmentService appointmentService;
    
    @Autowired
    private SimpleAppointmentService simpleAppointmentService;
    
    @Autowired
    private SimpleAppointmentQueryService appointmentQueryService;
    
    @Autowired
    private JdbcTemplate jdbcTemplate;
    
    @Autowired
    private PatientStatsService patientStatsService;
    
    @GetMapping
    public ResponseEntity<Map<String, Object>> getAllAppointments(
            @RequestParam(required = false) Long patientId,
            @RequestParam(required = false) Long doctorId,
            @RequestParam(required = false) AppointmentStatus status,
            Pageable pageable) {
        
        try {
            // Get appointments filtered by doctor for DOCTOR role
            org.springframework.security.core.Authentication auth = 
                org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
            String userEmail = auth.getName();
            
            var appointments = appointmentQueryService.getAppointmentsByDoctorEmail(userEmail);
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("data", appointments);
            response.put("totalElements", appointments.size());
            response.put("totalPages", 1);
            response.put("currentPage", 0);
            
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", "Error: " + e.getMessage());
            response.put("data", new ArrayList<>());
            
            return ResponseEntity.ok(response);
        }
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<Map<String, Object>> getAppointmentById(@PathVariable Long id) {
        Optional<Appointment> appointment = appointmentService.findById(id);
        
        Map<String, Object> response = new HashMap<>();
        if (appointment.isPresent()) {
            response.put("success", true);
            response.put("data", appointment.get());
        } else {
            response.put("success", false);
            response.put("message", "Appointment not found");
        }
        
        return ResponseEntity.ok(response);
    }
    
    @PostMapping
    public ResponseEntity<Map<String, Object>> createAppointment(
            @RequestBody Map<String, Object> appointmentData,
            org.springframework.security.core.Authentication authentication) {
        try {
            // Get current user from authentication
            String userEmail = authentication.getName();
            
            // Create appointment manually to avoid entity issues
            Long doctorId = Long.valueOf(appointmentData.get("doctorId").toString());
            String reason = appointmentData.get("reason").toString();
            String appointmentDate = appointmentData.get("appointmentDate").toString();
            String appointmentTime = appointmentData.get("appointmentTime").toString();
            
            // Create appointment in database
            Long appointmentId = simpleAppointmentService.createSimpleAppointment(
                userEmail, doctorId, reason, appointmentDate, appointmentTime
            );
            
            System.out.println("Created appointment ID: " + appointmentId);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Appointment booked successfully");
            response.put("data", Map.of("appointmentId", appointmentId));
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", "Failed to book appointment: " + e.getMessage());
            
            return ResponseEntity.badRequest().body(response);
        }
    }
    
    @PutMapping("/{id}")
    public ResponseEntity<Map<String, Object>> updateAppointment(@PathVariable Long id, @Valid @RequestBody Appointment appointmentDetails) {
        try {
            Appointment updatedAppointment = appointmentService.updateAppointment(id, appointmentDetails);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Appointment updated successfully");
            response.put("data", updatedAppointment);
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", "Failed to update appointment: " + e.getMessage());
            
            return ResponseEntity.badRequest().body(response);
        }
    }
    
    @PutMapping("/{id}/approve")
    public ResponseEntity<Map<String, Object>> approveAppointment(@PathVariable String id) {
        try {
            if ("undefined".equals(id) || id == null) {
                Map<String, Object> response = new HashMap<>();
                response.put("success", false);
                response.put("message", "Invalid appointment ID");
                return ResponseEntity.badRequest().body(response);
            }
            
            Long appointmentId = Long.valueOf(id);
            
            // Get current user ID from authentication
            org.springframework.security.core.Authentication auth = 
                org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
            String doctorEmail = auth.getName();
            
            Long doctorUserId = jdbcTemplate.queryForObject(
                "SELECT id FROM users WHERE email = ?", 
                Long.class, 
                doctorEmail
            );
            
            // Update appointment status using JDBC
            String sql = "UPDATE appointments SET status = 'APPROVED', approved_by = ?, approved_at = NOW(), updated_at = NOW() WHERE id = ?";
            int updated = jdbcTemplate.update(sql, doctorUserId, appointmentId);
            
            Map<String, Object> response = new HashMap<>();
            if (updated > 0) {
                response.put("success", true);
                response.put("message", "Appointment approved successfully");
            } else {
                response.put("success", false);
                response.put("message", "Appointment not found");
            }
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", "Failed to approve appointment: " + e.getMessage());
            
            return ResponseEntity.badRequest().body(response);
        }
    }
    
    @PutMapping("/{id}/reject")
    public ResponseEntity<Map<String, Object>> rejectAppointment(@PathVariable String id, @RequestBody Map<String, String> requestBody) {
        try {
            if ("undefined".equals(id) || id == null) {
                Map<String, Object> response = new HashMap<>();
                response.put("success", false);
                response.put("message", "Invalid appointment ID");
                return ResponseEntity.badRequest().body(response);
            }
            
            Long appointmentId = Long.valueOf(id);
            String reason = requestBody.get("rejectionReason");
            
            // Get current user ID from authentication
            org.springframework.security.core.Authentication auth = 
                org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
            String doctorEmail = auth.getName();
            
            Long doctorUserId = jdbcTemplate.queryForObject(
                "SELECT id FROM users WHERE email = ?", 
                Long.class, 
                doctorEmail
            );
            
            // Update appointment status using JDBC
            String sql = "UPDATE appointments SET status = 'REJECTED', rejection_reason = ?, rejected_by = ?, rejected_at = NOW(), updated_at = NOW() WHERE id = ?";
            int updated = jdbcTemplate.update(sql, reason, doctorUserId, appointmentId);
            
            Map<String, Object> response = new HashMap<>();
            if (updated > 0) {
                response.put("success", true);
                response.put("message", "Appointment rejected successfully");
            } else {
                response.put("success", false);
                response.put("message", "Appointment not found");
            }
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", "Failed to reject appointment: " + e.getMessage());
            
            return ResponseEntity.badRequest().body(response);
        }
    }
    
    @PutMapping("/{id}/complete")
    public ResponseEntity<Map<String, Object>> completeAppointment(@PathVariable String id, @RequestBody(required = false) Map<String, String> requestBody) {
        try {
            if ("undefined".equals(id) || id == null) {
                Map<String, Object> response = new HashMap<>();
                response.put("success", false);
                response.put("message", "Invalid appointment ID");
                return ResponseEntity.badRequest().body(response);
            }
            
            Long appointmentId = Long.valueOf(id);
            String notes = requestBody != null ? requestBody.get("notes") : "";
            
            // Update appointment status using JDBC
            String sql = "UPDATE appointments SET status = 'COMPLETED', notes = ?, updated_at = NOW() WHERE id = ?";
            int updated = jdbcTemplate.update(sql, notes, appointmentId);
            
            Map<String, Object> response = new HashMap<>();
            if (updated > 0) {
                response.put("success", true);
                response.put("message", "Appointment completed successfully");
            } else {
                response.put("success", false);
                response.put("message", "Appointment not found");
            }
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", "Failed to complete appointment: " + e.getMessage());
            
            return ResponseEntity.badRequest().body(response);
        }
    }
    
    @PutMapping("/{id}/cancel")
    public ResponseEntity<Map<String, Object>> cancelAppointment(@PathVariable String id, @RequestBody Map<String, String> requestBody) {
        try {
            if ("undefined".equals(id) || id == null) {
                Map<String, Object> response = new HashMap<>();
                response.put("success", false);
                response.put("message", "Invalid appointment ID");
                return ResponseEntity.badRequest().body(response);
            }
            
            Long appointmentId = Long.valueOf(id);
            String reason = requestBody.get("reason");
            
            // Update appointment status using JDBC
            String sql = "UPDATE appointments SET status = 'CANCELED', rejection_reason = ?, updated_at = NOW() WHERE id = ?";
            int updated = jdbcTemplate.update(sql, reason, appointmentId);
            
            Map<String, Object> response = new HashMap<>();
            if (updated > 0) {
                response.put("success", true);
                response.put("message", "Appointment canceled successfully");
            } else {
                response.put("success", false);
                response.put("message", "Appointment not found");
            }
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", "Failed to cancel appointment: " + e.getMessage());
            
            return ResponseEntity.badRequest().body(response);
        }
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Object>> deleteAppointment(@PathVariable Long id) {
        try {
            appointmentService.deleteAppointment(id);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Appointment deleted successfully");
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", "Failed to delete appointment: " + e.getMessage());
            
            return ResponseEntity.badRequest().body(response);
        }
    }
    
    @GetMapping("/today")
    public ResponseEntity<Map<String, Object>> getTodayAppointments(@RequestParam(required = false) Long doctorId) {
        List<Appointment> appointments = appointmentService.findTodayAppointments(LocalDate.now(), doctorId);
        
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("data", appointments);
        
        return ResponseEntity.ok(response);
    }
    
    @GetMapping("/test-count")
    public ResponseEntity<Map<String, Object>> testAppointmentCount() {
        try {
            Integer count = jdbcTemplate.queryForObject("SELECT COUNT(*) FROM appointments", Integer.class);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("totalAppointments", count);
            response.put("message", "Found " + count + " appointments in database");
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", "Error: " + e.getMessage());
            
            return ResponseEntity.ok(response);
        }
    }
    
    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getAppointmentStats(
            org.springframework.security.core.Authentication authentication) {
        try {
            String userEmail = authentication.getName();
            
            // Use PatientStatsService to get patient-specific stats
            var stats = patientStatsService.getPatientStats(userEmail);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("data", stats);
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", "Error: " + e.getMessage());
            
            return ResponseEntity.ok(response);
        }
    }
}
