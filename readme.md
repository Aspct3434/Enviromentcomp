# MilhSense

**A salinity early-warning concept for farms in Al Dhafra, UAE.**

MilhSense explores how farmers could detect rising soil and irrigation-water salinity early and use scarce water more carefully. The project is currently a responsive, interactive prototype that explains the concept through a farm illustration, simulated dashboard, multilingual alert preview, and calculator.

> **Challenge:** How might we help Al Dhafra farmers detect and reduce soil salinity early, while using scarce irrigation water more efficiently?

## Explore the prototype

Open [salinity-landing/index.html](salinity-landing/index.html) in a web browser. The prototype is a static site; it has no build step and no package dependencies. An internet connection is used to load the Readex Pro font from Google Fonts.

## What you can try

- **Farm cross-section:** Select labels on the illustration to learn about the drip line, salt crust, root zone, soil probe, water sensor, and groundwater.
- **Season dashboard:** Replay or scrub a simulated 120-day summer across three demo farm blocks. Compare the MilhSense approach with a fixed watering schedule, inspect salt and water indicators, and select alerts to jump to a day in the simulation.
- **Alert preview:** Browse watch, flush, water-quality, and heat-wave alerts in English, Arabic, or Urdu.
- **Salt and water calculator:** Explore how crop choice, well-water salinity, and flushing affect illustrative root-zone salt, yield, and water-use estimates.
- **Pilot form:** Try the validated sign-up form interface. It is a demo and does not submit or store entries.
- **Responsive layout:** Use the sticky section navigation and mobile menu; the site also includes light and dark themes.

## Project files

| File | Purpose |
| --- | --- |
| [salinity-landing/index.html](salinity-landing/index.html) | Page content and farm illustration |
| [salinity-landing/styles.css](salinity-landing/styles.css) | Responsive layout, colors, and themes |
| [salinity-landing/script.js](salinity-landing/script.js) | Navigation, interactive illustration, demo simulation, alerts, calculator, and form validation |
| [salinity-landing/README.md](salinity-landing/README.md) | Prototype details and simulation notes |

## Important limitations

- The dashboard uses illustrative simulated data, not live farm, sensor, or weather data.
- The calculator is a simplified educational model informed by crop salt-tolerance and leaching tables in FAO Irrigation and Drainage Paper 29. It is not agricultural advice; consult local specialists and verify source data before making decisions.
- The pilot form is front-end only. It does not transmit or save information.
- The prototype demonstrates a concept. It does not yet connect to deployed sensors, farm accounts, or a real alert service.

## Background

The Environment Agency – Abu Dhabi's [State of Environment Report 2024](https://www.ead.gov.ae/-/media/Project/EAD/EAD/Biodiversity/ADSOE-2024.pdf#page=39) reports that Al Dhafra has the emirate's highest average soil salinity. It also identifies saline groundwater and inefficient irrigation as pressures that can worsen soil salinity. MilhSense is a prototype exploring an early-warning and irrigation-support response to that local challenge.

## License

No license has been specified for this repository yet.
