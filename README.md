# Bibliothèque : gestion d'un catalogue de livres

Projet réalisé dans le cadre de la formation LST DEV. Il comprend une **API REST** développée avec Laravel et MariaDB, et une **interface Web** en HTML, Bootstrap et JavaScript qui consomme cette API avec `fetch()`.

Réalisé par : NIDBENALI Doaa

## Fonctionnalités

- Consulter le catalogue des livres (tableau dynamique avec miniatures)
- Consulter la fiche détaillée d'un livre
- Ajouter, modifier (complète ou partielle) et supprimer un livre, avec confirmation
- Photo optionnelle par lien d'image, avec aperçu et couverture par défaut
- Validation des données côté API, avec messages d'erreur affichés dans l'interface

## Technologies

- Backend : Laravel 13, PHP 8.5, MariaDB, Eloquent
- Frontend : HTML, Bootstrap 5, JavaScript (`fetch`)
- Tests : Postman
- Environnement : Laravel Herd, XAMPP (MariaDB et phpMyAdmin), Live Server (VS Code)

## Structure du dépôt

```
tp-bibliotheque/
├── backend/    API Laravel
└── frontend/   Interface Web (HTML, CSS, JavaScript)
```

Les deux parties sont indépendantes : le frontend ne communique avec la base de données que par l'API.

## Prérequis

- PHP et Composer (installés avec Laravel Herd)
- MariaDB et phpMyAdmin (par exemple avec XAMPP)
- Visual Studio Code avec l'extension Live Server
- Git

## Lancer le backend

Depuis le dossier `backend` :

```powershell
composer install
copy .env.example .env
php artisan key:generate
```

1. Démarrer MariaDB (module MySQL de XAMPP).
2. Créer une base nommée `bibliotheque` dans phpMyAdmin (interclassement `utf8mb4_unicode_ci`).
3. Ouvrir le fichier `.env` et renseigner la connexion :

```
DB_CONNECTION=mariadb
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=bibliotheque
DB_USERNAME=root
DB_PASSWORD=
```

Adapter `DB_USERNAME` et `DB_PASSWORD` si votre configuration est différente.

4. Créer les tables et lancer le serveur :

```powershell
php artisan migrate
php artisan serve
```

L'API est alors disponible sur `http://127.0.0.1:8000/api/livres`.

## Lancer le frontend

1. Ouvrir le dossier du projet dans VS Code.
2. Clic droit sur `frontend/index.html`, puis **Open with Live Server**.
3. Vérifier que l'adresse du navigateur est `http://127.0.0.1:5500` (et non `localhost`).

Le backend doit être démarré en même temps.

### CORS

Le fichier `backend/config/cors.php` autorise l'origine `http://127.0.0.1:5500`. Si le frontend est servi à une autre adresse, adapter `allowed_origins`, puis exécuter :

```powershell
php artisan config:clear
```

Cette configuration est prévue pour le développement local. L'adresse de l'API (`http://127.0.0.1:8000/api/livres`) est définie en haut de `frontend/app.js` et `frontend/livre.js`.

## API

Toutes les requêtes doivent porter l'en-tête `Accept: application/json`. Pour POST, PUT et PATCH, le corps est en JSON.

| Méthode | URL | Action | Statuts |
| --- | --- | --- | --- |
| GET | `/api/livres` | Lister les livres | 200 |
| GET | `/api/livres/{id}` | Consulter un livre | 200, 404 |
| POST | `/api/livres` | Ajouter un livre | 201, 422 |
| PUT | `/api/livres/{id}` | Modification complète | 200, 404, 422 |
| PATCH | `/api/livres/{id}` | Modification partielle | 200, 404, 422 |
| DELETE | `/api/livres/{id}` | Supprimer un livre | 200, 404 |

### Exemple de corps (POST et PUT)

```json
{
  "titre": "L'Étranger",
  "auteur": "Albert Camus",
  "prix": 65.5,
  "quantite": 8,
  "image_url": "https://exemple.com/image.jpg"
}
```

### Règles de validation

- `titre` : obligatoire, texte de 255 caractères au maximum
- `auteur` : obligatoire, texte de 150 caractères au maximum
- `prix` : obligatoire, numérique, positif ou nul
- `quantite` : obligatoire, entier, positif ou nul
- `image_url` : optionnel, lien `http` ou `https` de 500 caractères au maximum

Pour PUT, tous les champs obligatoires doivent être fournis. Pour PATCH, seuls les champs envoyés sont modifiés, et la valeur `0` est acceptée pour le prix et la quantité.

## Organisation du travail avec Git

Le dépôt suit le processus GitHub imposé : la branche `dev` intègre les fonctionnalités, chaque fonctionnalité est développée sur une branche dédiée puis fusionnée dans `dev` par Pull Request, et `main` contient la version finale validée.

## Crédits

Photo de la page d'accueil : Andy Wang, Unsplash.