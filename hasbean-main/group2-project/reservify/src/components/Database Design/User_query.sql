
USE ReservationSystem;


-- Insert Users
INSERT INTO users (name, email, password, phone, role) 
VALUES 
('John Doe', 'john@example.com', 'hashed_password1', '123-456-7890', 'User'),
('Jane Smith', 'jane@example.com', 'hashed_password2', '987-654-3210', 'Admin'),
('Alice Brown', 'alice@example.com', 'hashed_password3', '555-789-1234', 'Manager');

-- Update User
UPDATE users 
SET phone = '555-111-2222', role = 'Admin' 
WHERE id = 1;

-- Delete User
DELETE FROM users WHERE id = 2;

-- Select All Users
SELECT * FROM users;

-- Select User by Role
SELECT * FROM users WHERE role = 'Admin';
