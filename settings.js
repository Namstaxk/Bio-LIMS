// ============================================================
//  PAGE: SETTINGS
// ============================================================

function renderSettings(el) {
  const s = DB.settings();
  const suppliers = DB.suppliers();

  el.innerHTML = `
<div class="page-header">
  <div>
    <div class="page-title">Settings</div>
    <div class="page-subtitle">Lab configuration, alerts, user management, suppliers</div>
  </div>
</div>

<div class="grid-2">
  <!-- Lab profile -->
  <div class="card">
    <div class="form-section-title">Lab profile</div>
    <div class="settings-section">
      <div class="form-group">
        <label>Laboratory name</label>
        <input type="text" id="s-lab" value="${s.labName}">
      </div>
      <div class="form-group">
        <label>Institution</label>
        <input type="text" id="s-inst" value="${s.institution}">
      </div>
      <div class="form-group">
        <label>Principal Investigator</label>
        <input type="text" id="s-pi" value="${s.piName}">
      </div>
    </div>
    <button class="btn btn-primary btn-sm" onclick="saveLabProfile()">Save profile</button>
  </div>

  <!-- Alert configuration -->
  <div class="card">
    <div class="form-section-title">Alert configuration</div>
    <div class="settings-section">
      <div class="settings-row">
        <div>
          <div class="settings-label">Low stock alerts</div>
          <div class="settings-desc">Alert when items fall below threshold</div>
        </div>
        <label class="toggle"><input type="checkbox" id="s-low" ${s.lowStockAlerts?'checked':''}><span class="toggle-slider"></span></label>
      </div>
      <div class="settings-row">
        <div>
          <div class="settings-label">Expiry alerts</div>
          <div class="settings-desc">Alert when items approach expiry date</div>
        </div>
        <label class="toggle"><input type="checkbox" id="s-exp" ${s.expiryAlerts?'checked':''}><span class="toggle-slider"></span></label>
      </div>
      <div class="settings-row">
        <div>
          <div class="settings-label">Critical reagent warnings</div>
          <div class="settings-desc">Extra alerts for zero-stock critical items</div>
        </div>
        <label class="toggle"><input type="checkbox" id="s-crit" ${s.criticalAlerts?'checked':''}><span class="toggle-slider"></span></label>
      </div>
      <div class="settings-row">
        <div>
          <div class="settings-label">Email notifications</div>
          <div class="settings-desc">Send daily digest to PI email</div>
        </div>
        <label class="toggle"><input type="checkbox" id="s-email" ${s.emailNotifications?'checked':''}><span class="toggle-slider"></span></label>
      </div>
      <div class="form-group" style="margin-top:8px">
        <label>Expiry alert window (days before expiry)</label>
        <input type="number" id="s-expdays" value="${s.expiryAlertDays}" min="1" max="90">
      </div>
    </div>
    <button class="btn btn-primary btn-sm" onclick="saveAlertSettings()">Save settings</button>
  </div>
</div>

<!-- User roles -->
<div class="card" style="margin-top:16px">
  <div class="card-header">
    <span class="card-title">User roles & permissions</span>
    <button class="card-action" onclick="addUserDialog()">+ Add user</button>
  </div>
  <div class="table-wrap" style="margin-top:0">
    <table>
      <thead><tr><th>Name</th><th>Role</th><th>Permissions</th><th>Status</th></tr></thead>
      <tbody>
        ${[
          {name:'Dr. Priya Sharma', role:'PI / Admin', perms:'Full access — add, edit, delete, reports', status:'active'},
          {name:'Rahul Kumar', role:'Researcher (PhD)', perms:'Add items, log usage, view reports', status:'active'},
          {name:'Meera Tiwari', role:'Researcher (MSc)', perms:'Add items, log usage', status:'active'},
          {name:'Arjun Patil', role:'Technician', perms:'Log usage, view inventory', status:'active'},
          {name:'Sneha Lad', role:'Intern', perms:'View only — read access', status:'active'},
        ].map(u=>`
        <tr>
          <td>
            <div style="display:flex;align-items:center;gap:8px">
              <div class="avatar" style="width:26px;height:26px;font-size:9px">${u.name.split(' ').map(w=>w[0]).join('').slice(0,2)}</div>
              <span style="font-weight:500">${u.name}</span>
            </div>
          </td>
          <td><span style="font-size:12px;color:var(--text2)">${u.role}</span></td>
          <td><span style="font-size:12px;color:var(--text3)">${u.perms}</span></td>
          <td><span class="badge badge-ok">Active</span></td>
        </tr>`).join('')}
      </tbody>
    </table>
  </div>
</div>

<!-- Suppliers -->
<div class="card" style="margin-top:16px">
  <div class="card-header">
    <span class="card-title">Suppliers / Vendors</span>
    <button class="card-action" onclick="addSupplierDialog()">+ Add supplier</button>
  </div>
  <div class="table-wrap" style="margin-top:0">
    <table>
      <thead><tr><th>Supplier</th><th>Contact</th><th>Phone</th><th>Account #</th><th>Notes</th></tr></thead>
      <tbody>
        ${suppliers.map(s=>`
        <tr>
          <td><div style="font-weight:500">${s.name}</div></td>
          <td><a href="mailto:${s.contact}" style="color:var(--blue);font-size:12px">${s.contact}</a></td>
          <td><span class="mono-sm">${s.phone}</span></td>
          <td><span class="mono-sm">${s.account}</span></td>
          <td><span style="font-size:12px;color:var(--text3)">${s.notes||'—'}</span></td>
        </tr>`).join('')}
      </tbody>
    </table>
  </div>
</div>

<!-- Data management -->
<div class="card" style="margin-top:16px">
  <div class="form-section-title">Data management</div>
  <div style="display:flex;gap:10px;flex-wrap:wrap">
    <button class="btn" onclick="exportInventoryCSV()">Export inventory CSV</button>
    <button class="btn" onclick="exportTxCSV()">Export transactions CSV</button>
    <button class="btn" onclick="exportSamplesCSV()">Export samples CSV</button>
    <button class="btn btn-danger" onclick="confirmReset()">Reset demo data</button>
  </div>
  <div class="form-hint" style="margin-top:8px">Data is stored locally in your browser. Export regularly to back up.</div>
</div>`;
}

function saveLabProfile() {
  const settings = DB.settings();
  settings.labName = document.getElementById('s-lab').value.trim() || settings.labName;
  settings.institution = document.getElementById('s-inst').value.trim() || settings.institution;
  settings.piName = document.getElementById('s-pi').value.trim() || settings.piName;
  DB.saveSettings(settings);
  document.querySelector('.lab-name').textContent = settings.labName;
  document.querySelector('.lab-inst').textContent = settings.institution;
  toast('Lab profile saved', 'success');
}

function saveAlertSettings() {
  const settings = DB.settings();
  settings.lowStockAlerts   = document.getElementById('s-low').checked;
  settings.expiryAlerts     = document.getElementById('s-exp').checked;
  settings.criticalAlerts   = document.getElementById('s-crit').checked;
  settings.emailNotifications = document.getElementById('s-email').checked;
  settings.expiryAlertDays  = parseInt(document.getElementById('s-expdays').value) || 30;
  DB.saveSettings(settings);
  updateAlertBadge();
  toast('Alert settings saved', 'success');
}

function addUserDialog() {
  toast('User management requires backend authentication (JWT/OAuth)', 'info', 4000);
}

function addSupplierDialog() {
  const modal = document.getElementById('quick-add-modal');
  document.querySelector('#quick-add-modal .modal-title').textContent = 'Add Supplier';
  document.getElementById('quick-add-body').innerHTML = `
  <div class="form-group"><label>Supplier name *</label><input type="text" id="sup-name" placeholder="e.g. Eppendorf India"></div>
  <div class="form-group"><label>Contact email</label><input type="email" id="sup-email" placeholder="contact@supplier.com"></div>
  <div class="form-group"><label>Phone</label><input type="text" id="sup-phone" placeholder="+91-..."></div>
  <div class="form-group"><label>Website</label><input type="text" id="sup-web" placeholder="www.supplier.com"></div>
  <div class="form-group"><label>Account number</label><input type="text" id="sup-acc" placeholder="ACC-..."></div>
  <div class="form-group"><label>Notes</label><textarea id="sup-notes" rows="2" placeholder="Discount info, lead times..."></textarea></div>
  <div style="display:flex;gap:8px;padding-top:12px;border-top:1px solid var(--border)">
    <button class="btn btn-primary" onclick="submitSupplier()">Add Supplier</button>
    <button class="btn btn-ghost" onclick="closeAllModals()">Cancel</button>
  </div>`;
  openModal('quick-add-modal');
}

function submitSupplier() {
  const name = document.getElementById('sup-name').value.trim();
  if (!name) { toast('Supplier name required', 'error'); return; }
  toast(`Supplier "${name}" added`, 'success');
  closeAllModals();
  renderSettings(document.getElementById('page-inner'));
}

function confirmReset() {
  if (confirm('Reset all data to demo state? This will clear all your changes.')) {
    ['items','samples','transactions','suppliers','storage','settings'].forEach(k=>localStorage.removeItem('biolims_'+k));
    toast('Demo data restored', 'success');
    navigateTo('dashboard', null);
  }
}
