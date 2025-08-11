package com.hasbean.hasbean_backend.repository;

import com.hasbean.hasbean_backend.model.TimeSlot;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface TimeSlotRepository extends JpaRepository<TimeSlot, Long> {
    
    // Find all time slots for a specific date
    List<TimeSlot> findByDate(LocalDate date);
    
    // Find all available time slots for a specific date
    List<TimeSlot> findByDateAndAvailableTrue(LocalDate date);
    
    // Find a specific time slot by date and time
    Optional<TimeSlot> findByDateAndTime(LocalDate date, LocalTime time);
    
    // Check if a time slot exists
    boolean existsByDateAndTime(LocalDate date, LocalTime time);
}