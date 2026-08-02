const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
    {
        name: { type: String, required: true, trim: true },
        email: { type: String, required: true, unique: true, lowercase: true, trim: true },
        password: { type: String, required: true },
        role: { type: String, enum: ['user', 'admin'], default: 'user' },

        // Gamification
        coins: { type: Number, default: 0 },
        badges: [{ type: String }],

        // Progress tracking
        quizzesCompleted: { type: Number, default: 0 },
        bestQuizScore: { type: Number, default: 0 },
        gamesCompleted: { type: Number, default: 0 },
        videosWatched: { type: Number, default: 0 },
        testsSubmitted: { type: Number, default: 0 }
    },
    { timestamps: true }
);

// Hash password before saving
userSchema.pre('save', async function (next) {
    if (!this.isModified('password')) return next();
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
});

userSchema.methods.comparePassword = function (candidate) {
    return bcrypt.compare(candidate, this.password);
};

// Hide password when the document is converted to JSON
userSchema.methods.toJSON = function () {
    const obj = this.toObject();
    delete obj.password;
    return obj;
};

module.exports = mongoose.model('User', userSchema);
