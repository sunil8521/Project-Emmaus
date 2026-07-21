const MENTOR_KEY = 'project-emmaus-mentor-view-v1';
const originalSummary = document.getElementById('aiSummary').value;
const saveState = document.getElementById('mentorSaveState');
const textFields = ['aiSummary','privateObservation','marginNote','response1','response2','response3'];
let timer;
let recording = false;
let recorded = false;
let seconds = 0;
let recordingInterval;

function collectState(){
  const state = {};
  textFields.forEach(id => state[id] = document.getElementById(id)?.value || '');
  state.discernment = [...document.querySelectorAll('.discernment-grid input')].map(i=>i.checked);
  state.review = [...document.querySelectorAll('.review-checklist input')].map(i=>i.checked);
  state.recorded = recorded;
  state.seconds = seconds;
  state.savedMargin = !document.getElementById('savedMarginNote').hidden;
  return state;
}
function showSaving(){ saveState.innerHTML='<span class="save-dot"></span>Saving...'; saveState.classList.add('saving'); }
function showSaved(){ saveState.innerHTML='<span class="save-dot"></span>All changes saved'; saveState.classList.remove('saving'); }
function persist(){
  showSaving(); clearTimeout(timer); timer=setTimeout(()=>{localStorage.setItem(MENTOR_KEY,JSON.stringify(collectState()));showSaved();updateReview();},350);
}
function restore(){
  try{
    const state=JSON.parse(localStorage.getItem(MENTOR_KEY)); if(!state)return;
    textFields.forEach(id=>{if(state[id]!==undefined)document.getElementById(id).value=state[id]});
    [...document.querySelectorAll('.discernment-grid input')].forEach((i,n)=>{if(state.discernment)i.checked=state.discernment[n]});
    [...document.querySelectorAll('.review-checklist input')].forEach((i,n)=>{if(state.review)i.checked=state.review[n]});
    recorded=Boolean(state.recorded); seconds=state.seconds||0;
    if(state.savedMargin && state.marginNote){ showSavedMargin(); }
    updateRecordingDisplay(); updateReview();
  }catch{localStorage.removeItem(MENTOR_KEY)}
}
function updateReview(){
  const responses=['response1','response2','response3'].filter(id=>document.getElementById(id).value.trim().length>20).length;
  document.getElementById('responseCount').textContent=responses;
  document.getElementById('marginCount').textContent=document.getElementById('savedMarginNote').hidden?'0':'1';
  document.getElementById('audioCount').textContent=recorded?'1':'0';
}
function draft(type){
  const drafts={
    margin:"Sarah, I hear that repeated failure has led you to wonder whether God is tired of hearing you. Hebrews 4:16 does not tell struggling believers to stay away in shame, but to draw near to the throne of grace for mercy and timely help. Your need does not exhaust His grace.",
    1:"Sarah, thank you for being so honest. I hear both the weariness of years of struggle and your fear that God may be tired of hearing you. Scripture gives us a very different picture. Hebrews 4:14–16 invites us to draw near to the throne of grace precisely because we are weak and in need of mercy. Jesus also says in John 6:37 that the one who comes to Him He will never cast out. This course will not give you a technique that replaces Christ. My prayer is that you will learn to come to Him with your failure, believe the good news of His finished work, and fight sin from the security of being received by Him.",
    2:"You are right that the Christian life is not passive, Sarah. Scripture does call us to fight sin. But Romans 6 teaches us that we do not fight as people trying to create a new identity by effort. We fight as those who have been united with Christ in His death and resurrection. The Spirit's power does not eliminate effort; He changes its source and direction. Instead of striving to earn freedom, we act in faith because Christ has already broken sin's claim over us.",
    3:"I hear how shame has been pulling you away from prayer after you sin. Romans 8:1 says there is now no condemnation for those who are in Christ Jesus. That does not make sin unimportant, but it means condemnation is no longer your master. First John 1:9 calls us to confess and come into the light because God is faithful and just to forgive and cleanse us. When you fail, the gospel does not tell you to hide until you feel worthy. It calls you to return to Christ at once."
  };
  const target=type==='margin'?document.getElementById('marginNote'):document.getElementById(`response${type}`);
  target.value=drafts[type]; target.focus(); persist();
}

document.querySelectorAll('textarea,input[type="checkbox"]').forEach(el=>{el.addEventListener('input',persist);el.addEventListener('change',persist)});
document.querySelectorAll('.draft-button').forEach(btn=>btn.addEventListener('click',()=>draft(btn.dataset.draft)));
document.querySelector('.highlightable').addEventListener('click',()=>{const box=document.getElementById('marginComposer');box.hidden=!box.hidden;if(!box.hidden)document.getElementById('marginNote').focus();});
function showSavedMargin(){const text=document.getElementById('marginNote').value.trim();if(!text)return;document.getElementById('savedMarginText').textContent=text;document.getElementById('savedMarginNote').hidden=false;document.getElementById('marginComposer').hidden=true;updateReview();persist();}
document.getElementById('saveMarginNote').addEventListener('click',showSavedMargin);
document.getElementById('restoreSummary').addEventListener('click',()=>{document.getElementById('aiSummary').value=originalSummary;persist()});
function formatTime(s){return `${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`}
function updateRecordingDisplay(){document.getElementById('recordTime').textContent=formatTime(seconds);document.getElementById('recordStatus').textContent=recorded?`Audio saved (${formatTime(seconds)})`:'No audio recorded';document.getElementById('recordLabel').textContent=recording?'Stop recording':recorded?'Record again':'Begin recording';document.querySelector('.audio-recorder').classList.toggle('is-recording',recording)}
document.getElementById('mentorRecordButton').addEventListener('click',()=>{
  if(!recording){recording=true;recorded=false;seconds=0;recordingInterval=setInterval(()=>{seconds++;updateRecordingDisplay()},1000)}
  else{recording=false;recorded=true;clearInterval(recordingInterval);persist();updateReview()}
  updateRecordingDisplay();
});
document.getElementById('shareResponse').addEventListener('click',()=>{
  const checks=[...document.querySelectorAll('.review-checklist input')];
  if(!checks.every(i=>i.checked)){alert('Before sharing, please complete the three final review confirmations.');return}
  if(['response1','response2','response3'].some(id=>document.getElementById(id).value.trim().length<20)){alert('Please prepare a personal response to all three reflections before sharing.');return}
  document.getElementById('mentorModal').hidden=false;document.body.style.overflow='hidden';
});
document.getElementById('closeMentorModal').addEventListener('click',()=>{document.getElementById('mentorModal').hidden=true;document.body.style.overflow=''});
restore(); updateReview();
