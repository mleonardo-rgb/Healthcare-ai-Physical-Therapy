const exercises = [
  {
    id: "straight-leg-raise",
    name: "Straight Leg Raise",
    target: "2 sets of 10 reps",
    focus: "Quad activation without knee collapse",
    instructions:
      "Lie flat, tighten your thigh, keep the knee straight, and lift slowly to a comfortable height. Lower with control.",
    cues: [
      "Keep the kneecap facing the ceiling.",
      "Avoid letting the leg dip on the way up.",
      "Stop if sharp pain or instability increases."
    ],
    issues: {
      "quad-lag":
        "Your leg may be losing tension during the lift. Tighten the quad first, then lift slower and smaller.",
      "hip-rocking":
        "Your hips should stay quiet. Try bracing your core and reducing the height of the raise.",
      "pain-spike":
        "A sharp pain increase is a stop signal. Pause this exercise and request human follow-up.",
      unsure:
        "If you are unsure, use smaller reps and compare your movement to the step-by-step cues before continuing.",
      steady:
        "Nice control. Keep the pace slow and match that same form for the full set."
    }
  },
  {
    id: "quad-set",
    name: "Quad Set",
    target: "2 sets of 12 reps",
    focus: "Wake up the quadriceps and support knee stability",
    instructions:
      "Sit or lie with the leg straight, press the back of the knee down, tighten the thigh, and hold the squeeze for 3 seconds.",
    cues: [
      "Think about pushing the knee gently toward the floor.",
      "Breathe while holding the squeeze.",
      "Short, consistent holds matter more than forcing intensity."
    ],
    issues: {
      "quad-lag":
        "If you cannot feel the quad engage, shorten the hold and place a hand on the thigh to cue the muscle.",
      "hip-rocking":
        "This movement should stay local to the thigh. Relax the hips and focus on the knee press.",
      "pain-spike":
        "Do not push through a pain spike. Log it and ask for clinician review.",
      unsure:
        "A visible thigh tightening is enough for now. Start with gentle contractions before increasing the hold.",
      steady:
        "That is the right idea. Repeat that same smooth squeeze pattern."
    }
  },
  {
    id: "heel-slide",
    name: "Heel Slide",
    target: "1 set of 15 reps",
    focus: "Restore knee range of motion carefully",
    instructions:
      "Slide your heel toward your body until you feel a tolerable stretch, then slide it back out without twisting the knee.",
    cues: [
      "Move only within the range approved by your clinician.",
      "Keep the motion slow and straight.",
      "Watch for swelling, pinching, or a sudden catching sensation."
    ],
    issues: {
      "quad-lag":
        "This looks more like a control issue than strength. Slow the slide and keep the kneecap lined up.",
      "hip-rocking":
        "Try to keep the pelvis quiet and the heel gliding on a straight track.",
      "pain-spike":
        "Sharp pain or catching means stop and escalate to a human expert.",
      unsure:
        "Use a smaller range and focus on smooth motion rather than bending farther.",
      steady:
        "Smooth and controlled. That is the goal for this exercise."
    }
  }
];

const state = loadState();

const els = {
  progressFill: document.getElementById("progressFill"),
  progressPercent: document.getElementById("progressPercent"),
  streakCopy: document.getElementById("streakCopy"),
  achievements: document.getElementById("achievements"),
  exerciseList: document.getElementById("exerciseList"),
  chatLog: document.getElementById("chatLog"),
  chatForm: document.getElementById("chatForm"),
  chatInput: document.getElementById("chatInput"),
  riskBanner: document.getElementById("riskBanner"),
  sessionSummary: document.getElementById("sessionSummary"),
  cameraFeed: document.getElementById("cameraFeed"),
  cameraExercise: document.getElementById("cameraExercise"),
  cameraIssue: document.getElementById("cameraIssue"),
  cameraFeedback: document.getElementById("cameraFeedback"),
  todayTarget: document.getElementById("todayTarget")
};

let cameraStream = null;

function loadState() {
  const stored = localStorage.getItem("rehabCoachState");
  if (stored) {
    return JSON.parse(stored);
  }

  return {
    completed: {},
    achievements: ["Welcome back. Your coach is ready for today’s rehab session."],
    chat: [
      {
        role: "bot",
        text:
          "Hi Sarah. I’m your rehab coach prototype. I can guide your exercises, answer PT questions, celebrate progress, and flag anything that needs a human clinician."
      }
    ],
    escalations: [],
    lastCameraFeedback: ""
  };
}

function saveState() {
  localStorage.setItem("rehabCoachState", JSON.stringify(state));
}

function render() {
  renderProgress();
  renderAchievements();
  renderExercises();
  renderChat();
  renderRisk();
  renderCameraOptions();
  els.todayTarget.textContent = `${exercises.length} exercises planned`;
}

function renderProgress() {
  const total = exercises.length;
  const done = exercises.filter((exercise) => state.completed[exercise.id]).length;
  const percent = Math.round((done / total) * 100);
  els.progressFill.style.width = `${percent}%`;
  els.progressPercent.textContent = `${percent}%`;
  els.streakCopy.textContent = `${done} of ${total} exercises completed`;
}

function renderAchievements() {
  els.achievements.innerHTML = "";
  state.achievements.slice(-4).forEach((text) => {
    const item = document.createElement("div");
    item.className = "achievement";
    item.textContent = text;
    els.achievements.appendChild(item);
  });
}

function renderExercises() {
  els.exerciseList.innerHTML = "";
  exercises.forEach((exercise) => {
    const card = document.createElement("article");
    card.className = "exercise-card";
    const completed = Boolean(state.completed[exercise.id]);

    card.innerHTML = `
      <div class="exercise-top">
        <div>
          <h3>${exercise.name}</h3>
          <p>${exercise.instructions}</p>
        </div>
        <span class="exercise-chip">${exercise.focus}</span>
      </div>
      <div class="exercise-meta">
        <div>
          <strong>${exercise.target}</strong>
          <p>${exercise.cues.join(" ")}</p>
        </div>
        <button type="button" class="${completed ? "secondary" : "primary"}" data-exercise-id="${exercise.id}">
          ${completed ? "Completed" : "Mark Complete"}
        </button>
      </div>
    `;

    els.exerciseList.appendChild(card);
  });

  els.exerciseList.querySelectorAll("button[data-exercise-id]").forEach((button) => {
    button.addEventListener("click", () => completeExercise(button.dataset.exerciseId));
  });
}

function renderChat() {
  els.chatLog.innerHTML = "";
  state.chat.forEach((message) => {
    const node = document.createElement("div");
    node.className = `chat-message ${message.role}`;
    node.textContent = message.text;
    els.chatLog.appendChild(node);
  });
  els.chatLog.scrollTop = els.chatLog.scrollHeight;
}

function renderRisk() {
  if (state.escalations.length === 0) {
    els.riskBanner.className = "risk-banner safe";
    els.riskBanner.textContent =
      "No urgent concerns detected. The coach will flag severe pain, swelling, instability, popping, or worsening symptoms for human review.";
    return;
  }

  const latest = state.escalations[state.escalations.length - 1];
  els.riskBanner.className = "risk-banner alert";
  els.riskBanner.textContent = latest;
}

function renderCameraOptions() {
  const selected = els.cameraExercise.value;
  if (els.cameraExercise.options.length === 0) {
    exercises.forEach((exercise) => {
      const option = document.createElement("option");
      option.value = exercise.id;
      option.textContent = exercise.name;
      els.cameraExercise.appendChild(option);
    });
  }
  if (selected) {
    els.cameraExercise.value = selected;
  }

  els.cameraFeedback.textContent =
    state.lastCameraFeedback ||
    "Start the camera or use the selector above to simulate a quick form audit.";
}

function completeExercise(exerciseId) {
  if (state.completed[exerciseId]) {
    return;
  }

  state.completed[exerciseId] = true;
  const exercise = exercises.find((item) => item.id === exerciseId);
  state.achievements.push(`Nice work. You completed ${exercise.name} and moved one step closer to today’s goal.`);

  const completedCount = exercises.filter((item) => state.completed[item.id]).length;
  if (completedCount === exercises.length) {
    state.achievements.push("Session complete. You finished every planned exercise today.");
    addBotMessage("You completed today’s full program. Consistency like this is what rebuilds confidence over time.");
  } else if (completedCount === 1) {
    state.achievements.push("First win unlocked. Starting the session is often the hardest part.");
  }

  saveState();
  render();
}

function addBotMessage(text) {
  state.chat.push({ role: "bot", text });
}

function addUserMessage(text) {
  state.chat.push({ role: "user", text });
}

function detectEscalation(text) {
  const riskTerms = [
    "sharp pain",
    "severe pain",
    "swelling",
    "pop",
    "popping",
    "buckling",
    "giving out",
    "can't bear weight",
    "cannot bear weight",
    "worse",
    "getting worse"
  ];

  const normalized = text.toLowerCase();
  const triggered = riskTerms.find((term) => normalized.includes(term));

  if (!triggered) {
    return null;
  }

  return `Human review recommended: reported symptom "${triggered}". Pause the exercise and contact a clinician or care team before continuing.`;
}

function getCoachReply(input) {
  const normalized = input.toLowerCase();
  const escalation = detectEscalation(normalized);

  if (escalation) {
    state.escalations.push(escalation);
    return escalation;
  }

  if (normalized.includes("doctor") || normalized.includes("human") || normalized.includes("expert")) {
    return "I can summarize your symptoms and help you request a human follow-up. Use the Human Support section if pain is persistent, worsening, or you do not trust the movement.";
  }

  if (normalized.includes("pain") || normalized.includes("hurt")) {
    return "Mild discomfort can happen in rehab, but pain should not keep climbing. If the pain is sharp, unstable, or clearly worsening, stop and escalate to a clinician.";
  }

  if (normalized.includes("schedule") || normalized.includes("time") || normalized.includes("busy")) {
    return "A shorter consistent session beats skipping entirely. Start with one exercise, log a small win, then continue if symptoms stay calm.";
  }

  if (normalized.includes("form") || normalized.includes("camera") || normalized.includes("doing it right")) {
    return "Use the Camera-Assisted Check to audit your movement. For ACL rehab, slower reps and clean control matter more than range or speed.";
  }

  if (normalized.includes("motivat") || normalized.includes("discouraged") || normalized.includes("scared")) {
    return "That reaction makes sense. Recovery often feels uncertain, so focus on one safe repetition at a time. We track progress to show that small sessions still count.";
  }

  if (normalized.includes("exercise") || normalized.includes("straight leg raise") || normalized.includes("quad set") || normalized.includes("heel slide")) {
    return "Open the Guided Home Program cards for step-by-step cues. If one movement feels confusing, tell me which exercise and what part feels off.";
  }

  return "I can help with exercise form, pain concerns, motivation, scheduling, or when to involve a human clinician. Tell me what feels unclear.";
}

function analyzeCamera() {
  const exercise = exercises.find((item) => item.id === els.cameraExercise.value);
  const issue = els.cameraIssue.value;
  const feedback = `${exercise.name}: ${exercise.issues[issue]}`;

  state.lastCameraFeedback = feedback;
  if (issue === "pain-spike") {
    const escalation =
      "Human review recommended: sharp pain increased during the camera-assisted check. Stop the exercise until a clinician reviews your symptoms.";
    state.escalations.push(escalation);
    addBotMessage(escalation);
  } else {
    addBotMessage(`Form feedback for ${exercise.name}: ${exercise.issues[issue]}`);
  }

  state.achievements.push(`Camera check logged for ${exercise.name}.`);
  saveState();
  render();
}

async function startCamera() {
  if (!navigator.mediaDevices?.getUserMedia) {
    els.cameraFeedback.textContent = "Camera access is not available in this browser.";
    return;
  }

  try {
    cameraStream = await navigator.mediaDevices.getUserMedia({ video: true });
    els.cameraFeed.srcObject = cameraStream;
    state.lastCameraFeedback = "Camera connected. Perform a rep, then choose what you noticed and click Analyze Form.";
    saveState();
    render();
  } catch (error) {
    els.cameraFeedback.textContent =
      "Camera permission was denied or unavailable. You can still use the form-audit selector without video.";
  }
}

function stopCamera() {
  if (!cameraStream) {
    return;
  }

  cameraStream.getTracks().forEach((track) => track.stop());
  els.cameraFeed.srcObject = null;
  cameraStream = null;
  state.lastCameraFeedback = "Camera stopped. You can restart it any time for another form check.";
  saveState();
  render();
}

function buildSummary() {
  const completedNames = exercises
    .filter((exercise) => state.completed[exercise.id])
    .map((exercise) => `- ${exercise.name}`)
    .join("\n");

  const escalationText =
    state.escalations.length > 0 ? state.escalations.map((item) => `- ${item}`).join("\n") : "- No escalations triggered.";

  const summary = [
    "Rehab Coach Session Summary",
    "",
    "Patient persona: Sarah, post-op ACL reconstruction",
    `Completed exercises:\n${completedNames || "- None yet."}`,
    "",
    `Latest camera feedback:\n- ${state.lastCameraFeedback || "No camera audit yet."}`,
    "",
    `Safety notes:\n${escalationText}`,
    "",
    "Reminder: This prototype is an assistive guide, not a replacement for clinician-approved rehab instructions."
  ].join("\n");

  els.sessionSummary.textContent = summary;
}

function requestHumanHelp() {
  const message =
    "Human follow-up requested. Prepare to share pain level, swelling, instability, and which exercise triggered concern.";
  state.escalations.push(message);
  addBotMessage(message);
  saveState();
  render();
  buildSummary();
}

function resetDemo() {
  localStorage.removeItem("rehabCoachState");
  window.location.reload();
}

document.getElementById("startSessionBtn").addEventListener("click", () => {
  addBotMessage("Session started. Begin with Quad Set to warm up the knee, then move into Straight Leg Raise and Heel Slide.");
  state.achievements.push("Today’s session started.");
  saveState();
  render();
});

document.getElementById("resetBtn").addEventListener("click", resetDemo);
document.getElementById("cameraAnalyzeBtn").addEventListener("click", analyzeCamera);
document.getElementById("cameraStartBtn").addEventListener("click", startCamera);
document.getElementById("cameraStopBtn").addEventListener("click", stopCamera);
document.getElementById("humanHelpBtn").addEventListener("click", requestHumanHelp);
document.getElementById("exportSummaryBtn").addEventListener("click", buildSummary);

els.chatForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const value = els.chatInput.value.trim();
  if (!value) {
    return;
  }

  addUserMessage(value);
  addBotMessage(getCoachReply(value));
  els.chatInput.value = "";
  saveState();
  render();
});

render();
