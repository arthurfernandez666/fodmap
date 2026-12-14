# FODMAP — que puis-je manger ?

Petite appli web (PWA) pour voir en un coup d'œil quels aliments sont pauvres ou riches en FODMAP, **avec les portions**. Elle s'installe sur iPhone et Android et fonctionne hors ligne.

> Outil indicatif, basé sur des sources publiques. Il ne remplace ni l'[app Monash FODMAP](https://www.monashfodmap.com/) ni un·e diététicien·ne.

📄 Documentation complète du projet (démarche, choix, guide d'utilisation) : [docs/DOCUMENTATION.md](docs/DOCUMENTATION.md) · [PDF](docs/DOCUMENTATION.pdf). Pour régénérer le PDF : `python3 tools/md_to_pdf.py docs/DOCUMENTATION.md`.

## Fonctionnalités
- Recherche tolérante aux fautes, aux accents et aux synonymes.
- Feu tricolore par aliment : ✅ OK, ⚠️ Limité (portion max indiquée), ⛔ À éviter.
- Fiche détaillée : portions, sous-groupes FODMAP en cause, notes, alternatives.
- Filtres : catégorie, couleur, sous-groupe, ★ favoris, ⚠️ pièges.
- Base en 3 tailles : Essentiel (~100), **Courant (~200, par défaut)**, Complet (~490).
- « Mes tolérances » : cochez les sous-groupes tolérés et les couleurs s'adaptent.
- Les préférences (favoris, tolérances) restent sur l'appareil. Pas de compte, pas de serveur.

## Lancer en local
```bash
python3 -m http.server 8765
```
Puis ouvrir http://localhost:8765.

## Modifier les aliments
Les données sont dans `data/niveau-1.txt` (Essentiel), `niveau-2.txt` (Courant) et `niveau-3.txt` (Complet). Le format est décrit en tête de `niveau-1.txt`. Une ligne correspond à un aliment :

```
Avocat | 🥑 | 30 g (1/8 avocat)=v ; 80 g (1/2 avocat)=r:sor | syn: avocats | note: … | alt: Concombre | ?
```

Après une modification, lancez le vérificateur :
```bash
python3 tools/check_data.py
```

Pensez aussi à incrémenter `VERSION` dans `service-worker.js` pour que les appareils déjà installés récupèrent la mise à jour.

## Déployer sur GitHub Pages
1. Créer un dépôt sur GitHub (public, ou privé avec un compte payant), puis y pousser ce dossier.
2. Dans le dépôt : **Settings → Pages → Build and deployment → Deploy from a branch**, choisir `main` et `/ (root)`.
3. Le site est publié à l'adresse `https://<utilisateur>.github.io/<depot>/`.

## Installer sur un téléphone
- **iPhone** : ouvrir le lien dans Safari, bouton Partager, puis « Sur l'écran d'accueil ».
- **Android** : ouvrir le lien dans Chrome, menu ⋮, puis « Installer l'application ».

## Sources
- Monash University, [feux tricolores](https://monashfodmap.com/blog/traffic-light-system/) et [importance des portions](https://monashfodmap.com/blog/serving-size-and-fodmaps-why-it-so-important/)
- Varney et al., 2017, [*FODMAPs: food composition, defining cutoff values and international application*](https://pubmed.ncbi.nlm.nih.gov/28244665/)

Chaque aliment porte un niveau de confiance : `?` signifie confiance moyenne, `??` signifie estimation à vérifier.
