<div align="center">

<img src="icons/icon.svg" width="88" alt="">

# FODMAP — que puis-je manger ?

**Les aliments pauvres ou riches en FODMAP, en un coup d'œil, avec les portions.**
Application web gratuite et libre, installable sur iPhone et Android, qui fonctionne hors ligne.

[**➜ Ouvrir l'application**](https://arthurfernandez666.github.io/fodmap/) · [Documentation](docs/DOCUMENTATION.md) · [English](README.en.md)

![Licence MIT](https://img.shields.io/badge/licence-MIT-green) ![PWA](https://img.shields.io/badge/PWA-hors%20ligne-blue) ![490 aliments](https://img.shields.io/badge/aliments-490-orange) ![136 recettes](https://img.shields.io/badge/recettes-136-yellow) ![Sans dépendance](https://img.shields.io/badge/d%C3%A9pendances-0-lightgrey)

</div>

<p align="center">
  <img src="docs/img/liste.jpg" width="250" alt="Liste des aliments avec leur feu tricolore">
  <img src="docs/img/recherche.jpg" width="250" alt="Recherche tolérante aux fautes">
  <img src="docs/img/fiche.jpg" width="250" alt="Fiche d'un aliment avec portions et alternatives">
  <img src="docs/img/recettes.jpg" width="250" alt="Recettes filtrées par aliment">
</p>

## Pourquoi ?

Le régime pauvre en FODMAP, mis au point par l'université Monash, est recommandé contre le syndrome de l'intestin irritable (SII). On s'y perd vite : **un même aliment peut être autorisé à 30 g et déconseillé à 80 g**, et beaucoup de listes trouvées en ligne ignorent les portions.

Cette appli répond vite à une question simple, au supermarché comme au restaurant : *est-ce que je peux en manger, et combien ?*

## Fonctionnalités

- 🔎 **Recherche instantanée**, tolérante aux fautes, aux accents et aux synonymes (« pome », « oeuf », « brocolis »).
- 🚦 **Feu tricolore par aliment** : ✅ OK, ⚠️ limité (portion maximale indiquée), ⛔ à éviter.
- 🟡 **Mode strict** : seuls les aliments « à volonté » restent verts ; ceux qui ne sont OK que jusqu'à une certaine quantité passent en jaune, et les recettes qui en contiennent sont masquées.
- 🌱 **Régime Tout / Piscivore / Végétarien / Végétalien** (Végétarien par défaut) : masque les aliments et les recettes qui ne conviennent pas.
- 🔀 **Filtres cumulables** : OK, OK dosé, Limité, À éviter, Favoris et Pièges se combinent ; « Tout » les remet à zéro.
- 🍲 **136 recettes compatibles** (petit-déjeuner, plats, entrées, desserts, en-cas, sauces), filtrables par type ou par aliment. Les quantités restent dans les portions vertes par personne.
- 📋 **Fiche détaillée** : portions avec leur couleur, sous-groupes FODMAP en cause, conseils et alternatives.
- 🧩 **Filtres** par catégorie, par couleur et par sous-groupe (fructanes, GOS, lactose, excès de fructose, sorbitol, mannitol), plus ★ favoris et ⚠️ pièges (FODMAP cachés).
- 📚 **Trois tailles de base** : Essentiel (100 aliments), Courant (204, par défaut), Complet (490, avec les plats et produits transformés).
- ⚙️ **Mes tolérances** : après la réintroduction, cochez les sous-groupes que vous tolérez et les couleurs s'adaptent.
- 📱 **Installable et hors ligne**. Sans compte, sans publicité, sans pistage : vos réglages restent sur votre appareil.
- 🌗 Thème clair ou sombre automatique.

## Installer sur son téléphone

| iPhone (Safari) | Android (Chrome) |
|---|---|
| Ouvrir [le lien](https://arthurfernandez666.github.io/fodmap/), bouton **Partager**, puis **« Sur l'écran d'accueil »** | Ouvrir [le lien](https://arthurfernandez666.github.io/fodmap/), menu **⋮**, puis **« Installer l'application »** |

## Les données

Les 490 aliments sont décrits dans trois fichiers texte faciles à lire et à modifier : [`data/niveau-1.txt`](data/niveau-1.txt), [`niveau-2.txt`](data/niveau-2.txt) et [`niveau-3.txt`](data/niveau-3.txt). Les recettes sont dans [`data/recettes.txt`](data/recettes.txt).

```
Avocat | 🥑 | 30 g (1/8 avocat)=v ; 80 g (1/2 avocat)=r:sor | syn: avocats | note: … | alt: … | ?
```

Ils ont été constitués à partir de sources publiques (publications et blog de l'université Monash, littérature scientifique). Chaque aliment porte un **niveau de confiance**, et les fiches incertaines sont signalées dans l'appli.

> ⚠️ **Outil indicatif.** Il ne remplace ni l'[application officielle Monash FODMAP](https://www.monashfodmap.com/) ni l'accompagnement d'un·e diététicien·ne. Ce projet n'est pas affilié à l'université Monash.

## Contribuer

Une portion vous semble fausse ? Un aliment manque ? Toutes les contributions sont les bienvenues :

- **Sans compétence technique** : [signalez une correction](https://github.com/arthurfernandez666/fodmap/issues/new?template=correction-aliment.yml) en remplissant un formulaire.
- **Avec Git** : modifiez la ligne dans `data/`, lancez `python3 tools/check_data.py`, puis proposez une pull request.

Tout est expliqué dans le [guide de contribution](CONTRIBUTING.md).

## Pour les développeurs

C'est une application **100 % statique** : HTML, CSS et JavaScript natif, sans framework, sans dépendance et sans compilation.

```bash
git clone https://github.com/arthurfernandez666/fodmap.git
cd fodmap
python3 -m http.server 8765        # puis ouvrir http://localhost:8765
python3 tools/check_data.py        # vérifie les fichiers de données
```

| Fichier | Rôle |
|---|---|
| `index.html`, `styles.css`, `app.js` | L'interface et la logique (recherche, filtres, fiches, tolérances) |
| `service-worker.js`, `manifest.webmanifest` | Installation et fonctionnement hors ligne |
| `data/` | La base d'aliments |
| `tools/` | Vérification des données, icônes, génération du PDF de documentation |

Pour publier une mise à jour, incrémentez `VERSION` dans `service-worker.js` afin que les appareils déjà installés la récupèrent. Le site est déployé automatiquement par GitHub Pages depuis la branche `main`.

La [documentation complète](docs/DOCUMENTATION.md) ([PDF](docs/DOCUMENTATION.pdf)) raconte la démarche, les choix de conception et le fonctionnement détaillé.

## Licence

[MIT](LICENSE) : vous pouvez utiliser, copier, modifier et redistribuer librement le code comme les données, à condition de conserver la mention de copyright.
