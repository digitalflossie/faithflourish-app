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
  growthFocus: [],
  language: "English",
  faithLevel: "new_convert",
  streak: 1,
  lastCompletedDate: null,
  onboardingCompleted: false
};

let currentTab = 'home';
let currentStep = 1;

// Curated Video Feed Data (In-App Playback)
const videoFeedData = [
  {
    id: "vid-1",
    title: "The Path of Light: Morning Reflection",
    speaker: "FaithFlourish Daily",
    duration: "08:30",
    badge: "NEW GROWTH",
    youtubeId: "5qap5aO4i9A",
    thumbnail: "https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=800&q=80"
  },
  {
    id: "vid-2",
    title: "Overcoming Fear & Anxiety Through Scriptural Confessions",
    speaker: "Pastor Chris Oyakhilome",
    duration: "15:20",
    badge: "Mind & Peace",
    youtubeId: "3tmd-ClpJxA",
    thumbnail: "https://images.unsplash.com/photo-1499209974431-9dac3ea0027f?auto=format&fit=crop&w=800&q=80"
  },
  {
    id: "vid-3",
    title: "Understanding Your Inheritance in Christ",
    speaker: "Pastor Chris Oyakhilome",
    duration: "12:45",
    badge: "Faith & Word",
    youtubeId: "YQHsXMglC9A",
    thumbnail: "https://images.unsplash.com/photo-1507692049790-de58290a4334?auto=format&fit=crop&w=800&q=80"
  }
];

let communityPosts = [
  {
    id: "p1",
    author: "Grace A.",
    initials: "GA",
    time: "2 hours ago",
    content: "Praise God! I prayed over my career exams yesterday using today's confession, and I received my distinction results today!"
  },
  {
    id: "p2",
    author: "Emmanuel K.",
    initials: "EK",
    time: "5 hours ago",
    content: "Please join me in prayer for my mother's complete health restoration. Standing firm on Isaiah 53:5."
  }
];

// INITIALIZATION ON DOM LOAD
document.addEventListener("DOMContentLoaded", () => {
  loadLocalState();
  setupAuthStateObserver();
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

function renderVideoFeed() {
  const container = document.getElementById("videos-feed-container");
  container.innerHTML = "";

  videoFeedData.forEach(vid => {
    const card = document.createElement("div");
    card.className = "stitch-card";
    card.innerHTML = `
      <div class="stitch-card-image-wrap" id="thumb-wrap-${vid.id}">
        <img src="${vid.thumbnail}" alt="${vid.title}" class="stitch-card-img">
        <span class="stitch-badge-new">${vid.badge}</span>
        <button class="stitch-card-play-btn" onclick="playInAppVideo('${vid.id}', '${vid.youtubeId}')" title="Play Video">
          <svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
        </button>
      </div>
      <h3 class="stitch-title">${vid.title}</h3>
      <div style="font-size: 13px; color: var(--purple-brand); font-weight: 600;">✦ ${vid.speaker} (${vid.duration})</div>
      <button class="stitch-btn-pink" onclick="playInAppVideo('${vid.id}', '${vid.youtubeId}')">
        <span>▶</span> WATCH REFLECTION
      </button>
    `;
    container.appendChild(card);
  });
}

function playHeroInAppVideo() {
  switchTab("videos");
  setTimeout(() => {
    playInAppVideo("vid-1", "5qap5aO4i9A");
  }, 100);
}

function playInAppVideo(containerId, youtubeId) {
  const thumbWrap = document.getElementById(`thumb-wrap-${containerId}`);
  if (thumbWrap) {
    thumbWrap.innerHTML = `
      <iframe style="width:100%; height:100%; border:none; border-radius:20px;" 
        src="https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&playsinline=1&rel=0" 
        title="In-App Faith Video" 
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
