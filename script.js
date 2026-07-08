const prayers = [
  {name:'Fajr', time:'4:12 AM'},
  {name:'Dhuhr', time:'12:24 PM'},
  {name:'Asr', time:'4:47 PM'},
  {name:'Maghrib', time:'7:18 PM'},
  {name:'Isha', time:'8:42 PM'}
];
const list = document.getElementById('prayerList');
prayers.forEach((p,i)=>{
  const card = document.createElement('div');
  card.className = 'prayer-card';
  card.innerHTML = `
    <div class="prayer-icon">${p.name[0]}</div>
    <div class="prayer-info">
      <div class="prayer-name">${p.name}</div>
      <div class="prayer-time">${p.time}</div>
    </div>
    <div class="check" data-i="${i}" data-state="pending"></div>`;
  list.appendChild(card);
});

function updateClock(){
  const now = new Date();
  document.getElementById('clock').textContent = now.toLocaleTimeString('en-US');
  const h = now.getHours();
  const g = h<12?'Good Morning':h<17?'Good Afternoon':h<20?'Good Evening':'Good Night';
  document.getElementById('timeGreeting').textContent = g;
  document.getElementById('gregDate').textContent = now.toLocaleDateString('en-US',{weekday:'short',day:'numeric',month:'short',year:'numeric'});
  try{
    document.getElementById('hijriDate').textContent = new Intl.DateTimeFormat('en-TN-u-ca-islamic',{day:'numeric',month:'long',year:'numeric'}).format(now);
  }catch(e){}
}
updateClock();
setInterval(updateClock,1000);

function showCelebration(title, text){
  document.getElementById('celebrateTitle').textContent = title;
  document.getElementById('celebrateText').textContent = text;
  document.getElementById('celebrate').classList.add('show');
  fireSparkleBurst();
}

function fireSparkleBurst(){
  const count = 18;
  for(let i=0;i<count;i++){
    const s = document.createElement('div');
    s.className = 'burst-sparkle';
    s.textContent = '✦';
    const angle = Math.random()*Math.PI*2;
    const dist = 80 + Math.random()*140;
    s.style.setProperty('--tx', Math.cos(angle)*dist + 'px');
    s.style.setProperty('--ty', Math.sin(angle)*dist + 'px');
    s.style.animationDelay = (Math.random()*0.15) + 's';
    s.style.fontSize = (12 + Math.random()*10) + 'px';
    document.body.appendChild(s);
    setTimeout(()=> s.remove(), 1200);
  }
}

function checkAllDone(){
  const allPrayersDone = [...document.querySelectorAll('.prayer-card .check')].every(c=>c.dataset.state==='done');
  const quranSel = document.querySelector('#quranOptions .opt.selected');
  const duaSel = document.querySelector('#duaOptions .opt.selected');
  const quranDone = quranSel && quranSel.dataset.val !== 'Not yet';
  const duaDone = duaSel && duaSel.dataset.val === 'Made Dua';
  if(allPrayersDone && quranDone && duaDone){
    showCelebration('MashaAllah, day complete!','Every prayer, Quran and Dua recorded today. Rabbana taqabbal minna — may Allah accept it from you.');
  }
}

document.querySelectorAll('.prayer-card .check').forEach(c=>{
  c.addEventListener('click',()=>{
    const order = ['pending','done','missed'];
    const next = order[(order.indexOf(c.dataset.state) + 1) % order.length];
    c.dataset.state = next;
    c.classList.remove('done','missed');
    if(next==='done'){ c.classList.add('done'); c.textContent = '✓'; }
    else if(next==='missed'){ c.classList.add('missed'); c.textContent = '✕'; }
    else { c.textContent = ''; }
    checkAllDone();
  });
});

function wireOptionGroup(containerId, onChange){
  const group = document.getElementById(containerId);
  group.querySelectorAll('.opt').forEach(o=>{
    o.addEventListener('click',function(){
      group.querySelectorAll('.opt').forEach(x=>x.classList.remove('selected'));
      this.classList.add('selected');
      if(onChange) onChange(this.dataset.val);
      checkAllDone();
    });
  });
}
wireOptionGroup('quranOptions', val=>{
  document.getElementById('customAmount').style.display = val==='Others' ? 'block':'none';
});
wireOptionGroup('duaOptions');

document.getElementById('closeCelebrate').addEventListener('click',()=>{
  document.getElementById('celebrate').classList.remove('show');
});

document.getElementById('childName').addEventListener('input', function(){
  const name = this.value.trim();
  document.getElementById('salamText').textContent = name ? `Assalam-o-Alaikum, ${name}` : 'Assalam-o-Alaikum';
});

const navButtons = {
  navDaily: 'dailyView',
  navHistory: 'historyView',
  navTasbeeh: 'tasbeehView'
};
Object.keys(navButtons).forEach(btnId=>{
  document.getElementById(btnId).addEventListener('click',()=>{
    Object.keys(navButtons).forEach(id=>{
      document.getElementById(id).classList.toggle('active', id===btnId);
      document.getElementById(navButtons[id]).classList.toggle('hidden', id!==btnId);
    });
    if(btnId === 'navHistory'){
      renderHistory();
    }
  });
});

function buildReportText(){
  const name = document.getElementById('childName').value.trim() || 'your child';
  const dateStr = document.getElementById('gregDate').textContent;
  const stateLabel = {pending:'Not marked', done:'Done', missed:'Missed'};
  const prayerLines = [...document.querySelectorAll('.prayer-card')].map(card=>{
    const pname = card.querySelector('.prayer-name').textContent;
    const state = card.querySelector('.check').dataset.state;
    return `${pname}: ${stateLabel[state]}`;
  }).join('\n');
  const quranSel = document.querySelector('#quranOptions .opt.selected');
  let quranVal = quranSel ? quranSel.dataset.val : 'Not marked';
  if(quranVal === 'Others'){
    const custom = document.getElementById('customAmount').value.trim();
    if(custom) quranVal = custom;
  }
  const duaSel = document.querySelector('#duaOptions .opt.selected');
  const duaVal = duaSel ? duaSel.dataset.val : 'Not marked';

  return `Namaz Tracker Report\nName: ${name}\nDate: ${dateStr}\n\nPrayers:\n${prayerLines}\n\nQuran: ${quranVal}\nDua: ${duaVal}\n\nAlhamdulillah for the effort today!`;
}

let lastReport = '';
document.getElementById('sendBtn').addEventListener('click',()=>{
  const num = document.getElementById('waNumber').value.replace(/\D/g,'');
  if(!num) return;
  const report = buildReportText();
  lastReport = report;
  const msg = encodeURIComponent(report);
  window.open(`https://wa.me/${num}?text=${msg}`,'_blank');
  showCelebration('Report sent!','Rabbana taqabbal minna — may this record be a means of khair for the whole family. Ameen.');
});

/* ---------- Clear history ---------- */
document.getElementById('clearHistoryBtn').addEventListener('click',()=>{
  const ok = window.confirm('Clear all saved history? This cannot be undone.');
  if(!ok) return;
  localStorage.removeItem('namazHistory');
  renderHistory();
});

/* ---------- History Management ---------- */
function getHistory(){
  try{
    const saved = localStorage.getItem('namazHistory');
    return saved ? JSON.parse(saved) : [];
  }catch(e){
    return [];
  }
}

function saveHistory(history){
  localStorage.setItem('namazHistory', JSON.stringify(history));
}

function renderHistory(){
  const historyList = document.getElementById('historyList');
  const historyEmpty = document.getElementById('historyEmpty');
  const history = getHistory();
  
  historyList.innerHTML = '';
  
  if(history.length === 0){
    historyList.style.display = 'none';
    historyEmpty.style.display = 'flex';
    return;
  }
  
  historyList.style.display = 'grid';
  historyEmpty.style.display = 'none';
  
  history.forEach(item => {
    const historyItem = document.createElement('div');
    historyItem.className = 'history-item';
    historyItem.innerHTML = `
      <div class="top-row"><span class="day">${item.date}</span><span class="score">${item.score}</span></div>
      <div class="breakdown">${item.breakdown}</div>
    `;
    historyList.appendChild(historyItem);
  });
}

document.getElementById('saveBtn').addEventListener('click',()=>{
  const today = new Date();
  const dateStr = today.toLocaleDateString('en-US',{weekday:'short',day:'numeric',month:'short'});
  
  const stateLabel = {pending:'', done:'✓', missed:'✗'};
  const prayerParts = [...document.querySelectorAll('.prayer-card')].map(card=>{
    const pname = card.querySelector('.prayer-name').textContent;
    const state = card.querySelector('.check').dataset.state;
    return `${pname} ${stateLabel[state]}`;
  });
  
  const quranSel = document.querySelector('#quranOptions .opt.selected');
  let quranVal = quranSel ? quranSel.dataset.val : 'Not marked';
  if(quranVal === 'Others'){
    const custom = document.getElementById('customAmount').value.trim();
    if(custom) quranVal = custom;
  }
  
  const duaSel = document.querySelector('#duaOptions .opt.selected');
  const duaVal = duaSel ? duaSel.dataset.val : 'Not marked';
  
  const doneCount = [...document.querySelectorAll('.prayer-card .check')].filter(c=>c.dataset.state==='done').length;
  let score = doneCount;
  if(quranVal !== 'Not marked' && quranVal !== 'Not yet') score++;
  if(duaVal === 'Made Dua') score++;
  
  let duaDisplay = '';
  if(duaVal === 'Made Dua') duaDisplay = ' · Dua ✓';
  else if(duaVal === 'Missed') duaDisplay = ' · Dua ✗';
  
  const historyItem = {
    date: dateStr,
    score: `${score}/6`,
    breakdown: `${prayerParts.join(' ')} · Quran: ${quranVal}${duaDisplay}`
  };
  
  const history = getHistory();
  history.unshift(historyItem);
  saveHistory(history);
  
  showCelebration('Attendance saved','Rabbana taqabbal minna — Our Lord, accept this from us. May Allah reward today\'s effort and make tomorrow easier.');
});

/* ---------- Tasbeeh counter ---------- */
const dhikrList = [
  {id:'takbir', arabic:'الله أكبر', translit:'Allahu Akbar', translation:'Allah is the Greatest'},
  {id:'hamd', arabic:'الحمد لله', translit:'Alhamdulillah', translation:'All praise is for Allah'},
  {id:'tasbih', arabic:'سبحان الله', translit:'SubhanAllah', translation:'Glory be to Allah'},
  {id:'istighfar', arabic:'أستغفر الله', translit:'Astaghfirullah', translation:'I seek Allah\'s forgiveness'}
];
let tasbeehState = {};
try{
  const saved = localStorage.getItem('tasbeehState');
  if(saved) tasbeehState = JSON.parse(saved);
}catch(e){}
dhikrList.forEach(d=> {
  if(!tasbeehState[d.id]) tasbeehState[d.id] = 0;
});

let activeDhikr = dhikrList[0].id;
let targetCount = 33;

const dhikrGrid = document.getElementById('dhikrGrid');
dhikrList.forEach(d=>{
  const card = document.createElement('div');
  card.className = 'dhikr-card' + (d.id===activeDhikr ? ' active':'');
  card.dataset.id = d.id;
  card.innerHTML = `
    <div class="dhikr-arabic">${d.arabic}</div>
    <div class="dhikr-translit">${d.translit}</div>
    <div class="dhikr-count-mini" data-count-for="${d.id}">${tasbeehState[d.id]} counted</div>`;
  card.addEventListener('click',()=>{
    activeDhikr = d.id;
    document.querySelectorAll('.dhikr-card').forEach(c=>c.classList.toggle('active', c.dataset.id===activeDhikr));
    renderTasbeeh();
  });
  dhikrGrid.appendChild(card);
});

document.querySelectorAll('.target-opt').forEach(opt=>{
  opt.addEventListener('click',function(){
    document.querySelectorAll('.target-opt').forEach(o=>o.classList.remove('selected'));
    this.classList.add('selected');
    targetCount = parseInt(this.dataset.target,10);
    renderTasbeeh();
  });
});

function renderTasbeeh(){
  const d = dhikrList.find(x=>x.id===activeDhikr);
  const count = tasbeehState[activeDhikr];
  const roundPos = count % targetCount === 0 && count > 0 ? targetCount : count % targetCount;
  const roundNum = Math.floor(count / targetCount) + 1;
  document.getElementById('ringArabic').textContent = d.arabic;
  document.getElementById('ringCount').textContent = count;
  document.getElementById('ringSub').textContent = `Round ${roundNum} · ${roundPos}/${targetCount}`;

  const track = document.getElementById('beadTrack');
  track.innerHTML = '';
  for(let i=1;i<=targetCount;i++){
    const dot = document.createElement('div');
    dot.className = 'bead-dot' + (i<=roundPos ? ' filled':'');
    track.appendChild(dot);
  }
  document.querySelectorAll('[data-count-for]').forEach(el=>{
    const id = el.dataset.countFor;
    el.textContent = `${tasbeehState[id]} counted`;
  });
  const total = Object.values(tasbeehState).reduce((a,b)=>a+b,0);
  document.getElementById('totalPill').textContent = `Total today: ${total}`;
}

document.getElementById('beadRing').addEventListener('click',()=>{
  tasbeehState[activeDhikr] += 1;
  localStorage.setItem('tasbeehState', JSON.stringify(tasbeehState));
  renderTasbeeh();
  const ring = document.getElementById('beadRing');
  ring.style.transform = 'scale(0.94)';
  setTimeout(()=> ring.style.transform = '', 90);
});

document.getElementById('resetTasbeehBtn').addEventListener('click',()=>{
  tasbeehState[activeDhikr] = 0;
  localStorage.setItem('tasbeehState', JSON.stringify(tasbeehState));
  renderTasbeeh();
});

renderTasbeeh();

/* ---------- Daily State Management ---------- */
function getTodayString(){
  const today = new Date();
  return today.toDateString();
}

function saveDailyState(){
  const state = {
    date: getTodayString(),
    prayers: [...document.querySelectorAll('.prayer-card .check')].map(c => c.dataset.state),
    quranSelected: document.querySelector('#quranOptions .opt.selected')?.dataset.val || null,
    customAmount: document.getElementById('customAmount').value,
    duaSelected: document.querySelector('#duaOptions .opt.selected')?.dataset.val || null
  };
  localStorage.setItem('dailyState', JSON.stringify(state));
}

function loadDailyState(){
  try{
    const saved = localStorage.getItem('dailyState');
    if(!saved) return null;
    return JSON.parse(saved);
  }catch(e){
    return null;
  }
}

function resetDailyForm(){
  // Reset all prayers to pending
  document.querySelectorAll('.prayer-card .check').forEach(c => {
    c.dataset.state = 'pending';
    c.classList.remove('done','missed');
    c.textContent = '';
  });
  
  // Reset Quran options
  document.querySelectorAll('#quranOptions .opt').forEach(o => o.classList.remove('selected'));
  document.getElementById('customAmount').value = '';
  document.getElementById('customAmount').style.display = 'none';
  
  // Reset Dua options
  document.querySelectorAll('#duaOptions .opt').forEach(o => o.classList.remove('selected'));
  
  // Save empty state
  saveDailyState();
}

function checkAndResetDaily(){
  const today = getTodayString();
  const savedState = loadDailyState();
  
  if(savedState && savedState.date === today){
    // Same day - restore state
    if(savedState.prayers){
      document.querySelectorAll('.prayer-card .check').forEach((c, i) => {
        if(savedState.prayers[i]){
          c.dataset.state = savedState.prayers[i];
          c.classList.remove('done','missed');
          if(savedState.prayers[i]==='done'){ c.classList.add('done'); c.textContent = '✓'; }
          else if(savedState.prayers[i]==='missed'){ c.classList.add('missed'); c.textContent = '✕'; }
        }
      });
    }
    
    if(savedState.quranSelected){
      document.querySelectorAll('#quranOptions .opt').forEach(o => {
        if(o.dataset.val === savedState.quranSelected){
          o.classList.add('selected');
        }
      });
      if(savedState.quranSelected === 'Others'){
        document.getElementById('customAmount').style.display = 'block';
        document.getElementById('customAmount').value = savedState.customAmount || '';
      }
    }
    
    if(savedState.duaSelected){
      document.querySelectorAll('#duaOptions .opt').forEach(o => {
        if(o.dataset.val === savedState.duaSelected){
          o.classList.add('selected');
        }
      });
    }
  }else{
    // New day - reset the form
    resetDailyForm();
  }
}

// Auto-save daily state whenever something changes
document.querySelectorAll('.prayer-card .check, #quranOptions .opt, #duaOptions .opt, #customAmount').forEach(el => {
  el.addEventListener('click', saveDailyState);
  el.addEventListener('input', saveDailyState);
});

// Check and load daily state on startup
checkAndResetDaily();

/* ---------- Service Worker & Install App ---------- */
let deferredPrompt;

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js')
      .then(registration => {
        console.log('ServiceWorker registered:', registration);
      })
      .catch(err => {
        console.log('ServiceWorker registration failed:', err);
      });
  });
}

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredPrompt = e;
});

document.getElementById('installBtn').addEventListener('click', async () => {
  if (deferredPrompt) {
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      deferredPrompt = null;
    }
  } else {
    if (navigator.standalone || window.matchMedia('(display-mode: standalone)').matches) {
      alert('You already have the app installed!');
    } else {
      alert('To install this app:\n\n• On Chrome/Edge: Look for the install icon in the address bar\n• On Safari (iOS): Tap Share → Add to Home Screen\n• On Chrome (Android): Tap Menu → Install app');
    }
  }
});

window.addEventListener('appinstalled', () => {
  deferredPrompt = null;
});

/* ---------- Initialize History View ---------- */
document.getElementById('historyEmpty').style.display = 'flex';
document.getElementById('historyList').style.display = 'none';
