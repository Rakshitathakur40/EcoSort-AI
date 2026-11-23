// EcoSort AI - Frontend JavaScript

const $ = (selector, root = document) =>
  root.querySelector(selector);

const $$ = (selector, root = document) =>
  [...root.querySelectorAll(selector)];
const API_BASE_URL = "http://127.0.0.1:8000";


let selectedFile = null;
let isSample = false;

let scanHistory = [
  {
    name: "Plastic bottle",
    category: "Plastic",
    action: "Recycle",
    date: "Today, 10:42 AM",
    icon: "bi-cup-straw"
  },
  {
    name: "Old smartphone",
    category: "E-waste",
    action: "Authorized e-waste center",
    date: "Yesterday",
    icon: "bi-phone"
  },
  {
    name: "Cardboard box",
    category: "Paper",
    action: "Recycle",
    date: "2 days ago",
    icon: "bi-file-earmark"
  }
];

// Notification toast
function showToast(message) {
  const toastMessage = $("#toastMessage");
  const appToast = $("#appToast");

  if (!toastMessage || !appToast) {
    console.warn("Toast element missing:", message);
    return;
  }

  toastMessage.textContent = message;

  if (typeof bootstrap !== "undefined" && bootstrap.Toast) {
    bootstrap.Toast.getOrCreateInstance(
      appToast,
      { delay: 3000 }
    ).show();
  }
}

// Navigate between dashboard pages
function goTo(section) {
  $$(".page-section").forEach(page => {
    page.classList.toggle(
      "active-section",
      page.id === section
    );
  });


  $$(".side-nav .nav-link").forEach(link => {
    link.classList.toggle(
      "active",
      link.dataset.section === section
    );
  });

  const pageNames = {
    overview: "Overview",
    scanner: "AI Waste Scanner",
    recommendation: "Disposal Guide",
    centers: "Nearby Centers",
    history: "Scan History",
    analytics: "Waste Analytics"
  
  };

  $("#pageCrumb").textContent =
    pageNames[section] || "Overview";
    if (section === "analytics") {
  loadWasteImpactAnalytics();
}
  $("#sidebar").classList.remove("open");

  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
}

// Sidebar navigation
$$(".side-nav .nav-link").forEach(link => {
  link.addEventListener("click", event => {
    event.preventDefault();
    goTo(link.dataset.section);
  });
});

// Mobile sidebar
// Mobile sidebar
const menuBtn = $("#menuBtn");
const sidebar = $("#sidebar");

if (menuBtn && sidebar) {
  menuBtn.addEventListener("click", () => {
    sidebar.classList.toggle("open");
  });

  document.addEventListener("click", event => {
    if (
      window.innerWidth <= 850 &&
      sidebar.classList.contains("open") &&
      !sidebar.contains(event.target) &&
      !menuBtn.contains(event.target)
    ) {
      sidebar.classList.remove("open");
    }
  });
}

// Dark mode
// Theme button
const themeBtn = $("#themeBtn");

if (themeBtn) {
  themeBtn.addEventListener("click", () => {
    document.body.classList.toggle("dark-mode");

    const icon = $("#themeBtn i");

    if (icon) {
      icon.className = document.body.classList.contains("dark-mode")
        ? "bi bi-sun"
        : "bi bi-moon-stars";
    }

    showToast(
      document.body.classList.contains("dark-mode")
        ? "Dark mode enabled"
        : "Light mode enabled"
    );
  });
}


// Notifications and profile
// Notifications and profile
const profileBtn = $("#profileBtn");
const notifyBtn = $("#notifyBtn");

if (notifyBtn) {
  notifyBtn.addEventListener("click", () => {
    showToast("You're all caught up!");
  });
}

if (profileBtn) {
  profileBtn.addEventListener("click", () => {
    const user = JSON.parse(
      localStorage.getItem("ecosort_user") || "null"
    );

    const token = localStorage.getItem("ecosort_token");
    const profileOverlay = document.getElementById("profileOverlay");

    if (!token) {
      showToast("Please login first.");
      return;
    }

    document.getElementById("accountProfileName").textContent =
      user?.name || "User";

    document.getElementById("accountProfileEmail").textContent =
      user?.email || "Email unavailable";

    profileOverlay.hidden = false;
    profileOverlay.classList.add("active");
  });
}
// --------------------------------
// IMAGE UPLOAD AND PREVIEW
// --------------------------------

const imageInput = $("#imageInput");
const dropZone = $("#dropZone");
const imagePreview = $("#imagePreview");
const uploadPlaceholder = $("#uploadPlaceholder");
const analyzeBtn = $("#analyzeBtn");

function clearPreviousResult() {

  const resultContent = $("#resultContent");
  const emptyResult = $("#emptyResult");

  if (resultContent) {
    resultContent.innerHTML = "";
    resultContent.hidden = true;
  }

  if (emptyResult) {
    emptyResult.hidden = false;
  }
}
function acceptFile(file) {
  if (!file) return;

  if (!file.type.startsWith("image/")) {
    showToast("Please select a valid image.");
    return;
  }

  if (file.size > 10 * 1024 * 1024) {
    showToast("Image must be smaller than 10 MB.");
    return;
  }

  selectedFile = file;
  isSample = false;
  clearPreviousResult();

  imagePreview.src = URL.createObjectURL(file);
  imagePreview.hidden = false;

  uploadPlaceholder.hidden = true;
  analyzeBtn.disabled = false;
}

// Image upload
if (imageInput) {
  imageInput.addEventListener("change", () => {
    if (imageInput.files && imageInput.files[0]) {
      acceptFile(imageInput.files[0]);
    }
  });
}

// Drag and drop image
if (dropZone) {
  dropZone.addEventListener("dragover", event => {
    event.preventDefault();
    dropZone.classList.add("dragover");
  });

  dropZone.addEventListener("dragleave", () => {
    dropZone.classList.remove("dragover");
  });

  dropZone.addEventListener("drop", event => {
    event.preventDefault();
    dropZone.classList.remove("dragover");

    if (event.dataTransfer.files && event.dataTransfer.files[0]) {
      acceptFile(event.dataTransfer.files[0]);
    }
  });
}

// Sample item button
const sampleBtn = $("#sampleBtn");

if (sampleBtn) {
  sampleBtn.addEventListener("click", () => {
    selectedFile = null;
    isSample = true;

    clearPreviousResult();

    if (imageInput) {
      imageInput.value = "";
    }

    if (imagePreview) {
      imagePreview.hidden = true;
    }

    if (uploadPlaceholder) {
      uploadPlaceholder.hidden = false;

      uploadPlaceholder.innerHTML = `
        <span class="upload-icon">
          <i class="bi bi-cup-straw"></i>
        </span>

        <b>Sample: Plastic bottle</b>
        <span>Demo item selected</span>
        <small>Click Analyze item to continue</small>
      `;
    }

    if (analyzeBtn) {
      analyzeBtn.disabled = false;
    }

    showToast("Sample item selected.");
  });
}

// --------------------------------
// DEMO WASTE CLASSIFICATION
// --------------------------------

// These are sample results, not real AI predictions.
// Connect the FastAPI model to get actual predictions.

const demoResults = [
  {
    name: "Plastic bottle",
    category: "Plastic",
    confidence: 96,
    action: "Recycle in the appropriate plastic recycling stream.",
    icon: "bi-cup-straw",
    badge: "Recyclable",
    steps: [
      "Empty and rinse the bottle if practical.",
      "Separate the cap if your local facility requires it.",
      "Keep the item clean and dry."
    ]
  },
  {
    name: "Old smartphone",
    category: "E-waste",
    confidence: 94,
    action: "Take the phone to an authorized e-waste collection point.",
    icon: "bi-phone",
    badge: "Special handling",
    steps: [
      "Back up and erase your personal data.",
      "Keep batteries intact and avoid damaging them.",
      "Never put electronics in regular household bins."
    ]
  },
  {
    name: "Cardboard box",
    category: "Paper",
    confidence: 98,
    action: "Recycle with clean paper and cardboard.",
    icon: "bi-box-seam",
    badge: "Recyclable",
    steps: [
      "Flatten the box to save space.",
      "Remove food residue and non-paper packing.",
      "Keep cardboard dry before recycling."
    ]
  },
  {
    name: "Food scraps",
    category: "Organic",
    confidence: 91,
    action: "Use a suitable composting or organic waste service.",
    icon: "bi-flower1",
    badge: "Compostable",
    steps: [
      "Separate food waste from packaging.",
      "Check your local composting rules.",
      "Use a suitable covered waste container."
    ]
  }
];

// --------------------------------
// REAL AI IMAGE CLASSIFICATION
// --------------------------------

analyzeBtn.addEventListener("click", async () => {

  // Backend ko actual image file chahiye
  if (!selectedFile) {
    showToast("Please upload an image first.");
    return;
  }

  const formData = new FormData();

  // Backend parameter ka naam exactly "file" hai
  formData.append("file", selectedFile);

  try {
    analyzeBtn.disabled = true;
    analyzeBtn.textContent = "Analyzing...";

    const response = await fetch(
      `${API_BASE_URL}/api/predict`,
      {
        method: "POST",
        body: formData
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.detail || "Image classification failed."
      );
    }

    // Backend response ko frontend format mein convert karo
    
    const categoryNames = {
      paper: "Paper",
      plastic: "Plastic",
      metal: "Metal",
      glass: "Glass",
      cardboard: "Cardboard",
      organic: "Organic",
      e_waste: "E-waste"
    };

    const iconNames = {
      paper: "bi-file-earmark",
      plastic: "bi-recycle",
      metal: "bi-tools",
      glass: "bi-cup",
      cardboard: "bi-box-seam",
      organic: "bi-flower1",
      e_waste: "bi-cpu"
    };

    const result = {
  name: data.filename || selectedFile.name,

  category: categoryNames[data.category] || data.category,
  confidence: Number(data.confidence),

  // New classification details
  wasteType: data.recommendation?.waste_type || "Unknown",
  label: data.recommendation?.label || data.category,
  bin: data.recommendation?.bin || "General Waste Collection",
  binColor: data.recommendation?.bin_color || "#6B7280",

  action: typeof data.recommendation === "string"
    ? data.recommendation
    : data.recommendation?.action || "Follow local disposal guidelines.",

  icon: iconNames[data.category] || "bi-recycle",
  badge: "AI Classified",

  steps: Array.isArray(data.recommendation?.tips)
    ? data.recommendation.tips
    : []
};

renderResult(result);

    // Database se updated history aur stats load karo
    await loadHistory();
    await loadDashboardStats();

    showToast("Image classified successfully!");

  } catch (error) {

  console.error("Prediction error:", error);

  const resultContent = $("#resultContent");
  const emptyResult = $("#emptyResult");

  if (resultContent) {
    resultContent.innerHTML = "";

    resultContent.hidden = false;

    const errorBox = document.createElement("div");

    errorBox.style.padding = "16px";
    errorBox.style.borderRadius = "12px";
    errorBox.style.background = "#fff3f3";
    errorBox.style.color = "#b42318";
    errorBox.style.textAlign = "center";

    errorBox.textContent = error.message;

    resultContent.appendChild(errorBox);
  }

  if (emptyResult) {
    emptyResult.hidden = true;
  }

  

} finally {

    analyzeBtn.disabled = false;
    analyzeBtn.textContent = "Analyze item";

  }
});

  

// Display classification result

function renderResult(result) {
  $("#emptyResult").hidden = true;

  const resultContent = $("#resultContent");
  resultContent.hidden = false;

  const classification = result.wasteType || "Unknown";
  const binColor = result.binColor || "#6B7280";

  resultContent.innerHTML = `
    <span class="result-badge">
      <i class="bi bi-check-circle-fill"></i>
      ${result.badge}
    </span>

    <div class="result-title">${result.name}</div>

    <p style="font-size:10px;color:var(--muted)">
      Predicted category:
      <strong>${result.category}</strong>
    </p>

    <!-- Waste Classification -->
    <div style="
      padding:14px;
      margin:14px 0;
      border-radius:12px;
      background:${binColor}15;
      border:1px solid ${binColor}55;
    ">
      <div style="font-size:11px;color:var(--muted);margin-bottom:5px">
        WASTE CLASSIFICATION
      </div>

      <strong style="color:${binColor};font-size:17px">
        ${classification}
      </strong>

      <div style="font-size:12px;margin-top:5px">
        Category: ${result.label || result.category}
      </div>

      <div style="
        display:flex;
        align-items:center;
        gap:9px;
        margin-top:12px;
      ">
        <span style="
          width:22px;
          height:22px;
          border-radius:5px;
          background:${binColor};
          display:inline-block;
        "></span>

        <div>
          <div style="font-size:10px;color:var(--muted)">
            RECOMMENDED BIN
          </div>
          <strong style="font-size:12px">
            ${result.bin || "General Waste Collection"}
          </strong>
        </div>
      </div>
    </div>

    <div class="confidence-line">
      <span>AI confidence score</span>
      <strong>${result.confidence}%</strong>
    </div>

    <div class="confidence-track">
      <span style="width:${result.confidence}%"></span>
    </div>

    <div class="recommendation-box">
      <b>
        <i class="bi bi-lightbulb"></i>
        Recommended action
      </b>

      <p>${result.action}</p>

      <ul>
        ${result.steps.map(step => `<li>${step}</li>`).join("")}
      </ul>
    </div>
  



    <div class="result-buttons">
      <button class="secondary-btn" id="saveResultBtn">
        <i class="bi bi-bookmark"></i> Save result
      </button>

      <button class="primary-btn" id="findCenterBtn">
        <i class="bi bi-geo-alt"></i> Find center
      </button>
    </div>

    <p style="font-size:8px;color:var(--muted);margin-top:12px">
      Prediction generated by the EcoSort AI model.
    </p>
  `;

  // Save result button
  const saveResultBtn = $("#saveResultBtn");

  if (saveResultBtn) {
    saveResultBtn.addEventListener("click", async () => {
      await loadHistory();
      showToast("Result is already saved in the database.");
    });
  }

  // Find recycling center button
  const findCenterBtn = $("#findCenterBtn");

  if (findCenterBtn) {
    findCenterBtn.addEventListener("click", () => {
      goTo("centers");

      const categoryFilter = $("#centerFilter");

      if (categoryFilter) {
        categoryFilter.value = result.category.toLowerCase();
        filterCenterTypes();
      }
    });
  }
}

// --------------------------------
// DISPOSAL RECOMMENDATIONS
// --------------------------------


const disposalGuides = {

  Plastic: {
    title: "Plastic Waste Disposal Guide",
    overview: "Plastic bottles, containers and packaging can often be recycled when they are clean and accepted by local recycling facilities.",
    preparation: [
      "Empty the container completely.",
      "Rinse away food or liquid residue when practical.",
      "Allow the item to dry.",
      "Check the recycling symbol and local acceptance rules."
    ],
    steps: [
      "Separate recyclable plastic from general waste.",
      "Keep different plastic types separate if your local facility requires it.",
      "Place accepted plastic in the designated recycling collection.",
      "Take non-accepted plastic to an appropriate waste collection service."
    ],
    dos: [
      "Reuse containers whenever practical.",
      "Keep recyclable plastic clean and dry.",
      "Follow local recycling instructions."
    ],
    donts: [
      "Do not mix plastic with food waste.",
      "Do not assume every plastic type is recyclable.",
      "Do not burn plastic."
    ],
    impact: "Correct sorting can reduce plastic pollution and help recover materials for new products."
  },

  Paper: {
    title: "Paper and Cardboard Disposal Guide",
    overview: "Newspapers, notebooks, office paper and cardboard boxes are common paper-based recyclable materials.",
    preparation: [
      "Remove plastic wrapping, tape and other non-paper materials where possible.",
      "Keep paper and cardboard dry.",
      "Flatten cardboard boxes.",
      "Separate heavily food-soiled paper."
    ],
    steps: [
      "Collect clean paper and cardboard separately.",
      "Keep them away from wet and organic waste.",
      "Place them in the designated paper recycling collection.",
      "Send unsuitable materials through the local waste collection system."
    ],
    dos: [
      "Reuse paper and boxes when possible.",
      "Keep paper materials dry.",
      "Flatten large cardboard boxes."
    ],
    donts: [
      "Do not mix wet or oily paper with clean recyclables.",
      "Do not include plastic-coated materials unless accepted locally.",
      "Do not leave paper exposed to rain."
    ],
    impact: "Paper recycling helps recover fibre, reduce demand for virgin materials and save resources."
  },

  "E-waste": {
    title: "Electronic Waste Disposal Guide",
    overview: "Old phones, computers, chargers, cables and electronic equipment may contain recoverable materials that require specialized handling.",
    preparation: [
      "Back up important information.",
      "Remove personal accounts and reset devices where appropriate.",
      "Keep batteries intact.",
      "Store electronic items safely until collection."
    ],
    steps: [
      "Separate electronics from household waste.",
      "Find an authorized e-waste collection centre.",
      "Hand over devices to an authorized collection or recycling service.",
      "Follow the centre's instructions for batteries and accessories."
    ],
    dos: [
      "Use authorized e-waste collection services.",
      "Protect personal data before handing over devices.",
      "Keep damaged electronics separate and seek appropriate guidance."
    ],
    donts: [
      "Do not put electronics in regular household bins.",
      "Do not dismantle or puncture batteries.",
      "Do not burn electronic components."
    ],
    impact: "Responsible e-waste collection helps recover valuable materials and prevents harmful substances from entering the environment."
  },

  Organic: {
    title: "Organic Waste Disposal Guide",
    overview: "Fruit and vegetable peels, food scraps and suitable garden waste can be processed through composting or local organic waste services.",
    preparation: [
      "Separate food scraps from plastic and other packaging.",
      "Drain excess liquid.",
      "Keep organic waste in a suitable covered container.",
      "Check which materials your composting service accepts."
    ],
    steps: [
      "Collect suitable organic waste separately.",
      "Use a home composting system or community composting service.",
      "Follow the composting system's instructions for balancing materials.",
      "Use the local organic waste collection service if composting is unavailable."
    ],
    dos: [
      "Separate organic waste at the source.",
      "Keep collection containers clean.",
      "Follow local composting rules."
    ],
    donts: [
      "Do not mix plastic or glass with food scraps.",
      "Do not add meat or dairy unless your composting system accepts them.",
      "Do not leave food waste uncovered for long periods."
    ],
    impact: "Proper organic waste processing can reduce landfill waste and produce useful compost."
  },

  Glass: {
    title: "Glass Waste Disposal Guide",
    overview: "Glass bottles and jars can often be recycled, but acceptance rules differ between local collection programs.",
    preparation: [
      "Empty bottles and jars.",
      "Rinse containers if practical.",
      "Remove lids where local rules require it.",
      "Keep broken glass separate and safely contained."
    ],
    steps: [
      "Check whether your local facility accepts glass.",
      "Separate accepted glass from other waste.",
      "Place unbroken containers in the designated collection.",
      "Follow local instructions for broken glass."
    ],
    dos: [
      "Reuse glass jars when suitable.",
      "Handle glass carefully.",
      "Use safe packaging for broken pieces."
    ],
    donts: [
      "Do not put broken glass loose in a collection bag.",
      "Do not assume mirrors, ceramics or bulbs belong in bottle-glass recycling.",
      "Do not mix incompatible glass types."
    ],
    impact: "Recycling accepted glass can conserve raw materials and reduce the need to manufacture new glass from scratch."
  },

  Metal: {
    title: "Metal Waste Disposal Guide",
    overview: "Aluminium cans, steel containers and suitable scrap metal can be recovered and recycled through appropriate collection services.",
    preparation: [
      "Empty cans and containers.",
      "Rinse away residue when practical.",
      "Separate metal from plastic or other attached materials where possible.",
      "Keep sharp or bulky scrap safely contained."
    ],
    steps: [
      "Separate accepted metal items from general waste.",
      "Sort aluminium and steel if your collection service requires it.",
      "Use a designated metal recycling collection point.",
      "Take bulky scrap to an appropriate authorized facility."
    ],
    dos: [
      "Reuse metal containers where suitable.",
      "Handle sharp edges carefully.",
      "Check local metal collection rules."
    ],
    donts: [
      "Do not handle sharp scrap without suitable protection.",
      "Do not put pressurized containers into ordinary recycling unless accepted.",
      "Do not mix hazardous containers with regular metal waste."
    ],
    impact: "Metal recycling can recover valuable materials and reduce the need for new raw material extraction."
  }
};

// Disposal Guide category selection

$$(".category-card").forEach(card => {

  card.addEventListener("click", () => {

    const category = card.dataset.category;
    const guide = disposalGuides[category];

    console.log("Selected category:", category);
    console.log("Guide found:", guide);

    if (!guide) {
      console.error("No disposal guide found for:", category);
      showToast("Disposal guide not found for this category.");
      return;
    }

    const guideDetail = $("#guideDetail");

    if (!guideDetail) {
      console.error("guideDetail element not found in HTML.");
      return;
    }

    // Highlight selected category
    $$(".category-card").forEach(item => {
      item.classList.toggle("selected", item === card);
    });

    // Convert list items into HTML
    const makeList = items =>
      Array.isArray(items)
        ? items.map(item => `<li>${item}</li>`).join("")
        : "";

    // Display disposal guide
    guideDetail.innerHTML = `
      <div class="guide-detail-icon">
        <i class="bi bi-lightbulb"></i>
      </div>

      <div class="guide-content">

        <div class="eyebrow">
          COMPLETE DISPOSAL GUIDANCE · ${category.toUpperCase()}
        </div>

        <h2>${guide.title || "Disposal Guide"}</h2>

        <h4><i class="bi bi-info-circle"></i> Overview</h4>
        <p>${guide.overview || ""}</p>

        <h4><i class="bi bi-clipboard-check"></i> Preparation</h4>
        <ul>${makeList(guide.preparation)}</ul>

        <h4><i class="bi bi-list-check"></i> Step-by-Step Disposal</h4>
        <ol>${makeList(guide.steps)}</ol>

        <h4><i class="bi bi-check-circle"></i> Do's</h4>
        <ul>${makeList(guide.dos)}</ul>

        <h4><i class="bi bi-x-circle"></i> Don'ts</h4>
        <ul>${makeList(guide.donts)}</ul>

        <h4><i class="bi bi-globe"></i> Environmental Impact</h4>
        <p>${guide.impact || ""}</p>

        <p class="fine-print">
          Always follow the waste acceptance rules of your local collection facility.
        </p>

      </div>
    `;
  });

});

// --------------------------------
// SCAN HISTORY
// --------------------------------

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

function renderHistory() {
  const tbody = $("#historyBody");

  tbody.innerHTML = scanHistory.map(item => `
    <tr>
      <td>
        <span class="table-item-icon">
          <i class="bi ${item.icon || "bi-recycle"}"></i>
        </span>
        ${escapeHTML(item.name)}
      </td>

      <td>${escapeHTML(item.category)}</td>
      <td>${escapeHTML(item.action)}</td>
      <td>${escapeHTML(item.date)}</td>

      <td>
        <span class="status ${
          item.category === "E-waste"
            ? "status-special"
            : "status-recycle"
        }">
          Classified
        </span>
      </td>
    </tr>
  `).join("");

  $("#historyCount").textContent =
    `${scanHistory.length} items`;

  filterHistory();
}
// LOAD HISTORY FROM DATABASE
async function loadHistory() {
  try {
    const response = await fetch(
      `${API_BASE_URL}/api/history?limit=100`
    );

    if (!response.ok) {
      throw new Error("Unable to load history");
    }

    const data = await response.json();

    const records = data.history || [];

    scanHistory = records.map(item => ({
      id: item.id,
      name: item.filename,
      category: item.category,
      action: item.recommendation,
      date: new Date(item.created_at).toLocaleString(),
      icon: "bi-recycle"
    }));

    // Update existing Scan History section
    renderHistory();

    // Update Recent Activity section
    const container = document.getElementById("recentActivity");

    if (container) {
      container.replaceChildren();

      if (scanHistory.length === 0) {
        container.textContent = "No recent activity yet.";
      } else {
        scanHistory.slice(0, 5).forEach(item => {
          const activity = document.createElement("div");
          activity.className = "activity-item";

          const details = document.createElement("div");

          const category = document.createElement("b");
          category.textContent = item.category || "Unknown";

          const filename = document.createElement("small");
          filename.textContent = item.name || "Waste image";

          details.append(category, filename);

          const date = document.createElement("span");
          date.textContent = item.date;

          activity.append(details, date);
          container.appendChild(activity);
        });
      }
    }

  } catch (error) {
    console.error("History loading error:", error);
    showToast("Could not load history");
  }
}
// LOAD DASHBOARD STATISTICS
async function loadDashboardStats() {
  try {
    const response = await fetch(
      `${API_BASE_URL}/api/stats`
    );

    if (!response.ok) {
      throw new Error("Unable to load statistics");
    }

    const data = await response.json();

    // 1. Total scans
    $("#totalScans").textContent = data.total_scans ?? 0;

    // 2. Category counts
    const categoryCounts = data.category_counts || {};

    // Update category-wise counts, if those elements exist
    Object.entries(categoryCounts).forEach(([category, count]) => {
      const element = document.getElementById(
        `${category.toLowerCase()}Count`
      );

      if (element) {
        element.textContent = count;
      }
    });

    // 3. Most classified category
    const categories = Object.entries(categoryCounts);

    const topCategory = categories.length
      ? categories.reduce((a, b) => a[1] >= b[1] ? a : b)
      : null;

    $("#topCategory").textContent = topCategory
      ? topCategory[0].charAt(0).toUpperCase() + topCategory[0].slice(1)
      : "—";

    // 4. Total distinct categories
    $("#categoryCount").textContent = categories.length;

  } catch (error) {
    console.error("Dashboard statistics error:", error);
  }
}
function filterHistory() {
  const query = $("#historySearch").value.toLowerCase();
  let visibleCount = 0;

  $$("#historyBody tr").forEach(row => {
    const matches = row.textContent.toLowerCase().includes(query);

    row.hidden = !matches;

    if (matches) visibleCount++;
  });

  $("#emptyHistory").hidden = visibleCount > 0;
}
// History search
const historySearch = $("#historySearch");

if (historySearch) {
  historySearch.addEventListener("input", filterHistory);
}

// Export history to CSV
const exportBtn = $("#exportBtn");

if (exportBtn) {
  exportBtn.addEventListener("click", () => {

    if (!scanHistory.length) {
      showToast("No scan history available to export.");
      return;
    }

    const rows = [
      ["Item", "Category", "Disposal action", "Date"],
      ...scanHistory.map(item => [
        item.name,
        item.category,
        item.action,
        item.date
      ])
    ];

    const csv = rows.map(row =>
      row.map(value =>
        `"${String(value ?? "").replace(/"/g, '""')}"`
      ).join(",")
    ).join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "ecosort-scan-history.csv";

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);

    showToast("Scan history exported successfully.");
  });
}




// --------------------------------
// RECYCLING CENTER SEARCH
// --------------------------------


// --------------------------------
// RECYCLING CENTER SEARCH
// --------------------------------

let recyclingCenters = [];

const centerGrid = document.getElementById("centerGrid");
const citySearch = document.getElementById("centerCitySearch");
const centerFilter = document.getElementById("centerFilter");
const searchCentersBtn = document.getElementById("searchCentersBtn");
const centerResultsMessage = document.getElementById("centerResultsMessage");
const centerDetails = document.getElementById("centerDetails");

function renderCenters(centers) {
    centerGrid.replaceChildren();

    if (!centers.length) {
        centerResultsMessage.textContent =
            "No recycling centers found for this city and waste type.";
        return;
    }

    centerResultsMessage.textContent =
        `${centers.length} recycling center(s) found.`;

    centers.forEach(center => {
        const card = document.createElement("article");
        card.className = "center-card";

        const body = document.createElement("div");
        body.className = "center-body";

        const title = document.createElement("h3");
        title.textContent = center.name;

        const address = document.createElement("p");
        address.textContent = center.address || "Address unavailable";
        const description = document.createElement("p");
description.className = "center-description";

const descriptions = {
  "E-Waste Samadhan":
    "E-waste collection and responsible recycling for old electronics, computers, mobile phones and other electronic devices.",

  "Hoswin Recycle":
    "Recycling services for plastic and other recyclable materials, helping businesses and households manage waste responsibly.",

  "Unique Eco Recycle":
    "Eco-friendly waste collection and recycling support for recyclable materials, with a focus on responsible resource recovery."
};

description.textContent =
  descriptions[center.name] ||
  "A recycling facility that helps collect and process recyclable waste responsibly.";

        const tags = document.createElement("div");
        tags.className = "tag-row";

        let types = center.waste_types || [];

        if (typeof types === "string") {
            try {
                types = JSON.parse(types);
            } catch {
                types = types.split(",");
            }
        }

        if (!Array.isArray(types)) types = [];

        types.forEach(type => {
            const tag = document.createElement("span");
            tag.textContent = type;
            tags.appendChild(tag);
        });

        const button = document.createElement("button");
        button.className = "center-action";
        button.textContent = "View Details";

        button.addEventListener("click", () => {
            showCenterDetails(center);
        });

        body.append(title, address, description, tags, button);
        card.appendChild(body);
        centerGrid.appendChild(card);
    });
}

function showCenterDetails(center) {
    centerDetails.hidden = false;
    centerDetails.replaceChildren();

    const heading = document.createElement("h3");
    heading.textContent = center.name;

    const address = document.createElement("p");
    address.textContent = `Address: ${center.address || "Not available"}`;

    const phone = document.createElement("p");
    phone.textContent = `Phone: ${center.phone || "Not available"}`;

    const website = document.createElement("p");
    website.textContent = `Website: ${center.website || "Not available"}`;

    const closeButton = document.createElement("button");
    closeButton.className = "secondary-btn";
    closeButton.textContent = "Close details";
    closeButton.addEventListener("click", () => {
        centerDetails.hidden = true;
    });

    centerDetails.append(
        heading, address, phone, website, closeButton
    );

    centerDetails.scrollIntoView({
        behavior: "smooth",
        block: "nearest"
    });
}

function filterCenterTypes() {
    const selectedType = centerFilter.value.toLowerCase();

    const filtered = recyclingCenters.filter(center => {
        if (selectedType === "all") return true;

        let types = center.waste_types || [];

        if (typeof types === "string") {
            try {
                types = JSON.parse(types);
            } catch {
                types = types.split(",");
            }
        }

        return Array.isArray(types) &&
            types.some(type =>
                type.toLowerCase().includes(selectedType.toLowerCase())
            );
    });

    renderCenters(filtered);
}

// Search recycling centers
async function searchCenters() {

  if (!citySearch || !centerResultsMessage || !centerGrid || !centerDetails) {
    console.error("Recycling center HTML elements are missing.");
    return;
  }

  const city = citySearch.value.trim();

  if (!city) {
    showToast("Please enter a city name.");
    return;
  }

  centerResultsMessage.textContent = "Searching centers...";
  centerGrid.replaceChildren();
  centerDetails.hidden = true;

  try {
    const response = await fetch(
      `${API_BASE_URL}/api/centers?city=${encodeURIComponent(city)}`
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.detail || "Unable to load centers.");
    }

    recyclingCenters = data.centers || [];

    filterCenterTypes();

    if (recyclingCenters.length === 0) {
      centerResultsMessage.textContent =
        "No recycling centers found for this city.";
    }

  } catch (error) {
    console.error("Center search error:", error);

    centerResultsMessage.textContent =
      error.message || "Unable to load centers. Please try again.";
  }
}

// Recycling center search buttons
if (searchCentersBtn) {
  searchCentersBtn.addEventListener("click", searchCenters);
}

if (citySearch) {
  citySearch.addEventListener("keydown", event => {
    if (event.key === "Enter") {
      searchCenters();
    }
  });
}

if (centerFilter) {
  centerFilter.addEventListener("change", filterCenterTypes);
}
// Admin preview buttons
// Model Settings button
const modelSettingsBtn = $("#modelSettingsBtn");

if (modelSettingsBtn) {
  modelSettingsBtn.addEventListener("click", () => {
    showToast("Category settings will connect to FastAPI and MySQL.");
  });
}

// Disposal Rules button
const rulesBtn = $("#rulesBtn");

if (rulesBtn) {
  rulesBtn.addEventListener("click", () => {
    showToast("Disposal rules editor is a demo preview.");
  });
}
/* --------------------------------
   LOGIN / SIGNUP - FASTAPI BACKEND
---------------------------------- */



let authMode = "login";
let authToken = localStorage.getItem("ecosort_token");

const accountBtn = $("#accountBtn");

// Open login/signup form
if (accountBtn) {
  accountBtn.addEventListener("click", () => {
    const overlay = $("#accountOverlay");

    if (overlay) {
      overlay.hidden = false;
      overlay.classList.add("active");
    } else {
      showToast("Login form HTML abhi add karna baaki hai.");
    }
  });
}

// Switch between Login and Signup tabs
$$("[data-auth-mode]").forEach(button => {
  button.addEventListener("click", () => {
    authMode = button.dataset.authMode;

    const nameField = $("#accountName");
    const confirmField = $("#confirmPassword");
    const submitButton = $("#accountSubmit");
    const message = $("#accountMessage");

    if (nameField) {
      nameField.hidden = authMode === "login";
    }

    if (confirmField) {
      confirmField.hidden = authMode === "login";
    }

    if (submitButton) {
      submitButton.textContent =
        authMode === "login" ? "Login" : "Create account";
    }

    if (message) message.textContent = "";
  });
});

// Submit login/signup form
// ===============================
// LOGIN / SIGNUP
// ===============================

const accountForm = $("#accountForm");

if (accountForm) {
  accountForm.addEventListener("submit", async event => {
    event.preventDefault();

    const name = $("#accountName")?.value.trim();
    const email = $("#accountEmail")?.value.trim();
    const password = $("#accountPassword")?.value;
    const confirmPassword = $("#confirmPassword")?.value;
    const message = $("#accountMessage");

    if (authMode === "signup" && password !== confirmPassword) {
      if (message) message.textContent = "Passwords do not match.";
      return;
    }

    const endpoint = authMode === "login"
      ? "/api/auth/login"
      : "/api/auth/signup";

    const payload = authMode === "login"
      ? { email, password }
      : { name, email, password };

    try {
      if (message) message.textContent = "Please wait...";

      const response = await fetch(API_BASE_URL + endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Authentication failed.");
      }

      if (!data.access_token) {
        throw new Error("Authentication token missing from server response.");
      }

      // Save token consistently
      localStorage.setItem("ecosort_token", data.access_token);
      sessionStorage.setItem("user", JSON.stringify(data.user));
      sessionStorage.setItem("access_token", data.access_token);
      authToken = data.access_token;

      // Save user details if backend provides them
      if (data.user) {
        localStorage.setItem("ecosort_user", JSON.stringify(data.user));
      }

      const overlay = $("#accountOverlay");

      if (overlay) {
        overlay.hidden = true;
        overlay.classList.remove("active");
      }

      const accountBtnText = $("#accountBtnText");

      if (accountBtnText) {
        accountBtnText.textContent = "My Account";
      }

      updateProfile();
      loadAdminStats();

      showToast(
        authMode === "login"
          ? "Login successful!"
          : "Account created successfully!"
      );

      accountForm.reset();

      if (message) message.textContent = "";

    } catch (error) {
      if (message) {
        message.textContent = error.message;
      } else {
        showToast(error.message);
      }
    }
  });
}


// ===============================
// UPDATE PROFILE
// ===============================

function updateProfile() {

  const user = JSON.parse(
    localStorage.getItem("ecosort_user") || "null"
  );

  if (!user) return;

  const profileName = $("#profileName");
  const profileAvatar = $("#profileAvatar");
  const profileRole = $("#profileRole");

  if (profileName) {
    profileName.textContent = user.name || "User";
  }

  if (profileAvatar) {
    profileAvatar.textContent =
      (user.name || "U").charAt(0).toUpperCase();
  }

  if (profileRole) {
    profileRole.textContent =
      user.role === "admin" ? "Administrator" : "Eco Explorer";
  }
}


// ===============================
// LOAD ADMIN STATISTICS
// ===============================

async function loadAdminStats() {

  try {

    const token = localStorage.getItem("ecosort_token");
    if (!token) {
      console.warn("Please login first.");
      return;
    }

    const response = await fetch(
      `${API_BASE_URL}/api/admin/stats`,
      {
        headers: {
          "Authorization": `Bearer ${token}`
        }
      }
    );

    if (response.status === 403) {
      console.warn("Admin access required.");
      return;
    }

    if (!response.ok) {
      throw new Error("Unable to load admin statistics.");
    }

    const data = await response.json();

    const adminTotalUsers = $("#adminTotalUsers");
    const adminTotalCenters = $("#adminTotalCenters");
    const adminTotalScans = $("#adminTotalScans");

    if (adminTotalUsers) {
      adminTotalUsers.textContent = data.total_users ?? 0;
    }

    if (adminTotalCenters) {
      adminTotalCenters.textContent = data.total_centers ?? 0;
    }

    if (adminTotalScans) {
      adminTotalScans.textContent = data.total_scans ?? 0;
    }

  } catch (error) {
    console.error("Admin dashboard error:", error);
  }
}
// ---------------- CAMERA FUNCTIONALITY ----------------
(() => {
  const openBtn = document.getElementById("openCameraBtn");
  const captureBtn = document.getElementById("capturePhotoBtn");
  const closeBtn = document.getElementById("closeCameraBtn");

  const cameraBox = document.getElementById("cameraBox");
  const video = document.getElementById("cameraVideo");
  const canvas = document.getElementById("cameraCanvas");

  let stream = null;

  if (!openBtn || !captureBtn || !closeBtn ||
      !cameraBox || !video || !canvas) {
    console.error("Camera HTML elements are missing.");
    return;
  }

  openBtn.addEventListener("click", async (event) => {
    event.preventDefault();

    try {
      stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
        audio: false
      });

      video.srcObject = stream;
      cameraBox.hidden = false;
      await video.play();

    } catch (error) {
      console.error("Camera error:", error);
      showToast("Camera permission denied or unavailable.");
    }
  });

  captureBtn.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopPropagation();

    if (!stream) return;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    canvas.getContext("2d").drawImage(video, 0, 0);

    canvas.toBlob((blob) => {
      if (!blob) {
        showToast("Photo capture failed.");
        return;
      }

      const file = new File(
        [blob],
        "camera-photo.jpg",
        { type: "image/jpeg" }
      );

      acceptFile(file);
      stopCamera();
      showToast("Photo captured successfully!");
    }, "image/jpeg", 0.9);
  });

  function stopCamera() {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      stream = null;
    }

    video.srcObject = null;
    cameraBox.hidden = true;
  }

  closeBtn.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopPropagation();
    stopCamera();
  });

  window.addEventListener("beforeunload", stopCamera);
})();

// ===============================
// INITIALIZE DASHBOARD
// ===============================

updateProfile();

loadHistory();
loadDashboardStats();
loadAdminStats();
// LOGOUT FUNCTION
// ===============================
// LOGOUT FUNCTION
// ===============================

const logoutBtn = document.getElementById("logoutBtn");

if (logoutBtn) {
  logoutBtn.addEventListener("click", () => {

    // Clear saved login data
    localStorage.removeItem("ecosort_token");
    localStorage.removeItem("ecosort_user");

    sessionStorage.removeItem("access_token");
    sessionStorage.removeItem("user");

    // Close profile popup
    const profileOverlay = document.getElementById("profileOverlay");

    if (profileOverlay) {
      profileOverlay.classList.remove("active");
      profileOverlay.hidden = true;
    }

    // Redirect to login page
    window.location.href = "login.html";
  });
}
// ===============================
// WASTE IMPACT ANALYTICS
// ===============================

let wasteImpactChart = null;

async function loadWasteImpactAnalytics() {
  try {
    const response = await fetch(`${API_BASE_URL}/api/stats`);
    const stats = await response.json();

    const counts = stats.category_counts || {};

    const recyclable =
      (counts.paper || 0) +
      (counts.cardboard || 0) +
      (counts.glass || 0) +
      (counts.metal || 0) +
      (counts.plastic || 0);

    const hazardous = counts.e_waste || 0;
    const biodegradable = counts.organic || 0;

    document.getElementById("recyclableCount").textContent = recyclable;
    document.getElementById("hazardousCount").textContent = hazardous;
    document.getElementById("biodegradableCount").textContent = biodegradable;

    const canvas = document.getElementById("wasteImpactChart");
    if (!canvas || typeof Chart === "undefined") return;

    if (wasteImpactChart) {
      wasteImpactChart.destroy();
    }

    wasteImpactChart = new Chart(canvas, {
      type: "doughnut",
      data: {
        labels: ["Recyclable", "Hazardous (E-waste)", "Biodegradable"],
        datasets: [{
          data: [recyclable, hazardous, biodegradable],
          backgroundColor: ["#2e9d65", "#e7a33e", "#8bcf72"],
          borderWidth: 0,
          hoverOffset: 8
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: true,
        plugins: {
          legend: {
            position: "bottom"
          }
        }
      }
    });

  } catch (error) {
    console.error("Analytics loading error:", error);
  }
}
