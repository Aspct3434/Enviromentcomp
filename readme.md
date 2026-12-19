# MilhSense

**A salinity early warning and irrigation support prototype for Al Dhafra farms.**

Farmers in Al Dhafra work with scarce water and soils that can accumulate salt. The Environment Agency – Abu Dhabi reports that Al Dhafra has the emirate's highest average soil salinity. Saline groundwater and inefficient irrigation can increase the pressure. [State of Environment Report 2024](https://www.ead.gov.ae/-/media/Project/EAD/EAD/Biodiversity/ADSOE-2024.pdf#page=39)

## Open the prototype

- [Open the shared preview](https://claude.ai/artifact/Bztm45LyLP4eMkP9C9w5MW#try) if you have access to the Claude artifact.
- For the version in this repository, download or clone it and open [salinity-landing/index.html](salinity-landing/index.html) in a browser. The site uses HTML, CSS and JavaScript with no build step or package installation.

## What works

For a short walkthrough, see the [judge demo guide](docs/demo-guide.md).

- Explore the farm cross-section and select labels for the root zone, drip line, soil probe and well-water sensor.
- Replay the 120-day simulated season. Switch between MilhSense and a fixed schedule, select a farm block, inspect salt and water indicators, and open alerts.
- Preview watch, flush, water quality and heat alerts in English, Arabic and Urdu.
- Change crop, water salinity and flushing inputs in the calculator to explore estimated root-zone salinity, yield and water use.
- Explore the pilot form's validation. The form currently sends and stores no entries.

## How it works

The simulation compares a fixed watering schedule with a proposed schedule based on crop water demand and a salinity target. It illustrates how a change in well-water quality could trigger a review of water sources. The calculator uses a simplified model informed by FAO Irrigation and Drainage Paper 29. The dashboard uses simulated data. The prototype has no connected field sensors, live weather feed or messaging service. Its outputs require local agronomic validation before field use.

## What makes the approach worth exploring

Existing products already offer irrigation scheduling and soil sensing. [CropX Apex](https://cropx.com/cropx-platform/precision-soil-sensor-apex/) measures root-zone salinity and [Netafim GrowSphere](https://www.netafim.com/en/digital-farming) connects sensors and irrigation planning. MilhSense focuses on explaining salinity and well-water decisions for Al Dhafra operators, with three language previews and a comparison of schedules. Local user research and a fuller product comparison are needed to establish its distinct value.

## Pilot and impact

A proposed pilot would start with three irrigation blocks and two wells. A farm manager would retain control of watering, and an agronomist would review thresholds and drainage. Measure water applied per hectare, root-zone salinity and crop yield against comparable blocks. [Pilot plan](docs/pilot-plan.md) · [Illustrative budget and positioning](docs/cost-and-positioning.md)

## User evidence

[User testing record](evidence/user-testing.md) contains a session template and suggested tasks. Add actual observations and changes after sessions take place. No completed sessions or local partnership are documented in this repository yet.

## Project files

- [Prototype HTML](salinity-landing/index.html)
- [Styles](salinity-landing/styles.css)
- [Simulation and interactions](salinity-landing/script.js)
- [Prototype notes](salinity-landing/README.md)

## Deploy the demo

The repository includes a manually triggered GitHub Pages workflow. In repository Settings → Pages, select GitHub Actions as the source if Pages is available for your account and repository. Then open Actions → Deploy MilhSense demo → Run workflow. Review the site's intended audience and visibility before running it. The workflow publishes the contents of `salinity-landing` and reports the site URL in the deployment result.

## License

No license has been specified.
