// ===== LEARN MODULE =====
const Learn = {
    currentTopic: null,
    filteredTopics: [...TOPICS],

    init() {
        this.renderTopicsGrid(TOPICS);
        this.initEvents();
    },

    initEvents() {
        // Category filter
        document.querySelectorAll('.cat-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.cat-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                const cat = btn.dataset.cat;
                const filtered = cat === 'all' ? TOPICS : TOPICS.filter(t => t.cat === cat);
                this.filteredTopics = filtered;
                this.renderTopicsGrid(filtered);
            });
        });

        // Search
        const searchInput = document.getElementById('topicSearch');
        searchInput?.addEventListener('input', () => {
            const q = searchInput.value.toLowerCase();
            const filtered = TOPICS.filter(t =>
                t.name.toLowerCase().includes(q) ||
                t.desc.toLowerCase().includes(q) ||
                t.cat.toLowerCase().includes(q)
            );
            this.renderTopicsGrid(filtered);
        });

        // Custom topic
        document.getElementById('generateCustomBtn')?.addEventListener('click', () => {
            const val = document.getElementById('customTopicInput').value.trim();
            if (!val) { UI.toast('Please enter a topic name', 'warning'); return; }
            this.openCustomTopic(val);
        });

        document.getElementById('customTopicInput')?.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') document.getElementById('generateCustomBtn').click();
        });

        // Back button
        document.getElementById('backToTopics')?.addEventListener('click', () => {
            this.closeContent();
        });

        // Tabs
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
                document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
                btn.classList.add('active');
                const tabId = `tab-${btn.dataset.tab}`;
                document.getElementById(tabId)?.classList.add('active');
                if (btn.dataset.tab === 'summary' && !document.getElementById('aiSummary').textContent.trim()) {
                    this.loadSummary();
                }
                if (btn.dataset.tab === 'keyterms' && !document.getElementById('keyTermsGrid').children.length) {
                    this.loadKeyTerms();
                }
                if (btn.dataset.tab === 'visual') {
                    this.loadVisualDiagram();
                }
            });
        });

        // Bookmark
        document.getElementById('bookmarkBtn')?.addEventListener('click', () => {
            if (!this.currentTopic) return;
            const id = this.currentTopic.id || this.currentTopic.name;
            const idx = State.progress.bookmarks.indexOf(id);
            if (idx === -1) {
                State.progress.bookmarks.push(id);
                document.getElementById('bookmarkBtn').textContent = '🔖✅';
                UI.toast('Topic bookmarked!', 'success');
            } else {
                State.progress.bookmarks.splice(idx, 1);
                document.getElementById('bookmarkBtn').textContent = '🔖';
                UI.toast('Bookmark removed', 'info');
            }
            State.save();
        });

        // Quiz this button
        document.getElementById('quizThisBtn')?.addEventListener('click', () => {
            if (this.currentTopic) {
                UI.showPage('quiz');
                const sel = document.getElementById('quizTopicSelect');
                const name = this.currentTopic.name || this.currentTopic;
                if (sel) {
                    for (let opt of sel.options) {
                        if (opt.value === name) { sel.value = name; break; }
                    }
                }
            }
        });
    },

    renderTopicsGrid(topics) {
        const grid = document.getElementById('topicsGrid');
        if (!grid) return;
        if (!topics.length) {
            grid.innerHTML = '<div class="empty-state"><span>🔍</span><p>No topics found. Try a different search.</p></div>';
            return;
        }
        grid.innerHTML = topics.map(t => {
            const learned = State.progress.topicsLearned.includes(t.id || t.name);
            const bookmarked = State.progress.bookmarks.includes(t.id || t.name);
            const statusClass = learned ? 'done' : 'new';
            const statusLabel = learned ? 'Learned' : 'Not Started';
            return `
        <div class="topic-card" data-id="${t.id}" data-name="${t.name}" style="animation-delay:${Math.random() * 0.2}s">
          <span class="topic-card-icon">${t.icon}</span>
          <div class="topic-card-name">${t.name}${bookmarked ? ' 🔖' : ''}</div>
          <div class="topic-card-cat">${t.cat}</div>
          <div class="topic-card-status">
            <div class="status-dot ${statusClass}"></div>
            <span style="color:var(--text-500);font-size:0.78rem">${statusLabel}</span>
          </div>
          <p style="font-size:0.8rem;color:var(--text-500);margin-top:0.5rem">${t.desc}</p>
        </div>`;
        }).join('');

        grid.querySelectorAll('.topic-card').forEach(card => {
            card.addEventListener('click', () => {
                const topic = TOPICS.find(t => t.id === card.dataset.id);
                if (topic) this.openTopic(topic);
            });
        });
    },

    openTopicByName(name) {
        const topic = TOPICS.find(t => t.name === name || t.id === name);
        if (topic) this.openTopic(topic);
        else this.openCustomTopic(name);
    },

    async openTopic(topic) {
        this.currentTopic = topic;
        document.getElementById('topicsGrid').style.display = 'none';
        const viewer = document.getElementById('contentViewer');
        viewer.style.display = 'block';

        document.getElementById('contentIconLg').textContent = topic.icon;
        document.getElementById('contentTitle').textContent = topic.name;
        document.getElementById('contentLevel').textContent = State.user.level === 'school' ? 'School Level' : 'University Level';
        document.getElementById('contentCategory').textContent = topic.cat;
        document.getElementById('contentReadTime').textContent = '~8 min read';

        // Reset tabs
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
        document.querySelector('.tab-btn[data-tab="content"]').classList.add('active');
        document.getElementById('tab-content').classList.add('active');

        // Clear other tabs
        document.getElementById('aiSummary').innerHTML = '';
        document.getElementById('keyTermsGrid').innerHTML = '';
        document.getElementById('visualDiagram').innerHTML = '';

        // Load content
        await this.loadContent(topic.name);

        // Mark as learned
        const id = topic.id || topic.name;
        if (!State.progress.topicsLearned.includes(id)) {
            State.progress.topicsLearned.push(id);
            State.save();
            UI.toast(`📖 "${topic.name}" added to your learned topics!`, 'success');
        }

        // Update bookmark button
        const bookmarked = State.progress.bookmarks.includes(id);
        document.getElementById('bookmarkBtn').textContent = bookmarked ? '🔖✅' : '🔖';
    },

    async openCustomTopic(name) {
        this.currentTopic = { id: name, name, icon: '🧬', cat: 'custom', desc: 'Custom topic' };
        await this.openTopic(this.currentTopic);
    },

    async loadContent(topicName) {
        const aiContent = document.getElementById('aiContent');
        aiContent.innerHTML = `<div class="loading-state">
      <div class="loading-dna"><div class="dna-strand"></div></div>
      <p>AI generating content for <strong>${topicName}</strong>...</p>
    </div>`;

        let content = null;

        if (State.user.apiKey) {
            content = await API.generateTopicContent(topicName);
        }

        if (!content) {
            // Use demo content
            const demoKey = Object.keys(DEMO_CONTENT).find(k => topicName.toLowerCase().includes(k.toLowerCase()));
            content = demoKey ? DEMO_CONTENT[demoKey] : this.getGenericContent(topicName);
            if (!State.user.apiKey) {
                UI.toast('Demo content shown. Add API key for personalized AI content.', 'info', 5000);
            }
        }

        aiContent.innerHTML = UI.formatMarkdown(content);
    },

    async loadSummary() {
        const el = document.getElementById('aiSummary');
        el.innerHTML = '<div class="loading-state small"><div class="typing-dots"><span></span><span></span><span></span></div>Generating summary...</div>';

        let content = null;
        if (State.user.apiKey && this.currentTopic) {
            content = await API.generateSummary(this.currentTopic.name);
        }

        if (!content) {
            content = `**Definition**: ${this.currentTopic?.name} is a fundamental concept in biotechnology.\n\n**Key Process**: Involves molecular interactions at the cellular level.\n\n**Fun Fact**: This field is revolutionizing medicine and agriculture.\n\n**Remember**: Understanding the mechanism is key!\n\n**Exam Tip**: Focus on the step-by-step process and real-world applications.`;
        }

        el.innerHTML = UI.formatMarkdown(content);
    },

    async loadKeyTerms() {
        const grid = document.getElementById('keyTermsGrid');
        grid.innerHTML = '<div class="loading-state small"><div class="typing-dots"><span></span><span></span><span></span></div>Loading terms...</div>';

        let terms = null;
        if (State.user.apiKey && this.currentTopic) {
            terms = await API.generateKeyTerms(this.currentTopic.name);
        }

        if (!terms || !terms.length) {
            terms = [
                { word: 'Nucleotide', def: 'The basic building block of DNA and RNA, consisting of a sugar, phosphate group, and nitrogenous base.' },
                { word: 'Genome', def: 'The complete set of genetic material in an organism, including all its genes and non-coding sequences.' },
                { word: 'Enzyme', def: 'A biological catalyst that speeds up chemical reactions without being consumed in the process.' },
                { word: 'Mutation', def: 'A change in the DNA sequence that can alter gene function and may be inherited.' },
                { word: 'Protein', def: 'A macromolecule made of amino acids that performs structural, catalytic, and regulatory functions.' },
                { word: 'Gene Expression', def: 'The process by which genetic information is converted into functional products like proteins.' },
                { word: 'Allele', def: 'An alternative form of a gene that arises by mutation and occupies the same locus on a chromosome.' },
                { word: 'Plasmid', def: 'A small, circular DNA molecule in bacteria that can replicate independently of chromosomal DNA.' }
            ];
        }

        grid.innerHTML = terms.map(t => `
      <div class="key-term-card">
        <div class="key-term-word">${t.word}</div>
        <div class="key-term-def">${t.def}</div>
      </div>`).join('');
    },

    loadVisualDiagram() {
        const el = document.getElementById('visualDiagram');
        const topic = this.currentTopic?.name || 'Biotechnology';

        const diagrams = {
            'PCR': ['Denaturation (95°C) — Heat separates DNA strands', 'Annealing (55°C) — Primers bind to template', 'Extension (72°C) — Taq polymerase builds new strand', 'Repeat 30-35 cycles → Billions of copies!'],
            'DNA Structure': ['Phosphate group — Negatively charged backbone', 'Deoxyribose sugar — 5-carbon sugar molecule', 'Nitrogenous base — A, T, G, or C', 'Hydrogen bonds — Hold base pairs together', 'Double helix — Two antiparallel strands'],
            'CRISPR': ['Design guide RNA matching target gene', 'gRNA-Cas9 complex scans genome', 'Cas9 binds PAM sequence at target', 'Double strand break made', 'Cell repairs via NHEJ (disruption) or HDR (insertion)'],
            'Protein Synthesis': ['Transcription — DNA → pre-mRNA in nucleus', 'RNA Processing — Splicing of introns, capping', 'Transport — mRNA moves to cytoplasm', 'Translation — Ribosome reads mRNA codons', 'Polypeptide — Amino acids assembled into protein'],
        };

        const steps = Object.keys(diagrams).find(k => topic.toLowerCase().includes(k.toLowerCase()));
        const stepList = steps ? diagrams[steps] : [
            `Introduction to ${topic}`,
            'Core mechanisms and pathways',
            'Regulatory elements and controls',
            'Practical applications',
            'Clinical and research significance'
        ];

        el.innerHTML = `
      <div class="diagram-title">📊 ${topic} — Process Overview</div>
      <div class="diagram-steps">
        ${stepList.map((s, i) => `
          <div class="diagram-step fade-in-up" style="animation-delay:${i * 0.1}s">
            <div class="step-num">${i + 1}</div>
            <div class="step-content">
              <div class="step-name">${s.split('—')[0]?.trim() || s}</div>
              ${s.includes('—') ? `<div class="step-desc">${s.split('—').slice(1).join('—').trim()}</div>` : ''}
            </div>
            ${i < stepList.length - 1 ? '<div class="step-arrow">↓</div>' : '<div class="step-arrow">✅</div>'}
          </div>`).join('')}
      </div>`;
    },

    closeContent() {
        document.getElementById('topicsGrid').style.display = 'grid';
        document.getElementById('contentViewer').style.display = 'none';
        this.currentTopic = null;
    },

    getGenericContent(topic) {
        return `## Introduction
**${topic}** is a fascinating area of biotechnology with significant implications for medicine, agriculture, and environmental science.

## What is ${topic}?
This field encompasses the study and application of biological systems, living organisms, or their derivatives to develop new technologies and products.

## Key Concepts
- Fundamental molecular and cellular mechanisms
- Experimental techniques and methodologies  
- Applications in real-world scenarios
- Current research frontiers
- Ethical and regulatory considerations

## How It Works
Scientists in this area use sophisticated laboratory techniques combined with computational analysis to understand and manipulate biological systems at the molecular level.

## Real-World Applications
- **Medical**: Developing new diagnostics, therapeutics, and vaccines
- **Agricultural**: Improving crop yields, pest resistance, and nutritional value
- **Industrial**: Creating bio-based materials, fuels, and chemicals

## Why It Matters
Understanding ${topic} is essential for addressing global challenges in health, food security, and environmental sustainability.

## Quick Recap
- ${topic} sits at the intersection of biology, chemistry, and technology
- It enables practical solutions to real-world problems
- Add your API key for personalized, detailed AI content on this topic`;
    }
};
