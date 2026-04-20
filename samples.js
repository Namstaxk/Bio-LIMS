// ============================================================
//  PAGE: SAMPLE TRACKING
// ============================================================

let selectedSampleId = null;

function renderSamples(el) {
  const samples = DB.samples();

  el.innerHTML = `
<div class="page-header">
  <div>
    <div class="page-title">Sample Tracking</div>
    <div class="page-subtitle">DNA, RNA, protein, cell lines — with lineage & freeze-thaw tracking</div>
  </div>
  <div class="page-actions">
    <button class="btn" onclick="exportSamplesCSV()">
      <svg viewBox="0 0 14 14" stroke="currentColor" fill="none"><path d="M2 10v2h10v-2M7 2v7M4 6l3 3 3-3" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>
      Export
    </button>
    <button class="btn btn-primary" onclick="openNewSampleModal()">
      <svg viewBox="0 0 14 14" stroke="currentColor" fill="none"><path d="M7 1v12M1 7h12" stroke-width="2" stroke-linecap="round"/></svg>
      Register Sample
    </button>
  </div>
</div>

<div class="grid-2">
  <div class="card" style="overflow-y:auto;max-height:70vh">
    <div class="card-header">
      <span class="card-title">Sample Lineage Tree</span>
      <span style="font-size:11px;color:var(--text3)">${samples.length} samples</span>
    </div>
    <div class="sample-tree-wrap" id="sample-tree-container">
      ${renderSampleTreeNodes(samples, null, 0)}
    </div>
  </div>

  <div>
    <div class="card" id="sample-detail-card">
      <div class="card-header">
        <span class="card-title">Sample Details</span>
      </div>
      <div id="sample-detail-content">
        <div class="empty-state" style="padding:32px 0">
          <div class="empty-icon">🔬</div>
          <div class="empty-title">Select a sample</div>
          <div class="empty-desc">Click a sample in the tree to view details</div>
        </div>
      </div>
    </div>

    <div class="card" style="margin-top:16px">
      <div class="card-header">
        <span class="card-title">Sample Statistics</span>
      </div>
      ${renderSampleStats(samples)}
    </div>
  </div>
</div>`;
}

function renderSampleTreeNodes(all, parentId, depth) {
  const nodes = all.filter(s => s.parentId === parentId);
  if (!nodes.length) return '';
  return nodes.map(s => {
    const children = renderSampleTreeNodes(all, s.id, depth+1);
    const hasFTWarn = s.ft >= 3;
    return `
    <div class="sample-tree-node" style="${depth>0?'margin-left:20px;padding-left:12px;border-left:1px dashed var(--border2)':''}">
      <div class="sample-tree-item" id="stree-${s.id}" onclick="selectSample('${s.id}')">
        <div style="flex-shrink:0">
          <span class="badge badge-${s.type.toLowerCase()}" style="font-size:10px">${s.type}</span>
        </div>
        <div style="flex:1;min-width:0">
          <div class="sample-id-tag">${s.id}</div>
          <div style="font-weight:500;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${s.name}</div>
          <div style="display:flex;align-items:center;gap:8px;margin-top:3px">
            <span style="font-size:11px;color:var(--text3)">${s.conc} · ${s.vol}</span>
            ${ftDots(s.ft)}
            ${hasFTWarn?'<span style="font-size:10px;color:var(--amber)">⚠ High F/T</span>':''}
          </div>
        </div>
        <div style="flex-shrink:0">
          <span style="font-size:11px;color:var(--text3)">${storageBadge(s.storage)}</span>
        </div>
      </div>
      ${children ? `<div style="margin-top:0">${children}</div>` : ''}
    </div>`;
  }).join('');
}

function selectSample(id) {
  // Deselect all
  document.querySelectorAll('.sample-tree-item').forEach(el => el.classList.remove('selected'));
  document.getElementById(`stree-${id}`)?.classList.add('selected');
  selectedSampleId = id;

  const s = DB.samples().find(x=>x.id===id);
  if (!s) return;

  const parent = s.parentId ? DB.samples().find(x=>x.id===s.parentId) : null;
  const children = DB.samples().filter(x=>x.parentId===s.id);

  document.getElementById('sample-detail-content').innerHTML = `
  <table style="width:100%;font-size:13px;border:none;background:none;margin-bottom:14px">
    ${detailRow('Sample ID', `<span class="mono" style="color:var(--accent)">${s.id}</span>`)}
    ${detailRow('Name', `<strong>${s.name}</strong>`)}
    ${detailRow('Type', `<span class="badge badge-${s.type.toLowerCase()}">${s.type}</span>`)}
    ${detailRow('Organism', s.organism||'—')}
    ${detailRow('Concentration', `<span class="mono">${s.conc}</span>`)}
    ${detailRow('Volume', `<span class="mono">${s.vol}</span>`)}
    ${detailRow('Purity / QC', s.purity||'—')}
    ${detailRow('Storage', storageBadge(s.storage))}
    ${detailRow('Location', `<span style="font-size:12px">${s.loc}</span>`)}
    ${detailRow('Freeze-thaw', `<div style="display:flex;align-items:center;gap:8px">${ftDots(s.ft)}<span style="font-size:12px;color:${s.ft>=3?'var(--amber)':s.ft>=4?'var(--red)':'var(--text2)'}">${s.ft} cycle${s.ft!==1?'s':''}</span></div>`)}
    ${detailRow('Date created', formatDate(s.date))}
    ${detailRow('Experiment', `<span class="mono" style="color:var(--blue)">${s.experiment}</span>`)}
    ${parent ? detailRow('Derived from', `<span class="mono" style="color:var(--purple);cursor:pointer" onclick="selectSample('${parent.id}')">${parent.id}</span>`) : ''}
    ${children.length ? detailRow('Sub-samples', children.map(c=>`<span class="mono" style="color:var(--purple);cursor:pointer;margin-right:6px" onclick="selectSample('${c.id}')">${c.id}</span>`).join('')) : ''}
  </table>
  ${s.notes?`<div style="background:var(--bg3);border-radius:var(--radius);padding:10px 12px;font-size:12px;color:var(--text2);margin-bottom:14px"><strong style="color:var(--text3)">Notes: </strong>${s.notes}</div>`:''}
  <div style="display:flex;gap:8px;flex-wrap:wrap">
    <button class="btn btn-primary btn-sm" onclick="logSampleUse('${s.id}')">Log usage / F-T</button>
    <button class="btn btn-sm" onclick="aliquotSample('${s.id}')">Create aliquot</button>
    <button class="btn btn-sm btn-danger" onclick="deleteSample('${s.id}')">Delete</button>
  </div>`;
}

function renderSampleStats(samples) {
  const byType = {};
  samples.forEach(s => { byType[s.type] = (byType[s.type]||0)+1; });
  const highFT = samples.filter(s=>s.ft>=3).length;
  return `
  <div class="stats-grid" style="grid-template-columns:repeat(3,1fr);margin-bottom:12px">
    <div class="stat-card" style="padding:10px 12px">
      <div style="font-size:18px;font-weight:600;font-family:var(--mono)">${samples.length}</div>
      <div style="font-size:11px;color:var(--text3)">Total samples</div>
    </div>
    <div class="stat-card ${highFT>0?'warning':''}" style="padding:10px 12px">
      <div style="font-size:18px;font-weight:600;font-family:var(--mono)">${highFT}</div>
      <div style="font-size:11px;color:var(--text3)">High F/T (≥3)</div>
    </div>
    <div class="stat-card" style="padding:10px 12px">
      <div style="font-size:18px;font-weight:600;font-family:var(--mono)">${samples.filter(s=>s.parentId).length}</div>
      <div style="font-size:11px;color:var(--text3)">Derived samples</div>
    </div>
  </div>
  ${Object.entries(byType).map(([type,count])=>`
  <div class="usage-row">
    <span class="usage-label"><span class="badge badge-${type.toLowerCase()}" style="font-size:10px">${type}</span></span>
    <div class="usage-bar-bg"><div class="usage-bar-fill" style="width:${Math.round(count/samples.length*100)}%"></div></div>
    <span class="usage-val">${count}</span>
  </div>`).join('')}`;
}

function logSampleUse(id) {
  const s = DB.samples().find(x=>x.id===id);
  if (!s) return;
  const samples = DB.samples();
  const idx = samples.findIndex(x=>x.id===id);
  if (idx>=0) {
    samples[idx].ft += 1;
    DB.saveSamples(samples);
    toast(`Freeze-thaw logged for ${id}. Now ${samples[idx].ft} cycles.`, s.ft+1>=3?'warning':'success');
    selectSample(id);
    renderSamples(document.getElementById('page-inner'));
    setTimeout(()=>selectSample(id),50);
  }
}

function aliquotSample(id) {
  const s = DB.samples().find(x=>x.id===id);
  if (!s) return;
  const newSample = {
    name: s.name + ' (aliquot)',
    type: s.type,
    conc: s.conc,
    vol: '20 µL',
    ft: 0,
    storage: s.storage,
    loc: s.loc,
    experiment: s.experiment,
    organism: s.organism,
    purity: s.purity,
    date: new Date().toISOString().split('T')[0],
    parentId: s.id,
    notes: `Aliquoted from ${s.id} to reduce freeze-thaw cycles.`,
  };
  DB.addSample(newSample);
  toast(`Aliquot created from ${s.id}`, 'success');
  renderSamples(document.getElementById('page-inner'));
  setTimeout(()=>selectSample(id),50);
}

function deleteSample(id) {
  const children = DB.samples().filter(x=>x.parentId===id);
  if (children.length) { toast(`Cannot delete: ${children.length} derived sample(s) exist`, 'error'); return; }
  if (!confirm(`Delete sample ${id}?`)) return;
  const samples = DB.samples().filter(x=>x.id!==id);
  DB.saveSamples(samples);
  toast(`Sample ${id} deleted`, 'warning');
  renderSamples(document.getElementById('page-inner'));
}

function openNewSampleModal() {
  const modal = document.getElementById('quick-add-modal');
  document.querySelector('#quick-add-modal .modal-title').textContent = 'Register New Sample';
  document.getElementById('quick-add-body').innerHTML = `
  <div class="form-row">
    <div class="form-group">
      <label>Sample type *</label>
      <select id="ns-type">
        <option>DNA</option><option>RNA</option><option>Protein</option>
        <option>Cell</option><option>Plasmid</option>
      </select>
    </div>
    <div class="form-group">
      <label>Sample name *</label>
      <input type="text" id="ns-name" placeholder="e.g. Genomic DNA — E. coli K12">
    </div>
  </div>
  <div class="form-row">
    <div class="form-group">
      <label>Concentration</label>
      <input type="text" id="ns-conc" placeholder="e.g. 180 ng/µL">
    </div>
    <div class="form-group">
      <label>Volume</label>
      <input type="text" id="ns-vol" placeholder="e.g. 100 µL">
    </div>
  </div>
  <div class="form-row">
    <div class="form-group">
      <label>Source organism</label>
      <input type="text" id="ns-org" placeholder="e.g. E. coli K12, Homo sapiens">
    </div>
    <div class="form-group">
      <label>Purity / QC metric</label>
      <input type="text" id="ns-purity" placeholder="e.g. A260/280: 1.87, RIN: 8.2">
    </div>
  </div>
  <div class="form-row">
    <div class="form-group">
      <label>Storage condition</label>
      <select id="ns-storage">
        <option>-80°C</option><option>-20°C</option><option>LN2</option><option>4°C</option>
      </select>
    </div>
    <div class="form-group">
      <label>Storage location</label>
      <input type="text" id="ns-loc" placeholder="e.g. -80°C Fzr A / R2 / Box3 / B1">
    </div>
  </div>
  <div class="form-row">
    <div class="form-group">
      <label>Linked experiment</label>
      <input type="text" id="ns-exp" placeholder="e.g. CRISPR-001">
    </div>
    <div class="form-group">
      <label>Parent sample ID (if derived)</label>
      <input type="text" id="ns-parent" placeholder="e.g. DNA-2024-031">
      <div class="form-hint">Leave blank if this is an original sample</div>
    </div>
  </div>
  <div class="form-group">
    <label>Notes</label>
    <textarea id="ns-notes" placeholder="Extraction method, gel result, handling instructions..." rows="2"></textarea>
  </div>
  <div style="display:flex;gap:8px;padding-top:12px;border-top:1px solid var(--border)">
    <button class="btn btn-primary" onclick="submitNewSample()">Register Sample</button>
    <button class="btn btn-ghost" onclick="closeAllModals()">Cancel</button>
  </div>`;
  openModal('quick-add-modal');
}

function submitNewSample() {
  const type    = document.getElementById('ns-type').value;
  const name    = document.getElementById('ns-name').value.trim();
  const conc    = document.getElementById('ns-conc').value.trim() || '—';
  const vol     = document.getElementById('ns-vol').value.trim() || '—';
  const org     = document.getElementById('ns-org').value.trim();
  const purity  = document.getElementById('ns-purity').value.trim();
  const storage = document.getElementById('ns-storage').value;
  const loc     = document.getElementById('ns-loc').value.trim();
  const exp     = document.getElementById('ns-exp').value.trim() || '—';
  const parent  = document.getElementById('ns-parent').value.trim() || null;
  const notes   = document.getElementById('ns-notes').value.trim();

  if (!name) { toast('Sample name is required', 'error'); return; }
  if (parent && !DB.samples().find(x=>x.id===parent)) {
    toast(`Parent sample ID "${parent}" not found`, 'error'); return;
  }

  const s = DB.addSample({ name, type, conc, vol, ft:0, storage, loc, experiment:exp,
    organism:org, purity, date:new Date().toISOString().split('T')[0], parentId:parent, notes });
  closeAllModals();
  toast(`Registered: ${s.id} — ${s.name}`, 'success');
  renderSamples(document.getElementById('page-inner'));
  setTimeout(()=>selectSample(s.id),100);
}

function exportSamplesCSV() {
  const data = DB.samples().map(s=>({
    ID:s.id, Name:s.name, Type:s.type, Concentration:s.conc,
    Volume:s.vol, FreezeThawCycles:s.ft, Storage:s.storage,
    Location:s.loc, Experiment:s.experiment, Organism:s.organism,
    Purity:s.purity, DateCreated:s.date, ParentID:s.parentId||'', Notes:s.notes
  }));
  exportCSV(data, `biolims_samples_${new Date().toISOString().split('T')[0]}.csv`);
}
