// civil3/backend/Controllers/chatbotController.js
const express = require('express');
const router = express.Router();

// This is the Gemini API key. In a real application, this should be in a .env file.
// For Canvas environment, leave it as an empty string; Canvas will inject it at runtime.
const GEMINI_API_KEY = ""; // add your key
const GEMINI_API_URL = ``; //add your one

// Helper function for exponential backoff
const fetchWithBackoff = async (url, options, retries = 5, delay = 1000) => {
    try {
        const response = await fetch(url, options);
        if (!response.ok) {
            if (response.status === 429 && retries > 0) { // Too Many Requests
                console.warn(`Rate limit hit. Retrying in ${delay / 1000}s...`);
                await new Promise(res => setTimeout(res, delay));
                return fetchWithBackoff(url, options, retries - 1, delay * 2);
            }
            throw new Error(`HTTP error! status: ${response.status} - ${response.statusText}`);
        }
        return response.json();
    } catch (error) {
        console.error('Fetch with backoff failed:', error);
        throw error;
    }
};


// POST route to send message to Gemini LLM
router.post('/send-message', async (req, res) => {
    const { message, chatHistory } = req.body; // chatHistory for conversational context

    if (!message) {
        return res.status(400).json({ error: 'Message is required.' });
    }

    let currentChatHistory = chatHistory || [];
    currentChatHistory.push({ role: "user", parts: [{ text: message }] });

    const payload = {
        contents: currentChatHistory
    };

    try {
        const result = await fetchWithBackoff(GEMINI_API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        if (result.candidates && result.candidates.length > 0 &&
            result.candidates[0].content && result.candidates[0].content.parts &&
            result.candidates[0].content.parts.length > 0) {
            const botResponse = result.candidates[0].content.parts[0].text;
            res.status(200).json({ response: botResponse });
        } else {
            console.error('Unexpected Gemini API response structure:', result);
            res.status(500).json({ error: 'Failed to get a valid response from the chatbot.' });
        }

    } catch (error) {
        console.error('Error communicating with Gemini API:', error);
        res.status(500).json({ error: 'Failed to get response from chatbot service.' });
    }
});

module.exports = router;
