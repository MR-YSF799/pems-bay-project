# PEMS-BAY — Carte Interactive des Capteurs de Trafic

Projet complet : Node.js + MongoDB + Leaflet + Docker

## Structure du projet

```
pems-bay-project/
├── backend/
│   ├── Dockerfile
│   ├── package.json
│   ├── server.js          ← API Express
│   ├── loadData.js        ← Lecture CSV + insertion MongoDB
│   └── data/
│       └── graph_sensor_locations.csv
├── frontend/
│   └── index.html         ← Carte Leaflet
├── docker-compose.yml
└── README.md
```

## Démarrage rapide

### 1. Lancer les services Docker
```bash
docker-compose up --build -d
```

### 2. Importer les données CSV
```bash
docker exec pems-backend node loadData.js
```

### 3. Ouvrir la carte
Ouvrir `frontend/index.html` dans votre navigateur.

## API Endpoints

| Route | Description |
|-------|-------------|
| `GET /sensors` | Tous les capteurs (GeoJSON FeatureCollection) |
| `GET /sensors/:id` | Un capteur par son ID |
| `GET /sensors/search/nearby?lat=37.38&lon=-121.90&maxDistance=5000` | Capteurs à proximité |

## Tester avec Postman

- `GET http://localhost:3000/sensors`
- `GET http://localhost:3000/sensors/400001`
- `GET http://localhost:3000/sensors/search/nearby?lat=37.38&lon=-121.90&maxDistance=3000`

## Note sur le CSV

Remplacez `backend/data/graph_sensor_locations.csv` par le vrai fichier du dataset PEMS-BAY.
Le fichier doit avoir les colonnes : `sensor_id`, `latitude`, `longitude`
