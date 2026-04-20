// ============================================================
//  BIO-LIMS — IN-BROWSER DATABASE (localStorage-backed)
// ============================================================

const DB = (() => {
  // ---- SEED DATA ----
  const SEED_ITEMS = [
    { id:'ITM-001', name:'Taq Polymerase', category:'Enzyme', qty:2, unit:'µL', conc:'5 U/µL', storage:'-20°C', freezer:'-20°C Freezer B', rack:'R2', box:'Box 4', slot:'A1', expires:'2025-04-30', prepared:'2024-01-12', lot:'EN0101L', supplier:'NEB', stock:'critical', threshold:10, safety:'Keep frozen. Thaw on ice.', project:'General PCR' },
    { id:'ITM-002', name:'LB Broth', category:'Media', qty:50, unit:'mL', conc:'—', storage:'RT', freezer:'RT Shelf', rack:'S3', box:'—', slot:'—', expires:'2025-09-12', prepared:'2024-09-12', lot:'HM220B', supplier:'HiMedia', stock:'low', threshold:100, safety:'Autoclave before use.', project:'' },
    { id:'ITM-003', name:'EcoRI', category:'Enzyme', qty:500, unit:'U', conc:'20 U/µL', storage:'-20°C', freezer:'-20°C Freezer B', rack:'R2', box:'Box 4', slot:'B1', expires:'2025-05-08', prepared:'2024-05-08', lot:'R3101S', supplier:'NEB', stock:'ok', threshold:100, safety:'', project:'' },
    { id:'ITM-004', name:'BamHI', category:'Enzyme', qty:200, unit:'U', conc:'20 U/µL', storage:'-20°C', freezer:'-20°C Freezer B', rack:'R2', box:'Box 4', slot:'B2', expires:'2025-05-11', prepared:'2024-05-11', lot:'R3136S', supplier:'NEB', stock:'ok', threshold:100, safety:'', project:'' },
    { id:'ITM-005', name:'EDTA Buffer (0.5 M)', category:'Reagent', qty:250, unit:'mL', conc:'0.5 M pH 8.0', storage:'RT', freezer:'RT Shelf', rack:'S1', box:'—', slot:'—', expires:'2026-01-20', prepared:'2024-01-20', lot:'BF448C', supplier:'Sigma-Aldrich', stock:'ok', threshold:50, safety:'Irritant.', project:'' },
    { id:'ITM-006', name:'BSA Standard', category:'Reagent', qty:10, unit:'mg', conc:'2 mg/mL', storage:'4°C', freezer:'4°C Fridge 1', rack:'R1', box:'Box 2', slot:'C1', expires:'2025-06-02', prepared:'2024-12-02', lot:'BSA220X', supplier:'Thermo Fisher', stock:'low', threshold:5, safety:'', project:'' },
    { id:'ITM-007', name:'Ethanol 70%', category:'Reagent', qty:500, unit:'mL', conc:'70%', storage:'RT', freezer:'RT Shelf', rack:'S2', box:'—', slot:'—', expires:'2026-03-10', prepared:'2025-01-10', lot:'ETH99B', supplier:'Sigma-Aldrich', stock:'ok', threshold:100, safety:'Flammable. No open flames.', project:'' },
    { id:'ITM-008', name:'PCR Tubes 200µL', category:'Consumable', qty:50, unit:'units', conc:'—', storage:'RT', freezer:'RT Shelf', rack:'S4', box:'—', slot:'—', expires:'—', prepared:'2024-10-01', lot:'AXY-T200', supplier:'Axygen', stock:'low', threshold:100, safety:'', project:'' },
    { id:'ITM-009', name:'Plasmid pUC19', category:'Sample', qty:100, unit:'µL', conc:'250 ng/µL', storage:'-20°C', freezer:'-20°C Freezer B', rack:'R1', box:'Box 1', slot:'A1', expires:'—', prepared:'2024-06-15', lot:'INT-PLM01', supplier:'In-house', stock:'ok', threshold:20, safety:'BSL-1', project:'Cloning' },
    { id:'ITM-010', name:'DMEM + 10% FBS', category:'Media', qty:200, unit:'mL', conc:'—', storage:'4°C', freezer:'4°C Fridge 1', rack:'R2', box:'Box 1', slot:'—', expires:'2025-06-20', prepared:'2025-01-20', lot:'DM440F', supplier:'HiMedia', stock:'ok', threshold:50, safety:'Keep sterile.', project:'Cell culture' },
    { id:'ITM-011', name:'Proteinase K', category:'Enzyme', qty:150, unit:'µL', conc:'20 mg/mL', storage:'-20°C', freezer:'-20°C Freezer B', rack:'R1', box:'Box 3', slot:'D2', expires:'2025-08-15', prepared:'2024-08-15', lot:'PK2230', supplier:'Thermo Fisher', stock:'ok', threshold:30, safety:'Protease — wear gloves.', project:'' },
    { id:'ITM-012', name:'Agarose (Molecular grade)', category:'Reagent', qty:25, unit:'g', conc:'—', storage:'RT', freezer:'RT Shelf', rack:'S1', box:'—', slot:'—', expires:'2027-01-01', prepared:'2024-03-01', lot:'AG102M', supplier:'Sigma-Aldrich', stock:'ok', threshold:5, safety:'', project:'' },
    { id:'ITM-013', name:'GelRed Nucleic Acid Stain', category:'Reagent', qty:0.5, unit:'mL', conc:'10000X', storage:'RT', freezer:'RT Shelf', rack:'S5', box:'—', slot:'—', expires:'2026-06-01', prepared:'2024-06-01', lot:'GR330A', supplier:'Biotium', stock:'low', threshold:1, safety:'Potential mutagen. Handle with care.', project:'' },
    { id:'ITM-014', name:'DNase I', category:'Enzyme', qty:500, unit:'U', conc:'1 U/µL', storage:'-20°C', freezer:'-20°C Freezer B', rack:'R3', box:'Box 1', slot:'A3', expires:'2025-11-30', prepared:'2024-11-30', lot:'DN110S', supplier:'NEB', stock:'ok', threshold:100, safety:'', project:'' },
    { id:'ITM-015', name:'Lysogeny Broth Agar', category:'Media', qty:100, unit:'g', conc:'—', storage:'RT', freezer:'RT Shelf', rack:'S3', box:'—', slot:'—', expires:'2026-12-01', prepared:'2024-12-01', lot:'LBA22B', supplier:'HiMedia', stock:'ok', threshold:20, safety:'Autoclave before pour.', project:'' },
    { id:'ITM-016', name:'Glycerol 50%', category:'Reagent', qty:80, unit:'mL', conc:'50%', storage:'-20°C', freezer:'-20°C Freezer B', rack:'R4', box:'Box 2', slot:'E1', expires:'2027-06-01', prepared:'2025-01-01', lot:'GL50X', supplier:'Sigma-Aldrich', stock:'ok', threshold:20, safety:'', project:'' },
    { id:'ITM-017', name:'10X PBS Buffer', category:'Reagent', qty:500, unit:'mL', conc:'10X', storage:'RT', freezer:'RT Shelf', rack:'S2', box:'—', slot:'—', expires:'2026-09-01', prepared:'2024-09-01', lot:'PBS10X', supplier:'HiMedia', stock:'ok', threshold:100, safety:'', project:'' },
    { id:'ITM-018', name:'Ampicillin (Na salt)', category:'Reagent', qty:1, unit:'g', conc:'100 mg/mL', storage:'-20°C', freezer:'-20°C Freezer B', rack:'R1', box:'Box 2', slot:'F1', expires:'2026-03-01', prepared:'2025-03-01', lot:'AMP220', supplier:'Sigma-Aldrich', stock:'ok', threshold:0.2, safety:'Antibiotic. Avoid contamination.', project:'' },
    { id:'ITM-019', name:'E. coli DH5α Stock', category:'Sample', qty:5, unit:'mL', conc:'—', storage:'-80°C', freezer:'-80°C Freezer A', rack:'R1', box:'Box 1', slot:'G1', expires:'—', prepared:'2024-07-01', lot:'DH5-001', supplier:'In-house', stock:'ok', threshold:2, safety:'BSL-1. Autoclave waste.', project:'Transformation' },
    { id:'ITM-020', name:'Zymo DNA Clean Kit', category:'Consumable', qty:8, unit:'units', conc:'—', storage:'RT', freezer:'RT Shelf', rack:'S6', box:'—', slot:'—', expires:'2026-01-01', prepared:'2024-01-01', lot:'ZD-C50', supplier:'Zymo Research', stock:'ok', threshold:2, safety:'', project:'' },
  ];

  const SEED_SAMPLES = [
    { id:'DNA-2024-031', name:'Genomic DNA — E. coli K12', type:'DNA', conc:'180 ng/µL', vol:'100 µL', ft:1, storage:'-20°C', loc:'-20°C Fzr B / R1 / Box1 / A2', experiment:'CRISPR-001', organism:'E. coli K12', purity:'A260/280: 1.87', date:'2024-09-15', parentId:null, notes:'Clean extraction, gel verified.' },
    { id:'DNA-2024-045', name:'PCR Amplicon — geneA', type:'DNA', conc:'50 ng/µL', vol:'25 µL', ft:2, storage:'-20°C', loc:'-20°C Fzr B / R1 / Box1 / A3', experiment:'CRISPR-001', organism:'E. coli K12', purity:'A260/280: 1.92', date:'2024-10-03', parentId:'DNA-2024-031', notes:'500bp band confirmed on gel.' },
    { id:'RNA-2024-038', name:'Total RNA Extract', type:'RNA', conc:'420 ng/µL', vol:'50 µL', ft:2, storage:'-80°C', loc:'-80°C Fzr A / R2 / Box3 / B1', experiment:'RNAseq-004', organism:'E. coli K12', purity:'RIN: 8.2', date:'2024-10-18', parentId:'DNA-2024-031', notes:'RNAlater preserved prior to extraction.' },
    { id:'RNA-2024-047', name:'mRNA — polyA selected', type:'RNA', conc:'80 ng/µL', vol:'20 µL', ft:3, storage:'-80°C', loc:'-80°C Fzr A / R2 / Box3 / B2', experiment:'RNAseq-004', organism:'E. coli K12', purity:'RIN: 7.8', date:'2024-11-01', parentId:'RNA-2024-038', notes:'3rd freeze-thaw — aliquot before next use.' },
    { id:'PRO-2024-012', name:'Recombinant His-GFP', type:'Protein', conc:'2.4 mg/mL', vol:'500 µL', ft:0, storage:'-80°C', loc:'-80°C Fzr A / R3 / Box2 / C4', experiment:'PROT-007', organism:'E. coli BL21', purity:'>95% by SDS-PAGE', date:'2024-08-20', parentId:null, notes:'Ni-NTA purified. Glycerol 10%.' },
    { id:'PRO-2024-028', name:'His-GFP (diluted stock)', type:'Protein', conc:'0.5 mg/mL', vol:'200 µL', ft:1, storage:'-80°C', loc:'-80°C Fzr A / R3 / Box2 / C5', experiment:'PROT-008', organism:'E. coli BL21', purity:'>95%', date:'2024-09-10', parentId:'PRO-2024-012', notes:'Diluted in PBS + 5% glycerol.' },
    { id:'DNA-2025-004', name:'pUC19 + geneA insert', type:'Plasmid', conc:'120 ng/µL', vol:'50 µL', ft:0, storage:'-20°C', loc:'-20°C Fzr B / R1 / Box1 / A4', experiment:'CRISPR-001', organism:'E. coli DH5α', purity:'Miniprep — OD verified', date:'2025-01-10', parentId:null, notes:'Verified by colony PCR + Sanger seq.' },
    { id:'CELL-2024-003', name:'HEK293T passage 12', type:'Cell', conc:'2×10⁶/mL', vol:'1 mL', ft:0, storage:'LN2', loc:'LN2 Dewar 1 / Cane3 / Box1 / V1', experiment:'CELL-002', organism:'Homo sapiens', purity:'Viability >92%', date:'2024-07-05', parentId:null, notes:'Frozen in DMEM + 10% DMSO.' },
  ];

  const SEED_TRANSACTIONS = [
    { id:'TX-001', type:'OUT', itemId:'ITM-001', itemName:'Taq Polymerase', qty:10, unit:'µL', experiment:'PCR optimization run 3', user:'Rahul K.', date:'2025-04-18', notes:'Used for 20 reactions @ 0.5µL each', remaining:2 },
    { id:'TX-002', type:'IN',  itemId:'ITM-003', itemName:'EcoRI', qty:1000, unit:'U', experiment:'—', user:'Meera T.', date:'2025-04-16', notes:'Restocked from NEB order #4421', remaining:1500 },
    { id:'TX-003', type:'OUT', itemId:'ITM-002', itemName:'LB Broth', qty:200, unit:'mL', experiment:'E. coli transformation batch 7', user:'Meera T.', date:'2025-04-15', notes:'', remaining:50 },
    { id:'TX-004', type:'OUT', itemId:'ITM-006', itemName:'BSA Standard', qty:1, unit:'mg', experiment:'Bradford protein quantification', user:'Arjun P.', date:'2025-04-14', notes:'BCA assay for 12 samples', remaining:10 },
    { id:'TX-005', type:'OUT', itemId:'ITM-003', itemName:'EcoRI', qty:400, unit:'U', experiment:'Plasmid pUC19 digestion', user:'Rahul K.', date:'2025-04-12', notes:'Double digest with BamHI', remaining:600 },
    { id:'TX-006', type:'IN',  itemId:'ITM-008', itemName:'PCR Tubes 200µL', qty:100, unit:'units', experiment:'—', user:'Dr. Priya S.', date:'2025-04-10', notes:'New stock arrived', remaining:150 },
    { id:'TX-007', type:'OUT', itemId:'ITM-007', itemName:'Ethanol 70%', qty:300, unit:'mL', experiment:'Genomic DNA extraction', user:'Dr. Priya S.', date:'2025-04-08', notes:'', remaining:500 },
    { id:'TX-008', type:'OUT', itemId:'ITM-004', itemName:'BamHI', qty:200, unit:'U', experiment:'Plasmid pUC19 digestion', user:'Rahul K.', date:'2025-04-12', notes:'Double digest with EcoRI', remaining:200 },
    { id:'TX-009', type:'OUT', itemId:'ITM-011', itemName:'Proteinase K', qty:20, unit:'µL', experiment:'DNA extraction protocol A', user:'Sneha L.', date:'2025-04-07', notes:'', remaining:130 },
    { id:'TX-010', type:'DISCARD', itemId:'ITM-006', itemName:'BSA Standard', qty:2, unit:'mg', experiment:'—', user:'Dr. Priya S.', date:'2025-04-05', notes:'Vial contaminated — discarded', remaining:12 },
  ];

  const SEED_SUPPLIERS = [
    { id:'SUP-01', name:'New England Biolabs (NEB)', contact:'neb.india@neb.com', phone:'+91-22-4001-2200', website:'www.neb.com', account:'ACC-NEB-IIT', notes:'Preferred enzyme supplier. 15% academic discount.' },
    { id:'SUP-02', name:'Sigma-Aldrich / Merck', contact:'india.sigmaaldrich@merck.com', phone:'+91-22-2770-2171', website:'www.sigmaaldrich.com', account:'ACC-SIG-0048', notes:'' },
    { id:'SUP-03', name:'HiMedia Laboratories', contact:'info@himedialabs.com', phone:'+91-22-2208-3003', website:'www.himedialabs.com', account:'ACC-HIM-IIT', notes:'Local supplier. Fast delivery.' },
    { id:'SUP-04', name:'Thermo Fisher Scientific', contact:'india@thermofisher.com', phone:'1800-103-7454', website:'www.thermofisher.com', account:'ACC-TFS-225', notes:'' },
    { id:'SUP-05', name:'Axygen Biosciences', contact:'axygen@corning.com', phone:'+1-510-675-2347', website:'www.axygen.com', account:'ACC-AXY-009', notes:'Consumables only.' },
  ];

  const SEED_STORAGE = [
    { id:'FRZ-01', name:'-80°C Freezer A', type:'-80°C', location:'Lab Room 202', racks:4, capacity:512, used:410, status:'ok' },
    { id:'FRZ-02', name:'-20°C Freezer B', type:'-20°C', location:'Lab Room 202', racks:3, capacity:288, used:155, status:'ok' },
    { id:'FRZ-03', name:'4°C Fridge 1',    type:'4°C',   location:'Lab Room 201', racks:2, capacity:96,  used:36,  status:'ok' },
    { id:'FRZ-04', name:'LN2 Dewar 1',     type:'LN2',   location:'Lab Room 203', racks:5, capacity:150, used:145, status:'warning' },
    { id:'FRZ-05', name:'RT Shelf',         type:'RT',    location:'Lab Room 201', racks:6, capacity:240, used:108, status:'ok' },
  ];

  const SEED_SETTINGS = {
    labName: 'Molecular Biology Lab',
    institution: 'IIT Bombay',
    piName: 'Dr. Priya Sharma',
    expiryAlertDays: 30,
    lowStockAlerts: true,
    expiryAlerts: true,
    criticalAlerts: true,
    emailNotifications: false,
    autoBackup: true,
    units: 'metric',
    theme: 'dark',
  };

  // ---- STORAGE HELPERS ----
  const _load = (key, seed) => {
    try {
      const v = localStorage.getItem('biolims_' + key);
      if (v) return JSON.parse(v);
    } catch(e) {}
    const s = typeof seed === 'function' ? seed() : JSON.parse(JSON.stringify(seed));
    localStorage.setItem('biolims_' + key, JSON.stringify(s));
    return s;
  };
  const _save = (key, data) => {
    try { localStorage.setItem('biolims_' + key, JSON.stringify(data)); } catch(e) {}
  };

  // ---- DATA ACCESS ----
  const items       = () => _load('items', SEED_ITEMS);
  const samples     = () => _load('samples', SEED_SAMPLES);
  const transactions= () => _load('transactions', SEED_TRANSACTIONS);
  const suppliers   = () => _load('suppliers', SEED_SUPPLIERS);
  const storage     = () => _load('storage', SEED_STORAGE);
  const settings    = () => _load('settings', SEED_SETTINGS);

  const saveItems       = d => _save('items', d);
  const saveSamples     = d => _save('samples', d);
  const saveTransactions= d => _save('transactions', d);
  const saveSettings    = d => _save('settings', d);

  // ---- BUSINESS LOGIC ----
  const nextId = (prefix, list) => {
    const nums = list.map(i => parseInt((i.id||'').replace(prefix+'-',''))||0);
    return prefix + '-' + String(Math.max(0,...nums)+1).padStart(3,'0');
  };

  const addItem = item => {
    const list = items();
    item.id = nextId('ITM', list);
    item.stock = calcStock(item);
    list.unshift(item);
    saveItems(list);
    return item;
  };

  const updateItem = (id, patch) => {
    const list = items();
    const i = list.findIndex(x=>x.id===id);
    if (i>=0) { Object.assign(list[i], patch); list[i].stock = calcStock(list[i]); saveItems(list); }
    return list[i];
  };

  const deleteItem = id => {
    const list = items().filter(x=>x.id!==id);
    saveItems(list);
  };

  const calcStock = item => {
    if (!item.threshold || item.threshold <= 0) return 'ok';
    if (item.qty <= 0) return 'critical';
    if (item.qty <= item.threshold * 0.25) return 'critical';
    if (item.qty <= item.threshold) return 'low';
    return 'ok';
  };

  const logTransaction = tx => {
    const list = transactions();
    const items_list = items();
    tx.id = nextId('TX', list);
    // Update item qty
    const idx = items_list.findIndex(x=>x.id===tx.itemId);
    if (idx >= 0) {
      if (tx.type==='OUT' || tx.type==='DISCARD') {
        items_list[idx].qty = Math.max(0, parseFloat(items_list[idx].qty) - parseFloat(tx.qty));
      } else if (tx.type==='IN') {
        items_list[idx].qty = parseFloat(items_list[idx].qty) + parseFloat(tx.qty);
      }
      items_list[idx].stock = calcStock(items_list[idx]);
      tx.remaining = items_list[idx].qty;
      saveItems(items_list);
    }
    list.unshift(tx);
    saveTransactions(list);
    return tx;
  };

  const addSample = s => {
    const list = samples();
    s.id = (() => {
      const prefix = s.type==='DNA'?'DNA':s.type==='RNA'?'RNA':s.type==='Protein'?'PRO':s.type==='Cell'?'CELL':'SMP';
      const year = new Date().getFullYear();
      const nums = list.filter(x=>x.id.startsWith(prefix+'-'+year)).map(x=>parseInt(x.id.split('-')[2])||0);
      return prefix + '-' + year + '-' + String(Math.max(0,...nums,0)+1).padStart(3,'0');
    })();
    list.unshift(s);
    saveSamples(list);
    return s;
  };

  const daysUntilExpiry = d => {
    if (!d || d==='—') return Infinity;
    return Math.ceil((new Date(d) - new Date()) / 86400000);
  };

  const getAlerts = () => {
    const alerts = [];
    const its = items();
    its.forEach(it => {
      const days = daysUntilExpiry(it.expires);
      const s = settings();
      if (it.stock==='critical') alerts.push({ type:'critical', title:`${it.name} — critical stock`, desc:`${it.qty} ${it.unit} remaining. Threshold: ${it.threshold} ${it.unit}. Supplier: ${it.supplier}.`, item:it, kind:'stock' });
      else if (it.stock==='low') alerts.push({ type:'warning', title:`${it.name} — low stock`, desc:`${it.qty} ${it.unit} remaining. Threshold: ${it.threshold} ${it.unit}.`, item:it, kind:'stock' });
      if (days < s.expiryAlertDays && days >= 0 && days !== Infinity) {
        const typ = days <= 7 ? 'critical' : days <= 14 ? 'warning' : 'info';
        alerts.push({ type:typ, title:`${it.name} expiring in ${days} days`, desc:`Lot: ${it.lot} · Expires: ${it.expires} · Location: ${it.freezer}`, item:it, kind:'expiry' });
      }
    });
    // Sample freeze-thaw
    samples().forEach(s => {
      if (s.ft >= 3) alerts.push({ type:'warning', title:`${s.id} — high freeze-thaw cycles`, desc:`${s.name} has ${s.ft} freeze-thaw cycles. Consider aliquoting.`, kind:'sample', sample:s });
    });
    return alerts;
  };

  const getStats = () => {
    const its = items();
    const txs = transactions();
    const smp = samples();
    return {
      total: its.length,
      low: its.filter(x=>x.stock==='low').length,
      critical: its.filter(x=>x.stock==='critical').length,
      expiringSoon: its.filter(x=>{ const d=daysUntilExpiry(x.expires); return d<30&&d>=0; }).length,
      samples: smp.length,
      txThisWeek: txs.filter(x=>{ const d=new Date(x.date); const now=new Date(); return (now-d)<7*86400000; }).length,
      alerts: getAlerts().length,
    };
  };

  return { items, samples, transactions, suppliers, storage, settings,
    saveItems, saveSamples, saveTransactions, saveSettings,
    addItem, updateItem, deleteItem, logTransaction, addSample,
    calcStock, daysUntilExpiry, getAlerts, getStats, nextId };
})();
