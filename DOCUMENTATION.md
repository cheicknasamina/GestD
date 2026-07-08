# Documentation de GestD (Gestion & Suivi Délégués)

GestD est une solution complète de gestion pour les délégués médicaux (suivi de plannings, géolocalisation des visites, saisie de commandes pharmaceutiques et conformité). Le projet est architecturé sous forme de monorepo orchestré avec **Turborepo** et géré via **pnpm**.

---

## 1. Description de l'Architecture du Projet

Le monorepo est divisé en applications applicatives (`apps/`) et modules de logique partagée (`packages/`) :

### Applications (`apps/`)

- **`apps/api` (Port `3000`)** :
  API REST sous Next.js (Serverless Routes). C'est le point d'entrée unique pour la logique de backend (authentification, commandes, visites, établissements).
- **`apps/mobile` (Port `3001`)** :
  Application web mobile-first sous Next.js, conçue pour les délégués sur le terrain (consultation des fiches produits, enregistrement GPS des visites, signatures électroniques, prise de commandes).
- **`apps/admin` (Port `3002`)** :
  Tableau de bord d'administration développé avec Next.js et Electron (permet de visualiser les statistiques régionales, d'auditer les itinéraires, et de gérer le catalogue produits/délégués/médecins).

### Packages partagés (`packages/`)

- **`packages/database`** : La couche de données contenant le schéma Prisma (`schema.prisma`), les migrations SQL et le script d'initialisation de données (`seed.ts`).
- **`packages/types`** : Modèles TypeScript partagés et schémas de validation Zod.
- **`packages/utils`** : Utilitaires globaux comme le client d'API préconfiguré (`apiClient`) injectant automatiquement le token JWT.
- **`packages/ui`** : Composants graphiques UI réutilisables (Button, Input, Card) pour garantir la cohérence visuelle.

---

## 2. Procédure pour un Test Local Pas à Pas

Suivez ces instructions pour démarrer et tester GestD sur votre machine locale.

### Prérequis

- **Node.js** (v18+)
- **pnpm** (installable avec `npm install -g pnpm`)
- **MySQL** (serveur local en cours d'exécution)

---

### Étape 1 : Fichier de configuration d'environnement

Créez ou modifiez le fichier `.env` à la racine du projet (un fichier `.env.example` est fourni) :

```env
# URL de connexion à votre serveur MySQL
DATABASE_URL="mysql://root:password@localhost:3306/gestd"

# Clé secrète de signature des sessions JWT
JWT_SECRET="votre-cle-secrete-super-robuste-jwt"
JWT_EXPIRES_IN="7d"

# URL d'accès du serveur d'API (utilisé par l'admin et le mobile)
NEXT_PUBLIC_API_URL="http://localhost:3000/api"
```

---

### Étape 2 : Installation des dépendances et liaisons symboliques

Exécutez la commande suivante à la racine pour installer toutes les dépendances du monorepo :

```bash
pnpm install
```

---

### Étape 3 : Initialisation de la Base de Données & Seeding

1. Rendez-vous dans le dossier de la base de données :
   ```bash
   cd packages/database
   ```
2. Générez le client Prisma typé localement :
   ```bash
   npx prisma generate
   ```
3. Créez les tables dans votre base de données locale (MySQL) et appliquez les schémas :
   ```bash
   npx prisma db push
   ```
4. Initialisez la base de données avec les données de démonstration (Comptes admin, Délégué rep, Produits cardiovasculaires, Médecins, Régions) :
   ```bash
   npx prisma db seed
   ```
5. Retournez à la racine :
   ```bash
   cd ../..
   ```

---

### Étape 4 : Lancer le Serveur de Développement

Pour lancer simultanément toutes les applications (Backend API, Mobile App, Admin Dashboard) en mode développement, exécutez à la racine :

```bash
pnpm dev
```

---

### Étape 5 : Comptes de Test

Une fois les serveurs lancés, vous pouvez accéder aux interfaces avec les comptes de démonstration suivants :

- **Tableau de Bord Admin** : `http://localhost:3002/`
  - **Email** : `admin@gestd.com`
  - **Mot de passe** : `password123`

- **Application Mobile Délégué** : `http://localhost:3001/`
  - **Email** : `rep@gestd.com`
  - **Mot de passe** : `password123`

- **Serveur d'API (Vérification Santé)** : `http://localhost:3000/api/health`
  - Doit renvoyer `{"status":"ok"}`.
