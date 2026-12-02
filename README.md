# Branch-189
Playbook for Pump Station Maintenance and Winterization 

**Checklist:** open `index.html` (or the GitHub Pages site) for the interactive Branch 189 PPS SuperNOVA skid maintenance & winterization checklist (Bixby 1 / East and Bixby 2 / West, above-ground skid only – pumps are submersible, no volute/motor on the skid; both skids have an Amiad Mini-Sigma filter). Have PPS or an authorized technician verify the checklist against each installed station before use.

Choose seasonal winterization, cold-snap preparation, or re-drain after use and select the station(s) worked. All three use the applicable PPS QF-16.7 station steps, supplemented by Mini-Sigma IOM drainage instructions; no Branch 179 irrigation or pump-house procedures are included. Bixby 74008 NWS forecast links and clearly labeled Tulsa regional freeze history support planning, not automatic weather monitoring.

After each run, use **Export run report** for a standalone, read-only HTML record, or **Print / Save PDF**. Reports include checks, notes, job/weather fields, the wet-check steps and zone log, the site map and sign-off, even when incomplete. Export before **New run / Reset**; browser saving keeps only the current run and is not a shared archive. **New run / Reset** clears the skid checklist only; use **Clear wet check findings** for the zone log.

**Standard Nursery Model v1 (Dec 1, 2026):** added the shared wet check, weather go/no-go, zone log with standard finding codes, troubleshooting guide and plant care section used at Branches 179, 189, 367 and 368. Existing procedures are unchanged; the new section saves separately in the browser. v2: added controller section (Hunter ACC2).

**Site map (Dec 2026):** the **Branch 189 Site Map & Assets** card is drawn from the Atlas GIS layers: 2 PPS stations, Hunter ACC2 controller, 48 zone valves (zones 1–46 – 25 Hunter ICV, 21 Hunter ICZ drip kits – plus 2 unlabeled valves U1/U2), 19 isolation valves (I1–I19), 46 quick couplers / hose bibs and about 6,100 ft of mainline. Lateral lines are not mapped. The zone log starts with the 46 Atlas zones plus U1–U2. Items still to collect are in the **Site Data Still Needed** card.

## Data to resolve
- The Bixby #2 panel schematic job folder is `20240319-18679`, which matches the **East** panel serial on the nameplate photo, while this site treats Bixby 2 as West. Confirm with PPS which station the schematic and quote #22733 belong to.
- The uploaded "Bixby 1 Quote" and "Bixby #2 Quote" were the same file (quote #22733), so one copy is kept. Add the Bixby 2 quote if a separate one exists.

## Source documents (`docs/`)
QF-16.5 Start-Up, QF-16.6 Mid-Season, QF-16.7 Winterization, Mini-Sigma IOM, PPS SuperNOVA manual and sales sheet, PPS quote #22733, Bixby #2 panel schematic, East/West panel nameplate photos. Atlas GIS GeoJSON layers are in `docs/gis/` (isolation valves, lateral line, main line, quick connect / hose bib, remote control valves, site control assets).

## Using this repo
- Everything runs from `index.html` – no install, no build step, no internet needed except the weather links.
- To publish: **Settings → Pages → Deploy from branch → `main` / root**. The page link appears there after about a minute.
- The site map card was generated from the Atlas GeoJSON in `docs/gis/`. When the Atlas data changes, re-export the layers there (same file names) and ask to have the map card rebuilt.
- Checklist progress is saved in the browser on each device (not in GitHub). Use **Export run report** or **Print / Save PDF** to keep a record.
- Files are named without spaces so links work on GitHub Pages.
