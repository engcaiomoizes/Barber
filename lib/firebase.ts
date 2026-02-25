import { getApp, getApps, initializeApp } from 'firebase/app';
// @ts-expect-error getReactNativePersistence está disponível no build React Native do Firebase
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getReactNativePersistence, initializeAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyBcyyJlquHn5dj1Xzp_oJ63RLZ0Nylw93U',
  authDomain: 'barber-53c6b.firebaseapp.com',
  projectId: 'barber-53c6b',
  storageBucket: 'barber-53c6b.firebasestorage.app',
  messagingSenderId: '22503615711',
  appId: '1:22503615711:web:1446f6436857fa24f0cd6a',
};

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage),
});

export const db = getFirestore(app);

export default app;