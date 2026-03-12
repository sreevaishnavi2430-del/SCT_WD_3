// ═══════════════════════════════════════════════════
//  quiz.js — SkillCraft Quiz Game
// ═══════════════════════════════════════════════════

// ── QUESTION BANK ──────────────────────────────────
// Types: 'single' | 'multi' | 'fill'
const QUESTIONS = [
  {
    type: 'single',
    text: 'Which HTML tag is used to link an external CSS stylesheet?',
    options: ['<style>', '<link>', '<script>', '<css>'],
    answer: 1,
    explain: '<link rel="stylesheet" href="..."> connects an external CSS file.'
  },
  {
    type: 'single',
    text: 'Which CSS property controls the space between the content and its border?',
    options: ['margin', 'spacing', 'padding', 'border-gap'],
    answer: 2,
    explain: 'padding is the space inside the element, between content and border.'
  },
  {
    type: 'single',
    text: 'What does the "==" operator do in JavaScript?',
    options: [
      'Checks strict equality (type + value)',
      'Assigns a value to a variable',
      'Checks loose equality (value only)',
      'Checks if a variable exists'
    ],
    answer: 2,
    explain: '== compares values with type coercion. === checks both type and value.'
  },
  {
    type: 'multi',
    text: 'Which of the following are JavaScript array methods? (Select ALL that apply)',
    options: ['push()', 'splice()', 'remove()', 'filter()', 'delete()'],
    answer: [0, 1, 3],
    explain: 'push(), splice(), and filter() are valid Array methods. remove() and delete() are not standard array methods.'
  },
  {
    type: 'fill',
    text: 'In CSS, the property used to make a flex container is display: ______.',
    answer: 'flex',
    explain: 'display: flex activates flexbox layout on the container element.'
  },
  {
    type: 'single',
    text: 'Which of the following is NOT a primitive data type in JavaScript?',
    options: ['string', 'boolean', 'object', 'undefined'],
    answer: 2,
    explain: 'object is a reference type, not a primitive. Primitives include string, number, boolean, null, undefined, symbol, bigint.'
  },
  {
    type: 'multi',
    text: 'Which are valid ways to declare a variable in JavaScript? (Select ALL that apply)',
    options: ['var', 'let', 'const', 'def', 'int'],
    answer: [0, 1, 2],
    explain: 'JavaScript uses var, let, and const. def is Python syntax and int is used in typed languages like C/Java.'
  },
  {
    type: 'single',
    text: 'What does DOM stand for?',
    options: [
      'Document Object Model',
      'Data Object Management',
      'Dynamic Object Modifier',
      'Document Oriented Markup'
    ],
    answer: 0,
    explain: 'DOM — Document Object Model — is the tree structure representing an HTML page that JavaScript can manipulate.'
  },
  {
    type: 'fill',
    text: 'The CSS box model property that creates space OUTSIDE an element\'s border is called ______.',
    answer: 'margin',
    explain: 'margin is outside the border; padding is inside. margin: auto is commonly used to center block elements.'
  },
  {
    type: 'single',
    text: 'Which method is used to add an event listener to a DOM element in JavaScript?',
    options: [
      'element.on("click", fn)',
      'element.addEvent("click", fn)',
      'element.addEventListener("click", fn)',
      'element.listen("click", fn)'
    ],
    answer: 2,
    explain: 'addEventListener is the standard DOM method. jQuery uses .on(), but in vanilla JS, addEventListener is correct.'
  },
];

// ── STATE ──────────────────────────────────────────
let state = {
  questions:      [],    // shuffled subset
  current:        0,
  score:          0,
  selectedOptions: [],   // for multi-select
  userAnswers:    [],    // {correct, userAns, question}
  timerID:        null,
  timeLeft:       20,
  answered:       false,
};

const TIMER_MAX = 20;
const TIMER_C   = 163.36; // 2 * π * 26

// ── DOM REFS ───────────────────────────────────────
const screens = {
  start:    document.getElementById('screenStart'),
  question: document.getElementById('screenQuestion'),
  result:   document.getElementById('screenResult'),
  review:   document.getElementById('screenReview'),
};

const els = {
  progressFill:   document.getElementById('progressFill'),
  progressLabel:  document.getElementById('progressLabel'),
  liveScore:      document.getElementById('liveScore'),
  timerArc:       document.getElementById('timerArc'),
  timerNum:       document.getElementById('timerNum'),
  qTypeBadge:     document.getElementById('qTypeBadge'),
  qNum:           document.getElementById('qNum'),
  qText:          document.getElementById('qText'),
  optionsGrid:    document.getElementById('optionsGrid'),
  fillWrap:       document.getElementById('fillWrap'),
  fillInput:      document.getElementById('fillInput'),
  feedback:       document.getElementById('feedback'),
  feedbackIcon:   document.getElementById('feedbackIcon'),
  feedbackText:   document.getElementById('feedbackText'),
  feedbackExplain:document.getElementById('feedbackExplain'),
  btnNext:        document.getElementById('btnNext'),
  resultArc:      document.getElementById('resultArc'),
  resultScoreNum: document.getElementById('resultScoreNum'),
  resultScoreOf:  document.getElementById('resultScoreOf'),
  resultTitle:    document.getElementById('resultTitle'),
  resultSub:      document.getElementById('resultSub'),
  breakdown:      document.getElementById('breakdown'),
  reviewList:     document.getElementById('reviewList'),
};

// ── SCREEN SWITCHER ────────────────────────────────
function showScreen(name) {
  Object.values(screens).forEach(s => s.classList.remove('active'));
  screens[name].classList.add('active');
}

// ── SHUFFLE ────────────────────────────────────────
function shuffle(arr) {
  return [...arr].sort(() => Math.random() - 0.5);
}

// ── START QUIZ ─────────────────────────────────────
function startQuiz() {
  state.questions      = shuffle(QUESTIONS).slice(0, 10);
  state.current        = 0;
  state.score          = 0;
  state.userAnswers    = [];
  state.selectedOptions = [];
  els.liveScore.textContent = '0';
  showScreen('question');
  loadQuestion();
}

// ── LOAD QUESTION ──────────────────────────────────
function loadQuestion() {
  const q = state.questions[state.current];
  state.answered       = false;
  state.selectedOptions = [];

  // Progress
  const pct = ((state.current) / state.questions.length) * 100;
  els.progressFill.style.width   = pct + '%';
  els.progressLabel.textContent  = `${state.current + 1} / ${state.questions.length}`;

  // Question info
  els.qNum.textContent  = `Q${state.current + 1}`;
  els.qText.textContent = q.text;

  // Type badge
  const typeLabels = { single: 'Single Choice', multi: 'Multi Select', fill: 'Fill in Blank' };
  els.qTypeBadge.textContent = typeLabels[q.type];
  els.qTypeBadge.className   = 'q-type-badge' + (q.type === 'multi' ? ' multi' : q.type === 'fill' ? ' fill' : '');

  // Hide feedback & next
  els.feedback.classList.add('hidden');
  els.btnNext.classList.add('hidden');

  // Render by type
  if (q.type === 'fill') {
    els.optionsGrid.classList.add('hidden');
    els.fillWrap.classList.remove('hidden');
    els.fillInput.value = '';
    els.fillInput.className = 'fill-input';
    els.fillInput.disabled  = false;
    els.fillInput.focus();

    // Enter key to submit
    els.fillInput.onkeydown = (e) => {
      if (e.key === 'Enter' && !state.answered) submitFill();
    };
  } else {
    els.fillWrap.classList.add('hidden');
    els.optionsGrid.classList.remove('hidden');
    renderOptions(q);
  }

  // Timer
  startTimer();
}

// ── RENDER OPTIONS ─────────────────────────────────
const KEYS = ['A', 'B', 'C', 'D', 'E'];

function renderOptions(q) {
  els.optionsGrid.innerHTML = '';
  // For single: 2-col grid; for multi: let CSS handle
  els.optionsGrid.style.gridTemplateColumns = q.options.length > 4 ? '1fr' : '';

  q.options.forEach((opt, i) => {
    const btn = document.createElement('button');
    btn.className = 'option-btn';
    btn.dataset.index = i;

    if (q.type === 'multi') {
      btn.innerHTML = `<span class="check-box"></span><span>${opt}</span>`;
    } else {
      btn.innerHTML = `<span class="opt-key">${KEYS[i]}</span><span>${opt}</span>`;
    }

    btn.addEventListener('click', () => handleOptionClick(i, q));
    els.optionsGrid.appendChild(btn);
  });
}

// ── HANDLE OPTION CLICK ────────────────────────────
function handleOptionClick(index, q) {
  if (state.answered) return;

  if (q.type === 'single') {
    // Deselect all, select clicked
    document.querySelectorAll('.option-btn').forEach(b => b.classList.remove('selected'));
    const btn = document.querySelector(`.option-btn[data-index="${index}"]`);
    btn.classList.add('selected');
    submitSingle(index, q);

  } else if (q.type === 'multi') {
    // Toggle selection
    const idx = state.selectedOptions.indexOf(index);
    const btn = document.querySelector(`.option-btn[data-index="${index}"]`);

    if (idx === -1) {
      state.selectedOptions.push(index);
      btn.classList.add('selected');
      const box = btn.querySelector('.check-box');
      box.textContent = '✓';
    } else {
      state.selectedOptions.splice(idx, 1);
      btn.classList.remove('selected');
      btn.querySelector('.check-box').textContent = '';
    }

    // Show submit button if at least one selected
    if (state.selectedOptions.length > 0 && !state.answered) {
      showMultiSubmitHint();
    }
  }
}

function showMultiSubmitHint() {
  // Reuse btnNext as a "Submit" button for multi during selection
  els.btnNext.classList.remove('hidden');
  els.btnNext.textContent = 'Submit Selection →';
  els.btnNext._multiSubmit = true;
}

// ── SUBMIT SINGLE ──────────────────────────────────
function submitSingle(index, q) {
  stopTimer();
  state.answered = true;
  const correct  = index === q.answer;
  if (correct) state.score++;

  // Mark options
  document.querySelectorAll('.option-btn').forEach((btn, i) => {
    btn.classList.add('disabled');
    if (i === q.answer) btn.classList.add('correct');
    if (i === index && !correct) btn.classList.add('wrong');
  });

  showFeedback(correct, q.explain);
  recordAnswer(q, correct, KEYS[index] + '. ' + q.options[index]);
}

// ── SUBMIT MULTI ───────────────────────────────────
function submitMulti(q) {
  if (state.answered) return;
  stopTimer();
  state.answered = true;

  const sortedUser    = [...state.selectedOptions].sort();
  const sortedCorrect = [...q.answer].sort();
  const correct = JSON.stringify(sortedUser) === JSON.stringify(sortedCorrect);
  if (correct) state.score++;

  document.querySelectorAll('.option-btn').forEach((btn, i) => {
    btn.classList.add('disabled');
    if (q.answer.includes(i)) btn.classList.add('correct');
    else if (state.selectedOptions.includes(i)) btn.classList.add('wrong');
  });

  const userStr = state.selectedOptions.sort().map(i => q.options[i]).join(', ') || 'Nothing selected';
  showFeedback(correct, q.explain);
  recordAnswer(q, correct, userStr);
}

// ── SUBMIT FILL ────────────────────────────────────
function submitFill() {
  if (state.answered) return;
  stopTimer();
  state.answered = true;

  const q     = state.questions[state.current];
  const input = els.fillInput.value.trim().toLowerCase();
  const ans   = q.answer.toLowerCase();
  const correct = input === ans;
  if (correct) state.score++;

  els.fillInput.disabled = true;
  els.fillInput.classList.add(correct ? 'correct' : 'wrong');

  showFeedback(correct, q.explain, correct ? null : `Correct answer: "${q.answer}"`);
  recordAnswer(q, correct, els.fillInput.value.trim() || '(blank)');
}

// ── TIMEOUT ────────────────────────────────────────
function handleTimeout() {
  if (state.answered) return;
  state.answered = true;
  const q = state.questions[state.current];

  document.querySelectorAll('.option-btn').forEach((btn, i) => {
    btn.classList.add('disabled');
    const ans = Array.isArray(q.answer) ? q.answer : [q.answer];
    if (ans.includes(i)) btn.classList.add('correct');
  });

  if (q.type === 'fill') {
    els.fillInput.disabled = true;
    els.fillInput.classList.add('wrong');
  }

  // Show timeout feedback
  els.feedback.classList.remove('hidden');
  els.feedback.className = 'feedback timeout-fb';
  els.feedbackIcon.textContent = '⏱';
  els.feedbackText.textContent = "Time's up!";
  const ansStr = Array.isArray(q.answer)
    ? q.answer.map(i => q.options[i]).join(', ')
    : (q.options ? q.options[q.answer] : q.answer);
  els.feedbackExplain.textContent = `Answer: "${ansStr}". ${q.explain}`;

  recordAnswer(q, false, 'No answer (timeout)');
  revealNext();
}

// ── SHOW FEEDBACK ──────────────────────────────────
function showFeedback(correct, explain, override) {
  els.feedback.classList.remove('hidden');
  els.feedback.className = `feedback ${correct ? 'correct-fb' : 'wrong-fb'}`;
  els.feedbackIcon.textContent = correct ? '✓' : '✗';
  els.feedbackText.textContent = correct ? 'Correct!' : 'Incorrect';
  els.feedbackExplain.textContent = override || explain;
  els.liveScore.textContent = state.score;
  revealNext();
}

function revealNext() {
  els.btnNext.classList.remove('hidden');
  els.btnNext.textContent       = state.current < state.questions.length - 1 ? 'Next Question →' : 'See Results →';
  els.btnNext._multiSubmit      = false;
}

// ── RECORD ANSWER ──────────────────────────────────
function recordAnswer(q, correct, userAns) {
  state.userAnswers.push({ q, correct, userAns });
}

// ── TIMER ──────────────────────────────────────────
function startTimer() {
  state.timeLeft = TIMER_MAX;
  updateTimerUI(TIMER_MAX);
  clearInterval(state.timerID);

  state.timerID = setInterval(() => {
    state.timeLeft--;
    updateTimerUI(state.timeLeft);

    if (state.timeLeft <= 0) {
      clearInterval(state.timerID);
      handleTimeout();
    }
  }, 1000);
}

function stopTimer() {
  clearInterval(state.timerID);
}

function updateTimerUI(t) {
  els.timerNum.textContent = t;
  const offset = TIMER_C - (t / TIMER_MAX) * TIMER_C;
  els.timerArc.style.strokeDashoffset = offset;

  els.timerArc.classList.remove('warning', 'danger');
  if (t <= 5)  els.timerArc.classList.add('danger');
  else if (t <= 10) els.timerArc.classList.add('warning');
}

// ── NEXT QUESTION ──────────────────────────────────
function nextQuestion() {
  // If it's a multi-submit click
  if (els.btnNext._multiSubmit) {
    const q = state.questions[state.current];
    submitMulti(q);
    return;
  }

  state.current++;
  if (state.current >= state.questions.length) {
    showResults();
  } else {
    loadQuestion();
  }
}

// ── RESULTS ────────────────────────────────────────
function showResults() {
  stopTimer();
  showScreen('result');

  const total   = state.questions.length;
  const correct = state.score;
  const wrong   = total - correct;
  const pct     = Math.round((correct / total) * 100);

  // Ring animation
  setTimeout(() => {
    const C = 427.26;
    const offset = C - (pct / 100) * C;
    els.resultArc.style.strokeDashoffset = offset;
  }, 100);

  // Inject gradient into result SVG
  const resSvg = els.resultArc.closest('svg');
  if (!resSvg.querySelector('#resultGrad')) {
    const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
    defs.innerHTML = `<linearGradient id="resultGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#00e5ff"/>
      <stop offset="100%" stop-color="#ff3cac"/>
    </linearGradient>`;
    resSvg.prepend(defs);
    els.resultArc.setAttribute('stroke', 'url(#resultGrad)');
  }

  // Score counter
  let displayed = 0;
  const inc = setInterval(() => {
    displayed = Math.min(displayed + 1, correct);
    els.resultScoreNum.textContent = displayed;
    if (displayed >= correct) clearInterval(inc);
  }, 80);

  els.resultScoreOf.textContent = `/ ${total}`;

  // Title
  const titles = [
    [0,  39,  'Keep Practicing!'],
    [40, 59,  'Getting There!'],
    [60, 79,  'Good Job!'],
    [80, 99,  'Great Work!'],
    [100,100, 'Perfect Score!'],
  ];
  const titleEntry = titles.find(([min, max]) => pct >= min && pct <= max);
  els.resultTitle.textContent = titleEntry ? titleEntry[2] : 'Done!';
  els.resultSub.textContent   = `You answered ${correct} out of ${total} correctly (${pct}%).`;

  // Breakdown
  els.breakdown.innerHTML = `
    <div class="breakdown-row">
      <span class="breakdown-label">✓ Correct</span>
      <span class="breakdown-val" style="color:var(--green)">${correct}</span>
    </div>
    <div class="breakdown-row">
      <span class="breakdown-label">✗ Wrong / Missed</span>
      <span class="breakdown-val" style="color:var(--red)">${wrong}</span>
    </div>
    <div class="breakdown-row">
      <span class="breakdown-label">Score</span>
      <span class="breakdown-val" style="color:var(--accent)">${pct}%</span>
    </div>`;
}

// ── REVIEW ─────────────────────────────────────────
function showReview() {
  els.reviewList.innerHTML = state.userAnswers.map((entry, i) => {
    const { q, correct, userAns } = entry;
    const correctAns = Array.isArray(q.answer)
      ? q.answer.map(idx => q.options[idx]).join(', ')
      : (q.options ? q.options[q.answer] : q.answer);

    return `
      <div class="review-item ${correct ? 'correct' : 'wrong'}">
        <p class="review-q">Q${i + 1}. ${q.text}</p>
        <p class="review-your">Your answer: <span>${userAns}</span></p>
        ${!correct ? `<p class="review-correct">Correct answer: <span>${correctAns}</span></p>` : ''}
      </div>`;
  }).join('');

  showScreen('review');
}

// ── EVENT LISTENERS ────────────────────────────────
document.getElementById('btnStart').addEventListener('click', startQuiz);

els.btnNext.addEventListener('click', nextQuestion);

document.getElementById('btnRestart').addEventListener('click', startQuiz);
document.getElementById('btnReview').addEventListener('click', showReview);
document.getElementById('btnBack').addEventListener('click', () => showScreen('result'));

// Fill submit on button click (add a Submit btn in fill mode)
els.fillInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !state.answered) {
    submitFill();
    revealNext();
  }
});

// Add "Submit" button for fill in blank
els.fillInput.addEventListener('input', () => {
  if (!state.answered && els.fillInput.value.trim()) {
    els.btnNext.classList.remove('hidden');
    els.btnNext.textContent = 'Submit Answer →';
    els.btnNext._fillSubmit = true;
  }
});

// Patch btnNext to handle fill submit
const origNext = nextQuestion;
els.btnNext.addEventListener('click', () => {}, true);
els.btnNext.onclick = () => {
  if (els.btnNext._fillSubmit && !state.answered) {
    submitFill();
    els.btnNext._fillSubmit = false;
    revealNext();
    return;
  }
  nextQuestion();
};