# QR codes dynamiques

Génère des QR codes à imprimer une seule fois. L'URL de destination reste
modifiable à tout moment sans jamais avoir à régénérer le sticker : le QR
code encode une URL de redirection stable (`/r/[slug]`), et cette route va
chercher en base l'URL cible du moment.

## Comment ça marche

- Chaque QR code créé reçoit un identifiant court (`slug`) et une URL cible,
  stockés dans Postgres.
- Le QR code imprimé encode toujours `https://ton-domaine/r/<slug>` — jamais
  l'URL cible directement.
- La route `app/r/[slug]/route.ts` fait une redirection HTTP 302 (non mise
  en cache) vers l'URL cible actuelle en base.
- Changer l'URL cible depuis l'UI ne change rien au QR code lui-même.

## Setup local

1. Récupère une base Postgres (le plus simple : un projet gratuit sur
   [Neon](https://neon.tech)).
2. Copie `.env.example` vers `.env.local` et renseigne `DATABASE_URL`.
3. Installe les dépendances et lance le serveur de dev :

   ```bash
   npm install
   npm run dev
   ```

4. Ouvre http://localhost:3000. Le schéma de base (table `qrcodes`) est créé
   automatiquement au premier appel.

## Déploiement sur Vercel

1. Pousse ce dossier sur un repo Git, puis importe-le dans Vercel.
2. Ajoute une base Postgres au projet Vercel (Storage → Postgres, ou branche
   un projet Neon existant) : la variable `DATABASE_URL` doit être définie
   dans les Environment Variables du projet Vercel.
3. Définis aussi `NEXT_PUBLIC_BASE_URL` sur l'URL publique finale du projet
   (ex. `https://qr.tondomaine.com`) — c'est cette URL qui sera encodée dans
   les QR codes. À changer si tu passes sur un domaine custom (les QR codes
   déjà imprimés continueront de fonctionner tant que l'ancien domaine
   redirige vers le nouveau, sinon il faudra les réimprimer).
4. Déploie.

## Pages

- `/` — créer un nouveau QR code, voir la liste de ceux déjà créés.
- `/qr/[slug]` — éditer l'URL de destination, prévisualiser le QR code,
  le télécharger en SVG.
- `/r/[slug]` — c'est l'URL encodée dans le QR code imprimé (redirection).
