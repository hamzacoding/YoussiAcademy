# 🎨 Aesthetic Academy - Plateforme LMS

Plateforme de formation en ligne (LMS) spécialisée dans le domaine de l'esthétique : maquillage, coiffure, onglerie, extensions de cils, soins du visage, etc.

## ✨ Fonctionnalités Principales

### Phase 1 - MVP (En cours)
- ✅ Authentification multi-rôles (Étudiant, Formateur, Admin)
- ✅ Interface multilingue (FR, EN, AR, RU) avec support RTL
- ✅ Design élégant et haut de gamme
- 🚧 Espace Formateur (création et gestion de cours)
- 🚧 Espace Étudiant (catalogue, achat, visionnage de cours)
- 🚧 Paiements Stripe (EUR)
- 🚧 Panneau d'Administration

### Phase 2 - Localisation Algérie (À venir)
- Détection géographique par IP
- Paiement ChargP (API)
- Paiement manuel (CCP/Bancaire avec upload de preuve)
- Devise DZD

### Phase 3 - Internationalisation Complète (À venir)
- Support USD (Stripe)
- Support RUB (Tinkoff/Sberbank)
- Conversion de devises en temps réel

### Phase 4 - Fonctionnalités Avancées (À venir)
- Protection vidéo DRM + Watermarking
- Système de quiz et certificats
- Analytics avancés pour formateurs
- Système d'avis et notation

## 🛠️ Stack Technique

### Frontend
- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **UI**: Tailwind CSS avec design system personnalisé
- **Auth**: NextAuth.js
- **i18n**: next-intl

### Backend
- **API**: Next.js API Routes
- **Database**: PostgreSQL
- **ORM**: Prisma

### Services Externes
- **Paiements**: Stripe, ChargP (Phase 2), Tinkoff/Sberbank (Phase 3)
- **Vidéo**: Mux (recommandé, Phase 4)
- **Geo-IP**: MaxMind ou ip-api.com (Phase 2)

## 🎨 Design System

### Palette de Couleurs
- **Primary**: Beige doré (#b58d63)
- **Champagne**: #e0c5a2
- **Rose Poudré**: #e8929e
- **Or Rose**: #e0937e
- **Gris Perle**: #737373
- **Bordeaux**: #995066 (accent)

### Typographie
- **Titres**: Playfair Display (Serif élégant)
- **Corps**: Inter (Sans-Serif moderne)
- **Arabe**: Tajawal

## 📦 Installation

```bash
# Cloner le repository
git clone <repo-url>
cd YoussiAcademy

# Installer les dépendances
npm install

# Configurer les variables d'environnement
cp .env.example .env
# Éditer .env avec vos credentials

# Générer le client Prisma
npx prisma generate

# Lancer les migrations de base de données
npx prisma migrate dev

# Lancer le serveur de développement
npm run dev
```

## 🔐 Variables d'Environnement

Voir `.env.example` pour la liste complète des variables requises.

### Essentielles pour le MVP
- `DATABASE_URL`: URL de connexion PostgreSQL
- `NEXTAUTH_URL`: URL de l'application (http://localhost:3000 en dev)
- `NEXTAUTH_SECRET`: Clé secrète pour NextAuth (générer avec `openssl rand -base64 32`)
- `STRIPE_PUBLIC_KEY` et `STRIPE_SECRET_KEY`: Credentials Stripe

### OAuth (Optionnel)
- `GOOGLE_CLIENT_ID` et `GOOGLE_CLIENT_SECRET`
- `FACEBOOK_CLIENT_ID` et `FACEBOOK_CLIENT_SECRET`

## 🗄️ Schéma de Base de Données

### Tables Principales
- **users**: Utilisateurs avec rôles multiples
- **courses**: Formations créées par les formateurs
- **modules**: Modules d'une formation
- **lessons**: Leçons (vidéo, texte, PDF, quiz)
- **enrollments**: Inscriptions des étudiants aux cours
- **lesson_progress**: Progression des étudiants
- **payments**: Transactions de paiement
- **reviews**: Avis et notes des cours

## 👥 Rôles Utilisateurs

### STUDENT
- Accède aux cours (gratuits ou achetés)
- Suit sa progression
- Laisse des avis

### INSTRUCTOR
- Crée et gère ses cours
- Suit ses revenus
- Interagit avec ses étudiants

### ADMIN
- Gère la plateforme
- Valide les cours et paiements
- Gère les payouts des formateurs

**Note**: Un utilisateur peut avoir plusieurs rôles simultanément.

## 🌍 Internationalisation

L'application supporte 4 langues :
- **Français** (fr) - Par défaut
- **English** (en)
- **العربية** (ar) - avec support RTL
- **Русский** (ru)

Les fichiers de traduction se trouvent dans `/messages/`.

## 📱 Pages Principales

- `/` - Page d'accueil
- `/auth/signin` - Connexion
- `/auth/register` - Inscription
- `/courses` - Catalogue de cours
- `/dashboard` - Sélection d'espace (Étudiant/Formateur/Admin)
- `/dashboard/student` - Espace Étudiant
- `/dashboard/instructor` - Espace Formateur
- `/dashboard/admin` - Panneau Admin

## 🚀 Déploiement

### Prérequis
- Node.js 18+
- PostgreSQL 14+
- Compte Stripe (mode test pour le dev)

### Production
```bash
# Build
npm run build

# Start
npm start
```

## 📝 Structure du Projet

```
YoussiAcademy/
├── messages/              # Fichiers de traduction i18n
├── prisma/
│   └── schema.prisma     # Schéma de base de données
├── src/
│   ├── app/              # Routes Next.js (App Router)
│   │   ├── api/          # API Routes
│   │   ├── auth/         # Pages d'authentification
│   │   ├── dashboard/    # Dashboards (Student, Instructor, Admin)
│   │   └── courses/      # Pages de cours
│   ├── components/       # Composants React réutilisables
│   ├── lib/              # Utilitaires et configurations
│   └── types/            # Types TypeScript
├── tailwind.config.ts    # Configuration Tailwind
└── next.config.mjs       # Configuration Next.js
```

## 🤝 Contribution

Ce projet est en développement actif. Phase MVP en cours.

## 📄 Licence

Propriétaire - Tous droits réservés

---

**Développé avec 💎 pour l'excellence en esthétique**
