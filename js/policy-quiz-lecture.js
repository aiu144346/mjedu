/**
 * 깨어있는 당원의 힘! 정강·당헌·당규 퀴즈 챌린지 — 인터랙티브 모션 강의 슬라이드 엔진
 * 기획·제작: 울산광역시당 교육연수위원회 · 정우진 위원장
 */
(function () {
  'use strict';

  const slides = Array.from(document.querySelectorAll('.slide'));
  const totalSlides = slides.length;
  let currentIndex = 0;

  const btnPrev = document.getElementById('btnPrev');
  const btnNext = document.getElementById('btnNext');
  const slideCounter = document.getElementById('slideCounter');
  const progressFill = document.getElementById('progressFill');
  const modulePills = Array.from(document.querySelectorAll('.module-pill'));

  const modalOverview = document.getElementById('modalOverview');
  const overviewGrid = document.getElementById('overviewGrid');
  const modalQr = document.getElementById('modalQr');
  const speakerNotesDrawer = document.getElementById('speakerNotesDrawer');
  const speakerNotesText = document.getElementById('speakerNotesText');
  const btnToggleNotes = document.getElementById('btnToggleNotes');
  const btnToggleSound = document.getElementById('btnToggleSound');

  /* ==========================================================================
     1. Web Audio API 사운드 컨트롤러 (외부 파일 불필요)
     ========================================================================== */
  class SoundFX {
    constructor() {
      this.enabled = true;
      this.ctx = null;
    }
    init() {
      if (!this.ctx && (window.AudioContext || window.webkitAudioContext)) {
        this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
    }
    tone(freq, duration, type = 'sine', vol = 0.12, delay = 0) {
      if (!this.enabled) return;
      this.init();
      if (!this.ctx) return;
      const now = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(vol, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }
    click() { this.tone(620, 0.07, 'sine', 0.08); }
    flip() { this.tone(420, 0.08, 'triangle', 0.1); this.tone(560, 0.09, 'triangle', 0.08, 0.05); }
    tick() { this.tone(880, 0.06, 'square', 0.05); }
    correct() {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => this.tone(f, 0.28, 'sine', 0.13, i * 0.07));
    }
    wrong() {
      this.tone(200, 0.22, 'sawtooth', 0.1);
      this.tone(145, 0.28, 'sawtooth', 0.1, 0.12);
    }
    levelUp() {
      [440, 554.37, 659.25, 880].forEach((f, i) => this.tone(f, 0.35, 'triangle', 0.15, i * 0.08));
    }
  }
  const sfx = new SoundFX();

  /* ==========================================================================
     2. Canvas 컨페티 파티클 엔진
     ========================================================================== */
  function fireConfetti(count = 100) {
    const canvas = document.getElementById('confettiCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const colors = ['#004EA2', '#00A3E0', '#38BDF8', '#10B981', '#F59E0B', '#A78BFA', '#F43F5E'];
    const particles = Array.from({ length: count }, () => ({
      x: canvas.width * (0.3 + Math.random() * 0.4),
      y: canvas.height * 0.45,
      w: Math.random() * 9 + 5,
      h: Math.random() * 7 + 4,
      color: colors[Math.floor(Math.random() * colors.length)],
      vx: (Math.random() - 0.5) * 18,
      vy: (Math.random() - 0.78) * 17,
      rot: Math.random() * 360,
      vr: (Math.random() - 0.5) * 12,
      life: 1,
      decay: Math.random() * 0.012 + 0.008
    }));

    function frame() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let alive = false;
      particles.forEach((p) => {
        if (p.life <= 0) return;
        alive = true;
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.36;
        p.vx *= 0.985;
        p.rot += p.vr;
        p.life -= p.decay;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rot * Math.PI) / 180);
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      });
      if (alive) requestAnimationFrame(frame);
      else ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    requestAnimationFrame(frame);
  }

  /* ==========================================================================
     3. 슬라이드 전환 & 상태 관리
     ========================================================================== */
  function pad2(n) { return String(n).padStart(2, '0'); }

  function runSlideAnimations(slideEl) {
    // 숫자 카운트업
    slideEl.querySelectorAll('[data-countup]').forEach((el) => {
      const target = Number(el.dataset.countup || 0);
      const suffix = el.dataset.suffix || '';
      const duration = 850;
      const start = performance.now();
      function step(now) {
        const progress = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = `${Math.round(target * eased)}${suffix}`;
        if (progress < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    });

    // S08 게이지 진입 시 활성화
    if (slideEl.querySelector('#recallGaugeCircle')) {
      const activeTab = slideEl.querySelector('.recall-tab.active');
      if (activeTab) updateRecallGauge(Number(activeTab.dataset.pct));
    }
  }

  function updateUI(prevIdx) {
    slides.forEach((slide, idx) => {
      slide.classList.remove('active', 'prev-out');
      if (idx === currentIndex) {
        slide.classList.add('active');
        slide.scrollTop = 0;
        runSlideAnimations(slide);
      } else if (typeof prevIdx === 'number' && idx === prevIdx && prevIdx < currentIndex) {
        slide.classList.add('prev-out');
      }
    });

    const num = currentIndex + 1;
    slideCounter.textContent = `${pad2(num)} / ${pad2(totalSlides)}`;
    progressFill.style.width = `${(num / totalSlides) * 100}%`;
    btnPrev.disabled = currentIndex === 0;
    btnNext.disabled = currentIndex === totalSlides - 1;

    const mod = slides[currentIndex].dataset.module || 'intro';
    modulePills.forEach((pill) => {
      pill.classList.toggle('active', pill.dataset.targetModule === mod);
    });

    if (speakerNotesText) {
      speakerNotesText.textContent = slides[currentIndex].dataset.notes || '이 슬라이드의 발표자 대본이 없습니다.';
    }

    if (window.history && window.history.replaceState) {
      window.history.replaceState(null, '', `#slide-${num}`);
    }
  }

  function goToSlide(index) {
    const clamped = Math.max(0, Math.min(totalSlides - 1, index));
    if (clamped === currentIndex) return;
    const prev = currentIndex;
    currentIndex = clamped;
    updateUI(prev);
  }

  function nextSlide() { if (currentIndex < totalSlides - 1) goToSlide(currentIndex + 1); }
  function prevSlide() { if (currentIndex > 0) goToSlide(currentIndex - 1); }

  btnPrev.addEventListener('click', prevSlide);
  btnNext.addEventListener('click', nextSlide);

  modulePills.forEach((pill) => {
    pill.addEventListener('click', () => {
      sfx.click();
      goToSlide(Number(pill.dataset.startSlide || 0));
    });
  });

  /* ==========================================================================
     4. 모달(목차/QR), 대본, 음소거, 컨페티, 전체화면, PDF 인쇄
     ========================================================================== */
  function closeAllModals() {
    [modalOverview, modalQr].forEach((m) => m && m.classList.remove('open'));
  }

  function openOverview() {
    closeAllModals();
    overviewGrid.innerHTML = slides.map((s, idx) => `
      <button type="button" class="overview-item ${idx === currentIndex ? 'current' : ''}" data-jump="${idx}">
        <div class="overview-num">SLIDE ${pad2(idx + 1)} · ${s.dataset.kicker || ''}</div>
        <div class="overview-title">${s.dataset.title || ''}</div>
      </button>
    `).join('');
    overviewGrid.querySelectorAll('.overview-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        sfx.click();
        goToSlide(Number(btn.dataset.jump));
        closeAllModals();
      });
    });
    modalOverview.classList.add('open');
  }

  document.getElementById('btnOpenOverview').addEventListener('click', openOverview);
  document.getElementById('btnOpenQrModal').addEventListener('click', () => {
    closeAllModals();
    modalQr.classList.add('open');
  });

  document.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', closeAllModals);
  });
  [modalOverview, modalQr].forEach((m) => {
    if (m) m.addEventListener('click', (e) => { if (e.target === m) closeAllModals(); });
  });

  function toggleNotes() {
    const isOpen = speakerNotesDrawer.classList.toggle('open');
    btnToggleNotes.classList.toggle('active', isOpen);
  }
  btnToggleNotes.addEventListener('click', toggleNotes);
  document.getElementById('btnCloseNotes').addEventListener('click', toggleNotes);

  btnToggleSound.addEventListener('click', () => {
    sfx.enabled = !sfx.enabled;
    btnToggleSound.textContent = sfx.enabled ? '🔊' : '🔇';
    btnToggleSound.classList.toggle('active', sfx.enabled);
  });

  document.getElementById('btnFireConfetti').addEventListener('click', () => {
    sfx.levelUp();
    fireConfetti(120);
  });
  const btnFinaleConfetti = document.getElementById('btnFinaleConfetti');
  if (btnFinaleConfetti) {
    btnFinaleConfetti.addEventListener('click', () => {
      sfx.levelUp();
      fireConfetti(150);
    });
  }

  document.getElementById('btnPrintDeck').addEventListener('click', () => window.print());
  document.getElementById('btnFullscreen').addEventListener('click', () => {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
    else document.exitFullscreen?.();
  });

  /* ==========================================================================
     5. 3D 틸트 모션 ([data-tilt]) & 스텝 카드 선택
     ========================================================================== */
  document.querySelectorAll('[data-tilt]').forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `rotateY(${x * 14}deg) rotateX(${-y * 14}deg) scale(1.02)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = 'rotateY(0deg) rotateX(0deg) scale(1)';
    });
  });

  document.querySelectorAll('.step-card').forEach((card) => {
    if (card.style.cursor === 'default') return;
    card.addEventListener('click', () => {
      sfx.click();
      card.parentElement.querySelectorAll('.step-card').forEach((c) => c.classList.remove('selected'));
      card.classList.add('selected');
    });
  });

  /* ==========================================================================
     6. S04: 7대 역사정신 인터랙티브 타임라인
     ========================================================================== */
  const HISTORY_ITEMS = [
    { num: '01', year: '1919', name: '임시정부', title: '대한민국임시정부 자주독립정신', desc: '대한민국 헌법과 민주공화국의 뿌리인 임시정부의 자주독립·국민주권 정신을 계승합니다.' },
    { num: '02', year: '1960', name: '4·19혁명', title: '4·19혁명 민주주의 정신', desc: '불의와 독재에 항거하여 자유와 민주주의를 지켜낸 학생·시민 혁명 정신을 계승합니다.' },
    { num: '03', year: '1979', name: '부마항쟁', title: '부마민주항쟁 항거 정신', desc: '유신독재의 폭정에 분연히 맞서 싸운 부산·마산 시민의 민주항쟁 정신을 계승합니다.' },
    { num: '04', year: '1980', name: '5·18운동', title: '5·18민주화운동 대동정신', desc: '군부 독재에 맞서 인권과 민주주의, 공동체 연대를 지켜낸 광주 시민의 숭고한 정신을 계승합니다.' },
    { num: '05', year: '1987', name: '6·10항쟁', title: '6·10민주항쟁 호헌철폐 정신', desc: '대통령 직선제 개헌과 헌정 민주주의를 쟁취한 범국민 민주항쟁 정신을 계승합니다.' },
    { num: '06', year: '2016', name: '촛불혁명', title: '평화적 촛불혁명 정신', desc: '국정농단을 평화로운 시민의 힘으로 심판하고 국민주권의 새 시대를 연 촛불혁명 정신을 계승합니다.' },
    { num: '07', year: '2024', name: '빛의 혁명', title: '국민주권 회복의 빛의 혁명 (최신 개정)', desc: '헌정질서 수호와 국민주권 회복을 이끌어낸 위대한 시민 연대, ‘빛의 혁명’ 정신을 강령 전문에 새롭게 계승했습니다.' }
  ];
  let historyIdx = 0;

  function renderHistory(idx) {
    historyIdx = idx % HISTORY_ITEMS.length;
    const timeline = document.getElementById('historyTimeline');
    if (!timeline) return;

    timeline.innerHTML = HISTORY_ITEMS.map((item, i) => `
      <button type="button" class="history-node ${i === historyIdx ? 'active' : ''}" data-hidx="${i}">
        <div class="history-year">${item.year}</div>
        <div class="history-name">${item.name}</div>
      </button>
    `).join('');

    timeline.querySelectorAll('.history-node').forEach((btn) => {
      btn.addEventListener('click', () => {
        sfx.click();
        renderHistory(Number(btn.dataset.hidx));
      });
    });

    const cur = HISTORY_ITEMS[historyIdx];
    const stage = document.getElementById('historyDetailStage');
    stage.style.animation = 'none';
    void stage.offsetWidth;
    stage.style.animation = 'fadeSlideUp 0.35s var(--ease-spring)';
    document.getElementById('historyBigNum').innerHTML = `<span>${cur.num}</span>${cur.year}`;
    document.getElementById('historyStageSub').textContent = `강령 전문 제${historyIdx + 1}계승 정신 (${cur.year})`;
    document.getElementById('historyStageTitle').textContent = cur.title;
    document.getElementById('historyStageDesc').textContent = cur.desc;
  }
  renderHistory(0);
  const btnNextHistory = document.getElementById('btnNextHistory');
  if (btnNextHistory) {
    btnNextHistory.addEventListener('click', () => {
      sfx.click();
      renderHistory(historyIdx + 1);
    });
  }

  /* ==========================================================================
     7. S05: 5대 핵심가치 3D 플립 카드
     ========================================================================== */
  const flipCards = Array.from(document.querySelectorAll('.flip-card'));
  flipCards.forEach((card) => {
    card.addEventListener('click', () => {
      sfx.flip();
      card.classList.toggle('flipped');
    });
  });

  const btnFlipAllValues = document.getElementById('btnFlipAllValues');
  if (btnFlipAllValues) {
    btnFlipAllValues.addEventListener('click', () => {
      sfx.flip();
      const anyUnflipped = flipCards.some((c) => !c.classList.contains('flipped'));
      flipCards.forEach((c, idx) => {
        setTimeout(() => c.classList.toggle('flipped', anyUnflipped), idx * 70);
      });
    });
  }

  /* ==========================================================================
     8. S07 & S12: 현장 라이브 미니 퀴즈 위젯 (POLICY_QUIZ_DATA 4문항 연동)
     ========================================================================== */
  function initLiveQuiz(containerId) {
    const container = document.getElementById(containerId);
    if (!container || typeof POLICY_QUIZ_DATA === 'undefined') return;

    const defaultIds = (container.dataset.quizIds || '').split(',').map(Number);
    const allQuestions = POLICY_QUIZ_DATA.questions || [];
    const activeQuestions = defaultIds.map((id) => allQuestions.find((q) => q.id === id)).filter(Boolean);
    if (!activeQuestions.length) return;

    let tabIdx = 0;
    let timerInterval = null;
    let remainSec = 15;
    let answered = false;

    function stopTimer() {
      if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
      }
    }

    function render() {
      stopTimer();
      remainSec = 15;
      answered = false;
      const q = activeQuestions[tabIdx];
      const labels = ['A', 'B', 'C', 'D'];

      container.innerHTML = `
        <div class="lq-top-bar">
          <div class="lq-tabs">
            ${activeQuestions.map((item, i) => `
              <button type="button" class="lq-tab-btn ${i === tabIdx ? 'active' : ''}" data-lq-tab="${i}">
                ${item.level} 대표 문항 (#${item.id})
              </button>
            `).join('')}
          </div>
          <div class="lq-controls">
            <button type="button" class="lq-timer-ring" data-lq-timer>⏱️ 15초 시작</button>
            <button type="button" class="tool-btn" data-lq-swap title="같은 레벨의 다른 문항으로 교체">🎲 다른 문항</button>
            <button type="button" class="tool-btn" data-lq-reset>↺ 초기화</button>
          </div>
        </div>

        <div class="lq-category">📌 [${q.level}] ${q.category}</div>
        <div class="lq-question">${q.question}</div>

        <div class="lq-options">
          ${q.options.map((opt, idx) => `
            <button type="button" class="lq-opt-btn" data-opt-idx="${idx}">
              <span class="lq-opt-label">${labels[idx]}</span>
              <span>${opt}</span>
            </button>
          `).join('')}
        </div>

        <div class="lq-explanation" data-lq-exp></div>
      `;

      // 탭 전환
      container.querySelectorAll('[data-lq-tab]').forEach((btn) => {
        btn.addEventListener('click', () => {
          sfx.click();
          tabIdx = Number(btn.dataset.lqTab);
          render();
        });
      });

      // 15초 카운트다운 타이머
      const timerBtn = container.querySelector('[data-lq-timer]');
      timerBtn.addEventListener('click', () => {
        if (timerInterval) {
          stopTimer();
          timerBtn.textContent = `⏸️ ${remainSec}초 (재개)`;
          return;
        }
        if (remainSec <= 0) remainSec = 15;
        timerBtn.textContent = `⏱️ ${remainSec}초`;
        timerInterval = setInterval(() => {
          remainSec -= 1;
          timerBtn.textContent = remainSec > 0 ? `⏱️ ${remainSec}초` : '⏰ 시간 종료!';
          timerBtn.classList.toggle('danger', remainSec <= 5);
          if (remainSec <= 5 && remainSec > 0) sfx.tick();
          if (remainSec <= 0) {
            stopTimer();
            sfx.wrong();
          }
        }, 1000);
      });

      // 같은 레벨 랜덤 교체
      container.querySelector('[data-lq-swap]').addEventListener('click', () => {
        sfx.click();
        const sameLevel = allQuestions.filter((item) => item.level === q.level && item.id !== q.id);
        if (sameLevel.length) {
          activeQuestions[tabIdx] = sameLevel[Math.floor(Math.random() * sameLevel.length)];
          render();
        }
      });

      // 초기화
      container.querySelector('[data-lq-reset]').addEventListener('click', () => {
        sfx.click();
        render();
      });

      // 보기 클릭
      const optBtns = Array.from(container.querySelectorAll('[data-opt-idx]'));
      const expBox = container.querySelector('[data-lq-exp]');
      optBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          if (answered) return;
          answered = true;
          stopTimer();
          const chosen = Number(btn.dataset.optIdx);
          const isCorrect = chosen === q.answerIndex;

          optBtns.forEach((b, i) => {
            b.disabled = true;
            if (i === q.answerIndex) b.classList.add('correct');
            else if (i === chosen && !isCorrect) b.classList.add('wrong');
          });

          if (isCorrect) {
            sfx.correct();
            fireConfetti(90);
          } else {
            sfx.wrong();
          }

          expBox.innerHTML = `
            <strong style="display:block; margin-bottom:6px; font-size:1rem; color:${isCorrect ? '#6EE7B7' : '#FCA5A5'};">
              ${isCorrect ? '🎉 정답입니다! 훌륭합니다!' : `💡 아쉽습니다! 정답은 [${labels[q.answerIndex]}]번입니다.`}
            </strong>
            ${q.explanation}
          `;
          expBox.classList.add('show');
        });
      });
    }

    render();
  }
  initLiveQuiz('liveQuizRound1');
  initLiveQuiz('liveQuizRound2');

  /* ==========================================================================
     9. S08: 당원소환제 원형 게이지 시뮬레이터
     ========================================================================== */
  const CIRCUMFERENCE = 2 * Math.PI * 90; // r=90 -> 565.48
  function updateRecallGauge(pct) {
    const circle = document.getElementById('recallGaugeCircle');
    const pctEl = document.getElementById('recallGaugePct');
    if (!circle || !pctEl) return;
    const offset = CIRCUMFERENCE * (1 - pct / 100);
    circle.style.strokeDashoffset = offset.toFixed(2);
    pctEl.textContent = `${pct}%`;
  }

  document.querySelectorAll('.recall-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      sfx.click();
      document.querySelectorAll('.recall-tab').forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      const pct = Number(tab.dataset.pct);
      updateRecallGauge(pct);
      document.getElementById('recallGaugeLabel').textContent = tab.dataset.label;
      document.getElementById('recallGaugeNote').textContent = tab.dataset.note;
    });
  });

  /* ==========================================================================
     10. S09: 대의·의결기구 피라미드
     ========================================================================== */
  const ORG_DETAILS = {
    national: {
      title: '👑 전국당원대회 (최고 대의기관)',
      badge: '당헌 제14조~제18조 · 2024.06.17 명칭 개정',
      points: [
        '종전 ‘전국대의원대회’에서 당원주권 강화를 위해 ‘전국당원대회’로 명칭을 개정했습니다.',
        '강령과 당헌의 채택·개정, 당대표 및 최고위원 선출 등 당의 최고 의결 권한을 가집니다.',
        '임시전국당원대회는 당무위원회 의결 또는 전국대의원 3분의 1 이상 요구 시 의장이 2개월 이내 소집합니다.'
      ]
    },
    central: {
      title: '🏛️ 중앙위원회 (전국당원대회 수임기관)',
      badge: '당헌 제20조~제21조 · 제25조의3',
      points: [
        '전국당원대회 폐회 중 그 권한을 위임받아 당헌 개정안 의결 등 핵심 사항을 결정합니다.',
        '당대표·최고위원 과반 궐위 등 비상상황 발생 시 <strong>비상대책위원회(비대위) 구성 및 비대위원장 인선</strong>을 의결하는 핵심 기구입니다.',
        '당의 주요 정책·예산·결산 및 비례대표 공천 순위 확정 등 중요 안건을 심의·의결합니다.'
      ]
    },
    affairs: {
      title: '📋 당무위원회 (당무 심의·의결기관)',
      badge: '당헌 제22조~제23조',
      points: [
        '당규의 제정·개정 및 폐지, 당헌·당규의 유권해석 권한을 가집니다.',
        '중앙위원회 소집 요구 및 주요 당직자 인준, 시·도당 창당 승인 등 실질적 당무 운영을 총괄합니다.',
        '재적위원 과반수 출석과 출석위원 과반수 찬성으로 의결합니다.'
      ]
    },
    supreme: {
      title: '⚡ 최고위원회 (상설 최고 집행기관)',
      badge: '당헌 제24조~제25조',
      points: [
        '당대표, 원내대표, 선출직·지명직 최고위원으로 구성되는 일상적 최고 지도부입니다.',
        '당의 주요 현안 대응, 전략 수립, 당무 집행 및 각종 위원회 설치를 신속히 결정합니다.',
        '당대표·최고위원 선출 시 대의원·권리당원 70% + 국민여론조사 30%를 반영합니다.'
      ]
    }
  };

  function renderOrgDetail(key) {
    const info = ORG_DETAILS[key];
    const card = document.getElementById('pyramidDetailCard');
    if (!info || !card) return;
    card.style.animation = 'none';
    void card.offsetWidth;
    card.style.animation = 'fadeSlideUp 0.3s var(--ease-spring)';
    card.innerHTML = `
      <span class="step-badge">${info.badge}</span>
      <h3>${info.title}</h3>
      <ul>${info.points.map((p) => `<li>${p}</li>`).join('')}</ul>
    `;
  }
  renderOrgDetail('national');

  document.querySelectorAll('.pyramid-tier').forEach((btn) => {
    btn.addEventListener('click', () => {
      sfx.click();
      document.querySelectorAll('.pyramid-tier').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      renderOrgDetail(btn.dataset.org);
    });
  });

  /* ==========================================================================
     11. S11: 공천 평가 감산율 인터랙티브 계산기
     ========================================================================== */
  document.querySelectorAll('.penalty-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      sfx.click();
      document.querySelectorAll('.penalty-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      const rate = Number(btn.dataset.rate || 0);
      const finalScore = 100 - rate;
      const scoreEl = document.getElementById('calcFinalScore');
      scoreEl.textContent = `${finalScore}점`;
      scoreEl.classList.remove('warn', 'danger');
      if (rate >= 25) scoreEl.classList.add('danger');
      else if (rate > 0) scoreEl.classList.add('warn');

      document.getElementById('calcPenaltyBadge').textContent = `적용 감산율: ${rate > 0 ? `-${rate}%` : '0%'}`;
      document.getElementById('calcPenaltyDesc').textContent = btn.dataset.desc || '';
    });
  });

  /* ==========================================================================
     12. S13: 4단계 레벨 진화 시뮬레이터
     ========================================================================== */
  const LEVEL_ICONS = ['🌱', '🌿', '🌳', '👑'];
  document.querySelectorAll('.level-sim-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      sfx.levelUp();
      const idx = Number(btn.dataset.tier || 0);
      document.querySelectorAll('.level-sim-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      const lv = (typeof POLICY_QUIZ_DATA !== 'undefined' && POLICY_QUIZ_DATA.levels[idx]) || null;
      if (!lv) return;

      const orb = document.getElementById('levelEmblemOrb');
      orb.style.transform = 'scale(0.8) rotate(-18deg)';
      setTimeout(() => {
        orb.textContent = LEVEL_ICONS[idx];
        orb.style.background = lv.bgGradient;
        orb.style.transform = 'scale(1.08) rotate(0deg)';
      }, 120);

      document.getElementById('levelSimKicker').textContent = `TIER ${lv.tier} · ${lv.level} 단계`;
      document.getElementById('levelSimTitle').textContent = lv.badgeTitle;
      document.getElementById('levelSimDesc').textContent = lv.description;

      if (idx === 3) fireConfetti(70);
    });
  });

  /* ==========================================================================
     13. S14: 현장 10분 실전 챌린지 타이머 & URL 복사
     ========================================================================== */
  let challengeSec = 600;
  let challengeTimer = null;
  const challengeDisplay = document.getElementById('challengeTimerDisplay');

  function updateChallengeDisplay() {
    if (!challengeDisplay) return;
    const m = Math.floor(challengeSec / 60);
    const s = challengeSec % 60;
    challengeDisplay.textContent = `${pad2(m)}:${pad2(s)}`;
    challengeDisplay.style.color = challengeSec <= 30 ? '#F87171' : '#7DD3FC';
  }

  const btnTimerStart = document.getElementById('btnTimerStart');
  if (btnTimerStart) {
    btnTimerStart.addEventListener('click', () => {
      sfx.click();
      if (challengeTimer) {
        clearInterval(challengeTimer);
        challengeTimer = null;
        btnTimerStart.textContent = '▶ 재개';
        return;
      }
      btnTimerStart.textContent = '⏸ 일시정지';
      challengeTimer = setInterval(() => {
        if (challengeSec > 0) {
          challengeSec -= 1;
          updateChallengeDisplay();
          if (challengeSec <= 5 && challengeSec > 0) sfx.tick();
        } else {
          clearInterval(challengeTimer);
          challengeTimer = null;
          btnTimerStart.textContent = '▶ 시작';
          sfx.levelUp();
          fireConfetti(100);
        }
      }, 1000);
    });
  }

  document.querySelectorAll('[data-set-min]').forEach((btn) => {
    btn.addEventListener('click', () => {
      sfx.click();
      if (challengeTimer) { clearInterval(challengeTimer); challengeTimer = null; }
      challengeSec = Number(btn.dataset.setMin) * 60;
      if (btnTimerStart) btnTimerStart.textContent = '▶ 시작 / 일시정지';
      updateChallengeDisplay();
    });
  });

  const btnTimerReset = document.getElementById('btnTimerReset');
  if (btnTimerReset) {
    btnTimerReset.addEventListener('click', () => {
      sfx.click();
      if (challengeTimer) { clearInterval(challengeTimer); challengeTimer = null; }
      challengeSec = 600;
      if (btnTimerStart) btnTimerStart.textContent = '▶ 시작 / 일시정지';
      updateChallengeDisplay();
    });
  }

  const btnCopyQuizUrl = document.getElementById('btnCopyQuizUrl');
  if (btnCopyQuizUrl) {
    btnCopyQuizUrl.addEventListener('click', () => {
      sfx.click();
      navigator.clipboard?.writeText('https://aiu144346.github.io/mjedu/policy-quiz.html').then(() => {
        btnCopyQuizUrl.textContent = '✅ 주소 복사 완료!';
        setTimeout(() => { btnCopyQuizUrl.textContent = '🔗 주소 복사하기'; }, 2000);
      });
    });
  }

  /* ==========================================================================
     14. 키보드 단축키 & 모바일 스와이프
     ========================================================================== */
  document.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
    if (e.key === 'Escape') { closeAllModals(); return; }
    if (modalOverview.classList.contains('open') || modalQr.classList.contains('open')) return;

    if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'PageDown') {
      e.preventDefault(); nextSlide();
    } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
      e.preventDefault(); prevSlide();
    } else if (e.key.toLowerCase() === 'g') {
      openOverview();
    } else if (e.key.toLowerCase() === 's') {
      toggleNotes();
    } else if (e.key.toLowerCase() === 'q') {
      closeAllModals(); modalQr.classList.add('open');
    } else if (e.key.toLowerCase() === 'c') {
      sfx.levelUp(); fireConfetti(120);
    } else if (e.key.toLowerCase() === 'm') {
      btnToggleSound.click();
    } else if (e.key.toLowerCase() === 'f') {
      document.getElementById('btnFullscreen').click();
    }
  });

  // 터치 스와이프 지원
  let touchStartX = 0;
  document.getElementById('deckStage').addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
  }, { passive: true });
  document.getElementById('deckStage').addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].screenX - touchStartX;
    if (Math.abs(dx) > 55) {
      if (dx < 0) nextSlide();
      else prevSlide();
    }
  }, { passive: true });

  // 초기 해시 복원 (#slide-N)
  const hashMatch = window.location.hash.match(/^#slide-(\d+)$/);
  if (hashMatch) {
    const idx = Number(hashMatch[1]) - 1;
    if (idx >= 0 && idx < totalSlides) currentIndex = idx;
  }
  updateUI();
})();
