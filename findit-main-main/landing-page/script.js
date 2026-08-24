/* ===============================
   FINDIT — Landing Page Interactive JS
   AI-Native Lost & Found Platform
   =============================== */

// ═══════════════════════════════
// SAMPLE DATA — Mock Database
// ═══════════════════════════════
const sampleItems = [
  {
    id: 1,
    name: "Blue Leather Wallet",
    description: "Dark blue leather bifold wallet with initials 'RS' embossed",
    location: "Central Library, 2nd Floor",
    status: "lost",
    icon: "👛",
    time: "2 hours ago"
  },
  {
    id: 2,
    name: "iPhone 16 Pro",
    description: "Space Black iPhone 16 Pro with cracked screen protector",
    location: "Cafeteria Main Hall",
    status: "found",
    icon: "📱",
    time: "45 min ago"
  },
  {
    id: 3,
    name: "Car Keys (Honda)",
    description: "Honda car keys with a red keychain and gym membership tag",
    location: "Parking Lot B, Section 3",
    status: "lost",
    icon: "🔑",
    time: "1 hour ago"
  },
  {
    id: 4,
    name: "AirPods Pro Case",
    description: "White AirPods Pro 2nd gen case with custom engraving",
    location: "Science Block, Room 204",
    status: "found",
    icon: "🎧",
    time: "3 hours ago"
  },
  {
    id: 5,
    name: "Black Backpack",
    description: "Wildcraft black backpack with laptop compartment, has stickers",
    location: "Bus Stop, Route 7",
    status: "lost",
    icon: "🎒",
    time: "5 hours ago"
  },
  {
    id: 6,
    name: "Student ID Card",
    description: "University student ID card - Name: Neha Gupta, Dept: CSE",
    location: "Admin Block Corridor",
    status: "found",
    icon: "🪪",
    time: "30 min ago"
  },
  {
    id: 7,
    name: "Silver Wristwatch",
    description: "Titan silver analog watch with mesh band, engraved date on back",
    location: "Sports Ground, Near Pavilion",
    status: "lost",
    icon: "⌚",
    time: "1 day ago"
  },
  {
    id: 8,
    name: "Prescription Glasses",
    description: "Black frame round prescription glasses in a brown case",
    location: "Chemistry Lab, 3rd Floor",
    status: "found",
    icon: "👓",
    time: "4 hours ago"
  }
];

let displayedItems = [...sampleItems];

// ═══════════════════════════════
// INITIALIZATION
// ═══════════════════════════════
document.addEventListener("DOMContentLoaded", () => {
  initParticles();
  initScrollReveal();
  initNavbar();
  initCursorGlow();
  initCountUp();
  renderDemoItems(sampleItems);
  initSmoothScroll();
});

// ═══════════════════════════════
// PARTICLE SYSTEM
// ═══════════════════════════════
function initParticles() {
  const container = document.getElementById("particles");
  if (!container) return;
  
  const count = window.innerWidth < 768 ? 15 : 30;
  
  for (let i = 0; i < count; i++) {
    const particle = document.createElement("div");
    particle.classList.add("particle");
    
    const size = Math.random() * 4 + 2;
    const x = Math.random() * 100;
    const duration = Math.random() * 20 + 15;
    const delay = Math.random() * 20;
    const opacity = Math.random() * 0.5 + 0.2;
    
    const colors = [
      "rgba(99, 102, 241, 0.4)",
      "rgba(6, 182, 212, 0.4)",
      "rgba(168, 85, 247, 0.3)",
      "rgba(16, 185, 129, 0.3)"
    ];
    
    particle.style.cssText = `
      width: ${size}px;
      height: ${size}px;
      left: ${x}%;
      bottom: -10px;
      opacity: ${opacity};
      background: ${colors[Math.floor(Math.random() * colors.length)]};
      animation-duration: ${duration}s;
      animation-delay: ${delay}s;
    `;
    
    container.appendChild(particle);
  }
}

// ═══════════════════════════════
// CURSOR GLOW EFFECT
// ═══════════════════════════════
function initCursorGlow() {
  const glow = document.getElementById("cursorGlow");
  if (!glow || window.innerWidth < 768) return;
  
  let mouseX = 0, mouseY = 0;
  let glowX = 0, glowY = 0;
  
  document.addEventListener("mousemove", (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    glow.classList.add("active");
  });
  
  document.addEventListener("mouseleave", () => {
    glow.classList.remove("active");
  });
  
  function animateGlow() {
    glowX += (mouseX - glowX) * 0.08;
    glowY += (mouseY - glowY) * 0.08;
    glow.style.left = glowX + "px";
    glow.style.top = glowY + "px";
    requestAnimationFrame(animateGlow);
  }
  
  animateGlow();
}

// ═══════════════════════════════
// NAVBAR SCROLL EFFECT
// ═══════════════════════════════
function initNavbar() {
  const navbar = document.getElementById("navbar");
  const navToggle = document.getElementById("navToggle");
  const navLinks = document.getElementById("navLinks");
  
  // Scroll effect
  window.addEventListener("scroll", () => {
    if (window.scrollY > 60) {
      navbar.classList.add("scrolled");
    } else {
      navbar.classList.remove("scrolled");
    }
  });
  
  // Mobile toggle
  if (navToggle && navLinks) {
    navToggle.addEventListener("click", () => {
      navToggle.classList.toggle("active");
      navLinks.classList.toggle("mobile-open");
    });
    
    // Close on link click
    navLinks.querySelectorAll(".nav-link").forEach(link => {
      link.addEventListener("click", () => {
        navToggle.classList.remove("active");
        navLinks.classList.remove("mobile-open");
      });
    });
  }
}

// ═══════════════════════════════
// SCROLL REVEAL
// ═══════════════════════════════
function initScrollReveal() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("revealed");
          
          // Stagger children if needed
          const staggerDelay = entry.target.dataset.staggerDelay;
          if (staggerDelay) {
            entry.target.style.transitionDelay = staggerDelay + "s";
          }
        }
      });
    },
    {
      threshold: 0.12,
      rootMargin: "0px 0px -40px 0px"
    }
  );
  
  document.querySelectorAll(".reveal, .reveal-left, .reveal-right").forEach((el, i) => {
    // Add stagger delay based on position
    const parent = el.closest(".features-grid, .timeline, .testimonials-grid, .stats-grid");
    if (parent) {
      const siblings = parent.querySelectorAll(".reveal, .reveal-left, .reveal-right");
      const index = Array.from(siblings).indexOf(el);
      el.dataset.staggerDelay = (index * 0.1).toString();
      el.style.transitionDelay = (index * 0.1) + "s";
    }
    observer.observe(el);
  });
}

// ═══════════════════════════════
// COUNT UP ANIMATION
// ═══════════════════════════════
function initCountUp() {
  const counters = document.querySelectorAll(".count-up");
  
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.5 }
  );
  
  counters.forEach((counter) => observer.observe(counter));
}

function animateCounter(el) {
  const target = parseFloat(el.dataset.target);
  const isDecimal = el.dataset.decimal === "true";
  const duration = 2000;
  const startTime = performance.now();
  
  function update(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    
    // Ease out cubic
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = eased * target;
    
    if (isDecimal) {
      el.textContent = current.toFixed(1);
    } else {
      el.textContent = Math.floor(current).toLocaleString();
    }
    
    if (progress < 1) {
      requestAnimationFrame(update);
    } else {
      if (isDecimal) {
        el.textContent = target.toFixed(1);
      } else {
        el.textContent = target.toLocaleString() + "+";
      }
    }
  }
  
  requestAnimationFrame(update);
}

// ═══════════════════════════════
// SMOOTH SCROLL
// ═══════════════════════════════
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener("click", function (e) {
      const href = this.getAttribute("href");
      if (!href || href === "#") return;
      e.preventDefault();
      const target = document.querySelector(href);
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  });
}

function scrollToSection(id) {
  const el = document.getElementById(id);
  if (el) {
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

// ═══════════════════════════════
// DEMO — SEARCH & FILTER
// ═══════════════════════════════
let currentFilter = "all";

function renderDemoItems(items) {
  const container = document.getElementById("demoItems");
  if (!container) return;
  
  if (items.length === 0) {
    container.innerHTML = `
      <div class="demo-no-results">
        <div class="icon">🔍</div>
        <p>No items match your search. Try different keywords!</p>
      </div>
    `;
    return;
  }
  
  container.innerHTML = items.map((item, i) => `
    <div class="demo-item ${item.status === 'lost' ? 'lost-card' : 'found-card'}" style="animation-delay: ${i * 0.06}s" onclick="showItemDetails(${item.id})">
      <div class="demo-item-header">
        <div class="demo-item-icon ${item.status}">
          ${item.icon}
        </div>
        <div class="demo-item-header-text">
          <div class="demo-item-name">${item.name}</div>
          <div class="demo-item-status ${item.status}">
            <span class="status-dot"></span>
            ${item.status === "lost" ? "Lost" : "Found"}
          </div>
        </div>
      </div>
      <div class="demo-item-body">
        <div class="demo-item-desc">${item.description}</div>
      </div>
      <div class="demo-item-footer">
        <div class="demo-item-location">
          <span class="loc-icon">📍</span>
          <span class="loc-text">${item.location}</span>
        </div>
        <div class="demo-item-time">
          <span class="time-icon">🕐</span>
          ${item.time}
        </div>
      </div>
    </div>
  `).join("");
}

function updateFilterCounts(items) {
  const all = items.length;
  const lost = items.filter(i => i.status === "lost").length;
  const found = items.filter(i => i.status === "found").length;
  
  const countAll = document.getElementById("count-all");
  const countLost = document.getElementById("count-lost");
  const countFound = document.getElementById("count-found");
  
  if (countAll) countAll.textContent = all;
  if (countLost) countLost.textContent = lost;
  if (countFound) countFound.textContent = found;
}

function setDemoFilter(filter) {
  currentFilter = filter;
  
  // Update pill styles
  document.querySelectorAll(".demo-filter-pill").forEach(pill => {
    pill.classList.remove("active", "active-lost", "active-found");
  });
  
  const activePill = document.querySelector(`[data-filter="${filter}"]`);
  if (activePill) {
    if (filter === "lost") activePill.classList.add("active-lost");
    else if (filter === "found") activePill.classList.add("active-found");
    else activePill.classList.add("active");
  }
  
  filterDemoItems();
}

function filterDemoItems() {
  const query = document.getElementById("demoSearchInput").value.toLowerCase().trim();
  
  let filtered = [...sampleItems];
  
  // Apply text search
  if (query) {
    filtered = filtered.filter(item =>
      item.name.toLowerCase().includes(query) ||
      item.description.toLowerCase().includes(query) ||
      item.location.toLowerCase().includes(query) ||
      item.status.toLowerCase().includes(query)
    );
  }
  
  // Update counts based on text search (before status filter)
  updateFilterCounts(filtered);
  
  // Apply status filter
  if (currentFilter !== "all") {
    filtered = filtered.filter(item => item.status === currentFilter);
  }
  
  renderDemoItems(filtered);
}

function showItemDetails(id) {
  const item = sampleItems.find(i => i.id === id);
  if (!item) return;
  
  const statusColor = item.status === "lost" ? "#ef4444" : "#10b981";
  const statusText = item.status === "lost" ? "😥 Lost" : "🤨 Found";
  
  // Create modal
  const modal = document.createElement("div");
  modal.id = "itemModal";
  modal.style.cssText = `
    position: fixed;
    inset: 0;
    z-index: 10000;
    display: flex;
    align-items: center;
    justify-content: center;
    background: rgba(0, 0, 0, 0.7);
    backdrop-filter: blur(8px);
    animation: fadeIn 0.3s ease-out;
    padding: 20px;
  `;
  
  modal.innerHTML = `
    <div style="
      background: linear-gradient(145deg, #1a1f35, #111827);
      border: 1px solid rgba(255,255,255,0.08);
      border-radius: 24px;
      padding: 40px;
      max-width: 480px;
      width: 100%;
      box-shadow: 0 24px 80px rgba(0,0,0,0.6);
      animation: slideUp 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
      position: relative;
    ">
      <button onclick="closeItemModal()" style="
        position: absolute;
        top: 16px;
        right: 16px;
        background: rgba(255,255,255,0.06);
        border: 1px solid rgba(255,255,255,0.1);
        border-radius: 50%;
        width: 36px;
        height: 36px;
        color: #94a3b8;
        font-size: 1.2rem;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all 0.2s;
      " onmouseover="this.style.background='rgba(239,68,68,0.15)';this.style.color='#ef4444'" onmouseout="this.style.background='rgba(255,255,255,0.06)';this.style.color='#94a3b8'">✕</button>
      
      <div style="font-size: 3.5rem; margin-bottom: 16px;">${item.icon}</div>
      <h3 style="font-family: 'Space Grotesk', sans-serif; font-size: 1.5rem; font-weight: 700; margin-bottom: 8px;">${item.name}</h3>
      <div style="display: inline-block; padding: 4px 14px; border-radius: 20px; font-size: 0.8rem; font-weight: 700; background: ${item.status === "lost" ? "rgba(239,68,68,0.12)" : "rgba(16,185,129,0.12)"}; color: ${statusColor}; margin-bottom: 20px;">${statusText}</div>
      <p style="color: #94a3b8; line-height: 1.7; margin-bottom: 16px;">${item.description}</p>
      <div style="display: flex; gap: 12px; align-items: center; padding: 14px 18px; background: rgba(255,255,255,0.03); border-radius: 12px; margin-bottom: 12px;">
        <span>📍</span>
        <div>
          <div style="font-size: 0.8rem; color: #64748b;">Location</div>
          <div style="font-weight: 600; font-size: 0.95rem;">${item.location}</div>
        </div>
      </div>
      <div style="display: flex; gap: 12px; align-items: center; padding: 14px 18px; background: rgba(255,255,255,0.03); border-radius: 12px; margin-bottom: 28px;">
        <span>🕐</span>
        <div>
          <div style="font-size: 0.8rem; color: #64748b;">Reported</div>
          <div style="font-weight: 600; font-size: 0.95rem;">${item.time}</div>
        </div>
      </div>
      <button onclick="closeItemModal()" style="
        width: 100%;
        padding: 14px;
        background: linear-gradient(135deg, #6366f1, #06b6d4);
        border: none;
        border-radius: 12px;
        color: #fff;
        font-weight: 700;
        font-size: 1rem;
        cursor: pointer;
        transition: all 0.3s;
        box-shadow: 0 6px 25px rgba(99, 102, 241, 0.3);
      " onmouseover="this.style.transform='translateY(-2px)';this.style.boxShadow='0 10px 35px rgba(99, 102, 241, 0.45)'" onmouseout="this.style.transform='translateY(0)';this.style.boxShadow='0 6px 25px rgba(99, 102, 241, 0.3)'">
        ${item.status === "lost" ? "🔔 Notify If Found" : "✋ Claim This Item"}
      </button>
    </div>
  `;
  
  document.body.appendChild(modal);
  document.body.style.overflow = "hidden";
  
  // Close on backdrop click
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeItemModal();
  });

  // Close on Escape
  document.addEventListener("keydown", function escHandler(e) {
    if (e.key === "Escape") {
      closeItemModal();
      document.removeEventListener("keydown", escHandler);
    }
  });
}

function closeItemModal() {
  const modal = document.getElementById("itemModal");
  if (modal) {
    modal.style.animation = "fadeOut 0.2s ease-out forwards";
    setTimeout(() => {
      modal.remove();
      document.body.style.overflow = "";
    }, 200);
  }
}

// ═══════════════════════════════
// DEMO — TAB SWITCHING
// ═══════════════════════════════
function switchDemoTab(tab) {
  const searchPanel = document.getElementById("searchPanel");
  const reportPanel = document.getElementById("reportPanel");
  const tabSearch = document.getElementById("tab-search");
  const tabReport = document.getElementById("tab-report");
  
  if (tab === "search") {
    searchPanel.style.display = "block";
    reportPanel.style.display = "none";
    tabSearch.classList.add("active");
    tabReport.classList.remove("active");
  } else {
    searchPanel.style.display = "none";
    reportPanel.style.display = "block";
    tabSearch.classList.remove("active");
    tabReport.classList.add("active");
  }
}

// ═══════════════════════════════
// DEMO — REPORT FORM
// ═══════════════════════════════
function handleDemoReport(e) {
  e.preventDefault();
  
  const name = document.getElementById("report-name").value;
  const desc = document.getElementById("report-desc").value;
  const location = document.getElementById("report-location").value;
  const status = document.getElementById("report-status").value;
  
  // Add to sample items
  const newItem = {
    id: sampleItems.length + 1 + Math.floor(Math.random() * 1000),
    name: name,
    description: desc,
    location: location,
    status: status,
    icon: status === "lost" ? "📦" : "✅",
    time: "Just now"
  };
  
  sampleItems.unshift(newItem);
  
  // Show success
  document.getElementById("reportForm").style.display = "none";
  document.getElementById("reportSuccess").classList.add("show");
  
  // Simulate AI matching animation
  const successEl = document.getElementById("reportSuccess");
  setTimeout(() => {
    successEl.querySelector("p").textContent = "✨ Scanning 25,000+ items...";
  }, 800);
  setTimeout(() => {
    successEl.querySelector("p").textContent = "🎯 2 potential matches found!";
  }, 2200);
}

function resetReportForm() {
  document.getElementById("reportForm").style.display = "block";
  document.getElementById("reportSuccess").classList.remove("show");
  
  // Clear form
  document.getElementById("report-name").value = "";
  document.getElementById("report-desc").value = "";
  document.getElementById("report-location").value = "";
  document.getElementById("report-message").value = "";
  document.getElementById("report-status").value = "lost";
  
  // Update search results
  renderDemoItems(sampleItems);
}

// ═══════════════════════════════
// ANIMATIONS KEYFRAMES (injected)
// ═══════════════════════════════
const styleSheet = document.createElement("style");
styleSheet.textContent = `
  @keyframes fadeIn {
    from { opacity: 0; }
    to { opacity: 1; }
  }
  @keyframes fadeOut {
    from { opacity: 1; }
    to { opacity: 0; }
  }
  @keyframes slideUp {
    from { opacity: 0; transform: translateY(30px) scale(0.95); }
    to { opacity: 1; transform: translateY(0) scale(1); }
  }
`;
document.head.appendChild(styleSheet);

// ═══════════════════════════════
// PERFORMANCE: Debounce
// ═══════════════════════════════
function debounce(fn, delay) {
  let timer;
  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), delay);
  };
}

// Debounced search
const demoSearchInput = document.getElementById("demoSearchInput");
if (demoSearchInput) {
  demoSearchInput.addEventListener("input", debounce(filterDemoItems, 150));
}
