/* ============================================================
   CONFIGURATION — tout ce que tu as à modifier est ici.

   ENVOI DES EMAILS (EmailJS, gratuit) :
   1. emailjs.com → créer un compte → Email Services → Add Service
      (Gmail, Outlook…) → copie le « Service ID ».
   2. Email Templates → Create New Template :
        To email : {{to_email}}
        Subject  : {{subject}}
        Content  : {{message}}
      (autres variables possibles : {{jour}}, {{date_iso}}, {{envoye_le}})
      → copie le « Template ID ».
   3. Account → General → copie la « Public Key ».
   4. Colle les trois valeurs ci-dessous + ton adresse de réception.

   La Public Key est faite pour être visible dans un site web. Ne mets
   JAMAIS la Private Key dans ces fichiers.

   Test : ouvre le site avec ?reset à la fin de l’adresse pour effacer
   la réponse mémorisée dans le navigateur (sinon la page finale
   s’affiche directement après une première confirmation).
   ============================================================ */
window.SITE_CONFIG = {
  emailjs: {
    serviceId: 'service_iats4f3',
    templateId: 'template_3ijj4rs',
    publicKey: 'QEDbN-thcYmCUgzp4'
  },

  // Adresse qui reçoit la confirmation
  recipientEmail: 'adamelhendy38@gmail.com',

  // Période proposée (AAAA-MM-JJ). Les noms des jours sont calculés tout seuls.
  dates: { start: '2026-12-21', end: '2026-12-26' },

  // Message de la dernière page : un paragraphe par ligne
  finalMessage: [
    'Ceci est un message temporaire.',
    'Remplace-le dans config.js par les mots que tu veux lui dire.',
    'Chaque ligne de cette liste devient un paragraphe qui apparaît doucement.'
  ],
  signature: '— Adam Ton Amoureux ❤️',

  // Textes affichés sur le site
  texts: {
    pageTitle: 'Une petite question pour toi ❤️',
    question: 'Est-ce que tu veux venir en date avec moi Najat ?',
    yes: 'Oui ❤️',
    no: 'Non',
    catsTitle: 'Je savais que tu dirais oui.',
    catsCaption: 'Même eux sont d’accord.',
    next: 'Continuer ❤️',
    pickTitle: 'Parfait ! Maintenant, choisissons notre journée. ❤️',
    pickHint: 'Touche la journée qui te convient le mieux.',
    confirm: 'Confirmer notre date ❤️',
    checkTitle: 'On vérifie ensemble ?',
    checkText: 'Tu as choisi :',
    checkBack: 'Changer',
    checkOk: 'C’est bon ❤️',
    sending: 'Envoi en cours…',
    retry: 'Réessayer',
    errConfig: 'L’envoi n’est pas encore configuré : renseigne EmailJS dans config.js.',
    errSend: 'L’email n’est pas parti. Vérifie ta connexion, puis réessaie.',
    finalTitle: 'JTM (un peu bcp)❤️',
  }
};
