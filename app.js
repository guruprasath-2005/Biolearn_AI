// ===== APP INITIALIZATION =====
(function initApp() {
    // Load persisted state
    State.load();

    // Init animations
    Animations.initDNA();
    Animations.initParticles();

    // Init modules
    Learn.init();
    Quiz.init();
    Path.init();

    // Apply saved user profile to UI
    applyUserProfile();

    // Init topic track duplication for infinite scroll
    const track = document.getElementById('topicsTrack');
    if (track) {
        const clone = track.innerHTML;
        track.innerHTML += clone; // duplicate for seamless loop
    }

    // ===== PROFILE SETUP =====
    const levelBtns = document.querySelectorAll('.level-btn');
    levelBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            levelBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            State.user.level = btn.dataset.level;
        });
    });

    const focusBtns = document.querySelectorAll('.focus-btn');
    focusBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            focusBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            State.user.focus = btn.dataset.focus;
        });
    });

    // Restore active states from saved profile
    const savedLevel = State.user.level || 'school';
    document.querySelectorAll('.level-btn').forEach(b => {
        b.classList.toggle('active', b.dataset.level === savedLevel);
    });
    const savedFocus = State.user.focus || 'General';
    document.querySelectorAll('.focus-btn').forEach(b => {
        b.classList.toggle('active', b.dataset.focus === savedFocus);
    });

    // API key toggle visibility
    const apiKeyInput = document.getElementById('apiKeyInput');
    const apiToggle = document.getElementById('apiToggle');
    apiToggle?.addEventListener('click', () => {
        const isPass = apiKeyInput.type === 'password';
        apiKeyInput.type = isPass ? 'text' : 'password';
        apiToggle.textContent = isPass ? '🙈' : '👁️';
    });

    // Pre-fill saved API key
    if (State.user.apiKey && apiKeyInput) {
        apiKeyInput.value = State.user.apiKey;
    }
    // Pre-fill name only if a real custom name has been saved (not default)
    const savedName = State.user.name;
    if (savedName && savedName !== 'Student') {
        const nameInput = document.getElementById('userName');
        if (nameInput) { nameInput.value = ''; nameInput.value = savedName; }
    }

    // ===== SAVE PROFILE =====
    document.getElementById('saveProfileBtn')?.addEventListener('click', () => {
        const rawName = document.getElementById('userName')?.value.trim();
        const apiKey = document.getElementById('apiKeyInput')?.value.trim();
        const level = document.querySelector('.level-btn.active')?.dataset.level || 'school';
        const focus = document.querySelector('.focus-btn.active')?.dataset.focus || 'General';

        // Sanitize: strip accidental 'Student' prefix if user didn't clear the default
        const name = rawName.replace(/^Student\s*/i, '').trim() || rawName || 'Student';

        State.user.name = name;
        State.user.apiKey = apiKey || '';
        State.user.level = level;
        State.user.focus = focus;
        State.save();

        UI.updateNavUser();
        UI.toast(`👋 Welcome, ${State.user.name}! Your profile is saved.`, 'success');

        // Regenerate path based on new level
        Path.loadOrGeneratePath();

        // Navigate to learn page
        setTimeout(() => UI.showPage('learn'), 800);
    });

    // ===== KEYBOARD SHORTCUTS =====
    document.addEventListener('keydown', (e) => {
        if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
        const shortcuts = { '1': 'home', '2': 'learn', '3': 'quiz', '4': 'path', '5': 'dashboard' };
        if (shortcuts[e.key]) {
            UI.showPage(shortcuts[e.key]);
            if (shortcuts[e.key] === 'dashboard') Dashboard.refresh();
            if (shortcuts[e.key] === 'path') Path.render();
        }
    });

    // ===== TOPIC CARD HOVER GLOW =====
    document.addEventListener('mouseenter', (e) => {
        if (e.target.classList?.contains('topic-card')) {
            e.target.classList.add('glow-active');
        }
    }, true);
    document.addEventListener('mouseleave', (e) => {
        if (e.target.classList?.contains('topic-card')) {
            e.target.classList.remove('glow-active');
        }
    }, true);

    console.log('%c🧬 BioLearn AI Platform Initialized!', 'color:#06b6d4;font-size:16px;font-weight:bold');
    console.log('%cKeyboard: 1=Home 2=Learn 3=Quiz 4=Path 5=Analytics', 'color:#7c3aed;font-size:12px');
})();

function applyUserProfile() {
    UI.updateNavUser();
    // Update path avatar
    const pathAvatar = document.getElementById('pathAvatar');
    const pathName = document.getElementById('pathUserName');
    if (pathAvatar) pathAvatar.textContent = (State.user.name || 'S')[0].toUpperCase();
    if (pathName) pathName.textContent = State.user.name || 'Student';
}
