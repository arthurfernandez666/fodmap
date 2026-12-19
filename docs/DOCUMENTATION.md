# FODMAP — documentation du projet

**Application en ligne :** https://arthurfernandez666.github.io/fodmap/
**Code source :** https://github.com/arthurfernandez666/fodmap
**Date :** décembre 2026

---

## 1. En bref

FODMAP est une petite application web qui montre d'un coup d'œil si un aliment est pauvre ou riche en FODMAP, et en quelle quantité on peut le manger. Elle fonctionne sur ordinateur et sur téléphone (iPhone et Android). On peut l'installer sur l'écran d'accueil, et elle marche ensuite sans connexion.

Ce document raconte comment le projet a été mené :

- ce qui a été demandé ;
- les questions posées, les options proposées et les choix retenus ;
- la démarche suivie ;
- ce qui a été construit ;
- comment utiliser et faire évoluer l'application.

---

## 2. La demande initiale

> Créer un outil qui affiche efficacement les aliments selon la classification FODMAP, pour savoir en un coup d'œil, avec une recherche facile si besoin, ce qu'on peut manger, ce qu'on ne peut pas manger et ce qu'il faut éviter.

La demande précisait trois étapes :

1. **Se renseigner** sur le régime FODMAP et sur les classifications pertinentes.
2. **Réfléchir à la présentation** des aliments : comment les regrouper et les rendre faciles à trouver.
3. **Réfléchir à l'accès**, pour qu'on puisse utiliser l'outil sur ordinateur comme sur iPhone ou Android.

Elle demandait aussi de poser des questions et de prendre le temps de bien réfléchir avant de construire.

---

## 3. La démarche

### 3.1 Recherche sur le régime FODMAP

**FODMAP** veut dire *Fermentable Oligo-, Di-, Monosaccharides And Polyols*. Ce sont des glucides courts, mal absorbés par l'intestin grêle, qui fermentent dans le côlon. Le régime pauvre en FODMAP a été mis au point par l'université Monash (Australie) pour le syndrome de l'intestin irritable. Monash reste la référence : son application recense le plus grand nombre d'aliments testés en laboratoire.

La recherche a fait ressortir quatre points qui ont orienté toute la conception :

| Constat | Conséquence pour l'outil |
|---|---|
| Il y a **6 sous-groupes** : fructanes, GOS, lactose, excès de fructose, sorbitol, mannitol | Chaque aliment indique quels sous-groupes posent problème |
| **La portion compte plus que l'aliment** : l'avocat est vert à 30 g et rouge à 80 g (sorbitol) | Un feu tricolore *par portion* plutôt qu'une simple liste « autorisé / interdit » |
| Le régime se fait en **3 phases** : élimination, réintroduction, personnalisation | Une vue standard, un filtre par sous-groupe et un réglage « Mes tolérances » |
| **Aucune base FODMAP ouverte** n'existe : celle de Monash est propriétaire | Base constituée à partir de sources publiques, avec un niveau de confiance par aliment et un avertissement clair |

On a aussi retenu **l'effet cumulatif** : plusieurs portions vertes d'aliments qui contiennent le même FODMAP, dans un même repas, peuvent s'additionner. Il est expliqué dans l'aide de l'application.

### 3.2 Réflexion sur l'organisation des aliments

- **La recherche d'abord**, car c'est l'usage principal sur téléphone, au supermarché ou au restaurant. Elle est tolérante aux fautes, aux accents, aux pluriels et aux synonymes.
- **Des catégories qui suivent les rayons** : légumes, fruits, féculents, protéines, produits laitiers, légumineuses et noix, condiments, sucres, boissons, plats.
- **Une lecture immédiate** : une carte par aliment, avec une couleur bien visible et la portion maximale affichée directement.
- **Des filtres** par couleur, par sous-groupe, pour les favoris et pour les « pièges » (FODMAP cachés, comme l'ail des sauces ou le sorbitol des chewing-gums).
- **Des alternatives** proposées pour les aliments rouges, par exemple « oignon → partie verte de la ciboule ».

### 3.3 Réflexion sur l'accès

| Option | Avantages | Inconvénients |
|---|---|---|
| **PWA** (site web installable) hébergée gratuitement | Un seul code pour tous les appareils, installable, marche hors ligne, gratuit, pas d'App Store | Installation un peu cachée sur iPhone |
| Page publiée sur claude.ai (artifact) | Immédiat, rien à héberger | Pas de vrai hors ligne, dépend de claude.ai |
| Application native (stores) | Meilleure intégration mobile | Compte développeur Apple payant, validation des stores : disproportionné ici |

**La recommandation était une PWA statique**, c'est-à-dire sans serveur ni compte utilisateur.

---

## 4. Questions posées et choix retenus

Les choix retenus sont marqués ✅.

### 4.1 Premier échange : le cadrage

**À qui s'adresse l'outil ?**

| Option proposée | Choix |
|---|---|
| Moi et quelques proches : lien partageable, sans compte (recommandé) | ✅ |
| Moi uniquement | |
| Public : n'importe qui avec le lien | |

**Quelle phase du régime couvrir ?**

| Option proposée | Choix |
|---|---|
| Toutes les phases : vue standard et mode « mes tolérances » (recommandé) | ✅ |
| Élimination seulement | |
| Réintroduction et personnalisation | |

**Quel niveau de détail par aliment ?**

| Option proposée | Choix |
|---|---|
| Feu de couleur et portions, avec le détail au toucher (recommandé) | ✅ |
| Feu simple, sans portions | |
| Très détaillé : sources, notes, alternatives, pièges | |

**Comment accéder à l'outil ?**

| Option proposée | Choix |
|---|---|
| PWA hébergée : installable, hors ligne, gratuite (recommandé) | ✅ |
| Page claude.ai (artifact) | |
| Les deux : prototype puis PWA | |

### 4.2 Deuxième échange : le contenu et la forme

**Combien d'aliments dans la première version ?**

| Option proposée | Choix |
|---|---|
| Environ 200 aliments essentiels (recommandé) | |
| Environ 80 incontournables | |
| Plus de 400, exhaustif | |
| **Réponse libre : les trois, avec un sélecteur sur la page et la base de 200 aliments par défaut** | ✅ |

**Quelles fonctionnalités en plus ?** (plusieurs choix possibles)

| Option proposée | Choix |
|---|---|
| Mes tolérances | voir 4.3 |
| Favoris | ✅ |
| Alternatives et pièges | ✅ |
| Journal de symptômes | ✗ (reporté) |

**Avez-vous un compte pour héberger l'application ?**

| Option proposée | Choix |
|---|---|
| Oui, GitHub | ✅ |
| Non ou je ne sais pas | |
| Autre hébergeur | |

**Quel style visuel ?**

| Option proposée | Choix |
|---|---|
| Sobre et lisible : thème clair ou sombre automatique, pensé d'abord pour le mobile (recommandé) | ✅ |
| Coloré et ludique | |
| Tableau dense | |

### 4.3 Troisième échange : lever une contradiction

La réponse « toutes les phases » supposait le mode « Mes tolérances », qui n'avait pas été coché parmi les fonctionnalités. La question a donc été reposée.

| Option proposée | Choix |
|---|---|
| Oui, l'inclure, en réglage optionnel (recommandé) | ✅ |
| Non, plus tard | |

### 4.4 Pendant la mise en ligne

| Question | Options | Choix |
|---|---|---|
| Quelle identité Git utiliser pour les commits ? | Adresse « noreply » de GitHub, ou adresse e-mail professionnelle | ✅ Adresse professionnelle, configurée pour ce dépôt seulement |
| Connecter Claude au compte GitHub ? | Installer l'outil `gh`, puis connexion par l'utilisateur dans son navigateur | ✅ Oui |

### 4.5 Cahier des charges

Toutes ces décisions ont été rassemblées dans [`SPEC.md`](../SPEC.md) avant de commencer à coder, puis validées (« Oui, construis-la »).

---

## 5. Ce qui a été réalisé

### 5.1 Architecture

C'est une application **100 % statique** : du HTML, du CSS et du JavaScript, sans framework, sans dépendance et sans étape de compilation. Elle est hébergée gratuitement sur GitHub Pages.

```
fodmap/
├── index.html            Structure de la page
├── styles.css            Mise en forme (clair / sombre, mobile d'abord)
├── app.js                Logique : lecture des données, recherche, filtres, fiches
├── service-worker.js     Cache hors ligne
├── manifest.webmanifest  Rend l'application installable
├── data/
│   ├── niveau-1.txt      Base Essentiel  (100 aliments)
│   ├── niveau-2.txt      + Courant       (104 aliments, 204 au total)
│   └── niveau-3.txt      + Complet       (286 aliments, 490 au total)
├── icons/                Icônes (feu tricolore)
├── tools/
│   ├── check_data.py     Vérifie les fichiers de données
│   └── make_icons.py     Génère les icônes PNG
├── docs/                 Cette documentation
├── SPEC.md               Cahier des charges
└── README.md             Mode d'emploi technique
```

### 5.2 Les données

Les aliments sont rangés dans des **fichiers texte lisibles**, à raison d'une ligne par aliment. Ils restent faciles à corriger sans connaissances techniques.

```
Avocat | 🥑 | 30 g (1/8 avocat)=v ; 80 g (1/2 avocat)=r:sor | syn: avocats | alt: Concombre | ?
```

| Élément | Signification |
|---|---|
| `30 g (1/8 avocat)=v` | Une portion : quantité, mesure ménagère, puis feu (`v` vert, `o` orange, `r` rouge) |
| `:sor` | Sous-groupe en cause : `fru` fructanes, `gos` GOS, `lac` lactose, `fx` excès de fructose, `sor` sorbitol, `man` mannitol |
| `syn:` | Synonymes utilisés par la recherche |
| `note:` | Information utile |
| `alt:` | Alternatives pauvres en FODMAP |
| `!` | Aliment « piège » |
| `?` / `??` | Confiance moyenne / simple estimation |
| `@ fruits` | Change la catégorie des lignes qui suivent |

La base vient de sources publiques (publications et blog Monash, littérature scientifique, guides de diététiciens), complétées par les connaissances générales de Claude. **Les fiches incertaines sont signalées** dans l'application. La base Complète en contient nettement plus que les deux autres.

### 5.3 Comment la couleur est calculée

La couleur d'un aliment dépend de ses portions :

- **✅ OK** : toutes les portions indiquées sont vertes. L'appli affiche « À volonté » ou « OK · 75 g ».
- **⚠️ Limité** : la première portion est verte, les suivantes ne le sont pas. L'appli affiche « Max 30 g ». Une première portion orange donne « Petite quantité ».
- **⛔ À éviter** : même la plus petite portion est rouge. L'appli affiche les sous-groupes en cause.

Avec **« Mes tolérances »**, une portion passe au vert si *tous* les sous-groupes qui la rendent orange ou rouge sont cochés comme tolérés. Elle est alors marquée « perso ».

### 5.4 La recherche

La recherche ignore les accents, les majuscules et la ponctuation, et fonctionne au singulier comme au pluriel. Elle accepte une ou deux fautes de frappe selon la longueur du mot, et parcourt les noms comme les synonymes. Les résultats sont classés par pertinence : correspondance exacte, puis début de mot, puis faute légère. Si un aliment n'existe que dans une base plus large, l'appli le signale (« 2 autres résultats dans la base Complète — Afficher »).

### 5.5 Hors ligne et installation

- Le **manifeste** et les **icônes** permettent d'installer l'application sur l'écran d'accueil.
- Le **service worker** garde en cache l'application et les données. Il essaie d'abord le réseau pour obtenir la dernière version. S'il n'a pas de réponse en 2,5 secondes, ou hors connexion, il sert la copie en cache.
- Les **préférences** (base choisie, favoris, tolérances) sont enregistrées sur l'appareil (`localStorage`). Il n'y a ni compte ni serveur, et aucune donnée personnelle ne quitte le téléphone.

### 5.6 Tests et ajustements

L'application a été testée dans un navigateur, en taille mobile (375 × 812) et en taille ordinateur, en thème clair et en thème sombre. Ces tests ont conduit à plusieurs corrections :

| Constat pendant les tests | Correction |
|---|---|
| « courgete » (avec une faute) affichait « Courge butternut » avant « Courgette » | Les fautes de frappe sont notées selon leur gravité |
| Sur mobile, l'en-tête occupait près de la moitié de l'écran | En-tête fixe qui replie les filtres quand on fait défiler la liste vers le bas, et les réaffiche quand on remonte |
| Un premier essai de repli créait des sauts d'affichage | Hauteur de l'en-tête fixée, sans animation |
| Texte orange et vert peu lisible en thème clair | Couleurs assombries pour un meilleur contraste |
| Avec le premier cache, une mise à jour n'apparaissait qu'à la deuxième ouverture | Stratégie « réseau d'abord » avec délai court |
| Les alternatives qui contiennent une virgule, comme « Lentilles (conserve, rincées) », étaient mal lues | Lecture corrigée, dans l'appli comme dans le vérificateur |
| L'asa-fœtida était rangée dans les légumes | Déplacée dans les condiments |
| Les liens directs vers une fiche (`#miel`) ne s'ouvraient pas | Prise en charge ajoutée |

Les fonctions suivantes ont aussi été vérifiées : les filtres (17 pièges et 7 aliments contenant du lactose dans la base Courant), le sélecteur de base (100 / 204 / 490), le basculement des tolérances (l'avocat passe au vert « perso » avec le sorbitol coché), la fermeture des fiches avec le bouton retour, et la mise en cache des 12 fichiers pour l'usage hors ligne.

### 5.7 Mise en ligne

1. Création du dépôt Git local et premier commit (« Première version de la PWA FODMAP »).
2. Installation de l'outil GitHub en ligne de commande (`gh`) avec Homebrew.
3. Connexion au compte GitHub par l'utilisateur, dans son navigateur, avec un code à usage unique.
4. Envoi du code vers `github.com/arthurfernandez666/fodmap` (dépôt public).
5. Activation de GitHub Pages sur la branche `main`, puis vérification que le site et les données répondent.

---

## 6. Guide d'utilisation

### 6.1 Ouvrir et installer

- **Sur ordinateur** : ouvrir https://arthurfernandez666.github.io/fodmap/.
- **Sur iPhone** : ouvrir le lien dans **Safari**, toucher le bouton **Partager**, puis **« Sur l'écran d'accueil »**.
- **Sur Android** : ouvrir le lien dans **Chrome**, menu **⋮**, puis **« Installer l'application »**.

Après une première ouverture avec du réseau, l'application fonctionne **hors ligne**.

### 6.2 L'écran principal

De haut en bas :

1. **Barre de recherche** : taper un aliment, même avec une faute (« brocolis », « courgete », « oeuf »).
2. **Sélecteur de base** :
   - *Essentiel* : les aliments du quotidien ;
   - *Courant* : la base recommandée, affichée par défaut ;
   - *Complet* : ajoute les plats et produits transformés, avec davantage d'estimations.
3. **Filtres rapides** : ✅ OK, ⚠️ Limité, ⛔ À éviter, ★ Favoris, ⚠️ Pièges, et un menu **Sous-groupe** pour n'afficher que les aliments contenant, par exemple, du lactose.
4. **Catégories** : Légumes, Fruits, Céréales… avec le nombre d'aliments dans chacune.
5. **La liste** : une carte par aliment, avec la couleur sur le bord gauche et un résumé (« À volonté », « Max 30 g », « À éviter · fructanes »).

En faisant défiler la liste vers le bas, les filtres se replient pour laisser plus de place. Ils réapparaissent dès qu'on remonte.

### 6.3 La fiche d'un aliment

Toucher une carte ouvre sa fiche :

- **le verdict** en couleur ;
- **les portions**, chacune avec sa couleur et les sous-groupes en cause ;
- **⚠️ Piège** : un encadré si l'aliment est une source cachée de FODMAP ;
- **À savoir** : une note pratique, par exemple « les tiges de brocoli sont plus riches en fructose » ;
- **Alternatives** : toucher une alternative ouvre directement sa fiche ;
- **☆ / ★** pour ajouter ou retirer l'aliment des favoris ;
- **le niveau de confiance** de la donnée et la base dont l'aliment fait partie.

Chaque fiche a sa propre adresse, comme `…/fodmap/#avocat`, qu'on peut envoyer à quelqu'un. Le bouton retour du téléphone ferme la fiche.

### 6.4 Mes tolérances (phase de personnalisation)

Après la réintroduction, ouvrir **⚙️ Mes tolérances** et cocher les sous-groupes qu'on tolère. Les aliments qui ne posaient problème qu'à cause de ces sous-groupes passent au vert, avec la mention « perso ». Dans les fiches, la couleur d'origine reste affichée barrée. Le bouton « Tout décocher » revient à la vue standard.

### 6.5 Conseils d'usage selon la phase

| Phase | Comment utiliser l'outil |
|---|---|
| Élimination (2 à 6 semaines) | Filtre ✅ OK, et respect des portions maximales des aliments ⚠️ |
| Réintroduction | Menu **Sous-groupe** pour trouver les aliments qui contiennent le FODMAP testé |
| Personnalisation | **Mes tolérances** pour adapter les couleurs à ce qu'on supporte |

> ⚠️ Outil indicatif. Il ne remplace ni l'application Monash FODMAP ni l'accompagnement d'un·e diététicien·ne.

---

## 7. Faire évoluer l'application

### Corriger ou ajouter un aliment

1. Modifier la ligne voulue dans `data/niveau-1.txt`, `niveau-2.txt` ou `niveau-3.txt`. Le format est rappelé en tête de `niveau-1.txt`.
2. Vérifier les données :
   ```bash
   python3 tools/check_data.py
   ```
3. Incrémenter `VERSION` dans `service-worker.js` (par exemple `fodmap-v2`).
4. Publier :
   ```bash
   git commit -am "Corrige la fiche avocat" && git push
   ```

Le site est mis à jour en une à deux minutes. Les téléphones récupèrent la nouvelle version à leur prochaine ouverture avec du réseau.

Il suffit aussi de demander à Claude, dans ce projet, de corriger un aliment : il modifie le fichier, vérifie, commite et publie.

### Tester en local

```bash
python3 -m http.server 8765
```

Puis ouvrir http://localhost:8765.

---

## 8. Limites et pistes

**Limites actuelles**

- Les données ne viennent pas de la base officielle Monash. Il est conseillé de vérifier les fiches marquées « confiance moyenne » ou « estimation ».
- L'effet cumulatif d'un repas est expliqué dans l'aide, mais pas calculé.
- Les préférences ne se synchronisent pas d'un appareil à l'autre.

**Pistes pour une version suivante**

- Journal des repas et des symptômes pendant la réintroduction (écarté de la première version).
- Composition d'un repas, avec le cumul des FODMAP par sous-groupe.
- Scan de codes-barres pour les produits industriels.
- Relecture de la base par un·e diététicien·ne.

---

## 9. Sources

- Monash University, [comprendre les feux tricolores](https://monashfodmap.com/blog/traffic-light-system/)
- Monash University, [comment les feux sont déterminés](https://monashfodmap.com/blog/how-traffic-lights-are-determined/)
- Monash University, [importance des portions](https://monashfodmap.com/blog/serving-size-and-fodmaps-why-it-so-important/)
- Monash University, [où trouve-t-on les FODMAP](https://www.monashfodmap.com/about-fodmap-and-ibs/high-and-low-fodmap-foods/)
- Varney J. et al., 2017, [*FODMAPs: food composition, defining cutoff values and international application*](https://pubmed.ncbi.nlm.nih.gov/28244665/), Journal of Gastroenterology and Hepatology

---

## 10. Licence, contribution et page du projet

Pour que l'outil puisse être réutilisé et amélioré par d'autres, le projet a été ouvert.

| Question | Options proposées | Choix |
|---|---|---|
| Quelle licence libre ? | MIT pour le code + CC BY-SA pour les données ; MIT pour tout ; GPL-3.0 + CC BY-SA | ✅ MIT pour tout |
| Que faire en plus pour que l'outil soit trouvé et utilisé ? | Réglages du dépôt ; captures d'écran ; guide de contribution ; balises de partage dans l'appli | ✅ Réglages du dépôt, captures d'écran, guide de contribution |

Ce qui a été ajouté :

- **`LICENSE`** : licence MIT. Le code et les données sont libres d'usage, de modification et de redistribution, à condition de conserver la mention de copyright.
- **`README.md` (français) et `README.en.md` (anglais)** : présentation, captures d'écran, installation, données, contribution et section pour les développeurs. Les deux pages renvoient l'une vers l'autre. La version anglaise précise que l'interface est pour l'instant en français.
- **`CONTRIBUTING.md`** (français et anglais) : comment signaler une correction ou modifier les données, et les règles à respecter (citer ses sources, ne pas copier de contenu protégé).
- **Un formulaire « Corriger ou ajouter un aliment »** dans les issues GitHub, pour que n'importe qui puisse proposer une correction sans connaître Git.
- **Les réglages du dépôt** : description, lien vers l'application et sujets (fodmap, ibs, pwa…), pour que le projet ressorte dans les recherches GitHub.

En préparant les captures, le classement de la recherche a encore été amélioré : « pome » affiche maintenant « Pomme » en premier, une inversion de lettres (« avocta ») est reconnue, et à pertinence égale le nom le plus court passe devant. Le service worker contourne aussi le cache du navigateur, pour que les mises à jour arrivent sans délai.

---

## 11. Mode strict et recettes

### La demande

> Ajouter un interrupteur « mode strict » qui fait passer en jaune, au lieu de vert, les aliments qui ne sont OK que jusqu'à une certaine quantité. Imaginer des recettes compatibles FODMAP, sur un autre onglet de l'application, filtrables par aliment.

### Le mode strict

- Le sélecteur **Normal / Strict** se trouve sur la ligne des réglages, à côté de la taille de la base. Il est présent dans les deux onglets et mémorisé sur l'appareil.
- Mode strict activé, seuls les aliments **« à volonté »** restent verts. Un aliment vert, mais testé seulement jusqu'à une quantité donnée, devient **🟡 jaune « OK jusqu'à 75 g »**. Dans les fiches, ses portions vertes passent aussi en jaune (« OK dosé »).
- Les aliments orange et rouges ne changent pas.
- Un filtre **OK dosé** apparaît quand le mode strict est actif.
- Le mode strict se combine avec « Mes tolérances » : une portion devenue verte grâce aux tolérances passe aussi en jaune si elle n'est pas « à volonté ».

### Les recettes

- **31 recettes** réparties en six types : petit-déjeuner (5), plats (12), entrées et salades (4), desserts (4), en-cas (3), sauces et bases (3).
- **Des quantités sûres** : chaque ingrédient reste dans sa portion verte *par personne*. Par exemple, la courgette est limitée à 65 g par personne, le lait de coco à 60 ml et le chocolat noir à 30 g.
- **Des ingrédients reliés à la base** : chaque ingrédient correspond exactement à un aliment. Le vérificateur `tools/check_data.py` le contrôle, ce qui rend le filtrage par aliment fiable.

### L'ergonomie retenue

- **Deux onglets, Aliments et Recettes.** Sur mobile, ils sont en barre en bas de l'écran, à portée de pouce, comme dans les applications natives. Sur ordinateur, ils sont centrés dans la barre du haut.
- **La recherche s'adapte à l'onglet.** Dans Recettes, elle trouve aussi bien un titre qu'un ingrédient (« chocolat » donne la mousse, le brownie et les barres de céréales).
- **Trois façons de filtrer par aliment :**
  1. le menu **« Avec un aliment »**, qui liste les 79 aliments utilisés dans les recettes, avec le nombre de recettes pour chacun ;
  2. la recherche ;
  3. depuis la **fiche d'un aliment**, le bouton **« Voir les N recettes avec cet aliment »**, qui ouvre directement l'onglet Recettes filtré.
- **L'aliment choisi est surligné** dans les cartes et dans la fiche recette. Un bandeau « Recettes avec … » permet de revenir à toutes les recettes.
- **La fiche recette** indique la durée, le nombre de personnes, les ingrédients avec leur couleur et leur résumé (par exemple « Max 1/4 tasse »), les étapes et une astuce. Toucher un ingrédient ouvre sa fiche aliment.
- **Chaque recette a sa propre adresse** (`#recette-…`), qu'on peut partager.

---

## 12. Filtres cumulables et régime alimentaire

### La demande

> Rendre les filtres OK, OK dosé, Limité, À éviter, Favoris et Pièges cumulables, avec un bouton « Tout » qui les désélectionne. Remplacer l'interrupteur strict par un sélecteur Normal / Strict, et ajouter un sélecteur Tout / Piscivore / Végétarien / Végétalien (Végétarien par défaut), présents dans les deux onglets et mémorisés dans le navigateur.

### Ce qui a été fait

- **Filtres cumulables** : on peut sélectionner plusieurs filtres à la fois. La liste montre les aliments qui correspondent à au moins un d'entre eux. Le bouton **Tout**, d'un style distinct et séparé des autres, désélectionne tout ; il se resélectionne seul quand plus aucun filtre n'est actif.
- **Ligne des réglages** : Essentiel / Courant / Complet, Normal / Strict et Tout / Piscivore / Végétarien / Végétalien. Sur mobile, la base occupe une ligne, le mode et le régime partagent la suivante. Dans l'onglet Recettes, seule la taille de la base est masquée. Les réglages sont communs aux deux onglets et enregistrés dans le navigateur.
- **Classement des aliments** : chaque aliment porte un champ `régime:` dans les fichiers de données. `omnivore` signale la viande, le poisson et les fruits de mer (70 aliments), `végétarien` un autre produit animal comme le lait, l'œuf ou le miel (80 aliments) ; sans champ, l'aliment est 100 % végétal. En cas de doute sur un produit dont la recette varie (bouillon cube, tapenade, plats préparés), il est classé dans le régime le plus large. La gélatine des bonbons gélifiés et de la guimauve les classe en omnivore.
- **Recettes** : une recette convient à un régime si tous ses ingrédients y conviennent. En Végétarien, 21 recettes sur 31 sont affichées ; en Végétalien, 9.
- **Rien n'est caché sans le dire** : si une recherche ou une liste a des résultats masqués par le régime, un message l'indique avec un bouton « Afficher ».
- **Fiche aliment** : elle indique le régime de l'aliment (🌱 Végétalien, 🥚 Végétarien ou 🍖 Contient viande ou poisson).

### Mises à jour fiables

Un bug est apparu en ligne : un appareil pouvait combiner la nouvelle page avec l'ancien code gardé en cache. Le code, la feuille de style et les fichiers de données sont désormais chargés avec un numéro de version commun (`?v=N`), identique dans `index.html` et `service-worker.js`. `tools/check_data.py` vérifie que ces numéros concordent.

---

## 13. Piscivore, mode strict des recettes et nouvelles recettes

### Les demandes

> Corriger la catégorie « Viandes » qui restait affichée en mode Végétarien ; ajouter le régime Piscivore (Tout / Piscivore / Végétarien / Végétalien) ; appliquer le mode strict aux recettes ; écrire beaucoup plus de recettes.

### Ce qui a été fait

- **Catégorie Protéines** : le compteur était juste (il restait œufs, tofu et tempeh), mais le nom « Viandes » trompait. La catégorie s'appelle désormais **Protéines**, et son titre comme son icône suivent le régime : 🍗 en Tout, 🐟 en Piscivore, 🥚 en Végétarien, 🌱 « Protéines végétales » en Végétalien.
- **Piscivore** : les données distinguent maintenant `régime: omnivore` (viande, ou gélatine animale) et `régime: piscivore` (poisson ou fruits de mer, sans viande), soit 24 aliments piscivores. Le régime Piscivore affiche le poisson, les fruits de mer et tout ce qui est végétarien.
- **Mode strict des recettes** : une recette n'apparaît que si **tous** ses ingrédients sont verts « à volonté » (choix de l'utilisateur, parmi : signaler les ingrédients dosés, masquer, masquer avec message). Les tolérances personnelles sont prises en compte.
- **136 recettes** au lieu de 31. Pour que le mode strict reste utile, environ la moitié des nouvelles recettes n'utilise que des aliments « à volonté » (œufs, riz, pommes de terre, carottes, panais, poissons, viandes nature, herbes, citron, gingembre, huile infusée à l'ail…). Elles sont regroupées en tête des nouvelles recettes dans `data/recettes.txt`.

| Recettes affichées | Tout | Piscivore | Végétarien | Végétalien |
|---|---|---|---|---|
| Mode normal | 136 | 105 | 83 | 35 |
| Mode strict | 62 | 46 | 32 | 11 |

- **Mise en page mobile** : avec quatre choix, le régime occupe sa propre ligne ; Normal / Strict passe à côté de la taille de la base (ou seul sur sa ligne dans l'onglet Recettes).
