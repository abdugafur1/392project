import { initializeApp } from 'firebase/app';
import {
  GoogleAuthProvider,
  getAuth,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import { getDatabase, onValue, ref, update } from 'firebase/database';
import { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import type { Course } from '../types/Course';

const firebaseConfig = {
  apiKey: 'AIzaSyCw2a1xf8cKuPKXCdpBHncOiS7oUi2KIDI',
  authDomain: 'cs392-project-c9ee4.firebaseapp.com',
  databaseURL:
    'https://cs392-project-c9ee4-default-rtdb.firebaseio.com',
  projectId: 'cs392-project-c9ee4',
  storageBucket: 'cs392-project-c9ee4.firebasestorage.app',
  messagingSenderId: '1016714190767',
  appId: '1:1016714190767:web:9534ef356edb5b5c6d995a',
  measurementId: 'G-3Y52EKQFHG',
};

const app = initializeApp(firebaseConfig);
const database = getDatabase(app);
const auth = getAuth(app);

type FirebaseQueryResult = [unknown, boolean, Error | null];

export const saveCourse = (path: string, course: Course): Promise<void> =>
  update(ref(database, path), course);

export const signInWithGoogle = async (): Promise<void> => {
  await signInWithPopup(auth, new GoogleAuthProvider());
};

export const signOutUser = async (): Promise<void> => {
  await signOut(auth);
};

export const useCurrentUser = (): {
  user: User | null;
  isAdmin: boolean;
  isLoading: boolean;
  error: Error | null;
  isAdminError: Error | null;
} => {
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [isAdminError, setIsAdminError] = useState<Error | null>(null);

  useEffect(() => {
    let authStateVersion = 0;
    let unsubscribeAdmin: (() => void) | undefined;

    const unsubscribeAuth = onAuthStateChanged(
      auth,
      (currentUser) => {
        const currentVersion = ++authStateVersion;
        unsubscribeAdmin?.();
        unsubscribeAdmin = undefined;

        setUser(currentUser);
        setIsAdmin(false);
        setIsLoading(false);
        setError(null);
        setIsAdminError(null);

        if (currentUser) {
          unsubscribeAdmin = onValue(
            ref(database, `/users/${currentUser.uid}/isAdmin`),
            (snapshot) => {
              if (authStateVersion === currentVersion) {
                setIsAdmin(snapshot.val() === true);
                setIsAdminError(null);
              }
            },
            (queryError) => {
              if (authStateVersion === currentVersion) {
                setIsAdmin(false);
                setIsAdminError(queryError);
              }
            },
          );
        }
      },
      (authError) => {
        authStateVersion += 1;
        unsubscribeAdmin?.();
        unsubscribeAdmin = undefined;
        setUser(null);
        setIsAdmin(false);
        setIsLoading(false);
        setError(authError);
        setIsAdminError(null);
      },
    );

    return () => {
      authStateVersion += 1;
      unsubscribeAdmin?.();
      unsubscribeAuth();
    };
  }, []);

  return { user, isAdmin, isLoading, error, isAdminError };
};

export const useFirebaseQuery = (path = '/'): FirebaseQueryResult => {
  const [data, setData] = useState<unknown>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    setLoading(true);
    setData(undefined);
    setError(null);

    const unsubscribe = onValue(
      ref(database, path),
      (snapshot) => {
        setData(snapshot.val());
        setLoading(false);
      },
      (queryError) => {
        setError(queryError);
        setLoading(false);
      },
    );

    return unsubscribe;
  }, [path]);

  return [data, loading, error];
};
