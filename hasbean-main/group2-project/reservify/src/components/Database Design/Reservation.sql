USE ReservationSystem;

-- Insert Reservations
INSERT INTO reservations (user_id, name, date, time, phone, status)
VALUES 
(1, 'John Doe', '2025-03-15', '19:30', '555-987-6543', 'pending'),
(3, 'Alice Brown', '2025-03-16', '20:00', '555-123-4567', 'confirmed'),
(1, 'John Doe', '2025-03-17', '18:00', '555-987-6543', 'canceled');

-- Update Reservation Status
UPDATE reservations 
SET status = 'confirmed' 
WHERE id = 1;

-- Delete Reservation
DELETE FROM reservations WHERE id = 2;

-- Select All Reservations
SELECT * FROM reservations;

-- Select Reservations by Status
SELECT * FROM reservations WHERE status = 'pending';
