const { pool } = require('./db');

module.exports = async () => {
  console.log('--- Tearing down test environment ---');
  if (pool) {
    console.log('Closing database pool...');
    await pool.end();
    console.log('Database pool closed.');
  } else {
    console.log('No database pool to close.');
  }
};
