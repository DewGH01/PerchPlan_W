import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  FaTrash, FaEnvelope, FaUser, FaTag, 
  FaComment, FaExclamationTriangle, FaCheckCircle,
  FaPhone, FaCalendar, FaIdBadge
} from 'react-icons/fa';
import './ContactList.css';

const ContactList = () => {
    const [contacts, setContacts] = useState([]);
    const [message, setMessage] = useState('');
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [contactToDeleteId, setContactToDeleteId] = useState(null);
    const [selectedContact, setSelectedContact] = useState(null);
    const [showDetailsModal, setShowDetailsModal] = useState(false);
    const [loading, setLoading] = useState(true);

    // Fetch all contact submissions
    useEffect(() => {
        fetchContacts();
    }, []);

    const fetchContacts = async () => {
        setLoading(true);
        try {
            const response = await axios.get('http://localhost:5000/api/contacts');
            setContacts(response.data);
        } catch (error) {
            setMessage('Error fetching contact submissions');
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteConfirmation = (id) => {
        setContactToDeleteId(id);
        setShowDeleteConfirm(true);
    };

    const handleViewDetails = (contact) => {
        setSelectedContact(contact);
        setShowDetailsModal(true);
    };

    const confirmDeletion = async () => {
        try {
            const response = await axios.delete(`http://localhost:5000/api/contact/${contactToDeleteId}`);
            setMessage(response.data.message);
            setContacts(contacts.filter((contact) => contact.id !== contactToDeleteId));
        } catch (error) {
            setMessage('Error deleting contact submission');
        } finally {
            setShowDeleteConfirm(false);
            setContactToDeleteId(null);
        }
    };

    const cancelDeletion = () => {
        setShowDeleteConfirm(false);
        setContactToDeleteId(null);
    };

    const closeDetailsModal = () => {
        setSelectedContact(null);
        setShowDetailsModal(false);
    };

    if (loading) {
        return (
            <div className="contact-list-container">
                <div className="contact-list-loading">
                    <div className="loading-spinner"></div>
                    <p>Loading contact submissions...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="contact-list-container">
            <div className="contact-list-box">
                <div className="contact-list-header">
                    <h1 className="contact-list-title">
                        <FaEnvelope className="title-icon" />
                        Contact Submissions
                    </h1>
                    <p className="contact-list-subtitle">Manage all customer inquiries and messages</p>
                </div>

                {message && (
                    <div className={`contact-list-message ${message.includes('Error') ? 'error' : 'success'}`}>
                        {message.includes('Error') ? <FaExclamationTriangle /> : <FaCheckCircle />}
                        {message}
                    </div>
                )}

                {contacts.length === 0 ? (
                    <div className="no-contacts">
                        <FaEnvelope className="no-contacts-icon" />
                        <p>No contact submissions found.</p>
                    </div>
                ) : (
                    <div className="contacts-table-container">
                        <div className="table-wrapper">
                            <table className="contacts-table">
                                <thead>
                                    <tr>
                                        <th><FaUser /> Name</th>
                                        <th><FaEnvelope /> Email</th>
                                        <th><FaTag /> Subject</th>
                                        <th><FaComment /> Message Preview</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {contacts.map((contact) => (
                                        <tr key={contact.id}>
                                            <td>{contact.name}</td>
                                            <td>{contact.email}</td>
                                            <td>{contact.subject}</td>
                                            <td className="message-preview">
                                                {contact.message.length > 50 
                                                    ? `${contact.message.substring(0, 50)}...` 
                                                    : contact.message
                                                }
                                            </td>
                                            <td>
                                                <div className="action-buttons">
                                                    <button
                                                        onClick={() => handleViewDetails(contact)}
                                                        className="view-button"
                                                        title="View Details"
                                                    >
                                                        View
                                                    </button>
                                                    <button
                                                        onClick={() => handleDeleteConfirmation(contact.id)}
                                                        className="delete-button"
                                                        title="Delete Submission"
                                                    >
                                                        <FaTrash />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>

            {/* Delete Confirmation Modal */}
            {showDeleteConfirm && (
                <div className="modal-overlay">
                    <div className="confirmation-modal">
                        <div className="modal-icon warning">
                            <FaExclamationTriangle />
                        </div>
                        <h3 className="modal-title">Confirm Deletion</h3>
                        <p className="modal-text">Are you sure you want to delete this contact submission? This action cannot be undone.</p>
                        <div className="modal-buttons">
                            <button
                                onClick={confirmDeletion}
                                className="modal-btn confirm-btn"
                            >
                                Yes, Delete
                            </button>
                            <button
                                onClick={cancelDeletion}
                                className="modal-btn cancel-btn"
                            >
                                No, Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Contact Details Modal */}
            {showDetailsModal && selectedContact && (
                <div className="modal-overlay">
                    <div className="details-modal">
                        <div className="modal-header">
                            <h3 className="modal-title">
                                <FaEnvelope className="modal-title-icon" />
                                Contact Details
                            </h3>
                            <button onClick={closeDetailsModal} className="close-button">&times;</button>
                        </div>
                        <div className="modal-content">
                            <div className="detail-item">
                                <FaIdBadge className="detail-icon" />
                                <div className="detail-content">
                                    <span className="detail-label">ID</span>
                                    <span className="detail-value">{selectedContact.id}</span>
                                </div>
                            </div>
                            <div className="detail-item">
                                <FaUser className="detail-icon" />
                                <div className="detail-content">
                                    <span className="detail-label">Name</span>
                                    <span className="detail-value">{selectedContact.name}</span>
                                </div>
                            </div>
                            <div className="detail-item">
                                <FaEnvelope className="detail-icon" />
                                <div className="detail-content">
                                    <span className="detail-label">Email</span>
                                    <span className="detail-value">{selectedContact.email}</span>
                                </div>
                            </div>
                            {selectedContact.phone && (
                                <div className="detail-item">
                                    <FaPhone className="detail-icon" />
                                    <div className="detail-content">
                                        <span className="detail-label">Phone</span>
                                        <span className="detail-value">{selectedContact.phone}</span>
                                    </div>
                                </div>
                            )}
                            <div className="detail-item">
                                <FaTag className="detail-icon" />
                                <div className="detail-content">
                                    <span className="detail-label">Subject</span>
                                    <span className="detail-value">{selectedContact.subject}</span>
                                </div>
                            </div>
                            <div className="detail-item full-width">
                                <FaComment className="detail-icon" />
                                <div className="detail-content">
                                    <span className="detail-label">Message</span>
                                    <span className="detail-value message-full">{selectedContact.message}</span>
                                </div>
                            </div>
                            {selectedContact.created_at && (
                                <div className="detail-item">
                                    <FaCalendar className="detail-icon" />
                                    <div className="detail-content">
                                        <span className="detail-label">Submitted On</span>
                                        <span className="detail-value">
                                            {new Date(selectedContact.created_at).toLocaleDateString()}
                                        </span>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ContactList;