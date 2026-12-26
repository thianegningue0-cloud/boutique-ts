# Boutique TS

Mini boutique en TypeScript vanilla, build avec Vite.

## Fonctionnalités

- Catalogue de produits typé (`src/catalogue.ts`, `src/types.ts`)
- Panier : ajout, suppression, quantités, total
- Persistance du panier dans `localStorage`
- Formatage des prix en FCFA (`src/outils.ts`)

## Lancer le projet

```bash
npm install
npm run dev- Recherche par nom 
- Tri par prix croissant et decroissant 
- Filtre produits en stock 

## Structure du projet
- src/catalogue.ts : les produits
- src/panier.ts : la logique du panier

## Scripts disponibles
- npm run dev : serveur de developpement
- npm run build : version de production
