# Assistant Pokopia

Index des **43 préférences d'aménagement** de *Pokémon Pokopia* : pour chacune, les objets
qui la satisfont et les Pokémon qui l'apprécient — et l'inverse, qui est la question qu'on
se pose vraiment en jeu : « quels objets poser dans l'enclos de ces quatre-là ? »

Tout est embarqué (données et 1 593 vignettes) : l'application ne fait aucune requête
réseau, sur le web comme en version bureau.

## Les vues

| Vue | Ce qu'elle répond |
| --- | --- |
| **Accueil** (`/`) | Le tableau de bord : une **recherche globale** qui mène directement à la bonne fiche — un objet ouvre la sienne, un Pokémon la sienne, une préférence ouvre l'index positionné dessus —, une **barre de progression par ville** (« 42/73 logés ») dès le premier habitat enregistré, et **trois cartes d'entrée** — composer (ou reprendre) un habitat, le catalogue des objets, la construction —, chacune avec ce qu'elle couvre en chiffres. Au-delà de cinq résultats, un lien mène au catalogue ou au Pokédex filtré (`?q=`). |
| **Préférences** (`/preferences`) | Les 43 cartes dépliables. La recherche accepte le français et l'anglais, et remonte au-dessus de la grille la **recherche inversée** : un objet coche souvent plusieurs préférences, c'est ce croisement qui décide de le fabriquer. |
| **Habitat** (`/habitat`) | Des habitats nommés, enregistrés, de un à quatre colocataires, avec le **goût préféré** de chacun — le survol d'un colocataire liste les aliments qui l'ont. En tête, le **lot minimal**, déplié par défaut : le plus petit ensemble d'objets qui coche toutes les préférences du groupe. Leurs préférences se cumulent, et chaque objet est classé d'abord par le **nombre de colocataires** qu'il satisfait, ensuite par le nombre de préférences cochées : un objet « 3 Pokémon » vaut mieux que trois objets séparés — un tri à part reclasse sur les seules préférences, croissant ou décroissant. Les vignettes y sont **nues** — le sprite et ses badges, rien d'autre : le survol donne le nom, le type et les préférences cochées avec, pour chacune, le colocataire qui y tient. Un curseur règle leur taille de 32 à 128 px, et une case éteint les deux compteurs sous l'image pour ne garder que les silhouettes. Deux filtres — **catégorie d'objet** et préférence —, dépliés par défaut sous un bouton « Filtres » qui les replie et dit combien sont actifs, plus le décompte Repos / Décoration / Jouet du confort « exceptionnel ». Le sélecteur filtre les candidats **par ville** et **par spécialité**, et sait en proposer un (« Suggestion colocataire »). |
| **Villes** (`/villes`) | Les 366 Pokémon rangés par région de l'île, et de quoi **les réattribuer** — un ou plusieurs à la fois. Aucune source ne publie la ville d'origine : 287 rattachements sont relevés en jeu, les 79 autres sont **déduits** de l'habitat idéal et le disent. |
| **Objets** (`/objets`) | Le catalogue des 714 objets, filtrable par **catégorie de meuble**, catégorie de confort et **personnalisation**, triable par nom, préférences ou nombre de Pokémon contentés. Un pinceau sous la vignette marque ce que Smearguru peut repeindre. |
| **Méthodes** (`/methodes`) | Les 882 méthodes de fabrication du jeu, à **cocher** quand on les connaît : un compteur (« 212 / 882 connues ») et le filtre **À trouver** disent ce qu'il reste, et chaque ligne dit **où l'obtenir** — la boutique du PC de telle ville à tel niveau, son offre du jour, les remous scintillants, un palier du Pokédex, l'histoire, l'Expansion Pass. Filtrée sur la boutique d'une ville, la liste se range par niveau. La fiche d'un objet porte la même case. Coches gardées dans `pokopia:methodes`, avec export / import. |
| **Pokédex** (`/pokedex`) | Les 366 Pokémon, filtrables par habitat, **type** et **spécialité**, triables par numéro, nom ou nombre de préférences. Chaque fiche donne ses préférences, ses objets les plus utiles et les Pokémon aux **goûts les plus proches dans sa ville** — le bon réflexe avant de composer un enclos. |
| **Construction** (`/construction`) | Des simulations pour préparer un chantier. La première, le **générateur de formes**, dessine bloc par bloc sur une grille un cercle, une ellipse, un carré, un rectangle, un losange ou une étoile (de 3 à 12 branches) — contour fin, contour continu (étanche) ou plein, épaisseur réglable — avec le **nombre de blocs** à prévoir et le détail rangée par rangée. Les réglages sont dans l'URL (`?sim=formes&forme=cercle&l=21&mode=fin`) ; un ancien lien sans `sim` est redirigé vers le bon générateur. Le **générateur d'habitat** (`?sim=habitat`) dit si une maison de largeur × longueur donnée sera reconnue par le jeu — intérieur de 2 × 2 à 9 × 10, d'après Game8 et Serebii —, avec la surface (entière et hors bordure — sans la rangée qui longe les murs), l'emprise, les blocs de mur, et le tableau de toutes les tailles acceptées. Le **générateur d'escalier** (`?sim=escalier`) trace de profil un escalier d'un dénivelé donné — profondeur de marche, palier, plein ou marches seules — avec sa longueur au sol et le nombre de blocs ; il suppose un bloc de haut par marche, faute de source sur ce que le personnage franchit. Le **plan personnalisé** (`?sim=plan`) est une grille carrée de 4 à 64 de côté, à remplir à la main — case par case ou en ligne avec un pinceau de 1 à 5 cases, ou en carré (contour ou plein), pour poser ou effacer —, avec le compte des blocs, un historique (Ctrl+Z), et deux boutons pour pivoter le plan d'un quart de tour, habitats compris. L'outil **Dupliquer** copie une forme d'un clic (ou une zone au rectangle), habitats compris, puis la colle autant de fois que voulu — pivotable, et à la gomme pour effacer cette forme. L'outil **Habitat** remplit un enclos existant, ou en dessine un d'un geste (murs et habitat d'un coup), et marque son intérieur comme maison s'il respecte les règles — fermé, rectangulaire, de 2 × 2 à 9 × 10 —, dit pourquoi sinon, et signale un habitat dont on a cassé le mur depuis. Le plan en cours est gardé à chaque tracé (`pokopia:plan`) ; on peut aussi **enregistrer des plans nommés** pour les rouvrir plus tard (`pokopia:plans`), et les exporter ou importer en JSON comme les habitats. |
| **Tendances** (`/tendances`) | Les séances photo de Starmilly (DLC Déclic Déco). On choisit le **thème** donné en jeu — Charisme, Beauté, Mignon, Intelligence, Robustesse — et trois colonnes côte à côte, chacune avec son défilement, disent ce qui rapporte une étoile : les **accessoires** à faire porter, les **objets** à poser sur la scène, les **papiers peints** du sol. Une recherche filtre les trois à la fois ; un objet ou un papier peint connu mène à sa fiche. Thème et recherche sont dans l'URL (`?theme=cute&q=lit`). La tendance de la semaine est tirée au hasard pour chaque joueur : il n'y a pas de calendrier à montrer. |

L'index et le catalogue acceptent `?q=` comme point d'entrée (`/preferences?q=lampe`,
`/objets?q=lit`), ce dont se sert l'accueil ; le catalogue accepte en plus
`?personnalisation=repeignable`.
Deux fiches complètent l'ensemble : `/pokedex/:nom` et `/objet/:nom` (« j'ai ce plan de
fabrication, à qui sert-il ? »).

### Les habitats enregistrés

L'onglet Habitat a quatre états, tous lisibles dans l'URL :

| URL | Vue |
| --- | --- |
| `/habitat` | la liste des habitats enregistrés |
| `/habitat?nouveau=1` | le sélecteur, pour en composer un (1 à 4 Pokémon) |
| `/habitat?habitat=<id>` | un habitat enregistré, et les objets à y poser |
| `/habitat?pokemon=A,B` | un **groupe libre**, non enregistré mais partageable par lien |
| `/habitat?nouveau=1&ville=<cle>` | le sélecteur, candidats filtrés sur une ville — ce que visent les barres de l'accueil |

Un habitat est stocké dans le `localStorage` (`pokopia:habitats`) sous la forme minimale
« un nom, un à quatre Pokémon » : tout le reste — préférences, objets, avertissements — se
recalcule à l'ouverture, donc un habitat enregistré aujourd'hui reste juste si les listes
de Serebii bougent demain.

Le sélecteur masque par défaut les Pokémon **qui vivent déjà quelque part** (bascule
« Sans habitat seulement », active dès qu'un habitat existe), et affiche sous les autres le
nom de leur habitat. Un Pokémon n'appartient qu'à un seul habitat à la fois. Les candidats
se filtrent aussi par **ville** et par **spécialité** — on compose souvent un enclos pour le
travail qu'il rendra sur l'île ; un Pokémon déjà choisi reste visible même s'il n'y répond
pas, et les compteurs par ville suivent le filtre de spécialité.

**Bouldeneu (le Pokémon ordinaire, pas le Professeur) ne vit que sur l'Île-Nuage** : le
Banc près de buissons ne l'attire que là, et l'Île-Nuage est une partie à part, dont seuls
le Pokédex et les recettes reviennent. `ILE_NUAGE_UNIQUEMENT`, dans `src/data/index.js`,
le marque : il reste au Pokédex, avec une mention « Île-Nuage uniquement » sur sa vignette
et sa fiche, mais sort de tout ce qui touche aux villes et aux enclos (sélecteur, voisins
de goût, vue Villes, décomptes de logés). Il passe pour cela par `logeable`, comme les
trois légendaires ci-dessous.

**Kyogre, Lugia et Ho-Oh sont les seuls qu'aucun enclos ne peut accueillir** : ils ne
vivent pas avec les autres Pokémon. Rien dans les données ne les distingue — ils ont leurs
préférences comme les autres —, c'est donc `NON_LOGEABLES`, dans `src/data/index.js`, qui
le dit. Ils ne paraissent jamais parmi les candidats du sélecteur, ni dans les voisins de
goût d'une fiche, et leur propre fiche remplace « Composer un habitat » par une mention ;
le décompte « N Pokémon sur M n'en ont pas encore » les exclut des deux côtés, sans quoi il
ne tomberait jamais à zéro.

Le groupe libre existe pour les liens venant des fiches (« Composer un habitat ») et
s'enregistre en un clic.

**Exporter / importer.** Le bouton du même nom, dans la liste, affiche les habitats au format JSON :
à copier quelque part, et à recoller pour les restaurer — ici, ou dans une autre
installation. L'import **ajoute** sans jamais écraser : un identifiant déjà présent est
ignoré. C'est le seul moyen d'emporter ses habitats, puisqu'ils vivent dans le
`localStorage` d'une origine précise et ne suivent ni un vidage des données du site, ni un
changement de navigateur, ni le passage de la version web à l'exe.

**Compatibilité.** Un groupe affiche un taux de 0 à 100 %, calculé comme la **moyenne du
recouvrement des préférences paire par paire** (communes ÷ réunies). L'intersection de tout
le groupe serait un mauvais indicateur — à quatre elle est presque toujours vide, et le
score resterait à zéro sans rien distinguer. Le taux apparaît là où il sert :

- pendant la composition, sur **chaque vignette candidate** — ce que deviendrait le taux si
  on l'ajoutait — et sur le panier pour le groupe en cours ; une bascule trie les 366
  Pokémon par compatibilité ;
- en tête de l'habitat, avec les préférences que **tout** le groupe apprécie ;
- sur les cartes de la liste.

Le taux ne dit rien de l'habitat idéal : deux Pokémon à 90 % peuvent être l'un Chaud et
l'autre Froid, ce qu'un enclos ne peut pas satisfaire. C'est l'avertissement d'habitat,
séparé, qui s'en charge.

### Les villes

Deux états, tous deux lisibles dans l'URL : `/villes` montre les six régions les unes sous
les autres, `/villes?ville=<cle>` n'en montre qu'une — c'est le lien que portent les fiches
Pokémon. Les clés sont `terrassec`, `grisemer`, `collinangle`, `flotiles`, `ville-nouvelle`
et `fonds-bulleux`.

L'île compte **six régions**, dans l'ordre où elle se découvre :

| Ville | Ce qu'on y trouve |
| --- | --- |
| **Terrassec** | la région de départ : terrasses cultivées, plein soleil |
| **Grisemer** | le port gris et ses épaves, à l'est de Terrassec |
| **Collinangle** | les collines minières — cuivre, calcaire, galeries froides |
| **Flotîles-Millefeux** | les îles reliées par des ponts, autour de la tour en ruine |
| **Ville-Nouvelle** | le terrain libre : **renommable**, c'est la ville du joueur |
| **Fonds Bulleux** | le bassin du DLC, et son Pokédex de 52 entrées |

**Aucune source ne publie la ville d'origine des Pokémon.** La table de Serebii ne porte que
numéro, nom et spécialité ; Pokébip donne les types ; les guides de zones décrivent les
régions sans lister leurs habitants. Le rattachement a donc trois provenances, et l'app ne
présente jamais une déduction comme un fait :

| Provenance | Ce que c'est | Entrées |
| --- | --- | --- |
| `liste` | `src/data/villes.json` — relevé en jeu, fait autorité | 235 |
| `dex` | le Pokédex lui-même : le bassin **est** Fonds Bulleux | 52 |
| `habitat` | déduction maison, depuis l'habitat idéal — porte la mention « déduit » | 79 |

La déduction n'est pas un remplissage arbitraire : chaque ville a un climat, et c'est ce
climat que le jeu appelle « habitat idéal ». C'est le repli des Pokémon que la liste ne
couvre pas encore :

| Ville | Habitats du repli | Effectif réel |
| --- | --- | --- |
| Terrassec | Lumineux | 73 |
| Grisemer | Sombre, Humide | 69 |
| Collinangle | Sec, Froid | 66 |
| Flotîles-Millefeux | Chaud | 67 |
| Ville-Nouvelle | *(Pokédex événement)* | 39 |
| Fonds Bulleux | *(Pokédex bassin)* | 52 |

La colonne de droite n'est pas celle du repli : la liste corrige les deux tiers des
rattachements, et c'est ce qui rééquilibre l'île — le repli seul mettait 134 Pokémon à
Grisemer contre 29 à Collinangle.

Les **79 déductions restantes** se concentrent à Grisemer (36 sur 69) puis à Terrassec (21
sur 73) ; Ville-Nouvelle et Fonds Bulleux n'en portent aucune. C'est là qu'il reste à
vérifier, et la page les marque une par une : la mention « déduit » sous une vignette veut
dire « personne n'a encore confirmé celle-là ».

**Réattribution.** C'est ce que la déduction rend nécessaire : « Réattribuer des Pokémon »
fait passer la grille en mode sélection — une vignette se coche au lieu d'ouvrir sa fiche —
et la barre d'actions envoie la sélection ailleurs, d'un coup. Les Pokémon déplacés portent
la mention « réattribué ».

Le stockage (`pokopia:villes`) ne retient que les **écarts**, jamais la ville entière d'un
Pokémon qui suit déjà la déduction. C'est ce qui fait que remplir `villes.json` plus tard
corrigera d'un coup tout ce qui n'a pas été touché à la main, sans écraser les corrections
du joueur. Le nom donné à Ville-Nouvelle vit à part, dans `pokopia:villes:noms`.

Comme les habitats, tout cela vit dans le `localStorage` d'une origine précise : le bouton
**Exporter / importer** de la page Villes est le seul moyen de l'emporter. Une différence avec les
habitats : l'import **corrige** ce qui est déjà là — la réattribution la plus récente gagne,
puisque c'est une correction, pas un ajout.

**Remplir `villes.json`.** `scripts/importer-villes.mjs` lit une liste écrite à la main : une
ville en titre, ses Pokémon dessous, en français ou en anglais.

```sh
node scripts/importer-villes.mjs --deduites > villes.txt   # le point de départ, à corriger
node scripts/importer-villes.mjs villes.txt                # lit, compare, n'écrit rien
node scripts/importer-villes.mjs villes.txt --ecrire       # applique
```

Il imprime ce qui corrige la déduction, ce qui reste déduit, les noms non reconnus et les
Pokémon cités deux fois. Une liste **partielle** est utile telle quelle : ce qu'elle ne
couvre pas continue d'être déduit.

### Suivre la progression

L'accueil et la liste des habitats portent **une barre par ville** — « 42/73 logés » — dès
qu'un premier habitat est enregistré. Rien de nouveau n'est stocké pour elle : un Pokémon
est logé s'il figure dans un habitat, et sa ville est celle du rattachement, réattributions comprises. Les deux vivent
déjà dans le `localStorage`, chacun derrière son store partagé, donc les barres bougent
d'elles-mêmes dès qu'on compose un enclos ou qu'on déplace un Pokémon.

Kyogre, Lugia et Ho-Oh ne comptent d'aucun côté, comme le décompte de la vue habitat : la
somme des six villes fait **363**, pas 366 — sans quoi la leur n'atteindrait jamais son total.

Chaque barre mène au sélecteur avec ses candidats filtrés sur la ville
(`/habitat?nouveau=1&ville=terrassec`) : c'est là que se règle ce qu'elle signale.

Le bloc ne paraît pas tant qu'aucun habitat n'existe — six barres à zéro se liraient comme
une grille de cases à remplir.

Les deux pages l'affichent différemment, parce qu'elles n'ont pas la même largeur utile :
trois colonnes sur deux rangs sur l'accueil, **les six villes d'un seul rang** en tête de la
liste des habitats, où la ligne se lit comme une règle graduée. La liste tait aussi le total
du bloc : son chapeau annonce déjà combien de Pokémon n'ont pas encore de place, et deux
comptes voisins qui disent la même chose à l'envers se lisent mal.

### Suggestion de colocataire

Le sélecteur d'habitat sait désigner **le Pokémon qui irait le mieux** au groupe en cours, et
dire pourquoi. Le classement est cet ordre-là, et il compte :

1. **le même habitat idéal** — un enclos n'en satisfait qu'un, donc un Pokémon du mauvais
   habitat serait un mauvais conseil quelle que soit sa compatibilité ;
2. **la compatibilité** — le vrai « match », le recouvrement des préférences ;
3. **la ville**, qui départage à score égal.

Il porte sur la liste **affichée** : la ville filtrée, « sans habitat seulement » et la
recherche valent aussi pour la suggestion. « Suivant » descend le classement — huit
propositions — sans réorganiser les 366 vignettes sous les yeux, contrairement au tri par
compatibilité. Le bouton est éteint tant qu'aucun Pokémon n'est choisi : il n'y a rien à
comparer.

### Les catégories d'objet

Le jeu ne fournit qu'une catégorie de confort (Repos, Décoration, Jouet, Route), qui ne dit
pas si un « Repos » est un lit ou une chaise. `src/data/categories.js` déduit donc du nom
anglais douze catégories de meuble :

| Catégorie | Objets | Notes |
| --- | --- | --- |
| Lit | 22 | |
| Chaise | 37 | chaises, tabourets, bancs, sièges |
| Canapé | 11 | |
| Table | 18 | tables et bureaux |
| Commode | 46 | tout ce qui range : armoires, étagères, coffres, caisses |
| Lumière | 46 | lampes, lampadaires, lanternes, bougies |
| Écran | 12 | |
| Meuble divers | 31 | mobilier utilitaire : sanitaire, cuisine, électroménager, cheminées, fontaines, miroirs |
| Plante | 12 | plantes en pot, jardinières, couronnes |
| Décoration | 213 | le reste des objets meublants |
| Fossile | 22 | **décochée par défaut** |
| Ressource | 244 | matériaux, peintures, revêtements, disques — **décochée par défaut** |

Deux catégories ne viennent pas d'un mot-clé mais d'une absence : `ressource` regroupe ce
qui n'a **pas** de catégorie de confort et n'a été reconnu comme aucun meuble. L'ordre des
règles compte donc — une quinzaine de tables et de bureaux n'ont pas de catégorie de
confort et seraient devenus des « ressources » sur ce seul critère.

Une règle par mot-clé se trompe en silence : `node scripts/auditer-categories.mjs --tout`
imprime le classement complet, à relire quand les données changent.

### La personnalisation, et la palette unique

La question qu'on se pose en jeu — « quelles couleurs pour ce meuble ? » — est mal posée :
**la palette ne dépend pas de l'objet.** Le jeu a dix-huit couleurs, les mêmes partout. Ce
qui change d'un objet à l'autre, c'est seulement ce que Smearguru accepte d'y toucher, et
la fiche objet le dit avant de dérouler la palette :

| État | Objets | Ce que le jeu permet |
| --- | --- | --- |
| Repeignable | 40 | les 18 couleurs |
| Peinture et motifs | 26 | les 18 couleurs, plus un imprimé sur les parties en tissu |
| Motifs seulement | 5 | l'imprimé, pas la couleur |
| Non personnalisable | 50 | rien |
| *non documenté* | 593 | *absence de donnée, pas une impossibilité* |

Huit couleurs se ramassent — un Pokémon de spécialité Broyage écrase une baie et en tire la
peinture, avec parfois du blanc ou du noir en second tirage, les deux seules teintes
qu'aucune baie ne rend en principal. Les dix autres se mélangent, et la fiche donne la
recette de chacune. Un ballon de peinture lancé sur un objet déjà posé fait la même chose
sans avoir à le ramasser.

Les valeurs hexadécimales de `src/data/couleurs.js` ne sont pas choisies à l'œil : ce sont
les couleurs dominantes des dix-huit pastilles de Serebii, relevées une fois au pixel. D'où
le « gris » qui tire sur le bleu et le « beige » sur l'olive — ce sont les siennes.

**Ce qui est relevé, et ce qui manque.** Une seule page de Serebii porte l'information : la
table des meubles, dont la dernière colonne vaut « Paint », « Pattern », les deux ou « No
change possible ». Ni la liste des objets ni celle des kits de construction n'ont cette
colonne, et 593 de nos 714 entrées — matériaux, revêtements, fossiles, disques — n'y sont
donc pas. `personnalisation.json` ne porte pas de clé pour elles, plutôt qu'un « aucune »
qu'on ne pourrait pas justifier ; la fiche et le filtre disent « non documenté ».

Les motifs, eux, ne sont pas repris : Serebii les publie en images, sans nom.

```sh
node scripts/importer-serebii-personnalisation.mjs            # télécharge, compare, n'écrit rien
node scripts/importer-serebii-personnalisation.mjs --ecrire   # applique
```

### Les quatre Pokédex, et pourquoi le numéro seul ne suffit pas

Pokopia tient **quatre Pokédex, chacun numéroté à partir de #001** :

| Pokédex | Entrées | Source |
| --- | --- | --- |
| principal | 307 (300 espèces + formes) | `availablepokemon.shtml` |
| bassin — DLC Bubbly Basin | 52 | `basinpokedex.shtml` |
| declic — DLC Dazzling Decorations (« Déclic Déco ») | 20 | `dazzlingpokedex.shtml` |
| événement | 14 | `eventpokedex.shtml` |

Un numéro seul est donc ambigu : **Onix est #030 du principal, Mamanbo #030 du bassin**. Les
données d'origine fusionnaient les trois en une table unique, ce qui produisait 56 numéros
portés par deux Pokémon sans rapport, et un tri qui intercalait les uns entre les autres.

`scripts/importer-serebii-dex.mjs` rétablit le champ `dex` et fait autorité sur les
numéros ; l'affichage préfixe ceux qui ne sont pas du principal (« Bassin #030 »,
« Déclic #004 », « Événement #001 ») et le tri passe par le Pokédex avant le numéro.

```sh
node scripts/importer-serebii-dex.mjs            # télécharge, compare, n'écrit rien
node scripts/importer-serebii-dex.mjs --ecrire   # applique
```

Il signale les numéros partagés qui subsistent : neuf, tous légitimes — ce sont des formes
d'une même espèce (Sancoki et Sancoki Mer Est, les trois Nigirigon…). Le seul trou du
Pokédex principal est **#047, Métamorph**, qui n'a aucune préférence chez Serebii puisqu'il
est le personnage joueur.

### Types et spécialités

`scripts/importer-pokebip.mjs` complète `pokemon.json` avec le numéro Pokopia, les types et
la **spécialité** — le travail que le Pokémon accomplit sur l'île (Fertilisation,
Combustion, Coupe de bois…), depuis le
[Pokédex Pokopia de Pokébip](https://www.pokebip.com/page/jeux-video/pokemon-pokopia/pokedex).

```sh
node scripts/importer-pokebip.mjs            # télécharge, compare, n'écrit rien
node scripts/importer-pokebip.mjs --ecrire   # applique
```

L'appariement se fait sur le nom français, et les formes héritent de leur espèce
(« Sancoki (Mer Est) » suit « Sancoki »).

**Pokébip ne couvre que le Pokédex principal**, soit 288 de nos 366 entrées : les 52 du
bassin, les 7 événementiels et 19 formes ou surnoms (Professeur Bouldeneu, Motisma Enceinte,
Ronflex moussu…) restent sans type, et l'affichage saute la mention. Le script imprime la
liste des non-appariés.

**Les spécialités manquantes viennent de Serebii**, dont les quatre Pokédex portent une
colonne « Specialty ». Les noms anglais sont traduits d'après la
[liste de Pokékalos](https://www.pokekalos.fr/jeux/switch2/pokopia/specialites.html), qui
donne les deux côte à côte — d'où Nettoyage (*Scrub*, propre au bassin), Gloutonnerie
(Ronflex moussu), DJ (Motisma Enceinte), Luminescence (Peakychu) ou Tendances (Starmilly).

```sh
node scripts/importer-serebii-specialites.mjs            # télécharge, compare, n'écrit rien
node scripts/importer-serebii-specialites.mjs --ecrire   # applique
```

Pokébip garde la main : ce script **ne remplit que les trous** et imprime les désaccords
sans y toucher — huit au dernier relevé. Pour six d'entre eux (Dedenne, Noctunoir,
Farigiraf, Sonistrelle, Persian, Grodoudou), [Pokedexia](https://pokedexia.com/fr/pokedex/dedenne/pokemon-pokopia)
donne raison à Pokébip contre Serebii. Les deux autres sont vérifiés en jeu : Bouldeneu
porte l'Expertise (Serebii : Fertilisation, Désordre), Torgamord Broyage et Aplanissement
(Serebii : Coupe de bois, Aplanissement ; Pokedexia : Coupe de bois). Au bassin, Délestin
(Rangement, Téléportation) et Khélocrok (Coupe de bois) ont été vérifiés en jeu aussi, où
Pokedexia se trompait. Seule exception, un
héritage fautif de l'appariement Pokébip, corrigé : Peakychu portait l'Électrification de
Pikachu au lieu de la Luminescence. **Ho-Oh, Kyogre, Lugia et Magicarpe** n'ont pas de
spécialité : les trois légendaires ne vivent pas avec les autres (cf. `NON_LOGEABLES`), et
Magicarpe n'en a pas en jeu. À lancer après `importer-pokebip.mjs`, qui réintroduirait l'erreur
sur Peakychu.

**Ce script ne fait pas autorité sur les numéros** — `importer-serebii-dex.mjs` s'en charge,
et doit passer après lui. Pokébip porte d'ailleurs une coquille sur ce point : Riolu et
Lucario y sont tous deux en #180, puis la liste saute à #182 ; Serebii donne #180 et #181,
sans trou.

### Les icônes du jeu

Les spécialités et les villes portent **les icônes du jeu**, découpées dans des captures
d'écran rangées dans `assets/` : sur chaque ligne de texte, l'icône est le dernier bloc à
droite, détaché du libellé par un espace plus large qu'entre deux lettres ; le fond gris
est rendu transparent par remplissage depuis les bords, pour que l'icône tienne aussi en
thème sombre. L'icône de **Ville-Nouvelle** vient de la ligne « Gigny-sur-Palette » — le
nom que le joueur lui a donné.

Une spécialité trouve son icône par son nom français sans accents (« Coupe de bois » →
`coupe-de-bois.webp`), une ville par sa clé (`flotiles.webp`) : cf. `src/data/images.js`.
`Icones.jsx` les enveloppe dans un `<svg>` de 1em, si bien que les règles
`… svg { font-size }` des feuilles de style les dimensionnent comme les icônes au trait ;
dans les boutons de filtre, `.icone-jeu` les grossit, une illustration devenant illisible à
la taille d'un trait. L'onglet « Villes » de l'en-tête garde son icône dessinée.

### Les goûts

Chaque Pokémon préfère un goût — **sucré, épicé, acide, amer ou sec**. C'est l'autre moitié
du confort, à côté des objets qu'on pose : lui offrir un aliment de ce goût fait monter son
amitié et son niveau de confort bien plus vite que n'importe quel autre. La vue habitat
l'affiche sous chaque colocataire, avec sa teinte et son icône ; **les aliments qui l'ont**
sont dans l'infobulle du colocataire, sur deux colonnes — dans la fiche elle-même, une
douzaine d'images chargeait trop une ligne qui n'en demande qu'une.

```sh
node scripts/importer-gouts.mjs            # télécharge, croise, n'écrit rien
node scripts/importer-gouts.mjs --ecrire   # applique
```

**Serebii ne publie pas cette donnée** : sa page `flavors.shtml` ne range que les aliments,
et sa page `favorites.shtml` — d'où viennent nos 43 préférences — ne porte aucun Pokémon.
Le script s'appuie donc sur deux wikis de joueurs, et les croise pour cette raison même :

| Source | Rôle |
| --- | --- |
| `pokopiaguide.com` | primaire — le Pokédex de base, les 52 du bassin, les fiches des événementiels |
| `wikipokopia.com` | contre-épreuve, et rattrapage d'une quinzaine d'entrées absentes de la première |

Au dernier relevé, **289 Pokémon figuraient dans les deux sources sans une seule
divergence**, pour une couverture de 361 sur 366. Les cinq restants — Jirachi, Ténéfix,
Ronflex moussu, Peakychu et le Professeur Bouldeneu — n'ont de goût nulle part : le champ
est alors absent, et l'affichage saute la mention. Le script imprime les désaccords, les
rattrapages et les manquants à chaque exécution.

**Les aliments** viennent, eux, de Serebii : sa page `flavors.shtml` range 48 aliments par
goût (de 8 pour l'acide et le sec à 12 pour le sucré). La section « sans goût » — baies Mepo
et Prine, plats « simples » — est écartée, aucun Pokémon n'y étant sensible.

```sh
node scripts/importer-aliments.mjs            # télécharge, compare, n'écrit rien
node scripts/importer-aliments.mjs --ecrire   # écrit aliments.json et les images manquantes
```

Les images arrivent en PNG de 160 px ; elles sont gardées en WebP de 72 px, comme les
objets, et le script liste celles qui restent à convertir. Les baies, le Super Bonbon et le
Lait Meumeu portent leur nom officiel ; **les autres noms français sont une traduction
maison**, écrite dans le script.

### Les méthodes

La boutique du PC finit par ne plus proposer que des méthodes déjà connues, et le jeu ne dit
jamais combien il en reste : c'est la question à laquelle répond la page Méthodes.

**Les données.** `scripts/importer-serebii-methodes.mjs` lit `crafting.shtml` de Serebii —
une section par famille, une ligne par méthode avec ses ingrédients et sa colonne
« Locations » — et prend le nom français chez Pokékalos, comme le catalogue ; celui du
catalogue prime quand la méthode y a son objet. La colonne Locations est saisie à la main
(« Shop - Bleak Beach Lv. 2 », « Sparkly Skylands », « Regsiter 240 Pokémon ») :
`scripts/lib/methodes.mjs` la range en sept types — boutique (ville, niveau, lot), offre du
jour, remous, palier du Pokédex, histoire, Expansion Pass, autre — et garde toujours le texte
d'origine, que l'infobulle affiche. Ce qu'il ne reconnaît pas tombe dans « autre » et est
imprimé à l'import. Une ligne inachevée de Serebii (« C », sans image ni ingrédient) est
écartée.

Les 418 méthodes dont l'objet est au catalogue reprennent son sprite et mènent à sa fiche ;
les 464 autres — blocs, murs, sols, constructions — ont leur image de Serebii dans
`sprites/methodes/`, au même format. Les ingrédients sont importés, pas encore affichés.

**Les coches.** Elles ne gardent que des noms anglais. Un nom que `methodes.json` ne connaît
plus est conservé — une mise à jour de Serebii peut renommer une ligne — mais pas compté.
L'import **ajoute** et n'efface jamais rien.

```sh
node scripts/importer-serebii-methodes.mjs            # télécharge, compare, n'écrit rien
node scripts/importer-serebii-methodes.mjs --ecrire   # écrit le JSON et télécharge les images manquantes (PNG)
```

Les PNG téléchargés se convertissent en webp de 72 px, centrés sur fond transparent, avant
d'être commités ; le script dit combien il en reste.

### Les tendances

`scripts/importer-serebii-tendances.mjs` lit les cinq pages `trend/<thème>.shtml` de Serebii
et n'en garde que trois sections : accessoires, objets, papiers peints. Chaque image y porte
son nom en `alt`, ce qui apparie nom et vignette sans dépendre de la mise en page. Chaque
entrée est rattachée, dans l'ordre, à un objet du catalogue, à une méthode sans objet
(papiers peints surtout), sinon reste « hors catalogue » : les accessoires et le décor naturel
(rochers, haies, herbes hautes). Celles-ci prennent leur nom français chez Pokékalos — qui ne
liste que le nom de base des variantes : « (bleu) », « (extérieur) » sont alors traduits par
nous et marqués d'un astérisque — et leur vignette chez Serebii, convertie par **ffmpeg** en
webp de 72 px dans `sprites/tendances/`. Une dizaine de noms n'ont aucun relevé et restent
en anglais.

Les listes valent pour l'objet **sans peinture ni motif** : repeint, il peut entrer dans un
thème de plus, jamais en sortir. Cadres, autocollants, expressions, peintures et motifs sont
publiés par Serebii mais pas encore repris.

```sh
node scripts/importer-serebii-tendances.mjs            # télécharge, compare, n'écrit rien
node scripts/importer-serebii-tendances.mjs --ecrire   # écrit tendances.json et les vignettes manquantes
```

### Le lot minimal

Un objet posé dans l'enclos compte pour chaque colocataire qui l'apprécie : une préférence
n'a besoin d'être cochée qu'une fois pour l'être pour tout le groupe. La question « que
fabriquer ? » est donc une **couverture d'ensemble**, et `lotMinimal` (`src/data/index.js`)
la résout **exactement**, pas au glouton — cinq préférences par Pokémon en font vingt au plus
pour un groupe, ce qu'un parcours en profondeur élagué traite en quelques millisecondes. Sur
400 groupes de quatre tirés au hasard, il fait mieux que le glouton dans 251 cas, jamais
moins bien, et il lui faut de 4 à 8 objets, le plus souvent 5.

- Il est **déplié par défaut** : c'est la réponse qu'on vient chercher. Replié, il tient
  en une ligne (« 6 objets pour les 15 préférences ») ; déplié ou non, il le reste d'un
  habitat à l'autre, comme les réglages de la grille.
- Un curseur fixe sa **taille**, de la taille minimale à 12 objets, 6 par défaut. Au-delà
  du minimum, `completerLot` ajoute une **réserve**, séparée par un trait : les objets qui
  cochent une deuxième fois les préférences qui ne l'étaient qu'une fois — le gain décroît
  à chaque doublon, pour que la réserve s'étale plutôt que d'empiler —, qui contentent le
  plus de colocataires, et qui apportent le repos, la décoration ou le jouet manquant. La
  phrase dit combien de préférences sont alors couvertes deux fois : c'est ce qui protège
  d'un plan qu'on n'a pas.
- Le lot **ignore les filtres** : une préférence décochée reste une préférence du groupe.
- Fossiles et ressources en sont exclus, sauf pour une préférence que rien d'autre ne coche
  — mieux vaut un minerai dans le lot qu'une préférence à découvert.
- À taille égale, le lot qui contente le plus de colocataires l'emporte, comme dans le tri
  « Utilité ».
- Le lot ne cherche pas l'habitat « exceptionnel » : la phrase qui l'accompagne dit s'il
  manque un repos, une décoration ou un jouet.

## La charte

Lavande pour la marque et les objets, vert pour les Pokémon. Par-dessus, **quarante-sept
couleurs sémantiques** portent le sens là où il y en a un :

| Famille | Où | Exemple |
| --- | --- | --- |
| 18 types | pastilles de la fiche Pokémon | Feu orangé, Eau bleu, Plante vert |
| 6 habitats idéaux | sous chaque Pokémon, filtres du Pokédex, liseré des cartes d'habitat | Lumineux ambre, Humide bleu, Chaud rouge |
| 12 catégories de meuble | sous chaque objet, bascules de la vue habitat, fiche objet | Lumière ambre, Lit violet, Plante vert |
| 6 villes | titre et liseré de chaque section, bascules, ville sous un Pokémon | Terrassec vert, Grisemer ardoise, Collinangle cuivre |
| 5 goûts | sous chaque colocataire de la vue habitat | Sucré rose, Épicé rouge, Amer vert |

Elles sont écrites **une seule fois**, en HSL, et empruntent leur luminosité à deux
variables — `--lum` pour l'encre, `--lum-fond` pour l'aplat. Le thème sombre ne redéfinit
que ces deux-là et les trente-six teintes suivent : deux jeux complets écrits à la main
auraient divergé à la première retouche.

Une même luminosité HSL ne donne pas le même contraste d'une teinte à l'autre : à 34 %, un
jaune ou un vert est bien plus clair à l'œil qu'un bleu. Treize teintes (Électrik, Lumineux,
Acide, Lumière…) retranchent donc quelques points en thème clair, via `--clair` (1 % en
clair, 0 en sombre), et Dragon en ajoute un en sombre via `--sombre`. Chaque écart est celui
qui amène l'encre à **4,5:1** sur le pire des fonds où elle paraît — papier, surfaces, fond
des vignettes, son propre aplat —, dans les deux thèmes.

Les teintes sont déclarées sur `:root` **et** sur `.bulle-objet` : une propriété
personnalisée se résout là où elle est déclarée, puis se transmet déjà calculée. Sans la
seconde déclaration, le `--lum` sombre que l'infobulle se donne ne changeait rien, et une
catégorie restait en violet foncé sur le fond sombre de la bulle.

L'illustration de l'accueil (`src/assets/accueil-pokopia.webp`) est un visuel du jeu,
recadré sur les personnages et converti en WebP. Elle est **embarquée**, pas liée : le CSP
de la coquille Tauri n'autorise que `img-src 'self' data: blob:`, donc une URL distante
n'afficherait rien dans l'exe — et l'application ne fait aucune requête réseau. Il en va de
même pour l'illustration de Starmilly sur la page Tendances (`src/assets/starmilly.webp`,
l'artwork officiel repris de Pokékalos, qui présente la page et annonce le thème choisi).

Une frise de **60 Pokémon** tirés au sort traverse l'accueil sous l'en-tête, vers la gauche
(`components/BandeDefilante.jsx`) — il y en avait une seconde en pied de page, qui
disputait l'attention au contenu. La boucle est
sans couture parce que la piste contient **deux fois** le même tirage et se déplace
d'exactement la moitié de sa largeur. Elle ne s'arrête pas au survol — seule la vignette
visée se détache — mais se fige sous `prefers-reduced-motion`.

L'accueil occupe **au moins un écran** : `.accueil-ecran` fait au minimum la hauteur du
viewport moins l'en-tête, mesuré par un `ResizeObserver` plutôt que figé. Le contenu part
d'une marge fixe, jamais d'un centrage vertical : centré, il remontait d'un bloc — champ de
recherche compris — à la première lettre tapée.

La frise est un enfant direct de cette colonne pleine largeur, **jamais du `.wrap`
centré** : c'est ce qui lui évite la ruse du `100vw`, laquelle ignore la barre de
défilement verticale et finit par provoquer une barre horizontale dès que la page s'allonge.

Les icônes sont dans `src/components/Icones.jsx`, dessinées à la main en SVG inline —
Poké Ball, feuille, maison, soleil, lune, goutte, dune, flamme, flocon, lit, chaise,
canapé, table, commode, lampe, écran, robinet, plante, étoile, os, rondin, et une par
ville : terrasses, ancre, collines, pont suspendu, bâtiments, bulles. Ni police
d'icônes ni bibliothèque : tout doit rester embarqué, exe compris. Chacune hérite de
`currentColor` et se dimensionne en `em`, donc elle prend la couleur et la taille de son
texte — c'est ce qui fait que l'onglet actif, une bascule allumée ou une pastille de type
colorent leur icône sans une règle de plus.

## Développement

```sh
npm install
npm run dev            # http://localhost:5191
npm test               # tests des scripts et des modules purs (node --test)
npm run build          # build web (base /assistant-pokopia/ pour GitHub Pages)
npm run desktop:dev    # coquille Tauri
npm run desktop:build  # exe autonome (--no-bundle)
```

> **Tester sans détruire ses habitats.** Le serveur écoute aussi sur
> **http://127.0.0.1:5191** — pour le navigateur, c'est une **autre origine**, donc un autre
> `localStorage`. On y crée et supprime des habitats de test sans toucher à ceux enregistrés
> sur `localhost`. À utiliser systématiquement pour essayer la création, l'import ou la
> suppression.

## Les données

`src/data/` contient les fichiers plats et les vignettes :

| Fichier | Contenu |
| --- | --- |
| `preferences.json` | les 43 préférences : `slug`, nom anglais, nom français, objets, Pokémon |
| `objets.json` | 714 objets : nom anglais, traduction, catégorie en jeu, clé de sprite |
| `pokemon.json` | 366 Pokémon : nom anglais, nom français, numéro Pokopia, habitat, clé de sprite, types et spécialités (cf. « Types et spécialités »), goût préféré (cf. « Les goûts ») |
| `personnalisation.json` | ce que Smearguru peut changer sur 121 meubles : peinture, motif, les deux ou rien (cf. « La personnalisation ») |
| `villes.json` | la ville d'origine de chaque Pokémon — **vide par défaut**, aucune source ne la publie (cf. « Les villes ») |
| `aliments.json` | 48 aliments : nom anglais, nom français, goût, clé de sprite (cf. « Les goûts ») |
| `sprites/objets/`, `sprites/pokemon/` | 1 100 vignettes WebP de 72 px |
| `methodes.json` | 882 méthodes de fabrication : nom anglais, nom français, famille, objet du catalogue, sources, ingrédients (cf. « Les méthodes ») |
| `sprites/aliments/` | 48 vignettes WebP de 72 px |
| `sprites/methodes/` | 464 vignettes WebP de 72 px, pour les méthodes sans objet au catalogue |
| `tendances.json` | les 5 thèmes de tendance et, pour chacun, accessoires, objets et papiers peints (cf. « Les tendances ») |
| `sprites/tendances/` | 186 vignettes WebP de 72 px : accessoires et décor absents du catalogue |
| `sprites/specialites/`, `sprites/villes/` | les icônes du jeu : 32 spécialités, 6 villes (cf. « Les icônes du jeu ») |

Ils sont **extraits** de l'artifact d'origine (« Pokopia — Index des préférences ») par
`scripts/extraire-artifact.mjs`, qui vérifie au passage qu'aucune entrée ne manque d'image,
de traduction, de numéro ni d'habitat :

```sh
node scripts/extraire-artifact.mjs <artifact.html>              # audit seul
node scripts/extraire-artifact.mjs <artifact.html> src/data     # audit + réécriture
```

`src/data/index.js` inverse les relations une fois à l'import (objet → préférences,
Pokémon → préférences) : l'index affiche jusqu'à 3 000 vignettes déplié, et la vue habitat
recroise quatre Pokémon à chaque frappe.

### Ce qui est officiel, et ce qui ne l'est pas

Les noms de préférences et de Pokémon sont les libellés officiels français. **Les noms
d'objets en français sont une traduction maison** : aucune source ne les publie. Le nom
anglais est conservé sous chaque vignette — c'est lui qui permet de retrouver l'objet sur
les guides communautaires.

**La ville d'origine d'un Pokémon n'est publiée nulle part non plus**, et contrairement aux
noms d'objets elle change ce que la page affiche : d'où la déduction assumée, la provenance
indiquée partout, et la réattribution (cf. « Les villes »). Les noms des six régions, eux,
sont les libellés officiels français.

Sources : [Serebii](https://www.serebii.net/pokemonpokopia/favorites.shtml) pour les listes,
icônes, catégories et habitats (section signalée comme en cours de complétion), ainsi que
pour la [personnalisation des meubles](https://www.serebii.net/pokemonpokopia/furniture.shtml)
et la [palette](https://www.serebii.net/pokemonpokopia/paint.shtml), et les
[aliments par goût](https://www.serebii.net/pokemonpokopia/flavors.shtml) ;
[Joenesteam](https://www.joenesteam.fr/pokopia-preferences-exceptionnel/) pour les noms
français des préférences ;
[Pokébip](https://www.pokebip.com/page/jeux-video/pokemon-pokopia/pokedex) pour les numéros,
les types et les spécialités ; [PokoAtlas](https://pokoatlas.fr/guides/zones) pour les noms
et le caractère des six régions — mais aucune de ces sources ne dit **quel Pokémon habite
quelle ville**.

## Distribution

- **Web** : GitHub Pages, via `.github/workflows/deploy.yml` à chaque push sur `main`.
- **Bureau** : `git tag v1.0.1 && git push --tags` déclenche `release.yml`, qui publie
  `Assistant-Pokopia-<version>.exe` — un exécutable autonome, tel que
  [Le Grenier](https://github.com/BlueFox71/le-grenier) l'attend.
- **Rapport de mise à jour** : avant le tag, réécrire `RELEASE_NOTES.md` (première ligne
  `<!-- version: X.Y.Z -->`, égale à `package.json`). `release.yml` le pose comme notes de
  la release, que Le Grenier affiche dans la section « Actualités » de la fiche.
