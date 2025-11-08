# 🔐 Comptes par Défaut - YoussiAcademy

Ce fichier liste les comptes créés automatiquement lors du seed de la base de données.

---

## 👥 Comptes Pré-configurés

### 👨‍🏫 Compte Formateur

**Nom complet** : ZEROUALA Yousra
**Email** : `admin@youssieyelashes.com`
**Mot de passe** : `YoussiAcademy2025!`
**Rôles** : STUDENT, INSTRUCTOR

**Accès** :
- Dashboard Étudiant
- Dashboard Formateur (création de cours)
- Messagerie
- Demandes de payout

---

### 🛡️ Compte Administrateur

**Nom complet** : ZEROUALA Hamza
**Email** : `hamzacoding@gmail.com`
**Mot de passe** : `YoussiAcademy2025!`
**Rôles** : STUDENT, INSTRUCTOR, ADMIN

**Accès** :
- Dashboard Étudiant
- Dashboard Formateur
- **Dashboard Admin** (validation cours, payouts)
- Messagerie
- Tous les privilèges

---

## 🚀 Utilisation

### Lors du Premier Démarrage

Les comptes sont créés automatiquement au premier lancement :

```bash
# Avec Docker
./start-demo.sh

# Ou manuellement
docker-compose up --build
```

Le script `docker-entrypoint.sh` exécute automatiquement :
```bash
npx prisma db seed
```

### Créer les Comptes Manuellement

Si vous voulez re-créer les comptes :

```bash
# En développement local
npm run prisma:seed

# Avec Docker
docker-compose exec app npm run prisma:seed
```

---

## ⚠️ Sécurité - IMPORTANT

### En Production

**VOUS DEVEZ ABSOLUMENT** :

1. **Changer les mots de passe** immédiatement après le premier déploiement

2. **Supprimer le seed script** ou le désactiver dans `docker-entrypoint.sh` :
```bash
# Commenter cette ligne :
# npx prisma db seed || echo "⚠️  Seed already done"
```

3. **Utiliser des mots de passe forts** :
```bash
# Générer un mot de passe sécurisé
openssl rand -base64 32
```

4. **Activer l'authentification 2FA** (à implémenter)

---

## 🔄 Réinitialiser un Mot de Passe

### Via la Base de Données

```bash
# Se connecter à la DB
docker-compose exec db psql -U youssi_user -d youssi_academy

# Générer un nouveau hash
# (utiliser bcrypt avec 10 rounds)
UPDATE users
SET password = '$2a$10$VOTRE_NOUVEAU_HASH'
WHERE email = 'admin@youssieyelashes.com';
```

### Via un Script

Créer un fichier `reset-password.ts` :

```typescript
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const newPassword = await bcrypt.hash('VotreNouveauMotDePasse', 10);

  await prisma.user.update({
    where: { email: 'admin@youssieyelashes.com' },
    data: { password: newPassword },
  });

  console.log('✅ Password updated!');
}

main();
```

---

## 📝 Notes

- Les comptes sont créés avec `emailVerified: new Date()` (pas besoin de vérification)
- Le mot de passe par défaut est hashé avec bcrypt (10 rounds)
- L'upsert empêche les doublons (safe pour re-seed)
- Les comptes sont créés uniquement s'ils n'existent pas déjà

---

## 🔗 Liens Utiles

- [README.md](./README.md) - Documentation principale
- [DEPLOYMENT.md](./DEPLOYMENT.md) - Guide de déploiement
- [QUICK_START.md](./QUICK_START.md) - Démarrage rapide

---

**⚠️ NE JAMAIS committer ce fichier avec des mots de passe réels en production !**
