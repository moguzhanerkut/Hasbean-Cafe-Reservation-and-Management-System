package com.hasbean.hasbean_backend.service;

import com.hasbean.hasbean_backend.model.TimeSlot;
import com.hasbean.hasbean_backend.repository.TimeSlotRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
public class TimeSlotService {

    @Autowired
    private TimeSlotRepository timeSlotRepository;
    
    /**
     * Get all available time slots for a specific date
     */
    public Map<String, Integer> getAvailableTimeSlots(LocalDate date) {
        // Ensure time slots exist for the date
        generateTimeSlotsIfNeeded(date);
        
        // Get all time slots for the date
        List<TimeSlot> slots = timeSlotRepository.findByDate(date);
        Map<String, Integer> availabilityMap = new HashMap<>();
        
        for (TimeSlot slot : slots) {
            // Format time as "HH:00" to match frontend format
            String timeStr = String.format("%02d:00", slot.getTime().getHour());
            availabilityMap.put(timeStr, slot.getRemainingSlots());
        }
        
        return availabilityMap;
    }
    
    /**
     * Check if a time slot is available and has enough capacity
     */
    public boolean isTimeSlotAvailable(LocalDate date, LocalTime time, int guestCount) {
        Optional<TimeSlot> slotOpt = timeSlotRepository.findByDateAndTime(date, time);
        
        if (slotOpt.isPresent()) {
            TimeSlot slot = slotOpt.get();
            return slot.isAvailable() && (slot.getRemainingSlots() >= guestCount);
        }
        
        return false;
    }
    
    /**
     * Book a time slot by incrementing the booked count
     */
    public boolean bookTimeSlot(LocalDate date, LocalTime time, int guestCount) {
        Optional<TimeSlot> slotOpt = timeSlotRepository.findByDateAndTime(date, time);
        
        if (slotOpt.isPresent()) {
            TimeSlot slot = slotOpt.get();
            if (slot.isAvailable() && (slot.getRemainingSlots() >= guestCount)) {
                // Update booked count
                slot.setBookedCount(slot.getBookedCount() + guestCount);
                timeSlotRepository.save(slot);
                return true;
            }
        }
        
        return false;
    }
    
    /**
     * Cancel a booking by decrementing the booked count
     */
    public boolean cancelBooking(LocalDate date, LocalTime time, int guestCount) {
        Optional<TimeSlot> slotOpt = timeSlotRepository.findByDateAndTime(date, time);
        
        if (slotOpt.isPresent()) {
            TimeSlot slot = slotOpt.get();
            if (slot.getBookedCount() >= guestCount) {
                slot.setBookedCount(slot.getBookedCount() - guestCount);
                timeSlotRepository.save(slot);
                return true;
            }
        }
        
        return false;
    }
    
    /**
     * Generate time slots for a date if they don't exist
     */
    public void generateTimeSlotsIfNeeded(LocalDate date) {
        List<TimeSlot> existingSlots = timeSlotRepository.findByDate(date);
        
        if (!existingSlots.isEmpty()) {
            return; // Time slots already exist for this date
        }
        
        // Get day of week
        DayOfWeek dayOfWeek = date.getDayOfWeek();
        boolean isWeekend = (dayOfWeek == DayOfWeek.SATURDAY || dayOfWeek == DayOfWeek.SUNDAY);
        
        // Default capacity for each time slot
        int defaultCapacity = 8;
        
        if (isWeekend) {
            // Weekend time slots (11:00 - 19:00)
            for (int hour = 11; hour <= 19; hour++) {
                createTimeSlot(date, LocalTime.of(hour, 0), defaultCapacity);
            }
        } else {
            // Weekday time slots (12:00 - 15:00 and 18:00 - 19:00)
            for (int hour = 12; hour <= 15; hour++) {
                createTimeSlot(date, LocalTime.of(hour, 0), defaultCapacity);
            }
            for (int hour = 18; hour <= 19; hour++) {
                createTimeSlot(date, LocalTime.of(hour, 0), defaultCapacity);
            }
        }
    }
    
    /**
     * Create a new time slot
     */
    private TimeSlot createTimeSlot(LocalDate date, LocalTime time, int capacity) {
        TimeSlot slot = new TimeSlot(date, time, capacity);
        return timeSlotRepository.save(slot);
    }
    
    /**
     * Update time slot capacity
     */
    public void updateTimeSlotCapacity(LocalDate date, LocalTime time, int newCapacity) {
        Optional<TimeSlot> slotOpt = timeSlotRepository.findByDateAndTime(date, time);
        
        if (slotOpt.isPresent()) {
            TimeSlot slot = slotOpt.get();
            slot.setTotalCapacity(newCapacity);
            
            // Update availability based on new capacity
            slot.setAvailable(slot.getBookedCount() < newCapacity);
            
            timeSlotRepository.save(slot);
        }
    }
}