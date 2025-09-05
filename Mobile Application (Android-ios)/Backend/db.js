const mysql = require('mysql2');

// Create a connection pool
const db = mysql.createPool({
  host: '',
  user: '',              // Replace with your MySQL username
  password: '', // Replace with your MySQL password
  database: '', // Replace with your MySQL database name
});

db.getConnection((err) => {
  if (err) {
    console.error('Error connecting to MySQL database:', err.stack);
    return;
  }
  console.log('Connected to MySQL database');
});

module.exports = db.promise();  // Export for use with promises
