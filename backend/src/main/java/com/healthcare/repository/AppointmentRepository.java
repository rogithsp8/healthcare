package com.healthcare.repository;

import com.healthcare.entity.Appointment;
import com.healthcare.entity.AppointmentStatus;
import com.healthcare.entity.Doctor;
import com.healthcare.entity.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

@Repository
public interface AppointmentRepository extends JpaRepository<Appointment, Long> {
    
    Page<Appointment> findByPatientId(Long patientId, Pageable pageable);
    
    Page<Appointment> findByDoctorId(Long doctorId, Pageable pageable);
    
    Page<Appointment> findByPatientIdAndStatus(Long patientId, AppointmentStatus status, Pageable pageable);
    
    Page<Appointment> findByDoctorIdAndStatus(Long doctorId, AppointmentStatus status, Pageable pageable);
    
    @Query("SELECT a FROM Appointment a WHERE " +
           "(:patientId IS NULL OR a.patient.id = :patientId) AND " +
           "(:doctorId IS NULL OR a.doctor.id = :doctorId) AND " +
           "(:status IS NULL OR a.status = :status)")
    Page<Appointment> findByFilters(@Param("patientId") Long patientId,
                                    @Param("doctorId") Long doctorId,
                                    @Param("status") AppointmentStatus status,
                                    Pageable pageable);
    
    boolean existsByDoctorIdAndAppointmentDateAndAppointmentTimeAndStatusIn(
            Long doctorId, LocalDate appointmentDate, LocalTime appointmentTime, 
            List<AppointmentStatus> statuses);
    
    List<Appointment> findByPatientIdAndStatusOrderByAppointmentDateAscAppointmentTimeAsc(
            Long patientId, AppointmentStatus status);
    
    List<Appointment> findByDoctorIdAndStatusOrderByAppointmentDateAscAppointmentTimeAsc(
            Long doctorId, AppointmentStatus status);
    
    @Query("SELECT a FROM Appointment a WHERE " +
           "a.appointmentDate = :date AND " +
           "a.status = 'APPROVED' AND " +
           "(:doctorId IS NULL OR a.doctor.id = :doctorId)")
    List<Appointment> findTodayAppointments(@Param("date") LocalDate date, 
                                           @Param("doctorId") Long doctorId);
    
    long countByStatus(AppointmentStatus status);
    
    @Query("SELECT COUNT(a) FROM Appointment a WHERE a.createdAt >= :since")
    long countByCreatedAtAfter(@Param("since") java.time.LocalDateTime since);
}
