const User = require('../models/User');
const { getFirebaseAdmin } = require('../config/firebaseAdmin');
const { AppError } = require('../utils/appError');

async function authenticate(req, _res, next) {
  try {
    const authorization = req.headers.authorization || '';
    const token = authorization.startsWith('Bearer ') ? authorization.slice(7) : null;
    if (!token) throw new AppError('Please sign in to continue.', 401);

    const firebase = getFirebaseAdmin();
    if (!firebase) throw new AppError('Firebase Admin is not configured on the API yet.', 503);
    const decoded = await firebase.auth().verifyIdToken(token);
    const email = decoded.email?.toLowerCase();
    if (!email) throw new AppError('Your Firebase account does not have an email address.', 401);

    const isAdmin = Boolean(decoded.admin || email === process.env.ADMIN_EMAIL?.toLowerCase());
    const user = await User.findOneAndUpdate(
      { firebaseUid: decoded.uid },
      { $set: { email, name: decoded.name || email.split('@')[0], role: isAdmin ? 'admin' : 'customer' } },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
    req.user = user;
    req.firebase = decoded;
    next();
  } catch (error) {
    if (error instanceof AppError) return next(error);
    return next(new AppError('Your session could not be verified. Please sign in again.', 401));
  }
}

function requireAdmin(req, _res, next) {
  if (req.user?.role !== 'admin') return next(new AppError('This workspace is only available to OneStop Mart administrators.', 403));
  return next();
}

module.exports = { authenticate, requireAdmin };
