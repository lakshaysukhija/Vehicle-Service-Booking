const { Router } = require('express');
const bookings = require('./bookings');
const customers = require('./customers');
const slots = require('./slots');
const vehicles = require('./vehicles');

const router = Router();
router.use('/bookings', bookings);
router.use('/customers', customers);
router.use('/slots', slots);
router.use('/vehicles', vehicles);
module.exports = router;
