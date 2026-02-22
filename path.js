// ===== LEARNING PATH MODULE =====
const Path = {
    units: [],
    activeFilter: 'all',

    init() {
        this.loadOrGeneratePath();
        this.initEvents();
    },

    initEvents() {
        document.getElementById('generatePathBtn')?.addEventListener('click', () => this.regeneratePath());

        document.querySelectorAll('.pf-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.pf-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.activeFilter = btn.dataset.pf;
                this.renderPath();
            });
        });
    },

    loadOrGeneratePath() {
        if (State.path.units && State.path.units.length > 0) {
            this.units = State.path.units;
        } else {
            this.units = State.user.level === 'university'
                ? DEFAULT_PATH_UNIVERSITY.map((u, i) => ({ ...u, id: i, locked: i > 2 }))
                : DEFAULT_PATH_SCHOOL.map((u, i) => ({ ...u, id: i, locked: i > 3 }));
            State.path.units = this.units;
            State.save();
        }
    },

    async regeneratePath() {
        UI.showLoading('🤖 AI is creating your personalized learning path...');

        let newUnits = null;
        if (State.user.apiKey) {
            const raw = await API.generateLearningPath();
            if (raw && raw.length) {
                newUnits = raw.map((u, i) => ({
                    ...u,
                    id: i,
                    progress: i === 0 ? 30 : 0,
                    locked: i > 2
                }));
            }
        }

        if (!newUnits) {
            newUnits = State.user.level === 'university'
                ? DEFAULT_PATH_UNIVERSITY.map((u, i) => ({ ...u, id: i, locked: i > 3 }))
                : DEFAULT_PATH_SCHOOL.map((u, i) => ({ ...u, id: i, locked: i > 3 }));
            if (State.user.apiKey) UI.toast('Using default path. Check API key.', 'warning');
        }

        this.units = newUnits;
        State.path.units = this.units;
        State.save();
        UI.hideLoading();
        this.render();
        UI.toast('✅ Learning path updated!', 'success');
    },

    render() {
        this.updateSidebar();
        this.renderPath();
    },

    updateSidebar() {
        const name = State.user.name || 'Student';
        document.getElementById('pathUserName').textContent = name;
        document.getElementById('pathAvatar').textContent = name[0].toUpperCase();
        document.getElementById('pathLevelBadge').textContent =
            State.user.level === 'university' ? 'University Level' : 'School Level';

        // Overall progress
        const total = this.units.reduce((sum, u) => sum + (u.subtopics?.length || 1), 0);
        const done = this.units.reduce((sum, u) => {
            const completed = (u.subtopics || []).filter(s => s.status === 'done').length;
            return sum + completed;
        }, 0);
        const pct = total > 0 ? Math.round((done / total) * 100) : 0;

        const fill = document.getElementById('overallProgressFill');
        const text = document.getElementById('overallProgressText');
        if (fill) fill.style.width = pct + '%';
        if (text) text.textContent = `${pct}% Complete`;

        // Achievements
        this.renderAchievements();

        // Streak
        const streakEl = document.getElementById('streakNum');
        if (streakEl) streakEl.textContent = State.progress.streak || 0;
    },

    renderAchievements() {
        const grid = document.getElementById('achievementsGrid');
        if (!grid) return;
        const earned = State.progress.achievements || [];
        grid.innerHTML = ACHIEVEMENTS.map(a => `
      <div class="achievement ${earned.includes(a.id) ? 'earned' : 'locked'}" 
           title="${a.name}: ${a.desc}">
        ${a.icon}
      </div>`).join('');
    },

    renderPath() {
        const container = document.getElementById('learningPathVisual');
        if (!container) return;

        let units = this.units;
        if (this.activeFilter === 'completed') {
            units = units.filter(u => (u.progress || 0) === 100 || u.subtopics?.every(s => s.status === 'done'));
        } else if (this.activeFilter === 'active') {
            units = units.filter(u => {
                const p = u.progress || 0;
                return p > 0 && p < 100;
            });
        } else if (this.activeFilter === 'locked') {
            units = units.filter(u => u.locked);
        }

        if (!units.length) {
            container.innerHTML = '<div class="empty-state"><span>🔍</span><p>No units match this filter.</p></div>';
            return;
        }

        container.innerHTML = units.map((unit, idx) => {
            const progress = this.calcProgress(unit);
            const isCompleted = progress === 100;
            const isActive = progress > 0 && progress < 100;
            const isLocked = unit.locked && progress === 0;
            const statusClass = isCompleted ? 'completed' : isActive ? 'active-unit' : isLocked ? 'locked-unit' : '';
            const numClass = isCompleted ? 'done-num' : isActive ? 'active-num' : 'locked-num';
            const numIcon = isCompleted ? '✓' : isLocked ? '🔒' : (idx + 1);

            return `
        <div class="path-unit ${statusClass}" id="unit-${unit.id ?? idx}">
          <div class="unit-header" onclick="Path.toggleUnit(${unit.id ?? idx})">
            <div class="unit-num ${numClass}">${numIcon}</div>
            <div class="unit-info">
              <div class="unit-title">${unit.icon || '📚'} ${unit.title}</div>
              <div class="unit-meta">${unit.description || ''} • ${unit.subtopics?.length || 0} topics</div>
            </div>
            <div class="unit-progress-mini">
              <div class="upm-bar"><div class="upm-fill" style="width:${progress}%"></div></div>
              <span class="upm-pct">${progress}%</span>
            </div>
            <span class="unit-chevron" id="chevron-${unit.id ?? idx}">▼</span>
          </div>
          <div class="unit-body" id="body-${unit.id ?? idx}">
            <div class="subtopic-list">
              ${(unit.subtopics || []).map(sub => `
                <div class="subtopic-item" onclick="Path.openSubtopic('${sub.name}')">
                  <span class="sti-icon">${sub.icon || '📖'}</span>
                  <span class="sti-name">${sub.name}</span>
                  <span class="sti-status ${sub.status || 'new'}">${sub.status === 'done' ? '✅ Done' :
                    sub.status === 'in-progress' ? '🔵 In Progress' : '⭕ New'
                }</span>
                </div>`).join('')}
            </div>
            ${!isLocked ? `<button class="btn btn-outline btn-sm" style="margin-top:1rem" onclick="Path.learnUnit('${unit.title}')">
              📖 Study This Unit
            </button>` : '<p style="color:var(--text-500);font-size:0.85rem;margin-top:1rem">🔒 Complete previous units to unlock</p>'}
          </div>
        </div>`;
        }).join('');
    },

    calcProgress(unit) {
        if (!unit.subtopics?.length) return unit.progress || 0;
        const done = unit.subtopics.filter(s => s.status === 'done').length;
        return Math.round((done / unit.subtopics.length) * 100);
    },

    toggleUnit(id) {
        const body = document.getElementById(`body-${id}`);
        const chevron = document.getElementById(`chevron-${id}`);
        if (!body) return;
        const isOpen = body.classList.contains('open');
        body.classList.toggle('open', !isOpen);
        if (chevron) chevron.textContent = isOpen ? '▼' : '▲';
    },

    openSubtopic(name) {
        UI.showPage('learn');
        setTimeout(() => Learn.openTopicByName(name), 150);
    },

    learnUnit(title) {
        UI.showPage('learn');
        setTimeout(() => Learn.openCustomTopic(title), 150);
    }
};
