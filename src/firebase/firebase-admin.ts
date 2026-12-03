import { initializeApp, getApps, getApp, cert, type App } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { getAuth } from 'firebase-admin/auth';

const requiredEnvVars = [
  'NEXT_PUBLIC_FIREBASE_PROJECT_ID',
  'FIREBASE_CLIENT_EMAIL',
  'FIREBASE_PRIVATE_KEY'
];

export const isFirebaseAdminConfigured = requiredEnvVars.every(
  (varName) => !!process.env[varName]
);

if (!getApps().length && isFirebaseAdminConfigured) {
  try {
    const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n');

    if (!privateKey) {
      throw new Error('FIREBASE_PRIVATE_KEY is empty or invalid');
    }

    initializeApp({
      credential: cert({
        projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        privateKey,
      }),
      databaseURL: process.env.NEXT_PUBLIC_FIREBASE_DATABASE_URL,
    });
  } catch (error) {
    console.error('Firebase Admin SDK initialization error:', error);
  }
}

export const adminApp: App | null = getApps().length ? getApp() : null;
export const firestore = adminApp ? getFirestore(adminApp) : null;
export const auth = adminApp ? getAuth(adminApp) : null;

export async function testFirestoreConnection(): Promise<boolean> {
  if (!firestore) {
    return false;
  }

  try {
    await firestore.collection('test').limit(1).get();
    return true;
  } catch (error) {
    console.error('Firestore connection test failed:', error);
    return false;
  }
}

export default adminApp;

