// Branch 189 – ACC2 / ICD decoder troubleshooter. Renders into <div id="acc2">.
// Content lives in assets/acc2-icd-data.js; zone list in assets/site-data.js.
// Console hooks for scripting: B189_ACC2_TOOL.state(), .checks(), .csv(), .importCsv(text)
(function () {
 const D = window.B189_ACC2, root = document.getElementById("acc2");
 if (!D || !root) return;
 const KEY = "b189_acc2_v1", L = D.limits;
 const zones = ((window.B189_SITE || {}).zones || []).map(z => z.n);
 let st = {};
 try { st = JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (e) { st = {}; }
 st.path = Array.isArray(st.path) && st.path.length ? st.path : [{node: "start"}];
 if (!Array.isArray(st.reg) || !st.reg.length) st.reg = zones.map(z => ({zone: z, model: "", serial: "", module: "", ground: "", ma: "", notes: ""}));
 if (!Array.isArray(st.mods) || !st.mods.length) st.mods = ["1", "2", "3"].map(id => ({id, base: "", today: "", notes: ""}));
 const save = () => localStorage.setItem(KEY, JSON.stringify(st));
 const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c]));
 const q = s => root.querySelector(s);
 const opt = (arr, v) => arr.map(o => `<option ${o === v ? "selected" : ""}>${esc(o)}</option>`).join("");

 root.innerHTML = `<h2>ACC2 / ICD Decoder Troubleshooter <span>Hunter 2-wire · ${esc(D.version)}</span></h2><div class="body info a2">
  <div class="added"><b>${esc(D.controller)}.</b> Work the guided steps, look up alarms, and keep the decoder register and module current readings up to date – they are the baseline for the next fault. Saves separately in this browser and is included in Export run report. Content is in <code>assets/acc2-icd-data.js</code> so new steps and checks can be added.</div>
  <div class="warn">Electrical work inside the ACC2 cabinet and on the PPS panels is for qualified / authorized personnel only. Follow site lockout procedures.</div>
  <h3>1. Guided troubleshooting</h3><div id="a2tree"></div>
  <h3>2. ACC2 alarm lookup</h3><div class="wrap"><table class="st"><tr><th>Message</th><th>Meaning</th><th></th></tr>${D.alarms.map((a, i) => `<tr><td><b>${esc(a.msg)}</b></td><td>${esc(a.meaning)}</td><td><button class="a2b" data-a-alarm="${i}">Troubleshoot</button></td></tr>`).join("")}</table></div>
  <h3>3. Module current log <span class="a2s">Diagnostics screen, no stations running</span></h3>
  <div class="wrap"><table class="st" id="a2mods"><tr><th>Output module</th><th>Idle baseline (mA)</th><th>Idle today (mA)</th><th>Change</th><th>Notes</th></tr>${st.mods.map((m, i) => `<tr><td>Module ${esc(m.id)}</td><td><input type="number" data-a-mod="${i}" data-f="base" value="${esc(m.base)}"></td><td><input type="number" data-a-mod="${i}" data-f="today" value="${esc(m.today)}"></td><td id="a2chg${i}"></td><td><input data-a-mod="${i}" data-f="notes" value="${esc(m.notes)}"></td></tr>`).join("")}</table></div>
  <p class="a2s">Record the baseline once every zone runs normally. ADDED: a change of more than ${L.idleChangePct}% is flagged (edit <code>idleChangePct</code>). Module overload is ${L.moduleOverloadMa} mA (Hunter).</p>
  <h3>4. Decoder register <span class="a2s" id="a2cnt"></span></h3>
  <div class="wrap"><table class="st" id="a2reg"></table></div>
  <button class="a2b" id="a2add">+ Add row</button><button class="a2b" id="a2csv">Export register (CSV)</button><label class="a2b a2file">Import register (CSV)<input type="file" accept=".csv,text/csv" id="a2imp"></label>
  <div id="a2flags"></div>
  <details><summary>Hunter ACC2 / ICD reference</summary><ul>${D.reference.map(r => `<li>${esc(r)}</li>`).join("")}</ul></details>
 </div>`;
 root.querySelector("h2").onclick = () => root.classList.toggle("collapsed");

 function drawTree() {
  const trail = st.path.slice(0, -1).map(p => `<li>${esc(D.tree[p.node] ? D.tree[p.node].q || D.tree[p.node].result : p.node)} → <b>${esc(p.choice || "")}</b></li>`).join("");
  const cur = st.path[st.path.length - 1], n = D.tree[cur.node];
  let h = trail ? `<ol class="a2trail">${trail}</ol>` : "";
  if (!n) h += `<div class="na">Step “${esc(cur.node)}” is missing from acc2-icd-data.js.</div>`;
  else if (n.result) {
   h += `<div class="a2res"><b>${esc(n.result)}</b> <span class="tag">Code ${esc(n.code || "OT")}</span>${n.source ? `<div class="src">Source: ${esc(n.source)}</div>` : ""}<ol>${n.steps.map(s => `<li>${esc(s)}</li>`).join("")}</ol>
    ${n.also ? `<button class="a2b" data-a-go="${esc(n.also)}">Next: ${esc((D.tree[n.also] || {}).result || n.also)}</button>` : ""}
    <div class="a2s">Log the zone with code <b>${esc(n.code || "OT")}</b> in the zone-by-zone wet check log.</div></div>`;
  } else {
   h += `<div class="a2q"><b>${esc(n.q)}</b>${n.help ? `<div class="a2s">${esc(n.help)}</div>` : ""}<div>${n.options.map((o, i) => `<button class="a2b a2o" data-a-opt="${i}">${esc(o.label)}</button>`).join("")}</div></div>`;
  }
  h += st.path.length > 1 ? `<button class="a2b a2g" data-a-back>◀ Back</button><button class="a2b a2g" data-a-restart>Start over</button>` : "";
  q("#a2tree").innerHTML = h;
 }
 function go(node, choice) { st.path[st.path.length - 1].choice = choice; st.path.push({node}); save(); drawTree(); }

 function drawReg() {
  q("#a2reg").innerHTML = `<tr><th>Zone</th><th>Decoder model</th><th>Serial / label</th><th>Module</th><th>Grounded</th><th>Active mA</th><th>Notes</th></tr>` +
   st.reg.map((r, i) => `<tr id="a2r${i}"><td><input data-a-reg="${i}" data-f="zone" value="${esc(r.zone)}" style="width:52px"></td>
    <td><select data-a-reg="${i}" data-f="model">${opt(D.models, r.model)}</select></td>
    <td><input data-a-reg="${i}" data-f="serial" value="${esc(r.serial)}"></td>
    <td><select data-a-reg="${i}" data-f="module">${opt(["", "1", "2", "3"], r.module)}</select></td>
    <td><select data-a-reg="${i}" data-f="ground">${opt(["", "Yes", "No", "Unknown"], r.ground)}</select></td>
    <td><input type="number" data-a-reg="${i}" data-f="ma" value="${esc(r.ma)}" style="width:70px"></td>
    <td><input data-a-reg="${i}" data-f="notes" value="${esc(r.notes)}"></td></tr>`).join("");
  checks();
 }

 function runRules(list, data) {
  const out = [];
  list.forEach(fn => { try { out.push(...(fn(data, L) || [])); } catch (e) { out.push({level: "warn", msg: "Rule error: " + e.message}); } });
  return out;
 }
 function checks() {
  const regFlags = runRules(D.rules, st.reg), modFlags = runRules(D.moduleRules, st.mods);
  st.reg.forEach((r, i) => { const tr = q("#a2r" + i); if (tr) tr.className = regFlags.some(f => f.zone === r.zone && f.level === "bad") ? "a2bad" : regFlags.some(f => f.zone === r.zone) ? "a2warn" : ""; });
  st.mods.forEach((m, i) => {
   const c = q("#a2chg" + i), pct = +m.base > 0 && m.today !== "" ? Math.round((m.today - m.base) / m.base * 100) : null;
   c.textContent = pct === null ? "—" : (pct > 0 ? "+" : "") + pct + "%";
   c.className = modFlags.some(f => f.module === m.id && f.level === "bad") ? "a2bad" : modFlags.some(f => f.module === m.id) ? "a2warn" : "";
  });
  const filled = st.reg.filter(r => r.model || r.serial).length;
  q("#a2cnt").textContent = `${filled}/${st.reg.length} decoders recorded`;
  const all = modFlags.map(f => ({...f, who: "Module " + f.module})).concat(regFlags.map(f => ({...f, who: /^Module/.test(f.zone) ? f.zone : "Zone " + f.zone})));
  q("#a2flags").innerHTML = all.length ? `<div class="warn"><b>Checks:</b><ul>${all.map(f => `<li class="${f.level === "bad" ? "a2badt" : ""}">${esc(f.who || "")}: ${esc(f.msg)}</li>`).join("")}</ul></div>` : `<div class="a2s">No register or module flags.</div>`;
  return all;
 }

 const COLS = ["zone", "model", "serial", "module", "ground", "ma", "notes"];
 const csv = () => [COLS.join(",")].concat(st.reg.map(r => COLS.map(c => `"${String(r[c] ?? "").replace(/"/g, '""')}"`).join(","))).join("\r\n");
 function parseCsv(text) {
  const rows = [];let row = [], f = "", inq = false;
  for (let i = 0; i < text.length; i++) {
   const c = text[i];
   if (inq) { if (c === '"' && text[i + 1] === '"') { f += '"'; i++; } else if (c === '"') inq = false; else f += c; }
   else if (c === '"') inq = true;
   else if (c === ",") { row.push(f); f = ""; }
   else if (c === "\n" || c === "\r") { if (c === "\r" && text[i + 1] === "\n") i++; row.push(f); rows.push(row); row = []; f = ""; }
   else f += c;
  }
  if (f !== "" || row.length) { row.push(f); rows.push(row); }
  return rows.filter(r => r.some(v => v.trim() !== ""));
 }
 function importCsv(text) {
  const rows = parseCsv(text); if (!rows.length) return 0;
  const head = rows[0].map(h => h.trim().toLowerCase());
  if (!head.includes("zone")) throw new Error("CSV needs a 'zone' column");
  let n = 0;
  rows.slice(1).forEach(v => {
   const rec = {}; head.forEach((h, i) => { if (COLS.includes(h)) rec[h] = (v[i] || "").trim(); });
   if (!rec.zone) return;
   const ex = st.reg.find(r => r.zone === rec.zone);
   if (ex) Object.assign(ex, rec); else st.reg.push(Object.assign({zone: "", model: "", serial: "", module: "", ground: "", ma: "", notes: ""}, rec));
   n++;
  });
  save(); drawReg(); return n;
 }

 root.addEventListener("click", e => {
  const t = e.target.closest("button"); if (!t) return;
  const cur = st.path[st.path.length - 1], node = D.tree[cur.node];
  if (t.dataset.aOpt !== undefined) { const o = node.options[+t.dataset.aOpt]; go(o.next, o.label); }
  else if (t.dataset.aGo !== undefined) go(t.dataset.aGo, "Next");
  else if (t.dataset.aAlarm !== undefined) { const a = D.alarms[+t.dataset.aAlarm]; st.path = [{node: "start", choice: "Alarm: " + a.msg}, {node: a.next}]; save(); drawTree(); q("#a2tree").scrollIntoView({block: "nearest"}); }
  else if (t.hasAttribute("data-a-back")) { st.path.pop(); delete st.path[st.path.length - 1].choice; save(); drawTree(); }
  else if (t.hasAttribute("data-a-restart")) { st.path = [{node: "start"}]; save(); drawTree(); }
  else if (t.id === "a2add") { st.reg.push({zone: "", model: "", serial: "", module: "", ground: "", ma: "", notes: ""}); save(); drawReg(); }
  else if (t.id === "a2csv") {
   const url = URL.createObjectURL(new Blob([csv()], {type: "text/csv;charset=utf-8"}));
   const a = document.createElement("a"); a.href = url; a.download = "Branch-189-decoder-register.csv"; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
 });
 const onField = e => {
  const t = e.target;
  if (t.dataset.aReg !== undefined) { st.reg[+t.dataset.aReg][t.dataset.f] = t.value; save(); checks(); }
  else if (t.dataset.aMod !== undefined) { st.mods[+t.dataset.aMod][t.dataset.f] = t.value; save(); checks(); }
 };
 root.addEventListener("input", onField);
 root.addEventListener("change", e => {
  if (e.target.id === "a2imp" && e.target.files[0]) {
   const r = new FileReader();
   r.onload = () => { try { alert(importCsv(r.result) + " register rows imported."); } catch (err) { alert("Import failed: " + err.message); } e.target.value = ""; };
   r.readAsText(e.target.files[0]);
  } else onField(e);
 });

 drawTree(); drawReg();
 window.B189_ACC2_TOOL = {state: () => st, checks, csv, importCsv, go: n => { st.path = [{node: "start", choice: "Script"}, {node: n}]; save(); drawTree(); }};
})();
