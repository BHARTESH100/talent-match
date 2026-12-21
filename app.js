const jobs = [
  {
    id: 1, title: "Senior Product Designer", company: "Northstar Labs", location: "San Francisco, CA",
    mode: "Hybrid", salary: "$145k – $175k", match: 96, posted: "2h ago", category: "Design",
    logo: "N", logoClass: "logo-north", tags: ["Featured", "Health"], skills: ["Product strategy", "Figma", "User research", "Systems"],
    description: "Shape the future of collaborative work for fast-growing teams. You will lead end-to-end product thinking, partner with research and engineering, and turn complex workflows into elegant experiences."
  },
  {
    id: 2, title: "Frontend Engineer", company: "Orbit Systems", location: "Remote — US",
    mode: "Remote", salary: "$132k – $158k", match: 93, posted: "4h ago", category: "Engineering",
    logo: "O", logoClass: "logo-orbit", tags: ["Remote", "React"], skills: ["React", "TypeScript", "Design systems", "Accessibility"],
    description: "Build thoughtful, reliable interfaces used by distributed engineering teams around the world. You'll own features from concept through launch and help define a modern frontend platform."
  },
  {
    id: 3, title: "Growth Marketing Lead", company: "Kinfolk", location: "New York, NY",
    mode: "Hybrid", salary: "$118k – $142k", match: 89, posted: "Today", category: "Marketing",
    logo: "K", logoClass: "logo-kin", tags: ["Hot", "B2C"], skills: ["Lifecycle", "Experimentation", "Analytics", "Storytelling"],
    description: "Own creative growth experiments across acquisition and retention. This role combines sharp analytical thinking with storytelling and a bias toward high-quality execution."
  },
  {
    id: 4, title: "Product Manager, AI", company: "Pixel Works", location: "Remote — Europe",
    mode: "Remote", salary: "$150k – $180k", match: 88, posted: "1d ago", category: "Product",
    logo: "P", logoClass: "logo-pixel", tags: ["Remote", "AI"], skills: ["AI products", "Roadmapping", "Discovery", "Metrics"],
    description: "Guide a new generation of AI-powered creative tools. You will work across customer discovery, model capabilities, and product strategy to ship useful and responsible experiences."
  },
  {
    id: 5, title: "UX Researcher", company: "Sage & Co.", location: "Austin, TX",
    mode: "On-site", salary: "$105k – $128k", match: 84, posted: "1d ago", category: "Design",
    logo: "S", logoClass: "logo-sage", tags: ["Research", "Climate"], skills: ["Interviews", "Synthesis", "Usability", "Strategy"],
    description: "Bring customer evidence into every product decision. You will plan mixed-method studies, synthesize insight across teams, and help build a more human climate-tech platform."
  },
  {
    id: 6, title: "Data Visualization Engineer", company: "Arc Analytics", location: "Boston, MA",
    mode: "Hybrid", salary: "$125k – $155k", match: 82, posted: "2d ago", category: "Data",
    logo: "A", logoClass: "logo-arc", tags: ["Data", "New"], skills: ["D3.js", "React", "Data modeling", "Python"],
    description: "Turn complex data into clear, interactive stories for mission-critical decisions. You will develop reusable visualization primitives and collaborate closely with data scientists."
  }
];

const state = {
  category: "All",
  query: "",
  location: "",
  remote: false,
  saved: new Set(JSON.parse(localStorage.getItem("takejob-saved") || "[]")),
  savedOnly: false
};

const jobList = document.getElementById("jobList");
const jobCount = document.getElementById("jobCount");
const toast = document.getElementById("toast");

function escapeHtml(value) {
  const element = document.createElement("span");
  element.textContent = value;
  return element.innerHTML;
}

function getVisibleJobs() {
  let result = jobs.filter(job => {
    const haystack = `${job.title} ${job.company} ${job.category} ${job.skills.join(" ")}`.toLowerCase();
    const categoryMatch = state.category === "All" || job.category === state.category;
    const queryMatch = !state.query || haystack.includes(state.query.toLowerCase());
    const locationMatch = !state.location || `${job.location} ${job.mode}`.toLowerCase().includes(state.location.toLowerCase());
    const remoteMatch = !state.remote || job.mode === "Remote";
    const savedMatch = !state.savedOnly || state.saved.has(job.id);
    return categoryMatch && queryMatch && locationMatch && remoteMatch && savedMatch;
  });
  const sort = document.getElementById("sortSelect").value;
  if (sort === "match") result.sort((a, b) => b.match - a.match);
  if (sort === "salary") result.sort((a, b) => parseInt(b.salary.match(/\d+/)[0]) - parseInt(a.salary.match(/\d+/)[0]));
  return result;
}

function renderJobs() {
  const visible = getVisibleJobs();
  jobCount.textContent = visible.length;
  if (!visible.length) {
    jobList.innerHTML = `<div class="profile-card" style="text-align:center;padding:32px"><strong>No exact matches yet</strong><p style="color:var(--muted);font-size:12px">Try clearing a filter or searching another role.</p></div>`;
    return;
  }
  jobList.innerHTML = visible.map(job => `
    <article class="job-card" data-job-id="${job.id}">
      <div class="company-logo ${job.logoClass}" aria-hidden="true">${job.logo}</div>
      <div class="job-main">
        <h3>${escapeHtml(job.title)}</h3>
        <div class="company-line">${escapeHtml(job.company)} <b>•</b> ${escapeHtml(job.location)}</div>
        <div class="job-tags">${job.tags.map(tag => `<span class="job-tag ${tag === "Hot" ? "hot" : ""}">${escapeHtml(tag)}</span>`).join("")}</div>
      </div>
      <div class="job-meta">
        <div class="salary">${escapeHtml(job.salary)}</div>
        <div class="match"><i></i>${job.match}% match</div>
        <div class="posted">${escapeHtml(job.posted)}</div>
      </div>
      <button class="save-button ${state.saved.has(job.id) ? "saved" : ""}" data-save-id="${job.id}" aria-label="${state.saved.has(job.id) ? "Remove saved job" : "Save job"}">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12v18l-6-4-6 4V3Z"/></svg>
      </button>
    </article>
  `).join("");
  updateSavedCount();
}

function updateSavedCount() {
  document.getElementById("savedCount").textContent = state.saved.size;
  document.getElementById("savedSummary").textContent = `${state.saved.size} role${state.saved.size === 1 ? "" : "s"}`;
  localStorage.setItem("takejob-saved", JSON.stringify([...state.saved]));
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 2200);
}

function openJob(id) {
  const job = jobs.find(item => item.id === id);
  if (!job) return;
  document.getElementById("modalContent").innerHTML = `
    <div class="modal-company">
      <div class="company-logo ${job.logoClass}">${job.logo}</div>
      <div><h2 id="modalTitle">${escapeHtml(job.title)}</h2><p>${escapeHtml(job.company)} · ${escapeHtml(job.location)}</p></div>
    </div>
    <div class="modal-stats">
      <div class="modal-stat"><small>Salary</small><strong>${escapeHtml(job.salary)}</strong></div>
      <div class="modal-stat"><small>Work style</small><strong>${escapeHtml(job.mode)}</strong></div>
      <div class="modal-stat"><small>Profile match</small><strong>${job.match}%</strong></div>
    </div>
    <p class="modal-description">${escapeHtml(job.description)}</p>
    <div class="modal-skills">${job.skills.map(skill => `<span>${escapeHtml(skill)}</span>`).join("")}</div>
    <div class="modal-actions">
      <button class="save-modal-button" data-save-id="${job.id}">${state.saved.has(job.id) ? "Remove from shortlist" : "Add to shortlist"}</button>
      <button class="apply-button" data-apply-id="${job.id}">Quick apply</button>
    </div>
  `;
  const modal = document.getElementById("jobModal");
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
}

document.querySelectorAll(".category-chip").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".category-chip").forEach(item => item.classList.remove("active"));
    button.classList.add("active");
    state.category = button.dataset.category;
    state.savedOnly = false;
    renderJobs();
  });
});

document.getElementById("searchButton").addEventListener("click", () => {
  state.query = document.getElementById("jobSearch").value.trim();
  state.location = document.getElementById("locationSearch").value.trim();
  state.savedOnly = false;
  renderJobs();
  document.querySelector(".content-grid").scrollIntoView({ behavior: "smooth", block: "start" });
});
document.getElementById("jobSearch").addEventListener("keydown", event => {
  if (event.key === "Enter") document.getElementById("searchButton").click();
});
document.getElementById("locationSearch").addEventListener("keydown", event => {
  if (event.key === "Enter") document.getElementById("searchButton").click();
});
document.getElementById("remoteToggle").addEventListener("change", event => {
  state.remote = event.target.checked;
  renderJobs();
});
document.getElementById("sortSelect").addEventListener("change", renderJobs);
document.getElementById("viewSaved").addEventListener("click", () => {
  state.savedOnly = !state.savedOnly;
  document.getElementById("viewSaved").textContent = state.savedOnly ? "Show all" : "View";
  renderJobs();
  document.querySelector(".content-grid").scrollIntoView({ behavior: "smooth", block: "start" });
});

jobList.addEventListener("click", event => {
  const saveButton = event.target.closest("[data-save-id]");
  if (saveButton) {
    const id = Number(saveButton.dataset.saveId);
    if (state.saved.has(id)) {
      state.saved.delete(id);
      showToast("Removed from your shortlist");
    } else {
      state.saved.add(id);
      showToast("Saved to your shortlist");
    }
    renderJobs();
    return;
  }
  const card = event.target.closest(".job-card");
  if (card) openJob(Number(card.dataset.jobId));
});

document.getElementById("modalContent").addEventListener("click", event => {
  const saveButton = event.target.closest("[data-save-id]");
  if (saveButton) {
    const id = Number(saveButton.dataset.saveId);
    state.saved.has(id) ? state.saved.delete(id) : state.saved.add(id);
    updateSavedCount();
    openJob(id);
    showToast(state.saved.has(id) ? "Saved to your shortlist" : "Removed from your shortlist");
  }
  const applyButton = event.target.closest("[data-apply-id]");
  if (applyButton) {
    showToast("Application started — profile ready");
  }
});

document.getElementById("modalClose").addEventListener("click", closeModal);
document.getElementById("jobModal").addEventListener("click", event => {
  if (event.target.id === "jobModal") closeModal();
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape") closeModal();
});
function closeModal() {
  document.getElementById("jobModal").classList.remove("open");
  document.getElementById("jobModal").setAttribute("aria-hidden", "true");
}

document.getElementById("themeToggle").addEventListener("click", () => {
  document.body.classList.toggle("dark");
  localStorage.setItem("takejob-theme", document.body.classList.contains("dark") ? "dark" : "light");
});
if (localStorage.getItem("takejob-theme") === "dark") document.body.classList.add("dark");

document.getElementById("refreshPulse").addEventListener("click", () => {
  showToast("Market pulse updated");
  document.querySelector(".pulse-stat strong").textContent = "+18%";
});
document.getElementById("loadMore").addEventListener("click", () => showToast("You’re all caught up for now"));

renderJobs();
