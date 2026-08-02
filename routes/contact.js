const express = require('express');
const Contact = require('../models/Contact');

const router = express.Router();

// POST /api/contact
router.post('/', async (req, res) => {
    try {
        const { name, email, message } = req.body;
        if (!name || !email || !message) {
            return res.status(400).json({ success: false, message: 'Name, email and message are all required.' });
        }
        await Contact.create({ name, email, message });
        res.status(201).json({ success: true, message: 'Thanks for reaching out! We\u2019ll get back to you soon.' });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Server error while sending your message.' });
    }
});

module.exports = router;
