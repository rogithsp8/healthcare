package com.healthcare.service;

import com.healthcare.entity.Doctor;
import com.healthcare.entity.User;
import com.healthcare.repository.DoctorRepository;
import com.healthcare.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

@Service
@Transactional
public class DoctorService {
    
    @Autowired
    private DoctorRepository doctorRepository;
    
    @Autowired
    private UserRepository userRepository;
    
    public Doctor createDoctor(Doctor doctor) {
        return doctorRepository.save(doctor);
    }
    
    public Doctor updateDoctor(Long id, Doctor doctorDetails) {
        Doctor doctor = doctorRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Doctor not found with id: " + id));
        
        if (doctorDetails.getSpecialization() != null) {
            doctor.setSpecialization(doctorDetails.getSpecialization());
        }
        if (doctorDetails.getClinicName() != null) {
            doctor.setClinicName(doctorDetails.getClinicName());
        }
        if (doctorDetails.getContactInfo() != null) {
            doctor.setContactInfo(doctorDetails.getContactInfo());
        }
        if (doctorDetails.getExperience() != null) {
            doctor.setExperience(doctorDetails.getExperience());
        }
        if (doctorDetails.getConsultationFee() != null) {
            doctor.setConsultationFee(doctorDetails.getConsultationFee());
        }
        if (doctorDetails.getBio() != null) {
            doctor.setBio(doctorDetails.getBio());
        }
        if (doctorDetails.getIsAvailable() != null) {
            doctor.setIsAvailable(doctorDetails.getIsAvailable());
        }
        
        return doctorRepository.save(doctor);
    }
    
    public Optional<Doctor> findById(Long id) {
        return doctorRepository.findById(id);
    }
    
    public Optional<Doctor> findByUserId(Long userId) {
        return doctorRepository.findByUserId(userId);
    }
    
    public Page<Doctor> findAllAvailable(Pageable pageable) {
        return doctorRepository.findByIsAvailableTrue(pageable);
    }
    
    public Page<Doctor> findByFilters(String specialization, String search, Pageable pageable) {
        return doctorRepository.findByFilters(specialization, search, pageable);
    }
    
    public void deleteDoctor(Long id) {
        Doctor doctor = doctorRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Doctor not found with id: " + id));
        doctorRepository.delete(doctor);
    }
    
    public boolean existsByUserId(Long userId) {
        return doctorRepository.existsByUserId(userId);
    }
    
    public long countAvailableDoctors() {
        return doctorRepository.countByIsAvailableTrue();
    }
}
