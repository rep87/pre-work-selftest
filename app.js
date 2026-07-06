const STORAGE_KEY = "before_work_self_check_history_v1";
const MAX_RECORDS = 50;
const RESET_SECONDS = 5;
const TOTAL_TRIALS = 3;

const STATE_OPTIONS = ["급함", "흩어짐", "무거움", "저항감", "차분함", "안정감"];

const READINESS_OPTIONS = [
  {
    value: "바로 시작할 수 있음",
    description: "짧은 확인 뒤 곧바로 일을 붙잡을 수 있는 느낌"
  },
  {
    value: "짧게 몸 풀고 시작하는 게 좋음",
    description: "본작업 전에 2~5분 정도 정리나 몸 풀기가 더 맞는 느낌"
  },
  {
    value: "아직 재정렬이 필요함",
    description: "바로 시작하기보다 조금 더 멈추고 다시 정리할 필요가 있는 느낌"
  }
];

const FOCUS_DIVERGENCE_OPTIONS = [
  {
    value: "거의 없음",
    description: "벌어짐이 거의 느껴지지 않는 편"
  },
  {
    value: "조금 벌어짐",
    description: "화면이 살짝 퍼져 보이는 편"
  },
  {
    value: "꽤 벌어짐",
    description: "화면을 붙잡는 느낌이 꽤 약해진 편"
  },
  {
    value: "많이 벌어짐",
    description: "화면이 크게 벌어져 보여 붙잡기 어려운 편"
  }
];

const FOCUS_VIBRATION_OPTIONS = [
  {
    value: "거의 없음",
    description: "흔들림이 거의 느껴지지 않는 편"
  },
  {
    value: "조금 흔들림",
    description: "미세한 흔들림이 살짝 느껴지는 편"
  },
  {
    value: "꽤 흔들림",
    description: "고정이 자주 흔들리는 편"
  },
  {
    value: "많이 흔들림",
    description: "잠깐 봐도 흔들림이 크게 느껴지는 편"
  }
];

const DIVERGENCE_LEVEL = {
  "거의 없음": 0,
  "조금 벌어짐": 1,
  "꽤 벌어짐": 2,
  "많이 벌어짐": 3
};

const VIBRATION_LEVEL = {
  "거의 없음": 0,
  "조금 흔들림": 1,
  "꽤 흔들림": 2,
  "많이 흔들림": 3
};

const STEP_META = {
  home: {
    label: "홈",
    hint: "30~60초 정도 걸리는 짧은 시작 전 루틴"
  },
  reset: {
    label: "1 / 5 숨 고르기",
    hint: "판단 전에 먼저 속도를 낮춥니다"
  },
  check: {
    label: "2 / 5 상태 확인",
    hint: "좋고 나쁨이 아니라, 지금 가까운 쪽을 고릅니다"
  },
  focus: {
    label: "3 / 5 초점 확인",
    hint: "짧게 보고 벌어짐과 흔들림 정도를 고릅니다"
  },
  reaction: {
    label: "4 / 5 반응 확인",
    hint: "같은 화면을 보다가 빨간 화면이 나오면 바로 누릅니다"
  },
  result: {
    label: "5 / 5 오늘 시작 패키지",
    hint: "진단이 아니라, 지금 어떻게 시작할지 정하는 행동 패키지입니다"
  }
};

const dom = {
  homeButton: document.getElementById("homeButton"),
  resultHomeButton: document.getElementById("resultHomeButton"),
  startButton: document.getElementById("startButton"),
  resetNextButton: document.getElementById("resetNextButton"),
  checkNextButton: document.getElementById("checkNextButton"),
  focusNextButton: document.getElementById("focusNextButton"),
  focusSkipButton: document.getElementById("focusSkipButton"),
  restartButton: document.getElementById("restartButton"),
  stepLabel: document.getElementById("stepLabel"),
  stepHint: document.getElementById("stepHint"),
  countdownValue: document.getElementById("countdownValue"),
  countdownMessage: document.getElementById("countdownMessage"),
  stateOptions: document.getElementById("stateOptions"),
  stateHelper: document.getElementById("stateHelper"),
  readinessOptions: document.getElementById("readinessOptions"),
  focusDivergenceOptions: document.getElementById("focusDivergenceOptions"),
  focusVibrationOptions: document.getElementById("focusVibrationOptions"),
  reactionProgress: document.getElementById("reactionProgress"),
  reactionPad: document.getElementById("reactionPad"),
  reactionPadState: document.getElementById("reactionPadState"),
  reactionPadLabel: document.getElementById("reactionPadLabel"),
  reactionPadSubLabel: document.getElementById("reactionPadSubLabel"),
  reactionStatus: document.getElementById("reactionStatus"),
  resultTitle: document.getElementById("resultTitle"),
  resultTime: document.getElementById("resultTime"),
  resultExplanation: document.getElementById("resultExplanation"),
  resultNow: document.getElementById("resultNow"),
  resultIntensity: document.getElementById("resultIntensity"),
  resultStartMode: document.getElementById("resultStartMode"),
  resultAvoid: document.getElementById("resultAvoid"),
  resultSignalSummary: document.getElementById("resultSignalSummary"),
  historyList: document.getElementById("historyList"),
  trialDots: [
    document.getElementById("trialDot1"),
    document.getElementById("trialDot2"),
    document.getElementById("trialDot3")
  ],
  steps: {
    home: document.getElementById("homeStep"),
    reset: document.getElementById("resetStep"),
    check: document.getElementById("checkStep"),
    focus: document.getElementById("focusStep"),
    reaction: document.getElementById("reactionStep"),
    result: document.getElementById("resultStep")
  }
};

const state = {
  currentStep: "home",
  selectedStates: [],
  readiness: "",
  focus: createEmptyFocusState(),
  records: loadRecords(),
  latestRecord: null,
  resetCountdown: RESET_SECONDS,
  resetTimerId: null,
  reaction: createEmptyReactionState()
};

function createEmptyFocusState() {
  return {
    divergence: "",
    vibration: "",
    skipped: false
  };
}

function createEmptyReactionState() {
  return {
    started: false,
    waiting: false,
    active: false,
    times: [],
    prematureCount: 0,
    activatedAt: 0,
    timers: [],
    lastFeedback: "",
    feedbackType: ""
  };
}

function loadRecords() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed.filter(isValidRecord).map(normalizeRecord);
  } catch {
    return [];
  }
}

function isValidRecord(record) {
  return Boolean(
    record &&
      typeof record.id === "string" &&
      typeof record.createdAt === "string" &&
      Array.isArray(record.states) &&
      typeof record.readiness === "string" &&
      Number.isFinite(record.medianReactionTime) &&
      Number.isFinite(record.prematureTapCount)
  );
}

function normalizeRecord(record) {
  const migratedFocus = migrateLegacyFocus(record);
  const normalized = {
    id: record.id,
    createdAt: record.createdAt,
    states: Array.isArray(record.states) ? record.states : [],
    readiness: typeof record.readiness === "string" ? record.readiness : "",
    focusDivergence: migratedFocus.focusDivergence,
    focusVibration: migratedFocus.focusVibration,
    focusSkipped: migratedFocus.focusSkipped,
    reactionTimes: Array.isArray(record.reactionTimes) ? record.reactionTimes : [],
    medianReactionTime: Number.isFinite(record.medianReactionTime) ? record.medianReactionTime : 0,
    prematureTapCount: Number.isFinite(record.prematureTapCount) ? record.prematureTapCount : 0
  };

  const analysis = analyzeSession(normalized);
  return {
    ...normalized,
    interpretation: analysis.interpretation,
    actions: analysis.actions
  };
}

function migrateLegacyFocus(record) {
  let focusDivergence = typeof record.focusDivergence === "string" ? record.focusDivergence : "";
  let focusVibration = typeof record.focusVibration === "string" ? record.focusVibration : "";
  const focusSkipped = Boolean(record.focusSkipped);

  if (!focusDivergence) {
    if (record.focusClarity === "선명함") focusDivergence = "거의 없음";
    if (record.focusClarity === "살짝 흐림") focusDivergence = "조금 벌어짐";
    if (record.focusClarity === "여러 개로 보임" || record.focusClarity === "겹쳐 보이거나 잘 못 잡힘") {
      focusDivergence = "꽤 벌어짐";
    }
  }

  if (!focusVibration) {
    if (record.focusClarity === "빠르게 흔들림") focusVibration = "꽤 흔들림";
    if (record.focusStability === "바로 잡힘") focusVibration = "거의 없음";
    if (record.focusStability === "잠깐 시간이 필요함") focusVibration = "조금 흔들림";
    if (record.focusStability === "끝까지 불안정함") focusVibration = "꽤 흔들림";
  }

  return {
    focusDivergence,
    focusVibration,
    focusSkipped
  };
}

function saveRecords() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.records));
}

function resetSession() {
  clearResetTimer();
  clearReactionTimers();
  state.selectedStates = [];
  state.readiness = "";
  state.focus = createEmptyFocusState();
  state.latestRecord = null;
  state.resetCountdown = RESET_SECONDS;
  state.reaction = createEmptyReactionState();
}

function showStep(nextStep) {
  state.currentStep = nextStep;

  Object.entries(dom.steps).forEach(([stepName, element]) => {
    const active = stepName === nextStep;
    element.hidden = !active;
    element.classList.toggle("active", active);
  });

  const meta = STEP_META[nextStep];
  dom.stepLabel.textContent = meta.label;
  dom.stepHint.textContent = meta.hint;
  dom.homeButton.hidden = nextStep === "home" || nextStep === "result";
}

function goHome() {
  resetSession();
  renderReadinessOptions();
  renderFocusOptions();
  renderCheckStep();
  renderFocusStep();
  renderReactionStep();
  showStep("home");
}

function startRoutine() {
  resetSession();
  renderReadinessOptions();
  renderFocusOptions();
  renderCheckStep();
  renderFocusStep();
  renderReactionStep();
  showStep("reset");
  startResetCountdown();
}

function startResetCountdown() {
  clearResetTimer();
  state.resetCountdown = RESET_SECONDS;
  dom.countdownValue.textContent = String(state.resetCountdown);
  dom.countdownMessage.textContent = "카운트가 끝나면 다음 단계로 넘어갈 수 있습니다.";
  dom.resetNextButton.disabled = true;

  state.resetTimerId = window.setInterval(() => {
    state.resetCountdown -= 1;
    dom.countdownValue.textContent = String(Math.max(state.resetCountdown, 0));

    if (state.resetCountdown > 0) return;

    clearResetTimer();
    dom.countdownMessage.textContent = "이제 천천히 지금 상태를 확인해보세요.";
    dom.resetNextButton.disabled = false;
  }, 1000);
}

function clearResetTimer() {
  if (state.resetTimerId) {
    clearInterval(state.resetTimerId);
    state.resetTimerId = null;
  }
}

function renderStateOptions() {
  dom.stateOptions.innerHTML = "";

  STATE_OPTIONS.forEach((label) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "state-chip";
    button.textContent = label;
    button.setAttribute("aria-pressed", "false");
    button.addEventListener("click", () => toggleStateChoice(label));
    dom.stateOptions.appendChild(button);
  });
}

function renderChoiceCards({ container, name, options, selectedValue, onChange }) {
  container.innerHTML = "";

  options.forEach((option) => {
    const label = document.createElement("label");
    label.className = "choice-card";

    const input = document.createElement("input");
    input.type = "radio";
    input.name = name;
    input.value = option.value;
    input.checked = option.value === selectedValue;
    input.addEventListener("change", () => onChange(option.value));

    const title = document.createElement("span");
    title.className = "choice-title";
    title.textContent = option.value;

    const copy = document.createElement("span");
    copy.className = "choice-copy";
    copy.textContent = option.description;

    if (input.checked) label.classList.add("selected");

    label.append(input, title, copy);
    container.appendChild(label);
  });
}

function renderReadinessOptions() {
  renderChoiceCards({
    container: dom.readinessOptions,
    name: "readiness",
    options: READINESS_OPTIONS,
    selectedValue: state.readiness,
    onChange: (value) => {
      state.readiness = value;
      renderReadinessOptions();
      renderCheckStep();
    }
  });
}

function renderFocusOptions() {
  renderChoiceCards({
    container: dom.focusDivergenceOptions,
    name: "focus-divergence",
    options: FOCUS_DIVERGENCE_OPTIONS,
    selectedValue: state.focus.divergence,
    onChange: (value) => {
      state.focus.divergence = value;
      state.focus.skipped = false;
      renderFocusOptions();
      renderFocusStep();
    }
  });

  renderChoiceCards({
    container: dom.focusVibrationOptions,
    name: "focus-vibration",
    options: FOCUS_VIBRATION_OPTIONS,
    selectedValue: state.focus.vibration,
    onChange: (value) => {
      state.focus.vibration = value;
      state.focus.skipped = false;
      renderFocusOptions();
      renderFocusStep();
    }
  });
}

function toggleStateChoice(label) {
  const selected = state.selectedStates;

  if (selected.includes(label)) {
    state.selectedStates = selected.filter((item) => item !== label);
    renderCheckStep();
    return;
  }

  if (selected.length >= 2) {
    dom.stateHelper.textContent = "최대 2개까지 고를 수 있습니다.";
    return;
  }

  state.selectedStates = [...selected, label];
  renderCheckStep();
}

function renderCheckStep() {
  const stateButtons = [...dom.stateOptions.querySelectorAll(".state-chip")];
  stateButtons.forEach((button) => {
    const selected = state.selectedStates.includes(button.textContent);
    button.classList.toggle("selected", selected);
    button.setAttribute("aria-pressed", String(selected));
  });

  if (state.selectedStates.length === 0) {
    dom.stateHelper.textContent = "1개 또는 2개 선택";
  } else if (state.selectedStates.length === 1) {
    dom.stateHelper.textContent = "하나 더 골라도 됩니다.";
  } else {
    dom.stateHelper.textContent = "지금 상태를 이렇게 보았습니다.";
  }

  dom.checkNextButton.disabled = state.selectedStates.length === 0 || !state.readiness;
}

function renderFocusStep() {
  dom.focusNextButton.disabled = !state.focus.divergence || !state.focus.vibration;
}

function openFocusStep() {
  renderFocusStep();
  showStep("focus");
}

function skipFocusStep() {
  state.focus = createEmptyFocusState();
  state.focus.skipped = true;
  openReactionStep();
}

function openReactionStep() {
  resetReactionOnly();
  renderReactionStep();
  showStep("reaction");
}

function resetReactionOnly() {
  clearReactionTimers();
  state.reaction = createEmptyReactionState();
}

function setReactionTimers(...timerIds) {
  state.reaction.timers.push(...timerIds);
}

function clearReactionTimers() {
  state.reaction.timers.forEach((timerId) => clearTimeout(timerId));
  state.reaction.timers = [];
}

function renderReactionStep() {
  const reaction = state.reaction;
  const completedTrials = reaction.times.length;
  const activeTrial = reaction.started && completedTrials < TOTAL_TRIALS ? completedTrials : -1;
  const nextTrial = Math.min(completedTrials + 1, TOTAL_TRIALS);

  dom.trialDots.forEach((dot, index) => {
    dot.classList.remove("active", "done");
    if (index < completedTrials) {
      dot.classList.add("done");
    } else if (index === activeTrial && reaction.started) {
      dot.classList.add("active");
    }
  });

  dom.reactionProgress.textContent =
    completedTrials >= TOTAL_TRIALS ? `${TOTAL_TRIALS} / ${TOTAL_TRIALS}` : `${nextTrial} / ${TOTAL_TRIALS}`;

  if (!reaction.started) {
    dom.reactionPad.className = "reaction-pad idle";
    dom.reactionPadState.textContent = "시작 전";
    dom.reactionPadLabel.textContent = "이 화면을 한 번 눌러 시작";
    dom.reactionPadSubLabel.textContent = "시작 후에는 같은 화면을 보다가, 빨간 화면이 나오면 바로 누르세요.";
    dom.reactionStatus.textContent = "가운데 화면 전체가 입력 영역입니다.";
    dom.reactionPad.setAttribute("aria-label", "반응 확인 시작 화면");
    return;
  }

  if (reaction.active) {
    dom.reactionPad.className = "reaction-pad active";
    dom.reactionPadState.textContent = "빨간 화면";
    dom.reactionPadLabel.textContent = "지금 바로 누르세요";
    dom.reactionPadSubLabel.textContent = "같은 화면을 바로 누르면 됩니다.";
    dom.reactionStatus.textContent = `${completedTrials + 1}번째 반응입니다.`;
    dom.reactionPad.setAttribute("aria-label", "빨간 화면이 나왔습니다. 지금 누르세요");
    return;
  }

  if (reaction.waiting) {
    dom.reactionPad.className = "reaction-pad waiting";
    dom.reactionPadState.textContent = "준비 중";
    dom.reactionPadLabel.textContent = "빨간 화면을 기다리세요";
    dom.reactionPadSubLabel.textContent = "빨간 화면 전에 누르면 성급한 탭으로 기록됩니다.";
    dom.reactionStatus.textContent =
      reaction.lastFeedback || `${completedTrials + 1}번째 신호를 기다리는 중입니다.`;
    dom.reactionPad.setAttribute("aria-label", "빨간 화면을 기다리는 중입니다");
    return;
  }

  dom.reactionPad.className = reaction.lastFeedback ? "reaction-pad feedback" : "reaction-pad idle";

  if (reaction.feedbackType === "early") {
    dom.reactionPadState.textContent = "다시 준비";
    dom.reactionPadLabel.textContent = "너무 빨랐어요";
    dom.reactionPadSubLabel.textContent = "같은 화면에서 다시 기다리면 됩니다.";
    dom.reactionStatus.textContent = `성급한 탭 ${reaction.prematureCount}회가 기록되었습니다.`;
    dom.reactionPad.setAttribute("aria-label", "너무 빨랐습니다. 다시 준비합니다");
    return;
  }

  if (reaction.feedbackType === "recorded") {
    dom.reactionPadState.textContent = "기록됨";
    dom.reactionPadLabel.textContent = reaction.lastFeedback;
    dom.reactionPadSubLabel.textContent =
      completedTrials >= TOTAL_TRIALS
        ? "짧게 정리한 뒤 결과 화면으로 넘어갑니다."
        : `잠시 후 ${nextTrial}번째 반응이 이어집니다.`;
    dom.reactionStatus.textContent =
      completedTrials >= TOTAL_TRIALS ? "결과를 정리하고 있습니다." : "다음 신호를 준비하고 있습니다.";
    dom.reactionPad.setAttribute("aria-label", "반응 시간이 기록되었습니다");
    return;
  }

  dom.reactionPadState.textContent = "대기";
  dom.reactionPadLabel.textContent = "잠시만요";
  dom.reactionPadSubLabel.textContent = "곧 다음 화면이 준비됩니다.";
  dom.reactionStatus.textContent = "다음 신호를 준비하고 있습니다.";
  dom.reactionPad.setAttribute("aria-label", "다음 신호를 준비하고 있습니다");
}

function startReactionTest() {
  resetReactionOnly();
  state.reaction.started = true;
  state.reaction.waiting = true;
  state.reaction.lastFeedback = "";
  state.reaction.feedbackType = "";
  renderReactionStep();
  scheduleNextTrial(0);
}

function scheduleNextTrial(delayMs = 700) {
  const cooldownTimer = window.setTimeout(() => {
    const randomDelay = randomBetween(900, 1800);
    state.reaction.waiting = true;
    state.reaction.active = false;
    state.reaction.lastFeedback = "";
    state.reaction.feedbackType = "";
    renderReactionStep();

    const activateTimer = window.setTimeout(() => {
      state.reaction.waiting = false;
      state.reaction.active = true;
      state.reaction.activatedAt = performance.now();
      renderReactionStep();
    }, randomDelay);

    setReactionTimers(activateTimer);
  }, delayMs);

  setReactionTimers(cooldownTimer);
}

function handleReactionInput() {
  if (state.currentStep !== "reaction") return;

  if (!state.reaction.started) {
    startReactionTest();
    return;
  }

  if (state.reaction.waiting) {
    state.reaction.prematureCount += 1;
    state.reaction.waiting = false;
    state.reaction.active = false;
    state.reaction.lastFeedback = "너무 빨랐어요";
    state.reaction.feedbackType = "early";
    clearReactionTimers();
    renderReactionStep();
    scheduleNextTrial(850);
    return;
  }

  if (!state.reaction.active) return;

  const reactionTime = Math.round(performance.now() - state.reaction.activatedAt);
  state.reaction.times.push(reactionTime);
  state.reaction.active = false;
  state.reaction.waiting = false;
  state.reaction.lastFeedback = `${reactionTime}ms`;
  state.reaction.feedbackType = "recorded";
  clearReactionTimers();
  renderReactionStep();

  if (state.reaction.times.length >= TOTAL_TRIALS) {
    const finishTimer = window.setTimeout(finishRoutine, 650);
    setReactionTimers(finishTimer);
    return;
  }

  scheduleNextTrial(750);
}

function finishRoutine() {
  clearReactionTimers();

  const record = createRecordFromCurrentState();
  state.latestRecord = record;
  state.records = [record, ...state.records].slice(0, MAX_RECORDS);
  saveRecords();
  renderResult();
  showStep("result");
}

function createRecordFromCurrentState() {
  const rawRecord = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    createdAt: new Date().toISOString(),
    states: [...state.selectedStates],
    readiness: state.readiness,
    focusDivergence: state.focus.divergence,
    focusVibration: state.focus.vibration,
    focusSkipped: state.focus.skipped,
    reactionTimes: [...state.reaction.times],
    medianReactionTime: getMedian(state.reaction.times),
    prematureTapCount: state.reaction.prematureCount
  };

  return normalizeRecord(rawRecord);
}

// Signals
function buildSignals(record) {
  return {
    states: record.states,
    readiness: record.readiness,
    focusSkipped: record.focusSkipped,
    focusDivergence: record.focusDivergence,
    focusVibration: record.focusVibration,
    focusDivergenceLevel: record.focusSkipped ? 0 : DIVERGENCE_LEVEL[record.focusDivergence] ?? 0,
    focusVibrationLevel: record.focusSkipped ? 0 : VIBRATION_LEVEL[record.focusVibration] ?? 0,
    medianReactionTime: record.medianReactionTime,
    prematureTapCount: record.prematureTapCount,
    reactionBucket: getReactionBucket(record.medianReactionTime, record.prematureTapCount),
    rushedStates: record.states.filter((label) => ["급함", "흩어짐"].includes(label)),
    heavyStates: record.states.filter((label) => ["무거움"].includes(label)),
    resistantStates: record.states.filter((label) => ["저항감"].includes(label)),
    calmStates: record.states.filter((label) => ["차분함", "안정감"].includes(label))
  };
}

// Interpretation
function interpretSignals(signals) {
  return {
    acute_overload:
      signals.focusVibrationLevel >= 2 ||
      (signals.rushedStates.length > 0 && signals.prematureTapCount >= 1),
    cumulative_fatigue:
      signals.focusDivergenceLevel >= 2 ||
      signals.heavyStates.length > 0 ||
      (signals.readiness === "짧게 몸 풀고 시작하는 게 좋음" && signals.focusDivergenceLevel >= 1),
    visual_instability:
      signals.focusDivergenceLevel >= 2 || signals.focusVibrationLevel >= 2,
    impulsivity: signals.prematureTapCount >= 1,
    start_resistance:
      signals.readiness !== "바로 시작할 수 있음" || signals.resistantStates.length > 0,
    reaction_slowdown: signals.reactionBucket === "slow"
  };
}

// Actions
function buildActions(signals, interpretation) {
  const actions = {
    rest_now: "바로 시작",
    today_intensity: "평소대로",
    start_mode: "핵심 작업 바로 시작",
    avoid_now: "없음"
  };

  if (signals.focusDivergenceLevel >= 2 && signals.focusVibrationLevel >= 2) {
    actions.rest_now = "5~10분 쉬기";
    actions.today_intensity = "확실히 낮춤";
    actions.start_mode = "단순 실행형 작업부터";
    actions.avoid_now = "정밀 판별 작업";
  } else if (signals.focusVibrationLevel >= 2 && signals.focusDivergenceLevel <= 1) {
    actions.rest_now = "3분만 쉬기";
    actions.today_intensity = "한 단계 낮춤";
    actions.start_mode = "쉬운 작업 10분 워밍업";
    actions.avoid_now = "급한 결정";
  } else if (signals.focusDivergenceLevel >= 2 && signals.focusVibrationLevel <= 1) {
    actions.rest_now = "바로 시작";
    actions.today_intensity = "한 단계 낮춤";
    actions.start_mode = "단순 실행형 작업부터";
    actions.avoid_now = "암기/고집중 작업";
  }

  if (interpretation.start_resistance) {
    if (actions.rest_now === "바로 시작") actions.rest_now = "3분만 쉬기";
    if (actions.start_mode === "핵심 작업 바로 시작") actions.start_mode = "쉬운 작업 10분 워밍업";
  }

  if (interpretation.reaction_slowdown) {
    actions.today_intensity = downgradeIntensity(actions.today_intensity);
  }

  if (interpretation.cumulative_fatigue && actions.start_mode === "핵심 작업 바로 시작") {
    actions.start_mode = "단순 실행형 작업부터";
  }

  if (interpretation.impulsivity && actions.avoid_now === "없음") {
    actions.avoid_now = "급한 결정";
  }

  if (interpretation.visual_instability && actions.avoid_now === "없음") {
    actions.avoid_now = "정밀 판별 작업";
  }

  if (interpretation.cumulative_fatigue && actions.avoid_now === "없음") {
    actions.avoid_now = "암기/고집중 작업";
  }

  if (
    !interpretation.acute_overload &&
    !interpretation.cumulative_fatigue &&
    !interpretation.start_resistance &&
    !interpretation.reaction_slowdown &&
    !signals.focusSkipped &&
    signals.focusDivergenceLevel === 0 &&
    signals.focusVibrationLevel === 0 &&
    signals.prematureTapCount === 0 &&
    signals.calmStates.length > 0
  ) {
    actions.rest_now = "바로 시작";
    actions.today_intensity = "평소대로";
    actions.start_mode = "핵심 작업 바로 시작";
    actions.avoid_now = "없음";
  }

  return actions;
}

function analyzeSession(record) {
  const signals = buildSignals(record);
  const interpretation = interpretSignals(signals);
  const actions = buildActions(signals, interpretation);

  return { signals, interpretation, actions };
}

function downgradeIntensity(current) {
  if (current === "평소대로") return "한 단계 낮춤";
  if (current === "한 단계 낮춤") return "확실히 낮춤";
  return current;
}

function getReactionBucket(medianReactionTime, prematureTapCount) {
  if (prematureTapCount >= 2 || medianReactionTime >= 520) return "slow";
  if (prematureTapCount === 0 && medianReactionTime <= 420) return "steady";
  return "mixed";
}

function buildResultExplanation(record) {
  const interpretation = record.interpretation;

  if (interpretation.acute_overload && interpretation.cumulative_fatigue) {
    return "지금은 초점의 벌어짐과 흔들림이 함께 커서, 과열과 누적 피로가 같이 들어온 신호처럼 보입니다.";
  }

  if (interpretation.visual_instability && interpretation.impulsivity) {
    return "지금은 시각 고정이 불안정하고 서두르는 반응도 보여, 먼저 템포를 낮추는 편이 맞아 보입니다.";
  }

  if (interpretation.cumulative_fatigue) {
    return "지금은 벌어짐과 무거움 쪽 신호가 섞여 있어, 오늘 강도를 낮춰 가는 편이 더 안정적일 수 있습니다.";
  }

  if (interpretation.acute_overload) {
    return "지금은 흔들림과 빠른 반응이 같이 보여, 바로 깊게 들어가기보다 짧게 식히고 시작하는 편이 낫습니다.";
  }

  if (interpretation.start_resistance) {
    return "지금은 바로 깊게 들어가기보다, 짧은 워밍업으로 몸과 집중을 붙인 뒤 들어가는 편이 맞아 보입니다.";
  }

  if (interpretation.reaction_slowdown) {
    return "지금은 반응이 조금 늦어져 있어, 중요한 판단보다 단순 실행부터 시작하는 편이 더 무리 없습니다.";
  }

  return "큰 과부하 신호는 적어서, 비교적 바로 시작해도 무리가 적어 보입니다.";
}

function buildSignalSummary(record) {
  const focusText = record.focusSkipped
    ? "초점: 이번엔 건너뜀"
    : `초점 벌어짐: ${record.focusDivergence} · 초점 흔들림: ${record.focusVibration}`;

  return `상태: ${record.states.join(", ")} · 시작감: ${record.readiness} · ${focusText} · 반응 중앙값 ${record.medianReactionTime}ms · 성급한 탭 ${record.prematureTapCount}회`;
}

function renderResult() {
  const record = state.latestRecord || state.records[0];
  if (!record) return;

  dom.resultTitle.textContent = "오늘 시작 가이드";
  dom.resultTime.textContent = formatDateTime(record.createdAt);
  dom.resultExplanation.textContent = buildResultExplanation(record);
  dom.resultNow.textContent = record.actions.rest_now;
  dom.resultIntensity.textContent = record.actions.today_intensity;
  dom.resultStartMode.textContent = record.actions.start_mode;
  dom.resultAvoid.textContent = record.actions.avoid_now;
  dom.resultSignalSummary.textContent = buildSignalSummary(record);
  renderHistory();
}

function renderHistory() {
  dom.historyList.innerHTML = "";

  const recentRecords = state.records.slice(0, 7).map(normalizeRecord);
  if (recentRecords.length === 0) {
    const emptyItem = document.createElement("li");
    emptyItem.className = "history-item empty-history";
    emptyItem.textContent = "아직 저장된 기록이 없습니다.";
    dom.historyList.appendChild(emptyItem);
    return;
  }

  recentRecords.forEach((record) => {
    const item = document.createElement("li");
    item.className = "history-item";

    const head = document.createElement("div");
    head.className = "history-head";

    const time = document.createElement("span");
    time.className = "history-time";
    time.textContent = formatDateTime(record.createdAt);

    const badge = document.createElement("span");
    badge.className = "history-badge";
    badge.textContent = record.actions.rest_now;

    head.append(time, badge);

    const actionLine = document.createElement("p");
    actionLine.className = "history-line";
    actionLine.textContent = `지금 당장: ${record.actions.rest_now} · 오늘 강도: ${record.actions.today_intensity}`;

    const startLine = document.createElement("p");
    startLine.className = "history-line";
    startLine.textContent = `시작 방식: ${record.actions.start_mode} · 피할 것: ${record.actions.avoid_now}`;

    const signalLine = document.createElement("p");
    signalLine.className = "history-line";
    signalLine.textContent = buildSignalSummary(record);

    item.append(head, actionLine, startLine, signalLine);
    dom.historyList.appendChild(item);
  });
}

function randomBetween(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function getMedian(values) {
  if (!Array.isArray(values) || values.length === 0) return 0;
  const sorted = [...values].sort((left, right) => left - right);
  const middle = Math.floor(sorted.length / 2);
  return sorted[middle];
}

function formatDateTime(value) {
  return new Date(value).toLocaleString("ko-KR", {
    month: "numeric",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
}

function bindEvents() {
  dom.startButton.addEventListener("click", startRoutine);
  dom.homeButton.addEventListener("click", goHome);
  dom.resultHomeButton.addEventListener("click", goHome);
  dom.resetNextButton.addEventListener("click", () => {
    clearResetTimer();
    showStep("check");
  });
  dom.checkNextButton.addEventListener("click", openFocusStep);
  dom.focusNextButton.addEventListener("click", openReactionStep);
  dom.focusSkipButton.addEventListener("click", skipFocusStep);
  dom.reactionPad.addEventListener("click", handleReactionInput);
  dom.restartButton.addEventListener("click", startRoutine);

  window.addEventListener("keydown", (event) => {
    if (event.code !== "Space") return;
    if (state.currentStep !== "reaction") return;

    event.preventDefault();
    handleReactionInput();
  });
}

function init() {
  renderStateOptions();
  renderReadinessOptions();
  renderFocusOptions();
  renderCheckStep();
  renderFocusStep();
  renderHistory();
  bindEvents();
  showStep("home");
}

init();
