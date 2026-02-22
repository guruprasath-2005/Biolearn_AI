// ===== UI UTILITIES =====
const UI = {
    showPage(pageId) {
        document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
        document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));

        const page = document.getElementById(`page-${pageId}`);
        const link = document.getElementById(`nav-${pageId}`);
        if (page) page.classList.add('active');
        if (link) link.classList.add('active');

        State.currentPage = pageId;
        window.scrollTo(0, 0);

        // Track activity
        const today = new Date().toISOString().split('T')[0];
        State.progress.weeklyActivity[today] = (State.progress.weeklyActivity[today] || 0) + 1;
        State.progress.lastActivity = today;
        State.save();
    },

    toast(message, type = 'info', duration = 3500) {
        const container = document.getElementById('toastContainer');
        const icons = { success: '✅', error: '❌', info: 'ℹ️', warning: '⚠️' };
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.innerHTML = `<span>${icons[type] || 'ℹ️'}</span><span>${message}</span>`;
        container.appendChild(toast);
        setTimeout(() => {
            toast.style.animation = 'toastOut 0.35s ease forwards';
            setTimeout(() => toast.remove(), 350);
        }, duration);
    },

    showLoading(text = 'AI is thinking...') {
        const overlay = document.getElementById('loadingOverlay');
        document.getElementById('loadingText').textContent = text;
        overlay.style.display = 'flex';
    },

    hideLoading() {
        document.getElementById('loadingOverlay').style.display = 'none';
    },

    updateNavUser() {
        const el = document.getElementById('navUserName');
        const av = document.querySelector('.avatar');
        if (el) el.textContent = State.user.name || 'Student';
        if (av) av.textContent = (State.user.name || 'S')[0].toUpperCase();
    },

    formatMarkdown(text) {
        if (!text) return '<p>Content unavailable.</p>';
        return text
            .replace(/^## (.+)$/gm, '<h2>$1</h2>')
            .replace(/^### (.+)$/gm, '<h3>$1</h3>')
            .replace(/^# (.+)$/gm, '<h2>$1</h2>')
            .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
            .replace(/\*(.+?)\*/g, '<em>$1</em>')
            .replace(/`(.+?)`/g, '<code>$1</code>')
            .replace(/^- (.+)$/gm, '<li>$1</li>')
            .replace(/^\d+\. (.+)$/gm, '<li>$1</li>')
            .replace(/(<li>.*<\/li>[\n]?)+/g, '<ul>$&</ul>')
            .replace(/\n\n/g, '</p><p>')
            .replace(/^(?!<[hul])(.+)$/gm, (m) => m.trim() ? m : '')
            .replace(/<p><\/p>/g, '')
            .replace(/^(?!<)(.+)$/gm, '<p>$1</p>');
    },

    getScoreColor(score) {
        if (score >= 80) return 'var(--emerald)';
        if (score >= 60) return 'var(--amber)';
        return 'var(--rose)';
    },

    getScoreEmoji(score) {
        if (score === 100) return '🏆';
        if (score >= 80) return '⭐';
        if (score >= 60) return '👍';
        if (score >= 40) return '📚';
        return '💪';
    }
};

// ===== HAMBURGER MENU =====
document.getElementById('hamburger')?.addEventListener('click', () => {
    const menu = document.getElementById('navMenu');
    menu.classList.toggle('open');
});

// ===== NAV LINKS =====
document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        const page = link.dataset.page;
        UI.showPage(page);
        document.getElementById('navMenu').classList.remove('open');
        if (page === 'dashboard') Dashboard.refresh();
        if (page === 'path') Path.render();
    });
});

// ===== FEATURE CARD BUTTONS =====
document.querySelectorAll('.feature-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const page = btn.dataset.page;
        UI.showPage(page);
        if (page === 'dashboard') Dashboard.refresh();
        if (page === 'path') Path.render();
    });
});

// ===== GET STARTED BUTTONS =====
document.getElementById('getStartedBtn')?.addEventListener('click', () => {
    document.getElementById('setupSection')?.scrollIntoView({ behavior: 'smooth' });
});

document.getElementById('takeTourBtn')?.addEventListener('click', () => {
    UI.showPage('learn');
});

// ===== TOPIC PILLS =====
document.querySelectorAll('.topic-pill').forEach(pill => {
    pill.addEventListener('click', () => {
        UI.showPage('learn');
        setTimeout(() => Learn.openTopicByName(pill.dataset.topic), 100);
    });
});
