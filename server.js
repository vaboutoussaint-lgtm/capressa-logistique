const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'data.json');

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Initialise le fichier de données s'il n'existe pas
function loadData() {
    if (!fs.existsSync(DATA_FILE)) {
        fs.writeFileSync(DATA_FILE, JSON.stringify({ entrees: [], sorties: [], entretiens: [] }));
    }
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
}

function saveData(data) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

function uid() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

// Ping pour maintenir le serveur éveillé (appelé par le frontend toutes les 4 min)
app.get('/ping', (req, res) => res.json({ ok: true, time: new Date().toISOString() }));

// GET toutes les données
app.get('/api/data', (req, res) => {
    res.json(loadData());
});

// ENTREES
app.post('/api/entrees', (req, res) => {
    const data = loadData();
    const record = { id: uid(), ...req.body };
    data.entrees.push(record);
    saveData(data);
    res.json(record);
});

app.put('/api/entrees/:id', (req, res) => {
    const data = loadData();
    const idx = data.entrees.findIndex(r => r.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Not found' });
    data.entrees[idx] = { ...data.entrees[idx], ...req.body, id: req.params.id };
    saveData(data);
    res.json(data.entrees[idx]);
});

app.delete('/api/entrees/:id', (req, res) => {
    const data = loadData();
    data.entrees = data.entrees.filter(r => r.id !== req.params.id);
    saveData(data);
    res.json({ ok: true });
});

// SORTIES
app.post('/api/sorties', (req, res) => {
    const data = loadData();
    const record = { id: uid(), ...req.body };
    data.sorties.push(record);
    saveData(data);
    res.json(record);
});

app.put('/api/sorties/:id', (req, res) => {
    const data = loadData();
    const idx = data.sorties.findIndex(r => r.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Not found' });
    data.sorties[idx] = { ...data.sorties[idx], ...req.body, id: req.params.id };
    saveData(data);
    res.json(data.sorties[idx]);
});

app.delete('/api/sorties/:id', (req, res) => {
    const data = loadData();
    data.sorties = data.sorties.filter(r => r.id !== req.params.id);
    saveData(data);
    res.json({ ok: true });
});

// ENTRETIENS
app.post('/api/entretiens', (req, res) => {
    const data = loadData();
    const record = { id: uid(), ...req.body };
    data.entretiens.push(record);
    saveData(data);
    res.json(record);
});

app.put('/api/entretiens/:id', (req, res) => {
    const data = loadData();
    const idx = data.entretiens.findIndex(r => r.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Not found' });
    data.entretiens[idx] = { ...data.entretiens[idx], ...req.body, id: req.params.id };
    saveData(data);
    res.json(data.entretiens[idx]);
});

app.delete('/api/entretiens/:id', (req, res) => {
    const data = loadData();
    data.entretiens = data.entretiens.filter(r => r.id !== req.params.id);
    saveData(data);
    res.json({ ok: true });
});

// Import/restauration complète
app.post('/api/import', (req, res) => {
    const { entrees, sorties, entretiens } = req.body;
    saveData({ entrees: entrees || [], sorties: sorties || [], entretiens: entretiens || [] });
    res.json({ ok: true });
});

app.listen(PORT, () => console.log(`CAPRESSA Logistique démarré sur le port ${PORT}`));
