# 🚀 Guide de Configuration - Aesthetic Academy

## Prérequis

- Node.js 18+ et npm
- PostgreSQL 14+
- Un compte Stripe (mode test pour le développement)

## Installation Étape par Étape

### 1. Installation des Dépendances

```bash
npm install
```

### 2. Configuration de la Base de Données PostgreSQL

#### Option A: PostgreSQL Local

```bash
# Créer une base de données
createdb aesthetic_academy

# Ou avec psql
psql -U postgres
CREATE DATABASE aesthetic_academy;
```

#### Option B: PostgreSQL Cloud (Recommandé pour Production)

Vous pouvez utiliser:
- [Supabase](https://supabase.com) (Gratuit)
- [Neon](https://neon.tech) (Gratuit)
- [Railway](https://railway.app)

### 3. Configuration des Variables d'Environnement

Copiez le fichier `.env.example` vers `.env`:

```bash
cp .env.example .env
```

Éditez `.env` et configurez les variables suivantes:

#### Variables Essentielles

```env
# Database
DATABASE_URL="postgresql://username:password@localhost:5432/aesthetic_academy"

# NextAuth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="[générez avec: openssl rand -base64 32]"

# Stripe (Mode Test)
STRIPE_PUBLIC_KEY="pk_test_..."
STRIPE_SECRET_KEY="sk_test_..."
```

#### Variables Optionnelles (OAuth)

```env
# Google OAuth (optionnel)
GOOGLE_CLIENT_ID="votre-client-id"
GOOGLE_CLIENT_SECRET="votre-client-secret"

# Facebook OAuth (optionnel)
FACEBOOK_CLIENT_ID="votre-app-id"
FACEBOOK_CLIENT_SECRET="votre-app-secret"
```

### 4. Configuration OAuth (Optionnel)

#### Google OAuth

1. Allez sur [Google Cloud Console](https://console.cloud.google.com)
2. Créez un nouveau projet
3. Activez Google+ API
4. Créez des credentials OAuth 2.0:
   - Authorized redirect URIs: `http://localhost:3000/api/auth/callback/google`
5. Copiez Client ID et Client Secret dans `.env`

#### Facebook OAuth

1. Allez sur [Facebook Developers](https://developers.facebook.com)
2. Créez une nouvelle app
3. Ajoutez "Facebook Login"
4. Valid OAuth Redirect URIs: `http://localhost:3000/api/auth/callback/facebook`
5. Copiez App ID et App Secret dans `.env`

### 5. Initialisation de Prisma

```bash
# Générer le client Prisma
npx prisma generate

# Créer les tables dans la base de données
npx prisma migrate dev --name init

# (Optionnel) Seed avec des données de test
npx prisma db seed
```

### 6. Créer un Utilisateur Admin

Vous pouvez créer un admin via Prisma Studio:

```bash
npx prisma studio
```

Ou exécuter ce script SQL directement:

```sql
-- Créer un admin avec mot de passe hashé (password: Admin123!)
-- Hash généré avec bcrypt rounds=12
INSERT INTO users (id, email, password, name, roles, "createdAt", "updatedAt")
VALUES (
  'admin-001',
  'admin@aestheticacademy.com',
  '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5TJTfqwqEAh3i',
  'Admin',
  ARRAY['ADMIN', 'INSTRUCTOR', 'STUDENT']::text[],
  NOW(),
  NOW()
);
```

Credentials:
- Email: `admin@aestheticacademy.com`
- Password: `Admin123!`

### 7. Lancer le Serveur de Développement

```bash
npm run dev
```

L'application sera accessible sur [http://localhost:3000](http://localhost:3000)

## 🎯 Configuration Stripe (Paiements)

### 1. Créer un Compte Stripe

1. Inscrivez-vous sur [Stripe](https://stripe.com)
2. Activez le mode Test
3. Récupérez vos clés API dans Dashboard > Developers > API Keys

### 2. Tester les Paiements

Utilisez ces cartes de test:

- **Succès**: `4242 4242 4242 4242`
- **Échec**: `4000 0000 0000 0002`
- **3D Secure**: `4000 0027 6000 3184`

Date d'expiration: N'importe quelle date future
CVC: N'importe quel 3 chiffres

## 🌍 Déploiement en Production

### Option 1: Vercel (Recommandé)

```bash
# Installer Vercel CLI
npm i -g vercel

# Déployer
vercel

# Configurer les variables d'environnement sur Vercel Dashboard
```

### Option 2: Docker

```bash
# Build
docker build -t aesthetic-academy .

# Run
docker run -p 3000:3000 aesthetic-academy
```

### Option 3: VPS (DigitalOcean, AWS, etc.)

```bash
# Build
npm run build

# Start avec PM2
npm install -g pm2
pm2 start npm --name "aesthetic-academy" -- start
```

## 📊 Base de Données en Production

### Migrations

```bash
# Déployer les migrations
npx prisma migrate deploy
```

### Backup

```bash
# PostgreSQL backup
pg_dump aesthetic_academy > backup.sql

# Restore
psql aesthetic_academy < backup.sql
```

## 🔒 Sécurité

### Avant de passer en production:

1. **Changez toutes les variables secrètes** (NEXTAUTH_SECRET, etc.)
2. **Activez HTTPS** obligatoire
3. **Configurez les CORS** correctement
4. **Activez Stripe en mode Production**
5. **Configurez les sauvegardes automatiques** de la DB
6. **Activez les logs** et monitoring
7. **Configurez un CDN** pour les assets statiques

## 🐛 Résolution de Problèmes

### Erreur: "Can't reach database server"

```bash
# Vérifier que PostgreSQL tourne
sudo systemctl status postgresql

# Vérifier la connexion
psql -h localhost -U username -d aesthetic_academy
```

### Erreur: "Prisma Client not found"

```bash
npx prisma generate
```

### Erreur NextAuth: "No secret provided"

Assurez-vous que `NEXTAUTH_SECRET` est défini dans `.env`

### Port 3000 déjà utilisé

```bash
# Utiliser un autre port
PORT=3001 npm run dev
```

## 📞 Support

Pour toute question, consultez:
- [Documentation Next.js](https://nextjs.org/docs)
- [Documentation Prisma](https://www.prisma.io/docs)
- [Documentation NextAuth.js](https://next-auth.js.org)
- [Documentation Stripe](https://stripe.com/docs)

---

**Bonne chance avec Aesthetic Academy ! 🎨✨**
