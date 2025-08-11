package com.hasbean.hasbean_backend.model;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.LocalTime;

@Entity
@Table(name = "time_slots")
public class TimeSlot {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private LocalDate date;
    private LocalTime time;
    
    private int totalCapacity;
    private int bookedCount;
    
    private boolean available = true;

    // Constructors
    public TimeSlot() {
    }
    
    public TimeSlot(LocalDate date, LocalTime time, int totalCapacity) {
        this.date = date;
        this.time = time;
        this.totalCapacity = totalCapacity;
        this.bookedCount = 0;
    }
    
    // Getters and Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public LocalDate getDate() {
        return date;
    }

    public void setDate(LocalDate date) {
        this.date = date;
    }

    public LocalTime getTime() {
        return time;
    }

    public void setTime(LocalTime time) {
        this.time = time;
    }

    public int getTotalCapacity() {
        return totalCapacity;
    }

    public void setTotalCapacity(int totalCapacity) {
        this.totalCapacity = totalCapacity;
    }

    public int getBookedCount() {
        return bookedCount;
    }

    public void setBookedCount(int bookedCount) {
        this.bookedCount = bookedCount;
        // Update availability based on capacity
        this.available = (bookedCount < totalCapacity);
    }
    
    public boolean isAvailable() {
        return available;
    }

    public void setAvailable(boolean available) {
        this.available = available;
    }
    
    public int getRemainingSlots() {
        return Math.max(0, totalCapacity - bookedCount);
    }
    
    // Helper method to increment booked count
    public void incrementBookedCount() {
        this.bookedCount++;
        if (this.bookedCount >= this.totalCapacity) {
            this.available = false;
        }
    }
    
    // Helper method to decrement booked count
    public void decrementBookedCount() {
        if (this.bookedCount > 0) {
            this.bookedCount--;
            this.available = true;
        }
    }
}