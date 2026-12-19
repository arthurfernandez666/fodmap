<div align="center">

<img src="icons/icon.svg" width="88" alt="">

# FODMAP — what can I eat?

**Low and high FODMAP foods at a glance, with serving sizes.**
A free, open-source web app that installs on iPhone and Android and works offline.

[**➜ Open the app**](https://arthurfernandez666.github.io/fodmap/) · [Documentation (FR)](docs/DOCUMENTATION.md) · [Français](README.md)

![MIT License](https://img.shields.io/badge/license-MIT-green) ![PWA](https://img.shields.io/badge/PWA-offline-blue) ![490 foods](https://img.shields.io/badge/foods-490-orange) ![31 recipes](https://img.shields.io/badge/recipes-136-yellow) ![No dependencies](https://img.shields.io/badge/dependencies-0-lightgrey)

</div>

<p align="center">
  <img src="docs/img/liste.jpg" width="250" alt="Food list with traffic-light ratings">
  <img src="docs/img/recherche.jpg" width="250" alt="Typo-tolerant search">
  <img src="docs/img/fiche.jpg" width="250" alt="Food detail with serving sizes and alternatives">
  <img src="docs/img/recettes.jpg" width="250" alt="Recipes filtered by food">
</p>

> 🇫🇷 **The app interface and food names are currently in French**, as are the main documentation and the data files. Translations are welcome (see [Contributing](#contributing)).

## Why?

The low FODMAP diet, developed at Monash University, is recommended for irritable bowel syndrome (IBS). It quickly gets confusing: **the same food can be fine at 30 g and best avoided at 80 g**, and many food lists found online ignore serving sizes.

This app answers one simple question, at the supermarket or the restaurant: *can I eat this, and how much?*

## Features

- 🔎 **Instant search**, tolerant of typos, accents and synonyms.
- 🚦 **Traffic light for each food**: ✅ OK, ⚠️ limited (maximum serving shown), ⛔ avoid.
- 🟡 **Strict mode**: only "eat freely" foods stay green; foods that are OK only up to a given amount turn yellow, and recipes containing them are hidden.
- 🌱 **All / Pescatarian / Vegetarian / Vegan diet selector** (Vegetarian by default): hides foods and recipes that don't fit.
- 🔀 **Combinable filters**: OK, OK in moderation, Limited, Avoid, Favourites and Traps can be combined; "All" resets them.
- 🍲 **136 low FODMAP recipes** (breakfast, mains, starters, desserts, snacks, sauces), filterable by type or by food. Quantities stay within green servings per person.
- 📋 **Food details**: each serving with its rating, the FODMAP subgroups involved, tips and low FODMAP alternatives.
- 🧩 **Filters** by category, by rating and by subgroup (fructans, GOS, lactose, excess fructose, sorbitol, mannitol), plus ★ favourites and ⚠️ hidden-FODMAP "traps".
- 📚 **Three database sizes**: Essential (100 foods), Common (204, default), Complete (490, including dishes and processed foods).
- ⚙️ **My tolerances**: after the reintroduction phase, tick the subgroups you tolerate and the ratings adapt.
- 📱 **Installable and offline**. No account, no ads, no tracking: your settings stay on your device.
- 🌗 Automatic light or dark theme.

## Install on your phone

| iPhone (Safari) | Android (Chrome) |
|---|---|
| Open [the link](https://arthurfernandez666.github.io/fodmap/), tap **Share**, then **"Add to Home Screen"** | Open [the link](https://arthurfernandez666.github.io/fodmap/), menu **⋮**, then **"Install app"** |

## The data

The 490 foods are described in three easy-to-read text files: [`data/niveau-1.txt`](data/niveau-1.txt), [`niveau-2.txt`](data/niveau-2.txt) and [`niveau-3.txt`](data/niveau-3.txt). Recipes live in [`data/recettes.txt`](data/recettes.txt).

```
Avocat | 🥑 | 30 g (1/8 avocat)=v ; 80 g (1/2 avocat)=r:sor | syn: avocats | note: … | alt: … | ?
```

Each line holds the name, an emoji, servings with a rating (`v` green, `o` amber, `r` red) and the FODMAP subgroups involved, then synonyms, a note, alternatives and flags (`!` hidden FODMAP, `?` / `??` medium / low confidence).

The data was compiled from public sources (Monash University publications and blog, scientific literature). Each food has a **confidence level**, and uncertain entries are flagged in the app.

> ⚠️ **For guidance only.** This tool does not replace the [official Monash FODMAP app](https://www.monashfodmap.com/) or advice from a dietitian. This project is not affiliated with Monash University.

## Contributing

Spotted a wrong serving size? A missing food? Contributions are welcome:

- **No technical skills needed**: [report a correction](https://github.com/arthurfernandez666/fodmap/issues/new?template=correction-aliment.yml) by filling in a form.
- **With Git**: edit the line in `data/`, run `python3 tools/check_data.py`, then open a pull request.

See the [contributing guide](CONTRIBUTING.md) (French and English). Translating the interface into English is a welcome contribution.

## For developers

It is a **100% static** app: HTML, CSS and plain JavaScript, with no framework, no dependencies and no build step.

```bash
git clone https://github.com/arthurfernandez666/fodmap.git
cd fodmap
python3 -m http.server 8765        # then open http://localhost:8765
python3 tools/check_data.py        # validates the data files
```

| File | Purpose |
|---|---|
| `index.html`, `styles.css`, `app.js` | Interface and logic (search, filters, details, tolerances) |
| `service-worker.js`, `manifest.webmanifest` | Installation and offline mode |
| `data/` | The food database |
| `tools/` | Data validation, icons, documentation PDF generation |

When publishing an update, increment `VERSION` in `service-worker.js` so installed devices pick it up. The site is deployed automatically by GitHub Pages from the `main` branch.

## License

[MIT](LICENSE): you may freely use, copy, modify and redistribute both the code and the data, provided the copyright notice is kept.
