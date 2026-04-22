const { Pool, Client } = require("pg");
require("dotenv").config();

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: {
        rejectUnauthorized: false,
    }
});

pool.connect((err, client, release) => {
    if (err) {
        console.log("error connecting to database", err);
        process.exit(1);
    }
    console.log("connected to database");
    release();
});

module.exports = pool;  