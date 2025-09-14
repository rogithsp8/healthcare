package com.healthcare.service;

import com.healthcare.entity.Doctor;
import com.healthcare.entity.Role;
import com.healthcare.entity.User;
import com.healthcare.repository.DoctorRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class DoctorProfileService {
    
    @Autowired
    private DoctorRepository doctorRepository;
    
    public Doctor createDoctorProfile(User user) {
        if (user.getRole() != Role.DOCTOR) {
            throw new RuntimeException("User must have DOCTOR role to create doctor profile");
        }
        
        // Check if doctor profile already exists
        if (doctorRepository.findByUserId(user.getId()).isPresent()) {
            throw new RuntimeException("Doctor profile already exists for this user");
        }
        
        Doctor doctor = new Doctor();
        doctor.setUser(user);
        doctor.setSpecialization("General Medicine"); // Default specialization
        doctor.setExperience(0);
        doctor.setClinicName("Private Clinic");
        doctor.setContactInfo(user.getEmail());
        doctor.setIsAvailable(true);
        
        return doctorRepository.save(doctor);
    }
}