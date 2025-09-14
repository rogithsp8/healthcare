package com.healthcare.controller;

import com.healthcare.entity.Role;
import com.healthcare.entity.User;
import com.healthcare.service.DoctorProfileService;
import com.healthcare.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/test")
@CrossOrigin(origins = "http://localhost:3000")
public class TestController {
    
    @Autowired
    private UserService userService;
    
    @Autowired
    private DoctorProfileService doctorProfileService;
    
    @PostMapping("/create-doctor-profile/{userId}")
    public ResponseEntity<Map<String, Object>> createDoctorProfile(@PathVariable Long userId) {
        Map<String, Object> response = new HashMap<>();
        
        try {
            User user = userService.findById(userId)
                    .orElseThrow(() -> new RuntimeException("User not found"));
            
            if (user.getRole() != Role.DOCTOR) {
                response.put("success", false);
                response.put("message", "User is not a doctor");
                return ResponseEntity.badRequest().body(response);
            }
            
            doctorProfileService.createDoctorProfile(user);
            
            response.put("success", true);
            response.put("message", "Doctor profile created successfully for " + user.getEmail());
            
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Error: " + e.getMessage());
            e.printStackTrace();
        }
        
        return ResponseEntity.ok(response);
    }
    
    @GetMapping("/doctor-users")
    public ResponseEntity<Map<String, Object>> getDoctorUsers() {
        Map<String, Object> response = new HashMap<>();
        
        try {
            var doctorUsers = userService.findByRole(Role.DOCTOR, org.springframework.data.domain.Pageable.unpaged());
            
            response.put("success", true);
            response.put("message", "Found " + doctorUsers.getTotalElements() + " doctor users");
            response.put("data", doctorUsers.getContent());
            
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Error: " + e.getMessage());
        }
        
        return ResponseEntity.ok(response);
    }
}