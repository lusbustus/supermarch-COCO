# Gestion de Recettes et Listes de Courses

## Vidéo de présentation

▶️ **[Voir la vidéo de démonstration sur YouTube](https://youtu.be/KuLxGFwhDrs)**

La vidéo montre le parcours utilisateur, le parcours administrateur, les restrictions d'accès et l'utilisation des composants génériques (`ConfirmModal`, `SearchBar`).

---

Application Fullstack permettant de gérer des recettes (privées ou publiques), un catalogue global d'ingrédients et des listes de courses personnelles, avec gestion des rôles (`USER` et `ADMIN`).

## Stack technique

- **Backend :** Node.js, Express, Sequelize, PostgreSQL (Docker), JWT (`jsonwebtoken`), `bcryptjs`
- **Frontend :** React, Vite, React Router, Axios

---

## Installation et lancement du projet

### 1. Cloner le dépôt

```bash
git clone https://github.com/lusbustus/supermarch-COCO.git
cd supermarch-COCO
```

### 2. Démarrer la base de données (Docker)

Lancer Docker Desktop, puis exécuter à la racine du projet :

```bash
docker compose up -d
```

### 3. Lancer le Backend (API REST)

Ouvrir un terminal et installer les dépendances :

```bash
cd backend
npm install
```

Créer le fichier `.env` à partir de `.env.example` :

- **Windows :**
  ```bat
  copy .env.example .env
  ```
- **Mac / Linux :**
  ```bash
  cp .env.example .env
  ```

Synchroniser les tables, générer les comptes de test et démarrer le serveur :

```bash
npm run migrate
npm run dev
```

Le serveur Backend est accessible sur `http://localhost:3000`.

### 4. Lancer le Frontend (React)

Ouvrir un **second terminal** depuis la racine du projet :

```bash
cd frontend
npm install
npm run dev
```

L'interface React est accessible sur `http://localhost:5173`.

---

## Comptes de test (générés par `npm run migrate`)

| Rôle | Nom d'utilisateur (`username`) | Mot de passe | Permissions |
| :--- | :--- | :--- | :--- |
| **ADMIN** | `admin` | `password123` | Ajout, modification et suppression des ingrédients + modération |
| **USER** | `user` | `password123` | Gestion de ses propres recettes (privées/publiques) et listes de courses |

---

## Architecture du projet

```text
supermarch-COCO/
├── compose.yml             # Conteneur PostgreSQL
├── backend/
│   ├── middlewares/        # Vérification JWT (check-auth.js) et rôle Admin (check-admin.js)
│   ├── models/             # Connexion Sequelize (db.js) et modèles
│   ├── routes/             # Routes REST (/api/login, /api/register, /api/ingredients, etc.)
│   ├── migration.js        # Synchronisation des tables et création des comptes de test
│   ├── request.http        # Scénarios de test d'API (extension REST Client)
│   └── server.js           # Point d'entrée Express
└── frontend/
    └── src/
        ├── api/            # Appels à l'API (Axios + token JWT)
        ├── components/     # Composants génériques réutilisables (ConfirmModal, SearchBar, ...)
        ├── context/        # AuthContext : utilisateur connecté et token
        ├── pages/          # Connexion et catalogue des ingrédients
        └── views/          # Recettes et listes de courses
```

---

## Fonctionnalités

### Utilisateur (`USER`)
- Inscription / connexion (mot de passe hashé avec bcrypt, token JWT)
- Consultation du catalogue d'ingrédients
- Création, modification et suppression de **ses propres recettes**, rendues publiques ou privées
- Consultation des recettes publiques et de ses recettes privées, avec recherche
- Gestion de **ses listes de courses** : création, renommage, suppression, ajout / retrait d'articles, articles cochés une fois achetés
- Import en un clic de tous les ingrédients d'une recette dans une liste de courses (les quantités s'additionnent si l'ingrédient est déjà présent)

### Administrateur (`ADMIN`)
- Tout ce que peut faire un utilisateur
- Ajout, modification et suppression des ingrédients du catalogue
- Modération : accès à toutes les recettes, y compris privées, et possibilité de les modifier ou supprimer (badge « Modération » sur les recettes des autres)
- Supervision : panneau de statistiques globales sur les recettes (total, publiques / privées, par utilisateur)

---

## Sécurité et restrictions d'accès

- Toutes les routes (sauf `/api/login` et `/api/register`) sont protégées par le middleware `check-auth` : sans token valide → **401**
- Les routes d'écriture sur les ingrédients sont protégées par `check-admin` : un `USER` reçoit **403**
- **Recettes** : une recette privée n'est visible que par son auteur ou un admin (sinon **404**, pour ne pas révéler son existence) ; seul l'auteur ou un admin peut la modifier ou la supprimer (sinon **403**) ; le propriétaire (`userId`) est toujours pris dans le token, jamais dans le corps de la requête ; les données sont validées côté serveur (**400** sinon) ; les statistiques globales sont réservées aux admins (**403**)
- **Listes de courses** : 100 % privées. Chaque route vérifie que la liste appartient à l'utilisateur connecté (sinon **404**), y compris pour les articles et l'import de recette
- Côté front, les boutons réservés aux admins (gestion des ingrédients) ne sont affichés que si `role === "ADMIN"`, et les pages protégées redirigent vers `/login` sans token

---

## Routes de l'API

Toutes les routes sont préfixées par `/api`. Le token est envoyé dans l'en-tête `Authorization: Bearer <token>`.

### Authentification
| Méthode | Route | Description |
| :--- | :--- | :--- |
| POST | `/register` | Créer un compte |
| POST | `/login` | Se connecter (renvoie un token JWT) |

### Ingrédients
| Méthode | Route | Accès | Description |
| :--- | :--- | :--- | :--- |
| GET | `/ingredients` | Connecté | Liste des ingrédients |
| POST | `/ingredients` | Admin | Ajouter un ingrédient |
| PUT | `/ingredients/:id` | Admin | Modifier un ingrédient |
| DELETE | `/ingredients/:id` | Admin | Supprimer un ingrédient |

### Recettes
| Méthode | Route | Accès | Description |
| :--- | :--- | :--- | :--- |
| GET | `/recipes` | Connecté | Recettes publiques + les miennes (toutes pour un admin). Filtre `?scope=public` ou `?scope=mine` |
| GET | `/recipes/stats` | Admin | Statistiques globales sur les recettes |
| GET | `/recipes/:id` | Auteur, admin ou recette publique | Détail d'une recette avec ses ingrédients |
| POST | `/recipes` | Connecté | Créer une recette |
| PUT | `/recipes/:id` | Auteur ou admin | Modifier une recette |
| DELETE | `/recipes/:id` | Auteur ou admin | Supprimer une recette |

### Listes de courses
| Méthode | Route | Accès | Description |
| :--- | :--- | :--- | :--- |
| GET | `/shopping-lists` | Propriétaire | Mes listes |
| GET | `/shopping-lists/:id` | Propriétaire | Une liste avec ses articles |
| POST | `/shopping-lists` | Connecté | Créer une liste |
| PUT | `/shopping-lists/:id` | Propriétaire | Renommer une liste |
| DELETE | `/shopping-lists/:id` | Propriétaire | Supprimer une liste et ses articles |
| POST | `/shopping-lists/:id/items` | Propriétaire | Ajouter un ingrédient à la liste |
| PATCH | `/shopping-lists/items/:itemId` | Propriétaire | Cocher / décocher un article ou changer sa quantité |
| DELETE | `/shopping-lists/items/:itemId` | Propriétaire | Retirer un article |
| POST | `/shopping-lists/:id/add-recipe/:recipeId` | Propriétaire | Ajouter tous les ingrédients d'une recette à la liste |

Des exemples de requêtes sont disponibles dans `backend/request.http` (extension REST Client de VS Code). Les scénarios de test des droits sur les recettes (401, 403, 404, 400) sont dans `backend/recipes.http`.

---

## Composants génériques réutilisables

- **`ConfirmModal`** : modale de confirmation utilisée pour les suppressions (ingrédients, recettes, listes de courses)
- **`SearchBar`** : barre de recherche / filtre réutilisable (filtrage des recettes par nom ou ingrédient)
- **`Pagination`** : pagination réutilisable sous n'importe quelle liste (utilisée sur la liste des recettes)

---

## Répartition du travail

Le travail a été découpé verticalement par fonctionnalité : chaque membre a codé ses routes Node.js et ses pages React.

| Membre | Périmètre |
| :--- | :--- |
| Tobias | Initialisation du projet, authentification (JWT, rôles), middlewares de sécurité, catalogue des ingrédients, `ConfirmModal`, routeur et page de connexion |
| Alexandre | Recettes : modèles, routes avec gestion public / privé, `SearchBar`, `Pagination`, liste, détail et formulaire de recette, supervision admin des recettes |
| Mattia | Listes de courses : modèles, routes sécurisées, pages Mes listes et Détail d'une liste, import des ingrédients d'une recette dans une liste |