'use strict';

const { PDFDocument, StandardFonts, rgb, PageSizes } = require('pdf-lib');

// Couleurs fixes
const NOIR = rgb(0.1, 0.1, 0.1);
const GRIS_FONCE = rgb(0.35, 0.35, 0.35);
const GRIS_CLAIR = rgb(0.85, 0.85, 0.85);
const BLANC = rgb(1, 1, 1);

// Palette autorisée (couleurs ATS-safe)
const PALETTE_AUTORISEE = [
  '#009A44', '#1565C0', '#1A3C6E', '#8B1A1A',
  '#37474F', '#6A1B9A', '#E65100', '#00695C',
];

// Convertit un code hex en couleur pdf-lib
function hexToRgb(hex) {
  const h = (hex || '#009A44').replace('#', '');
  const r = parseInt(h.slice(0, 2), 16) / 255;
  const g = parseInt(h.slice(2, 4), 16) / 255;
  const b = parseInt(h.slice(4, 6), 16) / 255;
  return rgb(r, g, b);
}

// Marges et layout
const MARGE_G = 50;
const MARGE_D = 50;
const MARGE_H = 50;

async function genererPDF(data) {
  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage(PageSizes.A4);
  const { width, height } = page.getSize();

  // Couleur choisie par l'utilisateur (vérifiée dans la palette)
  const hexCouleur = PALETTE_AUTORISEE.includes(data.couleur) ? data.couleur : '#009A44';
  const COULEUR_ACCENT = hexToRgb(hexCouleur);

  // Polices
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);

  const largeurContenu = width - MARGE_G - MARGE_D;
  let cursorY = height - MARGE_H;

  // ---- HELPER : dessiner du texte avec retour à la ligne ----
  function drawText(text, x, y, font, size, color, maxWidth) {
    if (!text) return y;
    const mots = String(text).split(' ');
    let ligne = '';
    let currentY = y;

    for (const mot of mots) {
      const test = ligne ? ligne + ' ' + mot : mot;
      const testWidth = font.widthOfTextAtSize(test, size);
      if (testWidth > maxWidth && ligne) {
        page.drawText(ligne, { x, y: currentY, font, size, color });
        currentY -= size * 1.5;
        ligne = mot;
      } else {
        ligne = test;
      }
    }
    if (ligne) {
      page.drawText(ligne, { x, y: currentY, font, size, color });
      currentY -= size * 1.5;
    }
    return currentY;
  }

  // ---- HELPER : dessiner une ligne de séparation ----
  function drawSeparateur(y, color = GRIS_CLAIR) {
    page.drawLine({
      start: { x: MARGE_G, y },
      end: { x: width - MARGE_D, y },
      thickness: 0.75,
      color,
    });
  }

  // ---- HELPER : titre de section ----
  function drawSectionTitle(title, y) {
    // Barre verte à gauche
    page.drawRectangle({ x: MARGE_G, y: y - 2, width: 4, height: 16, color: COULEUR_ACCENT });
    page.drawText(title.toUpperCase(), {
      x: MARGE_G + 10,
      y,
      font: fontBold,
      size: 10,
      color: COULEUR_ACCENT,
    });
    y -= 18;
    drawSeparateur(y, GRIS_CLAIR);
    return y - 10;
  }

  // ======================================================
  // EN-TÊTE
  // ======================================================
  // Bandeau vert
  page.drawRectangle({ x: 0, y: height - 100, width, height: 100, color: COULEUR_ACCENT });

  // Nom & Prénom
  const nomComplet = `${(data.prenom || '').toUpperCase()} ${(data.nom || '').toUpperCase()}`;
  page.drawText(nomComplet, {
    x: MARGE_G,
    y: height - 45,
    font: fontBold,
    size: 22,
    color: BLANC,
  });

  // Titre professionnel
  if (data.titreProfessionnel) {
    page.drawText(data.titreProfessionnel, {
      x: MARGE_G,
      y: height - 68,
      font: fontRegular,
      size: 12,
      color: BLANC,
    });
  }

  cursorY = height - 110;

  // ======================================================
  // INFORMATIONS DE CONTACT
  // ======================================================
  const infosContact = [];
  if (data.email) infosContact.push(data.email);
  if (data.telephone) infosContact.push(data.telephone);
  if (data.ville) infosContact.push(data.ville);
  if (data.linkedin) infosContact.push(data.linkedin);

  if (infosContact.length > 0) {
    const ligne = infosContact.join('   |   ');
    page.drawText(ligne, {
      x: MARGE_G,
      y: cursorY,
      font: fontRegular,
      size: 9,
      color: GRIS_FONCE,
    });
    cursorY -= 20;
  }

  drawSeparateur(cursorY, GRIS_CLAIR);
  cursorY -= 18;

  // ======================================================
  // PROFIL / RÉSUMÉ
  // ======================================================
  if (data.profil && data.profil.trim()) {
    cursorY = drawSectionTitle('Profil professionnel', cursorY);
    cursorY = drawText(data.profil.trim(), MARGE_G, cursorY, fontRegular, 9.5, NOIR, largeurContenu);
    cursorY -= 14;
  }

  // ======================================================
  // EXPÉRIENCES PROFESSIONNELLES
  // ======================================================
  const experiences = data.experiences || [];
  if (experiences.length > 0) {
    cursorY = drawSectionTitle('Expérience professionnelle', cursorY);

    for (const exp of experiences) {
      if (!exp.poste) continue;

      // Poste — Entreprise
      page.drawText(exp.poste, {
        x: MARGE_G,
        y: cursorY,
        font: fontBold,
        size: 10,
        color: NOIR,
      });
      cursorY -= 14;

      // Entreprise + Dates
      const ligneExp = [exp.entreprise, exp.dates].filter(Boolean).join('   —   ');
      if (ligneExp) {
        page.drawText(ligneExp, {
          x: MARGE_G,
          y: cursorY,
          font: fontRegular,
          size: 9,
          color: GRIS_FONCE,
        });
        cursorY -= 13;
      }

      // Description (avec retour à la ligne)
      if (exp.description && exp.description.trim()) {
        cursorY = drawText(exp.description.trim(), MARGE_G + 8, cursorY, fontRegular, 9, NOIR, largeurContenu - 8);
      }

      cursorY -= 10;
    }

    cursorY -= 4;
  }

  // ======================================================
  // FORMATION
  // ======================================================
  const formations = data.formations || [];
  if (formations.length > 0) {
    cursorY = drawSectionTitle('Formation', cursorY);

    for (const form of formations) {
      if (!form.diplome) continue;

      page.drawText(form.diplome, {
        x: MARGE_G,
        y: cursorY,
        font: fontBold,
        size: 10,
        color: NOIR,
      });
      cursorY -= 14;

      const ligneForm = [form.etablissement, form.dates].filter(Boolean).join('   —   ');
      if (ligneForm) {
        page.drawText(ligneForm, {
          x: MARGE_G,
          y: cursorY,
          font: fontRegular,
          size: 9,
          color: GRIS_FONCE,
        });
        cursorY -= 13;
      }

      cursorY -= 8;
    }

    cursorY -= 4;
  }

  // ======================================================
  // COMPÉTENCES
  // ======================================================
  const competences = data.competences || [];
  if (competences.length > 0) {
    cursorY = drawSectionTitle('Compétences', cursorY);

    // Afficher sous forme de liste séparée par des puces
    const ligneCompetences = competences.filter(Boolean).join('   •   ');
    cursorY = drawText(ligneCompetences, MARGE_G, cursorY, fontRegular, 9.5, NOIR, largeurContenu);
    cursorY -= 14;
  }

  // ======================================================
  // LANGUES
  // ======================================================
  const langues = data.langues || [];
  if (langues.length > 0) {
    cursorY = drawSectionTitle('Langues', cursorY);

    for (const lang of langues) {
      if (!lang.langue) continue;
      const ligneLang = lang.niveau ? `${lang.langue} — ${lang.niveau}` : lang.langue;
      page.drawText(ligneLang, {
        x: MARGE_G,
        y: cursorY,
        font: fontRegular,
        size: 9.5,
        color: NOIR,
      });
      cursorY -= 14;
    }

    cursorY -= 4;
  }

  // ======================================================
  // CENTRES D'INTÉRÊT
  // ======================================================
  if (data.interets && data.interets.trim()) {
    cursorY = drawSectionTitle("Centres d'interet", cursorY);
    cursorY = drawText(data.interets.trim(), MARGE_G, cursorY, fontRegular, 9.5, NOIR, largeurContenu);
    cursorY -= 14;
  }

  // ======================================================
  // PIED DE PAGE
  // ======================================================
  page.drawText('CV généré par CVBuilderBF — cvbuilderbf.vercel.app', {
    x: MARGE_G,
    y: 20,
    font: fontRegular,
    size: 7,
    color: GRIS_CLAIR,
  });

  return Buffer.from(await pdfDoc.save());
}

module.exports = { genererPDF };
