/*
  Project Emmaus — Mentor Tool (mentor.js)
  =========================================
  Generalized to work for ANY lesson (Introduction, Day 1, Day 2, Day 3,
  and every future day) via a ?lesson=<id> URL parameter, reading
  question data from course-data.js instead of hardcoding one day's
  content. mentor-dashboard.html links here with the correct lesson id
  for whichever submission is pending.

  The passage-selection / Living Margin anchoring logic (capturing a
  text selection, publishing a note beside it) is unchanged from the
  original Day 3 implementation — it already worked generically on any
  .selectable-passage element regardless of content.
*/

const params = new URLSearchParams(window.location.search);
const pendingLessons = emmausPendingLessons();
const LESSON_ID = params.get('lesson') || (pendingLessons[0] && pendingLessons[0].id) || 'introduction';
const LESSON = emmausGetLessonById(LESSON_ID) || emmausGetLessonById('introduction');

const KEYS = emmausKeys(LESSON.id);
const SUBMISSION_KEY = KEYS.submission;
const MENTOR_RESPONSE_KEY = KEYS.mentorResponse;
const MENTOR_KEY = KEYS.mentorDraft;
const INTERACTION_KEY = KEYS.interactions;
const STUDENT_REPLY_KEY = KEYS.studentReply;
const LEGACY_INTERACTION_KEY = `project-emmaus-${LESSON.id}-pastoral-interaction-legacy`;

/* ---------- Set the page chrome for this lesson ---------- */
document.getElementById('mentorSubmissionLine').textContent = `${LESSON.label} submission`;
document.getElementById('mentorCourseLine').textContent = EMMAUS_COURSE_TITLE;
document.getElementById('readHeading').textContent = `What Jody Shared in ${LESSON.label}`;
document.title = `Project Emmaus | Mentor View \u2014 ${LESSON.label}`;

/* ---------- Reading and formatting the student's submission ---------- */

function readSubmission() {
  try {
    const raw = JSON.parse(localStorage.getItem(SUBMISSION_KEY));
    if (raw && raw.responses) return raw.responses;
    return raw || null;
  } catch {
    return null;
  }
}

function formatAnswer(question, rawValue) {
  if (!rawValue && rawValue !== false) return '';
  if (question.kind === 'boolean') return rawValue === 'true' ? 'True' : rawValue === 'false' ? 'False' : '';
  if (question.kind === 'choice') {
    const label = question.choices && question.choices[rawValue];
    return label ? `${String(rawValue).toUpperCase()}. ${label}` : String(rawValue);
  }
  // text / fill-blank: Day 1's q3 is stored as four separate sub-fields
  // (q3a-q3d); everything else is a plain string.
  if (typeof rawValue === 'object') {
    return Object.values(rawValue).filter(Boolean).join(' / ');
  }
  return String(rawValue).trim();
}

function readAnswersForDisplay() {
  const submission = readSubmission() || {};
  const answers = {};
  LESSON.questions.forEach(q => {
    if (q.id === 'q3' && LESSON.id === 'day1') {
      answers[q.id] = formatAnswer(q, { a: submission.q3a, b: submission.q3b, c: submission.q3c, d: submission.q3d });
    } else if (q.id === 'q3' && LESSON.id === 'introduction') {
      answers[q.id] = formatAnswer(q, { a: submission.q3a, b: submission.q3b });
    } else {
      answers[q.id] = formatAnswer(q, submission[q.id]);
    }
  });
  return answers;
}

const NO_SUBMISSION_TEXT = `No ${LESSON.label} response has been submitted yet.`;

/* ---------- Render "What They Shared Today" ---------- */

function passageIdFor(questionId) {
  return `${LESSON.id}-${questionId}`;
}

function renderJournalResponses() {
  const container = document.getElementById('journalResponses');
  const answers = readAnswersForDisplay();
  container.innerHTML = LESSON.questions.map((q, index) => {
    const value = answers[q.id] || NO_SUBMISSION_TEXT;
    return `<div class="journal-response" data-response="${index + 1}">
      <div class="question-number">${q.kind === 'text' ? 'Reflection' : 'Understanding'} ${index + 1}</div>
      <h3>${escapeHtml(q.prompt)}</h3>
      <blockquote class="selectable-passage" data-passage-id="${passageIdFor(q.id)}" id="studentAnswer${q.id.toUpperCase()}">${escapeHtml(value)}</blockquote>
    </div>`;
  }).join('');
}

function buildSummary() {
  const submission = readSubmission();
  if (!submission) {
    return `Complete ${LESSON.label} as the student, and Jody's actual submitted responses will be summarized here.`;
  }
  const answers = readAnswersForDisplay();
  return LESSON.questions.map(q => {
    const value = answers[q.id];
    if (!value) return '';
    return `On "${q.prompt.length > 60 ? q.prompt.slice(0, 60) + '\u2026' : q.prompt}" Jody shared: ${value}`;
  }).filter(Boolean).join(' ');
}

/* ---------- Render response composers ---------- */

function renderResponseComposers() {
  const container = document.getElementById('responseComposers');
  const labels = LESSON.respondLabels || LESSON.respondTo.map(() => 'Jody\u2019s reflection');
  const suggested = LESSON.suggestedScripture || {};
  const answers = readAnswersForDisplay();
  const studentReplies = readStudentReplies();
  container.innerHTML = LESSON.respondTo.map((qId, index) => {
    const num = index + 1;
    const label = labels[index] || 'Jody\u2019s reflection';
    const scripture = suggested[qId];
    const studentAnswer = answers[qId] || '';
    const replyText = studentReplies.responses && studentReplies.responses[`response${num}`];
    const replyBlock = replyText
      ? `<div class="student-reply-received"><span class="student-reply-label">Jody replied</span><p>${escapeHtml(replyText)}</p></div>`
      : '';
    return `<div class="response-composer">
      <div class="composer-heading"><span>Response to ${escapeHtml(label)}</span>${scripture ? `<span class="scripture-suggestion">Suggested: ${escapeHtml(scripture)}</span>` : ''}</div>
      <p class="composer-prefill-note">Jody\u2019s answer is shown below so you know what you\u2019re responding to. Begin typing to write your response \u2014 it will replace her words.</p>
      <textarea id="response${num}" data-original-answer="${escapeHtml(studentAnswer)}" placeholder="Respond to ${escapeHtml(label)}..." rows="8">${escapeHtml(studentAnswer)}</textarea>
      <button class="draft-button" data-draft="${num}" type="button">Help Me Draft This</button>
      ${replyBlock}
    </div>`;
  }).join('');
}

function escapeHtml(value) {
  return String(value || '').replace(/[&<>'"]/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;'
  })[character]);
}

function readStudentReplies() {
  try { return JSON.parse(localStorage.getItem(STUDENT_REPLY_KEY)) || { responses: {}, margin: {} }; }
  catch { return { responses: {}, margin: {} }; }
}

renderJournalResponses();
renderResponseComposers();
document.getElementById('aiSummary').value = buildSummary();

/* ---------- Persistence of the mentor's in-progress draft ---------- */

const originalSummary = document.getElementById('aiSummary').value;
const saveState = document.getElementById('mentorSaveState');
const textFields = ['aiSummary', 'privateObservation', ...LESSON.respondTo.map((_, i) => `response${i + 1}`)];
const selectablePassages = [...document.querySelectorAll('.selectable-passage')];
const selectionAction = document.getElementById('selectionAction');
const beginPastoralNote = document.getElementById('beginPastoralNote');
const pastoralComposer = document.getElementById('pastoralComposer');
const selectedPastoralQuote = document.getElementById('selectedPastoralQuote');
const marginNote = document.getElementById('marginNote');

let timer;
let recording = false;
let recorded = false;
let seconds = 0;
let recordingInterval;
let pendingSelection = null;
let savedInteractions = readInteractions();

function readInteractions() {
  try {
    const saved = JSON.parse(localStorage.getItem(INTERACTION_KEY));
    if (Array.isArray(saved)) return saved;

    const legacy = JSON.parse(localStorage.getItem(LEGACY_INTERACTION_KEY));
    if (legacy && legacy.passageId) {
      const migrated = [{ ...legacy, id: legacy.id || createInteractionId() }];
      localStorage.setItem(INTERACTION_KEY, JSON.stringify(migrated));
      localStorage.removeItem(LEGACY_INTERACTION_KEY);
      return migrated;
    }
  } catch {
    localStorage.removeItem(INTERACTION_KEY);
  }
  return [];
}

function createInteractionId() {
  if (window.crypto?.randomUUID) return window.crypto.randomUUID();
  return `pastoral-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function collectState() {
  const state = {};
  textFields.forEach(id => state[id] = document.getElementById(id)?.value || '');
  state.discernment = [...document.querySelectorAll('.discernment-grid input')].map(input => input.checked);
  state.recorded = recorded;
  state.seconds = seconds;
  return state;
}

function showSaving() {
  saveState.innerHTML = '<span class="save-dot"></span>Saving...';
  saveState.classList.add('saving');
}

function showSaved() {
  saveState.innerHTML = '<span class="save-dot"></span>All changes saved';
  saveState.classList.remove('saving');
}

function persist() {
  showSaving();
  clearTimeout(timer);
  timer = setTimeout(() => {
    localStorage.setItem(MENTOR_KEY, JSON.stringify(collectState()));
    showSaved();
    updateReview();
  }, 350);
}

function restore() {
  try {
    const state = JSON.parse(localStorage.getItem(MENTOR_KEY));
    if (!state) return;
    textFields.forEach(id => {
      if (state[id] !== undefined) {
        const el = document.getElementById(id);
        if (el) el.value = state[id];
      }
    });
    [...document.querySelectorAll('.discernment-grid input')].forEach((input, index) => {
      if (state.discernment) input.checked = state.discernment[index];
    });
    recorded = Boolean(state.recorded);
    seconds = state.seconds || 0;
    updateRecordingDisplay();
  } catch {
    localStorage.removeItem(MENTOR_KEY);
  }
}

function updateReview() {
  const responses = LESSON.respondTo
    .map((_, i) => document.getElementById(`response${i + 1}`))
    .filter(el => el && el.value.trim().length > 20).length;
  document.getElementById('responseCount').textContent = responses;
  document.getElementById('marginCount').textContent = String(savedInteractions.length);
  document.getElementById('audioCount').textContent = recorded ? '1' : '0';
}

/* ---------- Discernment guidance (generic, not lesson-specific) ---------- */

const discernmentGuidance = {
  'fear-rejection': 'You do not have to earn a welcome from God. In Christ, you are received and brought near by grace.',
  condemnation: 'When condemnation speaks, return to this promise: there is now no condemnation for those who are in Christ Jesus.',
  'self-reliance': 'Growth will not come by carrying this in your own strength. Christ has finished the work that secures your acceptance, and His Spirit supplies what He calls you to do.',
  'weak-assurance': 'Your assurance rests most securely in God\u2019s promises and Christ\u2019s completed work, not in how strong or successful you feel today.',
  sanctification: 'Obedience matters deeply, but it grows from grace and life in Christ. It is never the price you pay to make God receive you.',
  repentance: 'Where the Lord exposes sin, His invitation is not to hide but to turn toward Him, trusting both His mercy and His power to change us.'
};

function selectedDiscernmentGuidance() {
  return [...document.querySelectorAll('.discernment-grid input:checked')]
    .map(input => discernmentGuidance[input.dataset.theme])
    .filter(Boolean);
}

function applyDiscernmentGuidance(baseDraft) {
  const guidance = selectedDiscernmentGuidance();
  if (!guidance.length) return baseDraft;
  return `${baseDraft}\n\n${guidance.slice(0, 2).join(' ')}`;
}

/* ---------- Draft-helper text (DD-011 / DD-020: AI assists expression,
   never determines the student's needs; the mentor edits every word) ---------- */

function draft(type) {
  if (type === 'margin') {
    const quote = pendingSelection ? pendingSelection.quote : 'what you shared';
    const text = `Jody, thank you for putting this into words. I want to pause beside this because it helps me understand where you are: "${quote}" I\u2019m praying for you as you take this to heart.`;
    marginNote.value = text;
    marginNote.focus();
    persist();
    return;
  }
  const index = Number(type) - 1;
  const qId = LESSON.respondTo[index];
  const question = LESSON.questions.find(q => q.id === qId);
  const answers = readAnswersForDisplay();
  const answer = answers[qId] || 'what you shared';
  const label = (LESSON.respondLabels && LESSON.respondLabels[index]) || 'your reflection';
  const baseDraft = `Jody, thank you for sharing your thoughts on ${label}. You wrote or selected: "${answer}" I want to affirm what\u2019s true here and gently point you further into what Scripture says about this.`;
  const target = document.getElementById(`response${type}`);
  if (!target) return;
  target.value = applyDiscernmentGuidance(baseDraft);
  target.focus();
  persist();
}

/* ---------- Text-selection and Living Margin anchoring (unchanged logic) ---------- */

function getTextOffset(root, node, offset) {
  const range = document.createRange();
  range.selectNodeContents(root);
  range.setEnd(node, offset);
  return range.toString().length;
}

function clearBrowserSelection() {
  const selection = window.getSelection();
  if (selection) selection.removeAllRanges();
}

function hideSelectionAction() {
  selectionAction.hidden = true;
}

function placeSelectionAction(rect) {
  const top = rect.bottom + window.scrollY + 10;
  const left = Math.min(
    window.scrollX + rect.left + (rect.width / 2),
    document.documentElement.clientWidth - 100
  );
  selectionAction.style.top = `${top}px`;
  selectionAction.style.left = `${left}px`;
  selectionAction.hidden = false;
}

function captureSelection() {
  if (!pastoralComposer.hidden) return;
  const selection = window.getSelection();
  if (!selection || selection.rangeCount === 0 || selection.isCollapsed) {
    hideSelectionAction();
    return;
  }

  const range = selection.getRangeAt(0);
  const passage = selectablePassages.find(item => item.contains(range.commonAncestorContainer));
  if (!passage || !passage.contains(range.startContainer) || !passage.contains(range.endContainer)) {
    hideSelectionAction();
    return;
  }

  const quote = range.toString().replace(/\s+/g, ' ').trim();
  if (quote.length < 2) {
    hideSelectionAction();
    return;
  }

  pendingSelection = {
    passageId: passage.dataset.passageId,
    start: getTextOffset(passage, range.startContainer, range.startOffset),
    end: getTextOffset(passage, range.endContainer, range.endOffset),
    quote
  };
  placeSelectionAction(range.getBoundingClientRect());
}

function openComposer() {
  if (!pendingSelection) return;
  hideSelectionAction();
  selectedPastoralQuote.textContent = `\u201c${pendingSelection.quote}\u201d`;
  marginNote.value = '';
  pastoralComposer.hidden = false;
  document.body.classList.add('composer-open');
  clearBrowserSelection();
  marginNote.focus();
}

function closeComposer() {
  pastoralComposer.hidden = true;
  document.body.classList.remove('composer-open');
  pendingSelection = null;
  marginNote.value = '';
  clearBrowserSelection();
}

function renderPassageWithAnchors(passage, interactions) {
  const originalText = passage.dataset.originalText || passage.textContent;
  passage.dataset.originalText = originalText;
  passage.textContent = '';

  const valid = interactions
    .map(item => ({
      ...item,
      start: Math.max(0, Math.min(item.start, originalText.length)),
      end: Math.max(0, Math.min(item.end, originalText.length))
    }))
    .filter(item => item.end > item.start)
    .sort((a, b) => a.start - b.start || a.end - b.end);

  let cursor = 0;
  valid.forEach((item, index) => {
    if (item.start < cursor) return;
    passage.append(document.createTextNode(originalText.slice(cursor, item.start)));
    const mark = document.createElement('mark');
    mark.className = 'pastoral-anchor';
    mark.dataset.interactionId = item.id;
    mark.title = `Pastoral interaction ${index + 1} attached here`;
    mark.textContent = originalText.slice(item.start, item.end);
    passage.append(mark);
    cursor = item.end;
  });
  passage.append(document.createTextNode(originalText.slice(cursor)));
}

function makePastoralNote(interaction, number) {
  const note = document.createElement('article');
  note.className = 'published-pastoral-note';
  note.dataset.interactionId = interaction.id;
  const studentReplies = readStudentReplies();
  const replyText = studentReplies.margin && studentReplies.margin[interaction.id];
  const replyBlock = replyText
    ? `<div class="student-reply-received"><span class="student-reply-label">Jody replied</span><p>${escapeHtml(replyText)}</p></div>`
    : '';
  note.innerHTML = `
    <div class="published-note-heading">
      <span class="published-note-mark" aria-hidden="true">◆</span>
      <div><span>Pastoral Interaction ${number}</span><strong>${escapeHtml(interaction.mentor || 'Mike Cleveland')}</strong></div>
    </div>
    <p>${escapeHtml(interaction.note)}</p>
    ${replyBlock}
    <button type="button" class="remove-interaction">Remove this note</button>
  `;
  note.querySelector('.remove-interaction').addEventListener('click', () => {
    savedInteractions = savedInteractions.filter(item => item.id !== interaction.id);
    localStorage.setItem(INTERACTION_KEY, JSON.stringify(savedInteractions));
    renderInteractions(savedInteractions);
    updateReview();
    showSaved();
  });
  return note;
}

function renderInteractions(interactions) {
  document.querySelectorAll('.living-margin-stack').forEach(stack => stack.remove());
  document.querySelectorAll('.journal-response.has-living-margin').forEach(response => response.classList.remove('has-living-margin'));

  selectablePassages.forEach(passage => {
    const passageInteractions = interactions
      .filter(item => item.passageId === passage.dataset.passageId)
      .sort((a, b) => a.start - b.start || a.createdAt.localeCompare(b.createdAt));

    renderPassageWithAnchors(passage, passageInteractions);
    if (!passageInteractions.length) return;

    const stack = document.createElement('aside');
    stack.className = 'living-margin-stack';
    stack.setAttribute('aria-label', 'Living Margin pastoral conversations');
    passageInteractions.forEach((interaction, index) => stack.append(makePastoralNote(interaction, index + 1)));
    passage.insertAdjacentElement('afterend', stack);
    passage.closest('.journal-response')?.classList.add('has-living-margin');
  });
}

function publishPastoralNote() {
  const note = marginNote.value.trim();
  if (!pendingSelection || note.length < 10) {
    alert('Please write a thoughtful note before publishing.');
    return;
  }

  const overlapsExisting = savedInteractions.some(item =>
    item.passageId === pendingSelection.passageId &&
    pendingSelection.start < item.end &&
    pendingSelection.end > item.start
  );
  if (overlapsExisting) {
    alert('That selection overlaps an existing pastoral interaction. Please choose a different portion of Jody\u2019s words.');
    return;
  }

  savedInteractions.push({
    ...pendingSelection,
    id: createInteractionId(),
    note,
    mentor: 'Mike Cleveland',
    createdAt: new Date().toISOString()
  });
  localStorage.setItem(INTERACTION_KEY, JSON.stringify(savedInteractions));
  renderInteractions(savedInteractions);
  pastoralComposer.hidden = true;
  document.body.classList.remove('composer-open');
  pendingSelection = null;
  marginNote.value = '';
  showSaved();
  updateReview();
}

function formatTime(value) {
  return `${String(Math.floor(value / 60)).padStart(2, '0')}:${String(value % 60).padStart(2, '0')}`;
}

function updateRecordingDisplay() {
  document.getElementById('recordTime').textContent = formatTime(seconds);
  document.getElementById('recordStatus').textContent = recorded ? `Audio saved (${formatTime(seconds)})` : 'No audio recorded';
  document.getElementById('recordLabel').textContent = recording ? 'Stop recording' : recorded ? 'Record again' : 'Begin recording';
  document.querySelector('.audio-recorder').classList.toggle('is-recording', recording);
}

document.querySelectorAll('textarea:not(#marginNote), input[type="checkbox"]').forEach(element => {
  element.addEventListener('input', persist);
  element.addEventListener('change', persist);
});

document.querySelectorAll('.draft-button').forEach(button => {
  button.addEventListener('click', () => draft(button.dataset.draft));
});

selectablePassages.forEach(passage => {
  passage.addEventListener('mouseup', () => setTimeout(captureSelection, 0));
  passage.addEventListener('keyup', event => {
    if (event.key === 'Shift' || event.key.startsWith('Arrow')) setTimeout(captureSelection, 0);
  });
});

document.addEventListener('mousedown', event => {
  if (!selectionAction.contains(event.target) && !event.target.closest('.selectable-passage')) hideSelectionAction();
});

beginPastoralNote.addEventListener('click', openComposer);
document.getElementById('cancelPastoralNote').addEventListener('click', closeComposer);
document.getElementById('saveMarginNote').addEventListener('click', publishPastoralNote);

document.getElementById('restoreSummary').addEventListener('click', () => {
  document.getElementById('aiSummary').value = originalSummary;
  persist();
});

document.getElementById('mentorRecordButton').addEventListener('click', () => {
  if (!recording) {
    recording = true;
    recorded = false;
    seconds = 0;
    recordingInterval = setInterval(() => {
      seconds += 1;
      updateRecordingDisplay();
    }, 1000);
  } else {
    recording = false;
    recorded = true;
    clearInterval(recordingInterval);
    persist();
    updateReview();
  }
  updateRecordingDisplay();
});

document.getElementById('shareResponse').addEventListener('click', () => {
  const checks = [...document.querySelectorAll('.review-checklist input')];
  if (!checks.every(input => input.checked)) {
    alert('Before sharing, please complete all four final review confirmations.');
    return;
  }
  const responseIds = LESSON.respondTo.map((_, i) => `response${i + 1}`);
  if (responseIds.some(id => (document.getElementById(id)?.value || '').trim().length < 20)) {
    alert('Please prepare a personal response to each reflection before sharing.');
    return;
  }
  const unchanged = responseIds.some(id => {
    const el = document.getElementById(id);
    if (!el) return false;
    return el.value.trim() === (el.dataset.originalAnswer || '').trim();
  });
  if (unchanged) {
    alert('One of your responses still shows only Jody\u2019s original answer. Please write your own personal response before sharing.');
    return;
  }

  clearTimeout(timer);
  localStorage.setItem(MENTOR_KEY, JSON.stringify(collectState()));
  const responses = {};
  responseIds.forEach(id => { responses[id] = document.getElementById(id).value.trim(); });
  localStorage.setItem(MENTOR_RESPONSE_KEY, JSON.stringify({
    mentor: 'Mike Cleveland',
    sharedAt: new Date().toISOString(),
    responses,
    interactions: savedInteractions,
    audio: recorded ? { available: true, seconds } : { available: false, seconds: 0 }
  }));
  emmausSetLessonStatus(LESSON.id, EMMAUS_STATUS.MENTOR_REPLIED);
  showSaved();
  document.getElementById('mentorModal').hidden = false;
  document.body.style.overflow = 'hidden';
});

document.getElementById('closeMentorModal').addEventListener('click', () => {
  window.location.href = 'mentor-dashboard.html';
});

document.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    hideSelectionAction();
    if (!pastoralComposer.hidden) closeComposer();
  }
});

restore();
document.querySelectorAll('.discernment-grid input').forEach(input => { input.checked = false; });
document.querySelectorAll('.review-checklist input').forEach(input => { input.checked = false; });
renderInteractions(savedInteractions);
updateReview();
