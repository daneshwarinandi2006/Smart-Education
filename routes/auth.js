const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

const router = express.Router();

function signToken(user) {
    return jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRES_IN || '7d'
    });
}

// POST /api/signup
router.post('/signup', async (req, res) => {
    try {
        const { name, email, password } = req.body;
        if (!name || !email || !password) {
            return res.status(400).json({ success: false, message: 'Name, email and password are required.' });
        }
        const existing = await User.findOne({ email: email.toLowerCase() });
        if (existing) {
            return res.status(409).json({ success: false, message: 'An account with this email already exists.' });
        }
        const user = await User.create({ name, email, password });
        const token = signToken(user);
        res.status(201).json({ success: true, message: 'Sign up successful! You can now log in.', token, user });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Server error during signup.' });
    }
});

// POST /api/login
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ success: false, message: 'Email and password are required.' });
        }
        const user = await User.findOne({ email: email.toLowerCase() });
        if (!user || !(await user.comparePassword(password))) {
            return res.status(401).json({ success: false, message: 'Invalid email or password.' });
        }
        const token = signToken(user);
        res.json({
            success: true,
            message: `Welcome back, ${user.name}!`,
            token,
            name: user.name,
            role: user.role,
            coins: user.coins,
            user
        });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Server error during login.' });
    }
});

// GET /api/profile - the logged-in user's full progress
router.get('/profile', protect, async (req, res) => {
    res.json({ success: true, user: req.user });
});

module.exports = router;
