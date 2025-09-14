package com.healthcare.service;

import com.healthcare.dto.AuthResponse;
import com.healthcare.dto.LoginRequest;
import com.healthcare.dto.RegisterRequest;
import com.healthcare.entity.Role;
import com.healthcare.entity.User;
import com.healthcare.util.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {
    
    @Autowired
    private UserService userService;
    
    @Autowired
    private JwtUtil jwtUtil;
    
    @Autowired
    private AuthenticationManager authenticationManager;
    
    @Autowired
    private DoctorProfileService doctorProfileService;
    
    public AuthResponse login(LoginRequest loginRequest) {
        try {
            // Check if user exists and is active
            User user = userService.findByEmail(loginRequest.getEmail())
                    .orElseThrow(() -> new RuntimeException("User not found"));
            
            if (!user.getIsActive()) {
                return new AuthResponse(false, "Account is deactivated", null);
            }
            
            Authentication authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(loginRequest.getEmail(), loginRequest.getPassword())
            );
            
            String token = jwtUtil.generateToken(user, user.getId());
            
            // Update last login
            userService.updateLastLogin(user.getId());
            
            return new AuthResponse(true, "Login successful", 
                    new AuthResponse.AuthData(new AuthResponse.UserInfo(user), token));
                    
        } catch (Exception e) {
            System.err.println("Login error: " + e.getMessage());
            return new AuthResponse(false, "Invalid email or password", null);
        }
    }
    
    public AuthResponse register(RegisterRequest registerRequest) {
        try {
            if (userService.existsByEmail(registerRequest.getEmail())) {
                return new AuthResponse(false, "User with this email already exists", null);
            }
            
            User user = new User();
            user.setName(registerRequest.getName());
            user.setEmail(registerRequest.getEmail());
            user.setPassword(registerRequest.getPassword());
            // Set role from request, default to PATIENT
            user.setRole(registerRequest.getRole() != null ? registerRequest.getRole() : Role.PATIENT);
            
            User savedUser = userService.createUser(user);
            
            // Create doctor profile if user is registering as doctor
            if (savedUser.getRole() == Role.DOCTOR) {
                try {
                    doctorProfileService.createDoctorProfile(savedUser);
                    System.out.println("Successfully created doctor profile for: " + savedUser.getEmail());
                } catch (Exception e) {
                    System.err.println("Failed to create doctor profile for " + savedUser.getEmail() + ": " + e.getMessage());
                    e.printStackTrace();
                }
            }
            
            String token = jwtUtil.generateToken(savedUser, savedUser.getId());
            
            return new AuthResponse(true, "User registered successfully", 
                    new AuthResponse.AuthData(new AuthResponse.UserInfo(savedUser), token));
                    
        } catch (Exception e) {
            return new AuthResponse(false, "Registration failed: " + e.getMessage(), null);
        }
    }
    
    public AuthResponse getCurrentUser() {
        try {
            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
            User user = (User) authentication.getPrincipal();
            
            return new AuthResponse(true, "User information retrieved", 
                    new AuthResponse.AuthData(new AuthResponse.UserInfo(user), null));
                    
        } catch (Exception e) {
            return new AuthResponse(false, "Failed to get user information", null);
        }
    }
}
