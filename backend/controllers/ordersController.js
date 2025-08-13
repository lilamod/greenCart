const Order = require('../models/Order')
const multer = require('multer');
const csv = require('csv-parser');
const fs = require('fs');

exports.list = (req,res,next)=>Order.find().populate('assignedRoute').then(r=>res.json(r)).catch(next)
exports.listOrders = async (_req, res) => {
  try {
    const data = await Order.find();

    const formattedData = data.map(order => {
      const deliveryTime = new Date(order.deliveryTimestamp);
      const hours = deliveryTime.getHours().toString().padStart(2, "0");
      const minutes = deliveryTime.getMinutes().toString().padStart(2, "0");
      return {
        ...order.toObject(),
        deliveryTimestamp: `${hours}:${minutes}`,
      };
    });

    res.json(formattedData);
  } catch (error) {
    console.error("Error fetching orders:", error);
    res.status(500).json({ error: "Failed to fetch orders" });
  }
};

exports.createOrder = async (req, res) => {
  if (req.body.deliveryTimestamp) {
    const [hours, minutes] = req.body.deliveryTimestamp.split(":");

    // Get today's date
    const currentDate = new Date();

    // Set the time based on the HH:MM from the request
    currentDate.setHours(hours);
    currentDate.setMinutes(minutes);
    currentDate.setSeconds(0);
    currentDate.setMilliseconds(0);

    // Replace deliveryTimestamp in the payload with the new Date object
    req.body.deliveryTimestamp = currentDate;
  }
  const { orderId, valueRs, assignedRoute, deliveryTimestamp } = req.body;
  if ([orderId, valueRs, assignedRoute, deliveryTimestamp].some(v => v === undefined))
    return res.status(400).json({ message: "Missing fields" });
  const doc = await Order.create({ orderId, valueRs, assignedRoute, deliveryTimestamp });
  res.status(201).json(doc);
};


exports.updateOrder = async (req, res) => {
  try {
    // Check if the deliveryTimestamp is in the payload and convert it
    if (req.body.deliveryTimestamp) {
      const [hours, minutes] = req.body.deliveryTimestamp.split(":");

      // Get today's date
      const currentDate = new Date();

      // Set the time based on the HH:MM from the request
      currentDate.setHours(hours);
      currentDate.setMinutes(minutes);
      currentDate.setSeconds(0);
      currentDate.setMilliseconds(0);

      // Replace deliveryTimestamp in the payload with the new Date object
      req.body.deliveryTimestamp = currentDate;
    }

    // Update the order by ID with the modified payload
    const doc = await Order.findByIdAndUpdate(req.params.id, req.body, { new: true });

    if (!doc) return res.status(404).json({ message: "Not found" });

    res.json(doc);
  } catch (error) {
    console.error("Error updating order:", error);
    res.status(500).json({ error: "Failed to update order" });
  }
};


exports.deleteOrder = async (req, res) => {
  const doc = await Order.findByIdAndDelete(req.params.id);
  if (!doc) return res.status(404).json({ message: "Not found" });
  res.json({ message: "Deleted" });
};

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

    const formatted = data.map(o => {
      // Ensure deliveryTimestamp exists and is valid
      let deliveryTimestamp = null;
      if (o.deliveryTimestamp) {
        const today = new Date().toISOString().split('T')[0]; // e.g., "2025-08-13"
        // Expecting o.deliveryTimestamp like "14:30"
        deliveryTimestamp = new Date(`${today}T${o.deliveryTimestamp}:00Z`);
      }

      return {
        orderId: Number(o.orderId),
        valueRs: Number(o.valueRs),
        assignedRoute: o.assignedRoute,
        deliveryTimestamp, // Proper Date object or null
      };
    });

    await Order.insertMany(formatted);
    fs.unlinkSync(filePath); // Clean up uploaded file

    res.json({ message: 'Orders uploaded successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to upload orders CSV', details: err.message });
  }
};
