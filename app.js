/* ==========================================================================
   Hotel Store - Inventory Management
   Data is stored in browser LocalStorage (key: "hotelStoreData")
   ========================================================================== */

const STORAGE_KEY = "hotelStoreData";

const DEFAULT_CATEGORIES = [
  "PULSES & LEGUMES",
  "FLOUR, GRAINS & CEREALS",
  "BEVERAGES",
  "WHOLE SPICES",
  "SPICES (POWDER)",
  "OIL & GHEE",
  "DAIRY PRODUCTS",
  "DRY FRUITS"
];

// Sample seed items so the app feels complete on first open
const SEED_ITEMS = [
  { category: "PULSES & LEGUMES", name: "ARHAR DAL (DRY)", uom: "kg", opening: 4, closing: 2, min: 10, expiry: "2026-09-30", real: 0 },
  { category: "PULSES & LEGUMES", name: "CHANA DAL", uom: "kg", opening: 16, closing: 14, min: 10, expiry: "2026-07-30", real: 0 },
  { category: "PULSES & LEGUMES", name: "CHANA DESI", uom: "kg", opening: 2, closing: 2, min: 6, expiry: "2026-09-30", real: 0 },
  { category: "PULSES & LEGUMES", name: "MASOOR DAL", uom: "kg", opening: 6, closing: 4, min: 6, expiry: "2026-07-30", real: 0 },
  { category: "PULSES & LEGUMES", name: "MOONG CHILKA", uom: "kg", opening: 6, closing: 6, min: 6, expiry: "2026-09-30", real: 0 },
  { category: "PULSES & LEGUMES", name: "RAJMA", uom: "kg", opening: 8, closing: 8, min: 6, expiry: "2026-07-30", real: 0 },
  { category: "PULSES & LEGUMES", name: "ROASTED CHANA", uom: "kg", opening: 1, closing: 1, min: 1, expiry: "2026-06-15", real: 0 },
  { category: "PULSES & LEGUMES", name: "WHITE URAD DAL", uom: "kg", opening: 10, closing: 10, min: 10, expiry: "2026-06-30", real: 0 },
  { category: "PULSES & LEGUMES", name: "CHOLE", uom: "PKTS", opening: 6, closing: 6, min: 10, expiry: "2026-07-30", real: 0 }
];

/* ---------------- State helpers ---------------- */

function loadData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) { console.error(e); }
  // Initial state
  const items = SEED_ITEMS.map((it, i) => ({ id: cryptoId(), ...it }));
  return {
    categories: [...DEFAULT_CATEGORIES],
    activeCategory: DEFAULT_CATEGORIES[0],
    items
  };
}

function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function cryptoId() {
  return "id_" + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

let state = loadData();
let editingId = null;

/* ---------------- Computed fields ---------------- */

function daysUntil(dateStr) {
  if (!dateStr) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const d = new Date(dateStr);
  d.setHours(0, 0, 0, 0);
  return Math.round((d - today) / (1000 * 60 * 60 * 24));
}

function expiryStatus(item) {
  const d = daysUntil(item.expiry);
  if (d === null) return { label: "—", cls: "" };
  if (d < 0)  return { label: "Expired", cls: "pill-expired" };
  if (d <= 30) return { label: "Expiring Soon", cls: "pill-soon" };
  return { label: "Fresh", cls: "pill-fresh" };
}

function stockStatus(item) {
  if (Number(item.closing) < Number(item.min)) {
    return { label: "Low Stock", cls: "pill-low" };
  }
  return { label: "OK", cls: "pill-ok" };
}

function newOrderQty(item) {
  if (Number(item.closing) < Number(item.min)) {
    const qty = Number(item.min) - Number(item.closing);
    return `${qty} ${item.uom} !`;
  }
  return "";
}

function checkStatus(item) {
  if (Number(item.real) === Number(item.closing)) {
    return { label: "Match", cls: "pill-match" };
  }
  return { label: "Mismatch", cls: "pill-mismatch" };
}

/* ---------------- Rendering ---------------- */

function $(id) { return document.getElementById(id); }

function renderTabs() {
  const tabs = $("tabs");
  tabs.innerHTML = "";
  state.categories.forEach((cat) => {
    const btn = document.createElement("button");
    btn.className = "tab" + (cat === state.activeCategory ? " active" : "");
    btn.innerHTML = `${cat} <span class="tab-del" title="Delete category">&times;</span>`;
    btn.addEventListener("click", (e) => {
      if (e.target.classList.contains("tab-del")) {
        if (confirm(`Delete category "${cat}" and all its items?`)) {
          state.items = state.items.filter(it => it.category !== cat);
          state.categories = state.categories.filter(c => c !== cat);
          if (state.activeCategory === cat) {
            state.activeCategory = state.categories[0] || null;
          }
          saveData();
          renderAll();
        }
        return;
      }
      state.activeCategory = cat;
      renderAll();
    });
    tabs.appendChild(btn);
  });
}

function getFilteredItems() {
  const q = ($("searchInput").value || "").toLowerCase().trim();
  const filter = $("filterAlert").value;
  return state.items
    .filter(it => it.category === state.activeCategory)
    .filter(it => !q || it.name.toLowerCase().includes(q))
    .filter(it => {
      if (!filter) return true;
      const expS = expiryStatus(it);
      const stkS = stockStatus(it);
      const chkS = checkStatus(it);
      if (filter === "low") return stkS.label === "Low Stock";
      if (filter === "expiring") return expS.label === "Expiring Soon";
      if (filter === "expired") return expS.label === "Expired";
      if (filter === "mismatch") return chkS.label === "Mismatch";
      return true;
    });
}

function fmtDate(d) {
  if (!d) return "";
  const dt = new Date(d);
  const dd = String(dt.getDate()).padStart(2, "0");
  const mm = dt.toLocaleString("en", { month: "short" });
  const yy = String(dt.getFullYear()).slice(-2);
  return `${dd}-${mm}-${yy}`;
}

function renderTable() {
  const tbody = $("invBody");
  tbody.innerHTML = "";
  const items = getFilteredItems();

  $("emptyState").style.display = items.length === 0 ? "block" : "none";

  items.forEach((item, idx) => {
    const exp = expiryStatus(item);
    const stk = stockStatus(item);
    const ord = newOrderQty(item);
    const chk = checkStatus(item);
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${idx + 1}</td>
      <td><b>${escapeHtml(item.name)}</b></td>
      <td>${escapeHtml(item.uom)}</td>
      <td>${item.opening}</td>
      <td>${item.closing}</td>
      <td>${item.min}</td>
      <td>${fmtDate(item.expiry)}</td>
      <td><span class="pill ${exp.cls}">${exp.label}</span></td>
      <td>${stk.label === "OK" ? "" : `<span class="pill ${stk.cls}">${stk.label}</span>`}</td>
      <td>${item.real}</td>
      <td>${ord ? `<b>${ord}</b>` : ""}</td>
      <td><span class="pill ${chk.cls}">${chk.label}</span></td>
      <td class="no-print">
        <button class="icon-btn" data-edit="${item.id}" title="Edit">✎</button>
        <button class="icon-btn" data-del="${item.id}" title="Delete">🗑</button>
      </td>
    `;
    tbody.appendChild(tr);
  });

  tbody.querySelectorAll("[data-edit]").forEach(b =>
    b.addEventListener("click", () => openEditModal(b.dataset.edit))
  );
  tbody.querySelectorAll("[data-del]").forEach(b =>
    b.addEventListener("click", () => deleteItem(b.dataset.del))
  );
}

function renderDashboard() {
  let total = 0, low = 0, expiring = 0, expired = 0, mismatch = 0;
  state.items.forEach(it => {
    total++;
    const e = expiryStatus(it);
    const s = stockStatus(it);
    const c = checkStatus(it);
    if (s.label === "Low Stock") low++;
    if (e.label === "Expiring Soon") expiring++;
    if (e.label === "Expired") expired++;
    if (c.label === "Mismatch") mismatch++;
  });
  $("statTotal").textContent = total;
  $("statLow").textContent = low;
  $("statExpiring").textContent = expiring;
  $("statExpired").textContent = expired;
  $("statMismatch").textContent = mismatch;
}

function renderAll() {
  renderTabs();
  renderTable();
  renderDashboard();
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;")
    .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

/* ---------------- Modal: Add / Edit Item ---------------- */

function openAddModal() {
  editingId = null;
  $("modalTitle").textContent = "Add Item";
  populateCategorySelect();
  $("f_category").value = state.activeCategory || state.categories[0] || "";
  $("f_name").value = "";
  $("f_uom").value = "kg";
  $("f_opening").value = 0;
  $("f_closing").value = 0;
  $("f_min").value = 0;
  $("f_expiry").value = "";
  $("f_real").value = 0;
  $("itemModal").hidden = false;
}

function openEditModal(id) {
  const item = state.items.find(it => it.id === id);
  if (!item) return;
  editingId = id;
  $("modalTitle").textContent = "Edit Item";
  populateCategorySelect();
  $("f_category").value = item.category;
  $("f_name").value = item.name;
  $("f_uom").value = item.uom;
  $("f_opening").value = item.opening;
  $("f_closing").value = item.closing;
  $("f_min").value = item.min;
  $("f_expiry").value = item.expiry;
  $("f_real").value = item.real;
  $("itemModal").hidden = false;
}

function populateCategorySelect() {
  const sel = $("f_category");
  sel.innerHTML = "";
  state.categories.forEach(c => {
    const o = document.createElement("option");
    o.value = c; o.textContent = c;
    sel.appendChild(o);
  });
}

function closeItemModal() { $("itemModal").hidden = true; }

function submitItemForm(e) {
  e.preventDefault();
  const data = {
    category: $("f_category").value,
    name: $("f_name").value.trim().toUpperCase(),
    uom: $("f_uom").value.trim(),
    opening: Number($("f_opening").value),
    closing: Number($("f_closing").value),
    min: Number($("f_min").value),
    expiry: $("f_expiry").value,
    real: Number($("f_real").value)
  };
  if (editingId) {
    const idx = state.items.findIndex(it => it.id === editingId);
    if (idx >= 0) state.items[idx] = { id: editingId, ...data };
  } else {
    state.items.push({ id: cryptoId(), ...data });
    state.activeCategory = data.category;
  }
  saveData();
  closeItemModal();
  renderAll();
}

function deleteItem(id) {
  const item = state.items.find(it => it.id === id);
  if (!item) return;
  if (!confirm(`Delete "${item.name}"?`)) return;
  state.items = state.items.filter(it => it.id !== id);
  saveData();
  renderAll();
}

/* ---------------- Modal: Add Category ---------------- */

function openCatModal() {
  $("f_catname").value = "";
  $("catModal").hidden = false;
}
function closeCatModal() { $("catModal").hidden = true; }
function submitCatForm(e) {
  e.preventDefault();
  const name = $("f_catname").value.trim().toUpperCase();
  if (!name) return;
  if (state.categories.includes(name)) {
    alert("Category already exists.");
    return;
  }
  state.categories.push(name);
  state.activeCategory = name;
  saveData();
  closeCatModal();
  renderAll();
}

/* ---------------- Export / Print / Reset ---------------- */

function exportCSV() {
  const rows = [
    ["Category","Product Name","UOM","Opening","Closing","Min","Expiry","Expiry Alert","Stock Alert","Real Stock","New Order","Check"]
  ];
  state.items.forEach(it => {
    rows.push([
      it.category, it.name, it.uom, it.opening, it.closing, it.min,
      it.expiry, expiryStatus(it).label, stockStatus(it).label,
      it.real, newOrderQty(it), checkStatus(it).label
    ]);
  });
  const csv = rows.map(r =>
    r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(",")
  ).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  const today = new Date().toISOString().slice(0,10);
  a.href = url;
  a.download = `inventory-${today}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

function resetAll() {
  if (!confirm("This will erase ALL data and reload sample items. Continue?")) return;
  localStorage.removeItem(STORAGE_KEY);
  state = loadData();
  renderAll();
}

/* ---------------- Boot ---------------- */

function setTodayDate() {
  const d = new Date();
  const opts = { day: "2-digit", month: "short", year: "numeric" };
  $("todayDate").textContent = "Today: " + d.toLocaleDateString("en-GB", opts);
}

function bindEvents() {
  $("addItemBtn").addEventListener("click", openAddModal);
  $("addCategoryBtn").addEventListener("click", openCatModal);
  $("exportBtn").addEventListener("click", exportCSV);
  $("printBtn").addEventListener("click", () => window.print());
  $("resetBtn").addEventListener("click", resetAll);
  $("cancelModal").addEventListener("click", closeItemModal);
  $("cancelCat").addEventListener("click", closeCatModal);
  $("itemForm").addEventListener("submit", submitItemForm);
  $("catForm").addEventListener("submit", submitCatForm);
  $("searchInput").addEventListener("input", renderTable);
  $("filterAlert").addEventListener("change", renderTable);

  // Close modal on backdrop click
  document.querySelectorAll(".modal").forEach(m => {
    m.addEventListener("click", (e) => {
      if (e.target === m) m.hidden = true;
    });
  });
}

setTodayDate();
bindEvents();
renderAll();
