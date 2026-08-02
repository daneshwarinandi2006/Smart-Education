const express = require('express');
const User = require('../models/User');
const QuizResult = require('../models/QuizResult');
const { protect } = require('../middleware/auth');
const { getNewlyEarnedBadges } = require('../utils/badges');

const router = express.Router();

// Adds coins to a user, checks for newly-earned badges, saves, and returns
// {coins, badges, newBadges} for the response.
async function awardCoins(user, amount) {
    user.coins += amount;
    const newBadges = getNewlyEarnedBadges(user.coins, user.badges);
    if (newBadges.length) user.badges.push(...newBadges);
    await user.save();
    return newBadges;
}

// POST /api/quiz/submit  { score, total }
router.post('/quiz/submit', protect, async (req, res) => {
    try {
        const score = Number(req.body.score) || 0;
        const total = Number(req.body.total) || 10;
        await QuizResult.create({ user: req.user._id, score, total });

        req.user.quizzesCompleted += 1;
        if (score > req.user.bestQuizScore) req.user.bestQuizScore = score;
        const newBadges = await awardCoins(req.user, score);

        res.json({ success: true, coins: req.user.coins, badges: req.user.badges, newBadges });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Could not save quiz result.' });
    }
});

// POST /api/games/complete  { coinsEarned }
router.post('/games/complete', protect, async (req, res) => {
    try {
        const coinsEarned = Number(req.body.coinsEarned) || 0;
        req.user.gamesCompleted += 1;
        const newBadges = await awardCoins(req.user, coinsEarned);
        res.json({ success: true, coins: req.user.coins, badges: req.user.badges, newBadges });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Could not save game progress.' });
    }
});

// POST /api/videos/watched
router.post('/videos/watched', protect, async (req, res) => {
    try {
        req.user.videosWatched += 1;
        await req.user.save();
        res.json({ success: true, videosWatched: req.user.videosWatched });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Could not update video progress.' });
    }
});

// POST /api/test/submit
router.post('/test/submit', protect, async (req, res) => {
    try {
        req.user.testsSubmitted += 1;
        const newBadges = await awardCoins(req.user, 10);
        res.json({ success: true, coins: req.user.coins, badges: req.user.badges, newBadges });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Could not save test submission.' });
    }
});

module.exports = router;
