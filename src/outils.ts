import type { LignePanier, Produit, Tri } from "./types.ts";

export function formatPrix(prix: number): string {
  return `${prix.toLocaleString("fr-FR")} F CFA`;
}

export function estTri(valeur: string): valeur is Tri {
  return ["aucun", "prix-croissant", "prix-decroissant", "nom"].includes(valeur);
}

export function trierProduits(produits: Produit[], tri: Tri): Produit[] {
  switch (tri) {
    case "prix-croissant":
      return produits.toSorted((a, b) => a.prix - b.prix);
    case "prix-decroissant":
      return produits.toSorted((a, b) => b.prix - a.prix);
    case "nom":
      return produits.toSorted((a, b) => a.nom.localeCompare(b.nom, "fr"));
    case "aucun":
      return [...produits];
  }
}

export function panierVersTexte(panier: LignePanier[]): string {
  return JSON.stringify(panier.map((l) => ({ id: l.produit.id, quantite: l.quantite })));
}

export function texteVersPanier(texte: string | null, catalogue: Produit[]): LignePanier[] {
  if (texte === null) return [];
  let donnees: unknown;
  try {
    donnees = JSON.parse(texte);
  } catch {
    return [];
  }
  if (!Array.isArray(donnees)) return [];
  const panier: LignePanier[] = [];
  for (const ligne of donnees) {
    if (typeof ligne !== "object" || ligne === null) continue;
    const { id, quantite } = ligne as Record<string, unknown>;
    if (typeof id !== "number" || typeof quantite !== "number") continue;
    const produit = catalogue.find((p) => p.id === id);
    if (!produit || produit.stock === 0) continue;
    const q = Math.min(Math.floor(quantite), produit.stock);
    if (q > 0) panier.push({ produit, quantite: q });
  }
  return panier;
}