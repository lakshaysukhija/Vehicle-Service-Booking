const { Router } = require('express');
const pool = require('../db/pool');
const notify = require('../services/notify');

const router = Router();

router.post('/', async (req, res, next) => {
  const conn = await pool.getConnection();
  try {
    const { customerId, slotId } = req.body || {};
    if (!customerId || !slotId) return res.status(400).json({ error: 'customerId and slotId required' });

    await conn.beginTransaction();
    const [s] = await conn.query('SELECT id, is_booked FROM slots WHERE id = ?', [slotId]);
    if (s.length === 0) throw new Error('slot not found');
    if (s[0].is_booked) throw new Error('slot already booked');

    const [r] = await conn.query('INSERT INTO bookings (customer_id, slot_id, status) VALUES (?, ?, ?)', [customerId, slotId, 'scheduled']);
    await conn.query('UPDATE slots SET is_booked = 1 WHERE id = ?', [slotId]);
    await conn.commit();

    await notify.onBookingCreated(conn, r.insertId);
    res.status(201).json({ id: r.insertId });
  } catch (e) {
    await conn.rollback();
    next(e);
  } finally { conn.release(); }
});

router.get('/', async (_req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT b.id, b.status, b.created_at, c.name as customer_name, c.phone, c.email, s.start_time, s.end_time
       FROM bookings b
       JOIN customers c ON c.id = b.customer_id
       JOIN slots s ON s.id = b.slot_id
       ORDER BY b.created_at DESC`
    );
    res.json(rows);
  } catch (e) { next(e); }
});

router.patch('/:id/status', async (req, res, next) => {
  const { status } = req.body || {};
  if (!['scheduled','in_progress','completed','cancelled'].includes(status || '')) return res.status(400).json({ error: 'invalid status' });
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [rows] = await conn.query('SELECT id, slot_id FROM bookings WHERE id = ?', [req.params.id]);
    if (rows.length === 0) throw new Error('booking not found');
    await conn.query('UPDATE bookings SET status = ? WHERE id = ?', [status, req.params.id]);
    if (status === 'cancelled') await conn.query('UPDATE slots SET is_booked = 0 WHERE id = ?', [rows[0].slot_id]);
    await conn.commit();
    await notify.onBookingStatusUpdated(conn, parseInt(req.params.id, 10), status);
    res.json({ id: parseInt(req.params.id, 10), status });
  } catch (e) { await conn.rollback(); next(e); }
  finally { conn.release(); }
});

module.exports = router;
