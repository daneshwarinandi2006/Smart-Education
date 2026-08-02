// Badge thresholds, checked in ascending order of coins required.
const BADGE_RULES = [
    { coins: 0, name: '🌱 Beginner' },
    { coins: 30, name: '🍃 Eco Warrior' },
    { coins: 75, name: '🌳 Green Hero' },
    { coins: 120, name: '♻ Recycling Master' },
    { coins: 180, name: '💧 Water Saver' },
    { coins: 250, name: '🌍 Earth Protector' }
];

// Given a user's current coin total, returns any newly-earned badges
// (badges they qualify for but don't already have).
function getNewlyEarnedBadges(coins, existingBadges = []) {
    const earned = BADGE_RULES.filter(rule => coins >= rule.coins).map(rule => rule.name);
    return earned.filter(name => !existingBadges.includes(name));
}

module.exports = { BADGE_RULES, getNewlyEarnedBadges };
