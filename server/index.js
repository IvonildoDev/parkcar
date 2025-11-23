const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const db = require('./db');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(bodyParser.json());

// Helper function to format local datetime for MySQL
function formatLocalDateTime(dateObj) {
    const year = dateObj.getFullYear();
    const month = String(dateObj.getMonth() + 1).padStart(2, '0');
    const day = String(dateObj.getDate()).padStart(2, '0');
    const hours = String(dateObj.getHours()).padStart(2, '0');
    const minutes = String(dateObj.getMinutes()).padStart(2, '0');
    const seconds = String(dateObj.getSeconds()).padStart(2, '0');
    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
}

// --- Routes ---

// 1. Get All Vehicles (Active & History)
app.get('/api/vehicles', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM vehicles ORDER BY entry_time DESC');
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 2. Get Active Vehicles (Parked)
app.get('/api/vehicles/active', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM vehicles WHERE status = "parked" ORDER BY entry_time DESC');
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 3. Register Vehicle Entry
app.post('/api/vehicles', async (req, res) => {
    const { placa, tipo, horaEntrada } = req.body;

    // Convert time string (HH:MM) to Date object for today (local time)
    const now = new Date();
    const [hours, minutes] = horaEntrada.split(':');
    now.setHours(parseInt(hours), parseInt(minutes), 0, 0);
    const entryTime = formatLocalDateTime(now);

    try {
        const [result] = await db.query(
            'INSERT INTO vehicles (placa, tipo, entry_time, status) VALUES (?, ?, ?, "parked")',
            [placa, tipo, entryTime]
        );
        res.status(201).json({ id: result.insertId, message: 'Vehicle registered' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 4. Register Vehicle Exit
app.post('/api/vehicles/exit', async (req, res) => {
    const { placa, saida, permanencia, valor, pagamento } = req.body;

    // Convert exit time string to Date object (local time)
    const now = new Date();
    const [hours, minutes] = saida.split(':');
    now.setHours(parseInt(hours), parseInt(minutes), 0, 0);
    const exitTime = formatLocalDateTime(now);

    try {
        await db.query(
            'UPDATE vehicles SET exit_time = ?, duration = ?, amount = ?, payment_method = ?, status = "exited" WHERE placa = ? AND status = "parked"',
            [exitTime, permanencia, valor, pagamento, placa]
        );
        res.json({ message: 'Vehicle exited successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 5. Get Settings
app.get('/api/settings', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM settings');
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 6. Update Settings
app.post('/api/settings', async (req, res) => {
    const settings = req.body; // Array of settings
    try {
        for (const s of settings) {
            await db.query(
                'UPDATE settings SET hourly_rate = ?, period_rate = ?, overtime_rate = ? WHERE vehicle_type = ?',
                [s.hourly_rate, s.period_rate, s.overtime_rate, s.vehicle_type]
            );
        }
        res.json({ message: 'Settings updated' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 7. Dashboard Stats
app.get('/api/stats', async (req, res) => {
    try {
        const [active] = await db.query('SELECT COUNT(*) as count FROM vehicles WHERE status = "parked"');
        const [exits] = await db.query('SELECT COUNT(*) as count FROM vehicles WHERE status = "exited" AND DATE(exit_time) = CURDATE()');
        const [revenue] = await db.query('SELECT SUM(amount) as total FROM vehicles WHERE status = "exited"');

        res.json({
            activeCount: active[0].count,
            exitsToday: exits[0].count,
            totalRevenue: revenue[0].total || 0
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 8. Login
app.post('/api/login', async (req, res) => {
    const { matricula, password } = req.body;
    console.log('Login attempt:', { matricula, password });

    try {
        const [rows] = await db.query('SELECT * FROM users WHERE matricula = ? AND password = ?', [matricula, password]);
        console.log('Query result:', rows);

        if (rows.length > 0) {
            const user = rows[0];
            console.log('User found:', user);
            res.json({
                id: user.id,
                name: user.name,
                matricula: user.matricula
            });
        } else {
            console.log('No user found with these credentials');
            res.status(401).json({ error: 'Credenciais inválidas' });
        }
    } catch (err) {
        console.error('Login error:', err);
        res.status(500).json({ error: err.message });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
