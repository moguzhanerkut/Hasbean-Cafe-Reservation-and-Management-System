USE ReservationSystem;

-- Insert Menu Items
INSERT INTO menu (name, description, price, category, featured, image)
VALUES 
('Cappuccino', 'Espresso with steamed milk and foam', 5.00, 'Coffee', TRUE, '/uploads/cappuccino.jpg'),
('Americano', 'Espresso with hot water', 4.50, 'Coffee', FALSE, '/uploads/americano.jpg'),
('Green Tea', 'Fresh brewed green tea', 3.50, 'Tea', TRUE, '/uploads/green_tea.jpg');

-- Update Menu Item
UPDATE menu 
SET price = 5.50, featured = FALSE, image = '/uploads/new_cappuccino.jpg' 
WHERE id = 1;

-- Delete Menu Item
DELETE FROM menu WHERE id = 2;

-- Select All Menu Items
SELECT * FROM menu;

-- Select Featured Products
SELECT * FROM menu WHERE featured = TRUE;
