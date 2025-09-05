import React, { useState } from 'react';
import axios from 'axios';
import './Contact.css'; // <--- NEW: Import the CSS file

const Contact = () => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [subject, setSubject] = useState('');
    const [message, setMessage] = useState('');
    const [statusMessage, setStatusMessage] = useState('');
    const [isError, setIsError] = useState(false); // <--- NEW: State to track if message is an error
    const [submitting, setSubmitting] = useState(false); // <--- NEW: State for submit button loading

    const handleSubmit = async (e) => {
        e.preventDefault(); // Prevent form from refreshing the page
        setStatusMessage(''); // Clear previous messages
        setIsError(false); // Reset error state
        setSubmitting(true); // Disable button during submission

        try {
            const response = await axios.post('http://localhost:5000/api/contact', {
                name,
                email,
                subject,
                message
            });
            setStatusMessage('Message sent successfully!');
            setIsError(false);
            setName('');
            setEmail('');
            setSubject('');
            setMessage('');
        } catch (error) {
            const errorMessage = error.response?.data?.message || 'Error submitting the message.';
            setStatusMessage(errorMessage);
            setIsError(true);
            console.error('Contact form submission error:', error);
        } finally {
            setSubmitting(false); // Re-enable button
        }
    };

    return (
        <div className="contact-container">
            <div className="contact-content-box">
                <h3 className="contact-title">Contact Us</h3>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="contact-form-group">
                        <input
                            type="text"
                            placeholder="Your Name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="contact-input"
                            required
                        />
                    </div>
                    <div className="contact-form-group">
                        <input
                            type="email"
                            placeholder="Your Email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="contact-input"
                            required
                        />
                    </div>
                    <div className="contact-form-group">
                        <input
                            type="text"
                            placeholder="Subject"
                            value={subject}
                            onChange={(e) => setSubject(e.target.value)}
                            className="contact-input"
                            required
                        />
                    </div>
                    <div className="contact-form-group">
                        <textarea
                            placeholder="Your Message"
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            className="contact-textarea"
                            rows="5" /* Recommended for textareas */
                            required
                        />
                    </div>
                    <button type="submit" className="contact-button" disabled={submitting}>
                        {submitting ? 'Submitting...' : 'Submit'}
                    </button>
                </form>
                {statusMessage && (
                    <p className={`contact-status-message ${isError ? 'error' : 'success'}`}>
                        {statusMessage}
                    </p>
                )}
            </div>
        </div>
    );
};

export default Contact;
