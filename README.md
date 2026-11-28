# Gestion de Recettes et Listes de Courses

Application Fullstack permettant de gérer des recettes (privées ou publiques), un catalogue global d'ingrédients et des listes de courses personnelles, avec gestion des rôles (`USER` et `ADMIN`).

## Stack technique

- **Backend :** Node.js, Express, Sequelize, PostgreSQL (Docker), JWT (`jsonwebtoken`), `bcryptjs`
- **Frontend :** React, Vite, React Router, Axios

---

## Installation et lancement du projet

### 1. Cloner le dépôt

```bash
git clone [https://github.com/lusbustus/gestion-recettes-courses.git](https://github.com/lusbustus/gestion-recettes-courses.git)
cd gestion-recettes-courses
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
gestion-recettes-courses/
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
        ├── components/     # Composants génériques réutilisables
        └── views/          # Vues principales de l'application
```