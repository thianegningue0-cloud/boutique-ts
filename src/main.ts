import "./style.css";
import { catalogue } from "./catalogue.ts";
import type { LignePanier, Produit, Tri } from "./types.ts";
import {
  ajouterAuPanier,
  changerQuantite,
  codeValide,
  nombreArticles,
  quantiteDans,
  resumeCommande,
  retirerDuPanier,
} from "./panier.ts";
import {
  estTri,
  formatPrix,
  panierVersTexte,
  texteVersPanier,
  trierProduits,
} from "./outils.ts";

function element<T extends HTMLElement>(id: string): T {
  const trouve = document.querySelector<T>(`#${id}`);
  if (trouve === null) {
    throw new Error(`Élément introuvable : ${id}`);
  }
  return trouve;
}

const champRecherche = element<HTMLInputElement>("recherche");
const filtreCategorie = element<HTMLSelectElement>("filtre-categorie");
const choixTri = element<HTMLSelectElement>("tri");
const zoneCatalogue = element<HTMLDivElement>("catalogue");
const compteur = element<HTMLSpanElement>("compteur");
const messagePanierVide = element<HTMLParagraphElement>("panier-vide");
const listePanier = element<HTMLUListElement>("lignes-panier");
const boutonVider = element<HTMLButtonElement>("vider-panier");
const formulairePromo = element<HTMLFormElement>("formulaire-promo");
const champCodePromo = element<HTMLInputElement>("code-promo");
const messagePromo = element<HTMLParagraphElement>("message-promo");
const zoneSousTotal = element<HTMLElement>("sous-total");
const zoneRemise = element<HTMLElement>("remise");
const zoneLivraison = element<HTMLElement>("livraison");
const zoneTotal = element<HTMLElement>("total");

let panier: LignePanier[] = texteVersPanier(
  localStorage.getItem("boutique-panier"),
  catalogue,
);
let tri: Tri = "aucun";
let codePromo = "";

function produitsAffiches(): Produit[] {
  const recherche = champRecherche.value.trim().toLowerCase();
  const filtres = catalogue.filter((produit) => {
    const bonneCategorie =
      filtreCategorie.value === "toutes" ||
      produit.categorie === filtreCategorie.value;
    const bonNom = produit.nom.toLowerCase().includes(recherche);
    return bonneCategorie && bonNom;
  });
  return trierProduits(filtres, tri);
}

function majPanier(nouveauPanier: LignePanier[]): void {
  panier = nouveauPanier;
  localStorage.setItem("boutique-panier", panierVersTexte(panier));
  afficherPanier();
  afficherCatalogue();
}

function creerCarte(produit: Produit): HTMLElement {
  const carte = document.createElement("article");
  carte.className = "card";

  const titre = document.createElement("h3");
  titre.textContent = produit.nom;

  const prix = document.createElement("p");
  prix.className = "price";
  prix.textContent = formatPrix(produit.prix);

  const reste = produit.stock - quantiteDans(panier, produit.id);
  const stock = document.createElement("p");
  const bouton = document.createElement("button");
  bouton.type = "button";

  if (produit.stock === 0) {
    stock.textContent = "Rupture de stock";
    bouton.textContent = "Épuisé";
    bouton.disabled = true;
  } else if (reste === 0) {
    stock.textContent = "Tout le stock est dans votre panier";
    bouton.textContent = "Stock atteint";
    bouton.disabled = true;
  } else {
    stock.textContent =
      reste <= 3
        ? `Plus que ${reste} disponible(s)`
        : `En stock : ${reste}`;
    bouton.textContent = "Ajouter au panier";
    bouton.addEventListener("click", () => {
      majPanier(ajouterAuPanier(panier, produit));
    });
  }

  carte.append(titre, prix, stock, bouton);
  return carte;
}

function afficherCatalogue(): void {
  const produits = produitsAffiches();
  if (produits.length === 0) {
    const message = document.createElement("p");
    message.textContent = "Aucun produit ne correspond à votre recherche.";
    zoneCatalogue.replaceChildren(message);
    return;
  }
  zoneCatalogue.replaceChildren(...produits.map(creerCarte));
}

function creerLignePanier(ligne: LignePanier): HTMLLIElement {
  const elementLigne = document.createElement("li");

  const boutonMoins = document.createElement("button");
  boutonMoins.type = "button";
  boutonMoins.textContent = "-";
  boutonMoins.addEventListener("click", () => {
    majPanier(changerQuantite(panier, ligne.produit.id, -1));
  });

  const quantite = document.createElement("span");
  quantite.textContent = String(ligne.quantite);

  const boutonPlus = document.createElement("button");
  boutonPlus.type = "button";
  boutonPlus.textContent = "+";
  boutonPlus.disabled = ligne.quantite >= ligne.produit.stock;
  boutonPlus.addEventListener("click", () => {
    majPanier(changerQuantite(panier, ligne.produit.id, 1));
  });

  const texte = document.createElement("span");
  texte.textContent = ` ${ligne.produit.nom} : ${formatPrix(
    ligne.produit.prix * ligne.quantite,
  )} `;

  const boutonRetirer = document.createElement("button");
  boutonRetirer.type = "button";
  boutonRetirer.textContent = "Retirer";
  boutonRetirer.addEventListener("click", () => {
    majPanier(retirerDuPanier(panier, ligne.produit.id));
  });

  elementLigne.append(
    boutonMoins,
    quantite,
    boutonPlus,
    texte,
    boutonRetirer,
  );
  return elementLigne;
}

function afficherPanier(): void {
  compteur.textContent = String(nombreArticles(panier));
  messagePanierVide.hidden = panier.length > 0;
  boutonVider.disabled = panier.length === 0;
  listePanier.replaceChildren(...panier.map(creerLignePanier));

  const resume = resumeCommande(panier, codePromo);
  zoneSousTotal.textContent = formatPrix(resume.sousTotal);
  zoneRemise.textContent = formatPrix(resume.remise);
  zoneLivraison.textContent =
    resume.livraison === 0 ? "Offerte" : formatPrix(resume.livraison);
  zoneTotal.textContent = formatPrix(resume.total);
}

champRecherche.addEventListener("input", afficherCatalogue);
filtreCategorie.addEventListener("change", afficherCatalogue);

choixTri.addEventListener("change", () => {
  if (estTri(choixTri.value)) {
    tri = choixTri.value;
    afficherCatalogue();
  }
});

boutonVider.addEventListener("click", () => {
  if (confirm("Vider le panier ?")) {
    majPanier([]);
  }
});

formulairePromo.addEventListener("submit", (evenement) => {
  evenement.preventDefault();
  if (codeValide(champCodePromo.value)) {
    codePromo = champCodePromo.value;
    messagePromo.textContent = "Code TERANGA10 appliqué : 10 % de remise.";
  } else {
    codePromo = "";
    messagePromo.textContent = "Code inconnu.";
  }
  afficherPanier();
});

afficherCatalogue();
afficherPanier();
