// loadData.js — Script d'import : CSV → GeoJSON → MongoDB
const fs = require('fs');
const csv = require('csv-parser');
const { MongoClient } = require('mongodb');

const MONGO_URL  = process.env.MONGO_URL || 'mongodb://localhost:27017';
const DB_NAME    = 'pems_bay';
const COLLECTION = 'sensors';
const CSV_PATH   = './data/graph_sensor_locations.csv';

// Transformation : ligne CSV → document MongoDB avec GeoJSON
// APRÈS
function csvRowToGeoJSON(row) {
  return {
    sensor_id: row['ID'].trim(),
    fwy:       row['Fwy'].trim(),
    dir:       row['Dir'].trim(),
    district:  row['District'].trim(),
    location: {
      type: 'Point',
      coordinates: [parseFloat(row['Longitude']), parseFloat(row['Latitude'])]
    },
    latitude:  parseFloat(row['Latitude']),
    longitude: parseFloat(row['Longitude'])
  };
}

// Lecture du CSV ligne par ligne
function readCSV(filePath) {
  return new Promise((resolve, reject) => {
    const sensors = [];
    fs.createReadStream(filePath)
      .pipe(csv())
      .on('data', (row) => {
  if (row['ID'] && row['Latitude'] && row['Longitude']) {
    sensors.push(csvRowToGeoJSON(row));
  }
})
      .on('end', () => {
        console.log(`✅ ${sensors.length} capteurs lus depuis le CSV`);
        resolve(sensors);
      })
      .on('error', reject);
  });
}

// Insertion dans MongoDB + création index géospatial
async function insertSensors(sensors) {
  const client = new MongoClient(MONGO_URL);
  try {
    await client.connect();
    console.log('✅ Connecté à MongoDB');

    const db         = client.db(DB_NAME);
    const collection = db.collection(COLLECTION);

    await collection.deleteMany({});
    console.log('🗑️  Collection vidée');

    const result = await collection.insertMany(sensors);
    console.log(`✅ ${result.insertedCount} capteurs insérés`);

    // Index 2dsphere : active les requêtes géospatiales ($near, $geoWithin)
    await collection.createIndex({ location: '2dsphere' });
    console.log('✅ Index 2dsphere créé sur le champ "location"');
  } finally {
    await client.close();
  }
}

async function main() {
  try {
    const sensors = await readCSV(CSV_PATH);
    await insertSensors(sensors);
    console.log('🎉 Import terminé avec succès !');
  } catch (err) {
    console.error('❌ Erreur :', err.message);
    process.exit(1);
  }
}

main();
