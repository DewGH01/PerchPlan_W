const db = require('../db');
const nodemailer = require('nodemailer'); // Import nodemailer

 
const transporter = nodemailer.createTransport({
  host: "",  
  port: '',
  secure: false,  
  auth: {
    user: '',  //add your email
    pass: '',  //add your passkey
  },
  tls: {
     
    rejectUnauthorized: false
  }
});

 
const sendAppointmentConfirmationEmail = async (toEmail, appointmentDetails) => {
  const { customer_name, appointment_date, appointment_time, description, status } = appointmentDetails;

  const mailOptions = {
    from: '"PerchPlan.lk" <Dewmi Nimnadee PerchPlan.lk>', // Sender address
    to: toEmail, // List of receivers
    subject: `Appointment ${status === 'confirmed' ? 'Confirmed' : 'Updated'}!`, // Subject line
    html: `
      <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
        <h2 style="color: #007bff;">Appointment ${status === 'confirmed' ? 'Confirmation' : 'Update'}</h2>
        <p>Dear ${customer_name},</p>
        <p>Your appointment has been <strong>${status}</strong>.</p>
        <p><strong>Details:</strong></p>
        <ul>
          <li><strong>Date:</strong> ${new Date(appointment_date).toLocaleDateString()}</li>
          <li><strong>Time:</strong> ${appointment_time}</li>
          <li><strong>Description:</strong> ${description || 'N/A'}</li>
          <li><strong>Current Status:</strong> <span style="color: ${status === 'confirmed' ? '#28a745' : status === 'pending' ? '#ffc107' : '#dc3545'}; font-weight: bold;">${status.toUpperCase()}</span></li>
        </ul>
        <p>Thank you for choosing our service.</p>
        <p>Best regards,</p>
        <p>Your Company Team</p>
      </div>
    `,
  };

  try {
    let info = await transporter.sendMail(mailOptions);
    console.log("Message sent: %s", info.messageId);
    return true;
  } catch (error) {
    console.error("Error sending email:", error);
    return false;
  }
};

 
const createAppointment = async (req, res) => {
  console.log('--- Inside createAppointment ---');
   
  const userId = req.user.id;  

  const { customer_name, customer_email, customer_phone_number, appointment_date, appointment_time, description } = req.body;

  if (!userId || !customer_name || !customer_email || !appointment_date || !appointment_time) {
    return res.status(400).json({ message: 'All required fields must be provided: customer name, email, date, and time.' });
  }

  try {
    const [result] = await db.execute(
      'INSERT INTO appointments (user_id, customer_name, customer_email, customer_phone_number, appointment_date, appointment_time, description, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [userId, customer_name, customer_email, customer_phone_number, appointment_date, appointment_time, description, 'pending']
    );
    res.status(201).json({ message: 'Appointment created successfully', appointmentId: result.insertId });
  } catch (err) {
    console.error('Error in createAppointment:', err);
    res.status(500).json({ error: err.message });
  }
};

// Function to view all appointments (Admin-facing)
const getAllAppointments = async (req, res) => {
  console.log('--- Inside getAllAppointments ---');
  try {
    const [appointments] = await db.execute('SELECT * FROM appointments ORDER BY appointment_date DESC, appointment_time DESC');
    res.status(200).json(appointments);
  } catch (err) {
    console.error('Error in getAllAppointments:', err);
    res.status(500).json({ error: err.message });
  }
};

// Function to view a single appointment by ID (Admin-facing)
const getAppointmentById = async (req, res) => {
  console.log('--- Inside getAppointmentById ---');
  const { id } = req.params;
  try {
    const [appointment] = await db.execute('SELECT * FROM appointments WHERE id = ?', [id]);
    if (appointment.length === 0) {
      return res.status(404).json({ message: 'Appointment not found' });
    }
    res.status(200).json(appointment[0]);
  } catch (err) {
    console.error('Error in getAppointmentById:', err);
    res.status(500).json({ error: err.message });
  }
};

// Function to update appointment details (Admin-facing)
const updateAppointment = async (req, res) => {
  console.log('--- Inside updateAppointment ---');
  console.log('req.params.id:', req.params.id);
  console.log('req.body:', req.body);

  const { id } = req.params;
  const { customer_name, customer_email, customer_phone_number, appointment_date, appointment_time, description, status } = req.body;

  let updateFields = [];
  let queryParams = [];

  if (customer_name !== undefined) {
    updateFields.push('customer_name = ?');
    queryParams.push(customer_name);
  }
  if (customer_email !== undefined) {
    updateFields.push('customer_email = ?');
    queryParams.push(customer_email);
  }
  if (customer_phone_number !== undefined) {
    updateFields.push('customer_phone_number = ?');
    queryParams.push(customer_phone_number);
  }
  if (appointment_date !== undefined) {
    updateFields.push('appointment_date = ?');
    queryParams.push(appointment_date);
  }
  if (appointment_time !== undefined) {
    updateFields.push('appointment_time = ?');
    queryParams.push(appointment_time);
  }
  if (description !== undefined) {
    updateFields.push('description = ?');
    queryParams.push(description);
  }
  if (status !== undefined) {
    const validStatuses = ['pending', 'confirmed', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid appointment status.' });
    }
    updateFields.push('status = ?');
    queryParams.push(status);
  }

  if (updateFields.length === 0) {
    return res.status(400).json({ message: 'No fields provided for update.' });
  }

  const query = `UPDATE appointments SET ${updateFields.join(', ')} WHERE id = ?`;
  queryParams.push(id);

  try {
    const [result] = await db.execute(query, queryParams);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Appointment not found or no changes made' });
    }

    // After successful update, fetch the updated appointment details to send in email
    const [updatedAppointment] = await db.execute('SELECT * FROM appointments WHERE id = ?', [id]);
    if (updatedAppointment.length > 0) {
      // Send email if status is confirmed or updated
      if (status === 'confirmed' || status === 'cancelled') { // Only send email if status changed to confirmed/cancelled
        const emailSent = await sendAppointmentConfirmationEmail(updatedAppointment[0].customer_email, updatedAppointment[0]);
        if (emailSent) {
          res.status(200).json({ message: 'Appointment updated and email sent successfully!' });
        } else {
          res.status(200).json({ message: 'Appointment updated, but email sending failed.' });
        }
      } else {
        res.status(200).json({ message: 'Appointment updated successfully' });
      }
    } else {
      res.status(200).json({ message: 'Appointment updated successfully, but could not retrieve details for email.' });
    }
  } catch (err) {
    console.error('Error in updateAppointment:', err);
    res.status(500).json({ error: err.message });
  }
};

// No softDeleteAppointment function as per requirement

module.exports = {
  createAppointment,
  getAllAppointments,
  getAppointmentById,
  updateAppointment,
};
