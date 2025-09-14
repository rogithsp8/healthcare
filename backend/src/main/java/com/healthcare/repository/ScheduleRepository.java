package com.healthcare.repository;

import com.healthcare.entity.Schedule;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalTime;
import java.util.List;

@Repository
public interface ScheduleRepository extends JpaRepository<Schedule, Long> {
    
    List<Schedule> findByDoctorIdAndIsAvailableTrueOrderByDayOfWeekAscStartTimeAsc(Long doctorId);
    
    List<Schedule> findByDoctorIdAndDayOfWeekAndIsAvailableTrue(Long doctorId, Integer dayOfWeek);
    
    @Query("SELECT s FROM Schedule s WHERE " +
           "s.doctor.id = :doctorId AND " +
           "s.dayOfWeek = :dayOfWeek AND " +
           "s.isAvailable = true AND " +
           "s.startTime <= :time AND " +
           "s.endTime > :time")
    List<Schedule> findAvailableScheduleForTime(@Param("doctorId") Long doctorId,
                                                @Param("dayOfWeek") Integer dayOfWeek,
                                                @Param("time") LocalTime time);
    
    void deleteByDoctorId(Long doctorId);
}
