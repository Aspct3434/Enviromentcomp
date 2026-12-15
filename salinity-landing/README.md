# MilhSense: salinity early warning landing page

A one-page website for our challenge:

> How might we help Al Dhafra farmers detect and reduce soil salinity early, while using scarce irrigation water more efficiently?

MilhSense is the concept: low-cost soil and well-water sensors plus local weather data that warn farmers when salt is building up and tell them how much to irrigate.

## What's interactive

- **Farm cross-section** (hero): tap any label (drip line, salt crust, root zone, soil probe, water sensor, groundwater) to see what it does.
- **Live demo dashboard**: replays a simulated 120-day summer on a three-block demo farm. Press play or scrub the timeline, switch between MilhSense and a fixed watering schedule, click blocks on the farm map, and click alerts to jump to that day. Shows root-zone salt, tonight's watering, days over the salt limit, water pumped, and the alerts that were sent.
- **Alert preview**: a phone showing the four alert types (watch, flush, water quality, heat wave) in English, Arabic or Urdu.
- **Salt and water calculator**: pick a crop, well-water salinity and extra flushing water to see root-zone salt, expected yield and water use, plus the sensor-guided amount.
- **Pilot sign-up form** with inline validation (demo only).
- Sticky navigation that highlights the current section, with a mobile menu.

## Files

- `index.html`: page content and the hero illustration
- `styles.css`: layout and colours, with light and dark themes
- `script.js`: navigation, hotspots, the season simulation, alert preview, calculator and form

## View it

Open `index.html` in a browser. No build step and no dependencies; only the Readex Pro font loads from Google Fonts.

## Notes

- The calculator is a simplified long-run model using the crop salt-tolerance and leaching tables in FAO Irrigation and Drainage Paper 29. It illustrates the idea; it is not field advice.
- The live demo is an illustrative simulation, not field data. The fixed schedule gives the same amount every day at 1.4 times the season's average crop water need; MilhSense waters each day's need plus just enough to keep salt under 82% of the crop's limit, flushes when salt nears the limit, and blends Well 2 with Well 1 after Well 2 turns saltier. Assumptions are in `script.js` under "Live demo".
- The sign-up form is a demo and sends nothing. Connect it to a form service or email in `script.js` to collect entries.
- Statistics are rounded and listed with their sources in the page footer. Check the original reports before quoting them.
