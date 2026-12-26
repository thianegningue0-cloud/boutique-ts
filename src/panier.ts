import type { LignePanier, Produit, Resume } from "./types.ts";

export const CODE_PROMO = "TERANGA10";
export const SEUIL_LIVRAISON_OFFERTE = 30000;
export const FRAIS_LIVRAISON = 2000;
export const TAUX_REMISE = 0.1;

export function quantiteDans(panier: LignePanier[], idProduit: number): number {
  return panier.find((l) => l.produit.id === idProduit)?.quantite ?? 0;
}

export function ajouterAuPanier(panier: LignePanier[], produit: Produit): LignePanier[] {
  if (quantiteDans(panier, produit.id) >= produit.stock) return panier;
  if (quantiteDans(panier, produit.id) === 0) {
    return [...panier, { produit, quantite: 1 }];
  }
  return panier.map((l) =>
    l.produit.id === produit.id ? { ...l, quantite: l.quantite + 1 } : l,
  );
}

export function retirerDuPanier(panier: LignePanier[], id: number): LignePanier[] {
  return panier.filter((l) => l.produit.id !== id);
}

export function changerQuantite(panier: LignePanier[], idProduit: number, ecart: number): LignePanier[] {
  return panier
    .map((l) =>
      l.produit.id === idProduit
        ? { ...l, quantite: Math.min(l.quantite + ecart, l.produit.stock) }
        : l,
    )
    .filter((l) => l.quantite > 0);
}

export function nombreArticles(panier: LignePanier[]): number {
  return panier.reduce((total, l) => total + l.quantite, 0);
}

export function totalPanier(panier: LignePanier[]): number {
  return panier.reduce((total, l) => total + l.produit.prix * l.quantite, 0);
}

export function codeValide(code: string): boolean {
  return code.trim().toUpperCase() === CODE_PROMO;
}

export function resumeCommande(panier: LignePanier[], code: string): Resume {
  const sousTotal = totalPanier(panier);
  const remise = codeValide(code) ? Math.round(sousTotal * TAUX_REMISE) : 0;
  const livraison =
    panier.length === 0 || sousTotal - remise >= SEUIL_LIVRAISON_OFFERTE
      ? 0
      : FRAIS_LIVRAISON;
  return { sousTotal, remise, livraison, total: sousTotal - remise + livraison };
}