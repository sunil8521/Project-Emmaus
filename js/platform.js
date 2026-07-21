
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

// Published Pastoral Interactions from the mentor review prototype
const PASTORAL_INTERACTIONS_KEY = 'project-emmaus-pastoral-interactions-v2';
const LEGACY_PASTORAL_INTERACTION_KEY = 'project-emmaus-pastoral-interaction-v1';
const STUDENT_REPLIES_KEY = 'project-emmaus-pastoral-replies-v2';
const returnedInteraction = document.getElementById('returnedPastoralInteraction');

const submittedResponses = {
  'reflection-1': "I've struggled with pornography since I was about thirteen. I've prayed about it so many times that I've honestly started wondering if God is tired of hearing me ask. I don't want to keep making promises that I'll never do it again because I always fail. I guess what I hope is that this course will finally give me something that actually works.",
  'reflection-2': "“Confident in the Spirit's power, not human effort.” I liked that sentence, but I don't really know what it means. Every time I've tried to stop sinning, I've had to use a lot of effort. If I don't fight hard, I'll just give in. So I'm confused about what this is saying.",
  'reflection-3': "I know Jesus died for my sins, and I believe the Bible is true. But most days I feel like God is disappointed with me. Sometimes I even avoid praying after I've sinned because I feel embarrassed. I know that's probably wrong, but it's honestly how I feel."
};

const reflectionLabels = {
  'reflection-1': 'Your first reflection',
  'reflection-2': 'Your second reflection',
  'reflection-3': 'Your third reflection'
};

function escapePastoralHtml(value) {
  return String(value).replace(/[&<>'"]/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;'
  })[character]);
}

function readPastoralInteractions() {
  try {
    const saved = JSON.parse(localStorage.getItem(PASTORAL_INTERACTIONS_KEY));
    if (Array.isArray(saved)) return saved;
    const legacy = JSON.parse(localStorage.getItem(LEGACY_PASTORAL_INTERACTION_KEY));
    return legacy?.passageId ? [{ ...legacy, id: legacy.id || `legacy-${Date.now()}` }] : [];
  } catch {
    return [];
  }
}

function readStudentReplies() {
  try {
    const replies = JSON.parse(localStorage.getItem(STUDENT_REPLIES_KEY));
    return replies && typeof replies === 'object' ? replies : {};
  } catch {
    return {};
  }
}

function highlightedResponseHtml(fullText, interactions) {
  const ordered = interactions
    .map(item => ({
      ...item,
      start: Math.max(0, Math.min(item.start, fullText.length)),
      end: Math.max(0, Math.min(item.end, fullText.length))
    }))
    .filter(item => item.end > item.start)
    .sort((a, b) => a.start - b.start || a.end - b.end);

  let cursor = 0;
  const pieces = [];
  ordered.forEach((item, index) => {
    if (item.start < cursor) return;
    pieces.push(escapePastoralHtml(fullText.slice(cursor, item.start)));
    pieces.push(`<mark class="returned-pastoral-anchor" data-interaction-id="${escapePastoralHtml(item.id)}" title="Pastoral interaction ${index + 1}">${escapePastoralHtml(fullText.slice(item.start, item.end))}</mark>`);
    cursor = item.end;
  });
  pieces.push(escapePastoralHtml(fullText.slice(cursor)));
  return pieces.join('');
}

function pastoralNoteHtml(interaction, number, reply) {
  const safeId = escapePastoralHtml(interaction.id);
  const panelId = `pastoral-response-${safeId}`;
  return `
    <article class="returned-mentor-note is-collapsed" data-interaction-id="${safeId}">
      <button class="returned-note-invitation" type="button" aria-expanded="false" aria-controls="${panelId}" data-toggle-pastoral-note="${safeId}">
        <span class="returned-invitation-leaf" aria-hidden="true">◆</span>
        <span>Mike's response</span>
        <span class="returned-invitation-caret" aria-hidden="true">⌄</span>
      </button>
      <div class="returned-note-letter" id="${panelId}" hidden>
        <div class="returned-note-heading">
          <div>
            <span class="margin-note-label">Pastoral Interaction ${number}</span>
            <strong>${escapePastoralHtml(interaction.mentor || 'Mike Cleveland')}</strong>
          </div>
          <button class="returned-note-fold" type="button" aria-label="Fold Mike's response" data-fold-pastoral-note="${safeId}">×</button>
        </div>
        <p>${escapePastoralHtml(interaction.note)}</p>
        <label class="student-reply-label">Continue this conversation
          <textarea rows="4" data-pastoral-reply="${safeId}" placeholder="Write a response to Mike...">${escapePastoralHtml(reply || '')}</textarea>
        </label>
        <button class="small-pastoral-reply" type="button" data-save-pastoral-reply="${safeId}">Save Reply</button>
      </div>
    </article>`;
}

function renderStudentPastoralInteractions() {
  if (!returnedInteraction) return;
  const interactions = readPastoralInteractions().filter(item => submittedResponses[item.passageId]);
  if (!interactions.length) {
    returnedInteraction.hidden = true;
    return;
  }

  const replies = readStudentReplies();
  const passageOrder = ['reflection-1', 'reflection-2', 'reflection-3'];
  const groups = passageOrder.map(passageId => ({
    passageId,
    interactions: interactions
      .filter(item => item.passageId === passageId)
      .sort((a, b) => a.start - b.start || String(a.createdAt).localeCompare(String(b.createdAt)))
  })).filter(group => group.interactions.length);

  returnedInteraction.innerHTML = `
    <div class="returned-interaction-intro">
      <span class="mentor-presence-mark" aria-hidden="true">◆</span>
      <div>
        <span class="section-label">Your Mentor Wrote Beside Your Words</span>
        <p>Mike's notes remain beside the exact words that prompted each conversation.</p>
      </div>
    </div>
    <div class="returned-interaction-groups">
      ${groups.map(group => `
        <section class="returned-interaction-group">
          <div class="returned-response-column">
            <span class="returned-reflection-label">${escapePastoralHtml(reflectionLabels[group.passageId])}</span>
            <div class="returned-response-text">${highlightedResponseHtml(submittedResponses[group.passageId], group.interactions)}</div>
          </div>
          <aside class="returned-living-margin" aria-label="Living Margin conversations">
            ${group.interactions.map((item, index) => pastoralNoteHtml(item, index + 1, replies[item.id])).join('')}
          </aside>
        </section>`).join('')}
    </div>`;

  returnedInteraction.hidden = false;

  function foldStudentPastoralNote(article) {
    if (!article) return;
    const invitation = article.querySelector('[data-toggle-pastoral-note]');
    const letter = article.querySelector('.returned-note-letter');
    article.classList.remove('is-open');
    article.classList.add('is-collapsed');
    invitation?.setAttribute('aria-expanded', 'false');
    if (letter) {
      letter.classList.remove('is-unfolding');
      letter.hidden = true;
    }
  }

  function unfoldStudentPastoralNote(article) {
    if (!article) return;
    returnedInteraction.querySelectorAll('.returned-mentor-note.is-open').forEach(other => {
      if (other !== article) foldStudentPastoralNote(other);
    });
    const invitation = article.querySelector('[data-toggle-pastoral-note]');
    const letter = article.querySelector('.returned-note-letter');
    article.classList.remove('is-collapsed');
    article.classList.add('is-open');
    invitation?.setAttribute('aria-expanded', 'true');
    if (letter) {
      letter.hidden = false;
      letter.classList.remove('is-unfolding');
      requestAnimationFrame(() => letter.classList.add('is-unfolding'));
    }
  }

  returnedInteraction.querySelectorAll('[data-toggle-pastoral-note]').forEach(button => {
    button.addEventListener('click', () => {
      const article = button.closest('.returned-mentor-note');
      if (button.getAttribute('aria-expanded') === 'true') {
        foldStudentPastoralNote(article);
      } else {
        unfoldStudentPastoralNote(article);
      }
    });
  });

  returnedInteraction.querySelectorAll('[data-fold-pastoral-note]').forEach(button => {
    button.addEventListener('click', () => foldStudentPastoralNote(button.closest('.returned-mentor-note')));
  });

  returnedInteraction.querySelectorAll('.returned-pastoral-anchor').forEach(anchor => {
    anchor.addEventListener('click', () => {
      const id = anchor.dataset.interactionId;
      const article = returnedInteraction.querySelector(`.returned-mentor-note[data-interaction-id="${CSS.escape(id)}"]`);
      unfoldStudentPastoralNote(article);
      article?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
    anchor.setAttribute('role', 'button');
    anchor.setAttribute('tabindex', '0');
    anchor.setAttribute('aria-label', 'Open Mike\'s response to these words');
    anchor.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        anchor.click();
      }
    });
  });

  returnedInteraction.querySelectorAll('[data-save-pastoral-reply]').forEach(button => {
    button.addEventListener('click', () => {
      const id = button.dataset.savePastoralReply;
      const textarea = returnedInteraction.querySelector(`[data-pastoral-reply="${CSS.escape(id)}"]`);
      const nextReplies = readStudentReplies();
      nextReplies[id] = textarea.value.trim();
      localStorage.setItem(STUDENT_REPLIES_KEY, JSON.stringify(nextReplies));
      showSaved();
      button.textContent = 'Reply Saved';
      setTimeout(() => button.textContent = 'Save Reply', 1400);
    });
  });
}

renderStudentPastoralInteractions();
