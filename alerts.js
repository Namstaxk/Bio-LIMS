// ============================================================
//  PAGE: ALERTS
// ============================================================

function renderAlerts(el) {
  const alerts = DB.getAlerts();
  const critical = alerts.filter(a=>a.type==='critical');
  const warnings = alerts.filter(a=>a.type==='warning');
  const infos    = alerts.filter(a=>a.type==='info');

  el.innerHTML = `
<div class="page-header">
  <div>
    <div class="page-title">Alert Center</div>
    <div class="page-subtitle">${alerts.length} active alert${alerts.length!==1?'s':''} — ${critical.length} critical, ${warnings.length} warnings</div>
  </div>
  <div class="page-actions">
    <button class="btn" onclick="renderAlerts(document.getElementById('page-inner'))">Refresh</button>
  </div>
</div>

${alerts.length === 0 ? `
<div class="card">
  <div class="empty-state" style="padding:48px">
    <div class="empty-icon">✅</div>
    <div class="empty-title">All clear! No active alerts.</div>
    <div class="empty-desc">Your inventory is healthy. Low stock and expiry alerts will appear here.</div>
  </div>
</div>
` : `
${critical.length ? `
<div style="margin-bottom:8px">
  <div style="font-size:12px;font-weight:600;color:var(--red);text-transform:uppercase;letter-spacing:0.06em;margin-bottom:10px">
    🔴 Critical (${critical.length})
  </div>
  ${critical.map(a=>renderAlertCard(a)).join('')}
</div>` : ''}

${warnings.length ? `
<div style="margin-bottom:8px">
  <div style="font-size:12px;font-weight:600;color:var(--amber);text-transform:uppercase;letter-spacing:0.06em;margin-bottom:10px;margin-top:16px">
    🟡 Warnings (${warnings.length})
  </div>
  ${warnings.map(a=>renderAlertCard(a)).join('')}
</div>` : ''}

${infos.length ? `
<div>
  <div style="font-size:12px;font-weight:600;color:var(--blue);text-transform:uppercase;letter-spacing:0.06em;margin-bottom:10px;margin-top:16px">
    🔵 Info (${infos.length})
  </div>
  ${infos.map(a=>renderAlertCard(a)).join('')}
</div>` : ''}
`}`;
}

function renderAlertCard(a) {
  const isStock  = a.kind === 'stock';
  const isExpiry = a.kind === 'expiry';
  const isSample = a.kind === 'sample';

  return `
  <div class="alert alert-${a.type}" style="margin-bottom:10px">
    <div class="alert-icon">${a.type==='critical'?'🔴':a.type==='warning'?'🟡':'🔵'}</div>
    <div class="alert-content">
      <div class="alert-title">${a.title}</div>
      <div class="alert-desc">${a.desc}</div>
      <div class="alert-actions">
        ${isStock&&a.item ? `
          <button class="btn btn-sm" onclick="openItemDetail('${a.item.id}')">View item</button>
          <button class="btn btn-sm" onclick="quickUse('${a.item.id}')">Log usage</button>
          <button class="btn btn-sm" onclick="reorderItem('${a.item.id}')">Reorder →</button>
        ` : ''}
        ${isExpiry&&a.item ? `
          <button class="btn btn-sm" onclick="openItemDetail('${a.item.id}')">View item</button>
          <button class="btn btn-sm btn-danger" onclick="discardExpired('${a.item.id}')">Mark discarded</button>
        ` : ''}
        ${isSample&&a.sample ? `
          <button class="btn btn-sm" onclick="navigateTo('samples',null);setTimeout(()=>selectSample('${a.sample.id}'),200)">View sample</button>
          <button class="btn btn-sm" onclick="navigateTo('samples',null);setTimeout(()=>aliquotSample('${a.sample.id}'),200)">Create aliquot</button>
        ` : ''}
      </div>
    </div>
  </div>`;
}

function reorderItem(id) {
  const item = DB.items().find(x=>x.id===id);
  if (!item) return;
  const supplier = DB.suppliers().find(s=>s.name===item.supplier);
  toast(`Reorder initiated: ${item.name} from ${item.supplier}${supplier?' ('+supplier.contact+')':''}`, 'info', 5000);
}

function discardExpired(id) {
  const item = DB.items().find(x=>x.id===id);
  if (!item) return;
  if (!confirm(`Mark "${item.name}" as discarded and set qty to 0?`)) return;
  DB.logTransaction({ type:'DISCARD', itemId:id, itemName:item.name, qty:item.qty, unit:item.unit,
    experiment:'—', user:'Dr. Priya S. (PI)', date:new Date().toISOString().split('T')[0],
    notes:'Expired / discarded from alert' });
  toast(`${item.name} marked as discarded`, 'warning');
  renderAlerts(document.getElementById('page-inner'));
  updateAlertBadge();
}
