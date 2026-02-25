declare module 'firebase/auth/react-native' {
  export * from 'firebase/auth';
  // getReactNativePersistence is provided by the React Native build of Firebase Auth
  export function getReactNativePersistence(storage: unknown): unknown;
}

