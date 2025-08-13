const Driver = require('../models/Driver')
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
  
      const formatted = data.map(d => ({
        name: d.name,
        currentShiftHours: Number(d.currentShiftHours),
        past7DaysHours: d.past7DaysHours
          ? d.past7DaysHours.split('|').map(h => Number(h))
          : [],
      }));
  
      await Driver.insertMany(formatted);
      fs.unlinkSync(filePath); // Clean up temp file
  
      res.json({ message: 'Drivers uploaded successfully' });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Failed to upload drivers CSV', details: err.message });
    }
  };
  
  exports.listDrivers = async (_req, res) => {
    const data = await Driver.find().sort({ createdAt: -1 });
    res.json(data);
  };
  
  exports.createDriver = async (req, res) => {
    const { name, currentShiftHours, past7DaysHours } = req.body;
    if (!name || !currentShiftHours || !past7DaysHours)
      return res.status(400).json({ message: "Missing fields" });
    const doc = await Driver.create({ name, currentShiftHours, past7DaysHours });
    res.status(201).json(doc);
  };
  
   exports.updateDriver = async (req, res) => {
    const { id } = req.params;
    const doc = await Driver.findByIdAndUpdate(id, req.body, { new: true });
    if (!doc) return res.status(404).json({ message: "Not found" });
    res.json(doc);
  };
  
   exports.deleteDriver = async (req, res) => {
    const { id } = req.params;
    const doc = await Driver.findByIdAndDelete(id);
    if (!doc) return res.status(404).json({ message: "Not found" });
    res.json({ message: "Deleted" });
  };
  