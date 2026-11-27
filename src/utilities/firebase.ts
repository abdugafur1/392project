import { initializeApp } from 'firebase/app';
import { getDatabase, onValue, ref, update } from 'firebase/database';
import { useEffect, useState } from 'react';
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

type FirebaseQueryResult = [unknown, boolean, Error | null];

export const saveCourse = (path: string, course: Course): Promise<void> =>
  update(ref(database, path), course);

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
