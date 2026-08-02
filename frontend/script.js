const API_BASE = "http://localhost:4000/api";

// ---------- Auth/session state ----------
let token = localStorage.getItem('ecolearn_token') || null;
let currentUser = null; // populated after login / on load if token exists
let coins = 0;

function authHeaders() {
    return token ? { 'Authorization': `Bearer ${token}` } : {};
}

function setSession(newToken, user) {
    token = newToken;
    currentUser = user;
    localStorage.setItem('ecolearn_token', newToken);
    coins = user.coins || 0;
    renderUserState();
}

function clearSession() {
    token = null;
    currentUser = null;
    coins = 0;
    localStorage.removeItem('ecolearn_token');
    renderUserState();
}

function renderUserState() {
    document.getElementById('coins').textContent = coins;
    const profileCoins = document.getElementById('profile-coins');
    if (profileCoins) profileCoins.textContent = coins;
    document.body.classList.toggle('is-admin', !!(currentUser && currentUser.role === 'admin'));

    const loginNav = document.getElementById('nav-login');
    const signupNav = document.getElementById('nav-signup');
    const logoutNav = document.getElementById('nav-logout');
    if (currentUser) {
        if (loginNav) loginNav.style.display = 'none';
        if (signupNav) signupNav.style.display = 'none';
        if (logoutNav) logoutNav.style.display = '';
    } else {
        if (loginNav) loginNav.style.display = '';
        if (signupNav) signupNav.style.display = '';
        if (logoutNav) logoutNav.style.display = 'none';
    }
}

async function loadProfileFromToken() {
    if (!token) return;
    try {
        const res = await fetch(`${API_BASE}/profile`, { headers: authHeaders() });
        const result = await res.json();
        if (result.success) {
            currentUser = result.user;
            coins = currentUser.coins;
            renderUserState();
        } else {
            clearSession();
        }
    } catch (err) {
        // network error - leave session as-is, backend may just be offline right now
    }
}

function logout() {
    clearSession();
    showPage('home');
}
document.addEventListener('DOMContentLoaded', () => {
    const logoutLink = document.getElementById('nav-logout');
    if (logoutLink) logoutLink.addEventListener('click', logout);
});

// ---------- Dark mode ----------
function applyTheme(theme) {
    document.body.classList.toggle('dark', theme === 'dark');
    const btn = document.getElementById('theme-toggle');
    if (btn) btn.textContent = theme === 'dark' ? '☀ Light' : '🌙 Dark';
}
function toggleTheme() {
    const isDark = document.body.classList.contains('dark');
    const next = isDark ? 'light' : 'dark';
    localStorage.setItem('ecolearn_theme', next);
    applyTheme(next);
}
applyTheme(localStorage.getItem('ecolearn_theme') || 'light');

// ---------- SPA Navigation ----------
function showPage(pageId) {
    document.querySelectorAll('.page').forEach(sec => sec.classList.remove('active'));
    const page = document.getElementById(pageId);
    if (page) page.classList.add('active');
    window.scrollTo(0, 0);

    if (pageId === 'leaderboard') loadLeaderboard();
    if (pageId === 'admin') loadAdminDashboard();
    if (pageId === 'profile') renderProfilePage();
}

// Show/hide theory
function showTheory() {
    document.getElementById('theory').classList.add('active');
}
function hideTheory() {
    document.getElementById('theory').classList.remove('active');
}

// ---------- Coin system ----------
// Local, instant feedback. Synced to the backend via the endpoints below
// whenever the user is logged in, so progress and badges persist.
function addCoins(amount) {
    coins += amount;
    document.getElementById('coins').textContent = coins;
    const profileCoins = document.getElementById('profile-coins');
    if (profileCoins) profileCoins.textContent = coins;
}

async function syncProgress(endpoint, body) {
    if (!token) return null; // guest play: local-only, nothing to sync
    try {
        const res = await fetch(`${API_BASE}${endpoint}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', ...authHeaders() },
            body: JSON.stringify(body)
        });
        const result = await res.json();
        if (result.success) {
            coins = result.coins;
            renderUserState();
            if (result.newBadges && result.newBadges.length) {
                alert(`🎉 New badge${result.newBadges.length > 1 ? 's' : ''} earned: ${result.newBadges.join(', ')}`);
            }
        }
        return result;
    } catch (err) {
        return null;
    }
}

// ---------- Contact form ----------
const contactForm = document.getElementById('contact-form');
if (contactForm) {
    contactForm.onsubmit = async function (e) {
        e.preventDefault();
        const data = Object.fromEntries(new FormData(contactForm));
        try {
            const res = await fetch(`${API_BASE}/contact`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            const result = await res.json();
            document.getElementById('contact-result').textContent = result.message || 'Message sent.';
        } catch (error) {
            document.getElementById('contact-result').textContent = `Network error: ${error.message}`;
        }
        contactForm.reset();
    };
}

// ---------- Signup form ----------
const signupForm = document.getElementById('signup-form');
if (signupForm) {
    signupForm.onsubmit = async function (e) {
        e.preventDefault();
        const data = Object.fromEntries(new FormData(signupForm));
        try {
            const res = await fetch(`${API_BASE}/signup`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            const result = await res.json();
            if (result.success) {
                document.getElementById('signup-result').innerHTML =
                    "<span style='color:green;'>Sign up successful! You can now log in.</span>";
            } else {
                document.getElementById('signup-result').innerHTML =
                    "<span style='color:red;'>" + result.message + "</span>";
            }
        } catch (error) {
            document.getElementById('signup-result').innerHTML = `<span style='color:red;'>Network error: ${error.message}</span>`;
        }
        signupForm.reset();
    };
}

// ---------- Login form ----------
const loginForm = document.getElementById('login-form');
if (loginForm) {
    loginForm.onsubmit = async function (e) {
        e.preventDefault();
        const data = Object.fromEntries(new FormData(loginForm));
        try {
            const res = await fetch(`${API_BASE}/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            const result = await res.json();
            if (result.success) {
                document.getElementById('login-result').innerHTML = `<span style='color:green;'>${result.message}</span>`;
                setSession(result.token, result.user);
                renderProfilePage();
                showPage('profile');
            } else {
                document.getElementById('login-result').innerHTML = `<span style='color:red;'>${result.message || 'Login failed. Please try again.'}</span>`;
            }
        } catch (error) {
            document.getElementById('login-result').innerHTML = `<span style='color:red;'>Network error: ${error.message}</span>`;
        }
        loginForm.reset();
    };
}

// ---------- Test form ----------
const testForm = document.getElementById('test-form');
if (testForm) {
    testForm.onsubmit = async function (e) {
        e.preventDefault();
        const answer = testForm.answer.value.trim();
        if (answer.split(' ').length < 15) {
            document.getElementById('test-result').textContent = "Please write at least 15 words.";
            return;
        }
        document.getElementById('test-result').textContent = "Answer submitted! (Teacher will review.)";
        addCoins(10);
        await syncProgress('/test/submit', {});
        testForm.reset();
    };
}

// ---------- Quiz form (10 questions) ----------
const quizForm = document.getElementById('quiz-form');
if (quizForm) {
    quizForm.onsubmit = async function (e) {
        e.preventDefault();
        let score = 0;
        const answers = {
            q1: 'b', q2: 'c', q3: 'b', q4: 'c', q5: 'b',
            q6: 'b', q7: 'b', q8: 'b', q9: 'b', q10: 'a'
        };
        for (let q in answers) {
            const checked = quizForm[q].value;
            if (checked === answers[q]) score++;
        }
        document.getElementById('quiz-result').textContent = `You scored ${score}/10!`;
        addCoins(score);
        await syncProgress('/quiz/submit', { score, total: 10 });
        quizForm.reset();
    };
}

// SPA: keep nav links from reloading page
document.querySelectorAll('nav a').forEach(a => {
    a.addEventListener('click', e => e.preventDefault());
});

// ---------- Game 1: Clean the Park ----------
function startGame() {
    const area = document.getElementById('game-area');
    const timer = document.getElementById('game-timer');
    area.innerHTML = '';
    let count = 0, time = 10;
    timer.textContent = `Time: ${time}s`;
    const interval = setInterval(() => {
        time--;
        timer.textContent = `Time: ${time}s`;
        if (time <= 0) {
            clearInterval(interval);
            area.innerHTML = `You cleaned ${count} trash items!`;
            addCoins(count);
            syncProgress('/games/complete', { coinsEarned: count });
        }
    }, 1000);
    for (let i = 0; i < 20; i++) {
        const trash = document.createElement('span');
        trash.textContent = '🗑️';
        trash.style.fontSize = '2em';
        trash.style.margin = '8px';
        trash.style.cursor = 'pointer';
        trash.onclick = function () {
            trash.remove();
            count++;
        };
        area.appendChild(trash);
    }
}

// ---------- Game 2: Recycle Sorter ----------
function startRecycleGame() {
    const area = document.getElementById('recycle-game-area');
    const result = document.getElementById('recycle-result');
    area.innerHTML = '';
    result.textContent = '';
    const items = [
        { emoji: '🥤', type: 'plastic' },
        { emoji: '🍎', type: 'organic' },
        { emoji: '📰', type: 'paper' },
        { emoji: '🍌', type: 'organic' },
        { emoji: '📦', type: 'paper' },
        { emoji: '🧴', type: 'plastic' }
    ];
    const bins = ['plastic', 'organic', 'paper'];
    let correct = 0;
    bins.forEach(bin => {
        const binDiv = document.createElement('div');
        binDiv.textContent = bin.charAt(0).toUpperCase() + bin.slice(1) + ' Bin';
        binDiv.className = 'bin';
        binDiv.style.display = 'inline-block';
        binDiv.style.width = '100px';
        binDiv.style.height = '100px';
        binDiv.style.margin = '10px';
        binDiv.style.background = '#c8e6c9';
        binDiv.style.borderRadius = '10px';
        binDiv.style.textAlign = 'center';
        binDiv.style.verticalAlign = 'top';
        binDiv.ondragover = e => e.preventDefault();
        binDiv.ondrop = function (e) {
            e.preventDefault();
            const itemIdx = e.dataTransfer.getData('text');
            const item = items[itemIdx];
            if (item.type === bin) {
                correct++;
                area.querySelector(`[data-idx="${itemIdx}"]`).remove();
                if (correct === items.length) {
                    result.textContent = "Great job! All items sorted!";
                    addCoins(5);
                    syncProgress('/games/complete', { coinsEarned: 5 });
                }
            } else {
                result.textContent = "Oops! Wrong bin.";
            }
        };
        area.appendChild(binDiv);
    });
    items.forEach((item, idx) => {
        const span = document.createElement('span');
        span.textContent = item.emoji;
        span.setAttribute('draggable', 'true');
        span.setAttribute('data-idx', idx);
        span.style.fontSize = '2em';
        span.style.margin = '10px';
        span.ondragstart = e => e.dataTransfer.setData('text', idx);
        area.appendChild(span);
    });
}

// ---------- Game 3: Water Saver ----------
function startWaterGame() {
    const area = document.getElementById('water-game-area');
    const timer = document.getElementById('water-timer');
    const result = document.getElementById('water-result');
    area.innerHTML = '';
    result.textContent = '';
    let count = 0, time = 10;
    timer.textContent = `Time: ${time}s`;
    const interval = setInterval(() => {
        time--;
        timer.textContent = `Time: ${time}s`;
        if (time <= 0) {
            clearInterval(interval);
            area.innerHTML = `You saved water from ${count} taps!`;
            addCoins(count);
            syncProgress('/games/complete', { coinsEarned: count });
        }
    }, 1000);
    for (let i = 0; i < 15; i++) {
        const tap = document.createElement('span');
        tap.textContent = '🚰';
        tap.style.fontSize = '2em';
        tap.style.margin = '8px';
        tap.style.cursor = 'pointer';
        tap.onclick = function () {
            tap.remove();
            count++;
        };
        area.appendChild(tap);
    }
}

// ---------- Video watched tracking ----------
document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('#videos iframe').forEach(frame => {
        let counted = false;
        frame.addEventListener('load', () => {
            if (counted) return;
            counted = true;
            syncProgress('/videos/watched', {});
        });
    });
});

// ---------- Leaderboard ----------
async function loadLeaderboard() {
    const container = document.getElementById('leaderboard-body');
    if (!container) return;
    container.innerHTML = '<tr><td colspan="5">Loading...</td></tr>';
    try {
        const res = await fetch(`${API_BASE}/leaderboard`);
        const result = await res.json();
        if (!result.success || !result.leaderboard.length) {
            container.innerHTML = '<tr><td colspan="5">No players yet. Be the first!</td></tr>';
            return;
        }
        container.innerHTML = result.leaderboard.map(row => `
            <tr>
                <td class="${row.rank === 1 ? 'rank-1' : row.rank === 2 ? 'rank-2' : row.rank === 3 ? 'rank-3' : ''}">#${row.rank}</td>
                <td>${row.name}</td>
                <td>${row.coins} 🪙</td>
                <td>${row.bestQuizScore}/10</td>
                <td>${row.badges.join(' ') || '—'}</td>
            </tr>
        `).join('');
    } catch (err) {
        container.innerHTML = `<tr><td colspan="5">Could not load leaderboard: ${err.message}</td></tr>`;
    }
}

// ---------- Profile page (progress tracking) ----------
function renderProfilePage() {
    if (!currentUser) return;
    document.getElementById('profile-name').textContent = currentUser.name;
    document.getElementById('profile-email').textContent = currentUser.email;
    document.getElementById('profile-coins').textContent = currentUser.coins;

    const badgesEl = document.getElementById('profile-badges');
    if (badgesEl) {
        badgesEl.innerHTML = currentUser.badges && currentUser.badges.length
            ? currentUser.badges.map(b => `<span class="badge-pill">${b}</span>`).join('')
            : '<em>No badges yet — play a game or take the quiz!</em>';
    }

    // Simple progress score: quizzes + games + tests + videos, capped at 100%
    const activityScore = Math.min(
        100,
        (currentUser.quizzesCompleted || 0) * 20 +
        (currentUser.gamesCompleted || 0) * 15 +
        (currentUser.testsSubmitted || 0) * 15 +
        (currentUser.videosWatched || 0) * 10
    );
    const fill = document.getElementById('progress-fill');
    if (fill) {
        fill.style.width = activityScore + '%';
        fill.textContent = activityScore + '%';
    }

    const statsEl = document.getElementById('profile-stats');
    if (statsEl) {
        statsEl.innerHTML = `
            <p>📝 Quizzes completed: <b>${currentUser.quizzesCompleted}</b> (best score ${currentUser.bestQuizScore}/10)</p>
            <p>🎮 Games completed: <b>${currentUser.gamesCompleted}</b></p>
            <p>🎥 Videos watched: <b>${currentUser.videosWatched}</b></p>
            <p>✍️ Tests submitted: <b>${currentUser.testsSubmitted}</b></p>
        `;
    }
}

// ---------- Admin dashboard ----------
async function loadAdminDashboard() {
    if (!token || !currentUser || currentUser.role !== 'admin') {
        document.getElementById('admin-content').innerHTML =
            '<p>You must be logged in as an admin to view this page.</p>';
        return;
    }
    const statsEl = document.getElementById('admin-stats');
    const usersEl = document.getElementById('admin-users-body');
    const messagesEl = document.getElementById('admin-messages-body');

    try {
        const [statsRes, usersRes, messagesRes] = await Promise.all([
            fetch(`${API_BASE}/admin/stats`, { headers: authHeaders() }),
            fetch(`${API_BASE}/admin/users`, { headers: authHeaders() }),
            fetch(`${API_BASE}/admin/messages`, { headers: authHeaders() })
        ]);
        const stats = (await statsRes.json()).stats;
        const users = (await usersRes.json()).users;
        const messages = (await messagesRes.json()).messages;

        statsEl.innerHTML = `
            <div class="stat-card"><div class="stat-number">${stats.totalUsers}</div><div class="stat-label">Users</div></div>
            <div class="stat-card"><div class="stat-number">${stats.totalMessages}</div><div class="stat-label">Messages</div></div>
            <div class="stat-card"><div class="stat-number">${stats.totalQuizAttempts}</div><div class="stat-label">Quiz Attempts</div></div>
            <div class="stat-card"><div class="stat-number">${stats.gamesPlayed}</div><div class="stat-label">Games Played</div></div>
            <div class="stat-card"><div class="stat-number">${stats.averageScorePercent}%</div><div class="stat-label">Avg Score</div></div>
        `;

        usersEl.innerHTML = users.map(u => `
            <tr>
                <td>${u.name}</td>
                <td>${u.email}</td>
                <td>${u.coins}</td>
                <td>${u.badges.length}</td>
                <td><span class="action-link" onclick="deleteUser('${u._id}')">Delete</span></td>
            </tr>
        `).join('') || '<tr><td colspan="5">No users yet.</td></tr>';

        messagesEl.innerHTML = messages.map(m => `
            <tr>
                <td>${m.name}</td>
                <td>${m.email}</td>
                <td>${m.message}</td>
                <td><span class="action-link" onclick="deleteMessage('${m._id}')">Delete</span></td>
            </tr>
        `).join('') || '<tr><td colspan="4">No messages yet.</td></tr>';
    } catch (err) {
        document.getElementById('admin-content').innerHTML = `<p>Could not load admin data: ${err.message}</p>`;
    }
}

async function deleteUser(id) {
    if (!confirm('Delete this user?')) return;
    await fetch(`${API_BASE}/admin/users/${id}`, { method: 'DELETE', headers: authHeaders() });
    loadAdminDashboard();
}

async function deleteMessage(id) {
    if (!confirm('Delete this message?')) return;
    await fetch(`${API_BASE}/admin/messages/${id}`, { method: 'DELETE', headers: authHeaders() });
    loadAdminDashboard();
}

// ---------- Init ----------
document.addEventListener('DOMContentLoaded', () => {
    loadProfileFromToken();
});
