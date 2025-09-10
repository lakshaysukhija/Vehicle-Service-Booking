const app = require('./app');
const config = require('./config/env');
const pool = require('./db/pool');

async function start() {
  const port = config.port || 4000;
  try {
    const connection = await pool.getConnection();
    await connection.ping();
    connection.release();
    // eslint-disable-next-line no-console
    console.log('Database connection successful');
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('Database connection failed:', err.message);
  }

  app.listen(port, () => {
    // eslint-disable-next-line no-console
    console.log(`Server listening on http://localhost:${port}`);
  });
}

start();


