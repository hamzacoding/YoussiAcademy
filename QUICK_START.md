# 🚀 Quick Start - Démo en 5 Minutes

Guide ultra-rapide pour lancer une démo fonctionnelle d'Aesthetic Academy.

---

## 📋 Prérequis

- **Docker Desktop** ([Télécharger](https://www.docker.com/products/docker-desktop))
- **Compte Stripe** en mode test ([S'inscrire](https://dashboard.stripe.com/register))

---

## ⚡ Lancement Automatique

```bash
# 1. Rendre le script exécutable
chmod +x start-demo.sh

# 2. Lancer la démo
./start-demo.sh
```

Le script va :
1. ✅ Vérifier Docker
2. ✅ Créer `.env.production`
3. ✅ Générer les secrets
4. ✅ Construire l'image Docker
5. ✅ Démarrer PostgreSQL + l'app

**Temps total** : ~3-5 minutes

---

## 🔧 Lancement Manuel

### 1. Configuration Stripe (1 minute)

```bash
# Aller sur: https://dashboard.stripe.com/test/apikeys
# Copier:
# - Publishable key (pk_test_...)
# - Secret key (sk_test_...)
```

### 2. Créer .env.production (30 secondes)

```bash
cp .env.docker .env.production
```

Éditer `.env.production` :

```bash
# Obligatoire
DB_PASSWORD=demo123
NEXTAUTH_SECRET=$(openssl rand -base64 32)
NEXTAUTH_URL=http://localhost:3000

# Stripe (REQUIS)
STRIPE_PUBLIC_KEY=pk_test_VOTRE_CLE
STRIPE_SECRET_KEY=sk_test_VOTRE_CLE
STRIPE_WEBHOOK_SECRET=whsec_laisser_vide_pour_demo

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 3. Démarrer (2-3 minutes)

```bash
# Build + Start
docker-compose --env-file .env.production up --build
```

Attendre les messages :
- ✅ `Database ready`
- ✅ `Migrations complete`
- ✅ `Next.js server started`

---

## 🌐 Accès à la Démo

**URL** : [http://localhost:3000](http://localhost:3000)

### Créer un Compte Administrateur

1. Aller sur [http://localhost:3000/auth/signup](http://localhost:3000/auth/signup)
2. S'inscrire avec un email
3. **Donner le rôle ADMIN** :

```bash
# Dans un nouveau terminal
docker-compose exec db psql -U aesthetic_user -d aesthetic_academy

# Dans psql:
UPDATE users SET roles = ARRAY['STUDENT', 'INSTRUCTOR', 'ADMIN']::user_role[] WHERE email = 'votre-email@test.com';
\q
```

4. Reconnectez-vous → Vous aurez accès à tout !

---

## 🎯 Tester les Fonctionnalités

### En tant qu'Étudiant
1. Parcourir le catalogue : `/courses`
2. Voir les détails d'un cours
3. S'inscrire à un cours gratuit
4. Suivre sa progression : `/dashboard/student`

### En tant que Formateur
1. Créer un cours : `/dashboard/instructor/courses/create`
2. Ajouter modules et leçons
3. Upload une vidéo (Mux optionnel, peut utiliser YouTube URL)
4. Soumettre pour révision
5. Voir ses revenus : `/dashboard/instructor`
6. Demander un retrait : `/dashboard/instructor/payouts`

### En tant qu'Admin
1. Valider les cours : `/dashboard/admin/courses`
2. Gérer les payouts : `/dashboard/admin/payouts`
3. Voir toutes les statistiques

### Messagerie
1. Aller sur `/dashboard/messages`
2. Envoyer un message à un autre utilisateur
3. Recevoir une notification email (si EMAIL_SERVER configuré)

### Test de Paiement Stripe
1. Ajouter un cours payant au panier
2. Utiliser les cartes de test Stripe :
   - **Succès** : `4242 4242 4242 4242`
   - **Échec** : `4000 0000 0000 0002`
   - Date : n'importe quelle date future
   - CVC : n'importe quel 3 chiffres

---

## 📊 Commandes Utiles

```bash
# Voir les logs en temps réel
docker-compose logs -f

# Voir seulement les logs de l'app
docker-compose logs -f app

# Redémarrer l'app
docker-compose restart app

# Accéder à la base de données
docker-compose exec db psql -U aesthetic_user -d aesthetic_academy

# Voir l'état des conteneurs
docker-compose ps

# Arrêter tout
docker-compose down

# Arrêter ET supprimer les données
docker-compose down -v
```

---

## 🐛 Problèmes Courants

### "Port 3000 already in use"
```bash
# Trouver et arrêter le processus
lsof -ti:3000 | xargs kill -9

# Ou changer le port dans docker-compose.yml
ports:
  - "3001:3000"  # Utiliser 3001 au lieu de 3000
```

### "Database connection failed"
```bash
# Attendre que PostgreSQL soit prêt (peut prendre 30s)
docker-compose logs db

# Ou redémarrer
docker-compose restart db
docker-compose restart app
```

### "Next.js build failed"
```bash
# Rebuild complet
docker-compose down
docker-compose build --no-cache
docker-compose up
```

### Stripe webhook ne fonctionne pas en local
**Normal !** Les webhooks nécessitent une URL publique.

**Solutions** :
1. Utiliser Stripe CLI pour tester localement ([Guide](https://stripe.com/docs/stripe-cli))
2. Ou déployer sur DigitalOcean/Railway (voir DEPLOYMENT.md)

---

## 📧 Tester les Emails

### Sans SMTP (par défaut)
Les emails sont loggés dans la console :
```bash
docker-compose logs -f app | grep "EMAIL"
```

### Avec Gmail SMTP
Dans `.env.production` :
```bash
EMAIL_SERVER=smtp://votre-email@gmail.com:votre-app-password@smtp.gmail.com:587
EMAIL_FROM=noreply@aestheticacademy.com
```

**Note** : Créer un [App Password](https://support.google.com/accounts/answer/185833) pour Gmail.

---

## 🎥 Tester l'Upload Vidéo Mux

1. Créer un compte sur [mux.com](https://mux.com) (gratuit 1000 min)
2. Obtenir les clés API : Dashboard > Settings > Access Tokens
3. Ajouter dans `.env.production` :
```bash
NEXT_PUBLIC_MUX_TOKEN_ID=your-token-id
NEXT_PUBLIC_MUX_TOKEN_SECRET=your-token-secret
```
4. Redémarrer : `docker-compose restart app`
5. Dans l'éditeur de cours, l'upload Mux sera disponible

---

## 🚀 Prochaine Étape : Production

Une fois la démo testée, déployer en production :

**Voir** : [DEPLOYMENT.md](./DEPLOYMENT.md)

Options recommandées :
- **DigitalOcean** : $12/mois - Contrôle total
- **Railway** : Gratuit puis $5/mois - Le plus simple
- **Render** : Gratuit puis $7/mois - Alternative Railway

---

## 📞 Besoin d'Aide ?

- 📚 [README.md](./README.md) - Documentation complète
- 🚀 [DEPLOYMENT.md](./DEPLOYMENT.md) - Guide de déploiement
- 📖 [CHANGELOG.md](./CHANGELOG.md) - Historique des versions

---

**🎉 Profitez de votre démo Aesthetic Academy !**
