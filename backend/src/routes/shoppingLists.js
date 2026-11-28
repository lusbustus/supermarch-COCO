const express = require('express');

const router = express.Router();

// ----- Listes de courses -----

// Récupérer toutes mes listes
router.get('/', async (req, res) => {
  res.status(501).json({ message: 'Non implémenté' });
});

// Récupérer une de mes listes avec ses articles
router.get('/:id', async (req, res) => {
  res.status(501).json({ message: 'Non implémenté' });
});

// Créer une liste
router.post('/', async (req, res) => {
  res.status(501).json({ message: 'Non implémenté' });
});

// Renommer une liste
router.put('/:id', async (req, res) => {
  res.status(501).json({ message: 'Non implémenté' });
});

// Supprimer une liste
router.delete('/:id', async (req, res) => {
  res.status(501).json({ message: 'Non implémenté' });
});

// ----- Articles d'une liste -----

// Ajouter un ingrédient à la liste
router.post('/:id/items', async (req, res) => {
  res.status(501).json({ message: 'Non implémenté' });
});

// Cocher / décocher un article
router.patch('/items/:itemId', async (req, res) => {
  res.status(501).json({ message: 'Non implémenté' });
});

// Retirer un article de la liste
router.delete('/items/:itemId', async (req, res) => {
  res.status(501).json({ message: 'Non implémenté' });
});

// ----- Import depuis une recette -----

// Ajouter tous les ingrédients d'une recette à la liste
router.post('/:id/add-recipe/:recipeId', async (req, res) => {
  res.status(501).json({ message: 'Non implémenté' });
});

module.exports = router;
