/* Calcule les en-têtes HMAC pour AWAKS */
PROCÉDURE CalcAwaksHmacHeaders(méthode est une chaîne, chemin est une chaîne, corps est une chaîne, idClé est une chaîne, secretBase64 est une chaîne, horodatageUTC est un entier)
/* méthode: "POST" / "GET", en MAJUSCULES
   chemin: chemin exact (sans query), ex: "/api/payment"
   corps: contenu exact envoyé (JSON, UTF-8)
   idClé: identifiant de clé (ex: "tpe01")
   secretBase64: secret en Base64 (correspondant à idClé côté serveur)
   horodatageUTC: secondes Unix UTC (doit être proche de l'heure serveur, tolérance ±300s) */

SI méthode = "" OU chemin = "" OU idClé = "" OU secretBase64 = "" ALORS
   Erreur("Paramètres manquants pour HMAC")
   RENVOYER Null
FIN

// 1) Hash SHA256 du corps (UTF-8) → hex
LOCAL tamponCorps est un buffer = ChaîneVersTampon(corps, encUTF8)
LOCAL tamponHashCorps est un buffer = Hachage(tamponCorps, hashSHA256)
LOCAL hashCorpsHex est une chaîne = TamponVersHexa(tamponHashCorps)

// 2) Chaîne canonique: "<MÉTHODE>\n<CHEMIN>\n<HORODATAGE>\n<HASH_CORPS_SHA256_HEX>"
LOCAL canonique est une chaîne = Majuscule(méthode) + RC + chemin + RC + ChaîneConstruit(horodatageUTC) + RC + hashCorpsHex

// 3) Secret (Base64 → bytes)
LOCAL tamponSecret est un buffer = Base64Décode(secretBase64)
SI tamponSecret = Null ALORS
   Erreur("Secret Base64 invalide")
   RENVOYER Null
FIN

// 4) Signature HMAC-SHA256(canonique, secret) → Base64
LOCAL tamponSignature est un buffer = HMAC(canonique, tamponSecret, hashSHA256)
LOCAL signatureB64 est une chaîne = Base64Encode(tamponSignature)

// 5) Retour des en-têtes
LOCAL enTêtes est un tableau associatif de chaînes
enTêtes["X-Awaks-Key"] = idClé
enTêtes["X-Awaks-Timestamp"] = ChaîneConstruit(horodatageUTC)
enTêtes["X-Awaks-Signature"] = signatureB64
RENVOYER enTêtes
