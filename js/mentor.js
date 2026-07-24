const DAY3_KEY = 'project-emmaus-day-3-v1';
const DAY3_SUBMISSION_KEY = 'project-emmaus-day-3-submission-v1';
const MENTOR_RESPONSE_KEY = 'project-emmaus-day-3-mentor-response-v1';
const JOURNEY_STATUS_KEY = 'project-emmaus-journey-status-v1';
const DAY3_MENTOR_STATUS_KEY = 'project-emmaus-day-3-mentor-status-v1';

const day3ChoiceLabels = {
  q1: { true: 'True', false: 'False' },
  q2: {
    a: 'God lowered His standards so that ordinary obedience would be enough.',
    b: 'The righteousness we need comes through faith in Christ, not through our own rule-keeping.',
    c: 'The Old Testament law is no longer relevant to the Christian life.',
    d: 'God grades on a curve, accounting for our sincere effort.'
  },
  q4: {
    a: 'God decided mercy was more important than justice and set the penalty aside.',
    b: 'Christ’s perfect life earned enough credit to balance out humanity’s sin.',
    c: 'God’s standards were adjusted to account for human weakness.',
    d: 'Christ absorbed the full punishment for sin so that God’s justice was satisfied and sinners could go free.'
  }
};

function readDay3Submission() {
  try {
    const raw = JSON.parse(localStorage.getItem(DAY3_SUBMISSION_KEY));
    if (raw?.responses) return raw.responses;
    return raw || JSON.parse(localStorage.getItem(DAY3_KEY)) || null;
  } catch {
    return null;
  }
}

function displayDay3Submission() {
  const submission = readDay3Submission();
  const answers = {
    q1: submission?.q1 ? day3ChoiceLabels.q1[submission.q1] : '',
    q2: submission?.q2 ? day3ChoiceLabels.q2[submission.q2] : '',
    q3: submission?.q3?.trim() || '',
    q4: submission?.q4 ? day3ChoiceLabels.q4[submission.q4] : '',
    q5: submission?.q5?.trim() || ''
  };

  Object.entries(answers).forEach(([key, value]) => {
    const target = document.getElementById(`studentAnswer${key.toUpperCase()}`);
    if (target) target.textContent = value || 'No Day Three response has been submitted yet.';
  });

  const summary = document.getElementById('aiSummary');
  if (!summary) return;
  if (!submission) {
    summary.value = "Complete Day 3 as the student, and Jody's actual submitted responses will be summarized here.";
    return;
  }

  summary.value = [
    `Jody answered the opening true-or-false question: ${answers.q1}.`,
    `She understands righteousness apart from the law as: ${answers.q2}`,
    `She completed Romans 3:24 with “${answers.q3}.”`,
    `She understands the cross this way: ${answers.q4}`,
    `In her personal reflection, Jody wrote: ${answers.q5}`
  ].join(' ');
}

displayDay3Submission();

const MENTOR_KEY = 'project-emmaus-mentor-view-day3-v1';
const INTERACTION_KEY = 'project-emmaus-day-3-pastoral-interactions-v1';
const LEGACY_INTERACTION_KEY = 'project-emmaus-day-3-pastoral-interaction-legacy';
const originalSummary = document.getElementById('aiSummary').value;
const saveState = document.getElementById('mentorSaveState');
const textFields = ['aiSummary', 'privateObservation', 'response1', 'response2', 'response3'];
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
      if (state[id] !== undefined) document.getElementById(id).value = state[id];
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
  const responses = ['response1', 'response2', 'response3']
    .filter(id => document.getElementById(id).value.trim().length > 20).length;
  document.getElementById('responseCount').textContent = responses;
  document.getElementById('marginCount').textContent = String(savedInteractions.length);
  document.getElementById('audioCount').textContent = recorded ? '1' : '0';
}

const discernmentGuidance = {
  'fear-rejection': 'You do not have to earn a welcome from God. In Christ, you are received and brought near by grace.',
  condemnation: 'When condemnation speaks, return to this promise: there is now no condemnation for those who are in Christ Jesus.',
  'self-reliance': 'Growth will not come by carrying this in your own strength. Christ has finished the work that secures your acceptance, and His Spirit supplies what He calls you to do.',
  'weak-assurance': 'Your assurance rests most securely in God’s promises and Christ’s completed work, not in how strong or successful you feel today.',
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
  return `${baseDraft}

${guidance.slice(0, 2).join(' ')}`;
}

function draft(type) {
  const submission = readDay3Submission() || {};
  const q1 = day3ChoiceLabels.q1[submission.q1] || 'what you recognized about justification';
  const q2 = day3ChoiceLabels.q2[submission.q2] || 'what you selected about righteousness apart from the law';
  const q4 = day3ChoiceLabels.q4[submission.q4] || 'what you selected about the cross satisfying justice and grace';
  const q5 = submission.q5?.trim() || 'what you shared about resting in God’s final verdict';
  const drafts = {
    margin: "Jody, thank you for putting this into words. I want to pause beside this sentence because it helps me understand where you are. Your standing before God rests securely in Christ's finished work.",
    1: `Jody, you recognized this truth about justification: “${q1}” Our right standing before God is never based on being good enough. It is a gift of grace received through faith in Jesus Christ.`,
    2: `Jody, you identified this gospel truth: “${q2}” You also recognized that “${q4}” The cross shows that God remains just while freely justifying those who trust in Jesus.`,
    3: `Jody, thank you for sharing this personally: “${q5}” I will be praying that the Lord helps you rest more deeply in His final verdict and grow from security rather than fear.`
  };
  const target = type === 'margin' ? marginNote : document.getElementById(`response${type}`);
  target.value = type === 'margin' ? drafts[type] : applyDiscernmentGuidance(drafts[type]);
  target.focus();
  persist();
}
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
  selectedPastoralQuote.textContent = `“${pendingSelection.quote}”`;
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
  note.innerHTML = `
    <div class="published-note-heading">
      <span class="published-note-mark" aria-hidden="true">◆</span>
      <div><span>Pastoral Interaction ${number}</span><strong>${escapeHtml(interaction.mentor || 'Mike Cleveland')}</strong></div>
    </div>
    <p>${escapeHtml(interaction.note)}</p>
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

function escapeHtml(value) {
  return value.replace(/[&<>'"]/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;'
  })[character]);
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
    alert('That selection overlaps an existing pastoral interaction. Please choose a different portion of Jody’s words.');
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
  if (['response1', 'response2', 'response3'].some(id => document.getElementById(id).value.trim().length < 20)) {
    alert('Please prepare a personal response to all three reflections before sharing.');
    return;
  }

  clearTimeout(timer);
  localStorage.setItem(MENTOR_KEY, JSON.stringify(collectState()));
  localStorage.setItem(MENTOR_RESPONSE_KEY, JSON.stringify({
    mentor: 'Mike Cleveland',
    sharedAt: new Date().toISOString(),
    responses: {
      response1: document.getElementById('response1').value.trim(),
      response2: document.getElementById('response2').value.trim(),
      response3: document.getElementById('response3').value.trim()
    },
    interactions: savedInteractions,
    audio: recorded ? { available: true, seconds } : { available: false, seconds: 0 }
  }));
  localStorage.setItem(DAY3_MENTOR_STATUS_KEY, 'response-shared');
  localStorage.setItem(JOURNEY_STATUS_KEY, 'day3-mentor-replied');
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
