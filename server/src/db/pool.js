const mysql = require('mysql2/promise');
const config = require('../config/env');
module.exports = mysql.createPool(config.db);
