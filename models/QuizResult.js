const mongoose = require('mongoose');

const quizResultSchema = new mongoose.Schema(
    {
        user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
        score: { type: Number, required: true },
        total: { type: Number, default: 10 }
    },
    { timestamps: true }
);

module.exports = mongoose.model('QuizResult', quizResultSchema);
