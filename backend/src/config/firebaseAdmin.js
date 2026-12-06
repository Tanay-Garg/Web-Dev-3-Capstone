const admin = require('firebase-admin');

function hasFirebaseCredentials() {
  return Boolean(process.env.FIREBASE_PROJECT_ID && process.env.FIREBASE_CLIENT_EMAIL && process.env.FIREBASE_PRIVATE_KEY);
}

function getFirebaseAdmin() {
  if (!hasFirebaseCredentials()) return null;
  if (!admin.apps.length) {
    admin.initializeApp({
      credential: admin.credential.cert({
        projectId: process.env.FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n')
      })
    });
  }
  return admin;
}

async function bootstrapAdmin() {
  const firebase = getFirebaseAdmin();
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!firebase || !email || !password) return null;

  let record;
  try {
    record = await firebase.auth().getUserByEmail(email);
  } catch (error) {
    if (error.code !== 'auth/user-not-found') throw error;
    record = await firebase.auth().createUser({
      email,
      password,
      displayName: process.env.ADMIN_NAME || 'OneStop Mart Admin',
      emailVerified: true
    });
    console.log(`Firebase admin created: ${email}`);
  }

  await firebase.auth().setCustomUserClaims(record.uid, { admin: true });
  return record;
}

module.exports = { getFirebaseAdmin, hasFirebaseCredentials, bootstrapAdmin };
