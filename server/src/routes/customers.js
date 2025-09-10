const { Router } = require('express');
const pool = require('../db/pool');

const router = Router();

router.post('/', async (req, res, next) => {
  try {
    const { name, phone, email } = req.body || {};
    if (!name) return res.status(400).json({ error: 'name required' });
    const [r] = await pool.query('INSERT INTO customers (name, phone, email) VALUES (?, ?, ?)', [name, phone || null, email || null]);
    res.status(201).json({ id: r.insertId, name, phone, email });
  } catch (e) { next(e); }
});

router.get('/', async (_req, res, next) => {
  try { const [rows] = await pool.query('SELECT * FROM customers ORDER BY id DESC'); res.json(rows); }
  catch (e) { next(e); }
});

module.exports = router;
