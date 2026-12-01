import type { Course, Schedule } from '../types/Course';
import type { Term } from './TermSelector';

interface CourseListProps {
  schedule: Schedule;
  scheduleId: string;
  coursePathPrefix: 'schedules' | 'courses';
  selectedTerm: Term;
  selectedCourseIds: ReadonlySet<string>;
  disabledCourseIds: ReadonlySet<string>;
  isAuthenticated: boolean;
  onCourseToggle: (courseId: string) => void;
  onCourseEdit: (course: Course, databasePath: string) => void;
}

const isInSelectedTerm = (course: Course, selectedTerm: Term) => {
  const courseTerm = course.term.trim().toLowerCase();
  const term = selectedTerm.toLowerCase();

  return courseTerm === term || courseTerm.startsWith(`${term} `);
};

const getCourseId = (course: Course) =>
  JSON.stringify([course.term, course.number]);

export const CourseList = ({
  schedule,
  scheduleId,
  coursePathPrefix,
  selectedTerm,
  selectedCourseIds,
  disabledCourseIds,
  isAuthenticated,
  onCourseToggle,
  onCourseEdit,
}: CourseListProps) => (
  <section>
    <h1>{schedule.title}</h1>
    <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,16rem),1fr))] gap-4">
      {Object.entries(schedule.courses)
        .filter(([, course]) => isInSelectedTerm(course, selectedTerm))
        .map(([courseKey, course]) => {
          const courseId = getCourseId(course);
          const isSelected = selectedCourseIds.has(courseId);
          const isDisabled = disabledCourseIds.has(courseId) && !isSelected;
          const databasePath =
            coursePathPrefix === 'courses'
              ? `${coursePathPrefix}/${courseKey}`
              : `${coursePathPrefix}/${scheduleId}/courses/${courseKey}`;

          return (
            <li
              key={`${course.term}-${course.number}`}
              className={[
                'flex h-full flex-col gap-3 rounded-lg border p-4 shadow-sm',
                isDisabled
                  ? 'border-gray-300 bg-gray-100 text-gray-400 opacity-50'
                  : 'border-gray-500 bg-white text-black',
                isSelected ? 'bg-blue-100 shadow-md' : '',
              ].join(' ')}
            >
              <button
                aria-disabled={isDisabled}
                aria-pressed={isSelected}
                className="flex flex-col gap-3 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                disabled={isDisabled}
                onClick={() => onCourseToggle(courseId)}
                type="button"
              >
                <span className="flex items-center justify-between gap-2">
                  <span className="font-bold">
                    {course.term} CS{course.number}
                  </span>
                  {isDisabled && (
                    <span aria-hidden="true" className="text-xs font-bold text-red-600">
                      ✕
                    </span>
                  )}
                </span>
                <span>{course.title}</span>
                <span className="mt-auto border-t border-current pt-3">
                  {course.meets}
                </span>
              </button>
              {isAuthenticated && (
                <button
                  aria-label={`Edit ${course.term} CS${course.number}`}
                  className="self-start rounded border border-gray-400 px-3 py-1 text-sm font-medium hover:bg-gray-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                  onClick={() => onCourseEdit(course, databasePath)}
                  type="button"
                >
                  Edit
                </button>
              )}
            </li>
          );
        })}
    </ul>
  </section>
);
