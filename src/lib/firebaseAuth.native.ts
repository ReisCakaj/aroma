import { FirebaseApp } from 'firebase/app';
import * as firebaseAuth from 'firebase/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface ReactNativeAuthModule {
  getReactNativePersistence?: (
    storage: typeof AsyncStorage
  ) => firebaseAuth.Persistence;
}

export function createFirebaseAuth(app: FirebaseApp): firebaseAuth.Auth {
  try {
    const rnAuth = firebaseAuth as unknown as ReactNativeAuthModule;
    if (typeof rnAuth.getReactNativePersistence === 'function') {
      return firebaseAuth.initializeAuth(app, {
        persistence: rnAuth.getReactNativePersistence(AsyncStorage),
      });
    }
    return firebaseAuth.getAuth(app);
  } catch {
    return firebaseAuth.getAuth(app);
  }
}
