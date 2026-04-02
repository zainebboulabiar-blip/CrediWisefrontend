# Guide d'Utilisation - Gestion des Clients

## Vue d'ensemble

Le système de gestion des clients dans CrediWise permet de créer, lire, mettre à jour et supprimer les profils de clients. Cette application est entièrement intégrée avec le backend Quarkus et la base de données PostgreSQL.

## Architecture

### Composants Créés

1. **ClientForm.jsx** - Formulaire complet pour ajouter/modifier un client
2. **ClientManagement.jsx** - Page de liste avec recherche et pagination
3. **ClientPage.jsx** - Page parent qui gère la navigation entre liste et formulaire
4. **api.js** (mise à jour) - Services API pour les clients et entités associées

### Services API

```javascript
// clientService
- createClient(data) - Créer un nouveau client
- getAllClients() - Récupérer tous les clients
- getClientById(id) - Récupérer un client spécifique
- updateClient(id, data) - Mettre à jour un client
- deleteClient(id) - Supprimer un client

// Services associés
- agenceService.getAllAgences()
- nationalityService.getAllNationalities()
- sectorActivityService.getAllSectorActivities()
- subActivityService.getAllSubActivities()
- familySituationService.getAllFamilySituations()
```

## Champs du Formulaire Client

### Section 1: Identité Personnelle
- **Prénom** (First Name) - Requis
- **Nom** (Last Name) - Requis
- **Date de Naissance** (Date of Birth) - Requis, minimum 18 ans
- **Sexe** (Sexe) - Requis, choix: Masculin/Féminin/Autre

### Section 2: Identification
- **ID National** - Numéro d'identité national
- **Nom Entreprise** - Nom de la société (si applicable)
- **Numéro d'Immatriculation** - Matricule fiscal / Registre commerce
- **Identifiant Fiscal** - Numéro fiscal

### Section 3: Contact
- **Email** - Requis, validation de format
- **Téléphone Principal** - Requis, validation de format
- **Téléphone Secondaire** - Optionnel, validation de format

### Section 4: Adresse
- **Rue** - Adresse complète
- **Ville** - Ville de résidence
- **Code Postal** - Code postal
- **Pays** - Pays de résidence

### Section 5: Catégorisation & Segmentation
- **Segment** - Segment client
- **Scoring** - Score du client
- **Cycle** - Requis, choix: Cycle 1/2/3/4
- **Agence** - Requis, sélection depuis la liste

### Section 6: Secteur d'Activité
- **Secteur Principale** - Requis, secteur d'activité principal
- **Sous-secteur** - Requis, sous-catégorie du secteur

### Section 7: Situation Personnelle
- **Situation Familiale** - Situation familiale du client
- **Gestionnaire Assigné** - ID du gestionnaire chargé du client
- **Interlocuteur Principal** - ID de la personne de contact principale

## Validations

### Validations Client-Side (JavaScript)
```javascript
// Formats acceptés
CIN: /^[A-Z0-9]{5,20}$/i
Email: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i
Phone: /^[\d+\s\-()]{10,20}$/

// Règles métier
- Prénom/Nom: minimum 2 caractères
- Age minimum: 18 ans
- Email: format valide requis
- Téléphone: format valide requis
```

### Limites de Caractères
```javascript
FIRST_NAME: 100
LAST_NAME: 100
COMPANY_NAME: 255
EMAIL: 255
PHONE: 20
CIN: 20
NATIONAL_ID: 20
REGISTRATION_NUMBER: 50
TAX_IDENTIFIER: 50
ADDRESS_STREET: 255
ADDRESS_CITY: 100
ADDRESS_POSTAL: 20
ADDRESS_COUNTRY: 100
SCORING: 50
SEGMENT: 50
```

## Fonctionnalités

### 1. Ajouter un Client
1. Cliquer sur le bouton "+ Ajouter un Client"
2. Remplir tous les champs obligatoires
3. Les champs optionnels peuvent être laissés vides
4. Cliquer sur "Créer" pour enregistrer

### 2. Rechercher un Client
1. Sur la page de liste, utiliser la barre de recherche
2. Les résultats se filtrent en temps réel
3. Recherche par:
   - Nom et prénom
   - Email
   - CIN
   - Nom de l'entreprise

### 3. Modifier un Client
1. Cliquer sur le bouton "Modifier" au niveau du client
2. Le formulaire se remplit avec les données existantes
3. Apporter les modifications nécessaires
4. Cliquer sur "Mettre à jour"

### 4. Supprimer un Client
1. Cliquer sur le bouton "Supprimer" au niveau du client
2. Confirmer la suppression dans le modal
3. Le client sera supprimé de la base de données

## Navigation

L'application utilise React Router pour la navigation:
```
- / → Page Gestionnaires
- /clients → Page Clients
```

Une barre de navigation en haut de la page permet de basculer entre les sections.

## Styling CSS

### Couleurs (Thème Green)
```css
--primary-color: #00b050 (Green)
--primary-dark: #008a3d (Dark Green)
--error-color: #c62828 (Red)
--success-color: #2e7d32 (Green)
--background-color: #f5f5f5
```

### Responsive Design
- **Desktop**: > 1024px - 2-3 colonnes
- **Tablette**: 768px-1024px - 2 colonnes
- **Mobile**: 480px-768px - 1 colonne
- **Mobile petits écrans**: < 480px - 1 colonne ajustée

## Integration Backend

### Endpoints Requis

```
POST /api/clientResource - Créer un client
GET /api/clientResource - Récupérer tous les clients
GET /api/clientResource/{id} - Récupérer un client
PUT /api/clientResource/{id} - Mettre à jour un client
DELETE /api/clientResource/{id} - Supprimer un client

GET /api/agenceResource - Récupérer les agences
GET /api/nationalityResource - Récupérer les nationalités
GET /api/sectorActivityResource - Récupérer les secteurs
GET /api/subActivityResource - Récupérer les sous-secteurs
GET /api/familySituationResource - Récupérer les situations familiales
```

### Format de Réponse Attendu

```json
{
  "id": "uuid",
  "segment": "string",
  "scoring": "string",
  "cin": "string",
  "firstName": "string",
  "lastName": "string",
  "companyName": "string",
  "registrationNumber": "string",
  "nationalId": "string",
  "dateOfBirth": "2000-01-15",
  "nationality": {
    "id": "uuid",
    "name": "string"
  },
  "taxIdentifier": "string",
  "sexe": "MALE|FEMALE|OTHER",
  "email": "string",
  "primaryPhone": "string",
  "secondaryPhone": "string",
  "addressStreet": "string",
  "addressCity": "string",
  "addressPostal": "string",
  "addressCountry": "string",
  "agency": {
    "id": "uuid",
    "name": "string"
  },
  "sectorActivity": {
    "id": "uuid",
    "name": "string"
  },
  "subActivity": {
    "id": "uuid",
    "name": "string"
  },
  "cycle": "CYCLE_1|CYCLE_2|CYCLE_3|CYCLE_4",
  "assignedManager": "uuid-string",
  "principalInterlocutor": "uuid-string",
  "familySituation": {
    "id": "uuid",
    "name": "string"
  },
  "createdAt": "2024-01-15T10:30:00",
  "updatedAt": "2024-01-15T10:30:00"
}
```

## Gestion des Erreurs

### Erreurs de Formulaire
- Affichage des messages d'erreur sous chaque champ
- Code couleur rouge pour les champs invalides
- Validation en temps réel lors du focus/blur

### Erreurs API
- Messages d'erreur affichés en haut du formulaire
- Les erreurs incluent le message du serveur si disponible
- Boutons "Annuler" pour retourner à la liste

### États de Chargement
- Spinner de chargement lors de la récupération des données
- Boutons désactivés pendant le traitement
- Texte du bouton change ("Enregistrement...")

## Opérations Courantes

### Ajouter un nouveau client avec toutes les relations
```javascript
const newClient = {
  firstName: "Jean",
  lastName: "Dupont",
  dateOfBirth: "1990-05-15",
  email: "jean@example.com",
  primaryPhone: "0612345678",
  nationality: { id: "nationality-uuid" },
  agency: { id: "agency-uuid" },
  sectorActivity: { id: "sector-uuid" },
  subActivity: { id: "subsector-uuid" },
  familySituation: { id: "situation-uuid" },
  cycle: "CYCLE_1"
};

await clientService.createClient(newClient);
```

### Mettre à jour un client
```javascript
const updatedData = {
  firstName: "Jean",
  lastName: "Martin",
  email: "jean.martin@example.com",
  // ... autres champs
};

await clientService.updateClient(clientId, updatedData);
```

## Fichiers Créés

- `src/components/ClientForm.jsx` - Formulaire client (600+ lignes)
- `src/components/ClientForm.css` - Styles du formulaire (400+ lignes)
- `src/pages/ClientPage.jsx` - Page parent
- `src/pages/ClientPage.css` - Styles de la page
- `src/pages/ClientManagement.jsx` - Page de gestion/liste (350+ lignes)
- `src/pages/ClientManagement.css` - Styles de gestion (600+ lignes)
- `src/constants/index.js` (mise à jour) - Constantes client
- `src/services/api.js` (mise à jour) - Services client
- `src/App.jsx` (mise à jour) - Routing
- `src/App.css` (mise à jour) - Navigation

## Prochaines Étapes

1. Implémenter les endpoints API côté Quarkus (ClientResource, etc.)
2. Tester avec la base de données PostgreSQL
3. Configurer l'authentification Keycloak si nécessaire
4. Ajouter des tests unitaires pour les composants
5. Déployer avec Docker

## Support

Pour les questions ou problèmes:
- Vérifier les logs du navigateur (F12)
- Vérifier les réponses API dans l'onglet Network
- Consulter le INTEGRATION_GUIDE.md pour la configuration backend
