# MasterclassHub — Plateforme de Billetterie, Vitrine & Paiement Mobile Money

Mini-application web clé en main conçue pour être partagée dans les forums (WhatsApp, Facebook, Telegram), présenter le **lieu**, la **date**, le **tarif**, la **biographie** et les **anciennes masterclasses (photos & témoignages)**, encaisser directement par **Orange Money & MTN Mobile Money (sans RCCM)**, et délivrer un **Pass QR Code anti-fraude**.

## 1. Démarrage rapide en local

```powershell
npm install
npm run db:setup
npm run dev
```

- **Lien public à partager** : `http://localhost:3000` (ou `http://localhost:3000/m/masterclass-intensive-edition-excellence`)
- **Espace Organisateur (Back-Office)** : `http://localhost:3000/admin`
  - **Email par défaut** : `admin@masterclass.com`
  - **Mot de passe par défaut** : `AdminMasterclass2026!`

## 2. Configurer Orange Money & MTN Mobile Money (Sans RCCM / Spécial Freelance)

Rendez-vous dans **`/admin/settings`** pour activer en 1 clic l'un des modes suivants :

1. **Fapshi (`fapshi.com`) — Recommandé Zone XAF / Cameroun sans RCCM** :
   - Créez un compte particulier/informel sur Fapshi, créez un *Service* et collez votre `apiuser` et `apikey` dans `/admin/settings`.
   - Activez le mode Live : vos clients paient par Orange Money ou MTN MoMo et reçoivent leur QR Code automatiquement.
2. **MoneyFusion (`moneyfusion.net`) — Afrique de l'Ouest & Centrale sans RCCM** :
   - Créez un compte profil particulier et collez votre URL d'API MoneyFusion dans `/admin/settings`.
3. **Direct Orange Money & MTN MoMo (Zéro compte externe — Actif immédiatement)** :
   - Renseignez simplement vos numéros Orange Money et MTN MoMo dans `/admin/settings`.
   - Le client paie par code USSD direct, colle sa référence SMS, et vous cliquez sur **"Valider & Émettre QR"** dans `/admin`.

## 3. Mise en ligne rapide aujourd'hui

- **Option A (Railway / Render — 3 minutes, garde SQLite tel quel)** :
  - Poussez ce dossier sur un dépôt GitHub privé, connectez-le à Railway ou Render avec un volume persistant, commande de build `npm run db:setup && npm run build`, commande de start `npm run start`.
- **Option B (Vercel + PostgreSQL gratuit Neon/Supabase — 5 minutes)** :
  - Dans `prisma/schema.prisma`, remplacez `provider = "sqlite"` par `provider = "postgresql"`, collez votre `DATABASE_URL` Neon/Supabase dans les variables d'environnement Vercel, et déployez.
