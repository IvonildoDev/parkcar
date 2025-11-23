CREATE DATABASE IF NOT EXISTS parkcar;
USE parkcar;

CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    matricula VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL, -- In a real app, hash this!
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS settings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    vehicle_type ENUM('carro', 'moto', 'caminhao') NOT NULL UNIQUE,
    hourly_rate DECIMAL(10, 2) DEFAULT 0.00,
    period_rate DECIMAL(10, 2) DEFAULT 0.00, -- For fixed periods (e.g. 6h)
    overtime_rate DECIMAL(10, 2) DEFAULT 0.00, -- Per hour after period
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS vehicles (
    id INT AUTO_INCREMENT PRIMARY KEY,
    placa VARCHAR(20) NOT NULL,
    tipo ENUM('carro', 'moto', 'caminhao') NOT NULL,
    entry_time DATETIME NOT NULL,
    exit_time DATETIME,
    duration VARCHAR(50),
    amount DECIMAL(10, 2),
    payment_method ENUM('dinheiro', 'cartao', 'pix'),
    status ENUM('parked', 'exited') DEFAULT 'parked',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Seed Initial Settings
INSERT INTO settings (vehicle_type, hourly_rate, period_rate, overtime_rate) VALUES
('carro', 5.00, 20.00, 2.00),
('moto', 3.00, 15.00, 1.00),
('caminhao', 10.00, 40.00, 5.00)
ON DUPLICATE KEY UPDATE hourly_rate=hourly_rate;

-- Seed Initial User (Admin)
INSERT INTO users (name, matricula, password) VALUES
('Admin', 'admin', '123456')
ON DUPLICATE KEY UPDATE name=name;
