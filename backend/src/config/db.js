// Pool de conexiones a PostgreSQL gestionado con pg
const { Pool } = require('pg');
const config = require('./env');

const pool = new Pool(config.db);

module.exports = pool;