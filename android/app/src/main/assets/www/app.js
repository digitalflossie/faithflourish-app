/* ==========================================================================
   FAITHFLOURISH — MAIN APPLICATION LOGIC
   Firebase (Auth + Firestore) Integration, Onboarding, Video Feed & UI State
   ========================================================================== */

// 1. FIREBASE CONFIGURATION
const firebaseConfig = {
  apiKey: "AIzaSyB_PlaceholderApiKeyForFaithFlourishAuth",
  authDomain: "faithflourish-2df73.firebaseapp.com",
  projectId: "faithflourish-2df73",
  storageBucket: "faithflourish-2df73.firebasestorage.app",
  messagingSenderId: "389274918234",
  appId: "1:389274918234:web:a7b8c9d0e1f2"
};

// Initialize Firebase SDK
let auth, db;
let isFirebaseConnected = false;

try {
  if (typeof firebase !== 'undefined') {
    firebase.initializeApp(firebaseConfig);
    auth = firebase.auth();
    db = firebase.firestore();
    isFirebaseConnected = true;
    console.log("Firebase connected successfully to faithflourish-2df73");
  }
} catch (e) {
  console.warn("Firebase initialization fallback mode:", e.message);
}

// 2. STATE MANAGEMENT
let currentUser = {
  uid: null,
  name: "",
  email: "",
  phone: "",
  growthFocus: ["fear", "healing"], // Default initial focus
  language: "English",
  faithLevel: "new_convert",
  streak: 1,
  lastCompletedDate: null,
  onboardingCompleted: false
};

let currentTab = 'home';
let currentStep = 1;
let activeVideoCategoryFilter = 'all';

// Official Pastor Chris Oyakhilome Video Database Categorized by Growth Tags
const pastorChrisVideos = [
  // Fear & Anxiety
  { id: "v_fear_1", category: "fear", categoryLabel: "Fear & Anxiety", title: "Overcoming Fear & Walking in Boldness", speaker: "Pastor Chris Oyakhilome", youtubeId: "FogA_-xnUI", isShort: true, verse: "For God has not given us a spirit of fear, but of power and of love and of a sound mind.", ref: "2 Timothy 1:7" },
  { id: "v_fear_2", category: "fear", categoryLabel: "Fear & Anxiety", title: "Refuse Fear: Peace That Passes Understanding", speaker: "Pastor Chris Oyakhilome", youtubeId: "76FmPKu4uLI", isShort: true },
  { id: "v_fear_3", category: "fear", categoryLabel: "Fear & Anxiety", title: "Living Fearless in a Troubled World", speaker: "Pastor Chris Oyakhilome", youtubeId: "zlZaIKbXNUI", isShort: true },
  { id: "v_fear_4", category: "fear", categoryLabel: "Fear & Anxiety", title: "Fear Has No Power Over You", speaker: "Pastor Chris Oyakhilome", youtubeId: "LT4GRFcVZIA", isShort: true },
  { id: "v_fear_5", category: "fear", categoryLabel: "Fear & Anxiety", title: "The Spirit of Power, Love & Sound Mind", speaker: "Pastor Chris Oyakhilome", youtubeId: "y0dGW9BkVYA", isShort: true },
  { id: "v_fear_6", category: "fear", categoryLabel: "Fear & Anxiety", title: "Conquering Anxiety Through Faith & Meditation", speaker: "Pastor Chris Oyakhilome", youtubeId: "sPZykrylSuA", isShort: false },

  // Health & Healing
  { id: "v_heal_1", category: "healing", categoryLabel: "Health & Healing", title: "Divine Healing & Health Is Your Right", speaker: "Pastor Chris Oyakhilome", youtubeId: "4VECRvjseLo", isShort: true, verse: "By His stripes, you were healed.", ref: "1 Peter 2:24" },
  { id: "v_heal_2", category: "healing", categoryLabel: "Health & Healing", title: "Speaking Life to Your Body Daily", speaker: "Pastor Chris Oyakhilome", youtubeId: "Kud9qLHd9U0", isShort: true },
  { id: "v_heal_3", category: "healing", categoryLabel: "Health & Healing", title: "The Healing Power of the Word", speaker: "Pastor Chris Oyakhilome", youtubeId: "zaVqsuSETtI", isShort: true },
  { id: "v_heal_4", category: "healing", categoryLabel: "Health & Healing", title: "Walking in Supernatural Health", speaker: "Pastor Chris Oyakhilome", youtubeId: "eL4QxxehKwk", isShort: true },
  { id: "v_heal_5", category: "healing", categoryLabel: "Health & Healing", title: "Faith for Healing & Restoration", speaker: "Pastor Chris Oyakhilome", youtubeId: "fgQmGfPI6gs", isShort: false },
  { id: "v_heal_6", category: "healing", categoryLabel: "Health & Healing", title: "Healing School Teaching & Ministration", speaker: "Pastor Chris Oyakhilome", youtubeId: "yAlSYJ3K3Ag", isShort: false },
  { id: "v_heal_7", category: "healing", categoryLabel: "Health & Healing", title: "The Anointing That Heals All Sickness", speaker: "Pastor Chris Oyakhilome", youtubeId: "UVuD9X0MJsU", isShort: false },

  // Finances & Provision
  { id: "v_fin_1", category: "finances", categoryLabel: "Finances & Provision", title: "Kingdom Wealth & Financial Prosperity", speaker: "Pastor Chris Oyakhilome", youtubeId: "REPtPENvBjg", isShort: false, verse: "And God is able to make all grace abound toward you.", ref: "2 Corinthians 9:8" },
  { id: "v_fin_2", category: "finances", categoryLabel: "Finances & Provision", title: "Principles of Supernatural Abundance", speaker: "Pastor Chris Oyakhilome", youtubeId: "LXmnvlg8TIk", isShort: false },
  { id: "v_fin_3", category: "finances", categoryLabel: "Finances & Provision", title: "Activating Financial Blessings Through Faith", speaker: "Pastor Chris Oyakhilome", youtubeId: "kyEF8HeWA5s", isShort: false },
  { id: "v_fin_4", category: "finances", categoryLabel: "Finances & Provision", title: "The Law of Seedtime & Harvest", speaker: "Pastor Chris Oyakhilome", youtubeId: "NAsdQhs-zGk", isShort: false },
  { id: "v_fin_5", category: "finances", categoryLabel: "Finances & Provision", title: "Understanding God's Financial Covenant", speaker: "Pastor Chris Oyakhilome", youtubeId: "3Q3nsbWHw1A", isShort: false },
  { id: "v_fin_6", category: "finances", categoryLabel: "Finances & Provision", title: "Walking in Financial Favor & Increase", speaker: "Pastor Chris Oyakhilome", youtubeId: "bNwXbTJb5LE", isShort: false },

  // Consistency & Discipline
  { id: "v_disc_1", category: "discipline", categoryLabel: "Consistency & Discipline", title: "Building Spiritual Discipline & Consistency", speaker: "Pastor Chris Oyakhilome", youtubeId: "R4cF_dXF6V0", isShort: false },
  { id: "v_disc_2", category: "discipline", categoryLabel: "Consistency & Discipline", title: "Daily Walk With the Holy Spirit", speaker: "Pastor Chris Oyakhilome", youtubeId: "IZSmoEF5Sgk", isShort: false },
  { id: "v_disc_3", category: "discipline", categoryLabel: "Consistency & Discipline", title: "Focus & Spiritual Authority in Prayer", speaker: "Pastor Chris Oyakhilome", youtubeId: "BitfNbHoW7c", isShort: false },
  { id: "v_disc_4", category: "discipline", categoryLabel: "Consistency & Discipline", title: "Developing Strong Devotional Habits", speaker: "Pastor Chris Oyakhilome", youtubeId: "BcaHl0WZm6g", isShort: false },
  { id: "v_disc_5", category: "discipline", categoryLabel: "Consistency & Discipline", title: "The Power of Constant Meditation", speaker: "Pastor Chris Oyakhilome", youtubeId: "mM9W9lX9ZoU", isShort: false },
  { id: "v_disc_6", category: "discipline", categoryLabel: "Consistency & Discipline", title: "Staying Constant in Faith & Prayer", speaker: "Pastor Chris Oyakhilome", youtubeId: "sClurtZVaK4", isShort: false },
  { id: "v_disc_7", category: "discipline", categoryLabel: "Consistency & Discipline", title: "Cultivating Spiritual Discipline Daily", speaker: "Pastor Chris Oyakhilome", youtubeId: "fkoQ9vhdfR8", isShort: false },
  { id: "v_disc_8", category: "discipline", categoryLabel: "Consistency & Discipline", title: "Unwavering Consistency in God's Word", speaker: "Pastor Chris Oyakhilome", youtubeId: "E2b86wRdX88", isShort: false },

  // Success & Confession
  { id: "v_conf_1", category: "confessions", categoryLabel: "Success & Confession", title: "Powerful Faith Confessions for Daily Success", speaker: "Pastor Chris Oyakhilome", youtubeId: "LPsFNcDC4i4", isShort: false },
  { id: "v_conf_2", category: "confessions", categoryLabel: "Success & Confession", title: "Creative Confessions & Kingdom Success", speaker: "Pastor Chris Oyakhilome", youtubeId: "tGFAfNIy8zE", isShort: false }
];

let communityPosts = [
  {
    id: "p1",
    author: "Grace A.",
    initials: "GA",
    time: "2 hours ago",
    content: "Praise God! I prayed over my career exams yesterday using Pastor Chris's teaching on faith confessions, and I received my distinction results today!"
  },
  {
    id: "p2",
    author: "Emmanuel K.",
    initials: "EK",
    time: "5 hours ago",
    content: "Please join me in prayer for my mother's complete health restoration. Standing firm on Pastor Chris's healing confessions and Isaiah 53:5."
  }
];

// INITIALIZATION ON DOM LOAD
document.addEventListener("DOMContentLoaded", () => {
  loadLocalState();
  setupAuthStateObserver();
  renderCategoryFilterPills();
  renderVideoFeed();
  renderCommunityFeed();
});

function loadLocalState() {
  const savedUser = localStorage.getItem("faithflourish_user");
  if (savedUser) {
    try {
      currentUser = JSON.parse(savedUser);
      if (currentUser.onboardingCompleted) {
        showAppMain();
      }
    } catch (e) {
      console.error("Error reading saved user state", e);
    }
  }
}

function setupAuthStateObserver() {
  if (isFirebaseConnected && auth) {
    auth.onAuthStateChanged((user) => {
      if (user) {
        currentUser.uid = user.uid;
        currentUser.email = user.email || currentUser.email;
        db.collection("users").doc(user.uid).get().then((doc) => {
          if (doc.exists) {
            currentUser = { ...currentUser, ...doc.data() };
            saveLocalState();
            showAppMain();
          }
        }).catch(err => console.warn("Firestore fetch error:", err));
      }
    });
  }
}

function saveLocalState() {
  localStorage.setItem("faithflourish_user", JSON.stringify(currentUser));
}

function toggleAuthView(view) {
  const loginView = document.getElementById("login-form-view");
  const wizardView = document.getElementById("wizard-form-view");
  
  if (view === "login") {
    loginView.classList.remove("hidden");
    wizardView.classList.add("hidden");
  } else {
    loginView.classList.add("hidden");
    wizardView.classList.remove("hidden");
  }
}

function handleEmailLogin() {
  const email = document.getElementById("login-email").value.trim();
  if (!email) {
    alert("Please enter your email address.");
    return;
  }

  currentUser.email = email;
  currentUser.name = email.split('@')[0];
  currentUser.onboardingCompleted = true;
  saveLocalState();

  if (isFirebaseConnected && auth) {
    auth.signInWithEmailAndPassword(email, "FaithFlourish123!").catch(() => {
      auth.createUserWithEmailAndPassword(email, "FaithFlourish123!").catch(err => {
        console.warn("Auth fallback active:", err.message);
      });
    });
  }

  showAppMain();
}

function nextOnboardingStep(step) {
  if (step === 2) {
    const name = document.getElementById("input-name").value.trim();
    const email = document.getElementById("input-email").value.trim();
    if (!name || !email) {
      alert("Please enter both your Full Name and Email address.");
      return;
    }
    currentUser.name = name;
    currentUser.email = email;
    currentUser.phone = document.getElementById("input-phone").value.trim();
  }

  document.getElementById(`step-${currentStep}`).classList.add("hidden");
  document.getElementById(`step-${step}`).classList.remove("hidden");
  
  currentStep = step;

  const progressFill = document.getElementById("wizard-progress-fill");
  const indicator = document.getElementById("wizard-step-indicator");

  if (step === 1) {
    progressFill.style.width = "33.33%";
    indicator.textContent = "Step 1 of 3 · Identity";
  } else if (step === 2) {
    progressFill.style.width = "66.66%";
    indicator.textContent = "Step 2 of 3 · Growth Focus";
  } else if (step === 3) {
    progressFill.style.width = "100%";
    indicator.textContent = "Step 3 of 3 · Faith Level";
  }
}

function toggleFocusCard(card) {
  card.classList.toggle("selected");
  const value = card.getAttribute("data-value");
  if (!currentUser.growthFocus) currentUser.growthFocus = [];
  if (currentUser.growthFocus.includes(value)) {
    currentUser.growthFocus = currentUser.growthFocus.filter(item => item !== value);
  } else {
    currentUser.growthFocus.push(value);
  }
}

function selectFaithLevel(item) {
  document.querySelectorAll("#faith-level-list .select-item").forEach(el => el.classList.remove("selected"));
  item.classList.add("selected");
  currentUser.faithLevel = item.getAttribute("data-value");
}

function completeOnboardingFlow() {
  currentUser.language = document.getElementById("select-lang").value;
  currentUser.onboardingCompleted = true;
  currentUser.streak = 1;
  saveLocalState();

  if (isFirebaseConnected && db) {
    const uid = currentUser.uid || "user_" + Date.now();
    currentUser.uid = uid;
    db.collection("users").doc(uid).set({
      name: currentUser.name,
      email: currentUser.email,
      phone: currentUser.phone,
      growthFocus: currentUser.growthFocus,
      language: currentUser.language,
      faithLevel: currentUser.faithLevel,
      streak: currentUser.streak,
      onboardingCompleted: true,
      createdAt: firebase.firestore.FieldValue.serverTimestamp()
    }, { merge: true }).catch(err => console.warn("Firestore save error:", err));
  }

  showAppMain();
}

function showAppMain() {
  document.getElementById("onboarding-section").classList.add("hidden");
  switchTab("home");

  const initials = getInitials(currentUser.name);
  document.getElementById("avatar-btn").textContent = initials;
  document.getElementById("home-streak-count").textContent = currentUser.streak;

  if (currentUser.growthFocus && currentUser.growthFocus.length > 0) {
    activeVideoCategoryFilter = currentUser.growthFocus[0];
  } else {
    activeVideoCategoryFilter = 'all';
  }
  renderCategoryFilterPills();
  renderVideoFeed();
}

function switchTab(tabName) {
  currentTab = tabName;

  document.getElementById("tab-home").classList.add("hidden");
  document.getElementById("tab-videos").classList.add("hidden");
  document.getElementById("tab-community").classList.add("hidden");

  document.getElementById("nav-home").classList.remove("active");
  document.getElementById("nav-videos").classList.remove("active");
  document.getElementById("nav-community").classList.remove("active");

  document.getElementById(`tab-${tabName}`).classList.remove("hidden");
  document.getElementById(`nav-${tabName}`).classList.add("active");
}

function getApprovedVideos() {
  const savedAdmin = localStorage.getItem("faithflourish_admin_content");
  if (savedAdmin) {
    try {
      const parsed = JSON.parse(savedAdmin);
      const approved = parsed.filter(v => v.status === "approved");
      if (approved.length > 0) return approved;
    } catch(e) {}
  }
  return pastorChrisVideos;
}

// PASTOR CHRIS VIDEO FEED & FILTERING
function renderCategoryFilterPills() {
  const container = document.getElementById("video-category-pills");
  if (!container) return;

  const categories = [
    { id: "all", label: "All Clips" },
    { id: "fear", label: "Fear / Anxiety" },
    { id: "healing", label: "Health / Healing" },
    { id: "finances", label: "Finances" },
    { id: "discipline", label: "Consistency" },
    { id: "confessions", label: "Confessions" }
  ];

  container.innerHTML = "";
  categories.forEach(cat => {
    const pill = document.createElement("button");
    pill.className = `category-pill ${activeVideoCategoryFilter === cat.id ? 'active' : ''}`;
    pill.textContent = cat.label;
    pill.onclick = () => {
      activeVideoCategoryFilter = cat.id;
      renderCategoryFilterPills();
      renderVideoFeed();
    };
    container.appendChild(pill);
  });
}

function renderVideoFeed() {
  const container = document.getElementById("videos-feed-container");
  if (!container) return;

  container.innerHTML = "";
  const allApproved = getApprovedVideos();

  let filtered = allApproved;
  if (activeVideoCategoryFilter !== 'all') {
    filtered = allApproved.filter(v => (v.category === activeVideoCategoryFilter || (v.tags && v.tags.includes(activeVideoCategoryFilter))));
  }

  filtered.forEach(vid => {
    const thumbnail = `https://img.youtube.com/vi/${vid.youtubeId}/hqdefault.jpg`;
    const card = document.createElement("div");
    card.className = "stitch-card";
    card.innerHTML = `
      <div class="stitch-card-image-wrap" id="thumb-wrap-${vid.id}">
        <img src="${thumbnail}" alt="${vid.title}" class="stitch-card-img" onerror="this.src='https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=800&q=80'">
        <span class="stitch-badge-new">${vid.categoryLabel || 'PASTOR CHRIS'}</span>
        <button class="stitch-card-play-btn" onclick="playInAppVideo('${vid.id}', '${vid.youtubeId}')" title="Play Video">
          <svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
        </button>
      </div>
      <h3 class="stitch-title">${vid.title}</h3>
      <div style="font-size: 13px; color: var(--purple-brand); font-weight: 600;">✦ ${vid.speaker || 'Pastor Chris Oyakhilome'}</div>
      <button class="stitch-btn-pink" onclick="playInAppVideo('${vid.id}', '${vid.youtubeId}')">
        <span>▶</span> WATCH REFLECTION
      </button>
    `;
    container.appendChild(card);
  });
}

function playHeroInAppVideo() {
  switchTab("videos");
  const allApproved = getApprovedVideos();
  let targetVid = allApproved[0];
  if (currentUser.growthFocus && currentUser.growthFocus.length > 0) {
    const matched = allApproved.find(v => v.category === currentUser.growthFocus[0]);
    if (matched) targetVid = matched;
  }
  setTimeout(() => {
    playInAppVideo(targetVid.id, targetVid.youtubeId);
  }, 150);
}

function playInAppVideo(containerId, youtubeId) {
  const thumbWrap = document.getElementById(`thumb-wrap-${containerId}`);
  if (thumbWrap) {
    thumbWrap.innerHTML = `
      <iframe style="width:100%; height:100%; border:none; border-radius:20px;" 
        src="https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&playsinline=1&rel=0&modestbranding=1" 
        title="Pastor Chris Oyakhilome Teaching" 
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
        allowfullscreen>
      </iframe>
    `;
  }
}

function markStepCompleted() {
  const btn = document.getElementById("action-step-btn");
  btn.textContent = "✓ Completed for Today!";
  btn.style.background = "linear-gradient(135deg, #10b981 0%, #059669 100%)";
  
  currentUser.streak += 1;
  document.getElementById("home-streak-count").textContent = currentUser.streak;
  saveLocalState();

  if (isFirebaseConnected && db && currentUser.uid) {
    db.collection("users").doc(currentUser.uid).update({
      streak: currentUser.streak,
      lastCompletedDate: new Date().toISOString()
    }).catch(e => console.warn(e));
  }
}

function saveDailyReflection() {
  const input = document.getElementById("journal-input");
  const text = input.value.trim();
  if (!text) {
    alert("Please write a reflection before saving.");
    return;
  }

  const msg = document.getElementById("journal-saved-msg");
  msg.style.display = "block";
  setTimeout(() => { msg.style.display = "none"; }, 3000);

  if (isFirebaseConnected && db && currentUser.uid) {
    db.collection("users").doc(currentUser.uid).collection("reflections").add({
      content: text,
      date: new Date().toISOString(),
      timestamp: firebase.firestore.FieldValue.serverTimestamp()
    }).catch(e => console.warn(e));
  }
}

function renderCommunityFeed() {
  const list = document.getElementById("community-feed-list");
  if (!list) return;
  list.innerHTML = "";

  communityPosts.forEach(post => {
    const el = document.createElement("div");
    el.className = "stitch-card";
    el.innerHTML = `
      <div style="display:flex; align-items:center; gap:10px;">
        <div style="width:34px; height:34px; border-radius:50%; background:linear-gradient(135deg,#a855f7,#ec4899); color:#fff; font-size:12px; font-weight:700; display:flex; align-items:center; justify-content:center;">${post.initials}</div>
        <div>
          <div style="font-size:13px; font-weight:700; color:var(--text-dark);">${post.author}</div>
          <div style="font-size:11px; color:var(--text-muted);">${post.time}</div>
        </div>
      </div>
      <div style="font-size:14px; color:var(--text-dark); line-height:1.5;">${post.content}</div>
      <div style="display:flex; gap:16px; font-size:12px;">
        <button style="background:none; border:none; color:var(--purple-brand); cursor:pointer; font-weight:600;" onclick="this.textContent='❤️ Amen ✓'">❤️ Amen</button>
      </div>
    `;
    list.appendChild(el);
  });
}

function handleCommunityPost() {
  const input = document.getElementById("community-post-input");
  const content = input.value.trim();
  if (!content) return;

  const newPost = {
    id: "p_" + Date.now(),
    author: currentUser.name || "Faith Member",
    initials: getInitials(currentUser.name),
    time: "Just now",
    content: content
  };

  communityPosts.unshift(newPost);
  renderCommunityFeed();
  input.value = "";

  if (isFirebaseConnected && db) {
    db.collection("community").add({
      author: newPost.author,
      content: newPost.content,
      timestamp: firebase.firestore.FieldValue.serverTimestamp()
    }).catch(e => console.warn(e));
  }
}

function openProfileModal() {
  const modal = document.getElementById("profile-modal");
  document.getElementById("profile-modal-avatar").textContent = getInitials(currentUser.name);
  document.getElementById("profile-modal-name").textContent = currentUser.name || "Faith Member";
  document.getElementById("profile-modal-email").textContent = currentUser.email || "No email";
  document.getElementById("profile-modal-faith").textContent = (currentUser.faithLevel || 'new_convert').replace('_', ' ');
  document.getElementById("profile-modal-lang").textContent = currentUser.language || "English";
  document.getElementById("profile-modal-streak").textContent = `${currentUser.streak} Days`;
  modal.classList.add("active");
}

function closeProfileModal() {
  document.getElementById("profile-modal").classList.remove("active");
}

function openAdminConsoleDirect() {
  window.location.href = "admin.html";
}

function handleSignOut() {
  closeProfileModal();
  localStorage.removeItem("faithflourish_user");
  currentUser.onboardingCompleted = false;
  
  if (isFirebaseConnected && auth) {
    auth.signOut();
  }

  document.getElementById("onboarding-section").classList.remove("hidden");
  toggleAuthView("login");
}

function getInitials(name) {
  if (!name) return "FF";
  const parts = name.trim().split(" ");
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return name.substring(0, 2).toUpperCase();
}
