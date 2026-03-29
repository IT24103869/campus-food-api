// 1️⃣ Load environment variables
require('dotenv').config();
console.log('dotenv loaded ✅');

// 2️⃣ TEMP: check if MONGO_URI is loaded
const MONGO_URI = process.env.MONGO_URI;
if (!MONGO_URI) {
  console.error('❌ MONGO_URI not found in .env');
  process.exit(1);
}
console.log('MONGO_URI:', MONGO_URI);

// 3️⃣ Import dependencies
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

// 4️⃣ Import routes
const studentRoutes = require('./routes/students');
const menuRoutes = require('./routes/menuItems');
const orderRoutes = require('./routes/orders');
const analyticsRoutes = require('./routes/analytics');

// 5️⃣ Initialize app
const app = express();

// 6️⃣ Middleware
app.use(cors());
app.use(express.json());

// 7️⃣ Root route
app.get('/', (req, res) => {
  res.json({ message: 'Campus Food API is running 🚀' });
});

// 8️⃣ Routes
app.use('/students', studentRoutes);
app.use('/menu-items', menuRoutes);
app.use('/orders', orderRoutes);
app.use('/analytics', analyticsRoutes);

// 9️⃣ MongoDB connection
const PORT = process.env.PORT || 3000;

mongoose.connect(MONGO_URI, {
  ssl: true // keep SSL for Atlas
})
  .then(() => {
    console.log('✅ MongoDB Connected');
    app.listen(PORT, () => {
      console.log(`✅ Server running on http://localhost:${PORT}`);
    });
  })
  .catch(err => {
    console.error('❌ MongoDB connection error:', err.message);
    process.exit(1); // stop the server if DB connection fails
  });
