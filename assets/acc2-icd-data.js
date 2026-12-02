// Branch 189 – Hunter ACC2 decoder controller + ICD 2-wire decoders: troubleshooting knowledge base.
// Edit this file to extend the troubleshooter in index.html. No build step.
//
// HOW TO EXTEND
//  - tree:  add a question node  {q:"...", help:"...", options:[{label:"...", next:"nodeId"}]}
//           or a result node     {result:"Title", code:"EL", steps:["..."], source:"..."}
//           and point an option's `next` at its id. "start" is the first node.
//  - alarms: one row per ACC2 log message; `next` opens that tree node.
//  - rules:  functions (rows, limits) => [{zone, level:"bad"|"warn", msg}] run over the
//            decoder register; modules rules: (mods, limits) => [{module, level, msg}].
//  - limits: numbers used by the rules and shown in the reference list.
// Finding codes match the Standard Nursery Model codes (EL, VN, VC, LK, ML, LP, FS, OT ...).
// Facts marked "Hunter" come from Hunter ACC2 Decoder / ICD support pages; "ADDED" are site rules of thumb.
window.B189_ACC2 = {
 version: "1.0 (Dec 2026)",
 controller: "Hunter ACC2 decoder controller · ICD decoders on a 2-wire path (red/blue) · Hunter ICV / ICZ valves",
 limits: {
  stationFaultMa: 800,      // Hunter: StationFaultDetected when a station exceeds 800 mA
  pmvFaultMa: 800,          // Hunter: PMVFaultDetected when a P/MV output exceeds 800 mA
  moduleOverloadMa: 1800,   // Hunter: DecoderModuleOverloaded above 1800 mA
  idleChangePct: 25,        // ADDED: flag idle-current change vs baseline above this % – adjust as you learn the site
  decoderToSolenoidFt: 150, // Hunter ICD spec: max recommended decoder-to-solenoid distance
  path14AwgFt: 10000,       // Hunter ICD spec: max distance to decoder, 14 AWG path
  path12AwgFt: 15000,       // Hunter ICD spec: max distance to decoder, 12 AWG path
  groundEveryDecoders: 12,  // Hunter: earth ground every 12th decoder or 1,000 ft, whichever is shorter
  groundEveryFt: 1000,
  tArmGroundFt: 500         // Hunter: ground the last decoder on each T-arm longer than 500 ft
 },
 models: ["", "ICD-100 (1 station)", "ICD-200 (2 stations)", "ICD-400 (4 stations)", "ICD-600 (6 stations)", "ICD-800 (8 stations)", "ICD-SEN (sensor)", "Unknown"],
 reference: [
  "Two-wire path: red and blue wires from the ACC2 decoder output module. Splice only with Hunter DBRY-6 waterproof connectors; strip 1/2 in. (Hunter).",
  "Max distance to a decoder: 10,000 ft on 14 AWG, 15,000 ft on 12 AWG decoder cable. Decoder to solenoid: 150 ft max recommended (Hunter ICD spec).",
  "Two-station decoders: the yellow leads are the second station output (Hunter).",
  "Grounding: each ICD has a bare copper ground lead. Ground every 12th decoder or every 1,000 ft (whichever is shorter), the last decoder on every run, and the last decoder on each T-arm over 500 ft. Ground rod/plate at least 8 ft from the path, at right angles to it (Hunter).",
  "Diagnostics screen: module current with no stations running = standby (idle) draw of the decoders; with stations running it adds the solenoid current (Hunter).",
  "Station-P/MV diagnostics: current in mA for each running station and P/MV output (Hunter).",
  "Wire Test: puts 60 Hz on the output modules and 2-wire paths so you can follow the path with an AC clamp meter. Current drops sharply past a short or ground fault (Hunter).",
  "Station Finder: chatters a station's solenoid for up to 30 minutes so you can locate the valve by sound (Hunter).",
  "Programming port (inside the cabinet): insert a decoder's red and blue leads, Read Decoder, enter station numbers, Program Decoder. “Decoder Not Found!” = leads disconnected or wrong wires. ICD-HP handheld can program decoders after installation (Hunter).",
  "Logs: up to 250 alarm logs and 1,500 station events, newest first – View Logs from the message or the Diagnostics menu (Hunter)."
 ],
 alarms: [
  {msg: "StationFaultDetected", meaning: "A station drew more than 800 mA (overcurrent).", next: "r_station_over"},
  {msg: "PMVFaultDetected", meaning: "A pump-start / master-valve output drew more than 800 mA.", next: "r_pmv_over"},
  {msg: "DecoderModuleOverloaded", meaning: "The decoder output module exceeded its 1800 mA maximum load.", next: "r_module_over"},
  {msg: "StationFlowAlarmDetected", meaning: "Overflow, underflow or no flow detected for a station.", next: "flow"},
  {msg: "Decoder Not Found!", meaning: "Shown when reading a decoder at the programming port or on the 2-wire path – leads disconnected, wrong wires, or failed decoder.", next: "r_decoder_one"}
 ],
 tree: {
  start: {q: "What are you seeing?", options: [
   {label: "An alarm or message on the ACC2", next: "alarm"},
   {label: "One zone won't come on (others work)", next: "one"},
   {label: "Several zones – or everything past one point – won't come on", next: "many"},
   {label: "A zone won't shut off", next: "stuck"},
   {label: "The wrong valve opens, or two valves open", next: "r_address"},
   {label: "Flow alarm, or water moving with all zones off", next: "flow"}]},
  alarm: {q: "Which message is in View Logs?", help: "Press View Logs on the message, or open the Diagnostics menu. Record the exact text, date and time.", options: [
   {label: "StationFaultDetected", next: "r_station_over"},
   {label: "PMVFaultDetected", next: "r_pmv_over"},
   {label: "DecoderModuleOverloaded", next: "r_module_over"},
   {label: "StationFlowAlarmDetected", next: "flow"},
   {label: "Something else", next: "r_other_alarm"}]},
  one: {q: "Start the zone manually, then open Diagnostics → Station-P/MV. What current does that station show?", options: [
   {label: "Over 800 mA, or a StationFaultDetected alarm", next: "r_station_over"},
   {label: "Zero / no reading", next: "one_zero"},
   {label: "Similar to other zones, but no water", next: "r_mech_open"}]},
  one_zero: {q: "Run Station Finder on that station. Can you hear or feel the solenoid chatter at the valve?", help: "Use the map above to find the valve. Station Finder runs for up to 30 minutes.", options: [
   {label: "Yes – it chatters", next: "r_mech_open"},
   {label: "No", next: "r_decoder_one"}]},
  many: {q: "With no stations running, read the module idle current (Diagnostics). Compared with the baseline in the module log below, it is…", options: [
   {label: "Much higher, or DecoderModuleOverloaded", next: "r_short"},
   {label: "Near zero / much lower", next: "r_open"},
   {label: "About the same", next: "many_same"}]},
  many_same: {q: "Open Diagnostics → Sensor. Is any sensor Active or Delayed?", help: "Active = the sensor is alarmed. Delayed = recently alarmed and a rain delay is in effect.", options: [
   {label: "Yes", next: "r_sensor"},
   {label: "No", next: "r_program"}]},
  stuck: {q: "Stop all watering at the ACC2. Does the valve keep running?", options: [
   {label: "Yes – still running with the controller stopped", next: "r_mech_stuck"},
   {label: "No – it stops", next: "r_program_stuck"}]},
  flow: {q: "Open Diagnostics → Flow Sensor. With every zone off, does it show flow (a frequency)?", options: [
   {label: "Yes – flow with all zones off", next: "r_leak"},
   {label: "No – alarm only while a zone runs", next: "r_flow_zone"},
   {label: "No flow sensor on this site", next: "r_no_flow_sensor"}]},

  r_station_over: {result: "Station overcurrent (solenoid or wiring short)", code: "EL", source: "Hunter: StationFaultDetected above 800 mA", steps: [
   "At the valve, check the decoder-to-solenoid leads and splices for damage or water in the connectors.",
   "Disconnect the solenoid and measure it with an ohmmeter. Compare with a known-good solenoid of the same model. Replace it if it reads shorted.",
   "Check the decoder-to-solenoid run is no more than 150 ft, and whether two solenoids share one output.",
   "Re-run the station: Station-P/MV current should now be similar to other zones. Record it in the decoder register."]},
  r_pmv_over: {result: "Pump / master-valve output overcurrent", code: "EL", source: "Hunter: PMVFaultDetected above 800 mA", steps: [
   "Check which device the P/MV output drives (Devices → P/MV location: controller or a decoder module).",
   "If it is a decoder output, check that decoder and its solenoid or relay as for a station fault.",
   "If it is tied to the PPS SuperNOVA stations, stop and call PPS or a qualified electrician. Do not open the PPS panel."]},
  r_module_over: {result: "Decoder module overloaded", code: "EL", source: "Hunter: DecoderModuleOverloaded above 1800 mA", steps: [
   "Check how many stations were running at once on that module. Reduce stations running at the same time if it is overloaded by normal operation.",
   "Read idle current with nothing running. If idle is also high, treat it as a short or ground fault on the 2-wire path (next result)."], also: "r_short"},
  r_short: {result: "Short or ground fault on the 2-wire path", code: "EL", source: "Hunter: Diagnostics, Wire Test", steps: [
   "List which zones work and which don't (use the map). The fault is usually between the last working and the first failing decoder.",
   "Run Diagnostics → Wire Test and follow the path with an AC clamp meter. Current drops sharply past the short or ground fault.",
   "Check valve-box splices (DBRY-6 only), recent digging, and nicked or crushed wire.",
   "If needed, open a splice to split the path and re-read idle current to narrow the section.",
   "Repair with DBRY-6 connectors. Re-read idle current; update the baseline only after every zone runs."]},
  r_open: {result: "Open (broken) 2-wire path", code: "EL", source: "Hunter: Diagnostics, Wire Test", steps: [
   "Check the red and blue path wires at the decoder output module terminals.",
   "Decoders past a break won't respond. Start at the first failing zone and work back toward the controller.",
   "Use Wire Test with an AC clamp meter: current falls to zero past the break.",
   "Repair with DBRY-6 connectors and confirm every zone past the break runs."]},
  r_decoder_one: {result: "Decoder not responding (one zone)", code: "EL", source: "Hunter: programming port / ICD-HP", steps: [
   "At the valve box, check the decoder's red and blue splices (DBRY-6, dry, tight) and the solenoid leads.",
   "Confirm the decoder is programmed with the right station number: read it with the ICD-HP, or remove it and use the ACC2 programming port → Read Decoder. “Decoder Not Found!” = disconnected leads or failed decoder.",
   "To replace: program the new decoder at the programming port with the same station number(s), write the numbers on its label, install, and reconnect the ground lead if this decoder was grounded.",
   "Update the decoder register (model, serial/label, notes)."]},
  r_mech_open: {result: "Solenoid works – valve or water supply problem", code: "VN", steps: [
   "Open the valve's manual bleed. If it opens on bleed, check the solenoid plunger for debris or replace the solenoid.",
   "If it won't open on bleed: check the upstream isolation valve is open (I-valves on the map), the flow control isn't screwed down, and the diaphragm isn't torn or full of debris.",
   "Check supply pressure – confirm the East/West PPS stations are running and holding pressure."]},
  r_mech_stuck: {result: "Valve stuck open (mechanical)", code: "VC", steps: [
   "Close the nearest upstream isolation valve (see map) to stop water.",
   "Check the manual bleed and solenoid are closed and tight.",
   "Clean debris from under the diaphragm; replace a torn diaphragm.",
   "Re-run the zone and confirm it closes fully within 1–2 minutes of shut-off."]},
  r_program_stuck: {result: "Controller is keeping the zone on", code: "OT", steps: [
   "Check for a manual run in progress and that the dial is on RUN.",
   "Check for overlapping programs or start times that include this station.",
   "Review the station logs (Diagnostics → logs) to see what started it."]},
  r_address: {result: "Decoder address / station mix-up", code: "EL", source: "Hunter: programming port / ICD-HP", steps: [
   "Read each involved decoder with the ICD-HP or at the programming port and note its station number(s).",
   "On two-station decoders, check the yellow leads (second output) go to the right valve.",
   "Re-program so each station number is used once, write it on the decoder label, and update the decoder register."]},
  r_sensor: {result: "Sensor is holding the programs", code: "OT", steps: [
   "Check the sensor (rain/freeze/Clik or flow) and its wiring or ICD-SEN decoder.",
   "Check Sensor Response settings to see which programs it shuts down.",
   "Do not disable a sensor without supervisor approval – note it in the zone log."]},
  r_program: {result: "Programming / station assignment", code: "OT", steps: [
   "Check the affected stations are in a program with start times and water days.",
   "Check Decoder → Station Assignments puts those stations on the right decoder output module.",
   "Check seasonal adjust and that the controller isn't off or in a rain delay."]},
  r_leak: {result: "Water moving with all zones off – leak or stuck valve", code: "ML", steps: [
   "Walk the mainline using the map. Look for wet spots, open quick couplers or hose bibs.",
   "Close isolation valves one leg at a time and watch the flow reading to find the leg.",
   "If one zone is weeping, treat it as a stuck valve (VC)."]},
  r_flow_zone: {result: "Flow alarm on a running zone", code: "FS", steps: [
   "High flow: look for broken heads, laterals or drip lines on that zone (LK).",
   "Low or no flow: check the isolation valve is fully open, the filter is clean, and the valve opens (VN).",
   "After repairs, re-check the zone's expected flow in the ACC2 before clearing the alarm."]},
  r_no_flow_sensor: {result: "No flow sensor – check by observation", code: "LK", steps: [
   "With all zones off, listen at valve boxes and walk the mainline for wet spots.",
   "Watch the PPS station: frequent starts with zones off suggest a leak – report it to the supervisor."]},
  r_other_alarm: {result: "Other alarm", code: "OT", steps: [
   "Record the exact message, date and time from View Logs.",
   "Look it up in the Hunter ACC2 Decoder owner's manual or call SiteOne GreenTech / Hunter support.",
   "Add it to the alarms list in assets/acc2-icd-data.js once the cause is known."]}
 },
 rules: [
  (rows, L) => rows.filter(r => +r.ma > L.stationFaultMa).map(r => ({zone: r.zone, level: "bad", msg: `Active current ${r.ma} mA is over the Hunter station fault limit (${L.stationFaultMa} mA).`})),
  (rows) => {
   const seen = {}, out = [];
   rows.forEach(r => { const k = (r.serial || "").trim().toLowerCase(); if (!k) return; if (seen[k]) out.push({zone: r.zone, level: "warn", msg: `Same decoder serial/label as zone ${seen[k]} – check addressing.`}); else seen[k] = r.zone; });
   return out;
  },
  (rows, L) => {
   const byMod = {};
   rows.forEach(r => { if (r.model && r.model !== "Unknown") (byMod[r.module || "?"] = byMod[r.module || "?"] || []).push(r); });
   return Object.entries(byMod).filter(([, rs]) => rs.length >= L.groundEveryDecoders && !rs.some(r => r.ground === "Yes"))
    .map(([m, rs]) => ({zone: "Module " + m, level: "warn", msg: `${rs.length} decoders recorded and none marked grounded – Hunter calls for a ground every ${L.groundEveryDecoders} decoders or ${L.groundEveryFt} ft.`}));
  }
 ],
 moduleRules: [
  (mods, L) => mods.filter(m => +m.today > L.moduleOverloadMa).map(m => ({module: m.id, level: "bad", msg: `Over the ${L.moduleOverloadMa} mA module limit.`})),
  (mods, L) => mods.filter(m => +m.base > 0 && m.today !== "" && Math.abs(m.today - m.base) / m.base * 100 > L.idleChangePct)
   .map(m => ({module: m.id, level: "warn", msg: `Idle current changed ${Math.round((m.today - m.base) / m.base * 100)}% from baseline (flag at ${L.idleChangePct}%) – check for a short/ground fault (higher) or an open path (lower).`}))
 ]
};
