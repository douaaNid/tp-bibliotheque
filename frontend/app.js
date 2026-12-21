const API_URL = 'http://127.0.0.1:8000/api/livres';
const HEADERS = {
  'Accept': 'application/json',
  'Content-Type': 'application/json'
};

let livres = [];

const modalLivre = new bootstrap.Modal(document.getElementById('modal-livre'));
const formulaire = document.getElementById('form-livre');
const tableau = document.getElementById('liste-livres');
const champImage = document.getElementById('image-url');
const apercuImage = document.getElementById('apercu-image');
const imageApercu = document.getElementById('apercu-image-photo');
const messageApercu = document.getElementById('apercu-image-message');
const boutonEnregistrer = formulaire.querySelector('button[type="submit"]');
let minuteurApercu;
let generationApercu = 0;
let imageApercuValide = true;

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
    `<div class="alert alert-${type} alert-dismissible fade show" role="alert">
       ${echapper(texte)}
       <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
     </div>`;
}

function afficherErreursFormulaire(messages) {
  const liste = messages.map(m => `<li>${echapper(m)}</li>`).join('');
  document.getElementById('erreurs-formulaire').innerHTML =
    `<div class="alert alert-danger"><ul class="mb-0">${liste}</ul></div>`;
}

function miniature(livre) {
  const initiale = echapper(livre.titre.charAt(0).toUpperCase());
  const url = urlImageSure(livre.image_url);
  const image = url
    ? `<img src="${url}" alt="Couverture du livre" onerror="this.remove()">`
    : '';
  return `<div class="miniature"><span>${initiale}</span>${image}</div>`;
}

function afficherTableau() {
  if (livres.length === 0) {
    tableau.innerHTML =
      '<tr><td colspan="7" class="text-center text-muted">Aucun livre dans le catalogue.</td></tr>';
    return;
  }

  tableau.innerHTML = livres.map(livre => `
    <tr>
      <td>${livre.id}</td>
      <td>${miniature(livre)}</td>
      <td>${echapper(livre.titre)}</td>
      <td>${echapper(livre.auteur)}</td>
      <td>${Number(livre.prix).toFixed(2)}</td>
      <td>${livre.quantite}</td>
      <td class="text-end text-nowrap">
        <a class="btn btn-sm btn-beige" href="livre.html?id=${livre.id}">Détails</a>
        <button class="btn btn-sm btn-contour-bois" data-action="modifier" data-id="${livre.id}">Modifier</button>
        <button class="btn btn-sm btn-contour-caramel" data-action="supprimer" data-id="${livre.id}">Supprimer</button>
      </td>
    </tr>
  `).join('');
}

async function chargerLivres() {
  try {
    const reponse = await fetch(API_URL, { headers: { 'Accept': 'application/json' } });
    if (!reponse.ok) throw new Error('Erreur serveur');
    const donnees = await reponse.json();
    livres = donnees.data;
    afficherTableau();
  } catch (erreur) {
    afficherMessage('danger', "Impossible de charger le catalogue. Vérifiez que l'API est démarrée.");
  }
}

function ouvrirFormulaire(livre = null) {
  document.getElementById('erreurs-formulaire').innerHTML = '';
  document.getElementById('titre-modal').textContent = livre ? 'Modifier le livre' : 'Ajouter un livre';
  document.getElementById('livre-id').value = livre ? livre.id : '';
  document.getElementById('titre').value = livre ? livre.titre : '';
  document.getElementById('auteur').value = livre ? livre.auteur : '';
  document.getElementById('prix').value = livre ? livre.prix : '';
  document.getElementById('quantite').value = livre ? livre.quantite : '';
  document.getElementById('image-url').value = livre && livre.image_url ? livre.image_url : '';
  actualiserApercuImage(true);
  modalLivre.show();
}

function actualiserApercuImage(immediat = false) {
  window.clearTimeout(minuteurApercu);
  const generation = ++generationApercu;

  const afficher = () => {
    if (generation !== generationApercu) return;

    const url = urlImageSure(champImage.value.trim());
    imageApercu.hidden = true;
    imageApercu.removeAttribute('src');

    if (!champImage.value.trim()) {
      apercuImage.hidden = true;
      imageApercuValide = true;
      boutonEnregistrer.disabled = false;
      return;
    }

    apercuImage.hidden = false;
    imageApercuValide = false;
    boutonEnregistrer.disabled = true;
    messageApercu.textContent = 'Vérification du lien…';

    if (!url) {
      messageApercu.textContent = 'Ajoute un lien direct commençant par http:// ou https://.';
      return;
    }

    imageApercu.onload = () => {
      if (generation !== generationApercu) return;
      imageApercuValide = true;
      boutonEnregistrer.disabled = false;
      imageApercu.hidden = false;
      messageApercu.textContent = 'Aperçu chargé.';
    };
    imageApercu.onerror = () => {
      if (generation !== generationApercu) return;
      imageApercuValide = false;
      boutonEnregistrer.disabled = true;
      imageApercu.hidden = true;
      messageApercu.textContent = 'Image introuvable. Utilise le lien direct de l’image, pas celui de la page qui la contient.';    };
    imageApercu.src = url;
  };

  if (immediat) {
    afficher();
  } else {
    imageApercuValide = false;
    boutonEnregistrer.disabled = true;
    apercuImage.hidden = false;
    messageApercu.textContent = 'Vérification du lien…';
    minuteurApercu = window.setTimeout(afficher, 350);
  }
}

async function enregistrerLivre(evenement) {
  evenement.preventDefault();

  const id = document.getElementById('livre-id').value;
  const lien = document.getElementById('image-url').value.trim();
  if (lien && !imageApercuValide) {
    afficherErreursFormulaire(['Attends que l’aperçu confirme le chargement de la photo avant d’enregistrer.']);
    return;
  }

  const donnees = {
    titre: document.getElementById('titre').value,
    auteur: document.getElementById('auteur').value,
    prix: document.getElementById('prix').value,
    quantite: document.getElementById('quantite').value,
    image_url: lien === '' ? null : lien
  };

  const url = id ? `${API_URL}/${id}` : API_URL;
  const methode = id ? 'PUT' : 'POST';

  try {
    const reponse = await fetch(url, {
      method: methode,
      headers: HEADERS,
      body: JSON.stringify(donnees)
    });

    if (reponse.status === 422) {
      const erreur = await reponse.json();
      afficherErreursFormulaire(Object.values(erreur.errors).flat());
      return;
    }

    if (reponse.status === 404) {
      modalLivre.hide();
      afficherMessage('warning', "Ce livre n'existe plus.");
      await chargerLivres();
      return;
    }

    if (!reponse.ok) throw new Error('Erreur serveur');

    modalLivre.hide();
    afficherMessage('success', id ? 'Livre modifié avec succès.' : 'Livre ajouté avec succès.');
    await chargerLivres();
  } catch (erreur) {
    afficherErreursFormulaire(["Impossible de contacter l'API."]);
  }
}

async function supprimerLivre(id) {
  const livre = livres.find(l => l.id === id);
  if (!livre) return;

  if (!confirm(`Voulez-vous vraiment supprimer « ${livre.titre} » ?`)) return;

  try {
    const reponse = await fetch(`${API_URL}/${id}`, {
      method: 'DELETE',
      headers: { 'Accept': 'application/json' }
    });

    if (reponse.status === 404) {
      afficherMessage('warning', "Ce livre n'existe plus.");
    } else if (!reponse.ok) {
      throw new Error('Erreur serveur');
    } else {
      afficherMessage('success', 'Livre supprimé avec succès.');
    }
    await chargerLivres();
  } catch (erreur) {
    afficherMessage('danger', "La suppression a échoué. Vérifiez que l'API est démarrée.");
  }
}

function verifierAncre() {
  if (window.location.hash === '#ajouter') {
    ouvrirFormulaire();
    try {
      history.replaceState(null, '', window.location.pathname);
    } catch (e) {
      // ignoré : sans conséquence
    }
  }
}

document.getElementById('btn-ajouter').addEventListener('click', () => ouvrirFormulaire());

formulaire.addEventListener('submit', enregistrerLivre);
champImage.addEventListener('input', () => actualiserApercuImage());

tableau.addEventListener('click', (evenement) => {
  const bouton = evenement.target.closest('button[data-action]');
  if (!bouton) return;

  const id = Number(bouton.dataset.id);
  if (bouton.dataset.action === 'modifier') {
    ouvrirFormulaire(livres.find(l => l.id === id));
  } else if (bouton.dataset.action === 'supprimer') {
    supprimerLivre(id);
  }
});

window.addEventListener('hashchange', verifierAncre);

chargerLivres();
verifierAncre();