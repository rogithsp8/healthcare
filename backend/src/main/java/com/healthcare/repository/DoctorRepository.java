package com.healthcare.repository;

import com.healthcare.entity.Doctor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface DoctorRepository extends JpaRepository<Doctor, Long> {
    
    @Query("SELECT d FROM Doctor d WHERE d.user.id = :userId")
    Optional<Doctor> findByUserId(@Param("userId") Long userId);
    
    @Query("SELECT COUNT(d) > 0 FROM Doctor d WHERE d.user.id = :userId")
    boolean existsByUserId(@Param("userId") Long userId);
    
    Page<Doctor> findByIsAvailableTrue(Pageable pageable);
    
    @Query("SELECT d FROM Doctor d WHERE " +
           "d.isAvailable = true AND " +
           "(:specialization IS NULL OR LOWER(d.specialization) LIKE LOWER(CONCAT('%', :specialization, '%'))) AND " +
           "(:search IS NULL OR LOWER(d.specialization) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(d.clinicName) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(d.user.name) LIKE LOWER(CONCAT('%', :search, '%')))")
    Page<Doctor> findByFilters(@Param("specialization") String specialization,
                               @Param("search") String search,
                               Pageable pageable);
    
    long countByIsAvailableTrue();
}
