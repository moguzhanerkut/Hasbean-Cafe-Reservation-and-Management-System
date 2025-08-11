package com.hasbean.hasbean_backend.repository;

import com.hasbean.hasbean_backend.model.Reservation;
import com.hasbean.hasbean_backend.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;

public interface ReservationRepository extends JpaRepository<Reservation, Long> {
    List<Reservation> findByUser(User user);
    List<Reservation> findByDate(LocalDate date);
    int countByDate(LocalDate date);
    List<Reservation> findByEmail(String email);

    @Query("SELECT COUNT(r) FROM Reservation r WHERE r.date BETWEEN :startDate AND :endDate")
    int countByDateBetween(@Param("startDate") LocalDate startDate, @Param("endDate") LocalDate endDate);

    @Query(value = "SELECT * FROM reservations ORDER BY created_at DESC LIMIT 10", nativeQuery = true)
    List<Reservation> findTopByOrderByCreatedAtDesc();

    @Query(value = "SELECT HOUR(time) as hour, COUNT(*) as count FROM reservations GROUP BY HOUR(time) ORDER BY count DESC LIMIT 10", nativeQuery = true)
    List<Object[]> findPopularReservationHours();
}