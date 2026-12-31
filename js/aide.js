// Assistant automatique : réponses écrites d'avance, limitées à ce que l'application sait du transfert.
{
const B = BYMBS, R = B.regles, NB = '\u00a0';
B.prenom = titulaire => { const p = (titulaire || '').split(' ')[0]; return p ? p[0] + p.slice(1).toLowerCase() : 'votre proche'; };

B.aide = {
  ACCUEIL: 'Bonjour, je suis l’assistant automatique de ByMBS. Je peux suivre votre transfert ou vous passer une personne.',
  RACCOURCIS: ['Où est mon argent ?', 'Mauvais numéro', 'Être remboursé', 'Parler à une personne'],
  RELAIS: 'Je transmets cette discussion à une personne. Vous n’aurez pas à tout répéter.',
  // Réponse : 'personne' ou { texte, lien, vers }
  repondre(question, t, pays, reglages) {
    const q = question.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const suivi = { lien: 'Voir le transfert', vers: 'suivi' }, parler = { lien: 'Parler à une personne', vers: 'personne' };
    const dit = (texte, plus) => ({ texte, ...plus });
    const qui = t && B.prenom(t.titulaire), mt = t && R.dollars(R.total(t)), recu = t && R.argent(t.recu, t.devise), e = t && t.etat, arrive = ['recu', 'conteste', 'perdu'].includes(e);
    if (/code|secret|\bpin\b|mot de passe/.test(q)) return dit('Ne partagez jamais votre code secret, même avec nous. Si quelqu’un vous le demande, c’est une fraude.', parler);
    if (/\bcarte\b|\binterac\b|apple|comment payer/.test(q) && !/rembours|frais|taux/.test(q)) return dit('Vous pouvez payer par Virement Interac, avec votre débit Interac dans Apple Pay, par Visa Débit ou par carte de crédit. Les deux options Interac sont les moins chères. N’écrivez jamais votre numéro de carte dans cette discussion.', parler);
    if (/personne|humain|agent|conseiller|quelqu/.test(q)) return 'personne';
    if (/frais|taux|marge|cout/.test(q)) {
      const k = t ? t.pays : pays;
      const l = Object.entries(B.moyens).map(([m, x]) => { const d = R.devis(200, k, reglages, 0, m); return `${x.nom} : ${R.ecrireTaux(d.taux, d.devise)}, frais de ${R.dollars(B.config.frais[m])}, votre proche reçoit ${R.argent(d.recu, d.devise)}.`; });
      return dit(`Pour 200${NB}$ envoyés ${B.pays[k].a} aujourd’hui :\n${l.join('\n')}\nNotre marge est comprise dans le taux et les frais s’ajoutent au montant envoyé. Ces taux sont fictifs.`);
    }
    if (!t) {
      if (/temps|delai|minute|instant|quand|vite|combien de/.test(q)) return dit('L’objectif est une arrivée en moins d’une minute après votre paiement. Si une vérification ou l’opérateur prend plus de temps, nous vous prévenons.');
      if (/numero|trompe|erreur/.test(q)) return dit('Vous n’avez aucun transfert pour l’instant. Avant chaque envoi, vérifiez le nom du titulaire affiché.');
      if (/rembours|annul|argent|arrive|recu|transfert|suivi|retard/.test(q)) return dit('Vous n’avez aucun transfert pour l’instant.');
      return dit('Je ne suis pas sûr de comprendre. Une personne peut vous aider.', parler);
    }
    if (/numero|trompe|erreur/.test(q)) {
      if (e === 'attente') return dit('Vous n’avez pas encore payé. Annulez cette demande et recommencez avec le bon numéro.', suivi);
      if (arrive) return dit(`L’argent est déjà arrivé. Une personne peut contacter ${t.op}, mais la récupération n’est pas garantie.`, parler);
      if (e === 'echec') return dit('Le versement n’est pas passé. Vous pouvez choisir un autre numéro.', suivi);
      if (e === 'rembourse' || e === 'annule') return dit('Ce transfert est déjà arrêté. Vous pouvez en faire un nouveau.', suivi);
      return dit(`Le versement est en route vers ${t.op}. Une personne doit vérifier s’il peut encore être arrêté.`, parler);
    }
    if (/rembours|annul/.test(q)) {
      if (e === 'attente') return dit('Vous n’avez pas encore payé. Vous pouvez annuler la demande depuis le suivi.', suivi);
      if (e === 'annule') return dit('Ce transfert a été annulé avant le paiement. Il n’y a rien à rembourser.', suivi);
      if (e === 'rembourse') return dit(`Votre remboursement de ${mt} est lancé. ${B.moyenDe(t).rendu}.`, suivi);
      if (e === 'conteste') return dit('Votre banque examine votre contestation. Nous ne pouvons pas rembourser le même paiement en même temps.', parler);
      if (e === 'perdu') return dit(`Votre banque vous a déjà rendu ${mt}.`, suivi);
      if (e === 'recu') return dit(`${qui} a déjà reçu l’argent. Une personne peut étudier votre demande.`, parler);
      if (e === 'echec') return dit(`Oui. Le versement n’est pas passé, vous pouvez récupérer ${mt}.`, suivi);
      return dit(`Le versement est en cours. S’il échoue, vous récupérez ${mt} en entier.`, suivi);
    }
    if (/temps|delai|minute|instant|quand|vite|retard|argent|\bou est|arrive|recu|transfert|suivi/.test(q)) return dit({
      attente: `Nous attendons votre paiement de ${mt}.`,
      annule: 'Ce transfert a été annulé avant le paiement.',
      controle: 'Votre paiement est reçu. Nous faisons les contrôles de sécurité avant le versement.',
      versement: `Le versement de ${recu} est envoyé à ${t.op}. ${qui} ne l’a pas encore reçu.`,
      retard: `${t.op} tarde à confirmer le versement. Votre argent n’est pas perdu et nous suivons le dossier.`,
      recu: `${qui} a reçu ${recu} sur ${t.op}.`,
      echec: `Le versement n’est pas passé. ${qui} n’a rien reçu et vos ${mt} sont toujours à vous.`,
      conteste: `${qui} a reçu ${recu}. Votre banque examine la contestation du paiement de ${mt}.`,
      perdu: `${qui} a reçu ${recu}. Votre banque vous a rendu ${mt}.`,
      rembourse: `Le versement n’est pas passé. Votre remboursement de ${mt} est lancé.`
    }[e], suivi);
    return dit('Je ne suis pas sûr de comprendre. Une personne peut vous aider.', parler);
  }
};
}
