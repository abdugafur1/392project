import './App.css';
import { useFirebaseQuery } from './utilities/firebase';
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
  const courseResponse = normalizeCourseResponse(data);
  const coursePathPrefix =
    isRecord(data) && isRecord(data.schedules) ? 'schedules' : 'courses';

  if (loading) {
    return <p role="status">Loading courses...</p>;
  }

  if (error) {
    return <p role="alert">Unable to load courses: {error.message}</p>;
  }

  if (!isCourseResponse(courseResponse)) {
    return <p role="alert">Unable to load courses: invalid response data.</p>;
  }

  return (
    <TermPage
      schedules={courseResponse.schedules}
      coursePathPrefix={coursePathPrefix}
    />
  );
};

export default App;