const express = require('express');
const User = require('../models/User');
const Contact = require('../models/Contact');
const QuizResult = require('../models/QuizResult');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

// Every route below requires a logged-in admin
router.use(protect, adminOnly);

// GET /api/admin/stats
router.get('/stats', async (req, res) => {
    try {
        const [totalUsers, totalMessages, quizResults, totalGamesPlayed] = await Promise.all([
            User.countDocuments({ role: 'user' }),
            Contact.countDocuments(),
            QuizResult.find(),
            User.aggregate([{ $group: { _id: null, total: { $sum: '$gamesCompleted' } } }])
        ]);

        const totalQuizAttempts = quizResults.length;
        const avgScore = totalQuizAttempts
            ? Math.round(
                  (quizResults.reduce((sum, r) => sum + r.score / r.total, 0) / totalQuizAttempts) * 100
              )
            : 0;

        res.json({
            success: true,
            stats: {
                totalUsers,
                totalMessages,
                totalQuizAttempts,
                gamesPlayed: totalGamesPlayed[0]?.total || 0,
                averageScorePercent: avgScore
            }
        });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Could not load stats.' });
    }
});

// GET /api/admin/users
router.get('/users', async (req, res) => {
    const users = await User.find({ role: 'user' }).sort({ createdAt: -1 });
    res.json({ success: true, users });
});

// DELETE /api/admin/users/:id
router.delete('/users/:id', async (req, res) => {
    await User.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'User deleted.' });
});

// GET /api/admin/messages
router.get('/messages', async (req, res) => {
    const messages = await Contact.find().sort({ createdAt: -1 });
    res.json({ success: true, messages });
});

// DELETE /api/admin/messages/:id
router.delete('/messages/:id', async (req, res) => {
    await Contact.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Message deleted.' });
});

module.exports = router;
