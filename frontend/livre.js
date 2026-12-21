const API_URL = 'http://127.0.0.1:8000/api/livres';

const parametres = new URLSearchParams(window.location.search);
const id = parametres.get('id');

function echapper(texte) {
  const div = document.createElement('div');
  div.textContent = texte;
  return div.innerHTML;
}

function urlImageSure(url) {
  if (!url || !/^https?:\/\//i.test(url)) return '';
  return url.replace(/"/g, '%22').replace(/</g, '%3C').replace(/>/g, '%3E');
}

function afficherMessage(type, texte) {
  document.getElementById('messages').innerHTML =
    `<div class="alert alert-${type}" role="alert">${echapper(texte)}</div>`;
}

function badgeStock(quantite) {
  if (quantite === 0) {
    return '<span class="badge badge-stock badge-rupture">Rupture de stock</span>';
  }
  if (quantite <= 3) {
    return '<span class="badge badge-stock badge-stock-faible">Stock faible</span>';
  }
  return '<span class="badge badge-stock badge-en-stock">En stock</span>';
}

function afficherFiche(livre) {
  const prix = Number(livre.prix);
  const valeurStock = (prix * livre.quantite).toFixed(2);
  const initiale = echapper(livre.titre.charAt(0).toUpperCase());
  const url = urlImageSure(livre.image_url);
  const image = url
    ? `<img class="couverture-img" src="${url}" alt="Couverture du livre" onerror="this.remove()">`
    : '';

  document.title = `${livre.titre} - Bibliothèque`;

  document.getElementById('fiche').innerHTML = `
    <div class="card fiche shadow-sm">
      <div class="row g-0">
        <div class="col-md-4 d-flex">
          <div class="zone-couverture">
            <div class="couverture">${initiale}</div>
            ${image}
          </div>
        </div>
        <div class="col-md-8">
          <div class="card-body p-4">
            ${badgeStock(livre.quantite)}
            <h1 class="h3 mt-3 mb-1">${echapper(livre.titre)}</h1>
            <p class="text-muted fs-5 mb-3">par ${echapper(livre.auteur)}</p>
            <p class="prix-fiche mb-3">${prix.toFixed(2)}</p>
            <hr>
            <dl class="row mb-0">
              <dt class="col-sm-5">Référence</dt>
              <dd class="col-sm-7">#${livre.id}</dd>
              <dt class="col-sm-5">Quantité en stock</dt>
              <dd class="col-sm-7">${livre.quantite}</dd>
              <dt class="col-sm-5">Valeur du stock</dt>
              <dd class="col-sm-7">${valeurStock}</dd>
            </dl>
          </div>
        </div>
      </div>
    </div>
  `;
}

async function chargerLivre() {
  if (!id) {
    afficherMessage('warning', "Aucun livre sélectionné. Retournez au catalogue et cliquez sur « Détails ».");
    return;
  }

  try {
    const reponse = await fetch(`${API_URL}/${encodeURIComponent(id)}`, {
      headers: { 'Accept': 'application/json' }
    });

    if (reponse.status === 404) {
      afficherMessage('warning', "Ce livre n'existe pas ou a été supprimé.");
      return;
    }

    if (!reponse.ok) throw new Error('Erreur serveur');

    const donnees = await reponse.json();
    afficherFiche(donnees.data);
  } catch (erreur) {
    afficherMessage('danger', "Impossible de charger le livre. Vérifiez que l'API est démarrée.");
  }
}

chargerLivre();