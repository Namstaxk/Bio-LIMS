// ============================================================
//  PAGE: TRANSACTIONS
// ============================================================

function renderTransactions(el) {
  const txs = DB.transactions();

  el.innerHTML = `
<div class="page-header">
  <div>
    <div class="page-title">Transaction Log</div>
    <div class="page-subtitle">Full audit trail of all stock movements</div>
  </div>
  <div class="page-actions">
    <button class="btn" onclick="exportTxCSV()">
      <svg viewBox="0 0 14 14" stroke="currentColor" fill="none"><path d="M2 10v2h10v-2M7 2v7M4 6l3 3 3-3" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>
      Export CSV
    </button>
    <button class="btn btn-primary" onclick="openModal('log-use-modal')">
      <svg viewBox="0 0 14 14" stroke="currentColor" fill="none"><path d="M7 1v12M1 7h12" stroke-width="2" stroke-linecap="round"/></svg>
      Log Transaction
    </button>
  </div>
</div>

<!-- Summary mini-stats -->
<div class="stats-grid" style="grid-template-columns:repeat(4,1fr);margin-bottom:20px">
  <div class="stat-card">
    <div class="stat-value" style="font-size:22px">${txs.length}</div>
    <div class="stat-label">Total transactions</div>
  </div>
  <div class="stat-card">
    <div class="stat-value" style="font-size:22px;color:var(--red)">${txs.filter(x=>x.type==='OUT').length}</div>
    <div class="stat-label">Stock OUT</div>
  </div>
  <div class="stat-card">
    <div class="stat-value" style="font-size:22px;color:var(--green)">${txs.filter(x=>x.type==='IN').length}</div>
    <div class="stat-label">Stock IN</div>
  </div>
  <div class="stat-card">
    <div class="stat-value" style="font-size:22px;color:var(--text3)">${txs.filter(x=>x.type==='DISCARD').length}</div>
    <div class="stat-label">Discards</div>
  </div>
</div>

<div class="filter-bar">
  <input type="text" id="tx-search" placeholder="Search item, experiment, user..." oninput="applyTxFilters()">
  <select id="tx-type-filter" onchange="applyTxFilters()">
    <option value="">All types</option>
    <option value="OUT">OUT — Used</option>
    <option value="IN">IN — Received</option>
    <option value="DISCARD">DISCARD</option>
  </select>
  <select id="tx-user-filter" onchange="applyTxFilters()">
    <option value="">All users</option>
    <option>Dr. Priya S. (PI)</option>
    <option>Rahul K.</option>
    <option>Meera T.</option>
    <option>Arjun P.</option>
    <option>Sneha L.</option>
  </select>
  <span id="tx-count" style="font-size:12px;color:var(--text3);margin-left:auto"></span>
</div>

<div class="table-wrap">
  <table>
    <thead>
      <tr>
        <th>TX ID</th>
        <th>Type</th>
        <th>Item</th>
        <th>Qty</th>
        <th>Remaining</th>
        <th>Experiment</th>
        <th>Researcher</th>
        <th>Date</th>
        <th>Notes</th>
      </tr>
    </thead>
    <tbody id="tx-tbody"></tbody>
  </table>
</div>`;

  applyTxFilters();
}

function applyTxFilters() {
  const q    = (document.getElementById('tx-search')?.value||'').toLowerCase();
  const type = document.getElementById('tx-type-filter')?.value||'';
  const user = document.getElementById('tx-user-filter')?.value||'';

  let data = DB.transactions().filter(t =>
    (!q || t.itemName.toLowerCase().includes(q) || (t.experiment||'').toLowerCase().includes(q) || t.user.toLowerCase().includes(q)) &&
    (!type || t.type===type) &&
    (!user || t.user===user)
  );

  const countEl = document.getElementById('tx-count');
  if (countEl) countEl.textContent = `${data.length} record${data.length!==1?'s':''}`;

  const tbody = document.getElementById('tx-tbody');
  if (!tbody) return;
  if (!data.length) {
    tbody.innerHTML = `<tr><td colspan="9"><div class="empty-state"><div class="empty-icon">📋</div><div class="empty-title">No transactions found</div></div></td></tr>`;
    return;
  }

  tbody.innerHTML = data.map(t=>`
  <tr>
    <td><span class="mono-sm">${t.id}</span></td>
    <td>${txBadge(t.type)}</td>
    <td>
      <div style="font-weight:500;font-size:13px">${t.itemName}</div>
    </td>
    <td>
      <span class="mono" style="color:${t.type==='IN'?'var(--green)':t.type==='OUT'?'var(--red)':'var(--text3)'}">
        ${t.type==='IN'?'+':'-'}${t.qty} ${t.unit}
      </span>
    </td>
    <td><span class="mono" style="font-size:12px;color:var(--text3)">${t.remaining??'—'} ${t.unit}</span></td>
    <td><span style="font-size:12px;color:var(--text2)">${t.experiment||'—'}</span></td>
    <td><span style="font-size:12px">${t.user}</span></td>
    <td><span style="font-size:12px;color:var(--text3)">${formatDate(t.date)}</span></td>
    <td><span style="font-size:11px;color:var(--text3);max-width:140px;display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap" title="${t.notes||''}">${t.notes||'—'}</span></td>
  </tr>`).join('');
}

function exportTxCSV() {
  const data = DB.transactions().map(t=>({
    ID:t.id, Type:t.type, Item:t.itemName, ItemID:t.itemId,
    Qty:t.qty, Unit:t.unit, Remaining:t.remaining??'',
    Experiment:t.experiment, User:t.user, Date:t.date, Notes:t.notes
  }));
  exportCSV(data, `biolims_transactions_${new Date().toISOString().split('T')[0]}.csv`);
}
