import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import './Chatbot.css'; // <--- NEW: Import the plain CSS file

const Chatbot = () => {
    const [messages, setMessages] = useState([]); // Stores { sender: 'user' | 'bot', text: '...' }
    const [inputMessage, setInputMessage] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const messagesEndRef = useRef(null); // Ref for auto-scrolling

    // Scroll to the bottom of the chat when messages update
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!inputMessage.trim()) return;

        const userMessage = { sender: 'user', text: inputMessage.trim() };
        setMessages((prevMessages) => [...prevMessages, userMessage]);
        setInputMessage(''); // Clear input field

        setLoading(true);
        setError('');

        try {
            // Prepare chat history for the LLM
            // The LLM expects roles 'user' and 'model' (or 'assistant')
            // Convert our 'user'/'bot' format to 'user'/'model' for the API
            const chatHistoryForLLM = messages.map(msg => ({
                role: msg.sender === 'user' ? 'user' : 'model',
                parts: [{ text: msg.text }]
            }));
            chatHistoryForLLM.push({ role: 'user', parts: [{ text: userMessage.text }] }); // Add current user message

            const response = await axios.post('http://localhost:5000/api/chatbot/send-message', {
                message: userMessage.text,
                chatHistory: chatHistoryForLLM // Send the entire conversation history
            });

            const botResponse = { sender: 'bot', text: response.data.response };
            setMessages((prevMessages) => [...prevMessages, botResponse]);
        } catch (err) {
            console.error('Error sending message to chatbot:', err.response?.data?.error || err.message);
            setError(err.response?.data?.error || 'Failed to get response from chatbot.');
            // Add a bot error message to the chat
            setMessages((prevMessages) => [
                ...prevMessages,
                { sender: 'bot', text: 'Oops! Something went wrong. Please try again.' }
            ]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="chatbot-container"> {/* Apply main container style */}
            <div className="chatbot-box"> {/* Apply chatbox style */}
                <h2 className="chatbot-title">AI Chatbot</h2> {/* Apply title style */}

                {/* Chat Messages Display Area */}
                <div className="chatbot-messages-area"> {/* Apply messages area style */}
                    {messages.length === 0 && (
                        <div className="chatbot-italic-text"> {/* Apply italic text style */}
                            Start a conversation!
                        </div>
                    )}
                    {messages.map((msg, index) => (
                        <div
                            key={index}
                            className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                        >
                            <div
                                className={`${"chatbot-message-bubble"} ${
                                    msg.sender === 'user'
                                        ? "chatbot-user-message"
                                        : "chatbot-bot-message"
                                }`}
                            >
                                {msg.text}
                            </div>
                        </div>
                    ))}
                    {loading && (
                        <div className="flex justify-start">
                            <div className={`${"chatbot-message-bubble"} ${"chatbot-bot-message"} ${"chatbot-loading-text"}`}>
                                Typing...
                            </div>
                        </div>
                    )}
                    {error && (
                        <div className="chatbot-error-text">
                            {error}
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>

                {/* Message Input Form */}
                <form onSubmit={handleSendMessage} className="chatbot-input-form">
                    <input
                        type="text"
                        value={inputMessage}
                        onChange={(e) => setInputMessage(e.target.value)}
                        placeholder="Type your message..."
                        className="chatbot-input-field"
                        disabled={loading}
                    />
                    <button
                        type="submit"
                        className="chatbot-send-button"
                        disabled={loading || !inputMessage.trim()}
                    >
                        Send
                    </button>
                </form>
            </div>
        </div>
    );
};

export default Chatbot;
