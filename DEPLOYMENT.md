# 🚀 Guide de Déploiement - Aesthetic Academy

Ce guide vous aidera à déployer Aesthetic Academy en production avec Docker.

---

## 📋 Table des Matières

1. [Déploiement Local (Test)](#déploiement-local-test)
2. [Déploiement Production](#déploiement-production)
3. [Plateformes Supportées](#plateformes-supportées)
4. [Configuration](#configuration)
5. [Maintenance](#maintenance)
6. [Troubleshooting](#troubleshooting)

---

## 🏠 Déploiement Local (Test)

### Prérequis
- Docker Desktop installé ([Télécharger](https://www.docker.com/products/docker-desktop))
- Git

### Étapes

```bash
# 1. Cloner le projet (si pas déjà fait)
git clone <votre-repo-url>
cd YoussiAcademy

# 2. Créer le fichier .env.production
cp .env.docker .env.production

# 3. Éditer .env.production avec vos credentials
# MINIMUM REQUIS :
# - DB_PASSWORD (choisir un mot de passe sécurisé)
# - NEXTAUTH_SECRET (générer avec: openssl rand -base64 32)
# - STRIPE_PUBLIC_KEY, STRIPE_SECRET_KEY (compte Stripe en mode test)
nano .env.production

# 4. Générer NEXTAUTH_SECRET (si besoin)
openssl rand -base64 32

# 5. Construire et lancer
docker-compose --env-file .env.production up --build

# 6. Attendre que tout démarre (~2-3 minutes)
# Vous verrez :
# ✅ Database ready
# ✅ Migrations complete
# ✅ Next.js server started
```

**Accéder à l'application** : [http://localhost:3000](http://localhost:3000)

### Arrêter le Déploiement

```bash
# Arrêter les conteneurs
docker-compose down

# Arrêter ET supprimer les données
docker-compose down -v
```

---

## 🌐 Déploiement Production

### Option 1 : DigitalOcean (Recommandé)

**Coût** : ~$12/mois (Droplet 2GB RAM)

#### 1. Créer un Droplet

```bash
# Sur DigitalOcean Dashboard
1. Create Droplet
2. Choose: Ubuntu 22.04 LTS
3. Size: Basic - 2GB RAM ($12/mois)
4. Add SSH Key
5. Create Droplet
```

#### 2. Configurer le Serveur

```bash
# Se connecter au serveur
ssh root@your-droplet-ip

# Installer Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sh get-docker.sh

# Installer Docker Compose
apt install docker-compose -y

# Cloner le projet
git clone <votre-repo-url>
cd YoussiAcademy

# Créer .env.production
cp .env.docker .env.production
nano .env.production
```

#### 3. Configuration Production

```bash
# Dans .env.production, mettre :
NEXTAUTH_URL=https://votre-domaine.com
NEXT_PUBLIC_APP_URL=https://votre-domaine.com
DB_PASSWORD=VotreMdpSuperSecurise123!
NEXTAUTH_SECRET=$(openssl rand -base64 32)

# Stripe en mode LIVE (production)
STRIPE_PUBLIC_KEY=pk_live_...
STRIPE_SECRET_KEY=sk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...
```

#### 4. Lancer en Production

```bash
# Build et lancement
docker-compose --env-file .env.production up -d --build

# Vérifier les logs
docker-compose logs -f app

# Vérifier que tout fonctionne
curl http://localhost:3000
```

#### 5. Configurer le Domaine

```bash
# Installer Nginx
apt install nginx -y

# Créer la config Nginx
nano /etc/nginx/sites-available/aesthetic-academy
```

**Contenu de la config Nginx** :

```nginx
server {
    listen 80;
    server_name votre-domaine.com www.votre-domaine.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

```bash
# Activer la config
ln -s /etc/nginx/sites-available/aesthetic-academy /etc/nginx/sites-enabled/
nginx -t
systemctl restart nginx

# Installer Certbot (SSL gratuit)
apt install certbot python3-certbot-nginx -y
certbot --nginx -d votre-domaine.com -d www.votre-domaine.com
```

**✅ Votre site est maintenant en ligne avec HTTPS !**

---

### Option 2 : Railway (Le Plus Simple)

**Coût** : Gratuit (500h/mois) puis ~$5/mois

#### 1. Préparer le Projet

```bash
# Créer railway.json
echo '{
  "build": {
    "builder": "NIXPACKS"
  },
  "deploy": {
    "startCommand": "npm run start",
    "restartPolicyType": "ON_FAILURE",
    "restartPolicyMaxRetries": 10
  }
}' > railway.json
```

#### 2. Déployer

```bash
# 1. Aller sur railway.app
# 2. New Project > Deploy from GitHub
# 3. Sélectionner le repo YoussiAcademy
# 4. Ajouter PostgreSQL (Add Service > Database > PostgreSQL)
# 5. Ajouter les variables d'environnement :
#    - Copier DATABASE_URL depuis PostgreSQL service
#    - Ajouter NEXTAUTH_SECRET
#    - Ajouter STRIPE_*
#    - Ajouter NEXTAUTH_URL (utiliser l'URL généré par Railway)
# 6. Deploy !
```

**✅ Déployé automatiquement !**

---

### Option 3 : Render

**Coût** : Gratuit puis $7/mois

```bash
# 1. Aller sur render.com
# 2. New > Web Service
# 3. Connect GitHub repo
# 4. Configuration :
#    - Name: aesthetic-academy
#    - Environment: Docker
#    - Region: Frankfurt (EU)
#    - Instance Type: Free (ou Starter $7)
# 5. Ajouter PostgreSQL (New > PostgreSQL)
# 6. Ajouter variables d'environnement
# 7. Create Web Service
```

---

## ⚙️ Configuration

### Variables d'Environnement Essentielles

| Variable | Description | Exemple |
|----------|-------------|---------|
| `DB_PASSWORD` | Mot de passe PostgreSQL | `SecurePass123!` |
| `NEXTAUTH_URL` | URL publique de l'app | `https://academy.com` |
| `NEXTAUTH_SECRET` | Secret NextAuth | Généré avec openssl |
| `STRIPE_PUBLIC_KEY` | Clé publique Stripe | `pk_live_...` |
| `STRIPE_SECRET_KEY` | Clé secrète Stripe | `sk_live_...` |
| `STRIPE_WEBHOOK_SECRET` | Secret webhook Stripe | `whsec_...` |

### Variables Optionnelles

| Variable | Description |
|----------|-------------|
| `GOOGLE_CLIENT_ID` | OAuth Google |
| `FACEBOOK_CLIENT_ID` | OAuth Facebook |
| `NEXT_PUBLIC_MUX_TOKEN_ID` | Upload vidéo Mux |
| `EMAIL_SERVER` | SMTP pour emails |

---

## 🔧 Maintenance

### Sauvegardes Base de Données

```bash
# Backup manuel
docker exec aesthetic_academy_db pg_dump -U aesthetic_user aesthetic_academy > backup.sql

# Restaurer
cat backup.sql | docker exec -i aesthetic_academy_db psql -U aesthetic_user -d aesthetic_academy
```

### Mise à Jour de l'Application

```bash
# Pull dernières modifications
cd YoussiAcademy
git pull origin main

# Rebuild et redémarrer
docker-compose --env-file .env.production up -d --build

# Vérifier les logs
docker-compose logs -f app
```

### Monitoring

```bash
# Voir les logs en temps réel
docker-compose logs -f

# Stats des conteneurs
docker stats

# Espace disque
df -h
```

---

## 🐛 Troubleshooting

### L'application ne démarre pas

```bash
# Vérifier les logs
docker-compose logs app

# Problème commun : migrations
docker-compose exec app npx prisma migrate deploy
```

### Erreur "Database connection failed"

```bash
# Vérifier que PostgreSQL est démarré
docker-compose ps

# Redémarrer la DB
docker-compose restart db
```

### Erreur "NEXTAUTH_SECRET not set"

```bash
# Générer et ajouter à .env.production
openssl rand -base64 32
```

### Stripe Webhook ne fonctionne pas

```bash
# 1. Obtenir l'URL de webhook : https://votre-domaine.com/api/webhooks/stripe
# 2. Aller dans Stripe Dashboard > Developers > Webhooks
# 3. Add endpoint avec l'URL ci-dessus
# 4. Sélectionner : checkout.session.completed
# 5. Copier le webhook secret dans .env.production
```

### Espace disque plein

```bash
# Nettoyer les images Docker inutilisées
docker system prune -a

# Nettoyer les volumes
docker volume prune
```

---

## 📊 Performance

### Recommandations Production

- **Minimum** : 2GB RAM, 2 CPU cores
- **Optimal** : 4GB RAM, 4 CPU cores
- **Database** : PostgreSQL 15+ avec 20GB storage
- **CDN** : Cloudflare (gratuit) devant l'app

### Optimisations

```bash
# 1. Activer la compression Nginx
gzip on;
gzip_types text/plain text/css application/json application/javascript;

# 2. Configurer le cache
proxy_cache_path /var/cache/nginx levels=1:2 keys_zone=STATIC:10m;

# 3. Rate limiting (dans Nginx)
limit_req_zone $binary_remote_addr zone=mylimit:10m rate=10r/s;
```

---

## 🔒 Sécurité Production

### Checklist

- [ ] HTTPS activé (Certbot/Let's Encrypt)
- [ ] Variables d'environnement sécurisées
- [ ] Backups automatiques configurés
- [ ] Firewall activé (UFW sur Ubuntu)
- [ ] Monitoring des logs
- [ ] Rate limiting activé
- [ ] Stripe en mode LIVE
- [ ] Passwords forts pour DB

### Configurer le Firewall

```bash
# Installer UFW
apt install ufw

# Autoriser SSH, HTTP, HTTPS
ufw allow ssh
ufw allow 80
ufw allow 443

# Activer
ufw enable
```

---

## 📞 Support

Pour toute question sur le déploiement :
- 📧 Email : support@aestheticacademy.com
- 📚 Docs : [README.md](./README.md)
- 🐛 Issues : GitHub Issues

---

**🎉 Félicitations ! Votre plateforme est maintenant en production !**
