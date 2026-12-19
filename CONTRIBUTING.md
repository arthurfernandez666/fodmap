# Contribuer · Contributing

[Français](#français) · [English](#english)

---

## Français

Merci de vouloir améliorer FODMAP ! La contribution la plus utile, c'est **corriger ou compléter la base d'aliments**.

### Signaler une correction (sans compétence technique)

1. Ouvrez le [formulaire de correction](https://github.com/arthurfernandez666/fodmap/issues/new?template=correction-aliment.yml). Il faut un compte GitHub gratuit.
2. Indiquez l'aliment, ce qui est faux ou manquant et, si possible, **votre source** : application Monash, article, diététicien·ne…

Pour un bug ou une idée de fonctionnalité, ouvrez une [issue classique](https://github.com/arthurfernandez666/fodmap/issues/new).

### Modifier les données vous-même

Les aliments se trouvent dans `data/` :

| Fichier | Base |
|---|---|
| `niveau-1.txt` | Essentiel : aliments du quotidien |
| `niveau-2.txt` | Courant : ajouts au niveau 1 |
| `niveau-3.txt` | Complet : plats, produits transformés, aliments rares |

Une ligne correspond à un aliment :

```
Nom | emoji | portions | syn: … | note: … | alt: … | drapeaux
```

- **Portions** : séparées par `;`, chacune au format `quantité=feu[:sous-groupes]`.
  - Feu : `v` vert, `o` orange, `r` rouge.
  - Sous-groupes : `fru` fructanes, `gos` GOS, `lac` lactose, `fx` excès de fructose, `sor` sorbitol, `man` mannitol.
  - Une portion orange ou rouge doit toujours indiquer au moins un sous-groupe.
  - Rangez les portions de la plus petite à la plus grande. `à volonté=v` signifie : pas de FODMAP à une portion normale.
- **syn:** synonymes pour la recherche · **note:** conseil · **alt:** alternatives (noms d'autres aliments de la base).
- **Drapeaux** : `!` piège (FODMAP caché), `?` confiance moyenne, `??` estimation.
- `@ categorie` change la catégorie des lignes suivantes : `legumes`, `fruits`, `feculents`, `proteines`, `laitiers`, `legumineuses`, `condiments`, `sucres`, `boissons`, `plats`.

### Ajouter une recette

Les recettes se trouvent dans `data/recettes.txt` ; le format est décrit en tête du fichier. Chaque ingrédient doit porter **le nom exact d'un aliment de la base**, ce qui permet de filtrer les recettes par aliment. Calculez les quantités pour que chaque ingrédient reste **dans sa portion verte par personne**.

Ensuite :

```bash
python3 tools/check_data.py   # doit afficher « OK »
python3 -m http.server 8765   # vérifiez dans le navigateur
```

Incrémentez `VERSION` dans `service-worker.js`, puis ouvrez une pull request en citant vos sources.

### Règles

- **Citez vos sources.** Une valeur testée par Monash prime sur une estimation. Sans source solide, ajoutez `?` ou `??`.
- Ne copiez pas de contenu protégé, comme des tableaux entiers de l'application Monash : reformulez les faits (portion, feu, sous-groupe).
- Restez simple : pas de framework ni de dépendance.
- En contribuant, vous acceptez que votre travail soit publié sous la [licence MIT](LICENSE).

---

## English

Thanks for helping improve FODMAP! The most valuable contribution is **fixing or extending the food database**.

### Report a correction (no technical skills needed)

1. Open the [correction form](https://github.com/arthurfernandez666/fodmap/issues/new?template=correction-aliment.yml). You need a free GitHub account.
2. Tell us the food, what is wrong or missing and, if possible, **your source**: Monash app, paper, dietitian…

For bugs or feature ideas, open a [regular issue](https://github.com/arthurfernandez666/fodmap/issues/new).

### Edit the data yourself

Foods live in `data/`: `niveau-1.txt` (Essential), `niveau-2.txt` (Common, added on top of level 1) and `niveau-3.txt` (Complete). One line per food:

```
Name | emoji | servings | syn: … | note: … | alt: … | flags
```

- **Servings**: separated by `;`, each one as `amount=rating[:subgroups]`.
  - Rating: `v` green, `o` amber, `r` red.
  - Subgroups: `fru` fructans, `gos` GOS, `lac` lactose, `fx` excess fructose, `sor` sorbitol, `man` mannitol.
  - An amber or red serving must name at least one subgroup.
  - List servings from smallest to largest.
- **syn:** search synonyms · **note:** tip · **alt:** alternatives (names of other foods in the database).
- **Flags**: `!` hidden FODMAP, `?` medium confidence, `??` estimate.
- `@ category` sets the category of the following lines.

Food names and notes are in French for now. Translations of the interface and data are welcome.

Recipes live in `data/recettes.txt` (format described at the top of the file). Each ingredient must use **the exact name of a food in the database**, and quantities must stay **within the green serving per person**.

Then run `python3 tools/check_data.py` (it should print "OK"), check the app locally with `python3 -m http.server 8765`, increment `VERSION` in `service-worker.js` and open a pull request citing your sources.

### Rules

- **Cite your sources.** Monash-tested values take precedence over estimates. Without a solid source, add `?` or `??`.
- Do not copy protected content, such as whole tables from the Monash app: restate the facts (serving, rating, subgroup).
- Keep it simple: no frameworks, no dependencies.
- By contributing, you agree that your work is published under the [MIT license](LICENSE).
