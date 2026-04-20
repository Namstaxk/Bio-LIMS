// ============================================================
//  BIO-LIMS — APP CONTROLLER
// ============================================================

let currentPage = 'dashboard';
let sidebarCollapsed = false;
let mobileSidebarOpen = false;

// ---- NAVIGATION ----
function navigateTo(page, el) {
  currentPage = page;
  // Update nav
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  if (el) el.classList.add('active');
  else {
    const target = document.querySelector(`.nav-item[data-page="${page}"]`);
    if (target) target.classList.add('active');
  }
  // Breadcrumb
  const labels = { dashboard:'Dashboard', alerts:'Alerts', inventory:'All Items', 'add-item':'Add Item',
    samples:'Sample Tracking', storage:'Storage Map', transactions:'Transactions', reports:'Reports', settings:'Settings' };
  document.getElementById('topbar-breadcrumb').textContent = labels[page] || page;
  // Render page
  const area = document.getElementById('content-area');
  area.innerHTML = '<div class="page-content" id="page-inner"></div>';
  const inner = document.getElementById('page-inner');
  const renderers = {
    dashboard:    renderDashboard,
    alerts:       renderAlerts,
    inventory:    renderInventory,
    'add-item':   renderAddItem,
    samples:      renderSamples,
    storage:      renderStorage,
    transactions: renderTransactions,
    reports:      renderReports,
    settings:     renderSettings,
  };
  if (renderers[page]) renderers[page](inner);
  // Close mobile sidebar
  if (mobileSidebarOpen) toggleMobileSidebar();
  // Update alert badge
  updateAlertBadge();
}

// ---- SIDEBAR ----
function toggleSidebar() {
  if (window.innerWidth <= 768) {
    toggleMobileSidebar();
    return;
  }
  sidebarCollapsed = !sidebarCollapsed;
  document.getElementById('sidebar').classList.toggle('collapsed', sidebarCollapsed);
  document.getElementById('main-wrapper').classList.toggle('expanded', sidebarCollapsed);
}
function toggleMobileSidebar() {
  mobileSidebarOpen = !mobileSidebarOpen;
  document.getElementById('sidebar').classList.toggle('mobile-open', mobileSidebarOpen);
}

// ---- MODAL SYSTEM ----
function openModal(id) {
  document.getElementById('modal-overlay').classList.add('open');
  document.getElementById(id).classList.add('open');
  if (id === 'log-use-modal') populateTxItemDropdown();
}
function closeAllModals() {
  document.getElementById('modal-overlay').classList.remove('open');
  document.querySelectorAll('.modal').forEach(m => m.classList.remove('open'));
}
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeAllModals(); });

// ---- POPULATE TX DROPDOWN ----
function populateTxItemDropdown() {
  const sel = document.getElementById('tx-item');
  const items = DB.items();
  sel.innerHTML = '<option value="">Select item...</option>' +
    items.map(it => `<option value="${it.id}">${it.name} (${it.qty} ${it.unit} remaining)</option>`).join('');
  // Set today's date
  document.getElementById('tx-date').value = new Date().toISOString().split('T')[0];
}

function updateTxItem() {
  const id = document.getElementById('tx-item').value;
  const preview = document.getElementById('tx-remaining-preview');
  if (!id) { preview.style.display='none'; return; }
  const item = DB.items().find(x=>x.id===id);
  if (!item) return;
  preview.style.display = 'block';
  preview.innerHTML = `<strong>${item.name}</strong> — Current: <span class="mono">${item.qty} ${item.unit}</span> &nbsp;·&nbsp; Location: ${item.freezer} / ${item.rack} / ${item.box} &nbsp;·&nbsp; Lot: ${item.lot}`;
  document.getElementById('tx-unit').value = item.unit;
}

function submitTransaction() {
  const type   = document.getElementById('tx-type').value;
  const itemId = document.getElementById('tx-item').value;
  const qty    = parseFloat(document.getElementById('tx-qty').value);
  const unit   = document.getElementById('tx-unit').value;
  const exp    = document.getElementById('tx-exp').value;
  const user   = document.getElementById('tx-user').value;
  const date   = document.getElementById('tx-date').value;
  const notes  = document.getElementById('tx-notes').value;
  if (!itemId || !qty || !date) { toast('Fill in all required fields', 'error'); return; }
  const item = DB.items().find(x=>x.id===itemId);
  if (!item) return;
  if ((type==='OUT'||type==='DISCARD') && qty > item.qty) {
    toast(`Not enough stock. Only ${item.qty} ${item.unit} available.`, 'error'); return;
  }
  const tx = DB.logTransaction({ type, itemId, itemName:item.name, qty, unit, experiment:exp||'—', user, date, notes });
  closeAllModals();
  toast(`Transaction logged: ${type} ${qty} ${unit} of ${item.name}`, 'success');
  updateAlertBadge();
  // Refresh current page
  navigateTo(currentPage, null);
}

// ---- TOAST ----
function toast(msg, type = 'info', duration = 3500) {
  const icons = { success:'✓', error:'✕', warning:'⚠', info:'ℹ' };
  const c = document.getElementById('toast-container');
  const t = document.createElement('div');
  t.className = `toast ${type}`;
  t.innerHTML = `<span>${icons[type]||'ℹ'}</span> <span>${msg}</span>`;
  t.onclick = () => t.remove();
  c.appendChild(t);
  setTimeout(() => { t.style.opacity='0'; t.style.transform='translateX(20px)'; t.style.transition='all 0.3s'; setTimeout(()=>t.remove(),300); }, duration);
}

// ---- ALERT BADGE ----
function updateAlertBadge() {
  const count = DB.getAlerts().length;
  document.getElementById('nav-alert-count').textContent = count;
  document.getElementById('nav-alert-count').style.display = count > 0 ? '' : 'none';
  document.getElementById('alert-dot').style.display = count > 0 ? '' : 'none';
}

// ---- GLOBAL SEARCH ----
function handleGlobalSearch(q) {
  const dropdown = document.getElementById('search-dropdown');
  if (!q || q.length < 2) { dropdown.classList.remove('open'); return; }
  const items = DB.items().filter(it => it.name.toLowerCase().includes(q.toLowerCase()) || it.lot.toLowerCase().includes(q.toLowerCase()) || it.supplier.toLowerCase().includes(q.toLowerCase())).slice(0, 6);
  const samples = DB.samples().filter(s => s.name.toLowerCase().includes(q.toLowerCase()) || s.id.toLowerCase().includes(q.toLowerCase())).slice(0, 3);
  if (!items.length && !samples.length) { dropdown.classList.remove('open'); return; }
  dropdown.innerHTML = '';
  if (items.length) {
    items.forEach(it => {
      const d = document.createElement('div');
      d.className = 'search-result-item';
      d.innerHTML = `<div><div class="search-result-name">${highlight(it.name,q)}</div><div class="search-result-meta">${it.category} · ${it.qty} ${it.unit} · ${it.storage}</div></div>`;
      d.onclick = () => { dropdown.classList.remove('open'); navigateTo('inventory',null); setTimeout(()=>openItemDetail(it.id),300); };
      dropdown.appendChild(d);
    });
  }
  if (samples.length) {
    samples.forEach(s => {
      const d = document.createElement('div');
      d.className = 'search-result-item';
      d.innerHTML = `<span class="badge badge-${s.type.toLowerCase()}" style="font-size:10px">${s.type}</span><div><div class="search-result-name">${highlight(s.name,q)}</div><div class="search-result-meta">${s.id} · ${s.storage}</div></div>`;
      d.onclick = () => { dropdown.classList.remove('open'); navigateTo('samples',null); };
      dropdown.appendChild(d);
    });
  }
  dropdown.classList.add('open');
}
function highlight(text, q) {
  const i = text.toLowerCase().indexOf(q.toLowerCase());
  if (i < 0) return text;
  return text.slice(0,i) + `<mark style="background:var(--accent-bg);color:var(--accent)">${text.slice(i,i+q.length)}</mark>` + text.slice(i+q.length);
}
document.addEventListener('click', e => {
  if (!e.target.closest('.search-wrapper')) document.getElementById('search-dropdown').classList.remove('open');
});

// ---- HELPERS ----
function storageBadge(s) {
  const map = { 'RT':'rt', '4°C':'4c', '-20°C':'-20c', '-80°C':'-80c', 'LN2':'ln2' };
  return `<span class="badge badge-${map[s]||'rt'}">${s}</span>`;
}
function categoryBadge(c) {
  return `<span class="badge badge-${c.toLowerCase()}">${c}</span>`;
}
function stockBadge(s) {
  return `<span class="badge badge-${s}">${s.charAt(0).toUpperCase()+s.slice(1)}</span>`;
}
function txBadge(t) {
  return `<span class="badge badge-${t.toLowerCase()}">${t}</span>`;
}
function ftDots(n, max=5) {
  let html = '<div class="ft-indicator">';
  for (let i=0;i<max;i++) {
    const cls = i<n ? (n>=4?'danger':n>=3?'warn':'used') : '';
    html += `<div class="ft-dot ${cls}"></div>`;
  }
  return html + '</div>';
}
function expiryColor(d) {
  const days = DB.daysUntilExpiry(d);
  if (days < 0) return 'var(--red)';
  if (days <= 14) return 'var(--red)';
  if (days <= 30) return 'var(--amber)';
  return 'var(--text2)';
}
function formatDate(d) {
  if (!d||d==='—') return '—';
  const dt = new Date(d);
  return dt.toLocaleDateString('en-IN', { day:'2-digit', month:'short', year:'numeric' });
}

// ---- OPEN ITEM DETAIL ----
function openItemDetail(id) {
  const item = DB.items().find(x=>x.id===id);
  if (!item) return;
  const days = DB.daysUntilExpiry(item.expires);
  document.getElementById('item-detail-title').textContent = item.name;
  document.getElementById('item-detail-body').innerHTML = `
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px">
      <div>
        <div class="form-section-title" style="margin-bottom:12px">Item information</div>
        <table style="width:100%;font-size:13px;border:none;background:none">
          ${detailRow('ID', `<span class="mono">${item.id}</span>`)}
          ${detailRow('Category', categoryBadge(item.category))}
          ${detailRow('Quantity', `<span class="mono">${item.qty} ${item.unit}</span>`)}
          ${detailRow('Concentration', item.conc||'—')}
          ${detailRow('Lot / Batch', `<span class="mono">${item.lot}</span>`)}
          ${detailRow('Supplier', item.supplier)}
          ${detailRow('Stock status', stockBadge(item.stock))}
          ${detailRow('Low threshold', `${item.threshold} ${item.unit}`)}
        </table>
      </div>
      <div>
        <div class="form-section-title" style="margin-bottom:12px">Storage & dates</div>
        <table style="width:100%;font-size:13px;border:none;background:none">
          ${detailRow('Storage', storageBadge(item.storage))}
          ${detailRow('Freezer', item.freezer)}
          ${detailRow('Location', `${item.rack} / ${item.box} / Slot ${item.slot}`)}
          ${detailRow('Prepared', formatDate(item.prepared))}
          ${detailRow('Expires', `<span style="color:${expiryColor(item.expires)}">${formatDate(item.expires)} ${days<Infinity&&days>=0?`(${days}d)`:''}${days<0?' EXPIRED':''}</span>`)}
          ${item.safety?detailRow('Safety', `<span style="color:var(--amber)">${item.safety}</span>`):''}
        </table>
      </div>
    </div>
    <div style="margin-top:16px;padding-top:16px;border-top:1px solid var(--border)">
      <div style="font-size:12px;color:var(--text3);margin-bottom:8px">Recent transactions</div>
      <div id="item-detail-tx"></div>
    </div>
    <div class="modal-footer" style="margin:0;padding:12px 0 0;border-top:1px solid var(--border);margin-top:12px">
      <button class="btn btn-ghost" onclick="closeAllModals()">Close</button>
      <button class="btn" onclick="closeAllModals();navigateTo('add-item',null);setTimeout(()=>prefillEdit('${item.id}'),200)">Edit</button>
      <button class="btn btn-primary" onclick="closeAllModals();document.getElementById('tx-item').value='${item.id}';openModal('log-use-modal');updateTxItem()">Log usage</button>
    </div>`;
  // Recent transactions for this item
  const txs = DB.transactions().filter(t=>t.itemId===item.id).slice(0,4);
  const txEl = document.getElementById('item-detail-tx');
  if (!txs.length) { txEl.innerHTML = '<div class="text-muted" style="font-size:12px">No transactions yet</div>'; }
  else txEl.innerHTML = txs.map(t=>`<div style="display:flex;align-items:center;gap:8px;padding:6px 0;border-bottom:1px solid var(--border);font-size:12px">${txBadge(t.type)}<span style="flex:1">${t.experiment}</span><span class="mono" style="font-size:11px">${t.type==='IN'?'+':'-'}${t.qty} ${t.unit}</span><span class="text-muted">${t.user} · ${formatDate(t.date)}</span></div>`).join('');
  openModal('item-detail-modal');
}
function detailRow(label, value) {
  return `<tr><td style="color:var(--text3);padding:5px 0;width:110px;font-size:12px">${label}</td><td style="padding:5px 0">${value}</td></tr>`;
}

// ---- EXPORT CSV ----
function exportCSV(data, filename) {
  if (!data.length) return;
  const cols = Object.keys(data[0]);
  const rows = [cols.join(','), ...data.map(r=>cols.map(c=>JSON.stringify(r[c]??'')).join(','))];
  const blob = new Blob([rows.join('\n')], {type:'text/csv'});
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  toast(`Exported ${data.length} rows to ${filename}`, 'success');
}

// ---- INIT ----
window.addEventListener('load', () => {
  updateAlertBadge();
  navigateTo('dashboard', document.querySelector('.nav-item[data-page="dashboard"]'));
});
