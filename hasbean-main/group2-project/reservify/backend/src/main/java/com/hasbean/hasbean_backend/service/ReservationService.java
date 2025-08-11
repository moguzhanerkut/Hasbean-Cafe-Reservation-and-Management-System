package com.hasbean.hasbean_backend.service;

import com.hasbean.hasbean_backend.model.Reservation;
import com.hasbean.hasbean_backend.model.User;
import com.hasbean.hasbean_backend.repository.ReservationRepository;
import com.hasbean.hasbean_backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
public class ReservationService {

    @Autowired
    private ReservationRepository reservationRepository;

    @Autowired
    private UserRepository userRepository;
    
    @Autowired
    private TimeSlotService timeSlotService;

    // Get all reservations (for admin panel)
    public List<Reservation> getAllReservations() {
        return reservationRepository.findAll();
    }

    // Get reservations for a specific user
    public List<Reservation> getUserReservations(String email) {
        User user = userRepository.findByEmail(email).orElseThrow(() -> 
            new RuntimeException("User not found with email: " + email));
        return reservationRepository.findByUser(user);
    }

    // Create a new reservation
    @Transactional
    public Reservation saveReservation(Reservation reservation, String email) {
        // Validate and book the time slot first
        boolean isAvailable = timeSlotService.isTimeSlotAvailable(
            reservation.getDate(), 
            reservation.getTime(), 
            reservation.getPersonCount()
        );
        
        if (!isAvailable) {
            throw new RuntimeException("The selected time slot is not available");
        }
        
        // Book the time slot
        boolean booked = timeSlotService.bookTimeSlot(
            reservation.getDate(), 
            reservation.getTime(), 
            reservation.getPersonCount()
        );
        
        if (!booked) {
            throw new RuntimeException("Failed to book the time slot");
        }
        
        // Now proceed with reservation creation
        User user = userRepository.findByEmail(email).orElseThrow(() -> 
            new RuntimeException("User not found with email: " + email));
            
        reservation.setUser(user);

        // Assign unique table number like A1, B2, etc.
        List<Reservation> sameDate = reservationRepository.findByDate(reservation.getDate());
        int nextTable = (sameDate.size() % 20) + 1;
        char section = (char) ('A' + (nextTable / 5)); // A-D sections
        reservation.setTableNumber(section + "-" + (nextTable % 5 + 1));

        return reservationRepository.save(reservation);
    }

    // Update a reservation
    @Transactional
    public Reservation updateReservation(Long id, Reservation updatedReservation) {
        Reservation existing = reservationRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Reservation not found"));
            
        // Check if time slot changed
        boolean timeSlotChanged = 
            !existing.getDate().equals(updatedReservation.getDate()) ||
            !existing.getTime().equals(updatedReservation.getTime()) ||
            existing.getPersonCount() != updatedReservation.getPersonCount();
            
        if (timeSlotChanged) {
            // Release old time slot
            timeSlotService.cancelBooking(
                existing.getDate(),
                existing.getTime(),
                existing.getPersonCount()
            );
            
            // Check new time slot availability
            boolean isAvailable = timeSlotService.isTimeSlotAvailable(
                updatedReservation.getDate(),
                updatedReservation.getTime(),
                updatedReservation.getPersonCount()
            );
            
            if (!isAvailable) {
                throw new IllegalArgumentException("The requested time slot is not available");
            }
            
            // Book new time slot
            timeSlotService.bookTimeSlot(
                updatedReservation.getDate(),
                updatedReservation.getTime(),
                updatedReservation.getPersonCount()
            );
        }
        
        // Update fields
        existing.setName(updatedReservation.getName());
        existing.setEmail(updatedReservation.getEmail());
        existing.setPhone(updatedReservation.getPhone());
        existing.setDate(updatedReservation.getDate());
        existing.setTime(updatedReservation.getTime());
        existing.setPersonCount(updatedReservation.getPersonCount());
        existing.setSpecialRequests(updatedReservation.getSpecialRequests());
        existing.setTableNumber(updatedReservation.getTableNumber());
        existing.setStatus(updatedReservation.getStatus());
        
        return reservationRepository.save(existing);
    }

    // Update only the status of a reservation
    @Transactional
    public Reservation updateReservationStatus(Long id, String status) {
        Reservation reservation = reservationRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Reservation not found"));
            
        reservation.setStatus(status);
        return reservationRepository.save(reservation);
    }

    // Delete a reservation
    @Transactional
    public void deleteReservation(Long id) {
        Reservation reservation = reservationRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Reservation not found"));
            
        // Release the time slot
        timeSlotService.cancelBooking(
            reservation.getDate(),
            reservation.getTime(),
            reservation.getPersonCount()
        );
        
        reservationRepository.delete(reservation);
    }

    public int getReservationsCountForToday() {
        LocalDate today = LocalDate.now();
        return reservationRepository.countByDate(today);
    }
    
    public int getReservationsCountForDateRange(LocalDate startDate, LocalDate endDate) {
        return reservationRepository.countByDateBetween(startDate, endDate);
    }
    
    public List<Reservation> getRecentReservations(int limit) {
        return reservationRepository.findTopByOrderByCreatedAtDesc();
    }
}