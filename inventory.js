// ============================================================
//  PAGE: INVENTORY
// ============================================================

function renderInventory(el) {
  el.innerHTML = `
<div class="page-header">
  <div>
    <div class="page-title">Inventory</div>
    <div class="page-subtitle">All reagents, enzymes, media, samples & consumables</div>
  </div>
  <div class="page-actions">
    <button class="btn" onclick="exportInventoryCSV()">
      <svg viewBox="0 0 14 14" stroke="currentColor" fill="none"><path d="M2 10v2h10v-2M7 2v7M4 6l3 3 3-3" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>
      Export CSV
    </button>
    <button class="btn btn-primary" onclick="navigateTo('add-item',null)">
      <svg viewBox="0 0 14 14" stroke="currentColor" fill="none"><path d="M7 1v12M1 7h12" stroke-width="2" stroke-linecap="round"/></svg>
      Add Item
    </button>
  </div>
</div>

<div class="filter-bar">
  <input type="text" id="inv-search" placeholder="Search name, lot, supplier..." oninput="applyInvFilters()">
  <select id="inv-cat" onchange="applyInvFilters()">
    <option value="">All categories</option>
    <option>Reagent</option><option>Enzyme</option><option>Media</option><option>Sample</option><option>Consumable</option>
  </select>
  <select id="inv-storage" onchange="applyInvFilters()">
    <option value="">All storage</option>
    <option>RT</option><option>4°C</option><option>-20°C</option><option>-80°C</option><option>LN2</option>
  </select>
  <select id="inv-stock" onchange="applyInvFilters()">
    <option value="">All stock levels</option>
    <option value="ok">OK</option><option value="low">Low</option><option value="critical">Critical</option>
  </select>
  <select id="inv-sort" onchange="applyInvFilters()">
    <option value="name">Sort: Name</option>
    <option value="expiry">Sort: Expiry</option>
    <option value="qty">Sort: Quantity</option>
    <option value="stock">Sort: Stock</option>
  </select>
  <span id="inv-count" style="font-size:12px;color:var(--text3);margin-left:auto"></span>
</div>

<div class="table-wrap">
  <table>
    <thead>
      <tr>
        <th>Item</th>
        <th>Category</th>
        <th>Quantity</th>
        <th>Concentration</th>
        <th>Storage</th>
        <th>Location</th>
        <th>Expires</th>
        <th>Stock</th>
        <th>Actions</th>
      </tr>
    </thead>
    <tbody id="inv-tbody"></tbody>
  </table>
</div>`;

  applyInvFilters();
}

function applyInvFilters() {
  const q    = (document.getElementById('inv-search')?.value||'').toLowerCase();
  const cat  = document.getElementById('inv-cat')?.value||'';
  const stor = document.getElementById('inv-storage')?.value||'';
  const stk  = document.getElementById('inv-stock')?.value||'';
  const sort = document.getElementById('inv-sort')?.value||'name';

  let data = DB.items().filter(it =>
    (!q || it.name.toLowerCase().includes(q) || it.lot.toLowerCase().includes(q) || it.supplier.toLowerCase().includes(q)) &&
    (!cat  || it.category===cat) &&
    (!stor || it.storage===stor) &&
    (!stk  || it.stock===stk)
  );

  data.sort((a,b) => {
    if (sort==='name')   return a.name.localeCompare(b.name);
    if (sort==='expiry') return DB.daysUntilExpiry(a.expires) - DB.daysUntilExpiry(b.expires);
    if (sort==='qty')    return a.qty - b.qty;
    if (sort==='stock')  { const o={critical:0,low:1,ok:2}; return (o[a.stock]||2)-(o[b.stock]||2); }
    return 0;
  });

  const countEl = document.getElementById('inv-count');
  if (countEl) countEl.textContent = `${data.length} item${data.length!==1?'s':''}`;

  const tbody = document.getElementById('inv-tbody');
  if (!tbody) return;
  if (!data.length) {
    tbody.innerHTML = `<tr><td colspan="9"><div class="empty-state"><div class="empty-icon">🔍</div><div class="empty-title">No items found</div><div class="empty-desc">Try adjusting your filters</div></div></td></tr>`;
    return;
  }

  tbody.innerHTML = data.map(it => {
    const days = DB.daysUntilExpiry(it.expires);
    const expColor = expiryColor(it.expires);
    const expStr = it.expires==='—' ? '<span class="text-muted">—</span>' : `<span style="color:${expColor}">${formatDate(it.expires)}</span>`;
    return `
    <tr onclick="openItemDetail('${it.id}')">
      <td>
        <div style="font-weight:500">${it.name}</div>
        <div class="mono-sm">${it.lot} · ${it.supplier}</div>
      </td>
      <td>${categoryBadge(it.category)}</td>
      <td><span class="mono">${it.qty} ${it.unit}</span></td>
      <td><span style="font-size:12px;color:var(--text2)">${it.conc||'—'}</span></td>
      <td>${storageBadge(it.storage)}</td>
      <td><span style="font-size:11px;color:var(--text3)">${it.freezer}<br>${it.rack}/${it.box}</span></td>
      <td>${expStr}</td>
      <td>${stockBadge(it.stock)}</td>
      <td onclick="event.stopPropagation()" style="white-space:nowrap">
        <button class="btn btn-sm" onclick="quickUse('${it.id}')">Use</button>
        <button class="btn btn-sm" onclick="navigateTo('add-item',null);setTimeout(()=>prefillEdit('${it.id}'),200)" style="margin-left:4px">Edit</button>
        <button class="btn btn-sm btn-danger" onclick="confirmDelete('${it.id}','${it.name}')" style="margin-left:4px">
          <svg viewBox="0 0 14 14" stroke="currentColor" fill="none" width="12" height="12"><path d="M2 3.5h10M5.5 3.5V2h3v1.5M5 6v5M9 6v5M3 3.5l.5 8h7l.5-8" stroke-width="1.3" stroke-linecap="round"/></svg>
        </button>
      </td>
    </tr>`;
  }).join('');
}

function quickUse(id) {
  const item = DB.items().find(x=>x.id===id);
  if (!item) return;
  openModal('log-use-modal');
  setTimeout(() => {
    populateTxItemDropdown();
    document.getElementById('tx-item').value = id;
    updateTxItem();
  }, 50);
}

function confirmDelete(id, name) {
  if (confirm(`Delete "${name}"? This cannot be undone.`)) {
    DB.deleteItem(id);
    toast(`Deleted: ${name}`, 'warning');
    applyInvFilters();
  }
}

function exportInventoryCSV() {
  const data = DB.items().map(it => ({
    ID: it.id, Name: it.name, Category: it.category,
    Qty: it.qty, Unit: it.unit, Concentration: it.conc,
    Storage: it.storage, Freezer: it.freezer, Rack: it.rack,
    Box: it.box, Slot: it.slot, Expires: it.expires,
    Lot: it.lot, Supplier: it.supplier, Stock: it.stock,
    Threshold: it.threshold, Safety: it.safety
  }));
  exportCSV(data, `biolims_inventory_${new Date().toISOString().split('T')[0]}.csv`);
}
