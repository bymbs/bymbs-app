// Écrans de l'application client. Chaque fonction rend du HTML à partir de l'état.
{
const B = BYMBS, R = B.regles, NB = '\u00a0';
const esc = B.esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const DESSINS = {
  retour: '<path d="M20 12H5M11 6l-6 6 6 6"/>', aller: '<path d="M4 12h15M13 6l6 6-6 6"/>', fermer: '<path d="M6 6l12 12M18 6L6 18"/>',
  liste: '<path d="M5 6h14M5 12h14M5 18h9"/>', aide: '<path d="M4 5h16v11H10l-5 4v-4H4z"/>', moi: '<circle cx="12" cy="9" r="4"/><path d="M5 20c1-4.5 13-4.5 14 0"/>',
  piece: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="11" r="2"/><path d="M6 16c.6-1.6 5.4-1.6 6 0M15 10h3M15 14h3"/>', ok: '<path d="M5 12.5l4.5 4.5L19 7.5"/>'
};
const ic = n => `<svg class="i" aria-hidden="true" viewBox="0 0 24 24">${DESSINS[n]}</svg>`;
B.logo = '<svg aria-hidden="true" width="28" height="28" viewBox="0 0 28 28"><path d="M0 0h28v28H0z" fill="#232C73"/><path d="M4 22L14 6l10 16z" fill="#F7C044"/><path d="M10 22l4-7 4 7z" fill="#232C73"/></svg>';
const jour = B.jour = a => { const d = new Date(a), n = new Date(); return d.toDateString() === n.toDateString() ? 'aujourd’hui' : d.toLocaleDateString('fr-CA', { day: 'numeric', month: 'long' }); };
const heure = B.heure = a => { const d = new Date(a); return d.getHours() + NB + 'h' + NB + String(d.getMinutes()).padStart(2, '0'); };
const bouton = (a, texte, cls = '', plus = '') => `<button type="button" class="b ${cls}" data-a="${a}" ${plus}>${texte}</button>`;
const haut = (retour, milieu) => `<div class="haut"><button type="button" class="ic" data-a="${retour}" aria-label="Retour">${ic('retour')}</button><span>${milieu}</span><button type="button" class="lien" data-a="chat">Aide</button></div>`;
const lignes = l => `<dl class="lignes">${l.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`;
const page = (corps, pied = '') => `<main>${corps}</main>${pied && `<div class="pied">${pied}</div>`}`;
const h1 = t => `<h1 tabindex="-1">${t}</h1>`;
const ETATS = B.ETATS = { attente: 'À payer', annule: 'Annulé', controle: 'En contrôle', versement: 'En route', retard: 'Retardé', recu: 'Reçu', echec: 'À régler', rembourse: 'Remboursement lancé', conteste: 'Paiement contesté', perdu: 'Rendu par la banque' };
const nomCourt = t => { const [a, ...b] = t.titulaire.split(' '); return B.prenom(a) + ' ' + b.join(' '); };
B.nomCourt = nomCourt;

const E = B.ecrans = {
  envoyer(u, D) {
    const p = B.pays[u.pays];
    return `<div class="tete">${B.logo}ByMBS</div>` + page(`${h1('Combien <span class="nb">voulez-vous</span> envoyer ?')}
      <button type="button" class="carte choisir" data-a="aller" data-v="pays"><span><span class="soft petit">Pays de destination</span><b>${p.nom}</b></span><span class="lien">Changer</span></button>
      <div class="duo"><div class="carte" style="border-radius:0;gap:2px"><label for="montant" class="soft">Vous envoyez</label><div class="saisie"><input id="montant" inputmode="decimal" autocomplete="off" value="${esc(u.montant)}" data-i="montant" aria-describedby="err"><b class="nb">$ CA</b></div></div>
      <div class="or"><span>Votre proche reçoit</span><span class="gros" data-o="recu"></span></div></div>
      <p id="err" class="bad" role="status" hidden></p><div data-o="lignes"></div>
      <p class="soft petit">Notre marge est comprise dans ce taux et les frais s’ajoutent au montant envoyé. Par Visa Débit ou carte de crédit, votre proche reçoit moins. Vous choisissez avant de payer. Votre banque ou un retrait en espèces ${p.a} peut avoir ses propres frais. Taux fictif.</p>`,
      bouton('versProche', 'Choisir qui reçoit', 'p', 'data-o="suite"'));
  },
  pays(u) {
    const tuiles = r => Object.entries(B.pays).filter(([, p]) => p.region === r).map(([k, p]) => `<button type="button" class="choix g" data-a="choisirPays" data-v="${k}" aria-pressed="${k === u.pays}" ${p.ouvert ? '' : 'disabled'}>${p.nom}<span>${p.ouvert ? p.ops.join(', ') : 'Bientôt'}</span></button>`).join('');
    return haut('retour', 'Destination') + page(`${h1('Où va l’argent ?')}<h2>Afrique de l’Ouest</h2><div class="grille">${tuiles('ouest')}</div><h2>Afrique centrale</h2><div class="grille">${tuiles('centre')}</div><p class="soft petit">Liste à confirmer avec nos partenaires avant l’ouverture.</p>`);
  },
  destinataire(u, D) {
    const p = B.pays[u.pays], amis = D.proches.filter(x => x.pays === u.pays);
    return haut('retour', u.reprise ? 'Nouvel essai' : 'Étape 1 sur 3') + page(`${h1(u.reprise ? 'Vers quel autre numéro ?' : `Qui reçoit l’argent ${p.a} ?`)}
      ${u.reprise ? '<p class="soft">Vous ne repayez rien. Le montant et le taux ne changent pas.</p>' : ''}
      ${amis.length ? `<h2>Vos proches</h2><div class="grille">${amis.map(x => `<button type="button" class="choix g" data-a="prendreProche" data-v="${x.id}" aria-pressed="${x.op === u.op && x.numero === u.numero}">${esc(nomCourt(x))}<span>${x.op}, ${R.ecrireNumero(x.numero, x.pays)}</span></button>`).join('')}</div><h2>Ou une nouvelle personne</h2>` : ''}
      <fieldset class="champ"><legend style="padding:0 0 6px">Son opérateur</legend><div class="grille ${p.ops.length === 3 ? 't' : ''}">${p.ops.map(o => `<button type="button" class="choix" data-a="choisirOp" data-v="${o}" aria-pressed="${o === u.op}">${o}</button>`).join('')}</div></fieldset>
      <div class="champ"><label for="numero">Son numéro mobile money</label><div class="tel-num"><span class="soft">${p.ind}</span><input id="numero" inputmode="tel" autocomplete="off" data-i="numero" placeholder="${R.ecrireNumero((p.debut || '').padEnd(R.longueur(u.pays), '0'), u.pays)}" value="${R.ecrireNumero(u.numero, u.pays)}" aria-describedby="trouve"></div>
      <button type="button" class="lien" style="align-self:flex-start;padding:0" data-a="numeroInvente">Démo : mettre un numéro inventé</button></div>
      <div id="trouve" role="status" data-o="trouve"></div>`, `<div data-o="confirmer" class="pied" style="padding:0"></div>`);
  },
  inscription(u) {
    const f = u.form;
    return haut('versDestinataire', 'Étape 2 sur 3') + page(`${h1('Créez votre compte')}<p class="soft">C’est une démonstration : vous pouvez inventer ces informations. Elles restent dans ce navigateur.</p>
      <form id="f" data-f="inscrire" novalidate style="display:grid;gap:14px">
      <div class="champ"><label for="prenom">Prénom</label><input id="prenom" data-i="form" autocomplete="off" maxlength="40" value="${esc(f.prenom)}"></div>
      <div class="champ"><label for="nom">Nom</label><input id="nom" data-i="form" autocomplete="off" maxlength="40" value="${esc(f.nom)}"></div>
      <div class="champ"><label for="courriel">Courriel</label><input id="courriel" type="email" data-i="form" autocomplete="off" maxlength="80" value="${esc(f.courriel)}"></div>
      <div class="champ"><label for="province">Province ou territoire</label><select id="province" data-i="form"><option value="">Choisir</option>${B.provinces.map(p => `<option ${p === f.province ? 'selected' : ''}>${p}</option>`).join('')}</select></div>
      <label class="coche"><input type="checkbox" id="accord" data-i="form" ${f.accord ? 'checked' : ''}><span>J’ai 18 ans ou plus et je comprends qu’aucun argent réel n’est envoyé.</span></label>
      <p class="bad" id="err" role="alert" hidden></p></form>`, `<button class="b p" type="submit" form="f">Continuer</button>${bouton('remplir', 'Démo : remplir pour moi', 's')}`);
  },
  identite(u) {
    const carte = (k, i, t, s) => `<button type="button" class="carte photo" data-a="photo" data-v="${k}" aria-pressed="${!!u[k]}" ${u.verif ? 'disabled' : ''}>${ic(i)}<span><b>${t}</b><span class="soft petit">${u[k] ? 'Photo simulée' : s}</span></span>${u[k] ? `<span class="ok" style="flex:none">${ic('ok')}</span>` : ''}</button>`;
    return haut('versDestinataire', 'Étape 2 sur 3') + page(`${h1('Confirmez votre identité, une seule fois')}
      <p class="soft">La loi canadienne demande de vérifier qui envoie l’argent. Vos prochains envois passeront directement au paiement.</p>
      <div class="or"><b>Aucune photo n’est prise ici</b><span>Touchez les deux cartes pour simuler la vérification.</span></div>
      ${carte('piece', 'piece', 'Photo de votre pièce', 'Passeport, permis de conduire ou carte de résident permanent')}${carte('selfie', 'moi', 'Photo de votre visage', 'Pour vérifier que la pièce est bien à vous')}`,
      bouton('verifier', u.verif ? 'Vérification…' : 'Continuer', 'p', u.piece && u.selfie && !u.verif ? '' : 'disabled'));
  },
  recap(u) {
    const d = u.devis, frais = B.config.frais[u.moyen], total = R.dollars(R.total({ montant: d.montant, frais }));
    return haut('versDestinataire', 'Étape 3 sur 3') + page(`${h1('Tout est correct ?')}
      ${u.info ? `<p role="status" class="or">${esc(u.info)}</p>` : ''}
      <div class="or"><span>${esc(B.prenom(u.titulaire))} reçoit, si vous payez ${B.moyens[u.moyen].par}</span><span class="gros">${R.argent(d.recu, d.devise)}</span><span>${u.op}, ${B.pays[u.pays].ind} ${R.ecrireNumero(u.numero, u.pays)}</span></div>
      ${lignes([['Titulaire du compte', esc(u.titulaire) + ', ' + B.pays[u.pays].nom], ['Taux, marge comprise', R.ecrireTaux(d.taux, d.devise)], ['Taux bloqué jusqu’à', heure(d.expire)], ['Arrivée visée après paiement', 'Moins d’une minute'], ['Vous envoyez', R.dollars(d.montant)], [`Frais ${B.moyens[u.moyen].par}`, R.dollars(frais)], ['<b style="color:var(--ink)">Total à payer</b>', total]])}
      <p class="soft petit">À l’étape suivante, vous pouvez changer de moyen de paiement. Le taux, les frais et le montant reçu changent avec lui.</p>
      <div class="carte"><h2>Si le versement échoue</h2><p class="soft">Nous vous prévenons et vous récupérez tout ce que vous avez payé, frais compris.</p></div>`,
      bouton('aller', 'Choisir le paiement', 'p', 'data-v="paiement"') + bouton('versMontant', 'Modifier le montant', 's'));
  },
  paiement(u, D) {
    const m = B.moyens[u.moyen], d = u.devis, frais = B.config.frais[u.moyen], mt = R.dollars(R.total({ montant: d.montant, frais })), interac = u.moyen === 'interac';
    const sc = [['normal', 'Tout va bien'], ...(interac ? [] : [['refus', 'Paiement refusé']]), ['retard', 'Un retard'], ['echec', 'Un échec']];
    const choix = k => `<button type="button" class="choix g" data-a="choisirMoyen" data-v="${k}" aria-pressed="${k === u.moyen}">${B.moyens[k].nom}<span>${B.moyens[k].note}</span><span>Frais : ${R.dollars(B.config.frais[k])}</span><span><b>${esc(B.prenom(u.titulaire))} reçoit ${(x => R.argent(x.recu, x.devise))(R.changerMoyen(d, k, D.reglages))}</b></span></button>`;
    return haut('versRecap', 'Paiement') + page(`${h1('Comment <span class="nb">voulez-vous</span> payer ?')}
      ${u.refus ? `<p role="alert" class="or"><b>Paiement refusé</b><span>Rien n’a été débité et rien n’a été envoyé. Réessayez ou choisissez un autre moyen.</span></p>` : ''}
      <div class="grille">${Object.keys(B.moyens).map(choix).join('')}</div>
      ${lignes([['Vous envoyez', R.dollars(d.montant)], [`Frais ${m.par}`, R.dollars(frais)], ['<b style="color:var(--ink)">Total à payer</b>', mt], ['Taux, marge comprise', R.ecrireTaux(d.taux, d.devise)], [`${esc(B.prenom(u.titulaire))} reçoit`, R.argent(d.recu, d.devise)]])}
      ${interac ? `<p>Vous recevrez une demande de <b>${mt}</b> à ${esc(D.compte.courriel)}. Vous l’acceptez dans l’application de votre banque. Nous ne voyons jamais vos codes.</p>`
        : `<div class="carte"><b>${u.moyen === 'apple' ? 'Apple Pay simulé' : 'Carte de démonstration'}</b><span>${u.moyen === 'apple' ? 'Apple Pay ne s’ouvrira pas et aucune carte ne sera utilisée.' : 'Aucun numéro à entrer. N’écrivez jamais votre vraie carte dans cette démo.'}</span></div>${u.moyen !== 'carte' ? '' : `<p class="soft petit">En vrai, une banque peut traiter un envoi payé par carte de crédit comme une avance de fonds, avec des frais et des intérêts. Une carte de débit évite en général cela.</p>`}`}
      <p class="soft petit">Dans cette démo, aucune banque n’est contactée et aucun argent n’est débité.</p>
      <div class="scene"><b>Démo : que doit-il se passer ensuite ?</b><div class="grille ${interac ? 't' : ''}">${sc.map(([k, n]) => `<button type="button" class="choix" data-a="scenario" data-v="${k}" aria-pressed="${k === u.scenario}">${n}</button>`).join('')}</div></div>`,
      bouton('demander', interac ? 'Recevoir la demande' : `Payer ${mt} ${m.par}`, 'p'));
  },
  suivi(u, D) {
    const t = D.transferts.find(x => x.id === u.tx);
    if (!t) return haut('versTransferts', 'Suivi') + page(h1('Transfert introuvable'));
    const qui = esc(B.prenom(t.titulaire)), recu = R.argent(t.recu, t.devise), mt = R.dollars(R.total(t)), e = t.etat;
    const titre = { attente: 'Acceptez la demande dans votre banque', annule: 'Demande annulée', controle: 'Paiement reçu, on vérifie', versement: `L’argent part vers ${qui}`, retard: 'C’est plus long que prévu', recu: `${qui} a reçu l’argent`, echec: 'Le versement n’est pas passé', rembourse: 'Remboursement lancé', conteste: 'Votre banque examine le paiement', perdu: 'Votre banque vous a rendu l’argent' }[e];
    let corps = '', pied = '';
    if (e === 'attente') {
      corps = `<ol class="carte" style="padding-left:38px"><li>Ouvrez le message reçu à ${esc(t.courriel)}.</li><li>Choisissez votre banque.</li><li>Acceptez la demande de ${mt}.</li></ol><p class="soft">Demande valable jusqu’à ${heure(t.expire)}.</p>`;
      pied = `<div class="scene">${bouton('payer', 'Démo : la banque a accepté')}</div>${bouton('annuler', 'Annuler cette demande', 's')}`;
    } else if (e === 'annule') {
      corps = `<p>${esc(t.journal.at(-1).note || 'Vous avez annulé avant le paiement.')} Rien n’a été payé.</p>`;
    } else {
      if (e === 'echec') corps = `<p>Le compte ${t.op} de ${qui} a atteint son plafond. ${qui} n’a rien reçu.</p><div class="or"><b style="font-size:20px">Vos ${mt} sont toujours à vous</b><span>Choisissez la suite.</span></div>${bouton('autreNumero', 'Envoyer à un autre numéro', 'p')}${bouton('rembourser', `Récupérer ${mt}`)}`;
      else if (e === 'rembourse') corps = `<div class="or"><b style="font-size:20px">Vous récupérez ${mt}</b><span>${B.moyenDe(t).rendu}${B.moyenDe(t) !== B.moyens.interac ? '' : `, à ${esc(t.courriel)}`}. Le délai exact sera fixé avec le prestataire de paiement.</span></div>`;
      else if (e === 'retard') corps = `<div class="or"><b>${t.op} tarde à confirmer</b><span>Votre argent n’est pas perdu. Vous n’avez rien à faire, nous suivons le dossier.</span></div>`;
      else if (e === 'conteste' || e === 'perdu') corps = `<div class="or"><b>${e === 'conteste' ? `Vous avez contesté ${mt}` : `${mt} vous ont été rendus`}</b><span>${qui} a déjà reçu ${recu} sur ${t.op}. ${e === 'conteste' ? 'Votre banque décidera de la suite. Écrivez-nous si c’est une erreur.' : 'Le dossier est fermé.'}</span></div>`;
      else if (e === 'recu') corps = `<div class="or"><span>Reçu sur ${t.op}</span><span class="gros">${recu}</span></div>`;
      else corps = `<p class="soft">${recu} sur ${t.op}, ${B.pays[t.pays].nom}. Vous pouvez fermer cette page, l’envoi continue.</p>`;
      const vu = k => t.journal.findLast(j => j.etat === k), der = t.journal.findLastIndex(j => j.etat === 'controle'), apres = k => t.journal.slice(der).find(j => j.etat === k);
      const rang = { controle: 1, versement: 3, retard: 3, echec: 3, rembourse: 3, recu: 4, conteste: 4, perdu: 4 }[e];
      const pas = [['Paiement reçu', t.paye], ['Contrôles de sécurité', apres('versement')?.a], [`Versement envoyé à ${t.op}`, apres('versement')?.a], [`Argent reçu par ${qui}`, apres('recu')?.a]];
      corps += `<ol class="etapes">${pas.map(([n, a], i) => { const rate = i === 3 && (e === 'echec' || e === 'rembourse'), c = i < rang ? 'fait' : rate ? 'non' : i === rang ? 'now' : ''; return `<li class="${c}"><div><b>${n}</b><span>${c === 'fait' ? heure(a) : rate ? 'Non versé' : c ? (e === 'retard' ? 'Plus long que prévu' : 'En cours') : 'À venir'}</span></div></li>`; }).join('')}${e === 'rembourse' ? `<li class="fait"><div><b>Remboursement lancé</b><span>${heure(vu('rembourse').a)}</span></div></li>` : ''}</ol>`;
      if (e === 'retard') pied = `<div class="scene">${bouton('debloquer', 'Démo : l’opérateur confirme')}</div>`;
    }
    if (e === 'recu' || e === 'annule' || e === 'rembourse') pied = bouton('renvoyer', e === 'recu' ? `Renvoyer à ${qui}` : 'Faire un nouvel envoi', 'p', `data-v="${t.id}"`);
    corps += `<section><h2>Détails</h2>${lignes([['Référence', t.id], ['Destinataire', `${esc(t.titulaire)}, ${B.pays[t.pays].nom}`], ['Compte', `${t.op}, ${R.ecrireNumero(t.numero, t.pays)}`], ['Montant envoyé', R.dollars(t.montant)], ['Frais', R.dollars(t.frais || 0)], ['Total payé', mt], ['Moyen de paiement', B.moyenDe(t).nom], ['Taux', R.ecrireTaux(t.taux, t.devise)], ['Montant reçu', recu]])}</section>`;
    if (e === 'recu') corps += bouton('copier', u.copie || 'Copier le reçu', 's');
    return haut('versTransferts', 'Suivi') + page(`<div role="status">${h1(titre)}</div>${corps}`, pied);
  },
  transferts(u, D) {
    const l = [...D.transferts].reverse();
    return `<div class="tete">${B.logo}ByMBS</div>` + page(h1('Vos transferts') + (l.length ? l.map(t => `<button type="button" class="carte tr" data-a="ouvrir" data-v="${t.id}"><span><b>${esc(nomCourt(t))}</b><b class="nb">${R.argent(t.recu, t.devise)}</b></span><span class="soft petit"><span>${t.op}, ${B.pays[t.pays].nom}</span><span class="nb">${R.dollars(t.montant)}</span></span><span class="petit"><span class="${t.etat === 'echec' ? 'bad' : t.etat === 'recu' ? 'ok' : ''}"><b style="font-size:14px">${ETATS[t.etat]}</b></span><span class="soft">${jour(t.journal[0].a)}, ${heure(t.journal[0].a)}</span></span></button>`).join('')
      : `<p class="soft">Vos envois apparaîtront ici, avec leur suivi et leur reçu.</p>${bouton('aller', 'Faire un premier envoi', 'p', 'data-v="envoyer"')}`));
  },
  aide(u, D) {
    const q = [['Le numéro n’est pas le bon', 'Écrivez-nous tout de suite. Si le versement n’est pas encore parti, nous essayons de l’arrêter. S’il est parti, nous contactons l’opérateur, sans garantie de récupération.'],
      ['L’argent n’est pas arrivé', 'Ouvrez le suivi : il indique l’étape en cours. En cas d’échec, vous choisissez un autre numéro ou un remboursement.'],
      ['Comment puis-je payer ?', 'Par Virement Interac, avec votre débit Interac dans Apple Pay, par Visa Débit ou par carte de crédit. Dans cette démo, tout est simulé.'],
      ['Comment gagnez-vous de l’argent ?', `Avec une marge comprise dans le taux de change et des frais fixes : ${R.dollars(B.config.frais.interac)} par Virement Interac, ${R.dollars(B.config.frais.apple)} par les autres moyens. Le taux dépend du moyen de paiement. Tout est affiché avant de payer.`],
      ['Est-ce que je peux envoyer du vrai argent ?', 'Non. ByMBS est en préparation et cette version sert seulement à montrer le parcours.']];
    return `<div class="tete">${B.logo}ByMBS</div>` + page(`${h1('Une question ? Écrivez-nous ici')}<p class="soft">L’assistant répond tout de suite. Vous pouvez demander une personne à tout moment.</p>${bouton('chat', D.nonLu ? 'Lire la nouvelle réponse' : 'Ouvrir la discussion', 'p')}<div>${q.map(([a, b]) => `<details><summary>${a}</summary><p>${b}</p></details>`).join('')}</div>`);
  },
  chat(u, D) {
    const t = B.txChat(u, D), h = D.humain;
    const qui = { moi: 'Vous', bot: 'Assistant automatique', humain: 'Équipe d’aide' };
    return `<div class="haut" style="background:#fff;justify-content:flex-start;gap:4px"><button type="button" class="ic" data-a="fermerChat" aria-label="Fermer la discussion">${ic('fermer')}</button><div><h1 tabindex="-1" style="font-size:20px;color:var(--ink)">Aide</h1><span>${h === 'attente' ? 'Une personne va vous répondre' : h ? 'Équipe d’aide' : 'Assistant automatique'}</span></div></div>
      ${t ? `<button type="button" class="or" data-a="ouvrir" data-v="${t.id}" style="border:0;border-radius:0;padding:10px 20px;flex:none;flex-direction:row;justify-content:space-between;font-size:14px;font-weight:600;min-height:44px;align-items:center"><span>${R.argent(t.recu, t.devise)} à ${esc(B.prenom(t.titulaire))}</span><span>${ETATS[t.etat]}</span></button>` : ''}
      <div class="fil" role="log" aria-label="Messages" id="fil">${[{ de: 'bot', texte: B.aide.ACCUEIL }, ...D.messages].map(m => `<div class="bulle ${m.de}"><span>${qui[m.de]}</span><p>${esc(m.texte)}</p>${m.lien && !(m.vers === 'personne' && h) ? `<button type="button" class="b s" data-a="${m.vers === 'personne' ? 'dire' : 'ouvrir'}" data-v="${m.vers === 'personne' ? 'Parler à une personne' : esc(m.tx)}">${m.lien}</button>` : ''}</div>`).join('')}</div>
      ${h ? '' : `<div class="grille" style="padding:0 16px;flex:none">${B.aide.RACCOURCIS.map(r => `<button type="button" class="choix" style="min-height:44px;font-size:14px" data-a="dire" data-v="${r}">${r}</button>`).join('')}</div>`}
      ${h === 'attente' ? `<div style="padding:0 16px;flex:none">${bouton('humainRepond', 'Démo : une personne répond', 's', 'style="width:100%;border-style:dashed"')}</div>` : ''}
      <form class="ecrire" data-f="dire"><input id="brouillon" data-i="brouillon" aria-label="Votre message" placeholder="Votre message" autocomplete="off" maxlength="500" value="${esc(u.brouillon)}"><button aria-label="Envoyer le message">${ic('aller')}</button></form>
      <p class="soft" style="font-size:13px;text-align:center;padding:0 16px 12px;flex:none">Ne donnez jamais votre code secret ni votre numéro de carte.</p>`;
  },
  compte(u, D) {
    const c = D.compte;
    return `<div class="tete">${B.logo}ByMBS</div>` + page(`${h1(c ? `Bonjour ${esc(c.prenom)}` : 'Votre compte')}
      ${c ? lignes([['Nom', esc(c.prenom + ' ' + c.nom)], ['Courriel', esc(c.courriel)], ['Province ou territoire', esc(c.province)], ['Identité', c.identite ? 'Vérifiée (simulation)' : 'À vérifier au premier envoi']]) : '<p class="soft">Vous créerez votre compte pendant votre premier envoi, en moins d’une minute.</p>'}
      ${D.proches.length ? `<section><h2>Vos proches</h2><dl class="lignes">${D.proches.map(x => `<div style="align-items:center"><dt><b style="color:var(--ink)">${esc(nomCourt(x))}</b><br>${x.op}, ${B.pays[x.pays].nom}</dt><dd><button type="button" class="lien" data-a="retirerProche" data-v="${x.id}" aria-label="Retirer ${esc(nomCourt(x))}">Retirer</button></dd></div>`).join('')}</dl></section>` : ''}
      <div class="scene"><b>Pour la démonstration</b><span>Ce que vous entrez reste dans ce navigateur. Personne d’autre ne le voit.</span>${bouton('tableau', 'Ouvrir le tableau de bord ByMBS', 's')}${bouton('effacer', u.sur ? 'Toucher encore pour tout effacer' : 'Tout effacer et recommencer', 's')}</div>`);
  }
};
const NAV = [['envoyer', 'aller', 'Envoyer'], ['transferts', 'liste', 'Transferts'], ['aide', 'aide', 'Aide'], ['compte', 'moi', 'Compte']];
B.app = (u, D) => `<div class="tel"><div class="demo">Démonstration : montants fictifs, aucun argent envoyé</div>${E[u.ecran](u, D)}${NAV.some(n => n[0] === u.ecran) ? `<nav class="bas" aria-label="Navigation principale">${NAV.map(([k, i, n]) => `<button type="button" data-a="aller" data-v="${k}" ${k === u.ecran ? 'aria-current="page"' : ''}>${ic(i)}${n}${k === 'aide' && D.nonLu ? '<span class="pt" role="img" aria-label="Nouvelle réponse"></span>' : ''}</button>`).join('')}</nav>` : ''}</div>`;
B.lignes = lignes; B.bouton = bouton;
}
