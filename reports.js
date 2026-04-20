// ============================================================
//  PAGE: REPORTS & ANALYTICS
// ============================================================

function renderReports(el) {
  const items = DB.items();
  const txs   = DB.transactions();
  const samples = DB.samples();

  // Category breakdown
  const cats = ['Reagent','Enzyme','Media','Sample','Consumable'];
  const catColors = ['var(--blue)','var(--accent)','var(--amber)','var(--purple)','var(--text3)'];
  const catCounts = cats.map(c=>items.filter(x=>x.category===c).length);

  // Expiring items
  const expiring = items
    .filter(x=>DB.daysUntilExpiry(x.expires) < 60 && DB.daysUntilExpiry(x.expires) >= 0)
    .sort((a,b)=>DB.daysUntilExpiry(a.expires)-DB.daysUntilExpiry(b.expires));

  // Usage by user (from txs)
  const userMap = {};
  txs.filter(t=>t.type==='OUT').forEach(t=>{
    const u = t.user.split('(')[0].trim();
    userMap[u] = (userMap[u]||0) + 1;
  });
  const topUsers = Object.entries(userMap).sort((a,b)=>b[1]-a[1]).slice(0,5);
  const maxUserTx = Math.max(1,...Object.values(userMap));

  // Most used items
  const itemUseMap = {};
  txs.filter(t=>t.type==='OUT').forEach(t=>{
    itemUseMap[t.itemName] = (itemUseMap[t.itemName]||0) + 1;
  });
  const topUsedItems = Object.entries(itemUseMap).sort((a,b)=>b[1]-a[1]).slice(0,6);
  const maxUsed = Math.max(1,...Object.values(itemUseMap));

  el.innerHTML = `
<div class="page-header">
  <div>
    <div class="page-title">Reports & Analytics</div>
    <div class="page-subtitle">Inventory insights, consumption analytics, expiry reports</div>
  </div>
  <div class="page-actions">
    <button class="btn" onclick="exportFullReport()">
      <svg viewBox="0 0 14 14" stroke="currentColor" fill="none"><path d="M2 10v2h10v-2M7 2v7M4 6l3 3 3-3" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>
      Export Full Report
    </button>
  </div>
</div>

<!-- Top stats -->
<div class="stats-grid" style="margin-bottom:20px">
  <div class="stat-card">
    <div class="stat-value">${items.length}</div>
    <div class="stat-label">Total inventory items</div>
  </div>
  <div class="stat-card">
    <div class="stat-value">${txs.filter(x=>x.type==='OUT').length}</div>
    <div class="stat-label">Total stock-out events</div>
  </div>
  <div class="stat-card">
    <div class="stat-value">${txs.filter(x=>x.type==='IN').length}</div>
    <div class="stat-label">Restocking events</div>
  </div>
  <div class="stat-card">
    <div class="stat-value">${samples.length}</div>
    <div class="stat-label">Biological samples tracked</div>
  </div>
</div>

<div class="grid-2" style="margin-bottom:16px">
  <!-- Category donut -->
  <div class="card">
    <div class="card-header"><span class="card-title">Inventory by category</span></div>
    <div style="display:flex;align-items:center;gap:24px">
      <svg width="120" height="120" viewBox="0 0 120 120">
        ${donutChart(catCounts, catColors, 60, 60, 46, 30)}
        <text x="60" y="56" text-anchor="middle" font-size="22" font-weight="600" fill="var(--text)" font-family="'IBM Plex Mono'">${items.length}</text>
        <text x="60" y="70" text-anchor="middle" font-size="10" fill="var(--text3)" font-family="'DM Sans'">total</text>
      </svg>
      <div style="flex:1">
        ${cats.map((c,i)=>`
        <div style="display:flex;align-items:center;gap:8px;margin-bottom:7px;font-size:12px">
          <div style="width:8px;height:8px;border-radius:2px;background:${catColors[i]};flex-shrink:0"></div>
          <span style="flex:1;color:var(--text2)">${c}</span>
          <span class="mono" style="font-size:11px;color:var(--text3)">${catCounts[i]}</span>
          <span style="font-size:11px;color:var(--text3)">${items.length>0?Math.round(catCounts[i]/items.length*100):0}%</span>
        </div>`).join('')}
      </div>
    </div>
  </div>

  <!-- Expiry timeline -->
  <div class="card">
    <div class="card-header">
      <span class="card-title">Upcoming expiries</span>
      <span style="font-size:11px;color:var(--text3)">Next 60 days</span>
    </div>
    ${expiring.length===0 ? '<div class="empty-state" style="padding:20px"><div class="empty-icon">✅</div><div class="empty-title">No items expiring soon</div></div>' : ''}
    ${expiring.map(it=>{
      const days = DB.daysUntilExpiry(it.expires);
      const cls = days<=7?'danger':days<=14?'warning':'ok';
      return `<div class="expiry-item" onclick="openItemDetail('${it.id}')">
        <span class="expiry-days ${cls}">${days}d</span>
        <span class="expiry-name">${it.name}</span>
        <span style="font-size:11px">${categoryBadge(it.category)}</span>
        <span class="expiry-date">${formatDate(it.expires)}</span>
      </div>`;
    }).join('')}
  </div>
</div>

<div class="grid-2" style="margin-bottom:16px">
  <!-- Top used items -->
  <div class="card">
    <div class="card-header"><span class="card-title">Most used items (all time)</span></div>
    ${topUsedItems.map(([name,count])=>`
    <div class="usage-row">
      <span class="usage-label">${name}</span>
      <div class="usage-bar-bg"><div class="usage-bar-fill" style="width:${Math.round(count/maxUsed*100)}%"></div></div>
      <span class="usage-val">${count}x</span>
    </div>`).join('')}
    ${!topUsedItems.length?'<div class="text-muted" style="font-size:12px">No usage data yet</div>':''}
  </div>

  <!-- Usage by researcher -->
  <div class="card">
    <div class="card-header"><span class="card-title">Activity by researcher</span></div>
    ${topUsers.map(([user,count])=>`
    <div class="usage-row">
      <span class="usage-label">${user}</span>
      <div class="usage-bar-bg"><div class="usage-bar-fill" style="width:${Math.round(count/maxUserTx*100)}%;background:var(--purple)"></div></div>
      <span class="usage-val">${count}tx</span>
    </div>`).join('')}
    ${!topUsers.length?'<div class="text-muted" style="font-size:12px">No transaction data yet</div>':''}
  </div>
</div>

<!-- Full transaction table -->
<div class="card">
  <div class="card-header">
    <span class="card-title">All transactions</span>
    <button class="card-action" onclick="exportTxCSV()">Export CSV →</button>
  </div>
  <div class="table-wrap" style="margin-top:0">
    <table>
      <thead>
        <tr>
          <th>Type</th><th>Item</th><th>Qty</th><th>Experiment</th><th>Researcher</th><th>Date</th>
        </tr>
      </thead>
      <tbody>
        ${txs.map(t=>`
        <tr>
          <td>${txBadge(t.type)}</td>
          <td style="font-weight:500">${t.itemName}</td>
          <td class="mono" style="font-size:12px;color:${t.type==='IN'?'var(--green)':'var(--red)'}">${t.type==='IN'?'+':'-'}${t.qty} ${t.unit}</td>
          <td style="font-size:12px;color:var(--text2)">${t.experiment||'—'}</td>
          <td style="font-size:12px">${t.user}</td>
          <td style="font-size:12px;color:var(--text3)">${formatDate(t.date)}</td>
        </tr>`).join('')}
      </tbody>
    </table>
  </div>
</div>`;
}

function exportFullReport() {
  // Export inventory + transactions together
  exportInventoryCSV();
  setTimeout(()=>exportTxCSV(), 500);
  toast('Exporting inventory & transactions...', 'success');
}
