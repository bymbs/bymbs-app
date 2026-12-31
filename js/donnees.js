// Ce que l'application retient. Dans la démo, tout reste dans le navigateur de la personne.
// Plus tard : ces données devront vivre sur le serveur ByMBS, pas dans le téléphone.
{
const B = BYMBS, CLE = 'bymbs-demo-1';
// À changer avec la grille de prix : les marges gardées dans le navigateur sont alors remplacées.
const GRILLE = 3;
const vide = () => ({ grille: GRILLE, compte: null, proches: [], transferts: [], messages: [], humain: '', nonLu: 0,
  reglages: { marges: { ...B.config.marges }, marche: { ...B.config.marche } }, exemples: true });
let memoire = vide(), durable = true;
const lire = () => {
  try { const x = JSON.parse(localStorage.getItem(CLE)); if (x) { memoire = { ...vide(), ...x }; if (x.grille !== GRILLE) { memoire.grille = GRILLE; memoire.reglages = { ...vide().reglages, marche: memoire.reglages.marche }; } } } catch { durable = false; }
  return memoire;
};
B.donnees = {
  get: () => memoire,
  lire,
  // Relit avant d'écrire, pour que l'application et le tableau de bord puissent être ouverts ensemble.
  changer(f) {
    if (durable) lire();
    const r = f(memoire);
    try { localStorage.setItem(CLE, JSON.stringify(memoire)); } catch { durable = false; }
    return r;
  },
  effacer() { memoire = vide(); try { localStorage.removeItem(CLE); } catch {} },
  remplacer(d) { if (!durable && d) memoire = { ...vide(), ...d }; },
  CLE
};
lire();
}
