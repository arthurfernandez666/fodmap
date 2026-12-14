# Outil FODMAP : cahier des charges (v1)

## Objectif
Voir en un coup d'œil, sur ordinateur ou téléphone (iPhone/Android), quels aliments on peut manger, en quelle quantité, et lesquels éviter, avec une recherche simple et rapide.

## Public et ton
- Moi et mes proches, via un lien partageable, sans compte.
- Un avertissement clair mais léger : « Outil indicatif, ne remplace ni l'app Monash ni un·e diététicien·ne. »

## Notions FODMAP retenues
- **6 sous-groupes** : fructanes, GOS, lactose, excès de fructose, sorbitol, mannitol.
- **Feu tricolore par portion** (approche Monash) : vert / orange / rouge, selon la quantité.
- **3 phases** couvertes :
  - Élimination : vue générique (par défaut).
  - Réintroduction : filtre par sous-groupe.
  - Personnalisation : panneau « Mes tolérances ».
- Une aide courte qui explique les portions, l'effet cumulatif (plusieurs portions vertes d'un même FODMAP dans un repas peuvent faire un orange) et les phases.

## Modèle de données (`data/foods.json`)
```json
{
  "id": "avocat",
  "nom": "Avocat",
  "synonymes": ["avocats"],
  "categorie": "fruits",
  "emoji": "🥑",
  "niveau": 1,
  "portions": [
    { "qte": "30 g", "menage": "1/8 d'avocat", "feu": "vert",  "groupes": [] },
    { "qte": "45 g", "menage": "1/4 d'avocat", "feu": "orange", "groupes": ["sorbitol"] },
    { "qte": "80 g", "menage": "1/2 avocat",   "feu": "rouge",  "groupes": ["sorbitol"] }
  ],
  "note": "",
  "piege": false,
  "alternatives": [],
  "confiance": "haute"
}
```
- `niveau` : 1 = essentiel, 2 = courant, 3 = étendu.
- `feu` global affiché = feu de la portion standard (la première).
- `groupes` est renseigné par portion, ce qui permet de recalculer la couleur selon les tolérances.
- `confiance` : haute (largement publié) / moyenne / basse (estimation), affichée discrètement.

## Taille de la base : sélecteur sur la page
| Mode | Contenu | Volume visé |
|---|---|---|
| Essentiel | niveau 1 | ~80 |
| **Courant (défaut)** | niveaux 1 + 2 | ~200 |
| Complet | niveaux 1 + 2 + 3 (transformés, plats, boissons…) | 400+ |

## Catégories (rayons)
Légumes · Fruits · Céréales, pains & féculents · Viandes, poissons & œufs · Produits laitiers & alternatives · Légumineuses, noix & graines · Condiments, sauces & épices · Sucres & desserts · Boissons · Plats & produits transformés (niveau 3)

## Interface (mobile d'abord, style sobre)
- **Barre de recherche** fixe en haut, avec recherche floue : insensible aux accents et à la casse, tolérante aux fautes, synonymes et pluriels.
- **Puces de filtre** :
  - catégorie ;
  - feu (vert / orange / rouge) ;
  - sous-groupe ;
  - ★ favoris ;
  - ⚠️ pièges.
- **Grille de cartes** : emoji, nom, grosse pastille de couleur, portion verte max (« ✅ jusqu'à 30 g »).
- **Fiche détail** (au tap) :
  - portions avec leur feu ;
  - sous-groupes en cause ;
  - note ;
  - alternatives vertes ;
  - bouton favori.
- **Mes tolérances** : panneau de 6 interrupteurs. Si tous les sous-groupes responsables d'une portion sont tolérés, la portion passe au vert. Un badge « personnalisé » s'affiche dans ce cas.
- **Thème** clair/sombre automatique. Accessibilité : couleur + icône/texte (✅ ⚠️ ⛔), jamais la couleur seule.

## Technique
- **PWA statique** en HTML/CSS/JS natif, sans build ni dépendance.
- `manifest.webmanifest` + `service-worker.js` : installable et **hors ligne**.
- Préférences (favoris, tolérances, mode de base) dans `localStorage`, sur l'appareil.
- Hébergement : **GitHub Pages** (dépôt Git à initialiser ici).

## Données : sources et limites
- Pas de base FODMAP ouverte : la base est constituée à partir de sources publiques (fiches et blog Monash, littérature scientifique, guides de diététicien·nes).
- Chaque entrée a un niveau de confiance. Les niveaux 1 et 2 sont prioritaires en qualité. Le niveau 3 contient plus d'estimations, ce qui est signalé dans l'interface.

## Hors périmètre v1
Journal de symptômes, comptes utilisateurs, synchronisation entre appareils, scan de codes-barres.
