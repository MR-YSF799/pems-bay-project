// server.js — API REST Express pour les capteurs PEMS-BAY
const express = require('express');
const cors    = require('cors');
const { MongoClient } = require('mongodb');

const app       = express();
const PORT      = process.env.PORT || 3000;
const MONGO_URL = process.env.MONGO_URL || 'mongodb://localhost:27017';

app.use(cors());
app.use(express.json());

let db;

async function connectDB() {
  const client = new MongoClient(MONGO_URL);
  await client.connect();
  db = client.db('pems_bay');
  console.log('✅ MongoDB connecté');
}

// GET /sensors — Tous les capteurs en GeoJSON FeatureCollection
app.get('/sensors', async (req, res) => {
  try {
    const sensors = await db.collection('sensors').find({}).toArray();

    const featureCollection = {
      type: 'FeatureCollection',
      features: sensors.map(s => ({
        type: 'Feature',
        geometry: s.location,
        properties: {
  sensor_id: s.sensor_id,
  fwy:       s.fwy,
  dir:       s.dir,
  district:  s.district,
  latitude:  s.latitude,
  longitude: s.longitude
}
      }))
    };

    res.json(featureCollection);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /sensors/:id — Un capteur par son sensor_id
app.get('/sensors/:id', async (req, res) => {
  try {
    const sensor = await db.collection('sensors')
      .findOne({ sensor_id: req.params.id });

    if (!sensor) return res.status(404).json({ error: 'Capteur introuvable' });
    res.json(sensor);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /sensors/search/nearby?lat=37.38&lon=-121.90&maxDistance=5000
// Requête géospatiale : capteurs dans un rayon (en mètres)
app.get('/sensors/search/nearby', async (req, res) => {
  try {
    const { lat, lon, maxDistance = 5000 } = req.query;

    const sensors = await db.collection('sensors').find({
      location: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [parseFloat(lon), parseFloat(lat)]
          },
          $maxDistance: parseInt(maxDistance)
        }
      }
    }).toArray();

    res.json(sensors);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Démarrage du serveur
connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`🚀 Serveur démarré sur http://localhost:${PORT}`);
  });
}).catch(err => {
  console.error('❌ Connexion MongoDB échouée :', err.message);
  process.exit(1);
});
