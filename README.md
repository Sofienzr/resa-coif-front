# 🇹🇳 Resa Tunisie - Frontend

Frontend Vue 3 pour l'application de réservation de rendez-vous dans les salons de coiffure et massage en Tunisie.

## 🚀 Stack Technique

- **Framework**: Vue 3 (Composition API)
- **Build Tool**: Vite
- **Styling**: TailwindCSS
- **Router**: Vue Router
- **State Management**: Pinia
- **HTTP Client**: Axios
- **Dates**: Day.js

## 📋 Prérequis

- Node.js >= 18
- npm ou yarn
- Backend NestJS lancé sur `http://localhost:3000`

## 🛠️ Installation

### 1. Installer les dépendances

```bash
cd frontend
npm install
```

### 2. Configuration

Copier le fichier d'exemple et configurer l'URL de l'API :

```bash
cp .env.example .env
```

Le fichier `.env` contient :

```env
VITE_API_URL=http://localhost:3000/api
```

### 3. Lancer le serveur de développement

```bash
npm run dev
```

L'application sera disponible sur `http://localhost:5173`

### 4. Build production

```bash
npm run build
npm run preview  # Pour tester le build
```

## 📱 Pages & Routes

### Routes Publiques (sans authentification)

| Route | Page | Description |
|-------|------|-------------|
| `/salon/:slug` | SalonPage | Page du salon avec liste des services |
| `/salon/:slug/book` | BookingPage | Formulaire de réservation en 3 étapes |
| `/booking/confirmation/:id` | ConfirmationPage | Confirmation de rendez-vous |

### Routes Dashboard (authentification requise)

| Route | Page | Description |
|-------|------|-------------|
| `/login` | LoginPage | Connexion propriétaire |
| `/dashboard` | DashboardPage | Planning journalier des RDV |
| `/dashboard/services` | ServicesPage | Gestion des services |
| `/dashboard/staff` | StaffPage | Gestion de l'équipe |
| `/dashboard/stats` | StatsPage | Statistiques no-shows |

## 🎨 Composants

### Communs (`/components/common/`)

- `LoadingSpinner.vue` - Indicateur de chargement
- `PageHeader.vue` - En-tête de page avec navigation
- `AlertMessage.vue` - Messages d'alerte (success, error, warning, info)

### Booking (`/components/booking/`)

- `ServiceCard.vue` - Carte de service sélectionnable
- `DatePicker.vue` - Sélecteur de date horizontal
- `TimeSlots.vue` - Grille des créneaux horaires

### Dashboard (`/components/dashboard/`)

- `DashboardLayout.vue` - Layout avec navigation bottom

## 🔌 API Service

Le fichier `src/services/api.ts` expose :

```typescript
// APIs publiques
publicApi.getSalon(slug)
publicApi.getSalonServices(slug)
publicApi.getAvailability({ salonId, serviceId, date })
publicApi.createAppointment(data)

// APIs dashboard
dashboardApi.getAppointments(salonId, { date, status })
dashboardApi.updateAppointmentStatus(id, status)

// APIs services
servicesApi.getAll(salonId)
servicesApi.create(data)
servicesApi.update(id, data)

// APIs staff
staffApi.getAll(salonId)
staffApi.create(data)
staffApi.update(id, data)

// APIs stats
statsApi.getNoShowStats(salonId, { month, year })
statsApi.getDashboardStats(salonId)
```

## 🎯 Flux de Réservation Client

1. **Page Salon** (`/salon/beaute-tunis`)
   - Affiche les infos du salon
   - Liste des services disponibles
   - Bouton "Réserver maintenant"

2. **Page Booking** (`/salon/beaute-tunis/book`)
   - Étape 1: Choix du service
   - Étape 2: Choix date + heure
   - Étape 3: Saisie nom + téléphone

3. **Page Confirmation** (`/booking/confirmation/:id`)
   - Récapitulatif du RDV
   - Option d'appel au salon

## 💼 Dashboard Propriétaire

1. **Login** → Connexion avec email/password
2. **Planning** → Vue des RDV du jour, actions rapides
3. **Services** → CRUD des services (nom, durée, prix)
4. **Équipe** → CRUD des membres du staff
5. **Stats** → Analyse des no-shows par mois

## 🎨 Design System

### Couleurs

```css
/* Primary (Rouge Tunisie) */
--primary-600: #dc3626;

/* Secondary (Bleu) */
--secondary-600: #0ea5e9;

/* Status */
--booked: blue-100
--completed: green-100
--cancelled: gray-100
--no-show: red-100
```

### Classes Utilitaires

```css
.btn-primary    /* Bouton principal */
.btn-secondary  /* Bouton secondaire */
.btn-outline    /* Bouton bordure */
.btn-success    /* Bouton vert */
.btn-danger     /* Bouton rouge */
.input          /* Champ de saisie */
.label          /* Label de formulaire */
.card           /* Carte blanche avec ombre */
```

## 📁 Structure des Fichiers

```
src/
├── assets/
│   └── main.css          # TailwindCSS + styles custom
├── components/
│   ├── common/           # Composants réutilisables
│   ├── booking/          # Composants réservation
│   └── dashboard/        # Composants dashboard
├── pages/
│   ├── public/           # Pages publiques
│   │   ├── SalonPage.vue
│   │   ├── BookingPage.vue
│   │   └── ConfirmationPage.vue
│   └── dashboard/        # Pages dashboard
│       ├── LoginPage.vue
│       ├── DashboardPage.vue
│       ├── ServicesPage.vue
│       ├── StaffPage.vue
│       └── StatsPage.vue
├── router/
│   └── index.ts          # Configuration routes
├── stores/
│   └── auth.ts           # Store Pinia auth
├── services/
│   └── api.ts            # Client API Axios
├── App.vue
├── main.ts
└── vite-env.d.ts
```

## 🔮 Évolutions Prévues

- [ ] Authentification client
- [ ] Historique des RDV
- [ ] Salons favoris
- [ ] Notifications push
- [ ] PWA (Progressive Web App)

## 🐛 Dépannage

### CORS Error

Vérifiez que le backend autorise les requêtes depuis `localhost:5173`.

### API non accessible

Vérifiez que :
1. Le backend est lancé sur port 3000
2. L'URL dans `.env` est correcte
3. Le proxy Vite est configuré

### Build échoue

```bash
rm -rf node_modules
npm install
npm run build
```

## 🧪 Test

Pour tester rapidement :

1. Lancez le backend : `cd backend && npm run start:dev`
2. Lancez le frontend : `cd frontend && npm run dev`
3. Ouvrez `http://localhost:5173/salon/beaute-tunis`
4. Testez le flow de réservation
5. Connectez-vous avec `demo@salon.tn` / `password123`

---

**MVP Frontend - Réservation Salons Tunisie 🇹🇳**

