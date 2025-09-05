// civil3/backend/Controllers/emailController.js
const express = require('express');
const nodemailer = require('nodemailer'); // Import nodemailer

const router = express.Router();

// --- Nodemailer Transporter Setup ---
// IMPORTANT: Replace with your actual email service credentials.
// For Gmail, you might need to enable "Less secure app access" or use App Passwords.
// For production, use environment variables for these credentials.
const transporter = nodemailer.createTransport({
    service: 'gmail', // or 'outlook', 'yahoo', or  SMTP host
    auth: {
        user: '',    //add your email
        pass: '' //add your passkey
    }
});

// --- ROUTE: Send Appointment Confirmation Email (UNPROTECTED) ---
router.post('/appointments/send-email', async (req, res) => {
    const { customer_name, email, appointment_date, contractor_name, contact_number } = req.body;

    if (!customer_name || !email || !appointment_date || !contractor_name) {
        return res.status(400).json({ message: 'Missing required email details (customer name, email, date, contractor name).' });
    }

    try {
        const mailOptions = {
            from: 'your_email@gmail.com', 
            to: email,
            subject: 'Appointment Confirmation',
            html: `
                <p>Dear ${customer_name},</p>
                <p>Your appointment has been successfully confirmed!</p>
                <p><strong>Contractor:</strong> ${contractor_name}</p>
                <p><strong>Date:</strong> ${new Date(appointment_date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                ${contact_number ? `<p><strong>Contact Number:</strong> ${contact_number}</p>` : ''}
                <p>We look forward to seeing you.</p>
                <p>Best regards,</p>
                <p>Your Civil3 Team</p>
            `,
        };

        await transporter.sendMail(mailOptions);
        res.status(200).json({ message: 'Confirmation email sent successfully!' });
    } catch (error) {
        console.error('Error sending email:', error);
        res.status(500).json({ message: 'Failed to send confirmation email.', error: error.message });
    }
});

module.exports = router;
