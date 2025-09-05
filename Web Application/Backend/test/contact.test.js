// Import the necessary libraries and the Express app
const request = require('supertest');
const { expect } = require('chai');
const app = require('../server'); // Assuming server.js is in the parent directory

// Import the database connection and the mysql2 library
const db = require('../Config/db'); // This is your main connection pool
const mysql = require('mysql2');

// We will create a separate connection pool for testing
const TEST_DB_CONFIG = {
    host: 'localhost',
    user: '',
    password: '',
    database: '', // Use a separate test database
    connectionLimit: 10
};

const testPool = mysql.createPool(TEST_DB_CONFIG);

describe('Contact Routes', () => {
    // Override the main database connection with the test pool
    const originalDbQuery = db.query; // Store a reference to the original query method
    before((done) => {
        // Replace the main db.query method with the testPool.query method
        db.query = testPool.query.bind(testPool);

        // Get a connection to create the table
        testPool.getConnection((err, connection) => {
            if (err) return done(err);

            // Drop the table if it exists to ensure a clean slate
            connection.query('DROP TABLE IF EXISTS contact_us', (err) => {
                if (err) {
                    connection.release();
                    return done(err);
                }

                // Create the contact_us table with the required columns
                const createTableSql = `
                    CREATE TABLE contact_us (
                        id INT AUTO_INCREMENT PRIMARY KEY,
                        name VARCHAR(255) NOT NULL,
                        email VARCHAR(255) NOT NULL,
                        subject VARCHAR(255) NOT NULL,
                        message TEXT NOT NULL,
                        status VARCHAR(50) DEFAULT 'pending',
                        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                    );
                `;
                connection.query(createTableSql, (createErr) => {
                    connection.release();
                    done(createErr);
                });
            });
        });
    });

    // Before each test, clear the table to ensure independence
    beforeEach((done) => {
        testPool.query('DELETE FROM contact_us', done);
    });

    // After all tests, clean up by dropping the test table and restoring the original db connection
    after((done) => {
        testPool.query('DROP TABLE contact_us', (err) => {
            // Restore the original db.query method
            db.query = originalDbQuery;
            if (err) return done(err);
            testPool.end(done); // Close the test pool connection
        });
    });

    // --- All your test cases remain the same from the previous setup ---

    // Test the POST /api/contact route
    it('should successfully submit a new contact message', (done) => {
        request(app)
            .post('/api/contact')
            .send({
                name: 'John Doe',
                email: 'john.doe@example.com',
                subject: 'Test Subject',
                message: 'This is a test message.'
            })
            .expect(201)
            .end((err, res) => {
                expect(res.body.message).to.equal('Contact message submitted successfully');
                done(err);
            });
    });

    // Test the GET /api/contacts route
    it('should retrieve all contact submissions', (done) => {
        // First, insert a new contact message to have data to retrieve
        const insertSql = 'INSERT INTO contact_us (name, email, subject, message) VALUES (?, ?, ?, ?)';
        testPool.query(insertSql, ['Jane Doe', 'jane.doe@example.com', 'Another Subject', 'Another message'], (err, result) => {
            if (err) return done(err);

            request(app)
                .get('/api/contacts')
                .expect(200)
                .end((err, res) => {
                    expect(res.body).to.be.an('array');
                    expect(res.body.length).to.equal(1);
                    expect(res.body[0].name).to.equal('Jane Doe');
                    done(err);
                });
        });
    });

    // Test the GET /api/contact/:id route
    it('should retrieve a single contact submission by ID', (done) => {
        // Insert a message to test retrieval
        const insertSql = 'INSERT INTO contact_us (name, email, subject, message) VALUES (?, ?, ?, ?)';
        testPool.query(insertSql, ['Alice', 'alice@test.com', 'Single Test', 'Single message'], (err, result) => {
            if (err) return done(err);
            const newId = result.insertId;

            request(app)
                .get(`/api/contact/${newId}`)
                .expect(200)
                .end((err, res) => {
                    expect(res.body).to.be.an('object');
                    expect(res.body.name).to.equal('Alice');
                    expect(res.body.id).to.equal(newId);
                    done(err);
                });
        });
    });

    // Test the DELETE /api/contact/:id route
    it('should delete a contact submission by ID', (done) => {
        // Insert a message to test deletion
        const insertSql = 'INSERT INTO contact_us (name, email, subject, message) VALUES (?, ?, ?, ?)';
        testPool.query(insertSql, ['Bob', 'bob@test.com', 'Delete Test', 'Delete message'], (err, result) => {
            if (err) return done(err);
            const newId = result.insertId;

            request(app)
                .delete(`/api/contact/${newId}`)
                .expect(200)
                .end((err, res) => {
                    expect(res.body.message).to.equal('Contact message deleted successfully');
                    
                    // Verify the record is actually deleted from the database
                    testPool.query('SELECT * FROM contact_us WHERE id = ?', [newId], (selectErr, selectResult) => {
                        expect(selectResult.length).to.equal(0);
                        done(err || selectErr);
                    });
                });
        });
    });

    // Test the POST /api/contact/:id/status route
    it('should update the status of a contact submission', (done) => {
        // Insert a message with 'pending' status
        const insertSql = 'INSERT INTO contact_us (name, email, subject, message, status) VALUES (?, ?, ?, ?, ?)';
        testPool.query(insertSql, ['Charlie', 'charlie@test.com', 'Status Test', 'Status message', 'pending'], (err, result) => {
            if (err) return done(err);
            const newId = result.insertId;

            request(app)
                .post(`/api/contact/${newId}/status`)
                .send({ status: 'resolved' })
                .expect(200)
                .end((err, res) => {
                    expect(res.body.message).to.equal('Contact message status updated successfully');
                    
                    // Verify the status is updated in the database
                    testPool.query('SELECT status FROM contact_us WHERE id = ?', [newId], (selectErr, selectResult) => {
                        expect(selectResult[0].status).to.equal('resolved');
                        done(err || selectErr);
                    });
                });
        });
    });
});