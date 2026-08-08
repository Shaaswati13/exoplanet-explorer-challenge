// Exoplanet Explorer - Core Application Controller

let gameState = {
  selectedPlanets: [], // Set of 7 unique exoplanets currently displayed
  scannedPlanets: new Set(), // Set of planet IDs that have been scanned
  
  // Quiz states
  quizQuestions: [], // Compiled list of 10 questions for the current set
  currentQuestionIndex: 0,
  userAnswers: [], // Array of user selected option indices
  quizCompleted: false
};

let snd = null;
function sfx(type) {
  try {
    if (!snd) snd = new (window.AudioContext || window.webkitAudioContext)();
    if (snd.state === "suspended") snd.resume();
    const now = snd.currentTime;
    
    if (type === "tick") {
      const osc = snd.createOscillator();
      const gain = snd.createGain();
      osc.connect(gain);
      gain.connect(snd.destination);
      osc.type = "sine";
      osc.frequency.setValueAtTime(1000, now);
      osc.frequency.exponentialRampToValueAtTime(1400, now + 0.03);
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
      osc.start(now);
      osc.stop(now + 0.05);
    } 
    else if (type === "success") {
      const osc = snd.createOscillator();
      const gain = snd.createGain();
      osc.connect(gain);
      gain.connect(snd.destination);
      osc.type = "sine";
      osc.frequency.setValueAtTime(523.25, now);
      osc.frequency.setValueAtTime(783.99, now + 0.1);
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.2, now + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
      osc.start(now);
      osc.stop(now + 0.45);
    } 
    else if (type === "fail") {
      const osc = snd.createOscillator();
      const gain = snd.createGain();
      osc.connect(gain);
      gain.connect(snd.destination);
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(150, now);
      osc.frequency.linearRampToValueAtTime(75, now + 0.25);
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.15, now + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      osc.start(now);
      osc.stop(now + 0.35);
    } 
    else if (type === "win") {
      const notes = [261.63, 329.63, 392.00, 523.25];
      notes.forEach((freq, idx) => {
        const osc = snd.createOscillator();
        const gain = snd.createGain();
        osc.connect(gain);
        gain.connect(snd.destination);
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, now + idx * 0.12);
        gain.gain.setValueAtTime(0, now + idx * 0.12);
        gain.gain.linearRampToValueAtTime(0.12, now + idx * 0.12 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.12 + 0.6);
        osc.start(now + idx * 0.12);
        osc.stop(now + idx * 0.12 + 0.65);
      });
    }
  } catch (e) {
    console.warn(e);
  }
}

// Start application
function initializeMission() {
  shuffleAndSelectPlanets();
  renderLandingPage();
}

// Select exactly 7 random, non-repeating planets from the pool of 12
function shuffleAndSelectPlanets() {
  const pool = [...EXOPLANETS_DATABASE];
  const selected = [];
  while (selected.length < 7 && pool.length > 0) {
    const idx = Math.floor(Math.random() * pool.length);
    selected.push(pool.splice(idx, 1)[0]);
  }
  gameState.selectedPlanets = selected;
  gameState.scannedPlanets.clear();
}

function switchScreen(screenId) {
  // Hide all screens
  document.querySelectorAll(".screen").forEach(screen => {
    screen.classList.remove("active");
  });
  
  // Show target screen
  const targetScreen = document.getElementById(screenId);
  if (targetScreen) {
    targetScreen.classList.add("active");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // Hook functions for specific screens
  if (screenId === "learning-screen") {
    renderExoplanetGrid();
  } else if (screenId === "quiz-screen") {
    renderQuizQuestion();
  } else if (screenId === "results-screen") {
    renderQuizResults();
  }
}

// 1. Landing Screen Event Bindings
function renderLandingPage() {
  const beginBtn = document.getElementById("begin-exploration-btn");
  if (beginBtn) {
    beginBtn.addEventListener("click", () => {
      switchScreen("learning-screen");
    });
  }
}

// 2. Render the 7 exoplanets cards in a grid
function renderExoplanetGrid() {
  const grid = document.getElementById("exoplanets-grid");
  if (!grid) return;
  grid.innerHTML = "";

  gameState.selectedPlanets.forEach((planet) => {
    const card = document.createElement("div");
    card.className = "exoplanet-card";
    
    // Check if planet lies inside HZ
    const hzClass = planet.habitableZone.toLowerCase() === "yes" ? "yes" :
                    (planet.habitableZone.toLowerCase() === "no" ? "no" : "borderline");
    
    card.innerHTML = `
      <div class="card-header">
        <div class="planet-sphere-3d ${planet.visualType}-texture"></div>
        <h3 class="card-title">${planet.name}</h3>
        <p class="card-tagline">${planet.tagline}</p>
        <span class="planet-type-badge">${planet.planetType}</span>
      </div>

      <div class="card-telemetry-grid">
        <div class="card-stat-box">
          <span class="card-stat-label">Host Star</span>
          <span class="card-stat-value">${planet.starType.split("(")[0].trim()}</span>
        </div>
        <div class="card-stat-box">
          <span class="card-stat-label">Distance</span>
          <span class="card-stat-value">${planet.distance}</span>
        </div>
        <div class="card-stat-box">
          <span class="card-stat-label">Discovery</span>
          <span class="card-stat-value">${planet.discoveryYear} (${planet.discoveryMethod})</span>
        </div>
        <div class="card-stat-box">
          <span class="card-stat-label">Radius</span>
          <span class="card-stat-value">${planet.radius}</span>
        </div>
        <div class="card-stat-box">
          <span class="card-stat-label">Mass</span>
          <span class="card-stat-value">${planet.mass}</span>
        </div>
        <div class="card-stat-box">
          <span class="card-stat-label">Orbital Period</span>
          <span class="card-stat-value">${planet.orbitalPeriod}</span>
        </div>
        <div class="card-stat-box">
          <span class="card-stat-label">Estimated Temp</span>
          <span class="card-stat-value">${planet.temperature.split("(")[0].trim()}</span>
        </div>
        <div class="card-stat-box">
          <span class="card-stat-label">Habitable Zone</span>
          <span class="card-stat-value">
            <span class="hz-badge ${hzClass}">${planet.habitableZone}</span>
          </span>
        </div>
      </div>

      <p class="card-desc">${planet.shortDesc}</p>
      
      <div class="card-fact-box">
        <strong>Interesting Fact:</strong> ${planet.interestingFact}
      </div>

      <div class="card-actions">
        <button class="btn-analyzer-trigger" data-planet-id="${planet.id}">
          Habitability Analyzer 🔬
        </button>
      </div>
    `;

    grid.appendChild(card);
  });

  // Bind click events to Habitability Analyzers
  grid.querySelectorAll(".btn-analyzer-trigger").forEach(btn => {
    btn.addEventListener("click", (e) => {
      const planetId = e.target.getAttribute("data-planet-id");
      openHabitabilityAnalyzer(planetId);
    });
  });
}

// 3. ESI Telemetry & Habitability Analyzer Modal
function openHabitabilityAnalyzer(planetId) {
  const planet = gameState.selectedPlanets.find(p => p.id === planetId);
  if (!planet) return;

  const modal = document.getElementById("habitability-modal");
  const scanningHud = document.getElementById("analyzer-scanning-hud");
  const resultsHud = document.getElementById("analyzer-results-hud");
  const logNode = document.getElementById("scanning-console-log");
  
  if (!modal || !scanningHud || !resultsHud || !logNode) return;

  // Show modal and start scanning HUD
  modal.classList.add("active");
  scanningHud.style.display = "flex";
  resultsHud.style.display = "none";
  
  logNode.innerHTML = "<p>&gt; Establishing telemetry downlink...</p>";

  // Sequence scanning telemetry log lines
  const steps = [
    { time: 400, log: "<p>&gt; Scanning atmospheric spectroscopic markers...</p>" },
    { time: 800, log: "<p>&gt; Calculating ESI planetary density coefficients...</p>" },
    { time: 1200, log: "<p>&gt; Evaluating orbital boundary solar flux...</p>" },
    { time: 1600, log: "<p>&gt; Assessment compilation successful.</p>" }
  ];

  steps.forEach(step => {
    setTimeout(() => {
      logNode.innerHTML += step.log;
    }, step.time);
  });

  // Display results after scan animation completes (1.8s)
  setTimeout(() => {
    scanningHud.style.display = "none";
    resultsHud.style.display = "flex";

    // ESI Math calculation
    // ESI = Math.pow( termR^wr * termD^wd * termV^wv * termT^wt, 1/totalW )
    // Standard variables compared to Earth (r0=1.0, d0=1.0, escape0=1.0, t0=288K)
    const radius = planet.radiusVal || 1.0;
    const density = planet.densityVal || 1.0;
    const escape = planet.escapeVelocityVal || 1.0;
    const temp = planet.surfaceTempKelvin || 288;

    const r0 = 1.0, d0 = 1.0, v0 = 1.0, t0 = 288;
    const wr = 0.57, wd = 1.07, wv = 0.70, wt = 5.58;
    const totalW = wr + wd + wv + wt;

    const termR = 1 - Math.abs((radius - r0) / (radius + r0));
    const termD = 1 - Math.abs((density - d0) / (density + d0));
    const termV = 1 - Math.abs((escape - v0) / (escape + v0));
    const termT = 1 - Math.abs((temp - t0) / (temp + t0));

    // Handle potential negative boundary cases
    const scoreR = Math.max(0, termR);
    const scoreD = Math.max(0, termD);
    const scoreV = Math.max(0, termV);
    const scoreT = Math.max(0, termT);

    const esi = Math.pow(
      Math.pow(scoreR, wr) *
      Math.pow(scoreD, wd) *
      Math.pow(scoreV, wv) *
      Math.pow(scoreT, wt),
      1 / totalW
    );

    // Populate data
    document.getElementById("analyzer-planet-name").innerText = planet.name;
    document.getElementById("analyzer-esi-val").innerText = esi.toFixed(2);

    // Map ESI to classifications and colors
    let classification = "Low Habitability Potential";
    let classificationColor = "var(--color-error)"; // Red
    
    if (esi >= 0.85) {
      classification = "Potentially Habitable";
      classificationColor = "var(--color-success)"; // Green
    } else if (esi >= 0.70) {
      classification = "Candidate World";
      classificationColor = "#99ff33"; // Light Green
    } else if (esi >= 0.40) {
      classification = "Requires Further Investigation";
      classificationColor = "#ffcc00"; // Yellow
    }

    // Set animated meter bar
    const meterBar = document.getElementById("analyzer-meter-fill");
    meterBar.style.width = "0%";
    meterBar.style.backgroundColor = classificationColor;
    meterBar.style.color = classificationColor; // for box-shadow currentColor fallback
    
    // Trigger progress fill animation
    setTimeout(() => {
      meterBar.style.width = `${Math.round(esi * 100)}%`;
    }, 50);

    const classText = document.getElementById("analyzer-classification-text");
    classText.innerText = classification;
    classText.style.color = classificationColor;

    // Scientific Explanation dynamic generation
    let explanationText = "";
    if (classification === "Potentially Habitable") {
      explanationText = `${planet.name} has a high Earth Similarity Index of ${esi.toFixed(2)}. It features a solid rocky surface (Radius: ${planet.radius}) and lies inside the Habitable Zone of its host star. Surface temperatures (${planet.temperature.split("(")[0]}) are moderate, allowing liquid water to theoretically exist on its surface under appropriate atmospheric pressure.`;
    } else if (classification === "Candidate World") {
      explanationText = `${planet.name} shows moderate similarity to Earth (ESI: ${esi.toFixed(2)}). While it possesses water markers or orbits in the Habitable Zone, its higher mass (${planet.mass}) or larger size suggests a thick volatile envelope, classifying it as a transition world or ocean hybrid.`;
    } else if (classification === "Requires Further Investigation") {
      explanationText = `${planet.name} orbits near the margins of the habitable boundary (ESI: ${esi.toFixed(2)}). Severe temperatures, extreme gravitational forces, or heavy tidal locking risk atmospheric depletion or runaway greenhouse effects. Further spectroscopic analysis is required.`;
    } else {
      explanationText = `${planet.name} features an ESI score of ${esi.toFixed(2)}, indicating extreme non-habitable conditions. Bathed in either scorching stellar winds (Temp: ${planet.temperature.split("(")[0]}) or freezing vacuum, it lacks stable conditions or a solid surface substrate necessary to sustain Earth-like water solvents.`;
    }
    document.getElementById("analyzer-explanation-text").innerText = explanationText;

    // Mark as scanned
    gameState.scannedPlanets.add(planet.id);
  }, 1800);
}

function closeHabitabilityAnalyzer() {
  const modal = document.getElementById("habitability-modal");
  if (modal) {
    modal.classList.remove("active");
  }
}

// 4. Dynamic Quiz Engine
// Compiles 10 questions derived entirely from the descriptions and values of the active 7 planets.
function compileQuizQuestions() {
  const activePlanets = gameState.selectedPlanets;
  const questions = [];
  
  // Helper to shuffle array in place
  function shuffleArray(arr) {
    return arr.sort(() => 0.5 - Math.random());
  }

  // Shuffled copy of planets for target selections
  let targetPlanets = shuffleArray([...activePlanets]);

  // Template 1: Orbital Period - Longest
  const planetLongestPeriod = [...activePlanets].reduce((prev, current) => 
    (prev.orbitalPeriodDays > current.orbitalPeriodDays) ? prev : current
  );
  const longestOptions = shuffleArray([
    planetLongestPeriod.name,
    ...shuffleArray(activePlanets.filter(p => p.id !== planetLongestPeriod.id).map(p => p.name)).slice(0, 3)
  ]);
  questions.push({
    question: "Which of the following planets has the longest orbital period?",
    options: longestOptions,
    answer: longestOptions.indexOf(planetLongestPeriod.name),
    explanation: `${planetLongestPeriod.name} has an orbital period of ${planetLongestPeriod.orbitalPeriod}, which is the longest among the seven planets displayed.`
  });

  // Template 2: Orbital Period - Shortest
  const planetShortestPeriod = [...activePlanets].reduce((prev, current) => 
    (prev.orbitalPeriodDays < current.orbitalPeriodDays) ? prev : current
  );
  const shortestOptions = shuffleArray([
    planetShortestPeriod.name,
    ...shuffleArray(activePlanets.filter(p => p.id !== planetShortestPeriod.id).map(p => p.name)).slice(0, 3)
  ]);
  questions.push({
    question: "Which of the following planets has the shortest orbital period?",
    options: shortestOptions,
    answer: shortestOptions.indexOf(planetShortestPeriod.name),
    explanation: `${planetShortestPeriod.name} completes its orbit in just ${planetShortestPeriod.orbitalPeriod}, which is the shortest among the seven planets displayed.`
  });

  // Template 3: Temperature - Highest
  const planetHotest = [...activePlanets].reduce((prev, current) => 
    (prev.surfaceTempKelvin > current.surfaceTempKelvin) ? prev : current
  );
  const hotestOptions = shuffleArray([
    planetHotest.name,
    ...shuffleArray(activePlanets.filter(p => p.id !== planetHotest.id).map(p => p.name)).slice(0, 3)
  ]);
  questions.push({
    question: "Which exoplanet is the hottest, with the highest average surface temperature?",
    options: hotestOptions,
    answer: hotestOptions.indexOf(planetHotest.name),
    explanation: `${planetHotest.name} reaches scorching temperatures of ${planetHotest.temperature}, making it the hottest planet in this set.`
  });

  // Template 4: Temperature - Lowest
  const planetColdest = [...activePlanets].reduce((prev, current) => 
    (prev.surfaceTempKelvin < current.surfaceTempKelvin) ? prev : current
  );
  const coldestOptions = shuffleArray([
    planetColdest.name,
    ...shuffleArray(activePlanets.filter(p => p.id !== planetColdest.id).map(p => p.name)).slice(0, 3)
  ]);
  questions.push({
    question: "Which exoplanet is the coldest, with the lowest average surface temperature?",
    options: coldestOptions,
    answer: coldestOptions.indexOf(planetColdest.name),
    explanation: `${planetColdest.name} has a freezing average temperature of ${planetColdest.temperature}, which is the coldest in this set.`
  });

  // Helper to pull clean candidates for fact-based questions
  let usedTemplateCount = 4;
  let planetIndex = 0;

  while (questions.length < 10 && planetIndex < targetPlanets.length) {
    const candidate = targetPlanets[planetIndex];
    planetIndex++;

    // Template 5: Discovery Year (Transit/Radial etc)
    const sameYearPlanets = activePlanets.filter(p => p.discoveryYear === candidate.discoveryYear);
    if (sameYearPlanets.length === 1) { // Unique discovery year in active set
      const options = shuffleArray([
        candidate.name,
        ...shuffleArray(activePlanets.filter(p => p.discoveryYear !== candidate.discoveryYear).map(p => p.name)).slice(0, 3)
      ]);
      questions.push({
        question: `Which exoplanet was discovered in the year ${candidate.discoveryYear}?`,
        options: options,
        answer: options.indexOf(candidate.name),
        explanation: `${candidate.name} was discovered in the year ${candidate.discoveryYear} using the ${candidate.discoveryMethod} method.`
      });
      continue;
    }

    // Template 6: Host Star Type
    const sameStarPlanets = activePlanets.filter(p => p.starType === candidate.starType);
    if (sameStarPlanets.length === 1) {
      const options = shuffleArray([
        candidate.name,
        ...shuffleArray(activePlanets.filter(p => p.starType !== candidate.starType).map(p => p.name)).slice(0, 3)
      ]);
      questions.push({
        question: `Which exoplanet orbits a ${candidate.starType}?`,
        options: options,
        answer: options.indexOf(candidate.name),
        explanation: `${candidate.name} orbits a ${candidate.starType}.`
      });
      continue;
    }

    // Template 7: Discovery Method
    const sameMethodPlanets = activePlanets.filter(p => p.discoveryMethod === candidate.discoveryMethod);
    if (sameMethodPlanets.length === 1) {
      const options = shuffleArray([
        candidate.name,
        ...shuffleArray(activePlanets.filter(p => p.discoveryMethod !== candidate.discoveryMethod).map(p => p.name)).slice(0, 3)
      ]);
      questions.push({
        question: `Which exoplanet was discovered using the ${candidate.discoveryMethod} method?`,
        options: options,
        answer: options.indexOf(candidate.name),
        explanation: `${candidate.name} was discovered using the ${candidate.discoveryMethod} method.`
      });
      continue;
    }

    // Template 8: Planet Type
    const sameTypePlanets = activePlanets.filter(p => p.planetType === candidate.planetType);
    if (sameTypePlanets.length === 1) {
      const options = shuffleArray([
        candidate.name,
        ...shuffleArray(activePlanets.filter(p => p.planetType !== candidate.planetType).map(p => p.name)).slice(0, 3)
      ]);
      questions.push({
        question: `Which exoplanet is classified as a ${candidate.planetType}?`,
        options: options,
        answer: options.indexOf(candidate.name),
        explanation: `${candidate.name} is classified as a ${candidate.planetType}.`
      });
      continue;
    }

    // Template 9: Interesting Fact matching
    const factKeywords = {
      kepler452b: "often called 'Earth's Older Cousin' and has a 385-day orbit",
      proximab: "the closest known exoplanet, which is tidally locked to its red dwarf star",
      trappist1e: "believed to feature a massive metallic core capable of generating a protective magnetic shield",
      k218b: "orbits a red dwarf and was found by Webb to contain carbon dioxide and methane in its atmosphere",
      kepler22b: "the first planet confirmed in the habitable zone of a Sun-like star with a moderate greenhouse average of 22°C",
      hd189733b: "rains molten glass sideways in winds reaching supersonic speeds of 5,400 mph",
      cancri55e: "is covered in lava oceans and believed to have up to a third of its mass as pure diamond",
      wasp12b: "is stretched into an egg shape by extreme tidal forces and is pitch black",
      gj504b: "glows with a distinct cherry-blossom pink or magenta hue due to residual heat",
      toi700d: "the first Earth-sized planet discovered by TESS, orbiting a quiet red dwarf star with no solar flares",
      gliese581g: "possesses an eternal twilight zone band between its scorched and frozen hemispheres",
      draugr: "orbits a dead spinning pulsar star and has a low mass roughly twice that of Earth's Moon"
    };

    if (factKeywords[candidate.id]) {
      const options = shuffleArray([
        candidate.name,
        ...shuffleArray(activePlanets.filter(p => p.id !== candidate.id).map(p => p.name)).slice(0, 3)
      ]);
      questions.push({
        question: `Which exoplanet ${factKeywords[candidate.id]}?`,
        options: options,
        answer: options.indexOf(candidate.name),
        explanation: `${candidate.name}: ${candidate.interestingFact}`
      });
    }
  }

  // Backup fallback templates if we still have fewer than 10 questions (should be rare)
  let fallbackIndex = 0;
  while (questions.length < 10) {
    const candidate = activePlanets[fallbackIndex % activePlanets.length];
    fallbackIndex++;
    
    // Create simple radius/mass questions
    const options = shuffleArray([
      candidate.name,
      ...shuffleArray(activePlanets.filter(p => p.id !== candidate.id).map(p => p.name)).slice(0, 3)
    ]);
    
    const duplicateCheck = questions.some(q => q.question.includes(`has a radius of ${candidate.radius}`));
    if (!duplicateCheck) {
      questions.push({
        question: `Which exoplanet has a radius of ${candidate.radius} and a mass of ${candidate.mass}?`,
        options: options,
        answer: options.indexOf(candidate.name),
        explanation: `${candidate.name} has a radius of ${candidate.radius} and a mass of ${candidate.mass}.`
      });
    }
  }

  gameState.quizQuestions = questions;
  gameState.userAnswers = new Array(10).fill(null);
  gameState.currentQuestionIndex = 0;
  gameState.quizCompleted = false;
}

function startQuiz() {
  compileQuizQuestions();
  switchScreen("quiz-screen");
}

function renderQuizQuestion() {
  const idx = gameState.currentQuestionIndex;
  const question = gameState.quizQuestions[idx];
  if (!question) return;

  // Update HUD
  document.getElementById("quiz-node-num").innerText = `Q. 0${idx + 1} / 10`;
  const percent = Math.round((idx / 10) * 100);
  document.getElementById("quiz-progress-bar").style.width = `${percent}%`;

  // Render question text
  document.getElementById("quiz-question-text").innerText = question.question;

  // Render options list
  const container = document.getElementById("quiz-options-container");
  container.innerHTML = "";

  const answeredIdx = gameState.userAnswers[idx];
  const nextBtn = document.getElementById("quiz-next-btn");

  question.options.forEach((opt, oIdx) => {
    const btn = document.createElement("button");
    btn.className = "option-btn";
    
    // Convert index to letter
    const letter = String.fromCharCode(65 + oIdx); // A, B, C, D
    btn.innerHTML = `<span class="option-letter">${letter}</span> <span class="option-text-span">${opt}</span>`;
    
    // If this question has already been answered, style the options immediately
    if (answeredIdx !== null) {
      btn.classList.add("disabled");
      if (oIdx === answeredIdx) {
        if (oIdx === question.answer) {
          btn.classList.add("correct");
        } else {
          btn.classList.add("wrong");
        }
      } else if (oIdx === question.answer) {
        btn.classList.add("correct"); // Highlight the correct answer even if the user got it wrong
      }
    }

    btn.addEventListener("click", () => {
      // Prevent double clicking/changing answer
      if (gameState.userAnswers[idx] !== null) return;
      
      gameState.userAnswers[idx] = oIdx;
      
      // Disable all options immediately to prevent double submissions
      container.querySelectorAll(".option-btn").forEach(b => {
        b.classList.add("disabled");
      });
      
      const isCorrect = oIdx === question.answer;
      
      if (isCorrect) {
        btn.classList.remove("disabled");
        btn.classList.add("correct");
        sfx("success");
      } else {
        btn.classList.remove("disabled");
        btn.classList.add("wrong");
        sfx("fail");
        
        // Highlight the correct answer in green
        const correctBtn = container.children[question.answer];
        if (correctBtn) {
          correctBtn.classList.remove("disabled");
          correctBtn.classList.add("correct");
        }
      }
      
      // Enable the Next button now that the question has been answered
      nextBtn.disabled = false;
      
      // Auto-advance to the next question after 1.8 seconds (giving the user time to see the correction)
      setTimeout(() => {
        handleQuizNext();
      }, 1800);
    });

    container.appendChild(btn);
  });

  // Disable Prev on first question
  document.getElementById("quiz-prev-btn").disabled = (idx === 0);
  
  // Set Next/Finish button state and label
  nextBtn.disabled = (answeredIdx === null);
  if (idx === 9) {
    nextBtn.innerText = "Finish 🏁";
  } else {
    nextBtn.innerText = "Next →";
  }
}

function handleQuizNext() {
  const idx = gameState.currentQuestionIndex;
  if (idx === 9) {
    // End quiz and go to results
    gameState.quizCompleted = true;
    switchScreen("results-screen");
  } else {
    gameState.currentQuestionIndex++;
    renderQuizQuestion();
  }
}

function handleQuizPrev() {
  if (gameState.currentQuestionIndex > 0) {
    gameState.currentQuestionIndex--;
    renderQuizQuestion();
  }
}

// Exit quiz confirmation modal actions
function showExitQuizModal() {
  const modal = document.getElementById("exit-modal");
  if (modal) {
    modal.classList.add("active");
  }
}

function hideExitQuizModal() {
  const modal = document.getElementById("exit-modal");
  if (modal) {
    modal.classList.remove("active");
  }
}

function exitQuizConfirm() {
  hideExitQuizModal();
  switchScreen("learning-screen");
}

// 5. Results Screen Dashboard
function renderQuizResults() {
  let correct = 0;
  let wrong = 0;

  gameState.quizQuestions.forEach((q, idx) => {
    if (gameState.userAnswers[idx] === q.answer) {
      correct++;
    } else {
      wrong++;
    }
  });

  const accuracy = Math.round((correct / 10) * 100);

  // Set fields
  document.getElementById("res-answered").innerText = "10";
  document.getElementById("res-correct").innerText = correct;
  document.getElementById("res-wrong").innerText = wrong;
  document.getElementById("res-accuracy").innerText = `${accuracy}%`;

  // Map rank and message
  let rank = "Astronomy Student";
  let message = "Keep studying! The mysteries of space require careful research.";
  
  if (accuracy === 100) {
    rank = "Planetary Scientist";
    message = "Exceptional! You achieved a perfect score and demonstrated mastery of exoplanetary science.";
  } else if (accuracy === 90) {
    rank = "Senior Exoplanet Researcher";
    message = "Outstanding! You displayed advanced analytical knowledge of nearby exoplanets.";
  } else if (accuracy >= 70) {
    rank = "Astrobiologist";
    message = "Great job! You have successfully unlocked the rank of Astrobiologist.";
  } else if (accuracy >= 50) {
    rank = "Planet Hunter";
    message = "Good work. You are well on your way to becoming an expert planet hunter.";
  } else if (accuracy >= 30) {
    rank = "Research Intern";
    message = "Nice try. Review the exoplanet cards again to improve your scientist rank.";
  }

  document.getElementById("results-scientist-rank").innerText = rank;
  document.getElementById("results-perf-msg").innerText = message;

  // Build review lists
  const reviewContainer = document.getElementById("quiz-review-list");
  if (reviewContainer) {
    reviewContainer.innerHTML = "";
    reviewContainer.style.display = "none"; // Hide initially

    gameState.quizQuestions.forEach((q, idx) => {
      const uChoiceIdx = gameState.userAnswers[idx];
      const isCorrect = uChoiceIdx === q.answer;
      
      const reviewItem = document.createElement("div");
      reviewItem.className = "details-section";
      
      // Border color overrides based on correctness
      reviewItem.style.borderColor = isCorrect ? "rgba(0, 255, 102, 0.25)" : "rgba(255, 0, 85, 0.25)";
      reviewItem.style.background = isCorrect ? "rgba(0, 255, 102, 0.02)" : "rgba(255, 0, 85, 0.02)";
      reviewItem.style.marginBottom = "15px";
      
      const statusText = isCorrect ? 
        `<span style="color: var(--color-success); font-weight: bold; font-family: var(--font-header);">✔ CORRECT</span>` : 
        `<span style="color: var(--color-error); font-weight: bold; font-family: var(--font-header);">❌ INCORRECT</span>`;

      const userChoiceText = uChoiceIdx !== null ? q.options[uChoiceIdx] : "None Selected";
      const correctChoiceText = q.options[q.answer];

      reviewItem.innerHTML = `
        <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
          <strong style="color: var(--color-accent-cyan); font-family: var(--font-header);">Question 0${idx + 1}</strong>
          ${statusText}
        </div>
        <p style="font-size: 0.95rem; font-weight: 600; color: var(--color-text-white); margin-bottom: 10px;">${q.question}</p>
        <div style="font-size: 0.88rem; line-height: 1.5;">
          <div><strong style="color: var(--color-text-silver);">Your Selection:</strong> <span style="color: ${isCorrect ? 'var(--color-success)' : 'var(--color-error)'};">${userChoiceText}</span></div>
          ${!isCorrect ? `<div><strong style="color: var(--color-text-silver);">Correct Answer:</strong> <span style="color: var(--color-success);">${correctChoiceText}</span></div>` : ''}
          <div style="margin-top: 10px; color: rgba(192, 192, 192, 0.6); font-style: italic; border-left: 2px solid var(--color-accent-purple); padding-left: 10px;">
            <strong>Science Log:</strong> ${q.explanation}
          </div>
        </div>
      `;
      
      reviewContainer.appendChild(reviewItem);
    });
  }

  // Trigger confetti animation for high scores!
  if (accuracy >= 70 && typeof triggerVictoryConfetti === "function") {
    triggerVictoryConfetti();
  }

  sfx("win");
}

function toggleReviewList() {
  const list = document.getElementById("quiz-review-list");
  if (list) {
    if (list.style.display === "none") {
      list.style.display = "flex";
      list.style.flexDirection = "column";
      list.scrollIntoView({ behavior: "smooth" });
    } else {
      list.style.display = "none";
    }
  }
}

// 6. Explore Another Set actions (Reshuffles database)
function exploreAnotherSet() {
  shuffleAndSelectPlanets();
  switchScreen("learning-screen");
}

// Event Bindings
function initEventBindings() {
  // Navigation Back buttons
  const backBtn = document.getElementById("learning-back-btn");
  if (backBtn) {
    backBtn.addEventListener("click", () => {
      switchScreen("landing-screen");
    });
  }

  const resultsBackBtn = document.getElementById("results-back-btn");
  if (resultsBackBtn) {
    resultsBackBtn.addEventListener("click", () => {
      switchScreen("landing-screen");
    });
  }

  // Quiz navigation buttons
  document.getElementById("quiz-prev-btn").addEventListener("click", handleQuizPrev);
  document.getElementById("quiz-next-btn").addEventListener("click", handleQuizNext);
  document.getElementById("quiz-exit-btn").addEventListener("click", showExitQuizModal);

  // Exit Modal actions
  document.getElementById("exit-modal-continue-btn").addEventListener("click", hideExitQuizModal);
  document.getElementById("exit-modal-exit-btn").addEventListener("click", exitQuizConfirm);

  // Modal Closers
  document.getElementById("close-analyzer-btn").addEventListener("click", closeHabitabilityAnalyzer);
  document.getElementById("analyzer-close-bottom-btn").addEventListener("click", closeHabitabilityAnalyzer);

  // Start Quiz trigger
  document.getElementById("launch-quiz-btn").addEventListener("click", startQuiz);

  // Results screen actions
  document.getElementById("results-review-btn").addEventListener("click", toggleReviewList);
  document.getElementById("results-retake-btn").addEventListener("click", startQuiz);
  document.getElementById("results-explore-other-btn").addEventListener("click", exploreAnotherSet);

  document.addEventListener("click", (e) => {
    const target = e.target.closest("button");
    if (target && !target.classList.contains("option-btn")) {
      sfx("tick");
    }
  });
}

// DOM content load lifecycle
window.addEventListener("DOMContentLoaded", () => {
  initializeMission();
  if (typeof initUniverseBackground === "function") {
    initUniverseBackground();
  }
  initEventBindings();
});
