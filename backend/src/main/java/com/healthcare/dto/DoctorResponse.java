package com.healthcare.dto;

import com.healthcare.entity.Doctor;

public class DoctorResponse {
    private Long id;
    private String name;
    private String email;
    private String specialization;
    private String clinicName;
    private String contactInfo;
    private Integer experience;
    private Double consultationFee;
    private String bio;
    private Boolean isAvailable;
    
    public DoctorResponse(Doctor doctor) {
        this.id = doctor.getId();
        this.name = doctor.getUser() != null ? doctor.getUser().getName() : "Unknown";
        this.email = doctor.getUser() != null ? doctor.getUser().getEmail() : "";
        this.specialization = doctor.getSpecialization();
        this.clinicName = doctor.getClinicName();
        this.contactInfo = doctor.getContactInfo();
        this.experience = doctor.getExperience();
        this.consultationFee = doctor.getConsultationFee();
        this.bio = doctor.getBio();
        this.isAvailable = doctor.getIsAvailable();
    }
    
    // Getters
    public Long getId() { return id; }
    public String getName() { return name; }
    public String getEmail() { return email; }
    public String getSpecialization() { return specialization; }
    public String getClinicName() { return clinicName; }
    public String getContactInfo() { return contactInfo; }
    public Integer getExperience() { return experience; }
    public Double getConsultationFee() { return consultationFee; }
    public String getBio() { return bio; }
    public Boolean getIsAvailable() { return isAvailable; }
}