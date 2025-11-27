-- Initialize gobus database (run: mysql -u root -p < init.sql)
CREATE DATABASE IF NOT EXISTS gobus;
USE gobus;

CREATE TABLE IF NOT EXISTS buses (
  id INT AUTO_INCREMENT PRIMARY KEY,
  bus_number VARCHAR(20) NOT NULL,
  route VARCHAR(255) NOT NULL,
  type VARCHAR(50),
  departure_time TIME,
  arrival_time TIME,
  fare DECIMAL(10,2) DEFAULT 0
);

CREATE TABLE IF NOT EXISTS bookings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  bus_id INT,
  passenger_name VARCHAR(255),
  passenger_email VARCHAR(255),
  seat_number VARCHAR(20),
  amount DECIMAL(10,2),
  status VARCHAR(50) DEFAULT 'pending_payment',
  stripe_session_id VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (bus_id) REFERENCES buses(id) ON DELETE SET NULL
);

-- Insert sample bus
INSERT INTO buses (bus_number, route, type, departure_time, arrival_time, fare)
VALUES ('G-101', 'City A - City B', 'AC', '09:00:00', '13:00:00', 499.00),
       ('G-102', 'City B - City C', 'Non-AC', '11:30:00', '15:00:00', 299.00);
