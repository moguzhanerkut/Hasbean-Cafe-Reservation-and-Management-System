const mysql = require('mysql2');

// Create a MySQL connection
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',    
    password: 'Airpods2',         
    database: 'hasbean' 
});

// Connect to MySQL
db.connect((err) => {
    if (err) {
        console.error('❌ MySQL Connection Failed:', err.message);
        return;
    }
    console.log('✅ MySQL Connected...');
});

// Export the database connection
module.exports = db;
