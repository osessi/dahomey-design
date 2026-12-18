// Writes the neutral sample document of the /signature demo: a two-page service
// agreement between two fictitious organisations, generated with pdf-lib.
// Run it after changing the text:  node scripts/sign-sample.mjs
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { PDFDocument, rgb, StandardFonts } from "pdf-lib";

const out = join(dirname(fileURLToPath(import.meta.url)), "../public/signature/accord-de-prestation.pdf");
const doc = await PDFDocument.create();
const fixed = new Date("2026-12-01T09:00:00Z");
doc.setTitle("Accord de prestation (exemple)");
doc.setAuthor("Dahomey Design");
doc.setProducer("Dahomey Design");
doc.setCreator("Dahomey Design");
doc.setCreationDate(fixed);
doc.setModificationDate(fixed);

const regular = await doc.embedFont(StandardFonts.Helvetica);
const bold = await doc.embedFont(StandardFonts.HelveticaBold);
const ink = rgb(0.086, 0.094, 0.114);
const faint = rgb(0.45, 0.46, 0.5);
const rule = rgb(0.86, 0.86, 0.84);
const W = 595.28;
const H = 841.89;
const L = 64;
const R = W - 64;

function wrap(text, font, size, width) {
  const lines = [];
  let line = "";
  for (const word of text.split(" ")) {
    const next = line ? `${line} ${word}` : word;
    if (font.widthOfTextAtSize(next, size) > width) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

function page(n) {
  const p = doc.addPage([W, H]);
  p.drawText("ACCORD DE PRESTATION", { x: L, y: H - 48, size: 7.5, font: bold, color: faint });
  p.drawText("Réf. AP-2026-0412", { x: R - regular.widthOfTextAtSize("Réf. AP-2026-0412", 7.5), y: H - 48, size: 7.5, font: regular, color: faint });
  p.drawLine({ start: { x: L, y: H - 58 }, end: { x: R, y: H - 58 }, thickness: 0.6, color: rule });
  p.drawText(`${n} / 2`, { x: R - 20, y: 36, size: 8, font: regular, color: faint });
  return p;
}

let p = page(1);
let y = H - 112;
p.drawText("Accord de prestation", { x: L, y, size: 26, font: bold, color: ink });
y -= 22;
p.drawText("Conception et mise en ligne d'un portail de formation", { x: L, y, size: 12, font: regular, color: faint });
y -= 44;

const party = (x, label, name, lines) => {
  p.drawText(label, { x, y, size: 7.5, font: bold, color: faint });
  p.drawText(name, { x, y: y - 16, size: 11.5, font: bold, color: ink });
  lines.forEach((l, i) => p.drawText(l, { x, y: y - 32 - i * 13, size: 9.5, font: regular, color: ink }));
};
party(L, "LE CLIENT", "Atelier Lagune SARL", ["12, rue des Cocotiers", "Cotonou, Bénin", "Représenté par sa gérante"]);
party(L + 250, "LE PRESTATAIRE", "Studio Nord", ["4, avenue du Port", "Lomé, Togo", "Représenté par son directeur"]);
y -= 92;

const clause = (title, text) => {
  p.drawText(title, { x: L, y, size: 11, font: bold, color: ink });
  y -= 17;
  for (const l of wrap(text, regular, 10, R - L)) {
    p.drawText(l, { x: L, y, size: 10, font: regular, color: ink });
    y -= 14.5;
  }
  y -= 12;
};
clause("1. Objet", "Le prestataire conçoit, développe et met en ligne pour le client un portail de formation : catalogue des sessions, inscriptions, feuilles d'émargement signées en ligne et attestations vérifiables par QR code.");
clause("2. Livrables", "Une maquette validée, le portail en production, la documentation d'administration et une session de prise en main de deux heures. Chaque livrable fait l'objet d'un procès-verbal de recette signé par les deux parties.");
clause("3. Calendrier", "Le projet démarre à la signature du présent accord et dure dix semaines. La maquette est remise à la troisième semaine, la mise en ligne a lieu au plus tard à la dixième.");
clause("4. Prix et paiement", "Le prix forfaitaire est de 2 400 000 francs CFA hors taxes, payable en trois fois : 30 % à la signature, 40 % à la validation de la maquette, 30 % à la mise en ligne. Les factures sont payables à trente jours.");

// Initials box, bottom right of page 1
p.drawText("Paraphes", { x: R - 150, y: 92, size: 8, font: bold, color: faint });
p.drawLine({ start: { x: R - 150, y: 70 }, end: { x: R - 82, y: 70 }, thickness: 0.6, color: rule });
p.drawLine({ start: { x: R - 68, y: 70 }, end: { x: R, y: 70 }, thickness: 0.6, color: rule });

p = page(2);
y = H - 112;
clause("5. Propriété intellectuelle", "Le client devient propriétaire des développements spécifiques à leur paiement complet. Les composants génériques du prestataire restent sa propriété et sont concédés au client sous licence d'utilisation perpétuelle.");
clause("6. Confidentialité", "Chaque partie garde confidentielles les informations reçues de l'autre pendant toute la durée de l'accord et trois ans après son terme.");
clause("7. Données personnelles", "Le prestataire traite les données des apprenants pour le seul compte du client, selon ses instructions écrites, et les lui restitue en fin de contrat.");
clause("8. Résiliation", "En cas de manquement grave, chaque partie peut résilier l'accord après une mise en demeure restée sans effet pendant quinze jours. Les prestations réalisées restent dues.");
y -= 10;
p.drawText("Fait en deux exemplaires.", { x: L, y, size: 10, font: regular, color: ink });
y -= 44;

const sign = (x, label, role) => {
  p.drawText(label, { x, y, size: 7.5, font: bold, color: faint });
  p.drawText(role, { x, y: y - 14, size: 9.5, font: regular, color: ink });
  p.drawText("Date", { x, y: y - 40, size: 8, font: regular, color: faint });
  p.drawLine({ start: { x: x + 28, y: y - 42 }, end: { x: x + 200, y: y - 42 }, thickness: 0.6, color: rule });
  p.drawText("Signature", { x, y: y - 64, size: 8, font: regular, color: faint });
  p.drawLine({ start: { x, y: y - 130 }, end: { x: x + 200, y: y - 130 }, thickness: 0.6, color: rule });
};
sign(L, "POUR LE CLIENT", "Atelier Lagune SARL");
sign(L + 250, "POUR LE PRESTATAIRE", "Studio Nord");

writeFileSync(out, await doc.save({ useObjectStreams: false }));
console.log(`wrote ${out}`);
