# Configuration de Mux pour l'upload vidéo

Mux est la plateforme vidéo utilisée par Aesthetic Academy pour l'hébergement, la diffusion et la protection des vidéos de formations.

## Pourquoi Mux ?

- **Qualité adaptative** : Ajustement automatique de la qualité selon la connexion
- **DRM et protection** : Watermarking dynamique et protection anti-téléchargement
- **Analytics** : Statistiques détaillées de visionnage
- **CDN global** : Diffusion rapide dans le monde entier
- **Optimisation automatique** : Encodage multi-résolution automatique

## Étapes de configuration

### 1. Créer un compte Mux

1. Allez sur [https://mux.com](https://mux.com)
2. Créez un compte (essai gratuit disponible)
3. Accédez au Dashboard

### 2. Obtenir les clés API

1. Dans le Dashboard Mux, allez dans **Settings** → **Access Tokens**
2. Cliquez sur **Generate new token**
3. Nom du token : `Aesthetic Academy Production`
4. Permissions :
   - ✅ Mux Video (Read + Write)
   - ✅ Mux Data (Read)
5. Notez le **Token ID** et le **Token Secret**

### 3. Configurer les variables d'environnement

Ajoutez ces lignes à votre fichier `.env.local` :

```bash
NEXT_PUBLIC_MUX_TOKEN_ID="your-token-id-here"
NEXT_PUBLIC_MUX_TOKEN_SECRET="your-token-secret-here"
```

⚠️ **Important** : Ces variables doivent commencer par `NEXT_PUBLIC_` car elles sont utilisées côté client pour les uploads directs.

### 4. Configurer les webhooks (optionnel)

Pour recevoir des notifications sur l'état des vidéos :

1. Dans le Dashboard Mux, allez dans **Settings** → **Webhooks**
2. Ajoutez un nouveau webhook :
   - URL : `https://votre-domaine.com/api/webhooks/mux`
   - Événements :
     - `video.asset.ready`
     - `video.asset.errored`
     - `video.upload.asset_created`

3. Notez le **Webhook Secret** et ajoutez-le à `.env.local` :

```bash
MUX_WEBHOOK_SECRET="your-webhook-secret"
```

## Utilisation dans l'application

### Pour les formateurs

1. Lors de la création d'une leçon vidéo dans le **Course Editor**
2. Sélectionnez le type **VIDEO**
3. Deux options sont disponibles :
   - **Option 1 (recommandée)** : Upload vers Mux
     - Cliquez sur "Choisir une vidéo"
     - Sélectionnez votre fichier vidéo (max 5GB)
     - L'upload et le traitement se font automatiquement
     - Le playback ID est enregistré automatiquement
   - **Option 2** : URL externe (YouTube, Vimeo, etc.)

### Formats vidéo supportés

- MP4 (H.264)
- MOV
- AVI
- WebM
- Et la plupart des formats vidéo standards

### Limites

- **Taille maximale** : 5GB par vidéo
- **Durée** : Aucune limite
- **Résolution** : Jusqu'à 4K (recommandé : 1080p)

## Fonctionnalités avancées (À venir)

### DRM et Watermarking

Pour activer la protection DRM :

```typescript
// Dans lib/mux.ts
new_asset_settings: {
  playback_policy: ["signed"], // Au lieu de ["public"]
  encoding_tier: "baseline",
  watermark: {
    url: "https://votre-cdn.com/watermark.png",
    position: "bottom-right"
  }
}
```

### Watermarking dynamique

Ajoutez le nom de l'étudiant sur chaque vidéo :

```typescript
// Dans le lecteur vidéo
const watermarkUrl = `https://image.mux.com/${playbackId}/thumbnail.jpg?text=${encodeURIComponent(userName)}&time=0`;
```

## Tarification Mux

- **Essai gratuit** : 1000 minutes de streaming
- **Starter** : ~5$/1000 minutes de visionnage
- **Professional** : Tarifs dégressifs selon le volume

💡 **Conseil** : Commencez avec l'offre gratuite pour tester, puis passez au plan payant lors du lancement.

## Support

- Documentation Mux : https://docs.mux.com
- Support Aesthetic Academy : voir CONTRIBUTING.md
