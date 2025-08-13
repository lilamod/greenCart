const Route = require('../models/Route')

const multer = require('multer');
const csv = require('csv-parser');
const fs = require('fs');

const upload = multer({ dest: 'uploads/' });

exports.uploadMiddleware = upload.single('file');

function parseCSV(filePath) {
  return new Promise((resolve, reject) => {
    const results = [];
    fs.createReadStream(filePath)
      .pipe(csv())
      .on('data', (data) => results.push(data))
      .on('end', () => resolve(results))
      .on('error', (err) => reject(err));
  });
}

exports.uploadCSV = async (req, res, next) => {
  const filePath = req.file?.path;
  if (!filePath) return res.status(400).json({ error: 'No file uploaded' });

  try {
    const data = await parseCSV(filePath);

    const formatted = data.map(r => ({
      routeId: Number(r.routeId),
      distanceKm: Number(r.distanceKm),
      trafficLevel: r.trafficLevel,
      baseTimeMinutes: Number(r.baseTimeMinutes),
    }));

    await Route.insertMany(formatted);
    fs.unlinkSync(filePath); // Cleanup uploaded file

    res.json({ message: 'Routes uploaded successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to upload routes CSV', details: err.message });
  }
};

exports.listRoutes = async (_req, res) => {
  const data = await Route.find().sort({ routeId: 1 });
  res.json(data);
};

exports.createRoute = async (req, res) => {
  const { routeId, distanceKm, trafficLevel, baseTimeMinutes } = req.body;
  if ([routeId, distanceKm, trafficLevel, baseTimeMinutes].some(v => v === undefined))
    return res.status(400).json({ message: "Missing fields" });
  const doc = await Route.create({ routeId, distanceKm, trafficLevel, baseTimeMinutes });
  res.status(201).json(doc);
};

exports.updateRoute = async (req, res) => {
  const doc = await Route.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!doc) return res.status(404).json({ message: "Not found" });
  res.json(doc);
};

exports.deleteRoute = async (req, res) => {
  const doc = await Route.findByIdAndDelete(req.params.id);
  if (!doc) return res.status(404).json({ message: "Not found" });
  res.json({ message: "Deleted" });
};