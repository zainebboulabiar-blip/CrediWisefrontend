# CrediWise Frontend

Interface React pour la gestion des gestionnaires, des clients, des rôles et des permissions dans le système de crédit CrediWise.

## 🚀 Démarrage Rapide

### Prérequis
- Node.js >= 16.0.0
- npm ou yarn

### Installation

```bash
# Installer les dépendances
npm install

# Démarrer le serveur de développement
npm run dev

# Construire pour la production
npm run build

# Aperçu de la production
npm run preview
```

Le serveur s'exécutera sur `http://localhost:5173` (Vite par défaut)

## 📁 Structure du Projet

```
frontend/
├── src/
│   ├── components/
│   │   ├── GestionnaireForm.jsx       # Formulaire d'ajout/modification de gestionnaire
│   │   ├── GestionnaireForm.css       # Styles du formulaire
│   │   ├── ClientForm.jsx             # Formulaire d'ajout/modification de client
│   │   ├── ClientForm.css             # Styles du formulaire client
│   │   ├── Header.jsx                 # Header avec logo et branding
│   │   └── Header.css                 # Styles du header
│   ├── pages/
│   │   ├── GestionnairePage.jsx       # Page de gestion des gestionnaires
│   │   ├── GestionnairePage.css       # Styles de la page
│   │   ├── GestionnaireManagement.jsx # Liste avancée des gestionnaires
│   │   ├── GestionnaireManagement.css # Styles de la liste
│   │   ├── ClientPage.jsx             # Page parent de gestion des clients
│   │   ├── ClientPage.css             # Styles de la page client
│   │   ├── ClientManagement.jsx       # Liste et gestion des clients
│   │   └── ClientManagement.css       # Styles de la gestion client
│   ├── services/
│   │   └── api.js                     # Services API et configuration axios
│   ├── hooks/
│   │   └── useAsync.js                # Hook personnalisé pour opérations async
│   ├── constants/
│   │   └── index.js                   # Constantes, regex, et enums
│   ├── utils/
│   │   └── validation.js              # Fonctions de validation utilitaires
│   ├── App.jsx                        # Composant racine avec routing
│   ├── App.css                        # Styles globaux de l'app
│   ├── index.css                      # CSS de réinitialisation
│   └── main.jsx                       # Point d'entrée React
├── index.html                         # Template HTML
├── package.json                       # Dépendances du projet
├── vite.config.js                     # Configuration Vite
├── README.md                          # Vue d'ensemble du projet
├── QUICK_START.md                     # Guide de démarrage rapide
├── FORM_GUIDE.md                      # Guide détaillé du formulaire gestionnaire
├── CLIENT_GUIDE.md                    # Guide détaillé du formulaire client
├── INTEGRATION_GUIDE.md               # Guide d'intégration backend
├── VISUAL_GUIDE.md                    # Guide visuel des composants
└── FILE_INVENTORY.md                  # Inventaire détaillé des fichiers
```

## 🛠️ Composants Principaux

### GestionnaireForm
Formulaire complet pour ajouter ou modifier un gestionnaire.

**Fonctionnalités:**
- Validation des emails et numéros de téléphone
- Vérification de l'âge minimum (18 ans)
- Sélection du rôle depuis la base de données
- Sélection de l'agence depuis la base de données
- Gestion d'erreurs complète

### ClientForm (NOUVEAU)
Formulaire avancé pour ajouter ou modifier un client.

**Fonctionnalités:**
- 7 sections de formulaire organisées
- Validation complexe avec dépendances
- Support des énumérations (Sexe, Cycle, Nationality)
- Relations Many-to-One avec Agence, SectorActivity, SubActivity, FamilySituation
- Gestion complète des erreurs et du chargement

### Header
Composant header avec logo et branding CrediWise.

### GestionnairePage
Page simple pour la gestion des gestionnaires.

### ClientPage (NOUVEAU)
Page parent pour la gestion des clients avec modes liste/formulaire.

### GestionnaireManagement
Liste avancée avec recherche et pagination.

### ClientManagement (NOUVEAU)
Liste avancée des clients avec recherche, pagination, édition inline.

## 🧭 Navigation et Routing

L'application utilise **React Router v6** pour la navigation:

```
- / → Page Gestionnaires
- /clients → Page Clients
```

Navigation par barre de navigation sticky en haut de la page.

## 🔌 Intégration avec le Backend

### Endpoints API Gestionnaire

- `POST /api/gestionnaireResource` - Créer un gestionnaire
- `GET /api/gestionnaireResource` - Récupérer tous les gestionnaires
- `GET /api/gestionnaireResource/{id}` - Récupérer un gestionnaire
- `PUT /api/gestionnaireResource/{id}` - Mettre à jour un gestionnaire
- `DELETE /api/gestionnaireResource/{id}` - Supprimer un gestionnaire

### Endpoints API Client (NOUVEAU)

- `POST /api/clientResource` - Créer un client
- `GET /api/clientResource` - Récupérer tous les clients
- `GET /api/clientResource/{id}` - Récupérer un client
- `PUT /api/clientResource/{id}` - Mettre à jour un client
- `DELETE /api/clientResource/{id}` - Supprimer un client

### Endpoints API Support

- `GET /api/roleResource` - Récupérer tous les rôles
- `GET /api/agenceResource` - Récupérer toutes les agences
- `GET /api/nationalityResource` - Récupérer les nationalités
- `GET /api/sectorActivityResource` - Récupérer les secteurs
- `GET /api/subActivityResource` - Récupérer les sous-secteurs
- `GET /api/familySituationResource` - Récupérer les situations familiales

### Configuration du Proxy

Le fichier `vite.config.js` configure un proxy pour les appels API:

```javascript
proxy: {
  '/api': {
    target: 'http://localhost:8080',
    changeOrigin: true,
    rewrite: (path) => path.replace(/^\/api/, '')
  }
}
```

## 🎨 Design et Styling

### Thème Couleurs
```css
--primary-color: #00b050 (Green - CrediWise)
--primary-dark: #008a3d (Dark Green)
--error-color: #c62828 (Red)
--success-color: #2e7d32 (Green)
--background-color: #f5f5f5 (Light Gray)
```

### CSS
- **CSS Vanilla** pour une légèreté maximale
- **Design Responsive** - Mobile first pour tous les écrans
- **Variables CSS** pour la personnalisation facile
- **Animations fluides** pour une meilleure UX
- **2500+ lignes** de CSS professionnel

### Responsive Breakpoints
- **Desktop**: > 1024px (2-3 colonnes)
- **Tablette**: 768px - 1024px (2 colonnes)
- **Mobile**: 480px - 768px (1 colonne)
- **Mobile petit**: < 480px (1 colonne optimisée)

## ✅ Validation des Formulaires

### Gestionnaire
- Validation des emails
- Validation des numéros de téléphone
- Vérification de l'âge minimum (18 ans)
- Format CIN validé
- Limites de caractères conformes à la BD

### Client
- Validation emails et téléphones
- Vérification de l'âge minimum (18 ans)
- Format CIN et identifiant national
- Énumérations: Sexe, Cycle, Nationality
- Validation des dépendances de champs

## 🔒 Authentification

L'application prend en charge les tokens JWT pour Keycloak:
- Les tokens sont stockés dans `localStorage`
- Les tokens sont envoyés dans l'en-tête `Authorization`
- Intercepteur automatique pour toutes les requêtes API

## 📊 Gestion des États et Données

### Hook useAsync
Hook personnalisé pour gérer les états async (loading, error, data).

### Services API
Couche d'abstraction axios avec configuration centralisée:
- Intercepteurs pour auth
- Gestion des erreurs globale
- Timeout configurable

## 📱 Fonctionnalités Mobiles

- Interface entièrement responsive
- Support des petits écrans (< 480px)
- Optimisation tactile des boutons
- Police 16px sur inputs mobiles pour éviter le zoom
- Adaptation des layouts multi-colonnes

## 🐛 Gestion des Erreurs

- Messages d'erreur clairs et localisés
- Gestion des erreurs réseau
- Notifications de succès/erreur
- Validation en temps réel sur les champs
- Erreurs spécifiques par champ

## 📦 Dépendances Principales

- **React 18.2**: Framework UI
- **React Router DOM 6.18**: Routing et navigation
- **Vite 5**: Build tool et dev server
- **Axios 1.6**: Client HTTP
- **react-hook-form 7.48**: Gestion des formulaires
- **date-fns 2.30**: Manipulation des dates

## 🚀 Déploiement

Pour déployer en production:

```bash
# Construire l'application
npm run build

# Servir la build localement pour test
npm run preview

# Déployer le dossier 'dist/' sur votre serveur
```

## 📚 Documentation Additionnelle

- **CLIENT_GUIDE.md**: Guide complet du système Client
- **FORM_GUIDE.md**: Guide complet du formulaire Gestionnaire
- **INTEGRATION_GUIDE.md**: Guide d'intégration backend Quarkus
- **QUICK_START.md**: Guide de démarrage rapide
- **VISUAL_GUIDE.md**: Guide visuel des composants

## 🔧 Variables d'Environnement

Créer un fichier `.env` basé sur `.env.example`:

```
VITE_API_BASE_URL=http://localhost:8080
VITE_API_TIMEOUT=5000
```

## 📈 Performance

- Code splitting automatique avec Vite
- Lazy loading des routes (prêt pour implémentation)
- Optimisation des re-renders avec React
- CSS optimisé sans dépendances externes

## 💡 Conseils d'Utilisation

1. **Démarrer le backend avant le frontend**
   ```bash
   # Terminal 1 - Backend
   cd backend/gestionner_microservice
   mvn clean quarkus:dev
   
   # Terminal 2 - Frontend
   cd frontend
   npm run dev
   ```

2. **Vérifier la connectivité API**
   - Ouvrir l'onglet Network dans les devtools
   - Vérifier les requêtes vers `/api`

3. **Mode développement**
   - Hot reload automatique
   - Messages d'erreur détaillés
   - Source maps disponibles

## 🐛 Dépannage

**Problème**: Les requêtes API retournent 404
**Solution**: Vérifier que le backend s'exécute sur http://localhost:8080

**Problème**: Les styles ne se chargent pas
**Solution**: Vider le cache du navigateur (Ctrl+Shift+Delete)

**Problème**: Les données ne se chargent pas
**Solution**: Vérifier la console (F12) pour les erreurs API

## 📞 Support

Pour les questions:
- Consulter la documentation dans `CLIENT_GUIDE.md` et `FORM_GUIDE.md`
- Vérifier les logs du navigateur (F12 → Console)
- Analyser les réponses API dans l'onglet Network


```bash
npm run build
```

Les fichiers de distribution seront dans le dossier `dist/`

## 📝 Notes de Développement

- Les appels API utilisent async/await
- Error handling avec try/catch
- Gestion du loading state lors des requêtes
- Reset du formulaire après succès

## 🤝 Support

Pour les questions ou les bugs, consultez la documentation du backend CrediWise.
