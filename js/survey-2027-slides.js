/* ==========================================================================
   2027 울산시당 당원 교육 선호도 조사 인터랙티브 모션 · 여성 음성 해설 엔진
   ========================================================================== */
(function () {
  const NARRATIONS = [
    "당원 동지 여러분, 안녕하세요! 더불어민주당 울산광역시당 교육연수위원회입니다. 전국 광역시·도당 최초로 214분의 울산 당원 동지들이 직접 참여해 주신 2027년 당원 교육 선호도 조사 결과를 지금부터 쉽고 재미있게 들려드릴게요. 자동 재생 투어를 켜시면 끝까지 편안하게 감상하실 수 있습니다!",
    "먼저 이번 조사에서 가장 놀라운 4가지 핵심 숫자를 살펴볼까요? 총 214분이 참여해 주셨고, 무려 84.1%(180분)가 자유 의견까지 남겨 주셨습니다. 관심 1위는 AI 특강(63.1%), 74.3%가 단계별 실습을, 80.4%가 온라인·병행 방식을 원하셨습니다. 울산시당 교육의 패러다임이 완전히 바뀌고 있습니다!",
    "울산 당원 동지들의 열정이 얼마나 뜨거웠는지 볼까요? 설문 안내 문자 발송 단 70분 만에 57.5%가 응답했고, 이틀(48시간) 만에 무려 93.9%(201명)가 참여를 마쳤습니다! 앞으로 모든 교육 홍보에도 '48시간 골든타임 법칙'을 적용하고, 2030 청년 전용 온라인 트랙도 새롭게 보강합니다.",
    "당원 동지들은 어떤 강의를 가장 듣고 싶어 하셨을까요? 전통 정치인 특강(48.1%)과 당헌·당규 특강(47.2%)을 제치고 AI 분야 특강이 63.1%로 단독 1위를 차지했습니다! 특히 1인 평균 2.32개 분야를 동시 선택해, AI를 지역 정책·당헌당규·인문교양과 융합해 배우고 싶어 하심을 확인했습니다.",
    "이번 조사에서 가장 짜릿한 반전입니다! 흔히 시니어와 AI 초보자는 이론 강의를 원할 거라 생각하기 쉽지만, 실제로는 60대 이상 시니어의 75.7%, AI 완전 미경험자의 66.7%가 '기초부터 차근차근 따라 하는 단계별 실습'을 선택했습니다. 1회성 이론 특강보다 무려 4배나 높은 압도적 지지입니다!",
    "현재 AI 활용 수준은 주 3시간 이상 상시 활용층(41.8%)과 저활용·미경험층(58.2%)으로 양극화되어 있습니다. 그래서 2027년에는 청년 멘토가 1:5로 돕는 '시니어 스마트폰 AI 입문반'과, 고숙련 당원이 숏폼과 정책 콘텐츠를 제작하는 '디지털 크리에이터 심화반'으로 완벽하게 분반 운영합니다!",
    "참여 방식을 여쭤보니 열 분 중 여덟 분(80.4%)이 온라인 실시간 또는 온·오프라인 병행을 선택하셨습니다. 특히 60대 이상 시니어의 47.3%가 집에서 편하게 보는 유튜브 실시간 강의를 가장 선호했습니다! 앞으로 모든 강좌는 현장과 동시에 원클릭 유튜브 라이브·Zoom 실습룸을 100% 함께 엽니다.",
    "우리 동네 결과를 직접 눌러보실 수 있는 인터랙티브 맵입니다! 아래 6개 지역위원회 카드를 클릭해 보세요. 시당 인접 도심권은 대면 선호가 36.6%였지만, 북구·울주군·동구 외곽권은 절반인 19.0%로 급감했습니다(p=0.017). 2027년에는 울주·동구·북구로 직접 찾아가는 권역 순회 특강을 분기마다 개최합니다!",
    "시간대 분석에서도 소중한 발견이 있었습니다. 전체적으로는 평일 저녁(48.1%)과 주말(43.0%)이 양대 주력이지만, 여성 당원의 평일 오전 선호율(29.8%)이 남성(13.1%)보다 무려 2.27배 높았습니다(p=0.003)! 2027년에는 월 1회 따뜻한 커피와 함께하는 '평일 오전 브런치 인문·AI 아카데미'를 신설합니다.",
    "214명의 응답을 분석해 보니 울산시당 당원은 5가지 매력적인 학습자 유형으로 나뉘었습니다! 화면의 5장 카드를 클릭하면 3D로 뒤집히며 2027년 맞춤 추천 강좌가 나타납니다. 아래 10초 미니 테스트 버튼도 눌러 보세요. 내가 어떤 유형인지, 어떤 강좌가 딱 맞는지 바로 알려드립니다!",
    "당원이 직접 뽑은 초청 강사 드림 라인업을 공개합니다! 송영길·정청래·김민석·우원식 등 정계 중진뿐만 아니라, AI 전문가 하정우 님이 비정치인 단독 1위(9건)로 추천되었고, 유시민·한강 작가, 문형배 전 재판관, 김대식·김경일 교수 등 최고의 석학·명사도 고르게 요청해 주셨습니다. 정계 40 : AI 30 : 인문 30 황금 비율로 모시겠습니다!",
    "자유 의견 180건을 꼼꼼히 분석하니 보석 같은 제안들이 쏟아졌습니다! '유튜브 AI 조작영상과 가짜뉴스 구별법을 가르쳐 달라', '지방의회 조례·예산 실무와 AI 정책제안서 작성을 배우고 싶다', '시니어·장애인·경력단절 여성 일자리 대책을 다루어 달라'는 생생한 목소리를 2027년 신규 강좌에 그대로 반영했습니다.",
    "교육연수위원회는 따뜻한 격려뿐 아니라 뼈아픈 쓴소리도 제도 개선으로 연결했습니다. 계파 갈등을 부추기거나 도덕성 논란이 있는 인사를 배제해 달라는 요청을 받아들여, 도덕성·비계파성·전문성을 따지는 '3단계 강사 사전검증 체계'를 도입하고, 매 강좌마다 AI와 민주주의의 연결 명분을 명쾌히 설명드리겠습니다.",
    "이번 실증 결과를 기존 2027년 운영계획 및 20개 AI 강좌와 대조해 보았습니다. 단계별 실습 방향은 초록불(완벽 정합)을 받았고요. 반면 당원 평균 연령에 비해 과도하게 어려웠던 전문 코딩 과목은 유보하고, 당원 발의 딥페이크 판별(M01)과 AI 정책제안서(M02)를 필수 강좌로 신설해 실용성을 극대화했습니다.",
    "2027년 한 해 동안 울산시당 교육연수위원회는 이렇게 뜁니다! 1분기 신입 온보딩과 시니어 AI 첫걸음반, 2분기 울주·동구 순회특강과 오전 브런치반, 3분기 6개 지역위 디지털 크리에이터 100인 집중 부트캠프, 4분기 2028 총선 승리를 이끄는 정예 미디어·정책 인재 배출까지 쉼 없이 달려갑니다!",
    "세종대왕께서 훈민정음으로 백성의 눈을 틔웠듯, 2027년 울산광역시당은 AI와 당원 주권을 모두의 무기로 삼아 실력 있는 민주당, 승리하는 울산시당을 만들어 가겠습니다. 소중한 의견을 보내주신 214명의 당원 동지 여러분께 깊이 감사드리며, 곧 열릴 2027년 첫 강좌에서 반갑게 뵙겠습니다. 고맙습니다!"
  ];

  const REGIONS = {
    "북구": { name: "북구 지역위원회 (최다 참여 1위)", count: "52명 (24.3%)", ai: "63.5%", offline: "17.3% (최저)", highAi: "34.6%", plan: "북구 산업·주거벨트 맞춤형 '찾아가는 AI 실무·창업 순회특강' 및 전 강좌 복습 VOD 아카이브 우선 지원" },
    "울주군": { name: "울주군 지역위원회 (참여 2위)", count: "39명 (18.2%)", ai: "64.1%", offline: "20.5%", highAi: "23.1% (입문 수요 최고)", plan: "도농복합 광역권 이동장벽 해소! 2분기 '울주군 시민개방 인문·명사 순회강좌' 및 스마트폰 AI 첫걸음반 최우선 배치" },
    "남구갑": { name: "남구갑 지역위원회 (도심 거점)", count: "36명 (16.8%)", ai: "61.1%", offline: "44.4% (전 지역 1위)", highAi: "47.2%", plan: "시당 당사 인접 강점 활용 — 오프라인 대면 AI 핸즈온 부트캠프 및 문화·교양(58.3%) 주말 아카데미 핵심 거점 운영" },
    "중구": { name: "중구 지역위원회 (원도심권)", count: "29명 (13.6%)", ai: "44.8%", offline: "27.6%", highAi: "60.7%", plan: "전 지역 당헌·당규 관심 1위(69.0%)! '정통 당헌·당규 아카데미' 및 원도심 도시재생·시니어 복지 포럼 중점 개최" },
    "동구": { name: "동구 지역위원회 (해양·조선산단)", count: "25명 (11.7%)", ai: "72.0% (2위)", offline: "20.0%", highAi: "32.0%", plan: "실시간 온라인 단독 선호 전 지역 1위(56.0%)! 유튜브·Zoom 양방향 실습 + 2분기 동구 순회 '딥페이크 판별·지방자치 실무' 개최" },
    "남구을": { name: "남구을 지역위원회 (고숙련 선도)", count: "17명 (7.9%)", ai: "76.5% (1위)", offline: "35.3%", highAi: "70.6% (1위)", plan: "고숙련 AI 활용률 최고 지역! '2028 총선 디지털 크리에이터 100인' 핵심 선도 풀 발굴 및 지역위 참여 모수 확대 홍보 집중" },
    "잘모름": { name: "소속 지역위원회 '잘 모름' (온보딩 사각지대)", count: "16명 (7.5%)", ai: "68.8%", offline: "18.8%", highAi: "50.0%", plan: "3040세대 56.3%·당헌당규 관심 최저(25.0%)! 신청서 행정동 입력 시 소속 지역위 자동 매칭 안내 및 1분기 '신입 웰컴 아카데미' 즉시 가동" }
  };

  const slides = Array.from(document.querySelectorAll(".slide"));
  const actPills = Array.from(document.querySelectorAll(".act-pill"));
  const total = slides.length;
  let curr = 0;
  let autoTour = false;
  let sfxOn = true;
  let speedIdx = 1;
  const speeds = [0.9, 1.0, 1.25];
  const speedLabels = ["0.9x 느리게", "1.0x 표준", "1.25x 빠르게"];

  const audio = new Audio();
  audio.preload = "auto";
  let isPlaying = false;
  let autoNextTimer = null;
  let spotTimer = null;

  // Web Audio subtle SFX
  let audioCtx = null;
  function playSfx(type) {
    if (!sfxOn) return;
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const o = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      o.connect(g); g.connect(audioCtx.destination);
      const now = audioCtx.currentTime;
      if (type === "next") {
        o.type = "sine"; o.frequency.setValueAtTime(340, now); o.frequency.exponentialRampToValueAtTime(520, now + 0.08);
        g.gain.setValueAtTime(0.05, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
        o.start(now); o.stop(now + 0.11);
      } else if (type === "pop") {
        o.type = "triangle"; o.frequency.setValueAtTime(580, now); o.frequency.exponentialRampToValueAtTime(760, now + 0.06);
        g.gain.setValueAtTime(0.06, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
        o.start(now); o.stop(now + 0.09);
      } else if (type === "fanfare") {
        [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
          const osc = audioCtx.createOscillator();
          const gn = audioCtx.createGain();
          osc.connect(gn); gn.connect(audioCtx.destination);
          osc.type = "triangle"; osc.frequency.setValueAtTime(freq, now + idx * 0.09);
          gn.gain.setValueAtTime(0.06, now + idx * 0.09); gn.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.09 + 0.35);
          osc.start(now + idx * 0.09); osc.stop(now + idx * 0.09 + 0.36);
        });
      }
    } catch (_) {}
  }

  function setAudioUI(playing) {
    isPlaying = playing;
    const btn = document.getElementById("btnPlayAudio");
    const eq = document.getElementById("eqBars");
    if (playing) {
      btn.classList.add("playing");
      btn.innerHTML = "⏸ 해설 일시정지";
      eq.classList.add("active");
    } else {
      btn.classList.remove("playing");
      btn.innerHTML = "▶ 여성 음성 듣기";
      eq.classList.remove("active");
    }
  }

  function stopAudio() {
    clearTimeout(autoNextTimer);
    audio.pause();
    audio.currentTime = 0;
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    setAudioUI(false);
  }

  function playSlideAudio(idx) {
    stopAudio();
    const numStr = String(idx + 1).padStart(2, "0");
    audio.src = `assets/audio/survey-2027/slide_${numStr}.mp3`;
    audio.playbackRate = speeds[speedIdx];
    audio.play().then(() => {
      setAudioUI(true);
    }).catch(() => {
      // Fallback to browser Korean TTS if MP3 unavailable
      if (window.speechSynthesis) {
        const u = new SpeechSynthesisUtterance(NARRATIONS[idx]);
        u.lang = "ko-KR"; u.rate = speeds[speedIdx];
        u.onend = handleAudioEnded;
        window.speechSynthesis.speak(u);
        setAudioUI(true);
      }
    });
  }

  function handleAudioEnded() {
    setAudioUI(false);
    if (autoTour && curr < total - 1) {
      autoNextTimer = setTimeout(() => goTo(curr + 1, true), 1100);
    } else if (autoTour && curr === total - 1) {
      autoTour = false;
      document.getElementById("btnAutoTour").classList.remove("playing");
      document.getElementById("btnAutoTour").textContent = "🎬 자동 투어 OFF";
    }
  }
  audio.addEventListener("ended", handleAudioEnded);

  function animateSlideWidgets(slideEl, idx) {
    // 1. Animated Counters
    slideEl.querySelectorAll("[data-count]").forEach((el) => {
      const target = parseFloat(el.dataset.count);
      const dec = parseInt(el.dataset.dec || "0", 10);
      const suf = el.dataset.suffix || "";
      const dur = 950;
      const start = performance.now();
      function step(now) {
        const p = Math.min((now - start) / dur, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = (target * eased).toFixed(dec) + suf;
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    });

    // 2. Animated SVG Rings
    slideEl.querySelectorAll("[data-ring-pct]").forEach((circle) => {
      const pct = parseFloat(circle.dataset.ringPct);
      circle.style.strokeDashoffset = "264";
      requestAnimationFrame(() => {
        setTimeout(() => {
          circle.style.strokeDashoffset = String(264 * (1 - pct / 100));
        }, 120);
      });
    });

    // 3. Animated Racing Bars
    slideEl.querySelectorAll("[data-bar-pct]").forEach((bar) => {
      bar.style.width = "0%";
      requestAnimationFrame(() => {
        setTimeout(() => {
          bar.style.width = bar.dataset.barPct + "%";
        }, 150);
      });
    });

    // 4. S02 Spotlight Glow Cycle
    clearInterval(spotTimer);
    if (idx === 1) {
      const cards = slideEl.querySelectorAll(".kpi-ring-card");
      let k = 0;
      cards.forEach(c => c.classList.remove("glow-spot"));
      spotTimer = setInterval(() => {
        cards.forEach(c => c.classList.remove("glow-spot"));
        if (cards[k]) cards[k].classList.add("glow-spot");
        k = (k + 1) % cards.length;
      }, 2600);
    }

    // 5. Finale Confetti on S16
    if (idx === total - 1) {
      fireConfetti();
      playSfx("fanfare");
    }
  }

  function goTo(newIdx, shouldPlayAudio = false) {
    if (newIdx < 0 || newIdx >= total) return;
    const prevIdx = curr;
    curr = newIdx;
    slides.forEach((s, i) => {
      s.classList.remove("active", "prev-out");
      if (i < curr) s.classList.add("prev-out");
    });
    slides[curr].classList.add("active");
    slides[curr].scrollTop = 0;

    // Update Act nav pill
    const actId = slides[curr].dataset.act;
    actPills.forEach(p => p.classList.toggle("active", p.dataset.act === actId));

    // Counter, progress bar & live subtitle
    document.getElementById("slideCounter").textContent = `${curr + 1} / ${total}`;
    document.getElementById("progressFill").style.width = `${((curr + 1) / total) * 100}%`;
    document.getElementById("subtitleStrip").textContent = `🎙️ [아나운서 해설] ${NARRATIONS[curr]}`;

    if (prevIdx !== curr) playSfx("next");
    animateSlideWidgets(slides[curr], curr);

    if (shouldPlayAudio || autoTour) {
      playSlideAudio(curr);
    } else {
      stopAudio();
    }
  }

  // Controls
  document.getElementById("btnPrev").addEventListener("click", () => goTo(curr - 1, autoTour));
  document.getElementById("btnNext").addEventListener("click", () => goTo(curr + 1, autoTour));

  document.getElementById("btnPlayAudio").addEventListener("click", () => {
    if (isPlaying) {
      audio.pause();
      if (window.speechSynthesis) window.speechSynthesis.cancel();
      setAudioUI(false);
    } else {
      playSlideAudio(curr);
    }
  });

  document.getElementById("btnAutoTour").addEventListener("click", (e) => {
    autoTour = !autoTour;
    e.currentTarget.classList.toggle("playing", autoTour);
    e.currentTarget.textContent = autoTour ? "🎬 자동 투어 ON" : "🎬 자동 투어 OFF";
    if (autoTour) playSlideAudio(curr);
    else stopAudio();
  });

  const startCoverBtn = document.getElementById("btnStartTourCover");
  if (startCoverBtn) {
    startCoverBtn.addEventListener("click", () => {
      autoTour = true;
      const tb = document.getElementById("btnAutoTour");
      tb.classList.add("playing");
      tb.textContent = "🎬 자동 투어 ON";
      playSlideAudio(0);
    });
  }

  document.getElementById("btnSpeed").addEventListener("click", (e) => {
    speedIdx = (speedIdx + 1) % speeds.length;
    audio.playbackRate = speeds[speedIdx];
    e.currentTarget.textContent = `⚡ ${speedLabels[speedIdx]}`;
  });

  document.getElementById("btnToggleSub").addEventListener("click", (e) => {
    const strip = document.getElementById("subtitleStrip");
    strip.classList.toggle("hidden");
    e.currentTarget.textContent = strip.classList.contains("hidden") ? "💬 자막 OFF" : "💬 자막 ON";
  });

  document.getElementById("btnToggleSfx").addEventListener("click", (e) => {
    sfxOn = !sfxOn;
    e.currentTarget.textContent = sfxOn ? "🔔 효과음 ON" : "🔕 효과음 OFF";
  });

  actPills.forEach(p => {
    p.addEventListener("click", () => goTo(parseInt(p.dataset.start, 10), autoTour));
  });

  // Keyboard & Swipe
  document.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight" || e.key === "PageDown") goTo(curr + 1, autoTour);
    else if (e.key === "ArrowLeft" || e.key === "PageUp") goTo(curr - 1, autoTour);
    else if (e.key === " ") { e.preventDefault(); document.getElementById("btnPlayAudio").click(); }
    else if (e.key === "Escape") { closeModals(); }
    else if (e.key.toLowerCase() === "f") { toggleFullscreen(); }
    else if (e.key.toLowerCase() === "g") { openOverview(); }
  });

  let touchStartX = 0;
  document.getElementById("deckStage").addEventListener("touchstart", (e) => { touchStartX = e.changedTouches[0].clientX; }, { passive: true });
  document.getElementById("deckStage").addEventListener("touchend", (e) => {
    const dx = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(dx) > 55) goTo(dx < 0 ? curr + 1 : curr - 1, autoTour);
  }, { passive: true });

  // 3D Tilt on Cover Banner
  document.querySelectorAll("[data-tilt]").forEach(card => {
    card.addEventListener("mousemove", (e) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = `rotateY(${x * 12}deg) rotateX(${-y * 10}deg) scale(1.02)`;
    });
    card.addEventListener("mouseleave", () => { card.style.transform = "rotateY(0) rotateX(0) scale(1)"; });
  });

  // Interactive Regional Explorer (S08)
  function selectRegion(key) {
    const r = REGIONS[key];
    if (!r) return;
    document.querySelectorAll(".reg-btn").forEach(b => b.classList.toggle("active", b.dataset.reg === key));
    document.getElementById("regTitle").textContent = r.name;
    document.getElementById("regPlan").textContent = r.plan;
    document.getElementById("regCnt").textContent = r.count;
    document.getElementById("regAi").textContent = r.ai;
    document.getElementById("regOff").textContent = r.offline;
    playSfx("pop");
  }
  document.querySelectorAll(".reg-btn").forEach(b => b.addEventListener("click", () => selectRegion(b.dataset.reg)));

  // Interactive 3D Flip Cards & 10-Second Persona Quiz (S10)
  document.querySelectorAll(".flip-card").forEach(fc => {
    fc.addEventListener("click", () => {
      fc.classList.toggle("flipped");
      playSfx("pop");
    });
  });

  document.querySelectorAll(".q-chip").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".q-chip").forEach(b => b.classList.remove("sel"));
      btn.classList.add("sel");
      const pCode = btn.dataset.persona;
      const msgMap = {
        "p1": "🏆 추천 유형: [P1. AI·AX 디지털 선도형] ➔ '2028 총선 디지털 크리에이터 100인 사관학교' & 숏폼 실전반 강력 추천!",
        "p3": "🔥 추천 유형: [P3. 당무·AI 실전 융합 중추형] ➔ 평일 저녁 '스마트 당원 AI 문서자동화 & 지방자치 정책제안서반' 추천!",
        "p2": "🌟 추천 유형: [P2. 디지털 포용 희망 시니어형] ➔ 청년 멘토 1:5 동행 '시니어 스마트폰 AI 첫걸음 & 가짜뉴스 판별교실' 추천!",
        "p4": "🏛️ 추천 유형: [P4. 정통 당성·정치현안 집중형] ➔ '울산민주 정치학교' 당헌·당규 특강 & 중진 초청 타운홀 토론회 추천!",
        "p5": "☕ 추천 유형: [P5. 인문·문화 개방소통형] ➔ 평일 오전 브런치 & 주말 '울산 시민과 함께하는 명사 인문·교양 아카데미' 추천!"
      };
      document.getElementById("quizResult").textContent = msgMap[pCode];
      document.querySelectorAll(".flip-card").forEach(fc => {
        fc.classList.toggle("flipped", fc.dataset.p === pCode);
      });
      playSfx("pop");
    });
  });

  // Overview Modal & Lightbox & Fullscreen
  function openOverview() {
    const grid = document.getElementById("ovGrid");
    grid.innerHTML = slides.map((s, i) => `
      <div class="ov-card ${i === curr ? "curr" : ""}" data-go="${i}">
        <div class="onum">SLIDE ${String(i + 1).padStart(2, "0")} · ${s.dataset.actName || ""}</div>
        <div class="otit">${s.dataset.title || ""}</div>
      </div>
    `).join("");
    grid.querySelectorAll(".ov-card").forEach(c => c.addEventListener("click", () => {
      closeModals();
      goTo(parseInt(c.dataset.go, 10), autoTour);
    }));
    document.getElementById("overviewModal").classList.add("open");
  }
  function closeModals() {
    document.getElementById("overviewModal").classList.remove("open");
    document.getElementById("lbModal").classList.remove("open");
  }
  function toggleFullscreen() {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {});
    else document.exitFullscreen().catch(() => {});
  }

  document.getElementById("btnOverview").addEventListener("click", openOverview);
  document.getElementById("btnCloseOv").addEventListener("click", closeModals);
  document.getElementById("btnFullscreen").addEventListener("click", toggleFullscreen);
  document.getElementById("btnConfetti").addEventListener("click", () => { fireConfetti(); playSfx("fanfare"); });
  document.getElementById("lbModal").addEventListener("click", closeModals);

  window.openZoom = function (src) {
    document.getElementById("lbImg").src = src;
    document.getElementById("lbModal").classList.add("open");
  };

  // HTML5 Canvas Confetti Engine
  function fireConfetti() {
    const cvs = document.getElementById("confettiCanvas");
    const ctx = cvs.getContext("2d");
    cvs.width = window.innerWidth; cvs.height = window.innerHeight;
    const cols = ["#004EA2", "#00A0E9", "#38BDF8", "#34D399", "#F59E0B", "#FFFFFF"];
    const parts = Array.from({ length: 110 }, () => ({
      x: Math.random() * cvs.width,
      y: -20 - Math.random() * 160,
      vx: (Math.random() - 0.5) * 6,
      vy: 3 + Math.random() * 5,
      size: 6 + Math.random() * 7,
      col: cols[Math.floor(Math.random() * cols.length)],
      rot: Math.random() * 360,
      vrot: (Math.random() - 0.5) * 10
    }));
    let frames = 0;
    function tick() {
      ctx.clearRect(0, 0, cvs.width, cvs.height);
      parts.forEach(p => {
        p.x += p.vx; p.y += p.vy; p.vy += 0.08; p.rot += p.vrot;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot * Math.PI / 180);
        ctx.fillStyle = p.col; ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
        ctx.restore();
      });
      if (++frames < 150) requestAnimationFrame(tick);
      else ctx.clearRect(0, 0, cvs.width, cvs.height);
    }
    requestAnimationFrame(tick);
  }

  // Initialize Slide 1
  goTo(0, false);
})();
