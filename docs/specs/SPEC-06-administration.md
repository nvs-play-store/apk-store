# SPEC-06 — Administration

- Espace super-admin : statistiques, utilisateurs, organisations, applications, téléchargements, messages de contact (liste, détail, réponse).
- Accès réservé aux comptes `is_super_admin` ; le premier compte d'une base vierge l'est automatiquement.
- Les appels admin envoient explicitement l'en-tête Authorization, token relu à chaque appel.
