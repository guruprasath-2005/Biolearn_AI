// ===== AI CHATBOT – DOUBT CLEARING =====
const Chatbot = (() => {
    let isOpen = false;
    let isLoading = false;
    let chatHistory = []; // [{role:'user'|'bot', text:'...'}]

    /* ---------- SUGGESTED QUICK QUESTIONS ---------- */
    const SUGGESTIONS = [
        '🧬 What is DNA replication?',
        '🔬 How does PCR work?',
        '✂️ Explain CRISPR-Cas9',
        '🔗 What is protein synthesis?',
        '🦠 What are prokaryotes vs eukaryotes?',
        '💊 How does gene therapy work?',
        '⚗️ What is enzyme kinetics?',
        '🌱 What are stem cells?'
    ];

    /* ---------- UTILITY: markdown → HTML (lightweight) ---------- */
    function mdToHtml(text) {
        return text
            // Bold **text**
            .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
            // Italic *text*
            .replace(/\*(.+?)\*/g, '<em>$1</em>')
            // Headings ## Heading
            .replace(/^### (.+)$/gm, '<h4>$1</h4>')
            .replace(/^## (.+)$/gm, '<h3>$1</h3>')
            // Bullet points
            .replace(/^[-•] (.+)$/gm, '<li>$1</li>')
            .replace(/(<li>.*<\/li>)/s, '<ul>$1</ul>')
            // Numbered lists
            .replace(/^\d+\. (.+)$/gm, '<li>$1</li>')
            // Code blocks `code`
            .replace(/`(.+?)`/g, '<code>$1</code>')
            // Line breaks → paragraphs
            .replace(/\n\n/g, '</p><p>')
            .replace(/\n/g, '<br>');
    }

    /* ---------- DOM HELPERS ---------- */
    function $(id) { return document.getElementById(id); }

    /* ---------- APPEND MESSAGE ---------- */
    function appendMessage(role, text) {
        const messages = $('chatMessages');
        const div = document.createElement('div');
        div.className = `chat-msg chat-msg--${role}`;

        const bubble = document.createElement('div');
        bubble.className = 'chat-bubble';

        if (role === 'bot') {
            const avatar = document.createElement('div');
            avatar.className = 'chat-avatar';
            avatar.textContent = '🤖';
            div.appendChild(avatar);
            bubble.innerHTML = `<p>${mdToHtml(text)}</p>`;
        } else {
            bubble.textContent = text;
        }

        div.appendChild(bubble);
        messages.appendChild(div);
        messages.scrollTop = messages.scrollHeight;

        // Store in history
        chatHistory.push({ role, text });
    }

    /* ---------- SHOW TYPING INDICATOR ---------- */
    function showTyping() {
        const messages = $('chatMessages');
        const div = document.createElement('div');
        div.className = 'chat-msg chat-msg--bot';
        div.id = 'chatTyping';

        const avatar = document.createElement('div');
        avatar.className = 'chat-avatar';
        avatar.textContent = '🤖';

        const bubble = document.createElement('div');
        bubble.className = 'chat-bubble chat-bubble--typing';
        bubble.innerHTML = '<span></span><span></span><span></span>';

        div.appendChild(avatar);
        div.appendChild(bubble);
        messages.appendChild(div);
        messages.scrollTop = messages.scrollHeight;
    }

    function removeTyping() {
        const el = $('chatTyping');
        if (el) el.remove();
    }

    /* ---------- SEND MESSAGE ---------- */
    async function sendMessage(text) {
        text = text.trim();
        if (!text || isLoading) return;

        // Clear input
        $('chatInput').value = '';
        $('chatInput').style.height = 'auto';

        // Show user bubble
        appendMessage('user', text);

        // Disable input while waiting
        isLoading = true;
        $('chatSendBtn').disabled = true;
        $('chatInput').disabled = true;
        hideSuggestions();

        // Show typing
        showTyping();

        const apiKey = State.user.apiKey;

        if (!apiKey) {
            removeTyping();
            appendMessage('bot', '⚠️ **No API key detected.** Please add your Google Gemini API key in the profile setup on the Home page to use the AI chatbot.\n\nYou can get a free key at [Google AI Studio](https://aistudio.google.com/apikey).');
        } else {
            const level = State.user.level === 'school'
                ? 'high school student (grades 9-12), use simple language and real-world analogies'
                : 'university student, use technical terminology and detailed mechanisms';

            const contextLines = chatHistory.slice(-6)
                .map(m => `${m.role === 'user' ? 'Student' : 'BioLearn AI'}: ${m.text}`)
                .join('\n');

            const systemCtx = `You are BioLearn AI, a friendly and expert biotechnology tutor.
The student's name is ${State.user.name || 'Student'} and they are a ${level}.
Their focus area is ${State.user.focus || 'General Biotech'}.
You help clear doubts, explain concepts, and answer questions about biotechnology.
Be warm, encouraging, clear, and structured. Use bullet points and headings when helpful.
Keep answers concise (3-6 sentences for simple doubts, more for complex ones).`;

            const prompt = contextLines
                ? `Recent conversation:\n${contextLines}\n\nStudent's new question: ${text}`
                : `Student's question: ${text}`;

            const answer = await API.call(prompt, systemCtx);
            removeTyping();

            if (answer) {
                appendMessage('bot', answer);
            } else {
                appendMessage('bot', '❌ Oops! I had trouble reaching the AI service. Please check your API key or try again in a moment.');
            }
        }

        isLoading = false;
        $('chatSendBtn').disabled = false;
        $('chatInput').disabled = false;
        $('chatInput').focus();
    }

    /* ---------- SUGGESTIONS ---------- */
    function showSuggestions() {
        const wrap = $('chatSuggestionsWrap');
        if (wrap) wrap.style.display = 'flex';
    }

    function hideSuggestions() {
        const wrap = $('chatSuggestionsWrap');
        if (wrap) wrap.style.display = 'none';
    }

    /* ---------- TOGGLE OPEN/CLOSE ---------- */
    function open() {
        isOpen = true;
        const panel = $('chatPanel');
        const fab = $('chatFab');
        panel.classList.add('chat-panel--open');
        fab.classList.add('chat-fab--active');
        $('chatInput').focus();

        // Show welcome if first visit
        if (chatHistory.length === 0) {
            appendMessage('bot',
                `👋 Hi ${State.user.name || 'there'}! I'm your **BioLearn AI tutor**.\n\nFeel free to ask me **any biotechnology question** — from DNA basics to CRISPR, enzyme kinetics, cell biology, and more!\n\nHow can I help you today?`
            );
            showSuggestions();
        }
    }

    function close() {
        isOpen = false;
        $('chatPanel').classList.remove('chat-panel--open');
        $('chatFab').classList.remove('chat-fab--active');
    }

    function toggle() {
        isOpen ? close() : open();
    }

    /* ---------- CLEAR CHAT ---------- */
    function clearChat() {
        chatHistory = [];
        $('chatMessages').innerHTML = '';
        appendMessage('bot',
            `🆕 Chat cleared! Ask me anything about biotechnology, ${State.user.name || 'there'}.`
        );
        showSuggestions();
    }

    /* ---------- INIT ---------- */
    function init() {
        // FAB toggle
        $('chatFab').addEventListener('click', toggle);

        // Close button
        $('chatCloseBtn').addEventListener('click', close);

        // Clear button
        $('chatClearBtn').addEventListener('click', clearChat);

        // Send button
        $('chatSendBtn').addEventListener('click', () => {
            sendMessage($('chatInput').value);
        });

        // Enter key handler
        $('chatInput').addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                sendMessage($('chatInput').value);
            }
        });

        // Auto-resize textarea
        $('chatInput').addEventListener('input', () => {
            const el = $('chatInput');
            el.style.height = 'auto';
            el.style.height = Math.min(el.scrollHeight, 120) + 'px';
        });

        // Suggestion chips
        const wrap = $('chatSuggestionsWrap');
        SUGGESTIONS.forEach(q => {
            const btn = document.createElement('button');
            btn.className = 'chat-suggestion-chip';
            btn.textContent = q;
            btn.addEventListener('click', () => {
                hideSuggestions();
                sendMessage(q.replace(/^[^\s]+\s/, '')); // strip emoji prefix
            });
            wrap.appendChild(btn);
        });
    }

    return { init };
})();

// Init chatbot after DOM is ready (called from app.js)
document.addEventListener('DOMContentLoaded', () => {
    Chatbot.init();
});
