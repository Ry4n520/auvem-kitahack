const admin = require('firebase-admin');

// Initialize Firebase Admin SDK
// In production, use GOOGLE_APPLICATION_CREDENTIALS env var pointing to service account JSON
// In development, you can set the env var or use applicationDefault()
if (!admin.apps.length) {
    if (process.env.FIREBASE_SERVICE_ACCOUNT) {
        // Parse inline service account JSON from env var
        const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
        admin.initializeApp({
            credential: admin.credential.cert(serviceAccount),
        });
    } else {
        // Falls back to GOOGLE_APPLICATION_CREDENTIALS env var or default credentials
        admin.initializeApp({
            credential: admin.credential.applicationDefault(),
        });
    }
}

module.exports = admin;
