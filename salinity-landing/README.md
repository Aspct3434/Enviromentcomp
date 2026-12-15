# MilhSense: salinity early warning landing page

A one-page website for our challenge:

> How might we help Al Dhafra farmers detect and reduce soil salinity early, while using scarce irrigation water more efficiently?

MilhSense is the concept: low-cost soil and well-water sensors plus local weather data that warn farmers when salt is building up and tell them how much to irrigate.

## Files

- `index.html`: page content (hero illustration, problem, how it works, calculator, impact, pilot plan, FAQ, sign-up, sources)
- `styles.css`: layout and colours, with light and dark themes
- `script.js`: the salt and water calculator and the demo sign-up form

## View it

Open `index.html` in a browser. No build step and no dependencies; only the Readex Pro font loads from Google Fonts.

## Notes

- The calculator is a simplified long-run model using the crop salt-tolerance and leaching tables in FAO Irrigation and Drainage Paper 29. It illustrates the idea; it is not field advice.
- The sign-up form is a demo and sends nothing. Connect it to a form service or email in `script.js` to collect entries.
- Statistics are rounded and listed with their sources in the page footer. Check the original reports before quoting them.
