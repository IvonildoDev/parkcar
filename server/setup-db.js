const mysql = require('mysql2/promise');

async function setupDatabase() {
    try {
        // Connect without database first
        const connection = await mysql.createConnection({
            host: 'localhost',
            user: 'root',
            password: ''
        });

        console.log('Connected to MySQL server');

        // Create database
        await connection.query('CREATE DATABASE IF NOT EXISTS parkcar');
        console.log('Database created/verified');

        // Use the database
        await connection.query('USE parkcar');

        // Create users table
        await connection.query(`
            CREATE TABLE IF NOT EXISTS users (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                matricula VARCHAR(50) NOT NULL UNIQUE,
                password VARCHAR(255) NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);
        console.log('Users table created');

        // Create settings table
        await connection.query(`
            CREATE TABLE IF NOT EXISTS settings (
                id INT AUTO_INCREMENT PRIMARY KEY,
                vehicle_type ENUM('carro', 'moto', 'caminhao') NOT NULL UNIQUE,
                hourly_rate DECIMAL(10, 2) DEFAULT 0.00,
                period_rate DECIMAL(10, 2) DEFAULT 0.00,
                overtime_rate DECIMAL(10, 2) DEFAULT 0.00,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            )
        `);
        console.log('Settings table created');

        // Create vehicles table
        await connection.query(`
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
            )
        `);
        console.log('Vehicles table created');

        // Insert default settings
        await connection.query(`
            INSERT INTO settings (vehicle_type, hourly_rate, period_rate, overtime_rate) VALUES
            ('carro', 5.00, 20.00, 2.00),
            ('moto', 3.00, 15.00, 1.00),
            ('caminhao', 10.00, 40.00, 5.00)
            ON DUPLICATE KEY UPDATE hourly_rate=hourly_rate
        `);
        console.log('Default settings inserted');

        // Insert default user
        await connection.query(`
            INSERT INTO users (name, matricula, password) VALUES
            ('Admin', 'admin', '123456')
            ON DUPLICATE KEY UPDATE name=name
        `);
        console.log('Default user inserted');

        // Verify user exists
        const [users] = await connection.query('SELECT * FROM users');
        console.log('\nUsers in database:', users);

        await connection.end();
        console.log('\n✅ Database setup completed successfully!');
        console.log('\n📝 Login credentials:');
        console.log('   Matrícula: admin');
        console.log('   Senha: 123456');

    } catch (error) {
        console.error('❌ Error setting up database:', error);
        process.exit(1);
    }
}

setupDatabase();
