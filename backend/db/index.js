// db/index.js
const { Pool } = require('pg');

let pool;

try {
    const poolConfig = process.env.DATABASE_URL
        ? {
            connectionString: process.env.DATABASE_URL,
            ssl: { rejectUnauthorized: false } // Required for Neon/Cloud DBs
          }
        : {
            user: process.env.DB_USERNAME,
            host: process.env.DB_HOST,
            database: process.env.DB_NAME,
            password: process.env.DB_PASSWORD,
            port: process.env.DB_PORT,
        };

    pool = new Pool(poolConfig);

    pool.on('connect', () => {
        console.log('\x1b[32mConnected to the PostgreSQL database!');
    });

    pool.on('error', (err) => {
        console.error('--- Critical Database Pool Error ---');
        console.error(err);
        process.exit(-1);
    });

} catch (err) {
    console.error('--- Error creating PostgreSQL Pool object ---');
    console.error(err);
    process.exit(-1);
}

const connectToDb = async () => {
    try {
        await pool.query('SELECT NOW()');
    } catch (error) {
        console.error('--- Initial Database Test Query FAILED ---');
        console.error(error);
        process.exit(-1);
    }
};

module.exports = {
    query: (text, params) => pool.query(text, params),
    pool,
    connectToDb,
};