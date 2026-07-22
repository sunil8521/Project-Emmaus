const DRAFT_KEY = "project-emmaus-day-1-v1";
const SUBMISSION_KEY = "project-emmaus-day-1-submission-v1";
const JOURNEY_STATUS_KEY = "project-emmaus-journey-status-v1";
const LEGACY_COMPLETION_KEY = "project-emmaus-current-completion";

const saveState = document.getElementById("saveState");
const readingProgressFill = document.getElementById("readingProgressFill");
const completionPercent = document.getElementById("completionPercent");
const meterRing = document.getElementById("meterRing");
const modalBackdrop = document.getElementById("modalBackdrop");

const inputs = [
  ...document.querySelectorAll('input[type="radio"]'),
  document.getElementById("q3"),
  document.getElementById("q5")
].filter(Boolean);

function readFormState() {
  return {
    q1: document.querySelector('input[name="q1"]:checked')?.value || "",
    q2: document.querySelector('input[name="q2"]:checked')?.value || "",
    q3: document.getElementById("q3").value,
    q4: document.querySelector('input[name="q4"]:checked')?.value || "",
    q5: document.getElementById("q5").value
  };
}

function writeFormState(data) {
  if (!data) return;
  ["q1", "q2", "q4"].forEach(name => {
    if (!data[name]) return;
    const input = document.querySelector(`input[name="${name}"][value="${data[name]}"]`);
    if (input) input.checked = true;
  });
  document.getElementById("q3").value = data.q3 || "";
  document.getElementById("q5").value = data.q5 || "";
  updateFeedback();
  updateFillFeedback();
  updateCompletion();
}

let saveTimer;

function showSaving() {
  saveState.classList.add("saving");
  saveState.innerHTML = '<span class="save-dot"></span>Saving...';
}

function showSaved() {
  saveState.classList.remove("saving");
  saveState.innerHTML = '<span class="save-dot"></span>All changes saved';
}

function saveForm() {
  showSaving();
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(readFormState()));
    showSaved();
    updateCompletion();
  }, 450);
}

function updateFeedback() {
  const answer = document.querySelector('input[name="q2"]:checked')?.value;
  const feedback = document.getElementById("q2Feedback");
  if (!answer) {
    feedback.hidden = true;
    return;
  }
  feedback.hidden = false;
  feedback.textContent = answer === "false"
    ? "Correct. The gospel announces what God has accomplished through Christ. Our obedience follows as the fruit of grace."
    : "Look again at the distinction above. The gospel is not a plan for earning acceptance with God, but the good news of Christ's finished work.";
}

function normalizeFillAnswer(value) {
  return value.trim().toLowerCase().replace(/[.!?,;:]+$/g, "");
}

function isFillAnswerCorrect(value) {
  return normalizeFillAnswer(value) === "news";
}

function updateFillFeedback() {
  const input = document.getElementById("q3");
  const feedback = document.getElementById("q3Feedback");
  const value = input.value.trim();

  if (!value) {
    feedback.hidden = true;
    input.removeAttribute("aria-invalid");
    return;
  }

  feedback.hidden = false;
  if (isFillAnswerCorrect(value)) {
    input.removeAttribute("aria-invalid");
    feedback.classList.remove("needs-review");
    feedback.classList.add("is-correct");
    feedback.textContent = "Correct. The gospel is good news about what Jesus Christ has done.";
    return;
  }

  input.setAttribute("aria-invalid", "true");
  feedback.classList.remove("is-correct");
  feedback.classList.add("needs-review");
  feedback.textContent = "Take another look at the paragraph above. The answer is stated there in the opening sentence.";
}

function guideToFillAnswer() {
  const source = document.getElementById("gospelGoodNewsParagraph");
  if (!source) return;

  updateFillFeedback();
  source.classList.remove("answer-source-highlight");
  void source.offsetWidth;
  source.classList.add("answer-source-highlight");
  source.scrollIntoView({ behavior: "smooth", block: "center" });
  source.focus({ preventScroll: true });

  window.setTimeout(() => {
    source.classList.remove("answer-source-highlight");
  }, 6500);
}

function updateCompletion() {
  const state = readFormState();
  const completed = [
    Boolean(state.q1),
    Boolean(state.q2),
    Boolean(state.q3.trim()),
    Boolean(state.q4),
    state.q5.trim().length >= 10
  ].filter(Boolean).length;

  const percent = Math.round((completed / 5) * 100);
  completionPercent.textContent = `${percent}%`;
  meterRing.style.setProperty("--completion", `${percent * 3.6}deg`);
}

function updateReadingProgress() {
  const doc = document.documentElement;
  const scrollable = doc.scrollHeight - window.innerHeight;
  const progress = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
  readingProgressFill.style.width = `${Math.min(100, Math.max(0, progress))}%`;
}

inputs.forEach(input => {
  input.addEventListener("input", () => {
    saveForm();
    updateFeedback();
    if (input.id === "q3") updateFillFeedback();
  });
  input.addEventListener("change", () => {
    saveForm();
    updateFeedback();
    if (input.id === "q3") updateFillFeedback();
  });
});

const fillInput = document.getElementById("q3");
fillInput.addEventListener("blur", () => {
  if (fillInput.value.trim() && !isFillAnswerCorrect(fillInput.value)) {
    guideToFillAnswer();
  }
});
fillInput.addEventListener("keydown", event => {
  if (event.key === "Enter") {
    event.preventDefault();
    if (isFillAnswerCorrect(fillInput.value)) {
      updateFillFeedback();
      fillInput.blur();
    } else if (fillInput.value.trim()) {
      guideToFillAnswer();
    }
  }
});

document.getElementById("audioButton").addEventListener("click", event => {
  const button = event.currentTarget;
  const playing = button.dataset.playing === "true";
  button.dataset.playing = String(!playing);
  button.innerHTML = playing
    ? 'Play audio <span>2:31</span>'
    : 'Pause audio <span>2:15 remaining</span>';
});

document.getElementById("recordButton").addEventListener("click", event => {
  const button = event.currentTarget;
  const recording = button.dataset.recording === "true";
  button.dataset.recording = String(!recording);
  button.innerHTML = recording
    ? '<span class="record-icon"></span>Leave an audio response'
    : '<span class="record-icon"></span>Recording... click to stop';
});

function continueLater() {
  localStorage.setItem(DRAFT_KEY, JSON.stringify(readFormState()));
  showSaved();
  alert("Your work has been saved on this device. You can close the page and return later.");
}

document.getElementById("continueLaterTop").addEventListener("click", continueLater);
document.getElementById("continueLaterBottom").addEventListener("click", continueLater);

function resetLesson() {
  const shouldReset = window.confirm(
    "Reset Day 1?\n\nThis will erase all saved answers and submission data for Day 1 so you can begin again."
  );

  if (!shouldReset) return;

  localStorage.removeItem(DRAFT_KEY);
  localStorage.removeItem(SUBMISSION_KEY);
  localStorage.removeItem(JOURNEY_STATUS_KEY);
  localStorage.removeItem(LEGACY_COMPLETION_KEY);
  window.location.reload();
}

const resetLessonButton = document.getElementById("resetLesson");
if (resetLessonButton) {
  resetLessonButton.addEventListener("click", resetLesson);
}

document.getElementById("submitLesson").addEventListener("click", () => {
  const state = readFormState();
  const missing = [];

  if (!state.q1) missing.push("your opening reflection");
  if (!state.q2) missing.push("the true or false question");
  if (!state.q3.trim()) missing.push("the fill-in-the-blank response");
  if (!state.q4) missing.push("the truth you most need to remember");
  if (state.q5.trim().length < 10) missing.push("a response for your mentor");

  if (missing.length) {
    alert(`Before submitting, please complete ${missing.join(", ")}.`);
    return;
  }

  if (!isFillAnswerCorrect(state.q3)) {
    guideToFillAnswer();
    return;
  }

  localStorage.setItem(SUBMISSION_KEY, JSON.stringify({
    ...state,
    submittedAt: new Date().toISOString(),
    day: 1,
    status: "waiting-for-mentor"
  }));
  localStorage.setItem(DRAFT_KEY, JSON.stringify(state));
  localStorage.setItem(JOURNEY_STATUS_KEY, "waiting-for-mentor");
  localStorage.setItem(LEGACY_COMPLETION_KEY, "day1");
  modalBackdrop.hidden = false;
  document.body.style.overflow = "hidden";
});

const continueToJourneyButton =
  document.getElementById("continueToJourney") ||
  document.getElementById("viewCompletion");

if (continueToJourneyButton) {
  continueToJourneyButton.addEventListener("click", () => {
    // The submitted copy remains available to the mentor. The editable draft is cleared
    // so Day 1 does not reopen with answers already filled in.
    localStorage.removeItem(DRAFT_KEY);
    window.location.href = "index.html";
  });
}

const closeModalButton = document.getElementById("closeModal");
if (closeModalButton) {
  closeModalButton.addEventListener("click", () => {
    modalBackdrop.hidden = true;
    document.body.style.overflow = "";
  });
}

window.addEventListener("scroll", updateReadingProgress, { passive: true });

const marginMarkers = [...document.querySelectorAll(".margin-marker")];
const marginNotes = [...document.querySelectorAll(".margin-note")];

function closeMarginNote(note) {
  if (!note) return;
  note.hidden = true;
  note.classList.remove("is-opening");
  const marker = document.querySelector(`[data-note-target="${note.id}"]`);
  if (marker) marker.setAttribute("aria-expanded", "false");
}

function openMarginNote(note, marker) {
  marginNotes.forEach(other => {
    if (other !== note) closeMarginNote(other);
  });
  note.hidden = false;
  note.classList.remove("is-opening");
  requestAnimationFrame(() => note.classList.add("is-opening"));
  marker.setAttribute("aria-expanded", "true");
}

marginMarkers.forEach(marker => {
  marker.addEventListener("click", () => {
    const note = document.getElementById(marker.dataset.noteTarget);
    if (!note) return;
    if (marker.getAttribute("aria-expanded") === "true") closeMarginNote(note);
    else openMarginNote(note, marker);
  });
});

document.querySelectorAll(".margin-note-close").forEach(button => {
  button.addEventListener("click", () => closeMarginNote(button.closest(".margin-note")));
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape") marginNotes.forEach(closeMarginNote);
});

try {
  // Migrate a submission made with the earlier prototype so the mentor does not lose it.
  const legacyCompleted = localStorage.getItem(LEGACY_COMPLETION_KEY) === "day1";
  const existingSubmission = localStorage.getItem(SUBMISSION_KEY);
  const legacyDraft = localStorage.getItem(DRAFT_KEY);

  if (legacyCompleted && !existingSubmission && legacyDraft) {
    const migrated = JSON.parse(legacyDraft);
    localStorage.setItem(SUBMISSION_KEY, JSON.stringify({
      ...migrated,
      submittedAt: new Date().toISOString(),
      day: 1,
      status: "waiting-for-mentor"
    }));
    localStorage.setItem(JOURNEY_STATUS_KEY, "waiting-for-mentor");
  }

  const savedDraftRaw = localStorage.getItem(DRAFT_KEY);
  if (savedDraftRaw) {
    const savedDraft = JSON.parse(savedDraftRaw);
    writeFormState(savedDraft);
  }
} catch {
  localStorage.removeItem(DRAFT_KEY);
}

updateReadingProgress();
updateCompletion();
