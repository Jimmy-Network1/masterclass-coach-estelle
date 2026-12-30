import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import crypto from "crypto";

const prisma = new PrismaClient();

function signQrSeed(
  ticketNumber: string,
  registrationId: string,
  masterclassId: string
) {
  const secret =
    process.env.QR_HMAC_SECRET ||
    "masterclass_hub_qr_hmac_anti_fraud_secret_key_2026";
  const sig = crypto
    .createHmac("sha256", secret)
    .update(`${ticketNumber}:${registrationId}:${masterclassId}`)
    .digest("hex")
    .slice(0, 24);
  const qrPayloadSigned = `MC1.${ticketNumber}.${masterclassId}.${sig}`;
  const qrTokenHash = crypto
    .createHmac("sha256", secret)
    .update(qrPayloadSigned)
    .digest("hex");
  return { qrPayloadSigned, qrTokenHash };
}

async function main() {
  console.log("Configuration des données Coach Estelle Sidonie Epse NGOM...");

  const adminPassword =
    process.env.ADMIN_DEFAULT_PASSWORD || "AdminMasterclass2026!";
  const passwordHash = await bcrypt.hash(adminPassword, 12);

  await prisma.adminUser.upsert({
    where: { email: "estellesidonie111@gmail.com" },
    update: {
      passwordHash,
      fullName: "Coach Estelle Sidonie Epse NGOM",
    },
    create: {
      email: "estellesidonie111@gmail.com",
      passwordHash,
      fullName: "Coach Estelle Sidonie Epse NGOM",
      role: "SUPER_ADMIN",
    },
  });

  await prisma.paymentSettings.upsert({
    where: { id: "default" },
    update: {
      activeProvider: "DIRECT_MOMO",
      defaultCurrency: "XAF",
      orangeMoneyNumber: "+237 6 88 40 15 01",
      orangeMoneyHolder: "Estelle Sidonie Epse NGOM",
      orangeUssdTemplate: "#150*1*1*688401501*{AMOUNT}#",
      mtnMomoNumber: "+237 6 82 87 78 73",
      mtnMomoHolder: "Estelle Sidonie Epse NGOM",
      mtnUssdTemplate: "*126#",
    },
    create: {
      id: "default",
      activeProvider: "DIRECT_MOMO",
      defaultCurrency: "XAF",
      orangeMoneyNumber: "+237 6 88 40 15 01",
      orangeMoneyHolder: "Estelle Sidonie Epse NGOM",
      orangeUssdTemplate: "#150*1*1*688401501*{AMOUNT}#",
      mtnMomoNumber: "+237 6 82 87 78 73",
      mtnMomoHolder: "Estelle Sidonie Epse NGOM",
      mtnUssdTemplate: "*126#",
    },
  });

  await prisma.speakerProfile.upsert({
    where: { id: "speaker-main" },
    update: {
      fullName: "Coach Estelle Sidonie Epse NGOM",
      title: "Coach Certifiée en PNL (Programmation Neuro-Linguistique)",
      headline:
        "J'accompagne les femmes, les hommes et les leaders ambitieux à reprogrammer leur état d'esprit, libérer leurs blocages et transformer durablement leurs résultats grâce à la PNL.",
      shortBio:
        "Spécialiste en Programmation Neuro-Linguistique (PNL), transformation mentale, confiance en soi et leadership personnel.",
      fullBio:
        "À travers des masterclasses interactives et profondément pratiques, Coach Estelle Sidonie Epse NGOM transmet les outils les plus puissants de la Programmation Neuro-Linguistique (PNL) : déconstruction des croyances limitantes, maîtrise émotionnelle, communication d'impact et programmation d'objectifs concrets. Chaque session est pensée pour déclencher un déclic immédiat et fournir des exercices applicables au quotidien.",
      logoUrl: "/uploads/logo-esn.jpg",
      avatarUrl: "/uploads/coach-estelle-portrait.jpg",
      coverImageUrl: "/uploads/conference-forum-yaounde.jpg",
      whatsappNumber: "+237 6 88 40 15 01",
      emailContact: "estellesidonie111@gmail.com",
      highlightsJson: JSON.stringify([
        { icon: "Award", label: "Spécialité", value: "Experte PNL" },
        { icon: "Users", label: "Participants coachés", value: "500+" },
        { icon: "Sparkles", label: "Masterclasses", value: "100% Pratique" },
        { icon: "Star", label: "Transformation", value: "98% Satisfaits" },
      ]),
    },
    create: {
      id: "speaker-main",
      fullName: "Coach Estelle Sidonie Epse NGOM",
      title: "Coach Certifiée en PNL (Programmation Neuro-Linguistique)",
      headline:
        "J'accompagne les femmes, les hommes et les leaders ambitieux à reprogrammer leur état d'esprit, libérer leurs blocages et transformer durablement leurs résultats grâce à la PNL.",
      shortBio:
        "Spécialiste en Programmation Neuro-Linguistique (PNL), transformation mentale, confiance en soi et leadership personnel.",
      fullBio:
        "À travers des masterclasses interactives et profondément pratiques, Coach Estelle Sidonie Epse NGOM transmet les outils les plus puissants de la Programmation Neuro-Linguistique (PNL) : déconstruction des croyances limitantes, maîtrise émotionnelle, communication d'impact et programmation d'objectifs concrets. Chaque session est pensée pour déclencher un déclic immédiat et fournir des exercices applicables au quotidien.",
      logoUrl: "/uploads/logo-esn.jpg",
      avatarUrl: "/uploads/coach-estelle-portrait.jpg",
      coverImageUrl: "/uploads/conference-forum-yaounde.jpg",
      yearsExperience: 8,
      totalStudentsTrained: 500,
      totalEditionsCount: 12,
      whatsappNumber: "+237 6 88 40 15 01",
      emailContact: "estellesidonie111@gmail.com",
      socialLinksJson: JSON.stringify({}),
      highlightsJson: JSON.stringify([
        { icon: "Award", label: "Spécialité", value: "Experte PNL" },
        { icon: "Users", label: "Participants coachés", value: "500+" },
        { icon: "Sparkles", label: "Masterclasses", value: "100% Pratique" },
        { icon: "Star", label: "Transformation", value: "98% Satisfaits" },
      ]),
    },
  });

  // Prochaine Masterclass En Ligne du 1er Janvier 2027 (Google Meet / Zoom)
  const upcoming = await prisma.masterclass.create({
    data: {
      slug: "masterclass-pnl-nouvel-an-1er-janvier-2027",
      title:
        "Masterclass PNL Spéciale 2027 : Reprogrammation Mentale, Confiance & Réussite",
      subtitle:
        "Démarrez le 1er Janvier 2027 en direct en ligne avec Coach Estelle Sidonie Epse NGOM (via Google Meet / Zoom) pour éliminer vos blocages et programmer votre meilleure année.",
      category: "Coaching PNL En Ligne",
      description:
        "Cette Masterclass 100 % en ligne (accessible depuis votre téléphone ou ordinateur sur Google Meet / Zoom, où que vous résidiez) vous guide pas-à-pas à travers les protocoles puissants de la Programmation Neuro-Linguistique (PNL). Dès validation de votre dépôt Orange Money ou MTN Mobile Money, vous intégrez le Groupe WhatsApp Officiel des participants où le lien de connexion direct et vos supports d'exercices vous sont remis.",
      status: "PUBLISHED",
      format: "ONLINE",
      startDate: new Date("2027-01-01T16:00:00+01:00"),
      endDate: new Date("2027-01-01T19:30:00+01:00"),
      venueName: "100% En Ligne — En Direct sur Google Meet / Zoom",
      venueAddress:
        "Accessible sur smartphone ou ordinateur • Lien envoyé dans le Groupe WhatsApp Officiel après inscription",
      city: "En Ligne (Google Meet / Zoom)",
      country: "International",
      meetingPlatform: "Google Meet / Zoom",
      whatsappGroupUrl:
        "https://chat.whatsapp.com/Kuh5jcpCCIl59CoEubMymI?s=cl&p=a&iam=2",
      showWhatsappPublicly: true,
      coverImageUrl: "/uploads/pnl-cover-2027.svg",
      ogImageUrl: "/uploads/coach-estelle-portrait.jpg",
      currency: "XAF",
      totalCapacity: 60,
      confirmedSeatsCount: 18,
      isFeatured: true,
      programJson: JSON.stringify([
        {
          timeSlot: "Étape 1 — Accueil",
          moduleTitle: "Connexion Google Meet / Zoom & Mise en condition PNL",
          details:
            "Accueil des participants connectés depuis le groupe WhatsApp, vérification audio/vidéo et introduction aux principes de la PNL.",
        },
        {
          timeSlot: "Module 1",
          moduleTitle:
            "Identifier & Briser ses Croyances Limitantes avec la PNL",
          details:
            "Comprendre les schémas inconscients d'auto-sabotage et appliquer le recadrage neuro-linguistique en direct.",
        },
        {
          timeSlot: "Module 2",
          moduleTitle:
            "Ancrage Émotionnel de Confiance, Clarté & Leadership",
          details:
            "Exercice pratique guidé en live par Coach Estelle pour activer un état interne de haute performance sur commande.",
        },
        {
          timeSlot: "Module 3",
          moduleTitle:
            "Programmation Neuro-Linguistique de vos Objectifs 2027 & Q/R",
          details:
            "Méthode PNL de formulation et visualisation d'objectifs irrésistibles + séance de coaching et questions-réponses en direct.",
        },
      ]),
      benefitsJson: JSON.stringify([
        "Session 100 % en direct sur Google Meet / Zoom (suivez de chez vous sur téléphone ou PC)",
        "Accès immédiat au Groupe WhatsApp Officiel animé par Coach Estelle Sidonie Epse NGOM",
        "Exercices pratiques de PNL pour reprogrammer votre mental dès le 1er Janvier 2027",
        "Support PDF d'exercices de reprogrammation & plan d'objectifs 2027",
        "Séance interactive de questions-réponses en direct avec la Coach",
      ]),
      faqJson: JSON.stringify([
        {
          question:
            "Comment se déroule la Masterclass en ligne sur Google Meet / Zoom ?",
          answer:
            "Tout se passe en direct vidéo interactif le 1er Janvier 2027. Vous pouvez suivre très simplement depuis votre téléphone Android/iPhone ou votre ordinateur. Le lien exact Google Meet / Zoom est partagé dans le Groupe WhatsApp des inscrits et dans votre espace Connexion.",
        },
        {
          question: "Sur quels numéros dois-je effectuer le dépôt ?",
          answer:
            "Par Orange Money au +237 6 88 40 15 01 ou par MTN Mobile Money au +237 6 82 87 78 73 (Nom : Estelle Sidonie Epse NGOM). Saisissez ensuite la référence du SMS sur le site pour valider votre Pass.",
        },
        {
          question: "Comment rejoindre le Groupe WhatsApp de la Masterclass ?",
          answer:
            "Dès votre inscription, le bouton vert 'Rejoindre le Groupe WhatsApp de la Masterclass' vous donne un accès immédiat au groupe officiel de Coach Estelle.",
        },
        {
          question:
            "Comment retrouver mon billet ou mon accès plus tard ?",
          answer:
            "Cliquez à tout moment sur le bouton 'Connexion' en haut du site et entrez simplement votre numéro de téléphone pour retrouver votre Pass QR, le lien du groupe WhatsApp et le lien Google Meet / Zoom.",
        },
      ]),
    },
  });

  const tierStandard = await prisma.ticketTier.create({
    data: {
      masterclassId: upcoming.id,
      name: "Pass Accès Direct En Ligne",
      description:
        "Accès complet au direct Google Meet / Zoom + Groupe WhatsApp + Supports PNL",
      priceAmount: 10000,
      originalPriceAmount: 15000,
      quota: 45,
      soldCount: 14,
      sortOrder: 1,
      perksJson: JSON.stringify([
        "Accès complet au direct du 1er Janvier 2027 (Google Meet / Zoom)",
        "Intégration immédiate au Groupe WhatsApp Officiel",
        "Cahier d'exercices pratiques de PNL en PDF",
        "Session Questions / Réponses en direct",
      ]),
    },
  });

  await prisma.ticketTier.create({
    data: {
      masterclassId: upcoming.id,
      name: "Pass VIP + Coaching Privé PNL",
      description:
        "Masterclass complète + Séance individuelle de reprogrammation PNL avec Coach Estelle",
      priceAmount: 25000,
      originalPriceAmount: 35000,
      quota: 15,
      soldCount: 4,
      sortOrder: 2,
      perksJson: JSON.stringify([
        "Tout le contenu du Pass Accès Direct En Ligne inclus",
        "Séance individuelle privée en ligne avec Coach Estelle Sidonie NGOM",
        "Diagnostic personnalisé de vos blocages & plan d'ancrage PNL",
        "Suivi privilégié post-masterclass",
      ]),
    },
  });

  // Inscription démo testable dans l'onglet Connexion Participant
  const demoReg = await prisma.registration.create({
    data: {
      referenceCode: "MC-2027-DEMO",
      masterclassId: upcoming.id,
      ticketTierId: tierStandard.id,
      buyerFullName: "Participant Exemple",
      buyerEmail: "participant@example.com",
      buyerPhone: "+237 6 90 00 00 00",
      buyerWhatsapp: "+237 6 90 00 00 00",
      buyerCity: "Douala",
      quantity: 1,
      unitPriceAmount: 10000,
      totalAmount: 10000,
      currency: "XAF",
      utmSource: "whatsapp_forum",
      status: "CONFIRMED",
      expiresAt: new Date(Date.now() + 86400 * 1000),
      confirmedAt: new Date(),
    },
  });

  await prisma.paymentTransaction.create({
    data: {
      registrationId: demoReg.id,
      provider: "DIRECT_MOMO",
      providerTxId: "tx_seed_pnl_001",
      amount: 10000,
      currency: "XAF",
      paymentMethod: "ORANGE_MONEY",
      customerSubmittedRef: "OM-DEMO-001",
      status: "SUCCEEDED",
      webhookSignatureValid: true,
      paidAt: new Date(),
    },
  });

  const ticketNumber = "TKT-2027-0001";
  const { qrPayloadSigned, qrTokenHash } = signQrSeed(
    ticketNumber,
    demoReg.id,
    upcoming.id
  );
  await prisma.ticketPass.create({
    data: {
      ticketNumber,
      registrationId: demoReg.id,
      masterclassId: upcoming.id,
      holderFullName: demoReg.buyerFullName,
      holderPhone: demoReg.buyerPhone,
      qrPayloadSigned,
      qrTokenHash,
      status: "VALID",
    },
  });

  // Ancienne Masterclass Présentielle n°1 : Novembre Bleu (Photos réelles de Coach Estelle)
  const past1 = await prisma.masterclass.create({
    data: {
      slug: "masterclass-novembre-bleu-sante-prevention-et-pnl",
      title:
        "Masterclass Présentielle — Novembre Bleu : Santé Masculine, Prévention & Accompagnement",
      subtitle:
        "Une session exécutive intimiste et interactive animée par Coach Estelle Sidonie Epse NGOM.",
      category: "Masterclass Présentielle",
      description:
        "Masterclass organisée en salle exécutive autour de la sensibilisation Novembre Bleu, de l'équilibre mental, de la prévention et de la communication bienveillante.",
      status: "COMPLETED",
      format: "IN_PERSON",
      startDate: new Date("2026-11-09T10:00:00Z"),
      endDate: new Date("2026-11-09T15:30:00Z"),
      venueName: "Salle Exécutive VIP",
      venueAddress: "Session présentielle avec projection & ateliers",
      city: "Cameroun",
      country: "Cameroun",
      coverImageUrl: "/uploads/masterclass-novembre-bleu-action.jpg",
      currency: "XAF",
      totalCapacity: 25,
      confirmedSeatsCount: 25,
      isFeatured: false,
      recapSummary:
        "Autour d'une table exécutive préparée dans les moindres détails, Coach Estelle Sidonie Epse NGOM a animé une masterclass riche en échanges, prises de conscience et outils pratiques. Les participants sont repartis outillés, écoutés et profondément impactés.",
      attendeesCountActual: 25,
      satisfactionRate: 99,
    },
  });

  await prisma.masterclassMedia.createMany({
    data: [
      {
        masterclassId: past1.id,
        type: "IMAGE",
        url: "/uploads/coach-estelle-portrait.jpg",
        caption:
          "Coach Estelle Sidonie Epse NGOM devant l'écran officiel de la Masterclass Novembre Bleu",
        sortOrder: 1,
      },
      {
        masterclassId: past1.id,
        type: "IMAGE",
        url: "/uploads/masterclass-novembre-bleu-action.jpg",
        caption:
          "Coach Estelle en pleine intervention micro en main face aux participants attentifs",
        sortOrder: 2,
      },
      {
        masterclassId: past1.id,
        type: "IMAGE",
        url: "/uploads/masterclass-salle-vip-setup.jpg",
        caption:
          "Cadre exécutif, sonorisation et dispositif de projection préparés avant l'arrivée des participants",
        sortOrder: 3,
      },
    ],
  });

  await prisma.testimonial.createMany({
    data: [
      {
        masterclassId: past1.id,
        authorName: "Mireille N.",
        authorRole: "Participante Masterclass",
        rating: 5,
        content:
          "Le cadre était impeccable et Coach Estelle captive toute la salle dès les premières minutes. On repart grandi et transformé !",
        sortOrder: 1,
      },
      {
        masterclassId: past1.id,
        authorName: "Serge E.",
        authorRole: "Cadre & Entrepreneur",
        rating: 5,
        content:
          "Une approche humaine, professionnelle et ultra concrète. Merci à Coach Estelle pour la qualité exceptionnelle de ses masterclasses.",
        sortOrder: 2,
      },
    ],
  });

  // Ancienne Intervention & Grande Conférence n°2 : Forum de Yaoundé
  const past2 = await prisma.masterclass.create({
    data: {
      slug: "conference-forum-international-yaounde",
      title:
        "Conférence & Panel Plénier — Forum Régional d'Afrique Centrale à Yaoundé",
      subtitle:
        "Une salle plénière comble, captation multi-caméras et retransmission en direct sur écrans géants.",
      category: "Conférence & Grand Forum",
      description:
        "Rencontre d'envergure réunissant décideurs, experts et professionnels à Yaoundé.",
      status: "COMPLETED",
      format: "IN_PERSON",
      startDate: new Date("2026-09-29T09:00:00Z"),
      endDate: new Date("2026-09-29T17:00:00Z"),
      venueName: "Auditorium Plénier — Forum International",
      venueAddress: "Retransmission sur écrans géants",
      city: "Yaoundé",
      country: "Cameroun",
      coverImageUrl: "/uploads/conference-forum-yaounde.jpg",
      currency: "XAF",
      totalCapacity: 120,
      confirmedSeatsCount: 120,
      isFeatured: false,
      recapSummary:
        "Intervention devant un grand auditoire de professionnels et de leaders à Yaoundé, illustrant l'impact et le rayonnement des prises de parole en public et du partage d'expertise à grande échelle.",
      attendeesCountActual: 120,
      satisfactionRate: 98,
    },
  });

  await prisma.masterclassMedia.create({
    data: {
      masterclassId: past2.id,
      type: "IMAGE",
      url: "/uploads/conference-forum-yaounde.jpg",
      caption:
        "Vue de la salle plénière comble à Yaoundé avec double retransmission vidéo en direct",
      sortOrder: 1,
    },
  });

  console.log("Seed Coach Estelle Sidonie NGOM terminé avec succès !");
}

main()
  .catch((err) => {
    console.error("Erreur seed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
