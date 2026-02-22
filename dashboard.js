// ===== DASHBOARD MODULE =====
const Dashboard = {
    async refresh() {
        this.updateKPIs();
        this.renderMasteryList();
        this.renderStrengthsWeaknesses();
        this.renderRecommendations();
        this.renderHeatmap();
        Charts.drawPerformance();
        Charts.drawRadar();
        await this.loadInsights();
    },

    updateKPIs() {
        const { topicsLearned, quizzesTaken } = State.progress;
        const scores = quizzesTaken.map(q => q.score);
        const avg = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;
        const timeMin = quizzesTaken.reduce((s, q) => s + (q.time || 0), 0) / 60;

        const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
        set('kpiTopicsLearned', topicsLearned.length);
        set('kpiQuizzesTaken', quizzesTaken.length);
        set('kpiAvgScore', avg ? `${avg}%` : '—');
        set('kpiTimeSpent', `${Math.round(timeMin)}m`);

        // Score trend
        const trendEl = document.getElementById('kpiScoreTrend');
        if (trendEl && scores.length >= 2) {
            const last = scores[scores.length - 1];
            const prev = scores[scores.length - 2];
            const diff = last - prev;
            trendEl.className = `kpi-trend ${diff >= 0 ? 'positive' : 'negative'}`;
            trendEl.textContent = `${diff >= 0 ? '↑' : '↓'} ${Math.abs(diff)}% from last quiz`;
        }
    },

    renderMasteryList() {
        const list = document.getElementById('masteryList');
        if (!list) return;
        const { topicsLearned, quizzesTaken } = State.progress;

        if (!topicsLearned.length) {
            list.innerHTML = '<div class="empty-state"><span>🧬</span><p>Learn topics to see mastery levels</p></div>';
            return;
        }

        const topicScores = {};
        quizzesTaken.forEach(q => {
            if (q.topic && q.topic !== 'random') {
                if (!topicScores[q.topic]) topicScores[q.topic] = [];
                topicScores[q.topic].push(q.score);
            }
        });

        list.innerHTML = topicsLearned.slice(0, 8).map(topicId => {
            const topic = TOPICS.find(t => t.id === topicId || t.name === topicId);
            const name = topic?.name || topicId;
            const scores = topicScores[name] || [];
            const mastery = scores.length
                ? Math.min(100, Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 0.9 + 10))
                : 65 + Math.floor(Math.random() * 20);

            const color = mastery >= 80 ? 'var(--emerald)' : mastery >= 60 ? 'var(--amber)' : 'var(--rose)';
            return `
        <div class="mastery-item">
          <span class="mastery-topic">${topic?.icon || '🧬'} ${name}</span>
          <div class="mastery-bar-wrap">
            <div class="mastery-bar-fill" style="width:${mastery}%;background:${color}"></div>
          </div>
          <span class="mastery-pct">${mastery}%</span>
        </div>`;
        }).join('');
    },

    renderStrengthsWeaknesses() {
        const { topicsLearned, quizzesTaken } = State.progress;
        const topicScores = {};
        quizzesTaken.forEach(q => {
            if (q.topic && q.topic !== 'random') {
                if (!topicScores[q.topic]) topicScores[q.topic] = [];
                topicScores[q.topic].push(q.score);
            }
        });

        const scored = Object.entries(topicScores)
            .map(([t, scores]) => ({ t, avg: scores.reduce((a, b) => a + b) / scores.length }))
            .sort((a, b) => b.avg - a.avg);

        const strengthsEl = document.getElementById('strengthsList');
        const weakEl = document.getElementById('weaknessesList');

        if (scored.length) {
            if (strengthsEl) strengthsEl.innerHTML = scored.slice(0, 3)
                .map(s => `<div class="sw-item">💪 ${s.t} (${Math.round(s.avg)}%)</div>`).join('');
            if (weakEl) weakEl.innerHTML = [...scored].reverse().slice(0, 3)
                .map(s => `<div class="sw-item">📖 ${s.t} (${Math.round(s.avg)}%)</div>`).join('');
        } else {
            const defaultStr = topicsLearned.slice(0, 3);
            if (strengthsEl) strengthsEl.innerHTML = defaultStr.length
                ? defaultStr.map(t => `<div class="sw-item">📖 ${t}</div>`).join('')
                : '<div class="sw-item" style="color:var(--text-500)">Take quizzes to identify strengths</div>';
            if (weakEl) weakEl.innerHTML = '<div class="sw-item" style="color:var(--text-500)">Take more quizzes to identify gaps</div>';
        }
    },

    renderRecommendations() {
        const el = document.getElementById('recommendationsList');
        if (!el) return;

        const { topicsLearned, quizzesTaken } = State.progress;
        const unlearnedTopics = TOPICS.filter(t => !topicsLearned.includes(t.id) && !topicsLearned.includes(t.name));
        const recs = [];

        if (quizzesTaken.length === 0) {
            recs.push({ icon: '📝', text: 'Take your first quiz to assess your knowledge', action: 'Take Quiz', page: 'quiz' });
        }
        if (topicsLearned.length === 0) {
            recs.push({ icon: '📖', text: 'Start learning your first topic', action: 'Browse Topics', page: 'learn' });
        }
        if (unlearnedTopics.length > 0) {
            const next = unlearnedTopics[0];
            recs.push({ icon: next.icon, text: `Next recommended: ${next.name}`, action: 'Learn Now', page: 'learn', topic: next.name });
        }
        if (quizzesTaken.length > 0 && quizzesTaken.length < 5) {
            recs.push({ icon: '🎯', text: 'Take more quizzes to improve your mastery', action: 'Start Quiz', page: 'quiz' });
        }
        recs.push({ icon: '🗺️', text: 'Review your personalized learning path', action: 'View Path', page: 'path' });

        el.innerHTML = recs.slice(0, 4).map(r => `
      <div class="rec-item" onclick="UI.showPage('${r.page}')">
        <span class="rec-icon">${r.icon}</span>
        <span class="rec-text">${r.text}</span>
        <span class="rec-action">${r.action} →</span>
      </div>`).join('');
    },

    renderHeatmap() {
        const container = document.getElementById('heatmapContainer');
        if (!container) return;

        const activity = State.progress.weeklyActivity || {};
        const today = new Date();
        const cells = [];

        for (let i = 363; i >= 0; i--) {
            const d = new Date(today);
            d.setDate(d.getDate() - i);
            const key = d.toISOString().split('T')[0];
            const val = activity[key] || 0;
            const level = val === 0 ? 0 : val < 2 ? 1 : val < 4 ? 2 : val < 6 ? 3 : 4;
            cells.push({ key, level });
        }

        const grid = document.createElement('div');
        grid.className = 'heatmap-grid';
        grid.innerHTML = cells.map(c =>
            `<div class="heat-cell heat-${c.level}" title="${c.key}: ${c.level > 0 ? 'Active' : 'No activity'}"></div>`
        ).join('');
        container.innerHTML = '';
        container.appendChild(grid);
    },

    async loadInsights() {
        const el = document.getElementById('insightsList');
        if (!el) return;
        el.innerHTML = '<div class="loading-state small"><div class="typing-dots"><span></span><span></span><span></span></div>Analyzing your patterns...</div>';

        let insights = null;
        if (State.user.apiKey && (State.progress.topicsLearned.length || State.progress.quizzesTaken.length)) {
            insights = await API.generateInsights(State.progress.topicsLearned, State.progress.quizzesTaken);
        }

        if (!insights) {
            insights = [
                { icon: '💡', text: 'Add your Gemini API key to get AI-powered personalized insights based on your learning patterns.' },
                { icon: '📈', text: 'Your learning journey has just begun! Consistency is key — try to learn at least one topic per day.' },
                { icon: '🎯', text: 'Taking quizzes after each topic helps reinforce memory through active recall — proven effective!' },
                { icon: '🔗', text: 'Topics in biotechnology are highly interconnected. Understanding DNA structure unlocks many other topics!' }
            ];
        }

        el.innerHTML = insights.map(ins => `
      <div class="insight-item">
        <span class="insight-icon">${ins.icon}</span>
        <span class="insight-text">${ins.text}</span>
      </div>`).join('');
    }
};

document.getElementById('refreshInsightsBtn')?.addEventListener('click', () => Dashboard.loadInsights());
