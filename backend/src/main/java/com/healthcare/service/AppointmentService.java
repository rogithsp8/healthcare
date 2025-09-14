package com.healthcare.service;

import com.healthcare.entity.Appointment;
import com.healthcare.entity.AppointmentStatus;
import com.healthcare.entity.Doctor;
import com.healthcare.entity.User;
import com.healthcare.repository.AppointmentRepository;
import com.healthcare.repository.DoctorRepository;
import com.healthcare.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Optional;

@Service
@Transactional
public class AppointmentService {
    
    @Autowired
    private AppointmentRepository appointmentRepository;
    
    @Autowired
    private UserRepository userRepository;
    
    @Autowired
    private DoctorRepository doctorRepository;
    
    public Appointment createAppointment(Appointment appointment) {
        // Check if the time slot is available
        if (isTimeSlotAvailable(appointment.getDoctor().getId(), 
                               appointment.getAppointmentDate(), 
                               appointment.getAppointmentTime())) {
            return appointmentRepository.save(appointment);
        } else {
            throw new RuntimeException("Time slot is not available");
        }
    }
    
    public Appointment updateAppointment(Long id, Appointment appointmentDetails) {
        Appointment appointment = appointmentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Appointment not found with id: " + id));
        
        if (appointmentDetails.getReason() != null) {
            appointment.setReason(appointmentDetails.getReason());
        }
        if (appointmentDetails.getAppointmentDate() != null) {
            appointment.setAppointmentDate(appointmentDetails.getAppointmentDate());
        }
        if (appointmentDetails.getAppointmentTime() != null) {
            appointment.setAppointmentTime(appointmentDetails.getAppointmentTime());
        }
        if (appointmentDetails.getStatus() != null) {
            appointment.setStatus(appointmentDetails.getStatus());
        }
        if (appointmentDetails.getRejectionReason() != null) {
            appointment.setRejectionReason(appointmentDetails.getRejectionReason());
        }
        if (appointmentDetails.getNotes() != null) {
            appointment.setNotes(appointmentDetails.getNotes());
        }
        if (appointmentDetails.getDuration() != null) {
            appointment.setDuration(appointmentDetails.getDuration());
        }
        
        return appointmentRepository.save(appointment);
    }
    
    public Optional<Appointment> findById(Long id) {
        return appointmentRepository.findById(id);
    }
    
    public Page<Appointment> findByPatientId(Long patientId, Pageable pageable) {
        return appointmentRepository.findByPatientId(patientId, pageable);
    }
    
    public Page<Appointment> findByDoctorId(Long doctorId, Pageable pageable) {
        return appointmentRepository.findByDoctorId(doctorId, pageable);
    }
    
    public Page<Appointment> findByFilters(Long patientId, Long doctorId, AppointmentStatus status, Pageable pageable) {
        return appointmentRepository.findByFilters(patientId, doctorId, status, pageable);
    }
    
    public List<Appointment> findTodayAppointments(LocalDate date, Long doctorId) {
        return appointmentRepository.findTodayAppointments(date, doctorId);
    }
    
    public void deleteAppointment(Long id) {
        Appointment appointment = appointmentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Appointment not found with id: " + id));
        appointmentRepository.delete(appointment);
    }
    
    public boolean isTimeSlotAvailable(Long doctorId, LocalDate date, LocalTime time) {
        List<AppointmentStatus> conflictingStatuses = List.of(
            AppointmentStatus.PENDING, 
            AppointmentStatus.APPROVED
        );
        return !appointmentRepository.existsByDoctorIdAndAppointmentDateAndAppointmentTimeAndStatusIn(
            doctorId, date, time, conflictingStatuses);
    }
    
    public long countByStatus(AppointmentStatus status) {
        return appointmentRepository.countByStatus(status);
    }
}
