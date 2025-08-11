package com.hasbean.hasbean_backend.controller;

import com.hasbean.hasbean_backend.model.Reservation;
import com.hasbean.hasbean_backend.service.ReservationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/reservations")
@CrossOrigin(
    origins = "http://localhost:5173")
public class ReservationController {

    @Autowired
    private ReservationService reservationService;

    // Get all reservations (for admin panel)
    @GetMapping("/all")
    public ResponseEntity<List<Reservation>> getAllReservations() {
        return ResponseEntity.ok(reservationService.getAllReservations());
    }

    // Get reservations for a specific user
    @GetMapping("/user/{email}")
    public List<Reservation> getUserReservations(@PathVariable String email) {
        return reservationService.getUserReservations(email);
    }

    // Create a new reservation
    @PostMapping("/book")
    public ResponseEntity<Reservation> makeReservation(@RequestBody Reservation reservation, @RequestParam String email) {
        return ResponseEntity.ok(reservationService.saveReservation(reservation, email));
    }

    // Update a reservation
    @PutMapping("/{id}")
    public ResponseEntity<Reservation> updateReservation(@PathVariable Long id, @RequestBody Reservation reservation) {
        return ResponseEntity.ok(reservationService.updateReservation(id, reservation));
    }

    // Update reservation status
    @PutMapping("/{id}/status")
    public ResponseEntity<Reservation> updateReservationStatus(@PathVariable Long id, @RequestBody String status) {
        return ResponseEntity.ok(reservationService.updateReservationStatus(id, status));
    }

    // Delete a reservation
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteReservation(@PathVariable Long id) {
        reservationService.deleteReservation(id);
        return ResponseEntity.noContent().build();
    }


    // Get today's reservation count
    @GetMapping("/count/today")
    public ResponseEntity<Integer> getTodayReservationsCount() {
        return ResponseEntity.ok(reservationService.getReservationsCountForToday());
    }
    
    // Get recent reservations for activity feed
    @GetMapping("/recent")
    public ResponseEntity<List<Reservation>> getRecentReservations(@RequestParam(defaultValue = "5") int limit) {
        return ResponseEntity.ok(reservationService.getRecentReservations(limit));
    }
    
    // Get reservation counts for date range (useful for trends)
    @GetMapping("/count/range")
    public ResponseEntity<Integer> getReservationsCountForRange(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate start,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate end) {
        return ResponseEntity.ok(reservationService.getReservationsCountForDateRange(start, end));
    }
    
    // Get weekly data for chart
    @GetMapping("/stats/weekly")
    public ResponseEntity<Map<String, Object>> getWeeklyStats() {
        LocalDate today = LocalDate.now();
        Map<String, Object> stats = new HashMap<>();
        
        // Get current week data
        LocalDate startOfWeek = today.minusDays(today.getDayOfWeek().getValue() - 1);
        LocalDate endOfWeek = startOfWeek.plusDays(6);
        int currentWeekCount = reservationService.getReservationsCountForDateRange(startOfWeek, endOfWeek);
        
        // Get previous week data
        LocalDate startOfPrevWeek = startOfWeek.minusDays(7);
        LocalDate endOfPrevWeek = endOfWeek.minusDays(7);
        int prevWeekCount = reservationService.getReservationsCountForDateRange(startOfPrevWeek, endOfPrevWeek);
        
        // Calculate percent change
        double percentChange = 0;
        if (prevWeekCount > 0) {
            percentChange = ((double)(currentWeekCount - prevWeekCount) / prevWeekCount) * 100;
        }
        
        stats.put("currentWeekCount", currentWeekCount);
        stats.put("previousWeekCount", prevWeekCount);
        stats.put("percentChange", Math.round(percentChange));
        
        return ResponseEntity.ok(stats);
    }
}