
const STORAGE_KEY = "project-emmaus-introduction-v2";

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
    if (data[name]) {
      const input = document.querySelector(`input[name="${name}"][value="${data[name]}"]`);
      if (input) input.checked = true;
    }
  });
  document.getElementById("q3").value = data.q3 || "";
  document.getElementById("q5").value = data.q5 || "";
  updateFeedback();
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
    localStorage.setItem(STORAGE_KEY, JSON.stringify(readFormState()));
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
    ? "Correct. This journey points beyond self-effort to union with Christ, the gospel, and the Spirit’s power."
    : "Look again at the section above. The course is specifically rejecting stronger willpower and better techniques as the source of lasting transformation.";
}

function updateCompletion() {
  const state = readFormState();
  const completed = [
    Boolean(state.q1),
    Boolean(state.q2),
    state.q3.trim().toLowerCase() === "beyond",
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
  });
  input.addEventListener("change", () => {
    saveForm();
    updateFeedback();
  });
});

document.getElementById("audioButton").addEventListener("click", event => {
  const button = event.currentTarget;
  const playing = button.dataset.playing === "true";
  button.dataset.playing = String(!playing);
  button.innerHTML = playing
    ? 'Play audio <span>2:14</span>'
    : 'Pause audio <span>1:58 remaining</span>';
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
  localStorage.setItem(STORAGE_KEY, JSON.stringify(readFormState()));
  showSaved();
  alert("Your work has been saved on this device. You can close the page and return later.");
}

document.getElementById("continueLaterTop").addEventListener("click", continueLater);
document.getElementById("continueLaterBottom").addEventListener("click", continueLater);

document.getElementById("submitLesson").addEventListener("click", () => {
  const state = readFormState();
  const missing = [];

  if (!state.q1) missing.push("your opening reflection");
  if (!state.q2) missing.push("the true or false question");
  if (state.q3.trim().toLowerCase() !== "beyond") missing.push("the fill-in-the-blank response");
  if (!state.q4) missing.push("the statement that feels most personal");
  if (state.q5.trim().length < 10) missing.push("a response for your mentor");

  if (missing.length) {
    alert(`Before submitting, please complete ${missing.join(", ")}.`);
    return;
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  modalBackdrop.hidden = false;
  document.body.style.overflow = "hidden";
});

function closeModal() {
  modalBackdrop.hidden = true;
  document.body.style.overflow = "";
}

document.getElementById("closeModal").addEventListener("click", closeModal);
document.getElementById("beginDayOne").addEventListener("click", () => {
  alert("Day 1 will be the next experience we design.");
  closeModal();
});
modalBackdrop.addEventListener("click", event => {
  if (event.target === modalBackdrop) closeModal();
});

window.addEventListener("scroll", updateReadingProgress, { passive: true });

try {
  const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
  writeFormState(saved);
} catch {
  localStorage.removeItem(STORAGE_KEY);
}

updateReadingProgress();
updateCompletion();


// Emmaus Reader 1.0: gentle margin mentoring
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
    if (marker.getAttribute("aria-expanded") === "true") {
      closeMarginNote(note);
    } else {
      openMarginNote(note, marker);
    }
  });
});

document.querySelectorAll(".margin-note-close").forEach(button => {
  button.addEventListener("click", () => closeMarginNote(button.closest(".margin-note")));
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape") marginNotes.forEach(closeMarginNote);
});

// Published Pastoral Interaction from the mentor review prototype
const PASTORAL_INTERACTION_KEY = 'project-emmaus-pastoral-interaction-v1';
const STUDENT_REPLY_KEY = 'project-emmaus-pastoral-reply-v1';
const returnedInteraction = document.getElementById('returnedPastoralInteraction');
const returnedResponseText = document.getElementById('returnedResponseText');
const returnedNoteMarker = document.getElementById('returnedNoteMarker');
const returnedMentorNote = document.getElementById('returnedMentorNote');
const returnedMentorNoteText = document.getElementById('returnedMentorNoteText');
const studentPastoralReply = document.getElementById('studentPastoralReply');

const submittedResponses = {
  'reflection-1': "I've struggled with pornography since I was about thirteen. I've prayed about it so many times that I've honestly started wondering if God is tired of hearing me ask. I don't want to keep making promises that I'll never do it again because I always fail. I guess what I hope is that this course will finally give me something that actually works.",
  'reflection-2': "“Confident in the Spirit's power, not human effort.” I liked that sentence, but I don't really know what it means. Every time I've tried to stop sinning, I've had to use a lot of effort. If I don't fight hard, I'll just give in. So I'm confused about what this is saying.",
  'reflection-3': "I know Jesus died for my sins, and I believe the Bible is true. But most days I feel like God is disappointed with me. Sometimes I even avoid praying after I've sinned because I feel embarrassed. I know that's probably wrong, but it's honestly how I feel."
};

function escapePastoralHtml(value) {
  return value.replace(/[&<>'"]/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;'
  })[character]);
}

function renderStudentPastoralInteraction() {
  if (!returnedInteraction) return;
  let interaction;
  try {
    interaction = JSON.parse(localStorage.getItem(PASTORAL_INTERACTION_KEY));
  } catch {
    interaction = null;
  }
  if (!interaction || !submittedResponses[interaction.passageId]) {
    returnedInteraction.hidden = true;
    return;
  }

  const fullText = submittedResponses[interaction.passageId];
  const start = Math.max(0, Math.min(interaction.start, fullText.length));
  const end = Math.max(start, Math.min(interaction.end, fullText.length));
  returnedResponseText.innerHTML = [
    escapePastoralHtml(fullText.slice(0, start)),
    `<mark class="returned-pastoral-anchor">${escapePastoralHtml(fullText.slice(start, end))}</mark>`,
    escapePastoralHtml(fullText.slice(end))
  ].join('');
  returnedMentorNoteText.textContent = interaction.note;
  studentPastoralReply.value = localStorage.getItem(STUDENT_REPLY_KEY) || '';
  returnedInteraction.hidden = false;
}

function closeReturnedNote() {
  returnedMentorNote.hidden = true;
  returnedNoteMarker.setAttribute('aria-expanded', 'false');
}

if (returnedNoteMarker) {
  returnedNoteMarker.addEventListener('click', () => {
    const willOpen = returnedMentorNote.hidden;
    returnedMentorNote.hidden = !willOpen;
    returnedNoteMarker.setAttribute('aria-expanded', String(willOpen));
    if (willOpen) returnedMentorNote.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });

  document.getElementById('closeReturnedMentorNote').addEventListener('click', closeReturnedNote);
  document.getElementById('savePastoralReply').addEventListener('click', () => {
    localStorage.setItem(STUDENT_REPLY_KEY, studentPastoralReply.value.trim());
    showSaved();
  });
}

renderStudentPastoralInteraction();
