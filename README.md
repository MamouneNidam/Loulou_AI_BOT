# OOTD - Outfit Of The Day

Assistant mode personnel propulsé par IA. Loulou, ton pote stylé, te propose des tenues adaptées à la météo et à l'occasion.

## Fonctionnalités

- Chat en temps réel avec Loulou (LLM local via Ollama)
- Suggestions de tenues basées sur la météo
- Garde-robe personnalisable
- Recherche de vêtements sur Zalando si article manquant
- Historique des looks proposés

## Prérequis

- Python 3.11+
- Node.js 18+
- [Ollama](https://ollama.ai/) avec le modèle `llama3.1:8b`

## Installation

### 1. Cloner le projet

```bash
git clone <url-du-repo>
cd EpitechBot
```

### 2. Backend

```bash
cd backend

# Créer l'environnement virtuel
python -m venv venv

# Activer l'environnement
source venv/bin/activate  # Mac/Linux
# ou
venv\Scripts\activate     # Windows

# Installer les dépendances
pip install -r requirements.txt

# Installer Playwright (navigateur pour le scraping)
playwright install chromium
```

### 3. Frontend

```bash
cd frontend

# Installer les dépendances
npm install
```

### 4. Ollama

```bash
# Installer Ollama depuis https://ollama.ai/

# Télécharger le modèle
ollama pull llama3.1:8b
```

## Lancement

### 1. Démarrer Ollama

```bash
ollama serve
```

### 2. Démarrer le backend

```bash
cd backend
source venv/bin/activate
python main.py
```

Le serveur démarre sur `http://localhost:8000`

### 3. Démarrer le frontend

```bash
cd frontend
npm run dev
```

L'application est accessible sur `http://localhost:5173`

## Structure du projet

```
EpitechBot/
├── backend/
│   ├── main.py              # Serveur FastAPI + WebSocket
│   ├── ollama_client.py     # Communication avec Ollama
│   ├── session.py           # Gestion des sessions utilisateur
│   ├── wardrobe.py          # Gestion de la garde-robe
│   ├── weather_scraper.py   # Récupération météo
│   ├── zalando_scraper.py   # Recherche produits Zalando
│   ├── spritesheet.py       # Génération des spritesheets
│   └── requirements.txt
│
├── frontend/
│   ├── src/
│   │   ├── components/      # Composants React
│   │   ├── hooks/           # Hooks personnalisés (WebSocket)
│   │   ├── pages/           # Pages de l'app
│   │   └── assets/          # Images et ressources
│   ├── package.json
│   └── vite.config.ts
│
└── README.md
```

## Configuration

### Variables d'environnement (optionnel)

Frontend (`frontend/.env`) :
```
VITE_WS_URL=ws://localhost:8000/ws
```

## API Endpoints

| Endpoint | Méthode | Description |
|----------|---------|-------------|
| `/ws` | WebSocket | Chat temps réel avec Loulou |
| `/weather?city=lyon` | GET | Météo d'une ville |
| `/wardrobe` | GET | Liste des vêtements |

## Technologies

**Backend**
- FastAPI
- WebSockets
- Ollama (LLM local)
- Playwright (scraping)
- Pillow (images)

**Frontend**
- React 18
- TypeScript
- Vite
- CSS Modules
