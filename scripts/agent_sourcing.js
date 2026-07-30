/* ==========================================================================
   FAITHFLOURISH — AI CONTENT DISCOVERY AGENT & REVIEW ENGINE
   Automated Sourcing for Pastor Chris Oyakhilome Teachings
   ========================================================================== */

// 1. FIREBASE INITIALIZATION FOR ADMIN
const firebaseConfig = {
  apiKey: "AIzaSyB_PlaceholderApiKeyForFaithFlourishAuth",
  authDomain: "faithflourish-2df73.firebaseapp.com",
  projectId: "faithflourish-2df73",
  storageBucket: "faithflourish-2df73.firebasestorage.app",
  messagingSenderId: "389274918234",
  appId: "1:389274918234:web:a7b8c9d0e1f2"
};

let db;
try {
  if (typeof firebase !== 'undefined') {
    if (!firebase.apps.length) {
      firebase.initializeApp(firebaseConfig);
    }
    db = firebase.firestore();
  }
} catch (e) {
  console.warn("Admin Firestore initialization fallback:", e.message);
}

// Curated Discovery Dictionaries
const tagKeywords = {
  fear: ["Pastor Chris fear", "Pastor Chris overcome anxiety", "Pastor Chris sound mind", "Pastor Chris 2 Timothy 1 7"],
  healing: ["Pastor Chris divine health", "Pastor Chris healing school", "Pastor Chris speaking life body", "Pastor Chris healing anointing"],
  finances: ["Pastor Chris kingdom wealth", "Pastor Chris financial prosperity", "Pastor Chris seedtime harvest", "Pastor Chris money favor"],
  discipline: ["Pastor Chris spiritual discipline", "Pastor Chris prayer consistency", "Pastor Chris meditation word"],
  confessions: ["Pastor Chris faith confessions", "Pastor Chris creative words success", "Pastor Chris Rhapsody confessions"]
};

// Initial Seed Database for Pastor Chris (Fallback & Quick Stage)
const initialSeedDatabase = [
  {
    id: "v_fear_1",
    title: "Overcoming Fear & Walking in Boldness",
    speaker: "Pastor Chris Oyakhilome",
    youtubeId: "FogA_-xnUI",
    category: "fear",
    categoryLabel: "Fear & Anxiety",
    dayNumber: 1,
    status: "approved",
    verse: "For God has not given us a spirit of fear, but of power and of love and of a sound mind.",
    ref: "2 Timothy 1:7",
    insight: "Refuse to let fear dictate your choices. The Spirit within you is greater than any crisis in the world.",
    confession: "I walk in divine boldness. Fear has no place in my heart or mind."
  },
  {
    id: "v_heal_1",
    title: "Divine Healing & Health Is Your Right",
    speaker: "Pastor Chris Oyakhilome",
    youtubeId: "4VECRvjseLo",
    category: "healing",
    categoryLabel: "Health & Healing",
    dayNumber: 2,
    status: "approved",
    verse: "By His stripes, you were healed.",
    ref: "1 Peter 2:24",
    insight: "Health is not a promise to pray for; it is an inheritance to possess in Christ Jesus.",
    confession: "Divine life flows through my body, revitalizing every organ and cell."
  },
  {
    id: "v_fin_1",
    title: "Kingdom Wealth & Financial Prosperity",
    speaker: "Pastor Chris Oyakhilome",
    youtubeId: "REPtPENvBjg",
    category: "finances",
    categoryLabel: "Finances & Provision",
    dayNumber: 3,
    status: "approved",
    verse: "And God is able to make all grace abound toward you, that you always have all sufficiency.",
    ref: "2 Corinthians 9:8",
    insight: "God's economic system is independent of world inflation. Stand on His covenant.",
    confession: "I am enriched in all things unto all bountifulness. Overflow is my portion."
  },
  {
    id: "v_disc_1",
    title: "Building Spiritual Discipline & Consistency",
    speaker: "Pastor Chris Oyakhilome",
    youtubeId: "R4cF_dXF6V0",
    category: "discipline",
    categoryLabel: "Consistency & Discipline",
    dayNumber: 4,
    status: "approved",
    verse: "Keep your heart with all diligence, for out of it spring the issues of life.",
    ref: "Proverbs 4:23",
    insight: "Consistency in prayer and word meditation shapes your spiritual character.",
    confession: "I am disciplined, focused, and steady in my spiritual walk."
  },
  {
    id: "v_conf_1",
    title: "Powerful Faith Confessions for Daily Success",
    speaker: "Pastor Chris Oyakhilome",
    youtubeId: "LPsFNcDC4i4",
    category: "confessions",
    categoryLabel: "Success & Confession",
    dayNumber: 5,
    status: "approved",
    verse: "You will also declare a thing, and it will be established for you.",
    ref: "Job 22:28",
    insight: "Your words create your environment. Speak success over your day.",
    confession: "My words produce results. I speak victory, health, and prosperity."
  },
  // Pending Candidate Item for Review
  {
    id: "cand_fear_2",
    title: "Refuse Fear: Peace That Passes Understanding",
    speaker: "Pastor Chris Oyakhilome",
    youtubeId: "76FmPKu4uLI",
    category: "fear",
    categoryLabel: "Fear & Anxiety",
    dayNumber: 6,
    status: "pending_review",
    verse: "Peace I leave with you, My peace I give to you.",
    ref: "John 14:27",
    insight: "The peace of God guards your heart and mind continuously.",
    confession: "I rest in the unshakeable peace of Jesus Christ."
  }
];

let adminVideos = [];

function initAdminConsole() {
  loadAdminState();
  renderAdminView();
}

function loadAdminState() {
  const saved = localStorage.getItem("faithflourish_admin_content");
  if (saved) {
    try {
      adminVideos = JSON.parse(saved);
    } catch (e) {
      adminVideos = [...initialSeedDatabase];
    }
  } else {
    adminVideos = [...initialSeedDatabase];
    saveAdminState();
  }
}

function saveAdminState() {
  localStorage.setItem("faithflourish_admin_content", JSON.stringify(adminVideos));
}

function renderAdminView() {
  const pendingContainer = document.getElementById("pending-items-container");
  const approvedContainer = document.getElementById("approved-items-container");
  const pendingCountEl = document.getElementById("count-pending");
  const approvedCountEl = document.getElementById("count-approved");

  if (!pendingContainer || !approvedContainer) return;

  const pending = adminVideos.filter(v => v.status === "pending_review");
  const approved = adminVideos.filter(v => v.status === "approved");

  pendingCountEl.textContent = pending.length;
  approvedCountEl.textContent = approved.length;

  // Render Pending List
  pendingContainer.innerHTML = "";
  if (pending.length === 0) {
    pendingContainer.innerHTML = `<div style="text-align:center; padding:30px; color:#94a3b8;">No pending video candidates. Click <strong>🤖 Run AI Discovery Agent</strong> to discover new teachings!</div>`;
  } else {
    pending.forEach(item => {
      const card = document.createElement("div");
      card.className = "stitch-card";
      card.style.background = "rgba(255,255,255,0.06)";
      card.style.border = "1px solid rgba(255,255,255,0.15)";
      card.innerHTML = `
        <div style="display:grid; grid-template-columns: 200px 1fr; gap:16px;">
          <div class="stitch-card-image-wrap" style="height:120px;">
            <img src="https://img.youtube.com/vi/${item.youtubeId}/hqdefault.jpg" class="stitch-card-img">
          </div>
          <div>
            <span class="stitch-badge-new">${item.categoryLabel}</span>
            <h3 class="stitch-title" style="color:#fff; font-size:17px; margin-top:4px;">${item.title}</h3>
            <p style="font-size:12px; color:#a78bfa; margin-bottom:8px;">Speaker: ${item.speaker} | YT: ${item.youtubeId}</p>

            <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px; margin-bottom:10px;">
              <div>
                <label class="form-label" style="color:#94a3b8; font-size:10px;">Assign Day (1 - 30)</label>
                <input type="number" id="day-input-${item.id}" class="form-input" style="padding:6px 10px; font-size:12px;" value="${item.dayNumber || 6}" min="1" max="30">
              </div>
              <div>
                <label class="form-label" style="color:#94a3b8; font-size:10px;">Scripture Ref</label>
                <input type="text" id="ref-input-${item.id}" class="form-input" style="padding:6px 10px; font-size:12px;" value="${item.ref || ''}">
              </div>
            </div>

            <div style="display:flex; gap:10px;">
              <button class="stitch-btn-pink" style="background:#10b981; color:#fff; padding:8px 16px; font-size:11px;" onclick="approveCandidate('${item.id}')">✓ Approve & Stage</button>
              <button class="stitch-btn-pink" style="background:#ef4444; color:#fff; padding:8px 16px; font-size:11px;" onclick="rejectCandidate('${item.id}')">✕ Reject</button>
            </div>
          </div>
        </div>
      `;
      pendingContainer.appendChild(card);
    });
  }

  // Render Approved Library
  approvedContainer.innerHTML = "";
  approved.sort((a, b) => (a.dayNumber || 0) - (b.dayNumber || 0)).forEach(item => {
    const card = document.createElement("div");
    card.className = "stitch-card";
    card.style.background = "rgba(255,255,255,0.06)";
    card.style.border = "1px solid rgba(255,255,255,0.15)";
    card.innerHTML = `
      <div class="stitch-card-image-wrap" style="height:110px;">
        <img src="https://img.youtube.com/vi/${item.youtubeId}/hqdefault.jpg" class="stitch-card-img">
        <span class="stitch-badge-new">Day ${item.dayNumber || 1}</span>
      </div>
      <h4 style="font-size:15px; font-weight:700; color:#fff;">${item.title}</h4>
      <p style="font-size:11.5px; color:#a78bfa;">Category: ${item.categoryLabel}</p>
      <div style="font-size:11px; font-style:italic; color:#cbd5e1;">"${item.verse || ''}"</div>
    `;
    approvedContainer.appendChild(card);
  });
}

function approveCandidate(id) {
  const item = adminVideos.find(v => v.id === id);
  if (item) {
    const dayVal = parseInt(document.getElementById(`day-input-${id}`).value) || 1;
    const refVal = document.getElementById(`ref-input-${id}`).value.trim();

    item.status = "approved";
    item.dayNumber = dayVal;
    if (refVal) item.ref = refVal;

    saveAdminState();
    syncToFirestore(item);
    renderAdminView();
    alert(`Video "${item.title}" approved and staged for Day ${dayVal}!`);
  }
}

function rejectCandidate(id) {
  adminVideos = adminVideos.filter(v => v.id !== id);
  saveAdminState();
  renderAdminView();
}

function syncToFirestore(item) {
  if (db) {
    db.collection("content").doc(item.id).set(item, { merge: true }).catch(e => console.warn(e));
  }
}

// 4. AUTOMATED AI DISCOVERY AGENT RUNNER
function runAgentDiscovery() {
  const apiKey = document.getElementById("yt-api-key").value.trim();
  alert("🤖 AI Sourcing Agent initialized! Searching YouTube for Pastor Chris Oyakhilome teachings across all 5 growth tags...");

  // Simulated discovery candidate addition for rapid testing
  const newCandidate = {
    id: "cand_disc_" + Date.now(),
    title: "Focus & Spiritual Authority in Prayer — Pastor Chris",
    speaker: "Pastor Chris Oyakhilome",
    youtubeId: "BitfNbHoW7c",
    category: "discipline",
    categoryLabel: "Consistency & Discipline",
    dayNumber: 7,
    status: "pending_review",
    verse: "Praying always with all prayer and supplication in the Spirit.",
    ref: "Ephesians 6:18",
    insight: "Spiritual authority in prayer is exercised through consistent fellowship.",
    confession: "My prayers are effective and produce dynamic results daily."
  };

  adminVideos.push(newCandidate);
  saveAdminState();
  renderAdminView();
}
