# AGENTS.md — Front-MultiTrack

## Instructions permanentes

Avant toute intervention, lire intégralement et respecter [les conventions Cursor frontend](.cursor/rules/feature-conventions.mdc), source de référence des conventions techniques et UI/UX. Signaler toute contradiction entre conventions, documentation et code avant une décision susceptible d’introduire une régression. Consulter le [README](README.md), les manifestes [racine](package.json) et [public](apps/public/package.json), ainsi que la [configuration ESLint](eslint.config.js).

### Architecture

- Le dépôt est un monorepo npm React, TypeScript et Vite. `src/` contient le back-office admin, organisateur et checkpoint. `main.tsx` et `config/backOfficeNav.ts` gèrent les routes et la navigation par rôle. `pages/`, `components/ui/`, `services/` et `lib/` portent les écrans, les composants, les appels API et les utilitaires.
- `apps/public/src/` contient le site public et l’espace inscrit. `pages/`, `components/`, `hooks/`, `context/` et `services/` répartissent l’UI, la session et l’accès aux données. La charte publique est dans `public.css`.
- `packages/api-client/` fournit le client fetch utilisé par le public et `packages/types/` porte les types partagés. Le back-office dispose de son client Axios dans `src/lib/api.ts`.

### Développement et coordination

- Vérifier le statut Git avant toute intervention. Préserver les modifications du développeur, y compris celles qui ne sont pas commitées. Ne jamais les écraser, les annuler ni les supprimer sans autorisation explicite.
- Lire le code concerné et ses appelants avant de modifier. Clarifier les champs, messages, flux et permissions manquants. Pour une évolution complexe, présenter un plan et attendre sa validation avant d’implémenter.
- Réutiliser les composants, hooks, services, types et utilitaires existants. Limiter le diff au périmètre demandé, éviter les duplications et les refactorings non sollicités, préserver les fonctionnalités et la rétrocompatibilité.
- Réutiliser les mécanismes de configuration ou de personnalisation pour les éléments propres à un événement. Éviter de les coder en dur et obtenir une validation avant de généraliser une règle métier événementielle au produit.
- Respecter la charte de chaque espace et les composants UI existants. Pour toute évolution UI/UX, préserver la cohérence graphique, l’accessibilité et le comportement responsive sur mobile, tablette et ordinateur. Réutiliser les composants existants avant d’en créer de nouveaux. Appliquer les règles Cursor aux formulaires, avec validation client et message API dans une boîte accessible au-dessus des champs. Vérifier le repli sur `error` lorsqu’un `message` est vide. Appliquer les alignements et formats aux en-têtes et aux cellules. Pour les PDF, réutiliser `formatPdfNumber`, `addPdfFooter` et la marge basse de l’application concernée.
- Préserver la session par cookie HttpOnly du public et la session Bearer du back-office. Traiter les états de chargement, les erreurs HTTP et métier, et les téléchargements avec le client approprié. Les gardes de navigation complètent les contrôles du serveur.
- Pour un changement de contrat ou de règle métier, vérifier dans `../Back-MultiTrack` les routes, méthodes, DTO, statuts HTTP, réponses et autorisations. Préserver les flux multipart, la clé d’idempotence et les états d’envoi de pièces. Avant une intervention sur les deux dépôts, ouvrir explicitement les deux `AGENTS.md` et leurs fichiers Cursor respectifs. Les instructions du dépôt voisin doivent être lues même si la session est ouverte à la racine de ce dépôt.

### Vérifications locales

- Depuis la racine, `npm run lint` exécute ESLint, `npm run build` compile TypeScript et construit le back-office, et `npm run build:public` construit le site public via Vite. Le build public seul n’exécute pas de vérification TypeScript dédiée. Aucun script de tests automatisés n’est déclaré.
- Exécuter les vérifications pertinentes après chaque implémentation. Pour un contrôle manuel, `npm run dev` lance le back-office et `npm run dev:public` le site public. Vérifier que la cible API des parcours testés est locale et sûre.
- Résumer les modifications, les vérifications réellement exécutées, leurs résultats et les risques résiduels. Signaler les vérifications omises ou bloquées.

### Restrictions

Sans autorisation explicite, ne pas faire de commit, push, merge, rebase ni changement de branche. Ne pas installer de nouvelles dépendances, modifier de secrets, d’identifiants ou de variables sensibles, accéder aux bases de production, déployer sur Render, exécuter d’opération destructive ni modifier les fichiers de conventions existants.

## Repères temporaires — TBB 2026, branche TBBxVahira

Ces repères reflètent l’état observé sur `TBBxVahira`. Vérifier leur validité dans le code de la branche active avant de s’y appuyer.

- Des services hérités utilisent `src/data/staticStore.ts` pour les phases, manches, pointeurs, checkpoints VTT, classements DH/XC/Enduro et import CSV. Vérifier le chemin d’exécution avant de modifier un écran ou un service de course. Le checking et le classement TBB ont leurs propres appels API.
- Le fichier Cursor mentionne `packages/ui` pour l’espace organisateur. Ce workspace est absent de cette branche et l’écran de suivi organisateur réutilise les composants du back-office. Certaines métadonnées événement du site public proviennent de `apps/public/src/data/catalog.ts`. Confirmer leur source de référence avant de les faire évoluer.
