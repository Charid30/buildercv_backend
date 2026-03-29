'use strict';
const { genererPDF } = require('../services/cv.service');

const genererCV = async (req, res, next) => {
  try {
    const pdfBuffer = await genererPDF(req.body);

    const nom = (req.body.nom || 'cv').toLowerCase().replace(/\s+/g, '-');
    const prenom = (req.body.prenom || '').toLowerCase().replace(/\s+/g, '-');

    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="cv-${prenom}-${nom}.pdf"`,
      'Content-Length': pdfBuffer.length,
      'Cache-Control': 'no-store',
    });

    res.send(pdfBuffer);
  } catch (err) {
    next(err);
  }
};

module.exports = { genererCV };
