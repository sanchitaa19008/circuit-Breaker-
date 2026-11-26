
# Project Summary

Mandi prices differ from market to market, but the highest price is not always the best deal. A market that pays ₹50 more per quintal can leave you with less money once transport is counted.

Mandi Bhav solves this by showing prices from several markets side by side, letting the user enter their quantity and costs, and calculating the **net profit for each market**. The best market is highlighted automatically, and old prices are flagged so nobody sells on outdated information.

**Who it is for:** farmers, small traders, and FPOs deciding where to sell their produce.

**Status:** prototype. Prices are sample data; users type in real rates.

---

## Features

- Price list for 6 crops (wheat, paddy, onion, potato, tomato, soybean) across 7 markets
- Inputs for quantity, transport cost (₹ per quintal), mandi fee and commission (%), and your own cost
- Net profit and per-quintal profit for every market
- Best market highlighted in gold, with tie handling
- Warnings for old prices (amber) and outdated prices (red), with an adjustable limit
- Warning in the top banner when the best market's price is stale
- Light and dark mode
- Works on phones (rows turn into cards on small screens)

---

## How the Calculation Works

```
Net profit = quantity × (price − mandi fee − transport − your cost)
```

Example: 20 quintal, price ₹2,700, fee 2%, transport ₹30/qtl, own cost ₹0
→ 20 × (2,700 − 54 − 30) = **₹52,320**

---

## Tech Stack

- HTML, CSS and vanilla JavaScript (no frameworks, no build step)
- Mukta font from Google Fonts

---

## How to Run

1. Download `index.html`
2. Open it in any browser

### Host free on GitHub Pages

Repo **Settings → Pages → Deploy from branch → `main` / root**

---

## Project Structure

```
└── README.md    # this file
```

---

## Limitations

- Prices are sample data and reset when the page reloads
- Distances are fixed sample values from Lucknow
- Does not fetch live prices

## Future Improvements

- [ ] Load live prices from Agmarknet / data.gov.in
- [ ] Upload a CSV of prices
- [ ] Choose your own starting location and auto-estimate transport
- [ ] Save entries in the browser
- [ ] Hindi language option

---

## Author

Circuit breaker team - Sanchita Agrawal , Shreshtha Pandey , Mukund bajpai , Palak kurothe
statement - Mandi Application

