const { Router } = require('express');
const pool = require('../db/pool');

const router = Router();

router.post('/', async (req, res, next) => {
  try {
    const { startTime, endTime } = req.body || {};
    if (!startTime || !endTime) return res.status(400).json({ error: 'startTime and endTime required' });
    const [r] = await pool.query('INSERT INTO slots (start_time, end_time, is_booked) VALUES (?, ?, 0)', [startTime, endTime]);
    res.status(201).json({ id: r.insertId, startTime, endTime, is_booked: 0 });
  } catch (e) { next(e); }
});

router.get('/', async (_req, res, next) => {
  try { const [rows] = await pool.query('SELECT * FROM slots ORDER BY start_time ASC'); res.json(rows); }
  catch (e) { next(e); }
});

module.exports = router;
