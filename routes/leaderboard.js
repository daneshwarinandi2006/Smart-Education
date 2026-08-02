const express = require('express');
const User = require('../models/User');

const router = express.Router();

// GET /api/leaderboard - top 20 users ranked by coins
router.get('/', async (req, res) => {
    try {
        const users = await User.find({ role: 'user' })
            .sort({ coins: -1 })
            .limit(20)
            .select('name coins bestQuizScore gamesCompleted badges');

        const ranked = users.map((u, i) => ({
            rank: i + 1,
            name: u.name,
            coins: u.coins,
            bestQuizScore: u.bestQuizScore,
            gamesCompleted: u.gamesCompleted,
            badges: u.badges
        }));

        res.json({ success: true, leaderboard: ranked });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Could not load leaderboard.' });
    }
});

module.exports = router;
