// ============================================================
//  PAGE: ADD / EDIT ITEM
// ============================================================

let editItemId = null;

function renderAddItem(el) {
  editItemId = null;
  el.innerHTML = `
<div class="page-header">
  <div>
    <div class="page-title" id="add-item-title">Add New Item</div>
    <div class="page-subtitle">Register a new reagent, enzyme, sample, media, or consumable</div>
  </div>
</div>

<div class="card">
  <div class="form-section">
    <div class="form-section-title">Basic information</div>
    <div class="form-row">
      <div class="form-group">
        <label>Item name *</label>
        <input type="text" id="fi-name" placeholder="e.g. Taq Polymerase, LB Broth, pUC19 Plasmid">
      </div>
      <div class="form-group">
        <label>Category *</label>
        <select id="fi-cat">
          <option value="Reagent">Reagent</option>
          <option value="Enzyme">Enzyme</option>
          <option value="Media">Media</option>
          <option value="Sample">Sample</option>
          <option value="Consumable">Consumable</option>
        </select>
      </div>
    </div>
    <div class="form-row">
      <div class="form-group">
        <label>Supplier / Vendor *</label>
        <select id="fi-supplier-sel" onchange="toggleCustomSupplier()">
          <option value="">Select supplier...</option>
          ${DB.suppliers().map(s=>`<option value="${s.name}">${s.name}</option>`).join('')}
          <option value="__custom__">+ Other (type below)</option>
          <option value="In-house">In-house</option>
        </select>
      </div>
      <div class="form-group" id="fi-supplier-custom-wrap" style="display:none">
        <label>Custom supplier name</label>
        <input type="text" id="fi-supplier-custom" placeholder="Supplier name">
      </div>
    </div>
    <div class="form-row">
      <div class="form-group">
        <label>Batch / Lot number *</label>
        <input type="text" id="fi-lot" placeholder="e.g. EN0101L">
      </div>
      <div class="form-group">
        <label>Project / Link</label>
        <input type="text" id="fi-project" placeholder="e.g. CRISPR-001, General PCR">
      </div>
    </div>
  </div>

  <div class="form-section">
    <div class="form-section-title">Quantity & properties</div>
    <div class="form-row form-row-3">
      <div class="form-group">
        <label>Quantity *</label>
        <input type="number" id="fi-qty" placeholder="e.g. 500" min="0" step="0.1">
      </div>
      <div class="form-group">
        <label>Unit *</label>
        <select id="fi-unit">
          <option>µL</option><option>mL</option><option>L</option>
          <option>µg</option><option>mg</option><option>g</option>
          <option>U</option><option>units</option><option>box</option>
        </select>
      </div>
      <div class="form-group">
        <label>Concentration</label>
        <input type="text" id="fi-conc" placeholder="e.g. 5 U/µL, 50 ng/µL">
      </div>
    </div>
    <div class="form-row">
      <div class="form-group">
        <label>Low stock alert threshold</label>
        <div class="input-group">
          <input type="number" id="fi-threshold" placeholder="Alert when below..." min="0">
          <select id="fi-threshold-unit">
            <option>µL</option><option>mL</option><option>L</option>
            <option>µg</option><option>mg</option><option>g</option>
            <option>U</option><option>units</option><option>box</option>
          </select>
        </div>
        <div class="form-hint">Leave blank to disable alerts for this item</div>
      </div>
      <div class="form-group">
        <label>Safety / handling notes</label>
        <input type="text" id="fi-safety" placeholder="e.g. Toxic — use fume hood. Flammable.">
      </div>
    </div>
  </div>

  <div class="form-section">
    <div class="form-section-title">Storage location</div>
    <div class="form-row">
      <div class="form-group">
        <label>Storage condition *</label>
        <select id="fi-storage" onchange="updateFreezerOptions()">
          <option value="RT">Room temperature (RT)</option>
          <option value="4°C">4°C (Fridge)</option>
          <option value="-20°C">-20°C (Freezer)</option>
          <option value="-80°C">-80°C (Ultra-low)</option>
          <option value="LN2">Liquid nitrogen (LN2)</option>
        </select>
      </div>
      <div class="form-group">
        <label>Freezer / Unit</label>
        <select id="fi-freezer">
          ${DB.storage().map(s=>`<option value="${s.name}">${s.name}</option>`).join('')}
        </select>
      </div>
    </div>
    <div class="form-row form-row-3">
      <div class="form-group">
        <label>Rack</label>
        <input type="text" id="fi-rack" placeholder="e.g. R2">
      </div>
      <div class="form-group">
        <label>Box</label>
        <input type="text" id="fi-box" placeholder="e.g. Box 4">
      </div>
      <div class="form-group">
        <label>Slot / Position</label>
        <input type="text" id="fi-slot" placeholder="e.g. A1">
      </div>
    </div>
  </div>

  <div class="form-section">
    <div class="form-section-title">Dates</div>
    <div class="form-row">
      <div class="form-group">
        <label>Preparation / Received date</label>
        <input type="date" id="fi-prepared">
      </div>
      <div class="form-group">
        <label>Expiry date</label>
        <input type="date" id="fi-expires">
        <div class="form-hint">Leave blank if no expiry (consumables, etc.)</div>
      </div>
    </div>
  </div>

  <div style="display:flex;gap:10px;padding-top:8px;border-top:1px solid var(--border)">
    <button class="btn btn-primary" onclick="submitAddItem()">
      <svg viewBox="0 0 14 14" stroke="currentColor" fill="none" width="14" height="14"><path d="M2 7l3.5 3.5L12 3" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
      <span id="add-item-btn-txt">Add to Inventory</span>
    </button>
    <button class="btn btn-ghost" onclick="navigateTo('inventory',null)">Cancel</button>
    <button class="btn btn-ghost" onclick="clearAddForm()" style="margin-left:auto">Clear form</button>
  </div>
</div>`;

  // Set today as default prepared date
  document.getElementById('fi-prepared').value = new Date().toISOString().split('T')[0];
}

function toggleCustomSupplier() {
  const val = document.getElementById('fi-supplier-sel').value;
  document.getElementById('fi-supplier-custom-wrap').style.display = val === '__custom__' ? '' : 'none';
}

function updateFreezerOptions() {
  const storage = document.getElementById('fi-storage').value;
  const sel = document.getElementById('fi-freezer');
  const units = DB.storage().filter(s => {
    if (storage==='RT') return s.type==='RT';
    if (storage==='4°C') return s.type==='4°C';
    if (storage==='-20°C') return s.type==='-20°C';
    if (storage==='-80°C') return s.type==='-80°C';
    if (storage==='LN2') return s.type==='LN2';
    return true;
  });
  sel.innerHTML = units.map(s=>`<option value="${s.name}">${s.name}</option>`).join('') ||
    `<option value="${storage} Unit 1">${storage} Unit 1</option>`;
}

function submitAddItem() {
  const name    = document.getElementById('fi-name').value.trim();
  const cat     = document.getElementById('fi-cat').value;
  const supSel  = document.getElementById('fi-supplier-sel').value;
  const supplier= supSel==='__custom__' ? document.getElementById('fi-supplier-custom').value.trim() : supSel;
  const lot     = document.getElementById('fi-lot').value.trim();
  const qty     = parseFloat(document.getElementById('fi-qty').value);
  const unit    = document.getElementById('fi-unit').value;
  const conc    = document.getElementById('fi-conc').value.trim() || '—';
  const storage = document.getElementById('fi-storage').value;
  const freezer = document.getElementById('fi-freezer').value;
  const rack    = document.getElementById('fi-rack').value.trim() || '—';
  const box     = document.getElementById('fi-box').value.trim() || '—';
  const slot    = document.getElementById('fi-slot').value.trim() || '—';
  const prepared= document.getElementById('fi-prepared').value;
  const expires = document.getElementById('fi-expires').value || '—';
  const threshold= parseFloat(document.getElementById('fi-threshold').value) || 0;
  const safety  = document.getElementById('fi-safety').value.trim();
  const project = document.getElementById('fi-project').value.trim();

  if (!name) { toast('Item name is required', 'error'); return; }
  if (!supplier) { toast('Please select or enter a supplier', 'error'); return; }
  if (!lot) { toast('Lot/batch number is required', 'error'); return; }
  if (isNaN(qty) || qty < 0) { toast('Enter a valid quantity', 'error'); return; }

  const item = { name, category:cat, supplier, lot, qty, unit, conc, storage, freezer, rack, box, slot,
    prepared, expires, threshold, safety, project, stock:'ok' };

  if (editItemId) {
    DB.updateItem(editItemId, item);
    toast(`Updated: ${name}`, 'success');
    editItemId = null;
  } else {
    DB.addItem(item);
    toast(`Added to inventory: ${name}`, 'success');
  }

  navigateTo('inventory', null);
}

function prefillEdit(id) {
  const item = DB.items().find(x=>x.id===id);
  if (!item) return;
  editItemId = id;
  document.getElementById('add-item-title').textContent = 'Edit Item';
  document.getElementById('add-item-btn-txt').textContent = 'Save Changes';

  const set = (elId, val) => { const el=document.getElementById(elId); if(el) el.value=val||''; };
  set('fi-name', item.name);
  set('fi-cat', item.category);
  set('fi-lot', item.lot);
  set('fi-qty', item.qty);
  set('fi-unit', item.unit);
  set('fi-conc', item.conc==='—'?'':item.conc);
  set('fi-storage', item.storage);
  set('fi-rack', item.rack==='—'?'':item.rack);
  set('fi-box', item.box==='—'?'':item.box);
  set('fi-slot', item.slot==='—'?'':item.slot);
  set('fi-prepared', item.prepared);
  set('fi-expires', item.expires==='—'?'':item.expires);
  set('fi-threshold', item.threshold||'');
  set('fi-safety', item.safety);
  set('fi-project', item.project);

  // Supplier
  const supSel = document.getElementById('fi-supplier-sel');
  const match = DB.suppliers().find(s=>s.name===item.supplier);
  if (match) supSel.value = match.name;
  else if (item.supplier==='In-house') supSel.value = 'In-house';
  else { supSel.value = '__custom__'; toggleCustomSupplier(); document.getElementById('fi-supplier-custom').value = item.supplier; }

  updateFreezerOptions();
  set('fi-freezer', item.freezer);
}

function clearAddForm() {
  editItemId = null;
  document.getElementById('add-item-title').textContent = 'Add New Item';
  document.getElementById('add-item-btn-txt').textContent = 'Add to Inventory';
  ['fi-name','fi-lot','fi-qty','fi-conc','fi-rack','fi-box','fi-slot','fi-expires','fi-threshold','fi-safety','fi-project'].forEach(id=>{
    const el=document.getElementById(id); if(el) el.value='';
  });
  document.getElementById('fi-prepared').value = new Date().toISOString().split('T')[0];
  document.getElementById('fi-supplier-sel').value = '';
  document.getElementById('fi-supplier-custom-wrap').style.display = 'none';
}
