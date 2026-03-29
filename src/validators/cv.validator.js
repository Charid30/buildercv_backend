'use strict';

const validerCV = (req, res, next) => {
  const { prenom, nom, email, telephone, ville } = req.body;

  if (!prenom || !prenom.trim()) {
    return res.status(400).json({ erreur: 'Le prénom est obligatoire.' });
  }
  if (!nom || !nom.trim()) {
    return res.status(400).json({ erreur: 'Le nom est obligatoire.' });
  }
  if (!email || !email.trim()) {
    return res.status(400).json({ erreur: 'L\'email est obligatoire.' });
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email.trim())) {
    return res.status(400).json({ erreur: 'L\'adresse email est invalide.' });
  }
  if (!telephone || !telephone.trim()) {
    return res.status(400).json({ erreur: 'Le téléphone est obligatoire.' });
  }
  if (!ville || !ville.trim()) {
    return res.status(400).json({ erreur: 'La ville est obligatoire.' });
  }

  next();
};

module.exports = { validerCV };
