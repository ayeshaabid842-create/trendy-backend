const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

// Custom files
const config = require('./config/config');
const errorHandler = require('./middleware/error');

// Routes
const authRoutes = require('./routes/auth');
const productRoutes = require('./routes/product');
const cartRoutes = require('./routes/cart');
const orderRoutes = require('./routes/order');
const reviewRoutes = require('./routes/review');
const categoryRoutes = require('./routes/category');
const paymentRoutes = require('./routes/payment');
const uploadRoutes = require('./routes/upload');

// Initialize app
const app = express();

/* ======================
   Middleware
====================== */
app.use(express.json());

app.use(cors({
  origin: config.CORS_ORIGIN || '*',
  credentials: true
}));

if (config.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

/* ======================
   Uploads Folder Setup
====================== */
const publicDir = path.join(__dirname, 'public');
const uploadsDir = path.join(publicDir, 'uploads');

if (!fs.existsSync(publicDir)) {
  fs.mkdirSync(publicDir, { recursive: true });
}
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

app.use(express.static(publicDir));

/* ======================
   Test Route
====================== */
app.get('/', (req, res) => {
  res.send('Backend Running Successfully 🚀');
});

/* ======================
   API Routes
====================== */
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/upload', uploadRoutes);

/* ======================
   Error Handler
====================== */
app.use(errorHandler);

/* ======================
   MongoDB Connection
====================== */
mongoose.connect(process.env.MONGO_URI || config.MONGODB_URI)
  .then(() => {
    console.log('MongoDB Connected ✅');

    const PORT = process.env.PORT || config.PORT || 5000;
    const server = app.listen(PORT, () => {
      console.log(`Server running in ${config.NODE_ENV} mode on port ${PORT}`);
    });

    process.on('unhandledRejection', (err) => {
      console.log(`Error: ${err.message}`);
      server.close(() => process.exit(1));
    });
  })
  .catch(err => {
    console.error('MongoDB connection error:', err);
    process.exit(1);
  });
