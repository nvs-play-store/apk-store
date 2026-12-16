# SPEC-05 — Catalogue, partage, SEO

- Catalogue public recherchable et paginé, pages organisation/projet/version/tag publiques.
- Métadonnées complètes sur home, catalogue, organisation, projet, version, tag, docs, CGU, contact : titre, description, canonical, Open Graph (`og:type/url/site_name/locale fr_FR`, image en **URL absolue**), Twitter Card `summary_large_image`.
- Titre projet : « Nom du projet par Nom de l'organisation - APK Store » ; version : « Nom vX.Y.Z par Organisation - APK Store ».
- Les données utilisées dans les titres sont chargées **côté serveur** : jamais de « undefined » dans une carte de partage.
- `og:image` projet = logo du projet ; organisation = logo de l'organisation ; sinon icône du site.
- Pages privées (édition, analytics) en `noindex`.
- Discord et les réseaux mettent les cartes en cache : un lien déjà partagé garde son ancienne carte.
