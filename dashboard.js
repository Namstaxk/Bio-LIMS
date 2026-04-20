// ============================================================
//  PAGE: DASHBOARD
// ============================================================

function renderDashboard(el) {
  const stats  = DB.getStats();
  const alerts = DB.getAlerts().slice(0, 4);
  const txs    = DB.transactions().slice(0, 6);
  const items  = DB.items();
  const settings = DB.settings();

  // Monthly usage mock data
  const months = ['Nov','Dec','Jan','Feb','Mar','Apr'];
  const usage  = [38, 52, 44, 61, 57, 70];
  const maxU   = Math.max(...usage);

  // Top consumed this week
  const topItems = items
    .filter(x => x.stock !== 'ok' || true)
    .sort((a,b) => (b.qty/Math.max(b.threshold,1)) - (a.qty/Math.max(a.threshold,1)))
    .slice(0,5);

  // Category distribution
  const cats = ['Reagent','Enzyme','Media','Sample','Consumable'];
  const catCounts = cats.map(c => items.filter(x=>x.category===c).length);
  const catColors = ['var(--blue)','var(--accent)','var(--amber)','var(--purple)','var(--text3)'];

  el.innerHTML = `
<div class="page-header">
  <div>
    <div class="page-title">Good morning, ${settings.piName.split(' ')[0]} 👋</div>
    <div class="page-subtitle">${settings.labName} · ${settings.institution} · ${new Date().toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</div>
  </div>
  <div class="page-actions">
    <button class="btn btn-primary" onclick="openModal('log-use-modal')">
      <svg viewBox="0 0 14 14" stroke="currentColor" fill="none"><path d="M7 1v12M1 7h12" stroke-width="2" stroke-linecap="round"/></svg>
      Log Usage
    </button>
    <button class="btn" onclick="navigateTo('add-item',null)">
      <svg viewBox="0 0 14 14" stroke="currentColor" fill="none"><path d="M1 1h12v12H1z" stroke-width="1.3"/><path d="M4 7h6M7 4v6" stroke-linecap="round" stroke-width="1.3"/></svg>
      Add Item
    </button>
  </div>
</div>

<div class="stats-grid">
  <div class="stat-card" onclick="navigateTo('inventory',null)">
    <div class="stat-icon">🧪</div>
    <div class="stat-value">${stats.total}</div>
    <div class="stat-label">Total Items</div>
    <div class="stat-delta">Across 5 categories</div>
  </div>
  <div class="stat-card ${stats.critical>0?'danger':stats.low>0?'warning':''}" onclick="navigateTo('inventory',null)">
    <div class="stat-icon">⚠️</div>
    <div class="stat-value">${stats.low + stats.critical}</div>
    <div class="stat-label">Low / Critical Stock</div>
    <div class="stat-delta ${stats.critical>0?'down':''}">${stats.critical} critical, ${stats.low} low</div>
  </div>
  <div class="stat-card ${stats.expiringSoon>0?'warning':''}" onclick="navigateTo('alerts',null)">
    <div class="stat-icon">📅</div>
    <div class="stat-value">${stats.expiringSoon}</div>
    <div class="stat-label">Expiring ≤30 Days</div>
    <div class="stat-delta">Requires attention</div>
  </div>
  <div class="stat-card accent" onclick="navigateTo('samples',null)">
    <div class="stat-icon">🔬</div>
    <div class="stat-value">${stats.samples}</div>
    <div class="stat-label">Tracked Samples</div>
    <div class="stat-delta">With lineage tracking</div>
  </div>
  <div class="stat-card" onclick="navigateTo('transactions',null)">
    <div class="stat-icon">📋</div>
    <div class="stat-value">${stats.txThisWeek}</div>
    <div class="stat-label">Transactions This Week</div>
    <div class="stat-delta up">+${stats.txThisWeek} logged</div>
  </div>
  <div class="stat-card ${stats.alerts>0?'danger':''}" onclick="navigateTo('alerts',null)">
    <div class="stat-icon">🔔</div>
    <div class="stat-value">${stats.alerts}</div>
    <div class="stat-label">Active Alerts</div>
    <div class="stat-delta down">${stats.alerts} need action</div>
  </div>
</div>

<div class="grid-2" style="margin-bottom:16px">
  <!-- Alerts Card -->
  <div class="card">
    <div class="card-header">
      <span class="card-title">Active Alerts</span>
      <button class="card-action" onclick="navigateTo('alerts',null)">View all →</button>
    </div>
    ${alerts.map(a=>`
    <div class="alert alert-${a.type}" style="margin-bottom:8px">
      <div class="alert-icon">${a.type==='critical'?'🔴':a.type==='warning'?'🟡':'🔵'}</div>
      <div class="alert-content">
        <div class="alert-title">${a.title}</div>
        <div class="alert-desc">${a.desc}</div>
      </div>
    </div>`).join('')}
    ${alerts.length===0?`<div class="empty-state" style="padding:20px"><div class="empty-icon">✅</div><div class="empty-title">All clear</div></div>`:''}
  </div>

  <!-- Usage Trends -->
  <div class="card">
    <div class="card-header">
      <span class="card-title">Monthly Consumption</span>
      <button class="card-action" onclick="navigateTo('reports',null)">Details →</button>
    </div>
    <div class="bar-chart" style="margin-bottom:12px">
      ${months.map((m,i)=>`
      <div class="bar-col">
        <div class="bar-fill" style="height:${Math.round(usage[i]/maxU*90)}px;${i===months.length-1?'opacity:1;background:var(--accent)':''}"></div>
        <div class="bar-lbl">${m}</div>
      </div>`).join('')}
    </div>
    <div class="card-header" style="margin-top:8px">
      <span class="card-title">Top Used Items</span>
    </div>
    ${topItems.map(it=>{
      const pct = Math.max(5, Math.min(100, Math.round(it.qty / Math.max(it.threshold*2,1) * 100)));
      const col = it.stock==='critical'?'red':it.stock==='low'?'amber':'accent';
      return `<div class="usage-row">
        <span class="usage-label">${it.name}</span>
        <div class="usage-bar-bg"><div class="usage-bar-fill" style="width:${pct}%;background:var(--${col})"></div></div>
        <span class="usage-val">${it.qty}${it.unit}</span>
      </div>`;
    }).join('')}
  </div>
</div>

<div class="grid-2">
  <!-- Recent Transactions -->
  <div class="card">
    <div class="card-header">
      <span class="card-title">Recent Transactions</span>
      <button class="card-action" onclick="navigateTo('transactions',null)">View all →</button>
    </div>
    ${txs.map(t=>`
    <div style="display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid var(--border);font-size:13px">
      ${txBadge(t.type)}
      <div style="flex:1;min-width:0">
        <div style="font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${t.itemName}</div>
        <div style="font-size:11px;color:var(--text3)">${t.experiment!=='—'?t.experiment+' · ':''}${t.user}</div>
      </div>
      <div style="text-align:right;flex-shrink:0">
        <div class="mono" style="font-size:12px;color:${t.type==='IN'?'var(--green)':t.type==='OUT'?'var(--red)':'var(--text3)'}">${t.type==='IN'?'+':'-'}${t.qty} ${t.unit}</div>
        <div style="font-size:11px;color:var(--text3)">${formatDate(t.date)}</div>
      </div>
    </div>`).join('')}
  </div>

  <!-- Category Distribution -->
  <div class="card">
    <div class="card-header">
      <span class="card-title">Inventory Breakdown</span>
    </div>
    <div style="display:flex;align-items:center;gap:24px;margin-top:4px">
      <svg width="110" height="110" viewBox="0 0 110 110">
        ${donutChart(catCounts, catColors, 55, 55, 42, 28)}
        <text x="55" y="51" text-anchor="middle" font-size="20" font-weight="600" fill="var(--text)" font-family="'IBM Plex Mono'">${items.length}</text>
        <text x="55" y="64" text-anchor="middle" font-size="10" fill="var(--text3)" font-family="'DM Sans'">items</text>
      </svg>
      <div class="donut-legend" style="flex:1">
        ${cats.map((c,i)=>`
        <div class="legend-item">
          <div class="legend-dot" style="background:${catColors[i]}"></div>
          <span style="flex:1;font-size:12px;color:var(--text2)">${c}</span>
          <span class="mono" style="font-size:11px;color:var(--text3)">${catCounts[i]}</span>
        </div>`).join('')}
      </div>
    </div>
    <div class="divider"></div>
    <div class="card-header">
      <span class="card-title">Storage Occupancy</span>
    </div>
    ${DB.storage().map(s=>{
      const pct = Math.round(s.used/s.capacity*100);
      const col = pct>90?'red':pct>75?'amber':'accent';
      return `<div style="margin-bottom:8px">
        <div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:4px">
          <span style="color:var(--text2)">${s.name}</span>
          <span class="mono" style="font-size:11px;color:var(--text3)">${pct}%</span>
        </div>
        <div class="progress-bar"><div class="progress-fill ${col}" style="width:${pct}%"></div></div>
      </div>`;
    }).join('')}
  </div>
</div>`;
}

function donutChart(values, colors, cx, cy, r, innerR) {
  const total = values.reduce((a,b)=>a+b,0);
  if (!total) return '';
  let angle = -Math.PI/2;
  let paths = '';
  values.forEach((v,i)=>{
    if (!v) return;
    const sweep = (v/total) * 2 * Math.PI;
    const x1 = cx + r*Math.cos(angle);
    const y1 = cy + r*Math.sin(angle);
    const x2 = cx + r*Math.cos(angle+sweep);
    const y2 = cy + r*Math.sin(angle+sweep);
    const ix1 = cx + innerR*Math.cos(angle+sweep);
    const iy1 = cy + innerR*Math.sin(angle+sweep);
    const ix2 = cx + innerR*Math.cos(angle);
    const iy2 = cy + innerR*Math.sin(angle);
    const large = sweep > Math.PI ? 1 : 0;
    paths += `<path d="M${x1.toFixed(2)},${y1.toFixed(2)} A${r},${r} 0 ${large},1 ${x2.toFixed(2)},${y2.toFixed(2)} L${ix1.toFixed(2)},${iy1.toFixed(2)} A${innerR},${innerR} 0 ${large},0 ${ix2.toFixed(2)},${iy2.toFixed(2)} Z" fill="${colors[i]}" opacity="0.85"/>`;
    angle += sweep;
  });
  return paths;
}
