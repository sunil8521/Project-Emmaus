const MENTOR_KEY = 'project-emmaus-mentor-view-v2';
const INTERACTION_KEY = 'project-emmaus-pastoral-interaction-v1';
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
let savedInteraction = readInteraction();

function readInteraction() {
  try {
    return JSON.parse(localStorage.getItem(INTERACTION_KEY));
  } catch {
    localStorage.removeItem(INTERACTION_KEY);
    return null;
  }
}

function collectState() {
  const state = {};
  textFields.forEach(id => state[id] = document.getElementById(id)?.value || '');
  state.discernment = [...document.querySelectorAll('.discernment-grid input')].map(input => input.checked);
  state.review = [...document.querySelectorAll('.review-checklist input')].map(input => input.checked);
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
    [...document.querySelectorAll('.review-checklist input')].forEach((input, index) => {
      if (state.review) input.checked = state.review[index];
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
  document.getElementById('marginCount').textContent = savedInteraction ? '1' : '0';
  document.getElementById('audioCount').textContent = recorded ? '1' : '0';
}

function draft(type) {
  const drafts = {
    margin: "Sarah, I hear that repeated failure has led you to wonder whether God is tired of hearing you. Hebrews 4:16 does not tell struggling believers to stay away in shame, but to draw near to the throne of grace for mercy and timely help. Your need does not exhaust His grace.",
    1: "Sarah, thank you for being so honest. I hear both the weariness of years of struggle and your fear that God may be tired of hearing you. Scripture gives us a very different picture. Hebrews 4:14–16 invites us to draw near to the throne of grace precisely because we are weak and in need of mercy. Jesus also says in John 6:37 that the one who comes to Him He will never cast out. This course will not give you a technique that replaces Christ. My prayer is that you will learn to come to Him with your failure, believe the good news of His finished work, and fight sin from the security of being received by Him.",
    2: "You are right that the Christian life is not passive, Sarah. Scripture does call us to fight sin. But Romans 6 teaches us that we do not fight as people trying to create a new identity by effort. We fight as those who have been united with Christ in His death and resurrection. The Spirit's power does not eliminate effort; He changes its source and direction. Instead of striving to earn freedom, we act in faith because Christ has already broken sin's claim over us.",
    3: "I hear how shame has been pulling you away from prayer after you sin. Romans 8:1 says there is now no condemnation for those who are in Christ Jesus. That does not make sin unimportant, but it means condemnation is no longer your master. First John 1:9 calls us to confess and come into the light because God is faithful and just to forgive and cleanse us. When you fail, the gospel does not tell you to hide until you feel worthy. It calls you to return to Christ at once."
  };
  const target = type === 'margin' ? marginNote : document.getElementById(`response${type}`);
  target.value = drafts[type];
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

function textPosition(root, targetOffset) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let consumed = 0;
  let node;
  while ((node = walker.nextNode())) {
    const next = consumed + node.nodeValue.length;
    if (targetOffset <= next) return { node, offset: Math.max(0, targetOffset - consumed) };
    consumed = next;
  }
  return null;
}

function renderInteraction(interaction) {
  document.querySelectorAll('.pastoral-anchor, .published-pastoral-note').forEach(element => {
    if (element.classList.contains('pastoral-anchor')) element.replaceWith(document.createTextNode(element.textContent));
    else element.remove();
  });
  document.querySelectorAll('.journal-response.has-living-margin').forEach(response => response.classList.remove('has-living-margin'));
  selectablePassages.forEach(passage => passage.normalize());
  if (!interaction) return;

  const passage = document.querySelector(`[data-passage-id="${interaction.passageId}"]`);
  if (!passage) return;
  const start = textPosition(passage, interaction.start);
  const end = textPosition(passage, interaction.end);
  if (!start || !end) return;

  const range = document.createRange();
  range.setStart(start.node, start.offset);
  range.setEnd(end.node, end.offset);
  const mark = document.createElement('mark');
  mark.className = 'pastoral-anchor';
  mark.title = 'Pastoral interaction attached here';
  try {
    range.surroundContents(mark);
  } catch {
    return;
  }

  const note = document.createElement('div');
  note.className = 'published-pastoral-note';
  note.innerHTML = `
    <div class="published-note-heading">
      <span class="published-note-mark" aria-hidden="true">◆</span>
      <div><span>Published Pastoral Interaction</span><strong>Mike Cleveland</strong></div>
    </div>
    <p>${escapeHtml(interaction.note)}</p>
    <button type="button" class="remove-interaction">Remove and choose different text</button>
  `;
  passage.insertAdjacentElement('afterend', note);
  passage.closest('.journal-response')?.classList.add('has-living-margin');
  note.querySelector('.remove-interaction').addEventListener('click', () => {
    localStorage.removeItem(INTERACTION_KEY);
    savedInteraction = null;
    renderInteraction(null);
    updateReview();
    showSaved();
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
  savedInteraction = {
    ...pendingSelection,
    note,
    mentor: 'Mike Cleveland',
    createdAt: new Date().toISOString()
  };
  localStorage.setItem(INTERACTION_KEY, JSON.stringify(savedInteraction));
  renderInteraction(savedInteraction);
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
    alert('Before sharing, please complete the three final review confirmations.');
    return;
  }
  if (['response1', 'response2', 'response3'].some(id => document.getElementById(id).value.trim().length < 20)) {
    alert('Please prepare a personal response to all three reflections before sharing.');
    return;
  }
  document.getElementById('mentorModal').hidden = false;
  document.body.style.overflow = 'hidden';
});

document.getElementById('closeMentorModal').addEventListener('click', () => {
  document.getElementById('mentorModal').hidden = true;
  document.body.style.overflow = '';
});

document.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    hideSelectionAction();
    if (!pastoralComposer.hidden) closeComposer();
  }
});

restore();
renderInteraction(savedInteraction);
updateReview();
