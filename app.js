const analyses = [
  {
    id: "fx-hedge-2024",
    title: "Strategie FX Hedge Europa",
    category: "Hedge & Risc",
    risk: "Moderat",
    horizon: "Mediu",
    impact: 92,
    date: "2024-09-12",
    tags: ["FX", "Derivate", "Volatilitate"],
    summary: "Model de acoperire pentru expunere multi-valutară cu scenarii stress-test."
  },
  {
    id: "esg-energy",
    title: "Analiză ESG Energie Verde",
    category: "Strategii ESG",
    risk: "Redus",
    horizon: "Lung",
    impact: 78,
    date: "2024-08-20",
    tags: ["ESG", "Energie", "Climat"],
    summary: "Comparație între portofolii sustenabile și expuneri tradiționale."
  },
  {
    id: "macro-liquidity",
    title: "Liquidity Watch Q3",
    category: "Market Intelligence",
    risk: "Moderat",
    horizon: "Scurt",
    impact: 85,
    date: "2024-10-02",
    tags: ["Macro", "Lichiditate", "Dobânzi"],
    summary: "Semnale despre rotația lichidității și impactul asupra costului capitalului."
  },
  {
    id: "private-credit",
    title: "Private Credit Outlook",
    category: "Modelare Cash-Flow",
    risk: "Ridicat",
    horizon: "Lung",
    impact: 96,
    date: "2024-07-29",
    tags: ["Credit", "Yield", "Risk"],
    summary: "Scenarii de cash-flow pentru emisiuni private și niveluri de default."
  },
  {
    id: "consumer-signals",
    title: "Consumer Demand Signals",
    category: "Market Intelligence",
    risk: "Moderat",
    horizon: "Mediu",
    impact: 73,
    date: "2024-09-03",
    tags: ["Retail", "Sentiment", "Predictiv"],
    summary: "Indicatori leading pentru cerere și impact asupra companiilor listate."
  },
  {
    id: "ai-banking",
    title: "AI în Banking",
    category: "Strategii ESG",
    risk: "Moderat",
    horizon: "Mediu",
    impact: 88,
    date: "2024-06-18",
    tags: ["AI", "Bănci", "Transformare"],
    summary: "Adoptarea AI în scoring și optimizarea costului operațional."
  }
];

const allocationData = [
  { label: "Tech", value: 32, color: "#4C6FFF" },
  { label: "Energie", value: 24, color: "#38E0B2" },
  { label: "Industrie", value: 20, color: "#F4B740" },
  { label: "Consum", value: 24, color: "#F26D6D" }
];

const state = {
  loggedIn: false,
  saved: new Set()
};

const elements = {
  analysisGrid: document.getElementById("analysisGrid"),
  categoryFilter: document.getElementById("categoryFilter"),
  riskFilter: document.getElementById("riskFilter"),
  horizonFilter: document.getElementById("horizonFilter"),
  sortFilter: document.getElementById("sortFilter"),
  searchInput: document.getElementById("searchInput"),
  userStatus: document.getElementById("userStatus"),
  statusDot: document.getElementById("statusDot"),
  googleLoginBtn: document.getElementById("googleLoginBtn"),
  allocationDetails: document.getElementById("allocationDetails"),
  allocationMessage: document.getElementById("allocationMessage"),
  savedList: document.getElementById("savedList"),
  downloadBtn: document.getElementById("downloadBtn"),
  clearSavedBtn: document.getElementById("clearSavedBtn"),
  surveyForm: document.getElementById("surveyForm"),
  surveyStatus: document.getElementById("surveyStatus"),
  requestBtn: document.getElementById("requestBtn"),
  requestBtnFooter: document.getElementById("requestBtnFooter"),
  browseBtn: document.getElementById("browseBtn")
};

const storageKey = "finscope-saved";
const loginKey = "finscope-logged-in";

const hydrateState = () => {
  const storedSaved = JSON.parse(localStorage.getItem(storageKey) || "[]");
  state.saved = new Set(storedSaved);
  state.loggedIn = localStorage.getItem(loginKey) === "true";
};

const persistState = () => {
  localStorage.setItem(storageKey, JSON.stringify([...state.saved]));
  localStorage.setItem(loginKey, state.loggedIn ? "true" : "false");
};

const uniqueCategories = [...new Set(analyses.map((item) => item.category))];
uniqueCategories.forEach((category) => {
  const option = document.createElement("option");
  option.value = category;
  option.textContent = category;
  elements.categoryFilter.appendChild(option);
});

const renderAnalyses = () => {
  const searchTerm = elements.searchInput.value.toLowerCase();
  const category = elements.categoryFilter.value;
  const risk = elements.riskFilter.value;
  const horizon = elements.horizonFilter.value;
  const sort = elements.sortFilter.value;

  const filtered = analyses
    .filter((item) => (category === "all" ? true : item.category === category))
    .filter((item) => (risk === "all" ? true : item.risk === risk))
    .filter((item) => (horizon === "all" ? true : item.horizon === horizon))
    .filter((item) =>
      [item.title, item.tags.join(" ")].join(" ").toLowerCase().includes(searchTerm)
    );

  const sorted = [...filtered].sort((a, b) => {
    if (sort === "alpha") {
      return a.title.localeCompare(b.title);
    }
    if (sort === "impact") {
      return b.impact - a.impact;
    }
    return new Date(b.date) - new Date(a.date);
  });

  elements.analysisGrid.innerHTML = "";

  sorted.forEach((item) => {
    const card = document.createElement("article");
    card.className = "analysis-card";

    const isSaved = state.saved.has(item.id);

    card.innerHTML = `
      <div class="meta">
        <span>${item.category}</span>
        <span>${new Date(item.date).toLocaleDateString("ro-RO")}</span>
      </div>
      <h3>${item.title}</h3>
      <p>${item.summary}</p>
      <div class="tag-list">
        ${item.tags.map((tag) => `<span class="tag">${tag}</span>`).join("")}
      </div>
      <div class="meta">
        <span>Risc: ${item.risk}</span>
        <span>Impact: ${item.impact}</span>
      </div>
      <button class="secondary save-btn" data-id="${item.id}">
        ${isSaved ? "Salvat" : "Salvează"}
      </button>
    `;

    elements.analysisGrid.appendChild(card);
  });

  document.querySelectorAll(".save-btn").forEach((button) => {
    button.addEventListener("click", () => handleSave(button.dataset.id));
  });
};

const renderAllocation = () => {
  elements.allocationDetails.innerHTML = "";
  if (!state.loggedIn) {
    elements.allocationMessage.textContent = "Autentifică-te pentru detaliile pe sectoare.";
    return;
  }

  elements.allocationMessage.textContent = "Detalii active pentru contul tău.";
  allocationData.forEach((item) => {
    const row = document.createElement("div");
    row.className = "allocation-item";
    row.innerHTML = `
      <span>${item.label}</span>
      <strong style="color:${item.color}">${item.value}%</strong>
    `;
    elements.allocationDetails.appendChild(row);
  });
};

const renderSaved = () => {
  elements.savedList.innerHTML = "";

  if (!state.loggedIn) {
    elements.savedList.innerHTML =
      "<p>Conectează-te pentru a salva și descărca analize.</p>";
    return;
  }

  if (state.saved.size === 0) {
    elements.savedList.innerHTML = "<p>Nu ai analize salvate încă.</p>";
    return;
  }

  [...state.saved].forEach((id) => {
    const analysis = analyses.find((item) => item.id === id);
    if (!analysis) return;
    const row = document.createElement("div");
    row.className = "saved-item";
    row.innerHTML = `
      <div>
        <strong>${analysis.title}</strong>
        <p>${analysis.category} · ${analysis.horizon}</p>
      </div>
      <button class="ghost remove-btn" data-id="${analysis.id}">Elimină</button>
    `;
    elements.savedList.appendChild(row);
  });

  document.querySelectorAll(".remove-btn").forEach((button) => {
    button.addEventListener("click", () => handleSave(button.dataset.id));
  });
};

const updateLoginUI = () => {
  elements.userStatus.textContent = state.loggedIn ? "Conectat" : "Neconectat";
  elements.statusDot.style.background = state.loggedIn ? "var(--accent)" : "var(--danger)";
  elements.googleLoginBtn.textContent = state.loggedIn
    ? "Deloghează-te"
    : "Continuă cu Google";
};

const handleSave = (id) => {
  if (!state.loggedIn) {
    alert("Autentifică-te cu Google pentru a salva analizele.");
    return;
  }

  if (state.saved.has(id)) {
    state.saved.delete(id);
  } else {
    state.saved.add(id);
  }
  persistState();
  renderAnalyses();
  renderSaved();
};

const handleDownload = () => {
  if (!state.loggedIn) {
    alert("Autentifică-te pentru a descărca analizele salvate.");
    return;
  }

  const payload = analyses.filter((item) => state.saved.has(item.id));
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "analize-salvate.json";
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
};

const handleClearSaved = () => {
  state.saved.clear();
  persistState();
  renderAnalyses();
  renderSaved();
};

const handleLoginToggle = () => {
  state.loggedIn = !state.loggedIn;
  if (!state.loggedIn) {
    state.saved.clear();
  }
  persistState();
  updateLoginUI();
  renderAnalyses();
  renderAllocation();
  renderSaved();
};

const handleSurvey = (event) => {
  event.preventDefault();
  elements.surveyStatus.textContent = "Mulțumim! Feedback-ul tău a fost înregistrat.";
  elements.surveyForm.reset();
};

const handleRequest = () => {
  const subject = encodeURIComponent("Solicitare analiză personalizată");
  const body = encodeURIComponent(
    "Bună echipă FinScope,%0D%0A%0D%0AAm nevoie de o analiză personalizată pentru..."
  );
  window.location.href = `mailto:analize@finscope.ro?subject=${subject}&body=${body}`;
};

const init = () => {
  hydrateState();
  updateLoginUI();
  renderAnalyses();
  renderAllocation();
  renderSaved();

  [
    elements.categoryFilter,
    elements.riskFilter,
    elements.horizonFilter,
    elements.sortFilter,
    elements.searchInput
  ].forEach((control) => {
    control.addEventListener("input", renderAnalyses);
  });

  elements.googleLoginBtn.addEventListener("click", handleLoginToggle);
  elements.downloadBtn.addEventListener("click", handleDownload);
  elements.clearSavedBtn.addEventListener("click", handleClearSaved);
  elements.surveyForm.addEventListener("submit", handleSurvey);
  elements.requestBtn.addEventListener("click", handleRequest);
  elements.requestBtnFooter.addEventListener("click", handleRequest);
  elements.browseBtn.addEventListener("click", () => {
    document.getElementById("analize").scrollIntoView({ behavior: "smooth" });
  });
};

init();
