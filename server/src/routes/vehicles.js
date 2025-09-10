const { Router } = require('express');
const pool = require('../db/pool');

const router = Router();

// Create a vehicle for a customer
router.post('/', async (req, res, next) => {
  try {
    const { customerId, make, model, year, registrationNo } = req.body || {};
    if (!customerId || !make || !model) return res.status(400).json({ error: 'customerId, make, model required' });
    const [exists] = await pool.query('SELECT id FROM customers WHERE id = ?', [customerId]);
    if (exists.length === 0) return res.status(400).json({ error: 'customer not found' });
    const [r] = await pool.query(
      'INSERT INTO vehicles (customer_id, make, model, year, registration_no) VALUES (?, ?, ?, ?, ?)',
      [customerId, make, model, year || null, registrationNo || null]
    );
    res.status(201).json({ id: r.insertId, customerId, make, model, year: year || null, registrationNo: registrationNo || null });
  } catch (e) { next(e); }
});

// List vehicles (optionally by customerId)
router.get('/', async (req, res, next) => {
  try {
    const { customerId } = req.query || {};
    if (customerId) {
      const [rows] = await pool.query('SELECT * FROM vehicles WHERE customer_id = ? ORDER BY created_at DESC', [customerId]);
      return res.json(rows);
    }
    const [rows] = await pool.query('SELECT * FROM vehicles ORDER BY created_at DESC');
    res.json(rows);
  } catch (e) { next(e); }
});

module.exports = router;


