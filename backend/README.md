# SmartEdu Backend API

API FastAPI pour la plateforme éducative SmartEdu.

## Installation

### Avec Docker (Recommandé)

1. Copier le fichier d'environnement:
```bash
cp .env.example .env
```

2. Configurer les variables dans `.env`

3. Lancer avec Docker Compose:
```bash
docker-compose up -d
```

L'API sera disponible sur `http://localhost:8000`

### Installation locale

1. Créer un environnement virtuel:
```bash
python -m venv venv
source venv/bin/activate  # Linux/Mac
venv\Scripts\activate     # Windows
```

2. Installer les dépendances:
```bash
pip install -r requirements.txt
```

3. Configurer `.env`

4. Lancer l'API:
```bash
uvicorn app.main:app --reload
```

## Documentation

- API Docs: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc
- Health Check: http://localhost:8000/health

## Endpoints

### Authentication
- POST `/api/v1/auth/register` - Créer un compte
- POST `/api/v1/auth/login` - Se connecter
- POST `/api/v1/auth/logout` - Se déconnecter

### Documents
- POST `/api/v1/documents/upload` - Uploader un document
- GET `/api/v1/documents/` - Liste des documents
- GET `/api/v1/documents/{id}` - Détails d'un document
- DELETE `/api/v1/documents/{id}` - Supprimer un document

### Exams
- POST `/api/v1/exams/generate` - Générer un examen
- GET `/api/v1/exams/` - Liste des examens
- GET `/api/v1/exams/{id}` - Détails d'un examen
- POST `/api/v1/exams/submit` - Soumettre un examen

### Akinator
- POST `/api/v1/akinator/start` - Démarrer une partie
- POST `/api/v1/akinator/answer` - Répondre à une question
- POST `/api/v1/akinator/restart/{id}` - Recommencer

### Statistics
- GET `/api/v1/stats/` - Statistiques utilisateur

## Configuration Supabase

Exécutez le script SQL dans `scripts/create_tables.sql` dans votre projet Supabase pour créer les tables nécessaires.

## Structure du projet

```
backend/
├── app/
│   ├── api/
│   │   └── v1/
│   │       ├── auth.py
│   │       ├── documents.py
│   │       ├── exams.py
│   │       ├── akinator.py
│   │       └── stats.py
│   ├── core/
│   │   ├── config.py
│   │   ├── security.py
│   │   └── supabase.py
│   ├── models/
│   │   └── schemas.py
│   ├── services/
│   │   ├── document_processor.py
│   │   ├── exam_generator.py
│   │   └── akinator_engine.py
│   └── main.py
├── scripts/
│   └── create_tables.sql
├── Dockerfile
├── docker-compose.yml
├── requirements.txt
└── README.md
