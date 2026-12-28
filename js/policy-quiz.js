/**
 * 더불어민주당 강령·당헌·당규 퀴즈 챌린지 인터랙티브 엔진
 * 기획 및 제작: 더불어민주당 교육연수원 부원장 정우진
 * 버전: 2026.08.11 개정 기준
 */

(function () {
  'use strict';

  // --- Sound Effects via Web Audio API (No external assets required) ---
  class SoundController {
    constructor() {
      let saved = true;
      try {
        const v = localStorage.getItem('mjedu_quiz_sound');
        if (v === 'off') saved = false;
      } catch (e) {}
      this.enabled = saved;
      this.audioCtx = null;
    }

    toggle() {
      this.enabled = !this.enabled;
      try {
        localStorage.setItem('mjedu_quiz_sound', this.enabled ? 'on' : 'off');
      } catch (e) {}
      return this.enabled;
    }

    init() {
      if (!this.audioCtx && (window.AudioContext || window.webkitAudioContext)) {
        this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      }
      if (this.audioCtx && this.audioCtx.state === 'suspended') {
        this.audioCtx.resume();
      }
    }

    playCorrect() {
      if (!this.enabled) return;
      this.init();
      if (!this.audioCtx) return;
      
      const now = this.audioCtx.currentTime;
      // High chime (C5 -> E5 -> G5)
      [523.25, 659.25, 783.99].forEach((freq, idx) => {
        const osc = this.audioCtx.createOscillator();
        const gain = this.audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.08);
        gain.gain.setValueAtTime(0.15, now + idx * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.35);
        osc.connect(gain);
        gain.connect(this.audioCtx.destination);
        osc.start(now + idx * 0.08);
        osc.stop(now + idx * 0.08 + 0.4);
      });
    }

    playWrong() {
      if (!this.enabled) return;
      this.init();
      if (!this.audioCtx) return;

      const now = this.audioCtx.currentTime;
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(180, now);
      osc.frequency.linearRampToValueAtTime(110, now + 0.25);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      osc.connect(gain);
      gain.connect(this.audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.35);
    }

    playLevelUp() {
      if (!this.enabled) return;
      this.init();
      if (!this.audioCtx) return;

      const now = this.audioCtx.currentTime;
      [440, 554.37, 659.25, 880].forEach((freq, idx) => {
        const osc = this.audioCtx.createOscillator();
        const gain = this.audioCtx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + idx * 0.09);
        gain.gain.setValueAtTime(0.2, now + idx * 0.09);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.09 + 0.45);
        osc.connect(gain);
        gain.connect(this.audioCtx.destination);
        osc.start(now + idx * 0.09);
        osc.stop(now + idx * 0.09 + 0.5);
      });
    }
  }

  // --- Confetti Particle Generator ---
  function fireConfetti() {
    const canvas = document.getElementById('confettiCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const colors = ['#004EA2', '#00A3E0', '#67E8F9', '#10B981', '#F59E0B', '#7C3AED'];
    const particles = [];
    const count = 90;

    for (let i = 0; i < count; i++) {
      particles.push({
        x: canvas.width / 2,
        y: canvas.height / 2,
        w: Math.random() * 8 + 6,
        h: Math.random() * 8 + 6,
        color: colors[Math.floor(Math.random() * colors.length)],
        vx: (Math.random() - 0.5) * 16,
        vy: (Math.random() - 0.7) * 16,
        rotation: Math.random() * 360,
        vr: (Math.random() - 0.5) * 10,
        life: 1,
        decay: Math.random() * 0.015 + 0.008
      });
    }

    function animate() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let alive = false;

      particles.forEach((p) => {
        if (p.life > 0) {
          alive = true;
          p.x += p.vx;
          p.y += p.vy;
          p.vy += 0.25; // gravity
          p.rotation += p.vr;
          p.life -= p.decay;

          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate((p.rotation * Math.PI) / 180);
          ctx.fillStyle = p.color;
          ctx.globalAlpha = Math.max(0, p.life);
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
          ctx.restore();
        }
      });

      if (alive) {
        requestAnimationFrame(animate);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }

    animate();
  }

  // --- App Controller ---
  class PolicyQuizApp {
    constructor() {
      this.sound = new SoundController();
      this.data = (typeof window !== 'undefined' && window.POLICY_QUIZ_DATA)
        || (typeof globalThis !== 'undefined' && globalThis.POLICY_QUIZ_DATA)
        || (typeof POLICY_QUIZ_DATA !== 'undefined' ? POLICY_QUIZ_DATA : {});
      this.playerName = '당원 동지';
      this.currentMode = 'diagnostic'; // 'diagnostic' (20q), 'speed' (10q), 'practice'
      this.activeQuestions = [];
      this.currentIndex = 0;
      this.score = 0;
      this.combo = 0;
      this.maxCombo = 0;
      this.userAnswers = [];
      this.currentLevelTier = 1;
      this.quizInProgress = true;
      this.quizInProgress = false;
      this.lastCertMeta = null;
      this.lastWrongQuestions = [];
      this.storageKeys = {
        seen: 'mjedu_quiz_seen_v2',
        wrong: 'mjedu_quiz_wrong_v2',
        stats: 'mjedu_quiz_stats_v2'
      };

      this.initDom();
      this.bindEvents();
      this.initAccessibilityAndSound();
      this.renderCheatSheet();
      this.updateLobbyProgressUI();
    }

    initDom() {
      // Views
      this.viewLobby = document.getElementById('viewLobby');
      this.viewArena = document.getElementById('viewArena');
      this.viewResult = document.getElementById('viewResult');

      // Lobby elements
      this.playerNameInput = document.getElementById('playerNameInput');
      this.cheatSheetToggle = document.getElementById('cheatSheetToggle');
      this.cheatSheetContent = document.getElementById('cheatSheetContent');
      this.cheatSheetList = document.getElementById('cheatSheetList');

      // Arena elements
      this.arenaLevelPill = document.getElementById('arenaLevelPill');
      this.arenaComboChip = document.getElementById('arenaComboChip');
      this.arenaComboCount = document.getElementById('arenaComboCount');
      this.arenaScoreChip = document.getElementById('arenaScoreChip');
      this.arenaProgressFill = document.getElementById('arenaProgressFill');
      this.arenaCategoryTag = document.getElementById('arenaCategoryTag');
      this.arenaQNumber = document.getElementById('arenaQNumber');
      this.arenaQuestionTitle = document.getElementById('arenaQuestionTitle');
      this.arenaOptionsList = document.getElementById('arenaOptionsList');
      this.arenaExplanationDrawer = document.getElementById('arenaExplanationDrawer');
      this.expHeader = document.getElementById('expHeader');
      this.expBody = document.getElementById('expBody');
      this.nextQuestionBtn = document.getElementById('nextQuestionBtn');

      // Level-up overlay
      this.levelUpOverlay = document.getElementById('levelUpOverlay');
      this.levelUpBadge = document.getElementById('levelUpBadge');
      this.levelUpTitle = document.getElementById('levelUpTitle');
      this.levelUpDesc = document.getElementById('levelUpDesc');

      // Result elements
      this.resultBadgeDisplay = document.getElementById('resultBadgeDisplay');
      this.resultTitle = document.getElementById('resultTitle');
      this.resultSubtitle = document.getElementById('resultSubtitle');
      this.resultScoreVal = document.getElementById('resultScoreVal');
      this.resultAccuracyVal = document.getElementById('resultAccuracyVal');
      this.resultComboVal = document.getElementById('resultComboVal');
      
      // Certificate elements
      this.certRecipientName = document.getElementById('certRecipientName');
      this.certRankBadge = document.getElementById('certRankBadge');
      this.certDateText = document.getElementById('certDateText');
      this.certIdText = document.getElementById('certIdText');
      this.reviewNotesList = document.getElementById('reviewNotesList');
    }

    bindEvents() {
      // Cheat sheet toggle
      if (this.cheatSheetToggle) {
        this.cheatSheetToggle.addEventListener('click', () => {
          this.cheatSheetContent.classList.toggle('open');
          const isOpened = this.cheatSheetContent.classList.contains('open');
          this.cheatSheetToggle.querySelector('.toggle-icon').textContent = isOpened ? '▲ 닫기' : '▼ 족보 열기';
        });
      }

      // Mode start buttons
      document.querySelectorAll('[data-start-mode]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          const mode = e.currentTarget.getAttribute('data-start-mode');
          this.startQuiz(mode);
        });
      });

      // Next Question button
      if (this.nextQuestionBtn) {
        this.nextQuestionBtn.addEventListener('click', () => {
          this.advanceNextQuestion();
        });
      }

      // Download Certificate PNG button (pure Canvas, zero CORS/CDN dependency)
      const downloadCertBtn = document.getElementById('downloadCertBtn');
      if (downloadCertBtn) {
        downloadCertBtn.addEventListener('click', () => {
          this.downloadCertificatePng();
        });
      }

      // Print Certificate button
      const printCertBtn = document.getElementById('printCertBtn');
      if (printCertBtn) {
        printCertBtn.addEventListener('click', () => {
          window.print();
        });
      }

      // Enter key to advance to next question when explanation drawer is open
      document.addEventListener('keydown', (e) => {
        if (
          e.key === 'Enter' &&
          this.viewArena &&
          this.viewArena.classList.contains('active') &&
          this.arenaExplanationDrawer &&
          this.arenaExplanationDrawer.classList.contains('open')
        ) {
          const activeTag = document.activeElement ? document.activeElement.tagName : '';
          if (activeTag !== 'BUTTON' && activeTag !== 'A' && activeTag !== 'INPUT') {
            this.advanceNextQuestion();
          }
        }
      });

      // Accidental leave warning during active quiz
      window.addEventListener('beforeunload', (e) => {
        if (this.quizInProgress && this.userAnswers.length > 0) {
          e.preventDefault();
          e.returnValue = '';
        }
      });

      // Copy Share Link button
      const copyShareBtn = document.getElementById('copyShareBtn');
      if (copyShareBtn) {
        copyShareBtn.addEventListener('click', () => {
          navigator.clipboard.writeText(window.location.href).then(() => {
            alert('🔗 퀴즈 챌린지 URL이 클립보드에 복사되었습니다!\n동지 및 당원분들과 함께 퀴즈를 풀어보세요.');
          }).catch(() => {
            alert('URL 복사: ' + window.location.href);
          });
        });
      }

      // Retry wrong-only button
      const retryWrongBtn = document.getElementById('retryWrongBtn');
      if (retryWrongBtn) {
        retryWrongBtn.addEventListener('click', () => {
          this.startRetryWrongQuiz();
        });
      }

      // Reset learning progress button
      const btnResetProgress = document.getElementById('btnResetProgress');
      if (btnResetProgress) {
        btnResetProgress.addEventListener('click', () => {
          if (confirm('출제 중복 방지 기록과 영역별 통계를 초기화할까요?')) {
            try {
              localStorage.removeItem(this.storageKeys.seen);
              localStorage.removeItem(this.storageKeys.wrong);
              localStorage.removeItem(this.storageKeys.stats);
            } catch (e) {}
            this.updateLobbyProgressUI();
            alert('✅ 학습 기록이 초기화되었습니다. 모든 160문항이 새 라운드로 출제됩니다.');
          }
        });
      }

      // Retry button
      const retryBtn = document.getElementById('retryBtn');
      if (retryBtn) {
        retryBtn.addEventListener('click', () => {
          this.updateLobbyProgressUI();
          this.showView('lobby');
        });
      }

      // Mobile drawer menu controls
      const btnQuizMenu = document.getElementById('btnQuizMenu');
      const btnQuizCloseDrawer = document.getElementById('btnQuizCloseDrawer');
      const quizDrawerBackdrop = document.getElementById('quizDrawerBackdrop');
      const quizMobileDrawer = document.getElementById('quizMobileDrawer');

      const openDrawer = () => {
        if (!quizMobileDrawer || !quizDrawerBackdrop) return;
        quizMobileDrawer.classList.add('open');
        quizDrawerBackdrop.classList.add('active');
        document.body.classList.add('drawer-open');
      };

      const closeDrawer = () => {
        if (!quizMobileDrawer || !quizDrawerBackdrop) return;
        quizMobileDrawer.classList.remove('open');
        quizDrawerBackdrop.classList.remove('active');
        document.body.classList.remove('drawer-open');
      };

      if (btnQuizMenu) btnQuizMenu.addEventListener('click', openDrawer);
      if (btnQuizCloseDrawer) btnQuizCloseDrawer.addEventListener('click', closeDrawer);
      if (quizDrawerBackdrop) quizDrawerBackdrop.addEventListener('click', closeDrawer);
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && quizMobileDrawer && quizMobileDrawer.classList.contains('open')) {
          closeDrawer();
        }
      });

      // Mobile share button (Web Share API with clipboard fallback)
      const btnKakaoShare = document.getElementById('btnKakaoShare');
      if (btnKakaoShare) {
        btnKakaoShare.addEventListener('click', () => {
          const shareUrl = window.location.href;
          const shareTitle = '민주 정강정책·당헌당규 퀴즈 챌린지';
          const scoreText = this.resultScoreVal ? this.resultScoreVal.textContent : '';
          const accuracyText = this.resultAccuracyVal ? this.resultAccuracyVal.textContent : '';
          const shareText = `${this.playerName}님의 퀴즈 결과: ${scoreText} (${accuracyText}) - 나의 당원 레벨도 진단해보세요!`;

          if (navigator.share) {
            navigator.share({
              title: shareTitle,
              text: shareText,
              url: shareUrl
            }).catch(() => {});
          } else if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(`${shareText}\n${shareUrl}`).then(() => {
              alert('📋 결과와 퀴즈 링크가 복사되었습니다!\n카카오톡 채팅방에 붙여넣어 공유하세요.');
            }).catch(() => {
              alert(`${shareText}\n${shareUrl}`);
            });
          } else {
            alert(`${shareText}\n${shareUrl}`);
          }
        });
      }
    }

    initAccessibilityAndSound() {
      // Restore large-text mode
      const applyLargeText = (enabled) => {
        document.documentElement.classList.toggle('quiz-large-text', enabled);
        document.body.classList.toggle('large-text-mode', enabled);
        ['btnTextSizeHeader', 'btnTextSizeDrawer'].forEach((id) => {
          const el = document.getElementById(id);
          if (el) {
            el.classList.toggle('active', enabled);
            el.setAttribute('aria-pressed', String(enabled));
          }
        });
        const hBtn = document.getElementById('btnTextSizeHeader');
        if (hBtn) hBtn.textContent = enabled ? '가-' : '가+';
      };

      let savedLarge = false;
      try {
        savedLarge = localStorage.getItem('mjedu_quiz_large_text') === 'on';
      } catch (e) {}
      applyLargeText(savedLarge);

      const toggleLargeText = () => {
        const next = !document.documentElement.classList.contains('quiz-large-text');
        applyLargeText(next);
        try {
          localStorage.setItem('mjedu_quiz_large_text', next ? 'on' : 'off');
        } catch (e) {}
      };

      ['btnTextSizeHeader', 'btnTextSizeDrawer'].forEach((id) => {
        const el = document.getElementById(id);
        if (el) el.addEventListener('click', toggleLargeText);
      });

      // Sound toggle button
      const soundBtn = document.getElementById('btnToggleSound');
      const syncSoundBtn = () => {
        if (!soundBtn) return;
        const on = this.sound.enabled;
        soundBtn.textContent = on ? '🔊' : '🔇';
        soundBtn.classList.toggle('muted', !on);
        soundBtn.setAttribute('aria-pressed', String(!on));
        soundBtn.setAttribute('aria-label', on ? '효과음 끄기' : '효과음 켜기');
      };
      syncSoundBtn();
      if (soundBtn) {
        soundBtn.addEventListener('click', () => {
          this.sound.toggle();
          syncSoundBtn();
        });
      }
    }

    showView(viewName) {
      this.viewLobby.classList.remove('active');
      this.viewArena.classList.remove('active');
      this.viewResult.classList.remove('active');

      const switcher = document.getElementById('mobileAppSwitcher');
      if (switcher) {
        if (viewName === 'arena') {
          switcher.classList.add('hidden-arena');
        } else {
          switcher.classList.remove('hidden-arena');
        }
      }

      if (viewName === 'lobby') {
        this.viewLobby.classList.add('active');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else if (viewName === 'arena') {
        this.viewArena.classList.add('active');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else if (viewName === 'result') {
        this.viewResult.classList.add('active');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }

    renderCheatSheet() {
      if (!this.cheatSheetList || !this.data.cheatSheet) return;
      this.cheatSheetList.innerHTML = this.data.cheatSheet
        .map(
          (item) => `
        <div class="cheat-item">
          <div class="cheat-item-title">📌 ${item.title}</div>
          <div class="cheat-item-body">${item.content}</div>
        </div>
      `
        )
        .join('');
    }

    // --- Storage Helpers for 4-Layer Randomization ---
    readJson(key, fallback) {
      try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
      } catch (e) {
        return fallback;
      }
    }

    writeJson(key, value) {
      try {
        localStorage.setItem(key, JSON.stringify(value));
      } catch (e) {}
    }

    getDomain(q) {
      if (q.domain) return q.domain;
      const c = q.category || '';
      if (c.startsWith('강령')) return '강령';
      if (c.startsWith('윤리규범')) return '윤리규범';
      if (c.startsWith('당규') || c.startsWith('특별당규')) return '당규';
      return '당헌';
    }

    // Shuffle options A~D while keeping answerIndex accurate (skip position-dependent items)
    prepareQuestion(q) {
      const cloned = { ...q, domain: this.getDomain(q), options: [...q.options] };
      if (cloned.noShuffleOptions) return cloned;
      const joined = cloned.options.join(' ');
      if (/모두\s*(옳|맞|틀|해당)|위\s*보기|①|②|③|④/.test(joined)) {
        return cloned;
      }
      const indexed = cloned.options.map((text, idx) => ({ text, isCorrect: idx === cloned.answerIndex }));
      const shuffled = this.shuffleArray(indexed);
      cloned.options = shuffled.map((item) => item.text);
      cloned.answerIndex = shuffled.findIndex((item) => item.isCorrect);
      return cloned;
    }

    // Draw N questions prioritizing unseen IDs; automatically cycles seen pool when exhausted
    pickWithAntiRepeat(pool, count, seenSet, excludeSet = new Set()) {
      const available = pool.filter((q) => !excludeSet.has(q.id));
      const unseen = this.shuffleArray(available.filter((q) => !seenSet.has(q.id)));
      const seen = this.shuffleArray(available.filter((q) => seenSet.has(q.id)));
      const picked = [...unseen, ...seen].slice(0, count);
      picked.forEach((q) => excludeSet.add(q.id));
      return picked;
    }

    updateLobbyProgressUI() {
      const allQ = (this.data && this.data.questions) ? this.data.questions : [];
      const total = allQ.length;
      const totalEl = document.getElementById('lobbyTotalPoolText');
      if (totalEl) totalEl.textContent = `총 ${total}문항 정밀 데이터셋`;

      const seenIds = this.readJson(this.storageKeys.seen, []);
      const validSeenCount = Math.min(total, new Set(seenIds.filter((id) => allQ.some((q) => q.id === id))).size);
      const pct = total > 0 ? Math.round((validSeenCount / total) * 100) : 0;

      const countEl = document.getElementById('lpCountText');
      const fillEl = document.getElementById('lpBarFill');
      if (countEl) countEl.textContent = `${total}문항 중 ${validSeenCount}문항 학습 (${pct}%)`;
      if (fillEl) fillEl.style.width = `${pct}%`;

      const weakChip = document.getElementById('lpWeakChip');
      if (weakChip) {
        const stats = this.readJson(this.storageKeys.stats, {});
        const domains = ['강령', '윤리규범', '당헌', '당규'];
        let weakest = null;
        let lowestRate = 101;
        domains.forEach((d) => {
          const s = stats[d];
          if (s && s.total >= 2) {
            const rate = Math.round((s.correct / s.total) * 100);
            if (rate < lowestRate) {
              lowestRate = rate;
              weakest = { name: d, rate };
            }
          }
        });
        if (weakest) {
          weakChip.style.display = 'inline-flex';
          weakChip.textContent = `취약 영역: ${weakest.name} (${weakest.rate}%)`;
        } else {
          weakChip.style.display = 'none';
        }
      }
    }

    // --- Quiz Setup (4-Layer Stratified Randomization) ---
    startQuiz(mode) {
      this.currentMode = mode;
      const rawName = this.playerNameInput ? this.playerNameInput.value.trim() : '';
      this.playerName = rawName || '당원 동지';

      this.currentIndex = 0;
      this.score = 0;
      this.combo = 0;
      this.maxCombo = 0;
      this.userAnswers = [];
      this.currentLevelTier = 1;

      if (!this.data || !this.data.questions || this.data.questions.length === 0) {
        this.data = (typeof window !== 'undefined' && window.POLICY_QUIZ_DATA)
          || (typeof globalThis !== 'undefined' && globalThis.POLICY_QUIZ_DATA)
          || (typeof POLICY_QUIZ_DATA !== 'undefined' ? POLICY_QUIZ_DATA : {});
        if (this.renderCheatSheet) this.renderCheatSheet();
      }

      const allQ = (this.data && this.data.questions) ? this.data.questions : [];
      if (allQ.length === 0) {
        alert('퀴즈 데이터셋을 불러올 수 없습니다.');
        return;
      }

      const seenSet = new Set(this.readJson(this.storageKeys.seen, []));
      const excludeSet = new Set();
      let selected = [];

      if (mode === 'diagnostic') {
        // 20Q Diagnostic: Stratified 5 Lv1 + 5 Lv2 + 5 Lv3 + 5 Lv4 (unseen first)
        ['초급', '중급', '상급', '마스터'].forEach((lvl) => {
          const pool = allQ.filter((q) => q.level === lvl);
          selected.push(...this.pickWithAntiRepeat(pool, 5, seenSet, excludeSet));
        });
      } else if (mode === 'speed') {
        // 10Q Speed: Stratified 3 Lv1 + 3 Lv2 + 2 Lv3 + 2 Lv4, shuffled order
        const speedPlan = [
          ['초급', 3],
          ['중급', 3],
          ['상급', 2],
          ['마스터', 2]
        ];
        speedPlan.forEach(([lvl, cnt]) => {
          const pool = allQ.filter((q) => q.level === lvl);
          selected.push(...this.pickWithAntiRepeat(pool, cnt, seenSet, excludeSet));
        });
        selected = this.shuffleArray(selected);
      } else {
        // 15Q Practice: 4-domain balanced (강령3 + 윤리3 + 당헌5 + 당규4) + weakness boost
        const wrongIds = new Set(this.readJson(this.storageKeys.wrong, []));
        const wrongBoost = this.shuffleArray(allQ.filter((q) => wrongIds.has(q.id))).slice(0, 4);
        wrongBoost.forEach((q) => {
          selected.push(q);
          excludeSet.add(q.id);
        });

        const domainQuotas = { '강령': 3, '윤리규범': 3, '당헌': 5, '당규': 4 };
        selected.forEach((q) => {
          const d = this.getDomain(q);
          if (domainQuotas[d] > 0) domainQuotas[d]--;
        });

        Object.entries(domainQuotas).forEach(([domain, need]) => {
          if (need <= 0) return;
          const pool = allQ.filter((q) => this.getDomain(q) === domain);
          selected.push(...this.pickWithAntiRepeat(pool, need, seenSet, excludeSet));
        });

        if (selected.length < 15) {
          selected.push(...this.pickWithAntiRepeat(allQ, 15 - selected.length, seenSet, excludeSet));
        }
        selected = this.shuffleArray(selected).slice(0, 15);
      }

      this.activeQuestions = selected.map((q) => this.prepareQuestion(q));
      this.showView('arena');
      this.renderCurrentQuestion();
    }

    startRetryWrongQuiz() {
      if (!this.lastWrongQuestions || this.lastWrongQuestions.length === 0) {
        this.showView('lobby');
        return;
      }
      this.currentMode = 'retry_wrong';
      this.currentIndex = 0;
      this.score = 0;
      this.combo = 0;
      this.maxCombo = 0;
      this.userAnswers = [];
      this.currentLevelTier = 1;
      this.quizInProgress = true;
      this.activeQuestions = this.shuffleArray(this.lastWrongQuestions).map((q) => this.prepareQuestion(q));
      this.showView('arena');
      this.renderCurrentQuestion();
    }

    shuffleArray(arr) {
      const copy = [...arr];
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    }

    // --- Render Current Question ---
    renderCurrentQuestion() {
      const q = this.activeQuestions[this.currentIndex];
      if (!q) {
        this.finishQuiz();
        return;
      }

      // Check level-up in diagnostic mode
      const targetTier = this.getLevelTier(q.level);
      if (this.currentMode === 'diagnostic' && targetTier > this.currentLevelTier && this.currentIndex > 0) {
        this.showLevelUpModal(targetTier, q.level);
        this.currentLevelTier = targetTier;
      }

      // Status Bar
      const levelInfo = this.getLevelInfo(q.level);
      this.arenaLevelPill.innerHTML = `${levelInfo.icon} ${q.level} · ${levelInfo.badgeTitle}`;
      this.arenaLevelPill.style.background = levelInfo.badgeColor;

      // Progress bar
      const progressPct = ((this.currentIndex + 1) / this.activeQuestions.length) * 100;
      this.arenaProgressFill.style.width = `${progressPct}%`;
      this.arenaQNumber.textContent = `${this.currentIndex + 1} / ${this.activeQuestions.length}`;

      // Score & Combo
      this.arenaScoreChip.textContent = `점수: ${this.score}점`;
      if (this.combo >= 2) {
        this.arenaComboChip.style.display = 'inline-flex';
        this.arenaComboCount.textContent = `${this.combo}연속 정답! (+${this.combo * 5}보너스)`;
      } else {
        this.arenaComboChip.style.display = 'none';
      }

      // Question metadata & text
      this.arenaCategoryTag.textContent = q.category || '정강정책·당헌당규';
      this.arenaQuestionTitle.textContent = q.question;

      // Options
      const alphabet = ['A', 'B', 'C', 'D'];
      this.arenaOptionsList.innerHTML = q.options
        .map(
          (opt, idx) => `
        <button type="button" class="option-btn" data-opt-idx="${idx}">
          <span class="opt-badge">${alphabet[idx]}</span>
          <span class="opt-text">${opt}</span>
        </button>
      `
        )
        .join('');

      // Hide explanation drawer
      this.arenaExplanationDrawer.classList.remove('open');
      this.nextQuestionBtn.textContent =
        this.currentIndex === this.activeQuestions.length - 1 ? '최종 결과 및 인증서 보기 🏆' : '다음 문제로 이동 ➔';

      // Bind option clicks
      this.arenaOptionsList.querySelectorAll('.option-btn').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          const selectedIdx = parseInt(e.currentTarget.getAttribute('data-opt-idx'), 10);
          this.handleAnswerSelection(selectedIdx);
        });
      });
    }

    getLevelTier(levelName) {
      if (levelName === '초급') return 1;
      if (levelName === '중급') return 2;
      if (levelName === '상급') return 3;
      if (levelName === '마스터') return 4;
      return 1;
    }

    getLevelInfo(levelName) {
      const map = {
        초급: { icon: '🌱', badgeTitle: '새싹 당원', badgeColor: '#10B981' },
        중급: { icon: '🌿', badgeTitle: '핵심 당원', badgeColor: '#00A3E0' },
        상급: { icon: '🌳', badgeTitle: '정책 리더', badgeColor: '#004EA2' },
        마스터: { icon: '👑', badgeTitle: '민주 마스터', badgeColor: '#7C3AED' }
      };
      return map[levelName] || map['초급'];
    }

    showLevelUpModal(tier, levelName) {
      const info = this.getLevelInfo(levelName);
      this.levelUpBadge.textContent = info.icon;
      this.levelUpTitle.textContent = `축하합니다! ${levelName} [${info.badgeTitle}] 진입!`;
      this.levelUpDesc.textContent = `이전 단계를 훌륭하게 통과하셨습니다. 이제 더욱 심도 있는 ${levelName} 당헌당규 문제에 도전하세요!`;
      this.levelUpOverlay.classList.add('active');
      this.sound.playLevelUp();

      setTimeout(() => {
        this.levelUpOverlay.classList.remove('active');
      }, 1500);
    }

    handleAnswerSelection(selectedIdx) {
      const q = this.activeQuestions[this.currentIndex];
      const isCorrect = selectedIdx === q.answerIndex;

      // Disable all option buttons
      const buttons = this.arenaOptionsList.querySelectorAll('.option-btn');
      buttons.forEach((btn, idx) => {
        btn.disabled = true;
        if (idx === q.answerIndex) {
          btn.classList.add('correct');
        } else if (idx === selectedIdx && !isCorrect) {
          btn.classList.add('wrong');
        }
      });

      // Subtle haptic feedback on supported mobile devices
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        navigator.vibrate(isCorrect ? 15 : [25, 40, 25]);
      }

      // Score calculation (combo bonus = combo * 5)
      const basePoints = 100 / this.activeQuestions.length;
      if (isCorrect) {
        this.combo++;
        if (this.combo > this.maxCombo) this.maxCombo = this.combo;
        const comboBonus = this.combo >= 2 ? this.combo * 5 : 0;
        this.score += Math.round(basePoints + comboBonus);
        this.sound.playCorrect();
      } else {
        this.combo = 0;
        this.sound.playWrong();
      }

      // Reflect updated score and combo immediately
      if (this.arenaScoreChip) {
        this.arenaScoreChip.textContent = `점수: ${this.score}점`;
      }
      if (this.combo >= 2) {
        this.arenaComboChip.style.display = 'inline-flex';
        this.arenaComboCount.textContent = `${this.combo}연속 정답! (+${this.combo * 5}보너스)`;
      } else {
        this.arenaComboChip.style.display = 'none';
      }

      this.userAnswers.push({
        questionId: q.id,
        question: q.question,
        level: q.level,
        domain: this.getDomain(q),
        category: q.category,
        sourceRef: q.sourceRef || q.category,
        selectedIndex: selectedIdx,
        correctIndex: q.answerIndex,
        isCorrect: isCorrect,
        explanation: q.explanation,
        options: q.options
      });

      // Show explanation
      this.expHeader.className = `exp-header ${isCorrect ? 'correct' : 'wrong'}`;
      this.expHeader.innerHTML = isCorrect ? '🎉 정답입니다!' : '⚠️ 아쉽습니다. 정답을 확인하세요!';
      this.expBody.innerHTML = `
        <div style="margin-bottom: 8px;"><strong>정답:</strong> ${q.options[q.answerIndex]}</div>
        <div><strong>📖 해설 (2026.08.11 강령·당헌·당규 근거):</strong><br>${q.explanation}</div>
      `;
      this.arenaExplanationDrawer.classList.add('open');
      setTimeout(() => {
        if (this.arenaExplanationDrawer) {
          this.arenaExplanationDrawer.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      }, 120);
    }

    advanceNextQuestion() {
      this.currentIndex++;
      if (this.currentIndex < this.activeQuestions.length) {
        this.renderCurrentQuestion();
      } else {
        this.finishQuiz();
      }
    }

    // --- Quiz Finished & Certificate Generation ---
    finishQuiz() {
      this.quizInProgress = false;
      this.showView('result');
      fireConfetti();
      this.sound.playLevelUp();

      const totalCount = this.activeQuestions.length;
      const correctCount = this.userAnswers.filter((a) => a.isCorrect).length;
      const accuracyPct = Math.round((correctCount / totalCount) * 100);

      // Determine Final Grade
      let finalLevel = '초급';
      let finalBadgeTitle = '새싹 당원';
      let finalIcon = '🌱';
      let finalColor = '#10B981';

      if (accuracyPct >= 90) {
        finalLevel = '마스터';
        finalBadgeTitle = '민주 마스터';
        finalIcon = '👑';
        finalColor = '#7C3AED';
      } else if (accuracyPct >= 75) {
        finalLevel = '상급';
        finalBadgeTitle = '정책 리더';
        finalIcon = '🌳';
        finalColor = '#004EA2';
      } else if (accuracyPct >= 60) {
        finalLevel = '중급';
        finalBadgeTitle = '핵심 당원';
        finalIcon = '🌿';
        finalColor = '#00A3E0';
      }

      // Result card updates
      this.resultBadgeDisplay.textContent = finalIcon;
      this.resultBadgeDisplay.style.borderColor = finalColor;
      this.resultTitle.textContent = `${this.playerName} 동지, 축하합니다!`;
      this.resultSubtitle.textContent = `당신의 당헌당규 마스터 레벨은 [${finalBadgeTitle}] 입니다.`;
      this.resultScoreVal.textContent = `${this.score}점`;
      this.resultAccuracyVal.textContent = `${correctCount}/${totalCount} (${accuracyPct}%)`;
      this.resultComboVal.textContent = `${this.maxCombo}회`;

      // Certificate elements update
      const today = new Date();
      const dateStr = `${today.getFullYear()}년 ${today.getMonth() + 1}월 ${today.getDate()}일`;
      const randomCertId = 'MJE-' + today.getFullYear() + '-' + Math.floor(1000 + Math.random() * 9000);

      this.certRecipientName.textContent = this.playerName;
      this.certRankBadge.textContent = `${finalIcon} 최종 등급: ${finalBadgeTitle} (${finalLevel} 레벨 이수)`;
      this.certRankBadge.style.background = finalColor;
      this.certDateText.textContent = `발행일: ${dateStr}`;
      this.certIdText.textContent = `인증번호: ${randomCertId}`;

      this.lastCertMeta = {
        name: this.playerName,
        level: finalLevel,
        badgeTitle: finalBadgeTitle,
        icon: finalIcon,
        color: finalColor,
        dateStr,
        certId: randomCertId,
        score: this.score,
        accuracy: `${correctCount}/${totalCount} (${accuracyPct}%)`
      };

      // Persist seenIds, wrongIds & cumulative domain stats
      const seenSet = new Set(this.readJson(this.storageKeys.seen, []));
      const wrongSet = new Set(this.readJson(this.storageKeys.wrong, []));
      const cumStats = this.readJson(this.storageKeys.stats, {});

      this.userAnswers.forEach((ans) => {
        seenSet.add(ans.questionId);
        const d = ans.domain || '당헌';
        if (!cumStats[d]) cumStats[d] = { correct: 0, total: 0 };
        cumStats[d].total += 1;
        if (ans.isCorrect) {
          cumStats[d].correct += 1;
          wrongSet.delete(ans.questionId);
        } else {
          wrongSet.add(ans.questionId);
        }
      });

      this.writeJson(this.storageKeys.seen, Array.from(seenSet));
      this.writeJson(this.storageKeys.wrong, Array.from(wrongSet));
      this.writeJson(this.storageKeys.stats, cumStats);
      this.updateLobbyProgressUI();

      // Render 4-domain accuracy bars for this session
      const domainGrid = document.getElementById('domainBarsGrid');
      const domainSub = document.getElementById('domainAccuracySub');
      if (domainGrid) {
        const domains = ['강령', '윤리규범', '당헌', '당규'];
        const sessionStats = {};
        domains.forEach((d) => (sessionStats[d] = { correct: 0, total: 0 }));
        this.userAnswers.forEach((a) => {
          const d = a.domain || '당헌';
          if (!sessionStats[d]) sessionStats[d] = { correct: 0, total: 0 };
          sessionStats[d].total++;
          if (a.isCorrect) sessionStats[d].correct++;
        });
        if (domainSub) {
          domainSub.textContent = `이번 회차 ${totalCount}문항 기준`;
        }
        domainGrid.innerHTML = domains
          .map((d) => {
            const s = sessionStats[d];
            if (s.total === 0) {
              return `
                <div class="domain-bar-item">
                  <div class="domain-bar-head">
                    <span>${d}</span>
                    <span class="domain-bar-score" style="color: #94A3B8;">미출제</span>
                  </div>
                  <div class="domain-bar-track">
                    <div class="domain-bar-fill empty" style="width: 0%;"></div>
                  </div>
                </div>
              `;
            }
            const pct = Math.round((s.correct / s.total) * 100);
            const cls = pct >= 80 ? 'high' : pct >= 60 ? 'mid' : 'low';
            const color = pct >= 80 ? '#059669' : pct >= 60 ? '#004EA2' : '#DC2626';
            return `
              <div class="domain-bar-item">
                <div class="domain-bar-head">
                  <span>${d}</span>
                  <span class="domain-bar-score" style="color: ${color};">${s.correct}/${s.total} (${pct}%)</span>
                </div>
                <div class="domain-bar-track">
                  <div class="domain-bar-fill ${cls}" style="width: ${pct}%;"></div>
                </div>
              </div>
            `;
          })
          .join('');
      }

      // Prepare Retry Wrong Only button & snapshot
      const wrongItems = this.userAnswers.filter((a) => !a.isCorrect);
      const wrongIdSet = new Set(wrongItems.map((w) => w.questionId));
      this.lastWrongQuestions = this.activeQuestions.filter((q) => wrongIdSet.has(q.id));

      const retryWrongBtn = document.getElementById('retryWrongBtn');
      if (retryWrongBtn) {
        if (wrongItems.length > 0) {
          retryWrongBtn.style.display = 'inline-flex';
          retryWrongBtn.textContent = `🎯 이번 오답 ${wrongItems.length}문항만 다시 풀기`;
        } else {
          retryWrongBtn.style.display = 'none';
        }
      }
      if (wrongItems.length === 0) {
        this.reviewNotesList.innerHTML = `
          <div style="text-align: center; padding: 24px; color: #059669; font-weight: 800;">
            🌟 모든 문제를 완벽하게 맞히셨습니다! 진정한 민주 마스터이십니다.
          </div>
        `;
      } else {
        this.reviewNotesList.innerHTML = wrongItems
          .map(
            (item, idx) => `
          <details class="review-q-item wrong-border"${idx === 0 ? ' open' : ''}>
            <summary class="review-q-summary">
              <span>Q${idx + 1}. [${item.category}] ${item.question}</span>
            </summary>
            <div class="review-q-body">
              <div class="review-q-ans">✅ 정답: ${item.options[item.correctIndex]} (내가 고른 답: ${item.options[item.selectedIndex]})</div>
              <div class="review-q-exp">📖 근거 해설: ${item.explanation}</div>
            </div>
          </details>
        `
          )
          .join('');
      }
    }

    downloadCertificatePng() {
      const meta = this.lastCertMeta || {
        name: this.playerName || '당원 동지',
        level: '초급',
        badgeTitle: '새싹 당원',
        icon: '🌱',
        color: '#10B981',
        dateStr: this.certDateText ? this.certDateText.textContent.replace(/^발행일:\s*/, '') : '',
        certId: this.certIdText ? this.certIdText.textContent.replace(/^인증번호:\s*/, '') : 'MJE-2026',
        score: this.score,
        accuracy: ''
      };

      const canvas = document.createElement('canvas');
      const W = 1200;
      const H = 850;
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext('2d');

      // Background gradient
      const bg = ctx.createRadialGradient(W / 2, H / 2, 60, W / 2, H / 2, 680);
      bg.addColorStop(0, '#FFFFFF');
      bg.addColorStop(1, '#EEF5FF');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Outer gradient border
      const borderGrad = ctx.createLinearGradient(0, 0, W, H);
      borderGrad.addColorStop(0, '#0A192F');
      borderGrad.addColorStop(0.5, '#004EA2');
      borderGrad.addColorStop(1, '#00A3E0');
      ctx.lineWidth = 22;
      ctx.strokeStyle = borderGrad;
      ctx.strokeRect(20, 20, W - 40, H - 40);

      // Inner hairline border
      ctx.lineWidth = 2;
      ctx.strokeStyle = 'rgba(0, 78, 162, 0.25)';
      ctx.strokeRect(46, 46, W - 92, H - 92);

      const fontStack = 'Pretendard, "Malgun Gothic", "Apple SD Gothic Neo", sans-serif';
      ctx.textAlign = 'center';

      // Top subtitle
      ctx.fillStyle = '#004EA2';
      ctx.font = `800 20px ${fontStack}`;
      ctx.fillText('DEMOCRATIC PARTY OF KOREA · EDUCATION & TRAINING INSTITUTE', W / 2, 128);

      // Main title
      ctx.fillStyle = '#0A192F';
      ctx.font = `900 58px ${fontStack}`;
      ctx.fillText('마 스 터 인 증 서', W / 2, 212);

      ctx.strokeStyle = '#0A192F';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(W / 2 - 210, 232);
      ctx.lineTo(W / 2 + 210, 232);
      ctx.stroke();

      // Recipient label + name
      ctx.fillStyle = '#475569';
      ctx.font = `600 22px ${fontStack}`;
      ctx.fillText('도전자 성명', W / 2, 294);

      ctx.fillStyle = '#004EA2';
      ctx.font = `900 48px ${fontStack}`;
      ctx.fillText(meta.name, W / 2, 356);

      // Rank pill badge
      const pillText = `${meta.icon} 최종 등급: ${meta.badgeTitle} (${meta.level} 레벨 이수)`;
      ctx.font = `800 24px ${fontStack}`;
      const pillW = Math.min(820, ctx.measureText(pillText).width + 64);
      const pillH = 54;
      const pillX = (W - pillW) / 2;
      const pillY = 390;
      ctx.fillStyle = meta.color || '#004EA2';
      ctx.beginPath();
      ctx.roundRect(pillX, pillY, pillW, pillH, 27);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(pillText, W / 2, pillY + 35);

      // Statement lines
      ctx.fillStyle = '#1E293B';
      ctx.font = `600 25px ${fontStack}`;
      const lines = [
        '위 사람은 더불어민주당의 강령·당헌·당규(2026.08.11 최신 개정판)에 대한',
        '깊은 정책적 이해와 민주당원으로서의 드높은 주권 의식을 갖추고',
        '실시된 공식 퀴즈 챌린지 전 과정을 우수한 성적으로 수료하였으므로',
        '본 디지털 인증서를 수여합니다.'
      ];
      lines.forEach((line, idx) => {
        ctx.fillText(line, W / 2, 502 + idx * 40);
      });

      // Divider
      ctx.strokeStyle = '#CBD5E1';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(96, 668);
      ctx.lineTo(W - 96, 668);
      ctx.stroke();

      // Footer left: date & ID
      ctx.textAlign = 'left';
      ctx.fillStyle = '#475569';
      ctx.font = `700 22px ${fontStack}`;
      ctx.fillText(`발행일: ${meta.dateStr}`, 104, 722);
      ctx.fillStyle = '#94A3B8';
      ctx.font = `600 18px ${fontStack}`;
      ctx.fillText(`인증번호: ${meta.certId}`, 104, 756);

      // Footer right: issuer
      ctx.textAlign = 'right';
      ctx.fillStyle = '#0A192F';
      ctx.font = `900 26px ${fontStack}`;
      ctx.fillText('더불어민주당 교육연수원 부원장 정우진', W - 208, 726);
      ctx.fillStyle = '#475569';
      ctx.font = `700 20px ${fontStack}`;
      ctx.fillText('울산광역시당 교육연수위원회', W - 208, 758);

      // Red seal stamp
      ctx.save();
      ctx.translate(W - 140, 732);
      ctx.rotate((-8 * Math.PI) / 180);
      ctx.strokeStyle = 'rgba(220, 38, 38, 0.88)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(-42, -42, 84, 84, 10);
      ctx.stroke();
      ctx.fillStyle = 'rgba(220, 38, 38, 0.9)';
      ctx.textAlign = 'center';
      ctx.font = `900 20px ${fontStack}`;
      ctx.fillText('교육연수', 0, -6);
      ctx.fillText('부원장인', 0, 22);
      ctx.restore();

      // Trigger download
      const safeName = (meta.name || 'member').replace(/[^a-zA-Z0-9가-힣_-]/g, '_');
      const fileName = `민주퀴즈_인증서_${safeName}_${meta.certId}.png`;

      const link = document.createElement('a');
      link.download = fileName;
      link.href = canvas.toDataURL('image/png');
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  }

  // Auto initialize on DOM ready
  document.addEventListener('DOMContentLoaded', () => {
    window.policyQuizApp = new PolicyQuizApp();
  });
})();
