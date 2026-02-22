// ===== STATIC TOPIC DATA =====
const TOPICS = [
    { id: 'dna-structure', name: 'DNA Structure', icon: '🧬', cat: 'molecular', desc: 'Double helix, base pairing, nucleotides' },
    { id: 'cell-biology', name: 'Cell Biology', icon: '🔬', cat: 'molecular', desc: 'Cell organelles, membranes, functions' },
    { id: 'crispr', name: 'CRISPR-Cas9', icon: '✂️', cat: 'genetics', desc: 'Gene editing, guide RNA, applications' },
    { id: 'pcr', name: 'PCR Technique', icon: '⚗️', cat: 'techniques', desc: 'Polymerase chain reaction, amplification' },
    { id: 'protein-synthesis', name: 'Protein Synthesis', icon: '🔗', cat: 'molecular', desc: 'Transcription, translation, ribosomes' },
    { id: 'genetic-engineering', name: 'Genetic Engineering', icon: '🧪', cat: 'genetics', desc: 'Recombinant DNA, transformation' },
    { id: 'immunology', name: 'Immunology', icon: '🛡️', cat: 'biotech', desc: 'Antibodies, vaccines, immunity' },
    { id: 'stem-cells', name: 'Stem Cells', icon: '🌱', cat: 'biotech', desc: 'Pluripotency, differentiation, therapy' },
    { id: 'fermentation', name: 'Fermentation', icon: '🫧', cat: 'microbiology', desc: 'Yeast, bacteria, industrial biotechnology' },
    { id: 'enzyme-kinetics', name: 'Enzyme Kinetics', icon: '⚗️', cat: 'biochemistry', desc: 'Michaelis-Menten, inhibition, Km, Vmax' },
    { id: 'gene-therapy', name: 'Gene Therapy', icon: '💊', cat: 'biotech', desc: 'Viral vectors, genetic disease treatment' },
    { id: 'bioinformatics', name: 'Bioinformatics', icon: '💻', cat: 'molecular', desc: 'Sequence analysis, databases, algorithms' },
    { id: 'microbiology', name: 'Microbiology', icon: '🦠', cat: 'microbiology', desc: 'Bacteria, viruses, prokaryotes' },
    { id: 'cell-division', name: 'Cell Division', icon: '🔄', cat: 'molecular', desc: 'Mitosis, meiosis, cell cycle' },
    { id: 'genomics', name: 'Genomics', icon: '🗺️', cat: 'genetics', desc: 'Genome mapping, sequencing, functional genomics' },
    { id: 'metabolic-engineering', name: 'Metabolic Engineering', icon: '⚙️', cat: 'biochemistry', desc: 'Pathway optimization, biofuels, production' },
    { id: 'plant-biotech', name: 'Plant Biotechnology', icon: '🌿', cat: 'biotech', desc: 'GMO crops, tissue culture, transgenic plants' },
    { id: 'proteomics', name: 'Proteomics', icon: '🔎', cat: 'biochemistry', desc: 'Protein expression, mass spectrometry, 2D gels' },
    { id: 'antibiotics', name: 'Antibiotics & Resistance', icon: '💉', cat: 'microbiology', desc: 'Modes of action, resistance mechanisms' },
    { id: 'bioethics', name: 'Bioethics', icon: '⚖️', cat: 'biotech', desc: 'Ethical issues in modern biotechnology' },
];

// ===== FALLBACK DEMO CONTENT (no API key) =====
const DEMO_CONTENT = {
    'DNA Structure': `## Introduction
DNA (Deoxyribonucleic Acid) is the molecule of life — a blueprint that carries all genetic information in living organisms. Think of it as the world's most sophisticated instruction manual, written in a 4-letter alphabet.

## What is DNA Structure?
DNA is a double-stranded helix — imagine a twisted ladder. The **sides (backbone)** are made of alternating sugar (deoxyribose) and phosphate groups. The **rungs** are pairs of nitrogen bases held by hydrogen bonds.

## Key Concepts
- **Four bases**: Adenine (A), Thymine (T), Guanine (G), Cytosine (C)
- **Base pairing rules**: A pairs with T (2 H-bonds), G pairs with C (3 H-bonds)
- **Antiparallel strands**: Two strands run in opposite 5'→3' directions
- **Double helix**: Discovered by Watson and Crick in 1953 (with Rosalind Franklin's X-ray data)
- **Supercoiling**: DNA is compacted with histone proteins into chromosomes

## How It Works
The double helix structure allows DNA to be precisely **replicated** before cell division. Each strand serves as a template, with complementary nucleotides added by DNA polymerase — ensuring genetic information is faithfully passed to daughter cells.

## Real-World Applications
- **Forensic DNA profiling**: Identifying individuals from tiny biological samples
- **Genetic disease diagnosis**: Detecting mutations like those causing sickle cell anemia
- **CRISPR gene editing**: Targeting specific DNA sequences for precise editing

## Why It Matters
Understanding DNA structure is the foundation of all biotechnology. Without knowing how DNA is organized, we couldn't sequence genomes, develop PCR, or design gene therapies.

## Quick Recap
- DNA is a double helix with a sugar-phosphate backbone and nitrogenous base pairs
- A-T and G-C base pairing rules govern DNA structure
- The structure enables replication, transcription, and the storage of genetic information`,

    'CRISPR': `## Introduction
CRISPR-Cas9 is one of the most revolutionary biotechnological breakthroughs of the 21st century — a precise molecular "scissors" that can cut and edit DNA at virtually any location in the genome.

## What is CRISPR-Cas9?
CRISPR (Clustered Regularly Interspaced Short Palindromic Repeats) is a natural bacterial immune system that scientists have re-engineered as a gene-editing tool. The **Cas9 protein** acts as scissors; a **guide RNA (gRNA)** acts as a GPS, directing the scissors to the exact target location.

## Key Concepts
- **Guide RNA (gRNA)**: ~20 nucleotide sequence complementary to target DNA
- **PAM sequence**: A short DNA motif (NGG) required adjacent to the target
- **DSB (Double Strand Break)**: Cas9 cuts both DNA strands
- **HDR vs NHEJ**: Two DNA repair pathways — precise editing (HDR) or gene disruption (NHEJ)
- **Off-target effects**: A key safety concern being addressed with improved variants

## How It Works
1. Scientists design a guide RNA matching the target gene sequence
2. The gRNA-Cas9 complex scans the genome for the complementary sequence
3. Cas9 cuts both strands at the target location
4. The cell repairs the cut through NHEJ (deletion) or HDR (precise edit)

## Real-World Applications
- **Sickle cell disease cure**: FDA-approved CRISPR therapy (Casgevy, 2023)
- **Cancer immunotherapy**: Engineering T-cells to fight tumors
- **Agricultural biotech**: Disease-resistant and drought-tolerant crops

## Why It Matters
CRISPR has democratized genetic engineering — making it faster, cheaper, and more precise than previous methods. It holds the potential to cure thousands of genetic diseases.

## Quick Recap
- CRISPR-Cas9 uses a guide RNA + Cas9 protein to cut DNA at precise locations
- Cells repair cuts either by disrupting genes (NHEJ) or inserting new sequences (HDR)
- Already approved for treating genetic blood disorders`,

    'PCR': `## Introduction
The Polymerase Chain Reaction (PCR) transformed biology by allowing scientists to make millions of copies of a tiny DNA fragment within hours — from a single molecule to detectable quantities.

## What is PCR?
PCR is an in vitro technique for exponentially amplifying specific DNA sequences. Invented by Kary Mullis in 1983 (Nobel Prize 1993), it mimics DNA replication using repeated cycles of heating and cooling.

## Key Concepts
- **Template DNA**: The source DNA containing the target sequence
- **Primers**: Short synthetic oligonucleotides that flank the target region
- **Taq polymerase**: Heat-stable DNA polymerase from *Thermus aquaticus*
- **dNTPs**: Building blocks (dATP, dTTP, dGTP, dCTP) for new DNA strands
- **Exponential amplification**: 2ⁿ copies after n cycles (30 cycles = ~1 billion copies!)

## How It Works
1. **Denaturation** (~95°C): Heat separates double-stranded DNA
2. **Annealing** (~55°C): Primers bind to complementary sequences
3. **Extension** (~72°C): Taq polymerase synthesizes new DNA strand
4. Repeat 30-35 cycles

## Real-World Applications
- **COVID-19 testing**: RT-PCR detects viral RNA
- **Forensic science**: DNA fingerprinting from crime scene samples
- **Prenatal diagnosis**: Detecting genetic disorders before birth

## Why It Matters
PCR is the backbone of modern molecular biology. Without it, genome sequencing projects, disease diagnostics, and most genetic research would be impossible.

## Quick Recap
- PCR amplifies DNA through denaturation, annealing, and extension cycles
- Requires primers, Taq polymerase, dNTPs, and template DNA
- Used in diagnostics, forensics, research, and genetic engineering`
};

const DEMO_QUIZ = {
    'DNA Structure': [
        { q: "What type of bond holds complementary base pairs together in DNA?", options: ["A) Covalent bonds", "B) Ionic bonds", "C) Hydrogen bonds", "D) Peptide bonds"], answer: 2, explanation: "Hydrogen bonds hold base pairs together — 2 between A-T and 3 between G-C. While weak individually, millions collectively stabilize the double helix." },
        { q: "Which scientist's X-ray crystallography data was crucial to determining the DNA double helix structure?", options: ["A) Francis Crick", "B) James Watson", "C) Rosalind Franklin", "D) Linus Pauling"], answer: 2, explanation: "Rosalind Franklin's Photo 51 X-ray diffraction image was critical evidence that led Watson and Crick to propose the double helix model in 1953." },
        { q: "In DNA, Adenine (A) always pairs with which base?", options: ["A) Cytosine (C)", "B) Guanine (G)", "C) Uracil (U)", "D) Thymine (T)"], answer: 3, explanation: "A pairs with T in DNA (2 hydrogen bonds). In RNA, A pairs with Uracil (U). G pairs with C in both DNA and RNA." },
        { q: "The 'backbone' of the DNA double helix is composed of alternating:", options: ["A) Amino acids and phosphates", "B) Sugar and phosphate groups", "C) Nitrogenous bases and sugars", "D) Proteins and lipids"], answer: 1, explanation: "The backbone consists of deoxyribose sugar connected to phosphate groups via phosphodiester bonds, forming the stable exterior of the helix." },
        { q: "How many base pairs does one complete turn (360°) of the DNA double helix contain approximately?", options: ["A) 5 base pairs", "B) 8 base pairs", "C) 10 base pairs", "D) 34 base pairs"], answer: 2, explanation: "One complete turn of the B-form DNA helix (most common) contains approximately 10 base pairs, spanning a distance of 3.4 nm." }
    ],
    'General': [
        { q: "Which tool is described as 'molecular scissors' for gene editing?", options: ["A) PCR", "B) Gel electrophoresis", "C) CRISPR-Cas9", "D) Western blot"], answer: 2, explanation: "CRISPR-Cas9 acts as molecular scissors — the Cas9 protein cuts DNA while the guide RNA directs it to the precise target location." },
        { q: "What does PCR stand for?", options: ["A) Protein Chain Reaction", "B) Polymerase Chain Reaction", "C) Phosphate Carbon Replication", "D) Plasma Cell Replication"], answer: 1, explanation: "PCR (Polymerase Chain Reaction) uses DNA polymerase to exponentially amplify specific DNA sequences through repeated temperature cycles." },
        { q: "Which organelle is known as the 'powerhouse of the cell'?", options: ["A) Nucleus", "B) Ribosome", "C) Golgi apparatus", "D) Mitochondria"], answer: 3, explanation: "Mitochondria produce ATP through cellular respiration (oxidative phosphorylation), providing energy for cell activities." },
        { q: "mRNA carries genetic information from DNA to:", options: ["A) The nucleus", "B) Ribosomes", "C) Mitochondria", "D) The cell membrane"], answer: 1, explanation: "mRNA (messenger RNA) carries the genetic code from DNA in the nucleus to ribosomes in the cytoplasm, where proteins are synthesized." },
        { q: "Which of the following is a purine base?", options: ["A) Thymine", "B) Cytosine", "C) Adenine", "D) Uracil"], answer: 2, explanation: "Adenine and Guanine are purines (double-ring structures). Thymine, Cytosine, and Uracil are pyrimidines (single-ring structures)." }
    ]
};

// ===== DEFAULT LEARNING PATH =====
const DEFAULT_PATH_SCHOOL = [
    {
        title: "Foundations of Life", icon: "🌱", description: "The basics of cells and molecules", progress: 100,
        subtopics: [{ name: "Cell Structure", icon: "🔬", status: "done" }, { name: "Biomolecules", icon: "⚗️", status: "done" }, { name: "Cell Division", icon: "🔄", status: "done" }]
    },
    {
        title: "The Genetic Blueprint", icon: "🧬", description: "DNA, RNA, and genetic information", progress: 75,
        subtopics: [{ name: "DNA Structure", icon: "🧬", status: "done" }, { name: "DNA Replication", icon: "📋", status: "done" }, { name: "Transcription", icon: "📝", status: "in-progress" }, { name: "Translation", icon: "🔗", status: "new" }]
    },
    {
        title: "Lab Techniques", icon: "🧪", description: "Essential biotechnology methods", progress: 40,
        subtopics: [{ name: "PCR Technique", icon: "⚗️", status: "done" }, { name: "Gel Electrophoresis", icon: "🔌", status: "in-progress" }, { name: "Microscopy", icon: "🔭", status: "new" }]
    },
    {
        title: "Genetic Engineering", icon: "✂️", description: "Manipulating genes for science", progress: 10,
        subtopics: [{ name: "Restriction Enzymes", icon: "✂️", status: "in-progress" }, { name: "Cloning Vectors", icon: "🧫", status: "new" }, { name: "CRISPR Basics", icon: "🎯", status: "new" }]
    },
    {
        title: "Applied Biotechnology", icon: "💊", description: "Real-world biotech applications", progress: 0,
        subtopics: [{ name: "Biopharmaceuticals", icon: "💉", status: "new" }, { name: "Agricultural Biotech", icon: "🌿", status: "new" }, { name: "Environmental Biotech", icon: "♻️", status: "new" }]
    },
    {
        title: "Emerging Technologies", icon: "🚀", description: "The frontier of modern biotech", progress: 0,
        subtopics: [{ name: "Synthetic Biology", icon: "🤖", status: "new" }, { name: "Gene Therapy", icon: "💊", status: "new" }, { name: "Bioinformatics", icon: "💻", status: "new" }]
    }
];

const DEFAULT_PATH_UNIVERSITY = [
    {
        title: "Molecular Biology Core", icon: "🔬", description: "Deep dive into molecular mechanisms", progress: 80,
        subtopics: [{ name: "DNA Replication Mechanisms", icon: "🧬", status: "done" }, { name: "Transcription & Regulation", icon: "📝", status: "done" }, { name: "Translation & Ribosomes", icon: "🔗", status: "in-progress" }]
    },
    {
        title: "Advanced Genetics", icon: "🧬", description: "Genomics, epigenetics, and regulation", progress: 60,
        subtopics: [{ name: "Epigenetics", icon: "🎭", status: "done" }, { name: "Gene Regulation", icon: "⚙️", status: "in-progress" }, { name: "Genomics & Sequencing", icon: "🗺️", status: "new" }]
    },
    {
        title: "Recombinant DNA Technology", icon: "✂️", description: "Advanced genetic engineering tools", progress: 30,
        subtopics: [{ name: "Cloning Strategies", icon: "📋", status: "done" }, { name: "Expression Systems", icon: "⚡", status: "new" }, { name: "CRISPR-Cas9 Deep Dive", icon: "🎯", status: "new" }]
    },
    {
        title: "Protein Science", icon: "🔗", description: "Protein structure, function, engineering", progress: 15,
        subtopics: [{ name: "Protein Folding", icon: "🌀", status: "in-progress" }, { name: "Enzyme Engineering", icon: "⚗️", status: "new" }, { name: "Antibody Engineering", icon: "🔎", status: "new" }]
    },
    {
        title: "Industrial Biotechnology", icon: "🏭", description: "Scale-up and commercial bioprocesses", progress: 0,
        subtopics: [{ name: "Fermentation Technology", icon: "🫧", status: "new" }, { name: "Downstream Processing", icon: "⬇️", status: "new" }, { name: "Bioprocess Design", icon: "📐", status: "new" }]
    },
    {
        title: "Bioinformatics & Systems", icon: "💻", description: "Computational approaches to biology", progress: 0,
        subtopics: [{ name: "Sequence Alignment", icon: "📊", status: "new" }, { name: "Structural Bioinformatics", icon: "🏗️", status: "new" }, { name: "Systems Biology", icon: "🕸️", status: "new" }]
    }
];

const ACHIEVEMENTS = [
    { id: 'first_lesson', icon: '📖', name: 'First Steps', desc: 'Complete your first lesson' },
    { id: 'quiz_master', icon: '🏆', name: 'Quiz Master', desc: 'Score 100% on a quiz' },
    { id: 'streak_3', icon: '🔥', name: 'On Fire', desc: '3-day learning streak' },
    { id: 'five_topics', icon: '🧬', name: 'Explorer', desc: 'Learn 5 different topics' },
    { id: 'perfect_10', icon: '⭐', name: 'Perfect Ten', desc: 'Score 100% on a 10-question quiz' },
    { id: 'quiz_5', icon: '📝', name: 'Quiz Enthusiast', desc: 'Take 5 quizzes' },
    { id: 'bookmarker', icon: '🔖', name: 'Bookmarker', desc: 'Bookmark 3 topics' },
    { id: 'path_half', icon: '🗺️', name: 'Halfway There', desc: 'Complete 50% of your path' },
];
