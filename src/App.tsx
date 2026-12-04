import { useState } from 'react';
import './App.css';
import {
  signInWithGoogle,
  signOutUser,
  useCurrentUser,
  useFirebaseQuery,
} from './utilities/firebase';
import { TermPage } from './components/TermPage';
import type { Course, Schedule } from './types/Course';

interface CourseResponse {
  schedules: Record<string, Schedule>;
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

const isCourse = (value: unknown): value is Course =>
  isRecord(value) &&
  typeof value.term === 'string' &&
  typeof value.number === 'string' &&
  typeof value.meets === 'string' &&
  typeof value.title === 'string';

const isCourseResponse = (value: unknown): value is CourseResponse =>
  isRecord(value) &&
  isRecord(value.schedules) &&
  Object.values(value.schedules).every(
    (schedule) =>
      isRecord(schedule) &&
      typeof schedule.title === 'string' &&
      isRecord(schedule.courses) &&
      Object.values(schedule.courses).every(isCourse),
  );

const normalizeCourseResponse = (value: unknown): unknown => {
  if (isRecord(value) && isRecord(value.schedules)) {
    return value;
  }

  if (isRecord(value) && isRecord(value.courses)) {
    return {
      schedules: {
        'CS-2018-2019': {
          title:
            typeof value.title === 'string'
              ? value.title
              : 'CS Courses',
          courses: value.courses,
        },
      },
    };
  }

  return value;
};

const App = () => {
  const [data, loading, error] = useFirebaseQuery('/');
  const {
    user,
    isAdmin,
    isLoading: isAuthLoading,
    error: authStateError,
    isAdminError,
  } = useCurrentUser();
  const [authError, setAuthError] = useState<string | null>(null);
  const [isAuthActionPending, setIsAuthActionPending] = useState(false);
  const courseResponse = normalizeCourseResponse(data);
  const coursePathPrefix =
    isRecord(data) && isRecord(data.schedules) ? 'schedules' : 'courses';
  const authStatusLabel = isAuthLoading
    ? 'Checking sign-in status...'
    : user
      ? `Signed in${user.email ? ` as ${user.email}` : ''}`
      : 'Not signed in';
  const authButtonLabel = isAuthLoading
    ? 'Checking...'
    : isAuthActionPending
      ? 'Please wait...'
      : user
        ? 'Sign Out'
        : 'Sign In';

  const handleAuthAction = async () => {
    setAuthError(null);
    setIsAuthActionPending(true);

    try {
      if (user) {
        await signOutUser();
      } else {
        await signInWithGoogle();
      }
    } catch (actionError) {
      setAuthError(
        actionError instanceof Error
          ? actionError.message
          : 'Unable to update your sign-in status.',
      );
    } finally {
      setIsAuthActionPending(false);
    }
  };

  return (
    <div className="min-h-screen">
      <header className="flex items-center justify-between gap-4 border-b border-gray-300 bg-gray-100 px-4 py-3">
        <p aria-live="polite" className="font-medium">{authStatusLabel}</p>
        <button
          className="rounded border border-gray-500 bg-white px-4 py-2 font-medium hover:bg-gray-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:opacity-50"
          disabled={isAuthLoading || authStateError !== null || isAuthActionPending}
          onClick={handleAuthAction}
          type="button"
        >
          {authButtonLabel}
        </button>
      </header>
      {authStateError && (
        <p role="alert">
          Unable to check sign-in status: {authStateError.message}
        </p>
      )}
      {isAdminError && (
        <p role="alert">
          Unable to check administrator access: {isAdminError.message}
        </p>
      )}
      {authError && <p role="alert">Unable to sign in or out: {authError}</p>}
      {loading ? (
        <p role="status">Loading courses...</p>
      ) : error ? (
        <p role="alert">Unable to load courses: {error.message}</p>
      ) : !isCourseResponse(courseResponse) ? (
        <p role="alert">Unable to load courses: invalid response data.</p>
      ) : (
        <TermPage
          schedules={courseResponse.schedules}
          coursePathPrefix={coursePathPrefix}
          isAdmin={isAdmin}
        />
      )}
    </div>
  );
};

export default App;