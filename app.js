const express = require('express');
const mysql = require('mysql2');
const app = express();

// Create MySQL connection matching your exact credentials
const connection = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'Republic_C207',
    database: 'c237_studentlistapp'
});

connection.connect((err) => {
    if (err) {
        console.error('Error connecting to MySQL:', err);
        return;
    }
    console.log('Connected to MySQL database');
});

// Set up view engine
app.set('view engine', 'ejs');
// enable static files
app.use(express.static('public'));
// enable form processing
app.use(express.urlencoded({
    extended: false
}));

// 1. ROUTE: View all students (index.ejs)
app.get('/', (req, res) => {
    const sql = 'SELECT * FROM student';
    // Fetch data from MySQL
    connection.query(sql, (error, results) => {
        if (error) {
            console.error('Database query error:', error.message);
            return res.send('Error Retrieving students');
        }
        // Render HTML page with data
        res.render('index', { students: results });
    });
});

// 2. ROUTE: Individual student info profile page (student.ejs)
app.get('/student/:id', (req, res) => {
    // Extract the student ID from the request parameters
    const studentId = req.params.id;
    // CRITICAL FIX: Changed column filter target name to 'studentid' to match your database schema
    const sql = 'SELECT * FROM student WHERE studentid = ?';
    
    // Fetch data from MySQL based on the student ID
    connection.query(sql, [studentId], (error, results) => {
        if (error) {
            console.error('Database query error:', error.message);
            return res.send('Error Retrieving student by ID');
        }
        // Check if any student with the given ID was found
        if (results.length > 0) {
            // Render HTML page with the student data
            res.render('student', { student: results[0] });
        } else {
            // If no student with the given ID was found
            res.send('Student not found');
        }
    });
});

// 3. ROUTE: Render blank form view page
app.get('/addStudent', (req, res) => {
    res.render('addStudent');
});

// 4. ROUTE: Process and write newly entered records into the database schema
app.post('/addStudent', (req, res) => {
    // Extract values matching the 'name' attributes from your HTML form input tags
    const { name, dob, contact, image } = req.body;
    
    // CRITICAL FIX: Column names updated to perfectly mirror your table schema fields
    const sql = 'INSERT INTO student (name, dob, contact, image) VALUES (?, ?, ?, ?)';
    
    // Insert the new student into the database
    connection.query(sql, [name, dob, contact, image], (error, results) => {
        if (error) {
            console.error("Error adding student to database:", error.message);
            res.send('Error adding student: ' + error.message);
        } else {
            // Success response redirect loop maps user safely back to home screen matrix
            res.redirect('/');
        }
    });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));