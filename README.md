# Branch-189
Playbook for Pump Station Maintenance and Winterization 

**Checklist:** open `index.html` (or the GitHub Pages site) for the interactive Branch 189 PPS SuperNOVA skid maintenance & winterization checklist (Bixby 1 / East and Bixby 2 / West, above-ground skid only – pumps are submersible, no volute/motor on the skid; both skids have an Amiad Mini-Sigma filter). Have PPS or an authorized technician verify the checklist against each installed station before use.

Choose seasonal winterization, cold-snap preparation, or re-drain after use and select the station(s) worked. All three use the applicable PPS QF-16.7 station steps and the PPS SuperNOVA manual winterizing steps (§6.2 / §7 – disconnect all power, drain plugs, flow switch and gauges), supplemented by Mini-Sigma IOM drainage instructions; no Branch 179 irrigation or pump-house procedures are included. Bixby 74008 NWS forecast links and clearly labeled Tulsa regional freeze history support planning, not automatic weather monitoring.

After each run, use **Export run report** for a standalone, read-only HTML record, or **Print / Save PDF**. Reports include checks, notes, job/weather fields, the wet-check steps and zone log, the site map and sign-off, even when incomplete. Export before **New run / Reset**; browser saving keeps only the current run and is not a shared archive. **New run / Reset** clears the skid checklist only; use **Clear wet check findings** for the zone log.

**Standard Nursery Model v1 (Dec 1, 2026):** added the shared wet check, weather go/no-go, zone log with standard finding codes, troubleshooting guide and plant care section used at Branches 179, 189, 367 and 368. Existing procedures are unchanged; the new section saves separately in the browser. v2: added controller section (Hunter ACC2).

**Site map (Dec 2026):** the **Branch 189 Site Map & Assets** card is drawn from the Atlas GIS layers: 2 PPS stations, Hunter ACC2 controller, 48 zone valves (zones 1–46 – 25 Hunter ICV, 21 Hunter ICZ drip kits – plus 2 unlabeled valves U1/U2), 19 isolation valves (I1–I19), 46 quick couplers / hose bibs and about 6,100 ft of mainline. Lateral lines are not mapped. The zone log starts with the 46 Atlas zones plus U1–U2. Items still to collect are in the **Site Data Still Needed** card.

**ACC2 / ICD Decoder Troubleshooter (Dec 2026):** the controller is a Hunter ACC2 decoder controller with ICD decoders on a 2-wire path. The troubleshooter card has:
- **Guided troubleshooting:** question-by-question steps from the symptom to a likely cause, repair steps and a finding code for the zone log.
- **ACC2 alarm lookup:** StationFaultDetected, PMVFaultDetected, DecoderModuleOverloaded, StationFlowAlarmDetected and Decoder Not Found!.
- **Module current log:** idle mA per output module against a baseline.
- **Decoder register:** one row per zone with model, serial, module, ground and mA. It can be exported and imported as CSV (`zone,model,serial,module,ground,ma,notes`).
- **Automatic checks:** over-current, duplicate serials, ungrounded runs and idle-current drift.

It saves separately in the browser and is included in **Export run report**. Limits marked "Hunter" come from Hunter ACC2/ICD documentation; items marked "ADDED" are site rules of thumb.

**Technician Portal cross-check (Dec 2026):** the collapsed **Technician Portal Cross-Check** card (below Station Equipment) compares the [Technician Field Portal](https://pyroratznestor.github.io/Technician-Portal/) with the Branch 189 documents for the pumps, the PPS controls (Harmony ST6 HMI, Mitsubishi FR-F800-E VFD, RUT240 router) and the Hunter ACC2 link. It covers start-up reference points, the manual §6 maintenance schedule, a winterizing source comparison, read-only controller and drive notes, symptom → manual/portal links and PPS contacts. It is reference only: portal guides are marked "needs review", and the PPS manual, QF forms, Mini-Sigma IOM and panel parameter label take precedence. Open items it flags:
- the discharge-valve winter position (QF-16.7 says half-open; the manual says close);
- the manual's §5.11 ABB menu steps (N/A to the Mitsubishi drive);
- air removal before start-up on a submersible skid;
- the unverified portal FR-F800 detailed manual;
- "Prime Assure".

Section 4 gained two manual steps at the end (drain plugs; flow switch and gauges). Saved checks and notes are kept; the new steps show as not done, so a run saved before this update will show a slightly lower percentage.

## Source documents (`docs/`)
QF-16.5 Start-Up, QF-16.6 Mid-Season, QF-16.7 Winterization, Mini-Sigma IOM, PPS SuperNOVA manual and sales sheet, PPS quote #22733, Bixby #2 panel schematic, East/West panel nameplate photos. Atlas GIS GeoJSON layers are in `docs/gis/` (isolation valves, lateral line, main line, quick connect / hose bib, remote control valves, site control assets). Cross-checked against the [Technician Portal repository](https://github.com/PyroRatzNestor/Technician-Portal) at commit a0d5242; its copy of the SuperNOVA manual is identical to `docs/`.

## Using this repo
- Everything runs from `index.html` – no install, no build step, no internet needed except the weather, Technician Portal and manufacturer links.
- To publish: **Settings → Pages → Deploy from branch → `main` / root**. The page link appears there after about a minute.
- **Site map:** generated from the Atlas GeoJSON in `docs/gis/`. When the Atlas data changes, re-export the layers there (same file names) and run `python3 tools/build_site_map.py` from the repo root (Python 3, no extra packages). It rewrites the map between the `SITE-MAP` markers in `index.html` and the zone list in `assets/site-data.js`.
- **Extending the troubleshooter:** all content is in `assets/acc2-icd-data.js`; the engine is `assets/acc2-icd.js`. The header comment in the data file explains how to add:
  - questions or results to `tree`;
  - rows to `alarms`;
  - register checks to `rules` and module checks to `moduleRules` (small functions that return flags);
  - thresholds to `limits`.
- **Scripting:** in the browser console, `B189_ACC2_TOOL.state()`, `.checks()`, `.csv()`, `.importCsv(text)` and `.go("nodeId")` give scripted access to the troubleshooter.
- Checklist progress is saved in the browser on each device (not in GitHub). Use **Export run report** or **Print / Save PDF** to keep a record.
- Files are named without spaces so links work on GitHub Pages.
