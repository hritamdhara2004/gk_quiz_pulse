
// --- Sound Effects ---
let sndClick, sndCorrect, sndWrong;
function initSounds(){
  try {
    sndClick   = new Audio("click.wav");
    sndCorrect = new Audio("correct.wav");
    sndWrong   = new Audio("wrong.wav");
  } catch(e) {
    console.warn("Audio init failed", e);
  }
}

function playSound(type){
  try{
    let snd = null;
    if(type === "click") snd = sndClick;
    else if(type === "correct") snd = sndCorrect;
    else if(type === "wrong") snd = sndWrong;
    if(snd){
      snd.currentTime = 0;
      const p = snd.play();
      if(p && typeof p.catch === "function"){ p.catch(()=>{}); }
    }
  }catch(e){
    console.warn("playSound error", e);
  }
}

// init sounds on first interaction
window.addEventListener("load", ()=> {
  initSounds();
  document.addEventListener("click", (e)=>{
    if (e.target && e.target.tagName === "BUTTON") {
      playSound("click");
    }
  });
});

// --- End Sound Effects ---
// --- Splash Screen control ---
const splashScreenEl = document.getElementById("splash-screen");
if (splashScreenEl) {
  setTimeout(() => {
    splashScreenEl.classList.add("hidden");
  }, 1500);
}
// --- End Splash ---


// ------------------ STATIC FALLBACK QUESTION BANK ------------------
// Used only if online fetch fails
const QUESTION_BANK = [
  // General – Easy
  {
    question: "Which planet is known as the Red Planet?",
    options: ["Earth", "Mars", "Jupiter", "Venus"],
    answerIndex: 1,
    category: "general",
    difficulty: "easy"
  },
  {
    question: "In which year did India gain independence?",
    options: ["1947", "1950", "1930", "1962"],
    answerIndex: 0,
    category: "general",
    difficulty: "easy"
  },
  {
    question: "What is the national animal of India?",
    options: ["Lion", "Elephant", "Tiger", "Peacock"],
    answerIndex: 2,
    category: "general",
    difficulty: "easy"
  },
  {
    question: "Who is known as the Father of the Nation in India?",
    options: ["Subhas Chandra Bose", "Mahatma Gandhi", "Jawaharlal Nehru", "B. R. Ambedkar"],
    answerIndex: 1,
    category: "general",
    difficulty: "easy"
  },

  // General – Medium
  {
    question: "Who wrote the national anthem of India?",
    options: ["Bankim Chandra Chatterjee", "Rabindranath Tagore", "Sarojini Naidu", "Lata Mangeshkar"],
    answerIndex: 1,
    category: "general",
    difficulty: "medium"
  },
  {
    question: "Which is the longest river in the world?",
    options: ["Nile", "Amazon", "Ganga", "Yangtze"],
    answerIndex: 0,
    category: "general",
    difficulty: "medium"
  },

  // Science – Easy
  {
    question: "Which gas do plants absorb from the atmosphere?",
    options: ["Oxygen", "Nitrogen", "Carbon dioxide", "Hydrogen"],
    answerIndex: 2,
    category: "science",
    difficulty: "easy"
  },
  {
    question: "What is H2O commonly known as?",
    options: ["Salt", "Oxygen", "Water", "Hydrogen"],
    answerIndex: 2,
    category: "science",
    difficulty: "easy"
  },

  // Science – Medium
  {
    question: "Who invented the light bulb?",
    options: ["Alexander Fleming", "Albert Einstein", "Thomas Edison", "Isaac Newton"],
    answerIndex: 2,
    category: "science",
    difficulty: "medium"
  },
  {
    question: "What is the chemical symbol for Iron?",
    options: ["Ir", "Fe", "In", "I"],
    answerIndex: 1,
    category: "science",
    difficulty: "medium"
  },

  // World – Easy
  {
    question: "Which is the largest ocean on Earth?",
    options: ["Indian Ocean", "Pacific Ocean", "Atlantic Ocean", "Arctic Ocean"],
    answerIndex: 1,
    category: "world",
    difficulty: "easy"
  },
  {
    question: "Which is the smallest continent by land area?",
    options: ["Europe", "Australia", "Antarctica", "South America"],
    answerIndex: 1,
    category: "world",
    difficulty: "easy"
  },
  {
    question: "Which city is the capital of France?",
    options: ["Berlin", "Paris", "Rome", "London"],
    answerIndex: 1,
    category: "world",
    difficulty: "easy"
  },

  // World – Medium
  {
    question: "Which country is known as the Land of the Rising Sun?",
    options: ["China", "Japan", "Thailand", "South Korea"],
    answerIndex: 1,
    category: "world",
    difficulty: "medium"
  },

  // Hard
  {
    question: "Who proposed the theory of general relativity?",
    options: ["Isaac Newton", "Galileo Galilei", "Albert Einstein", "Niels Bohr"],
    answerIndex: 2,
    category: "science",
    difficulty: "hard"
  },
  {
    question: "Which line divides the Earth into the Northern and Southern Hemispheres?",
    options: ["Prime Meridian", "Tropic of Cancer", "Equator", "Arctic Circle"],
    answerIndex: 2,
    category: "world",
    difficulty: "hard"
  }
];

// Map from our category names to Open Trivia DB category IDs
const CATEGORY_API_MAP = {
  any: null,
  general: 9,   // General Knowledge
  science: 17,  // Science & Nature
  world: 22     // Geography
};

// ------------------ STATE ------------------
let quizQuestions = [];
let totalQuestions = 0;
let currentIndex = 0;
let locked = false;

let players = [
  { name: "Player 1", score: 0 },
  { name: "Player 2", score: 0 }
];

let isMultiplayer = false;
let activePlayerIndex = 0;

// ------------------ ELEMENTS ------------------
const startScreen = document.getElementById("start-screen");
const quizApp = document.getElementById("quiz-app");
const endScreen = document.getElementById("end-screen");

// start controls
const modeSingleBtn = document.getElementById("mode-single");
const modeMultiBtn = document.getElementById("mode-multi");
const categorySelect = document.getElementById("category-select");
const difficultySelect = document.getElementById("difficulty-select");
const questionCountInput = document.getElementById("question-count-input");
const p1NameInput = document.getElementById("p1-name-input");
const p2NameInput = document.getElementById("p2-name-input");
const p1Field = document.getElementById("p1-field");
const p2Field = document.getElementById("p2-field");
const startBtn = document.getElementById("start-btn");

// quiz header
const chipCategoryEl = document.getElementById("chip-category");
const questionCountEl = document.getElementById("question-count");
const progressFillEl = document.getElementById("progress-fill");
const questionTextEl = document.getElementById("question-text");
const answersContainer = document.getElementById("answers");
const nextBtn = document.getElementById("next-btn");
const skipBtn = document.getElementById("skip-btn");
const turnIndicatorEl = document.getElementById("turn-indicator");

// players display
const p1Pill = document.getElementById("p1-pill");
const p2Pill = document.getElementById("p2-pill");
const p1NameEl = document.getElementById("p1-name");
const p2NameEl = document.getElementById("p2-name");
const p1ScoreEl = document.getElementById("p1-score");
const p2ScoreEl = document.getElementById("p2-score");

// end screen
const endScoreText = document.getElementById("end-score-text");
const statTotal = document.getElementById("stat-total");
const statP1 = document.getElementById("stat-p1");
const statP2 = document.getElementById("stat-p2");
const statP1Label = document.getElementById("stat-p1-label");
const statP2Label = document.getElementById("stat-p2-label");
const statP1Score = document.getElementById("stat-p1-score");
const statP2Score = document.getElementById("stat-p2-score");
const statAccuracy = document.getElementById("stat-accuracy");
const statPercent = document.getElementById("stat-percent");
const viewLeaderboardBtn = document.getElementById("view-leaderboard-btn");
const themeLeaderboardBtn = document.getElementById("theme-leaderboard-btn");
const leaderboardOverlay = document.getElementById("leaderboard-overlay");
const leaderboardListEl = document.getElementById("leaderboard-list");
const closeLeaderboardBtn = document.getElementById("close-leaderboard-btn");
const clearLeaderboardBtn = document.getElementById("clear-leaderboard-btn");

const restartBtn = document.getElementById("restart-btn");
const backHomeBtn = document.getElementById("back-home-btn");

// ------------------ MODE TOGGLE ------------------
modeSingleBtn.addEventListener("click", () => setMode("single"));
modeMultiBtn.addEventListener("click", () => setMode("multi"));

function setMode(mode) {
  if (mode === "single") {
    isMultiplayer = false;
    modeSingleBtn.classList.add("active");
    modeMultiBtn.classList.remove("active");

    // hide name inputs in single player
    p1Field.classList.remove("hidden");
    p2Field.classList.add("hidden");
  } else {
    isMultiplayer = true;
    modeMultiBtn.classList.add("active");
    modeSingleBtn.classList.remove("active");

    // show name inputs in multiplayer
    p1Field.classList.remove("hidden");
    p2Field.classList.remove("hidden");
  }
}

// default mode = single
setMode("single");

// ------------------ START FLOW (ASYNC) ------------------
startBtn.addEventListener("click", async () => {
  const category = categorySelect.value;
  const difficulty = difficultySelect.value;
  let requestedCount = parseInt(questionCountInput.value, 10);

  if (isNaN(requestedCount) || requestedCount < 1) requestedCount = 1;
  if (requestedCount > 100) requestedCount = 100;

  // names
  const p1NameRaw = p1NameInput.value.trim();
  const p2NameRaw = p2NameInput.value.trim();

  if (isMultiplayer) {
    players[0].name = p1NameRaw || "Player 1";
    players[1].name = p2NameRaw || "Player 2";
  } else {
    players[0].name = p1NameRaw || "You";
    players[1].name = "Player 2";
  }

  // UI feedback on button
  startBtn.disabled = true;
  const originalBtnText = startBtn.textContent;
  startBtn.textContent = "Loading questions...";

  try {
    // Try online questions first (up to 100)
    quizQuestions = await fetchQuestionsFromAPI(category, difficulty, requestedCount);

    if (!quizQuestions || quizQuestions.length === 0) {
      // fallback to local
      quizQuestions = buildQuestionsFromFallback(category, difficulty, requestedCount);
    }
  } catch (err) {
    // total fallback
    quizQuestions = buildQuestionsFromFallback(category, difficulty, requestedCount);
  }

  totalQuestions = quizQuestions.length;

  setupPlayersDisplay();
  updateChipCategory(category, difficulty);

  startScreen.classList.add("hidden");
  endScreen.classList.add("hidden");
  quizApp.classList.remove("hidden");
  startQuiz();

  startBtn.disabled = false;
  startBtn.textContent = originalBtnText;
});

// ------------------ ONLINE QUESTIONS (Open Trivia DB) ------------------
async function fetchQuestionsFromAPI(category, difficulty, amount) {
  const catId = CATEGORY_API_MAP[category] || null;
  let remaining = amount;
  let allResults = [];

  while (remaining > 0) {
    const batchSize = Math.min(remaining, 50); // Open Trivia DB works well up to ~50 per request

    const params = new URLSearchParams();
    params.set("amount", batchSize.toString());
    params.set("type", "multiple");
    if (catId) params.set("category", catId.toString());
    if (difficulty !== "any") params.set("difficulty", difficulty);

    const url = `https://opentdb.com/api.php?${params.toString()}`;
    const res = await fetch(url);
    const data = await res.json();

    if (!data.results || data.results.length === 0) break;

    const mapped = data.results.map(mapAPIQuestionToLocal);
    allResults = allResults.concat(mapped);

    remaining -= data.results.length;

    // If API gives fewer than requested, exit to avoid endless loop
    if (data.results.length < batchSize) break;
  }

  // limit to requested amount
  return allResults.slice(0, amount);
}

function mapAPIQuestionToLocal(apiQ) {
  const decode = decodeHTML;
  const question = decode(apiQ.question);

  const correct = decode(apiQ.correct_answer);
  const incorrect = apiQ.incorrect_answers.map(decode);
  const allOptions = incorrect.concat(correct);
  const shuffled = shuffleArray(allOptions);
  const answerIndex = shuffled.indexOf(correct);

  // Map Open Trivia difficulty to our internal
  const diff = (apiQ.difficulty || "medium").toLowerCase();

  // Map category name roughly back to our 3 buckets
  let cat = "general";
  if ((apiQ.category || "").toLowerCase().includes("science")) cat = "science";
  if ((apiQ.category || "").toLowerCase().includes("geograph")) cat = "world";

  return {
    question,
    options: shuffled,
    answerIndex,
    category: cat,
    difficulty: diff
  };
}

// Decode HTML entities from API results
function decodeHTML(str) {
  const txt = document.createElement("textarea");
  txt.innerHTML = str;
  return txt.value;
}

// If online fails, pick from our local bank
function buildQuestionsFromFallback(category, difficulty, amount) {
  let filtered = QUESTION_BANK.filter(q => {
    const categoryMatch = category === "any" || q.category === category;
    const diffMatch = difficulty === "any" || q.difficulty === difficulty;
    return categoryMatch && diffMatch;
  });

  if (filtered.length === 0) {
    filtered = QUESTION_BANK.slice();
  }

  filtered = shuffleArray(filtered);
  return filtered.slice(0, amount);
}

// ------------------ QUIZ CORE ------------------
function setupPlayersDisplay() {
  players[0].score = 0;
  players[1].score = 0;
  activePlayerIndex = 0;

  p1NameEl.textContent = players[0].name;
  if (isMultiplayer) {
    p2NameEl.textContent = players[1].name;
    p2Pill.classList.remove("hidden");
  } else {
    p2Pill.classList.add("hidden");
  }

  updateScoresUI();
  updateActivePlayerUI();
}

function updateChipCategory(category, difficulty) {
  let catLabel = "All Categories";
  if (category === "general") catLabel = "General Knowledge";
  else if (category === "science") catLabel = "Science";
  else if (category === "world") catLabel = "World & Geography";

  let diffLabel = "";
  if (difficulty === "easy") diffLabel = " • Easy";
  else if (difficulty === "medium") diffLabel = " • Medium";
  else if (difficulty === "hard") diffLabel = " • Hard";

  chipCategoryEl.textContent = catLabel + diffLabel;
}

function startQuiz() {
  currentIndex = 0;
  locked = false;
  progressFillEl.style.width = "0%";
  renderQuestion();
}

function renderQuestion() {
  locked = false;
  nextBtn.disabled = true;

  const q = quizQuestions[currentIndex];
  questionTextEl.textContent = q.question;

  questionCountEl.textContent = `Q ${currentIndex + 1} / ${totalQuestions}`;
  progressFillEl.style.width = `${(currentIndex / totalQuestions) * 100}%`;

  const card = document.getElementById("question-card");
  card.classList.remove("pop");
  void card.offsetWidth;
  card.classList.add("pop");

  answersContainer.innerHTML = "";
  const labels = ["A", "B", "C", "D"];

  q.options.forEach((option, index) => {
    const btn = document.createElement("button");
    btn.className = "answer";
    btn.dataset.index = index;

    btn.innerHTML = `
      <span class="answer-label">${labels[index]}</span>
      <span class="answer-text">${option}</span>
    `;

    btn.addEventListener("mousemove", (e) => {
      const rect = btn.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      btn.style.setProperty("--x", `${x}%`);
      btn.style.setProperty("--y", `${y}%`);
    });

    btn.addEventListener("click", function(e){ playSound("click"); handleAnswerClick(e); });
    answersContainer.appendChild(btn);
  });

  updateTurnIndicator();
}

// ------------------ ANSWER HANDLING ------------------
function handleAnswerClick(e) {
  if (locked) return;
  locked = true;

  const selectedBtn = e.currentTarget;
  const selectedIndex = parseInt(selectedBtn.dataset.index, 10);
  const correctIndex = quizQuestions[currentIndex].answerIndex;

  const buttons = answersContainer.querySelectorAll(".answer");
  buttons.forEach((btn, idx) => {
    btn.classList.add("disabled");
    if (idx === correctIndex) {
      btn.classList.add("correct");
    }
  });

  if (selectedIndex === correctIndex) {
    playSound("correct");
    players[activePlayerIndex].score += 1;
    updateScoresUI();
  } else {
    playSound("wrong");
    selectedBtn.classList.add("wrong");
  }

  nextBtn.disabled = false;
}

function updateScoresUI() {
  p1ScoreEl.textContent = players[0].score;
  p2ScoreEl.textContent = players[1].score;
}

function updateActivePlayerUI() {
  p1Pill.classList.toggle("active", isMultiplayer && activePlayerIndex === 0);
  p2Pill.classList.toggle("active", isMultiplayer && activePlayerIndex === 1);

  if (!isMultiplayer) {
    p1Pill.classList.add("active");
  }

  updateTurnIndicator();
}

function updateTurnIndicator() {
  if (!turnIndicatorEl) return;

  if (isMultiplayer) {
    turnIndicatorEl.textContent = `Turn: ${players[activePlayerIndex].name}`;
  } else {
    turnIndicatorEl.textContent = `${players[0].name}'s Quiz`;
  }
}

// ------------------ NEXT / SKIP ------------------
nextBtn.addEventListener("click", () => {
  goToNext();
});

skipBtn.addEventListener("click", () => {
  if (!locked) {
    const correctIndex = quizQuestions[currentIndex].answerIndex;
    const buttons = answersContainer.querySelectorAll(".answer");
    buttons.forEach((btn, idx) => {
      btn.classList.add("disabled");
      if (idx === correctIndex) btn.classList.add("correct");
    });
  }
  nextBtn.disabled = false;
  goToNext();
});

function goToNext() {
  currentIndex++;

  if (currentIndex < totalQuestions) {
    if (isMultiplayer) {
      activePlayerIndex = activePlayerIndex === 0 ? 1 : 0;
      updateActivePlayerUI();
    }
    renderQuestion();
  } else {
    showEndScreen();
  }
}

// ------------------ END SCREEN ------------------
function showEndScreen() {
  progressFillEl.style.width = "100%";

  quizApp.classList.add("hidden");
  endScreen.classList.remove("hidden");

  const total = totalQuestions;
  const p1 = players[0].score;
  const p2 = players[1].score;

  statTotal.textContent = total;
  statP1Score.textContent = p1;
  statP2Score.textContent = p2;

  if (!isMultiplayer) {
    const percent = Math.round((p1 / total) * 100);
    // save single-player score
    addLeaderboardEntry({
      name: players[0].name,
      score: p1,
      total,
      category: categorySelect ? categorySelect.value : "Mixed",
      difficulty: difficultySelect ? difficultySelect.value : "Normal",
      mode: "Single"
    });
    let message;
    if (percent === 100) {
      message = `🔥 Perfect, ${players[0].name}! You scored ${p1}/${total} (${percent}%). GK legend!`;
    } else if (percent >= 70) {
      message = `👏 Great job, ${players[0].name}! You scored ${p1}/${total} (${percent}%).`;
    } else if (percent >= 40) {
      message = `🙂 Decent, ${players[0].name}! You scored ${p1}/${total} (${percent}%). Keep learning.`;
    } else {
      message = `📚 You scored ${p1}/${total} (${percent}%), ${players[0].name}. Try again & improve!`;
    }

    endScoreText.textContent = message;

    statP1Label.textContent = players[0].name;
    statP2.classList.add("hidden");
    statAccuracy.classList.remove("hidden");
    statPercent.textContent = `${percent}%`;
  } else {
    let message;
    // save multiplayer result
    const winnerName = p1 === p2 ? "Draw" : (p1 > p2 ? players[0].name : players[1].name);
    const topScore = Math.max(p1, p2);
    addLeaderboardEntry({
      name: winnerName,
      score: topScore,
      total,
      category: categorySelect ? categorySelect.value : "Mixed",
      difficulty: difficultySelect ? difficultySelect.value : "Normal",
      mode: "Multiplayer"
    });
    if (p1 > p2) {
      message = `🏆 ${players[0].name} wins! ${p1} vs ${p2}`;
    } else if (p2 > p1) {
      message = `🏆 ${players[1].name} wins! ${p2} vs ${p1}`;
    } else {
      message = `🤝 It's a draw! ${p1} - ${p2}`;
    }

    endScoreText.textContent = message;

    statP1Label.textContent = players[0].name;
    statP2Label.textContent = players[1].name;
    statP2.classList.remove("hidden");
    statAccuracy.classList.add("hidden");
  }
}

// ------------------ LEADERBOARD ------------------
const LEADERBOARD_KEY = "gk_quiz_leaderboard_v1";

function loadLeaderboard() {
  try {
    const raw = localStorage.getItem(LEADERBOARD_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    console.warn("Failed to load leaderboard", e);
    return [];
  }
}

function saveLeaderboard(list) {
  try {
    localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(list));
  } catch (e) {
    console.warn("Failed to save leaderboard", e);
  }
}

function addLeaderboardEntry(entry) {
  const list = loadLeaderboard();
  list.push(entry);
  list.sort((a, b) => b.score - a.score);
  const trimmed = list.slice(0, 20);
  saveLeaderboard(trimmed);
}

function renderLeaderboard() {
  if (!leaderboardListEl) return;
  const list = loadLeaderboard();
  if (!list.length) {
    leaderboardListEl.innerHTML = '<p class="leaderboard-empty">No scores yet. Play a game to create your first record!</p>';
    return;
  }
  leaderboardListEl.innerHTML = list
    .map((e, i) => `
      <div class="leaderboard-row">
        <span class="rank">#${i + 1}</span>
        <span class="lb-name">${e.name}</span>
        <span class="lb-score">${e.score}/${e.total}</span>
        <span class="lb-meta">${e.category} • ${e.difficulty} • ${e.mode}</span>
      </div>
    `)
    .join("");
}

if (viewLeaderboardBtn && leaderboardOverlay) {
  viewLeaderboardBtn.addEventListener("click", () => {
    renderLeaderboard();
    leaderboardOverlay.classList.remove("hidden");
  });
}

if (themeLeaderboardBtn && leaderboardOverlay) {
  themeLeaderboardBtn.addEventListener("click", () => {
    renderLeaderboard();
    leaderboardOverlay.classList.remove("hidden");
    themePanel.classList.add("hidden");
  });
}
if (closeLeaderboardBtn && leaderboardOverlay) {
  closeLeaderboardBtn.addEventListener("click", () => {
    leaderboardOverlay.classList.add("hidden");
  });
}
if (clearLeaderboardBtn) {
  clearLeaderboardBtn.addEventListener("click", () => {
    saveLeaderboard([]);
    renderLeaderboard();
  });
}

// ------------------ END LEADERBOARD ------------------

// ------------------ RESTART / BACK HOME ------------------
restartBtn.addEventListener("click", () => {
  endScreen.classList.add("hidden");
  quizApp.classList.remove("hidden");
  startQuiz();
});

backHomeBtn.addEventListener("click", () => {
  endScreen.classList.add("hidden");
  quizApp.classList.add("hidden");
  startScreen.classList.remove("hidden");
});

// ------------------ UTILS ------------------
function shuffleArray(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function togglePause(show){
    const p=document.getElementById("pause-menu");
    if(!p) return;
    if(show){ p.classList.remove("hidden"); }
    else{ p.classList.add("hidden"); }
}

// --- Theme Switcher ---
const themeToggleBtn = document.getElementById("theme-toggle-btn");
const themePanel = document.getElementById("theme-panel");
const themeOptions = themePanel ? themePanel.querySelectorAll(".theme-option") : [];

function applyTheme(name) {
  const body = document.body;
  body.classList.remove("theme-minimal", "theme-gaming");
  if (name === "minimal") {
    body.classList.add("theme-minimal");
  } else if (name === "gaming") {
    body.classList.add("theme-gaming");
  }
  try {
    localStorage.setItem("gk_theme", name);
  } catch (e) {}
}

(function initTheme() {
  let stored = null;
  try {
    stored = localStorage.getItem("gk_theme");
  } catch(e){}
  if (!stored) stored = "neon";
  applyTheme(stored);
})();

if (themeToggleBtn && themePanel) {
  themeToggleBtn.addEventListener("click", () => {
    themePanel.classList.toggle("hidden");
  });
}

if (themeOptions) {
  themeOptions.forEach((btn) => {
    btn.addEventListener("click", () => {
      const t = btn.dataset.theme || "neon";
      applyTheme(t);
      if (themePanel) themePanel.classList.add("hidden");
    });
  });
}
// --- End Theme Switcher ---

// --- Pause & Session Controls ---
const pauseOverlay = document.getElementById("pause-overlay");
const pauseBtn = document.getElementById("pause-btn");
const homeBtn = document.getElementById("home-btn");
const resumeBtn = document.getElementById("resume-btn");
const newGameBtn = document.getElementById("newgame-btn");
const exitBtn = document.getElementById("exit-btn");

function setPauseVisible(show) {
  if (!pauseOverlay) return;
  if (show) {
    pauseOverlay.classList.remove("hidden");
  } else {
    pauseOverlay.classList.add("hidden");
  }
}

if (pauseBtn) {
  pauseBtn.addEventListener("click", () => setPauseVisible(true));
}
if (resumeBtn) {
  resumeBtn.addEventListener("click", () => setPauseVisible(false));
}
if (homeBtn) {
  homeBtn.addEventListener("click", () => {
    setPauseVisible(false);
    quizApp.classList.add("hidden");
    endScreen.classList.add("hidden");
    startScreen.classList.remove("hidden");
  });
}
if (exitBtn) {
  exitBtn.addEventListener("click", () => {
    setPauseVisible(false);
    quizApp.classList.add("hidden");
    endScreen.classList.add("hidden");
    startScreen.classList.remove("hidden");
  });
}
if (newGameBtn) {
  newGameBtn.addEventListener("click", () => {
    setPauseVisible(false);
    quizApp.classList.add("hidden");
    endScreen.classList.add("hidden");
    startScreen.classList.remove("hidden");
  });
}
// --- End Pause & Session Controls ---
