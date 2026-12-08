const express = require('express');
const multer = require('multer');
const axios = require('axios');
const FormData = require('form-data');
const path = require('path');
const fs = require('fs');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Ensure upload directory exist
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir);
}

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(uploadDir));

// Multer Storage Configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`)
});
const upload = multer({ storage });

// Memory Storage Array
let plantsDB = [];

// --- API ROUTES ---

// 1. POST /api/identify
app.post('/api/identify', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Please upload an image file.' });
    }

    const imagePath = req.file.path;

    const formData = new FormData();
    formData.append('images', fs.createReadStream(imagePath));
    formData.append('organs', 'auto');

    const apiKey = process.env.PLANTNET_API_KEY;
    const plantnetUrl = `https://my-api.plantnet.org/v2/identify/all?api-key=${apiKey}`;

    const apiResponse = await axios.post(plantnetUrl, formData, {
      headers: formData.getHeaders()
    });

    const results = apiResponse.data.results;
    if (!results || results.length === 0) {
      return res.status(404).json({ error: 'No matching plant species found.' });
    }

    const bestMatch = results[0];
    const species = bestMatch.species;

    const newPlant = {
      id: Date.now().toString(),
      commonName: species.commonNames[0] || 'Unknown Common Name',
      scientificName: species.scientificNameWithoutAuthor || species.scientificName,
      confidence: (bestMatch.score * 100).toFixed(1),
      imageUrl: `/uploads/${req.file.filename}`,
      notes: req.body.notes || '',
      createdAt: new Date().toISOString()
    };

    plantsDB.unshift(newPlant);

    res.status(201).json({ message: 'Plant identified and saved!', plant: newPlant });

  } catch (error) {
    console.error('Identification Error:', error.response ? error.response.data : error.message);
    res.status(500).json({ error: 'Plant identification failed. Check API key or image format.' });
  }
});

// 2. GET /api/plants
app.get('/api/plants', (req, res) => {
  res.json(plantsDB);
});

// 3. DELETE /api/plants/:id
app.delete('/api/plants/:id', (req, res) => {
  const { id } = req.params;
  const plantIndex = plantsDB.findIndex(p => p.id === id);

  if (plantIndex !== -1) {
    const plant = plantsDB[plantIndex];
    const filePath = path.join(__dirname, plant.imageUrl);
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);

    plantsDB.splice(plantIndex, 1);
    return res.json({ message: 'Plant record deleted successfully.' });
  }

  res.status(404).json({ error: 'Plant record not found.' });
});

// Start Server
app.listen(PORT, () => console.log(` Server running on http://localhost:${PORT}`));
