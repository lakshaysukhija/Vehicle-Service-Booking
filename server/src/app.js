const express = require('express');
const morgan = require('morgan');
const cors = require('cors');
const routes = require('./routes');
const pool = require('./db/pool');
const config = require('./config/env');

const app = express();
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

app.get('/health', (req, res) => res.json({ status: 'ok' }));
app.get('/health/db', async (_req, res) => {
  try {
    const connection = await pool.getConnection();
    await connection.ping();
    connection.release();
    res.json({ db: 'up' });
  } catch (e) {
    res.status(500).json({ db: 'down', error: e.message });
  }
});

app.get('/health/config', (_req, res) => {
  const env = config;
  const present = {
    PORT: !!env.port,
    DB_HOST: !!env.db.host,
    DB_PORT: !!env.db.port,
    DB_USER: !!env.db.user,
    DB_PASSWORD: env.db.password !== undefined && env.db.password !== null,
    DB_NAME: !!env.db.database,
  };
  res.json({ env: present });
});
app.use('/api', routes);

// 404 handler
app.use((req, res, _next) => {
  res.status(404).json({ error: 'Not Found' });
});

// Global error handler
app.use((err, _req, res, _next) => {
  const status = err.status || 500;
  res.status(status).json({ error: err.message || 'Internal Server Error' });
});

module.exports = app;
