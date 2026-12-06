require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });

const http = require('http');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const mongoose = require('mongoose');
const { connectDatabase } = require('./config/database');
const { hasFirebaseCredentials, bootstrapAdmin } = require('./config/firebaseAdmin');
const { createSocketServer } = require('./services/socketServer');
const { notFound, errorHandler } = require('./middlewares/errors');
const authRoutes = require('./routes/authRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const productRoutes = require('./routes/productRoutes');
const orderRoutes = require('./routes/orderRoutes');
const wishlistRoutes = require('./routes/wishlistRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();
const server = http.createServer(app);
const io = createSocketServer(server);
app.set('io', io);
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173', credentials: true }));
app.use(express.json({ limit: '150kb' }));
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
app.use('/api', rateLimit({ windowMs: 15 * 60 * 1000, limit: process.env.NODE_ENV === 'production' ? 300 : 2000, standardHeaders: 'draft-7', legacyHeaders: false }));

app.get('/api/health', (_req, res) => res.json({
  status: 'ok',
  app: 'OneStop Mart API',
  database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
  firebase: hasFirebaseCredentials() ? 'configured' : 'missing configuration'
}));
app.use('/api/auth', authRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/wishlist', wishlistRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/admin', adminRoutes);
app.use(notFound);
app.use(errorHandler);

const port = Number(process.env.PORT) || 5000;
connectDatabase()
  .then(async () => {
    if (hasFirebaseCredentials()) await bootstrapAdmin();
    else console.warn('Firebase Admin is not configured yet. Add Firebase service-account values to backend/.env.');
    server.listen(port, () => console.log(`OneStop Mart API is listening on port ${port}`));
  })
  .catch((error) => { console.error('OneStop Mart API could not start:', error.message); process.exit(1); });
