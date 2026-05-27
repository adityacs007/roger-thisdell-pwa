// ROGER THISDELL PWA - CORE LOGIC

document.addEventListener("DOMContentLoaded", () => {
  initRouting();
  initTheme();
  initArticles();
  initTimer();
  initMedia();
  initContactForm();
  initDanaForm();
  initPWAInstall();
});

// ==================== ROUTING SYSTEM ====================
function initRouting() {
  // Navigation links click handlers (Desktop & Mobile)
  const navLinks = document.querySelectorAll(".nav-link, .mobile-nav-item, .footer-nav-link");
  
  navLinks.forEach(link => {
    link.addEventListener("click", (e) => {
      const target = link.getAttribute("data-target");
      if (target) {
        e.preventDefault();
        navigateTo(target);
      }
    });
  });

  // Handle hash change for deep linking
  window.addEventListener("hashchange", () => {
    const hash = window.location.hash.substring(1) || "home";
    showView(hash);
  });

  // Initial load view
  const initialHash = window.location.hash.substring(1) || "home";
  navigateTo(initialHash);
}

function navigateTo(viewId) {
  window.location.hash = viewId;
  showView(viewId);
}

function showView(viewId) {
  // Find view elements
  const views = document.querySelectorAll(".view");
  const targetView = document.getElementById(`view-${viewId}`);
  
  if (!targetView) return;

  // Toggle active views with smooth class transition
  views.forEach(view => {
    view.classList.remove("active-view");
  });
  
  targetView.classList.add("active-view");
  
  // Scroll back to top on page transition
  window.scrollTo({ top: 0, behavior: 'instant' });

  // Update navigation items active state
  const desktopLinks = document.querySelectorAll(".nav-links .nav-link");
  desktopLinks.forEach(link => {
    if (link.getAttribute("data-target") === viewId) {
      link.classList.add("active");
    } else {
      link.classList.remove("active");
    }
  });

  const mobileNavItems = document.querySelectorAll(".mobile-nav-item");
  mobileNavItems.forEach(item => {
    if (item.getAttribute("data-target") === viewId) {
      item.classList.add("active");
    } else {
      item.classList.remove("active");
    }
  });
}

// ==================== THEME SYSTEM ====================
function initTheme() {
  const themeToggle = document.getElementById("theme-toggle");
  const sunIcon = document.getElementById("theme-icon-sun");
  const moonIcon = document.getElementById("theme-icon-moon");

  // Check saved preference or default to dark
  const savedTheme = localStorage.getItem("theme") || "dark";
  document.documentElement.setAttribute("data-theme", savedTheme);
  updateThemeUI(savedTheme);

  themeToggle.addEventListener("click", () => {
    const currentTheme = document.documentElement.getAttribute("data-theme");
    const newTheme = currentTheme === "light" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", newTheme);
    localStorage.setItem("theme", newTheme);
    updateThemeUI(newTheme);
  });

  function updateThemeUI(theme) {
    if (theme === "light") {
      sunIcon.style.display = "none";
      moonIcon.style.display = "block";
      // Update PWA status bar theme color
      document.querySelector('meta[name="theme-color"]').setAttribute('content', '#fbfaf7');
    } else {
      sunIcon.style.display = "block";
      moonIcon.style.display = "none";
      // Update PWA status bar theme color
      document.querySelector('meta[name="theme-color"]').setAttribute('content', '#121210');
    }
  }
}

// ==================== ARTICLES MODULE ====================
let currentCategoryFilter = "all";
let articleSearchQuery = "";

function initArticles() {
  const container = document.getElementById("articles-list-container");
  const searchInput = document.getElementById("article-search");
  const filterPills = document.getElementById("article-filters");
  const settingsToggle = document.getElementById("reader-settings-toggle");
  const settingsDropdown = document.getElementById("reader-settings-dropdown");

  if (!container) return;

  // Render initial list
  renderArticles();

  // Search input handler
  searchInput.addEventListener("input", (e) => {
    articleSearchQuery = e.target.value.toLowerCase().trim();
    renderArticles();
  });

  // Filter pills click handler
  filterPills.addEventListener("click", (e) => {
    const pill = e.target.closest(".filter-pill");
    if (!pill) return;

    // Toggle active state
    filterPills.querySelectorAll(".filter-pill").forEach(p => p.classList.remove("active"));
    pill.classList.add("active");

    currentCategoryFilter = pill.getAttribute("data-filter");
    renderArticles();
  });

  // Reader Settings Dropdown Toggle
  settingsToggle.addEventListener("click", (e) => {
    e.stopPropagation();
    settingsDropdown.classList.toggle("open");
  });

  document.addEventListener("click", () => {
    settingsDropdown.classList.remove("open");
  });

  settingsDropdown.addEventListener("click", (e) => {
    e.stopPropagation();
  });
}

function renderArticles() {
  const container = document.getElementById("articles-list-container");
  if (!container) return;

  container.innerHTML = "";

  // Make sure article data exists
  const list = window.articles || [];

  // Filter list
  const filtered = list.filter(article => {
    const matchesCategory = currentCategoryFilter === "all" || article.category === currentCategoryFilter;
    const matchesSearch = article.title.toLowerCase().includes(articleSearchQuery) || 
                          article.summary.toLowerCase().includes(articleSearchQuery) ||
                          article.category.toLowerCase().includes(articleSearchQuery);
    return matchesCategory && matchesSearch;
  });

  if (filtered.length === 0) {
    container.innerHTML = `<div class="no-articles-message">No articles match your search criteria.</div>`;
    return;
  }

  // Generate HTML for each article
  filtered.forEach(article => {
    const card = document.createElement("div");
    card.className = "article-card";
    card.innerHTML = `
      <div class="article-meta">
        <span class="article-category">${article.category}</span>
        <span>${article.readTime}</span>
      </div>
      <h3 class="article-card-title">${article.title}</h3>
      <p class="article-excerpt">${article.summary}</p>
      <div class="article-read-more">
        Read Essay
        <svg viewBox="0 0 24 24"><polyline points="9 18 15 12 9 6"></polyline></svg>
      </div>
    `;

    card.addEventListener("click", () => {
      openArticleReader(article);
    });

    container.appendChild(card);
  });
}

// Reader state
let readerFontSize = 100; // in percent

function openArticleReader(article) {
  const reader = document.getElementById("article-reader");
  const catEl = document.getElementById("reader-cat");
  const timeEl = document.getElementById("reader-time");
  const titleEl = document.getElementById("reader-title-header");
  const bodyEl = document.getElementById("reader-content-body");

  // Populate data
  catEl.textContent = article.category.toUpperCase();
  timeEl.textContent = article.readTime;
  titleEl.textContent = article.title;
  bodyEl.innerHTML = article.content;

  // Show reader
  reader.style.display = "flex";
  setTimeout(() => {
    reader.classList.add("active");
  }, 10);
  
  // Hide main overflow
  document.body.style.overflow = "hidden";
}

function closeArticleReader() {
  const reader = document.getElementById("article-reader");
  reader.classList.remove("active");
  setTimeout(() => {
    reader.style.display = "none";
  }, 300);
  document.body.style.overflow = "auto";
}

function adjustFontSize(dir) {
  const bodyEl = document.getElementById("reader-content-body");
  readerFontSize += dir * 10;
  // Bound limits
  if (readerFontSize < 80) readerFontSize = 80;
  if (readerFontSize > 150) readerFontSize = 150;
  bodyEl.style.fontSize = `${readerFontSize}%`;
}

function setReaderTheme(theme) {
  const reader = document.getElementById("article-reader");
  const swatches = document.querySelectorAll(".theme-swatch");
  
  swatches.forEach(s => s.classList.remove("active"));
  
  // Add active swatch state
  const targetSwatch = document.querySelector(`.theme-swatch-${theme === 'cream' ? 'cream' : theme === 'sepia' ? 'sepia' : 'dark'}`);
  if (targetSwatch) targetSwatch.classList.add("active");

  if (theme === "cream") {
    reader.style.backgroundColor = "#faf6ee";
    reader.style.color = "#1c1b18";
    document.getElementById("reader-content-body").style.color = "#1c1b18";
    document.getElementById("reader-title-header").style.color = "#1c1b18";
  } else if (theme === "dark") {
    reader.style.backgroundColor = "#121210";
    reader.style.color = "#e8e6df";
    document.getElementById("reader-content-body").style.color = "#e8e6df";
    document.getElementById("reader-title-header").style.color = "#e8e6df";
  } else if (theme === "sepia") {
    reader.style.backgroundColor = "#f4ecd8";
    reader.style.color = "#433422";
    document.getElementById("reader-content-body").style.color = "#433422";
    document.getElementById("reader-title-header").style.color = "#433422";
  }
}

// ==================== MEDITATION TIMER & WEB AUDIO BELL ====================
let timerInterval = null;
let totalDurationSeconds = 0;
let remainingTimeSeconds = 0;
let isTimerRunning = false;
let audioCtx = null;

// Breathing guide state
let breathTimer = null;
let breathInterval = null;

function initTimer() {
  const durationSelect = document.getElementById("duration-select");
  const playBtn = document.getElementById("timer-play-btn");
  const resetBtn = document.getElementById("timer-reset-btn");
  const chimeBtn = document.getElementById("timer-chime-btn");

  if (!durationSelect) return;

  // Set initial display
  updateTimerDisplay();

  durationSelect.addEventListener("change", () => {
    if (!isTimerRunning) {
      updateTimerDisplay();
    }
  });

  playBtn.addEventListener("click", toggleTimer);
  resetBtn.addEventListener("click", resetTimer);
  chimeBtn.addEventListener("click", () => {
    playBell();
  });
}

function updateTimerDisplay() {
  const durationSelect = document.getElementById("duration-select");
  const minutes = parseInt(durationSelect.value);
  
  if (!isTimerRunning) {
    totalDurationSeconds = minutes * 60;
    remainingTimeSeconds = totalDurationSeconds;
  }
  
  renderTime(remainingTimeSeconds);
  updateProgressRing();
}

function renderTime(seconds) {
  const min = Math.floor(seconds / 60);
  const sec = seconds % 60;
  document.getElementById("time-left").textContent = 
    `${min.toString().padStart(2, "0")}:${sec.toString().padStart(2, "0")}`;
}

function updateProgressRing() {
  const ring = document.getElementById("timer-ring-progress");
  if (!ring) return;

  const radius = 115;
  const circumference = 2 * Math.PI * radius; // 722.56
  
  if (totalDurationSeconds === 0) {
    ring.style.strokeDashoffset = circumference;
    return;
  }
  
  const percentage = remainingTimeSeconds / totalDurationSeconds;
  const offset = circumference * (1 - percentage);
  
  ring.style.strokeDasharray = `${circumference}`;
  ring.style.strokeDashoffset = offset;
}

function toggleTimer() {
  if (isTimerRunning) {
    pauseTimer();
  } else {
    startTimer();
  }
}

function startTimer() {
  if (isTimerRunning) return;
  
  isTimerRunning = true;
  
  // Trigger initial bell sound
  playBell();

  // Initialize Web Audio Context on user interaction to bypass browser policies
  initAudioContext();

  // Toggle button icons
  document.getElementById("play-icon").style.display = "none";
  document.getElementById("pause-icon").style.display = "block";
  document.getElementById("duration-select").disabled = true;

  timerInterval = setInterval(() => {
    remainingTimeSeconds--;
    
    renderTime(remainingTimeSeconds);
    updateProgressRing();

    // Check interval bell trigger
    const bellInterval = parseInt(document.getElementById("bell-interval-select").value);
    if (bellInterval > 0 && remainingTimeSeconds > 0) {
      const elapsedSeconds = totalDurationSeconds - remainingTimeSeconds;
      if (elapsedSeconds % (bellInterval * 60) === 0) {
        playBell();
      }
    }

    if (remainingTimeSeconds <= 0) {
      completeTimer();
    }
  }, 1000);

  startBreathingPacer();
}

function pauseTimer() {
  if (!isTimerRunning) return;
  
  isTimerRunning = false;
  clearInterval(timerInterval);
  
  document.getElementById("play-icon").style.display = "block";
  document.getElementById("pause-icon").style.display = "none";
  
  stopBreathingPacer();
}

function resetTimer() {
  pauseTimer();
  document.getElementById("duration-select").disabled = false;
  updateTimerDisplay();
  
  // Reset breathing label
  document.getElementById("breath-label").textContent = "Settle Mind";
  document.getElementById("breath-indicator").className = "timer-breath-indicator";
}

function completeTimer() {
  pauseTimer();
  remainingTimeSeconds = 0;
  renderTime(0);
  updateProgressRing();
  
  // Trigger long double chime for ending
  playBell(1.5);
  setTimeout(() => playBell(1.5), 1800);
  
  document.getElementById("breath-label").textContent = "Session Complete";
  document.getElementById("duration-select").disabled = false;
}

// SYNTHETIC METALLIC SINGING BOWL BELL (WEB AUDIO API)
function initAudioContext() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
}

function playBell(durationMultiplier = 1.0) {
  try {
    initAudioContext();
    
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }

    const t = audioCtx.currentTime;
    
    // Master volume node
    const masterGain = audioCtx.createGain();
    masterGain.gain.setValueAtTime(0, t);
    masterGain.gain.linearRampToValueAtTime(0.4, t + 0.1);
    // Exponential decay of volume simulating the ring out of a metal bowl
    const decayDuration = 5.0 * durationMultiplier;
    masterGain.gain.exponentialRampToValueAtTime(0.0001, t + decayDuration);
    masterGain.connect(audioCtx.destination);

    // Harmonics layout mimicking a traditional Tibetan bowl:
    // Base frequency (e.g. 210Hz) and overtones (non-harmonic ratios for complex resonance)
    const baseFreq = 210;
    const overtones = [1.0, 1.45, 1.91, 2.37, 2.82, 3.42, 4.12];
    const overtoneGains = [1.0, 0.6, 0.4, 0.3, 0.2, 0.1, 0.05];

    overtones.forEach((ratio, index) => {
      const osc = audioCtx.createOscillator();
      const oscGain = audioCtx.createGain();
      
      osc.type = "sine";
      osc.frequency.setValueAtTime(baseFreq * ratio, t);
      
      // Slight pitch wobble for warmth/beating effect
      if (index > 0) {
        osc.frequency.linearRampToValueAtTime(baseFreq * ratio + (Math.random() * 2 - 1), t + decayDuration);
      }

      oscGain.gain.setValueAtTime(overtoneGains[index], t);
      oscGain.gain.exponentialRampToValueAtTime(0.0001, t + decayDuration * (1 - index * 0.1));
      
      osc.connect(oscGain);
      oscGain.connect(masterGain);
      
      osc.start(t);
      osc.stop(t + decayDuration);
    });
  } catch (error) {
    console.warn("Audio Context error generating synthetic bell: ", error);
  }
}

// BREATHING PACER
function startBreathingPacer() {
  const pacerSelect = document.getElementById("breath-pacer-select");
  const indicator = document.getElementById("breath-indicator");
  const label = document.getElementById("breath-label");

  if (pacerSelect.value === "none") {
    label.textContent = "Awareness";
    indicator.className = "timer-breath-indicator";
    return;
  }

  let phase = "inhale"; // inhale, hold, exhale

  function runPacerStep() {
    const pacerVal = pacerSelect.value;
    let duration = 4000;

    if (pacerVal === "4-4") {
      if (phase === "inhale") {
        label.textContent = "Breathe In";
        indicator.className = "timer-breath-indicator inhale";
        phase = "exhale";
        duration = 4000;
      } else {
        label.textContent = "Breathe Out";
        indicator.className = "timer-breath-indicator exhale";
        phase = "inhale";
        duration = 4000;
      }
    } else if (pacerVal === "5-5") {
      if (phase === "inhale") {
        label.textContent = "Breathe In";
        indicator.className = "timer-breath-indicator inhale";
        phase = "exhale";
        duration = 5000;
      } else {
        label.textContent = "Breathe Out";
        indicator.className = "timer-breath-indicator exhale";
        phase = "inhale";
        duration = 5000;
      }
    } else if (pacerVal === "4-7-8") {
      if (phase === "inhale") {
        label.textContent = "Breathe In";
        indicator.className = "timer-breath-indicator inhale";
        phase = "hold";
        duration = 4000;
      } else if (phase === "hold") {
        label.textContent = "Hold Breath";
        indicator.className = "timer-breath-indicator inhale"; // Keep expanded during hold
        phase = "exhale";
        duration = 7000;
      } else {
        label.textContent = "Breathe Out";
        indicator.className = "timer-breath-indicator exhale";
        phase = "inhale";
        duration = 8000;
      }
    }

    // Set timeout for next phase
    breathTimer = setTimeout(runPacerStep, duration);
  }

  runPacerStep();
}

function stopBreathingPacer() {
  clearTimeout(breathTimer);
  document.getElementById("breath-indicator").className = "timer-breath-indicator";
}

// ==================== MEDIA / VIDEO MODULE ====================
function initMedia() {
  // Bind escape key to close overlays
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeVideo();
      closeArticleReader();
    }
  });
}

function filterMedia(tabType) {
  const tabs = document.querySelectorAll(".media-tab");
  const cards = document.querySelectorAll(".media-card");

  tabs.forEach(tab => {
    if (tab.getAttribute("data-tab") === tabType) {
      tab.classList.add("active");
    } else {
      tab.classList.remove("active");
    }
  });

  cards.forEach(card => {
    const cardType = card.getAttribute("data-type");
    if (tabType === "all" || cardType === tabType) {
      card.style.display = "flex";
    } else {
      card.style.display = "none";
    }
  });
}

function playVideo(youtubeId) {
  const overlay = document.getElementById("video-overlay");
  const iframe = document.getElementById("video-iframe");
  
  iframe.src = `https://www.youtube.com/embed/${youtubeId}?autoplay=1`;
  overlay.style.display = "flex";
  setTimeout(() => {
    overlay.classList.add("active");
  }, 10);
}

function closeVideo() {
  const overlay = document.getElementById("video-overlay");
  const iframe = document.getElementById("video-iframe");
  
  overlay.classList.remove("active");
  setTimeout(() => {
    overlay.style.display = "none";
    iframe.src = ""; // Clear source to stop audio playback
  }, 300);
}

// ==================== CONTACT FORM MODULE ====================
function initContactForm() {
  // Bind form submissions
}

function handleContactSubmit(event) {
  event.preventDefault();
  
  const form = document.getElementById("contact-form");
  const successMessage = document.getElementById("contact-success");
  
  const name = document.getElementById("form-name").value;
  const email = document.getElementById("form-email").value;
  const history = document.getElementById("form-med-history").value;
  
  // Log message or handle simulated server side call
  console.log("Contact form submitted:", { name, email, history });
  
  // Show visual feedback
  form.style.display = "none";
  successMessage.style.display = "block";
}

// ==================== DANA DURATION MODULE ====================
function initDanaForm() {
  // Handlers setup in window contexts below
}

function selectPresetDana(amount) {
  const presets = document.querySelectorAll(".dana-preset-btn");
  presets.forEach(p => {
    if (p.textContent === `£${amount}`) {
      p.classList.add("active");
    } else {
      p.classList.remove("active");
    }
  });

  document.getElementById("dana-amount").value = amount;
}

function clearDanaPresets() {
  const presets = document.querySelectorAll(".dana-preset-btn");
  presets.forEach(p => p.classList.remove("active"));
}

function handleDanaSubmit(event) {
  event.preventDefault();
  const amount = document.getElementById("dana-amount").value;
  
  // Open Roger's custom support/donation structure (simulation of support redirect)
  alert(`Connecting to Stripe for custom donation of £${amount}. (This is a working layout demo for booking/support)`);
  window.open(`https://www.patreon.com/rogerthis`, "_blank");
}

// ==================== PWA INSTALL PROMPT ====================
let deferredPrompt = null;

function initPWAInstall() {
  const installBtn = document.getElementById("install-pwa-btn");
  
  window.addEventListener("beforeinstallprompt", (e) => {
    // Prevent standard automatic prompt
    e.preventDefault();
    deferredPrompt = e;
    
    // Show our custom header install button
    if (installBtn) {
      installBtn.style.display = "flex";
    }
  });

  if (installBtn) {
    installBtn.addEventListener("click", async () => {
      if (!deferredPrompt) return;
      
      // Trigger prompt
      deferredPrompt.prompt();
      
      const { outcome } = await deferredPrompt.userChoice;
      console.log(`PWA Installation outcome: ${outcome}`);
      
      // Clean prompt trigger
      deferredPrompt = null;
      installBtn.style.display = "none";
    });
  }

  window.addEventListener("appinstalled", () => {
    console.log("PWA Roger Thisdell App was successfully installed!");
    if (installBtn) {
      installBtn.style.display = "none";
    }
  });

  // Register Service Worker for offline PWA operations
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker
        .register("./sw.js")
        .then((reg) => console.log("Service Worker registered successfully!", reg.scope))
        .catch((err) => console.error("Service Worker registration failed: ", err));
    });
  }
}

