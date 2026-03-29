'use strict';
const errorHandler = (err, req, res, next) => {
  console.error('[CVBuilderBF Error]', err.message);
  const status = err.status || 500;
  res.status(status).json({ erreur: err.message || 'Erreur interne du serveur.' });
};
module.exports = { errorHandler };
