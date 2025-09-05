// db.js
const mysql = require('mysql2');

// Create a connection pool to the MySQL database
const pool = mysql.createPool({
  host: '',           // Replace with your MySQL server address
  user: '',       // Replace with your MySQL username
  password: '',   // Replace with your MySQL password
  database: '',          // Specify the database name
  waitForConnections: true,
  connectionLimit: 10,         // Number of connections allowed
  queueLimit: 0
});

// Test the connection
pool.getConnection((err, connection) => {
  if (err) {
    console.error('Error connecting to the database: ' + err.stack);
    return;
  }
  console.log('Connected to the database as ID ' + connection.threadId);
  connection.release(); // Release connection back to the pool
});

// Export the pool for use in other files
module.exports = pool;

