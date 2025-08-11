package com.hasbean.hasbean_backend.controller;

import com.hasbean.hasbean_backend.model.Reservation;
import com.hasbean.hasbean_backend.repository.ReservationRepository;
import com.hasbean.hasbean_backend.service.EmailService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/confirm")
public class ConfirmController {

    @Autowired
    private ReservationRepository reservationRepository;

    @Autowired
    private EmailService emailService;

    // JSON'dan "status" alanını almak için iç sınıf
    public static class StatusWrapper {
        public String status;
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<?> updateReservationStatus(
            @PathVariable Long id,
            @RequestBody StatusWrapper request) {

        String newStatus = request.status != null ? request.status.trim() : "";

        Reservation reservation = reservationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Reservation not found"));

        reservation.setStatus(newStatus);
        reservationRepository.save(reservation);

        System.out.println("🧾 Gelen status: " + newStatus);

        if ("Confirmed".equalsIgnoreCase(newStatus)) {
            System.out.println("📧 E-posta gönderiliyor...");
            emailService.sendReservationConfirmation(
                reservation.getEmail(),
                reservation.getName(),
                reservation.getDate().toString(),
                reservation.getTime().toString(),
                reservation.getPersonCount()
            );
        }

        return ResponseEntity.ok("Reservation status updated successfully.");
    }
}