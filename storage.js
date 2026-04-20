// ============================================================
//  PAGE: STORAGE MAP
// ============================================================

let selectedFreezer = null;

function renderStorage(el) {
  const storage = DB.storage();

  el.innerHTML = `
<div class="page-header">
  <div>
    <div class="page-title">Storage Map</div>
    <div class="page-subtitle">Freezers, fridges, LN₂, and RT storage — occupancy and location tracking</div>
  </div>
</div>

<div class="stats-grid">
  ${storage.map(s=>{
    const pct = Math.round(s.used/s.capacity*100);
    const col = pct>90?'danger':pct>75?'warning':'';
    return `
    <div class="stat-card ${col}" onclick="selectFreezer('${s.id}')" style="cursor:pointer">
      <div class="stat-icon">${s.type==='-80°C'?'🔵':s.type==='-20°C'?'❄️':s.type==='4°C'?'🧊':s.type==='LN2'?'🫙':'📦'}</div>
      <div style="font-size:13px;font-weight:600;margin-bottom:2px">${s.name}</div>
      <div style="font-size:11px;color:var(--text3);margin-bottom:8px">${s.location}</div>
      <div class="progress-bar" style="margin-bottom:4px"><div class="progress-fill ${pct>90?'red':pct>75?'amber':'accent'}" style="width:${pct}%"></div></div>
      <div style="display:flex;justify-content:space-between;font-size:11px;color:var(--text3)">
        <span>${s.used} / ${s.capacity} slots</span>
        <span>${pct}% full</span>
      </div>
    </div>`;
  }).join('')}
</div>

<div class="grid-2" style="margin-top:16px">
  <div class="card">
    <div class="card-header">
      <span class="card-title">Items by storage location</span>
    </div>
    ${renderStorageItemList()}
  </div>

  <div class="card" id="box-viewer-card">
    <div class="card-header">
      <span class="card-title">Box Slot Viewer</span>
      <span id="box-viewer-subtitle" style="font-size:11px;color:var(--text3)">Select a freezer above</span>
    </div>
    <div id="box-viewer-content">
      <div class="empty-state" style="padding:32px 0">
        <div class="empty-icon">📦</div>
        <div class="empty-title">Select a storage unit</div>
        <div class="empty-desc">Click any freezer card above to view its box layout</div>
      </div>
    </div>
  </div>
</div>`;
}

function renderStorageItemList() {
  const items = DB.items();
  const storageTypes = ['-80°C','-20°C','4°C','LN2','RT'];
  return storageTypes.map(type=>{
    const its = items.filter(x=>x.storage===type);
    if (!its.length) return '';
    return `
    <div style="margin-bottom:14px">
      <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px">
        ${storageBadge(type)}
        <span style="font-size:11px;color:var(--text3)">${its.length} item${its.length!==1?'s':''}</span>
      </div>
      ${its.slice(0,4).map(it=>`
      <div style="display:flex;align-items:center;gap:8px;padding:5px 0;font-size:12px;border-bottom:1px solid var(--border);cursor:pointer" onclick="openItemDetail('${it.id}')">
        <span style="flex:1;font-weight:500;color:var(--text)">${it.name}</span>
        <span class="mono" style="font-size:11px;color:var(--text3)">${it.qty} ${it.unit}</span>
        ${stockBadge(it.stock)}
      </div>`).join('')}
      ${its.length>4?`<div style="font-size:11px;color:var(--text3);padding:4px 0;cursor:pointer" onclick="navigateTo('inventory',null)">+${its.length-4} more items →</div>`:''}
    </div>`;
  }).join('');
}

function selectFreezer(id) {
  selectedFreezer = id;
  const frz = DB.storage().find(x=>x.id===id);
  if (!frz) return;
  const items = DB.items().filter(x=>x.freezer===frz.name);

  document.getElementById('box-viewer-subtitle').textContent = frz.name;
  document.getElementById('box-viewer-content').innerHTML = renderBoxLayout(frz, items);
}

function renderBoxLayout(frz, items) {
  // Build mock box grid (8x8 slots per box, show first box)
  const rows = ['A','B','C','D','E','F','G','H'];
  const cols = [1,2,3,4,5,6,7,8];
  const occupied = {};

  items.forEach((it,i) => {
    // Map items to slots
    const r = rows[i % rows.length];
    const c = cols[Math.floor(i/rows.length) % cols.length];
    occupied[r+c] = it;
  });

  // Box selector
  const racks = [...new Set(items.map(x=>x.rack))].filter(Boolean);

  return `
  <div style="margin-bottom:12px">
    <select onchange="updateBoxView('${frz.id}',this.value)" style="max-width:200px;font-size:13px">
      ${(racks.length?racks:['R1','R2']).map(r=>`<option value="${r}">Rack ${r}</option>`).join('')}
    </select>
  </div>
  <div style="display:flex;gap:8px;margin-bottom:8px;align-items:center">
    <div class="box-slot occupied" style="pointer-events:none"></div><span style="font-size:11px;color:var(--text3)">Occupied</span>
    <div class="box-slot" style="pointer-events:none;margin-left:8px"></div><span style="font-size:11px;color:var(--text3)">Empty</span>
    <div class="box-slot critical" style="pointer-events:none;margin-left:8px"></div><span style="font-size:11px;color:var(--text3)">Critical stock</span>
  </div>
  <!-- Column headers -->
  <div style="display:grid;grid-template-columns:20px repeat(8,26px);gap:4px;margin-bottom:4px">
    <div></div>
    ${cols.map(c=>`<div style="text-align:center;font-size:10px;color:var(--text3)">${c}</div>`).join('')}
  </div>
  ${rows.map(r=>`
  <div style="display:grid;grid-template-columns:20px repeat(8,26px);gap:4px;margin-bottom:4px">
    <div style="font-size:10px;color:var(--text3);display:flex;align-items:center;justify-content:flex-end">${r}</div>
    ${cols.map(c=>{
      const it = occupied[r+c];
      const cls = it ? (it.stock==='critical'?'critical':'occupied') : '';
      const title = it ? `${it.name} (${it.qty} ${it.unit})` : `${r}${c} — Empty`;
      return `<div class="box-slot ${cls}" title="${title}" onclick="${it?`openItemDetail('${it.id}')`:`toast('Slot ${r}${c} — empty','info')`}"></div>`;
    }).join('')}
  </div>`).join('')}
  <div style="margin-top:12px;font-size:12px;color:var(--text3)">
    ${items.length} items in ${frz.name} · ${frz.racks} racks · ${frz.capacity} total slots
  </div>`;
}

function updateBoxView(frzId, rack) {
  const frz = DB.storage().find(x=>x.id===frzId);
  if (!frz) return;
  const items = DB.items().filter(x=>x.freezer===frz.name && x.rack===rack);
  const content = document.getElementById('box-viewer-content');
  // Just re-render — simplified for demo
  content.innerHTML = renderBoxLayout(frz, items);
}
