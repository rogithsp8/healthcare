package com.healthcare.controller;

import com.healthcare.dto.DoctorResponse;
import com.healthcare.entity.Doctor;
import com.healthcare.service.DoctorService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.stream.Collectors;

import jakarta.validation.Valid;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/doctors")
@CrossOrigin(origins = "http://localhost:3000")
public class DoctorController {
    
    @Autowired
    private DoctorService doctorService;
    
    @GetMapping
    public ResponseEntity<Map<String, Object>> getAllDoctors() {
        Map<String, Object> response = new HashMap<>();
        
        try {
            // Get doctors from database using native query to avoid serialization issues
            var doctorList = new ArrayList<Map<String, Object>>();
            
            // Use repository to get raw data
            var doctors = doctorService.findAllAvailable(Pageable.unpaged());
            
            for (Doctor doctor : doctors.getContent()) {
                var doctorMap = new HashMap<String, Object>();
                doctorMap.put("id", doctor.getId());
                doctorMap.put("name", doctor.getUser() != null ? doctor.getUser().getName() : "Unknown");
                doctorMap.put("email", doctor.getUser() != null ? doctor.getUser().getEmail() : "");
                doctorMap.put("specialization", doctor.getSpecialization());
                doctorMap.put("clinicName", doctor.getClinicName());
                doctorMap.put("contactInfo", doctor.getContactInfo());
                doctorMap.put("experience", doctor.getExperience());
                doctorMap.put("isAvailable", doctor.getIsAvailable());
                doctorList.add(doctorMap);
            }
            
            response.put("success", true);
            response.put("data", doctorList);
            response.put("totalElements", doctors.getTotalElements());
            response.put("totalPages", doctors.getTotalPages());
            response.put("currentPage", doctors.getNumber());
            
            System.out.println("Returning " + doctorList.size() + " doctors");
            
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            System.err.println("Error: " + e.getMessage());
            e.printStackTrace();
            response.put("success", false);
            response.put("message", "Error: " + e.getMessage());
            response.put("data", new ArrayList<>());
            return ResponseEntity.ok(response);
        }
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<Map<String, Object>> getDoctorById(@PathVariable Long id) {
        Map<String, Object> response = new HashMap<>();
        
        try {
            Optional<Doctor> doctorOpt = doctorService.findById(id);
            
            if (doctorOpt.isPresent()) {
                Doctor doctor = doctorOpt.get();
                
                var doctorMap = new HashMap<String, Object>();
                doctorMap.put("id", doctor.getId());
                doctorMap.put("name", doctor.getUser() != null ? doctor.getUser().getName() : "Unknown");
                doctorMap.put("email", doctor.getUser() != null ? doctor.getUser().getEmail() : "");
                doctorMap.put("specialization", doctor.getSpecialization());
                doctorMap.put("clinicName", doctor.getClinicName());
                doctorMap.put("contactInfo", doctor.getContactInfo());
                doctorMap.put("experience", doctor.getExperience());
                doctorMap.put("consultationFee", doctor.getConsultationFee());
                doctorMap.put("bio", doctor.getBio());
                doctorMap.put("isAvailable", doctor.getIsAvailable());
                
                response.put("success", true);
                response.put("data", doctorMap);
            } else {
                response.put("success", false);
                response.put("message", "Doctor not found");
            }
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Error: " + e.getMessage());
        }
        
        return ResponseEntity.ok(response);
    }
    
    @PostMapping
    public ResponseEntity<Map<String, Object>> createDoctor(@Valid @RequestBody Doctor doctor) {
        try {
            Doctor savedDoctor = doctorService.createDoctor(doctor);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Doctor created successfully");
            response.put("data", savedDoctor);
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", "Failed to create doctor: " + e.getMessage());
            
            return ResponseEntity.badRequest().body(response);
        }
    }
    
    @PutMapping("/{id}")
    public ResponseEntity<Map<String, Object>> updateDoctor(@PathVariable Long id, @Valid @RequestBody Doctor doctorDetails) {
        try {
            Doctor updatedDoctor = doctorService.updateDoctor(id, doctorDetails);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Doctor updated successfully");
            response.put("data", updatedDoctor);
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", "Failed to update doctor: " + e.getMessage());
            
            return ResponseEntity.badRequest().body(response);
        }
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Object>> deleteDoctor(@PathVariable Long id) {
        try {
            doctorService.deleteDoctor(id);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Doctor deleted successfully");
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", "Failed to delete doctor: " + e.getMessage());
            
            return ResponseEntity.badRequest().body(response);
        }
    }
    
    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getDoctorStats() {
        long totalDoctors = doctorService.countAvailableDoctors();
        
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("data", Map.of("totalDoctors", totalDoctors));
        
        return ResponseEntity.ok(response);
    }
    
    @GetMapping("/{id}/availability")
    public ResponseEntity<Map<String, Object>> getDoctorAvailability(@PathVariable Long id) {
        Map<String, Object> response = new HashMap<>();
        
        try {
            // For now, return default availability schedule
            var schedules = new ArrayList<Map<String, Object>>();
            
            // Monday to Friday, 9 AM to 5 PM
            for (int day = 1; day <= 5; day++) {
                var schedule = new HashMap<String, Object>();
                schedule.put("dayOfWeek", day);
                schedule.put("startTime", "09:00");
                schedule.put("endTime", "17:00");
                schedule.put("slotDuration", 30);
                schedules.add(schedule);
            }
            
            response.put("success", true);
            response.put("data", Map.of("schedules", schedules));
            
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Error: " + e.getMessage());
        }
        
        return ResponseEntity.ok(response);
    }
    
    @GetMapping("/test")
    public ResponseEntity<Map<String, Object>> testDoctors() {
        try {
            Page<Doctor> doctors = doctorService.findAllAvailable(Pageable.unpaged());
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Found " + doctors.getTotalElements() + " doctors");
            response.put("doctors", doctors.getContent());
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", "Error: " + e.getMessage());
            response.put("error", e.getClass().getSimpleName());
            
            return ResponseEntity.ok(response);
        }
    }
}
