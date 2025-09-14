package com.healthcare.dto;

import com.healthcare.entity.Role;
import com.healthcare.entity.User;

import java.time.LocalDateTime;

public class AuthResponse {
    
    private boolean success;
    private String message;
    private AuthData data;
    
    // Constructors
    public AuthResponse() {}
    
    public AuthResponse(boolean success, String message, AuthData data) {
        this.success = success;
        this.message = message;
        this.data = data;
    }
    
    // Getters and Setters
    public boolean isSuccess() {
        return success;
    }
    
    public void setSuccess(boolean success) {
        this.success = success;
    }
    
    public String getMessage() {
        return message;
    }
    
    public void setMessage(String message) {
        this.message = message;
    }
    
    public AuthData getData() {
        return data;
    }
    
    public void setData(AuthData data) {
        this.data = data;
    }
    
    // Inner class for auth data
    public static class AuthData {
        private UserInfo user;
        private String token;
        
        public AuthData() {}
        
        public AuthData(UserInfo user, String token) {
            this.user = user;
            this.token = token;
        }
        
        // Getters and Setters
        public UserInfo getUser() {
            return user;
        }
        
        public void setUser(UserInfo user) {
            this.user = user;
        }
        
        public String getToken() {
            return token;
        }
        
        public void setToken(String token) {
            this.token = token;
        }
    }
    
    // Inner class for user info
    public static class UserInfo {
        private Long id;
        private String name;
        private String email;
        private Role role;
        private LocalDateTime lastLogin;
        
        public UserInfo() {}
        
        public UserInfo(User user) {
            this.id = user.getId();
            this.name = user.getName();
            this.email = user.getEmail();
            this.role = user.getRole();
            this.lastLogin = user.getLastLogin();
        }
        
        // Getters and Setters
        public Long getId() {
            return id;
        }
        
        public void setId(Long id) {
            this.id = id;
        }
        
        public String getName() {
            return name;
        }
        
        public void setName(String name) {
            this.name = name;
        }
        
        public String getEmail() {
            return email;
        }
        
        public void setEmail(String email) {
            this.email = email;
        }
        
        public Role getRole() {
            return role;
        }
        
        public void setRole(Role role) {
            this.role = role;
        }
        
        public LocalDateTime getLastLogin() {
            return lastLogin;
        }
        
        public void setLastLogin(LocalDateTime lastLogin) {
            this.lastLogin = lastLogin;
        }
    }
}
