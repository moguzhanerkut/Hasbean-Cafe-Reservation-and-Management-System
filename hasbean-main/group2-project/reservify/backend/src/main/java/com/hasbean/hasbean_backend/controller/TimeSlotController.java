package com.hasbean.hasbean_backend.controller;

import com.hasbean.hasbean_backend.service.TimeSlotService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.Map;

@RestController
@RequestMapping("/api/timeslots")
@CrossOrigin(origins = "http://localhost:5173")
public class TimeSlotController {

    @Autowired
    private TimeSlotService timeSlotService;
    
    /**
     * Get available time slots for a specific date
     */
    @GetMapping("/{date}")
    public ResponseEntity<Map<String, Integer>> getAvailableTimeSlots(
            @PathVariable @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        
        Map<String, Integer> availableSlots = timeSlotService.getAvailableTimeSlots(date);
        return ResponseEntity.ok(availableSlots);
    }
    
    /**
     * Check if a specific time slot is available
     */
    @GetMapping("/check")
    public ResponseEntity<Boolean> checkTimeSlotAvailability(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.TIME) LocalTime time,
            @RequestParam int guests) {
        
        boolean isAvailable = timeSlotService.isTimeSlotAvailable(date, time, guests);
        return ResponseEntity.ok(isAvailable);
    }
    
    /**
     * Admin endpoint to update time slot capacity
     */
    @PutMapping("/capacity")
    public ResponseEntity<Void> updateTimeSlotCapacity(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.TIME) LocalTime time,
            @RequestParam int capacity) {
        
        timeSlotService.updateTimeSlotCapacity(date, time, capacity);
        return ResponseEntity.ok().build();
    }
}