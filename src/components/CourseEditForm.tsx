import { useForm } from 'react-hook-form';
import type { Course } from '../types/Course';
import {
  COURSE_TERMS,
  courseResolver,
  type CourseFormValues,
} from '../utilities/courseSchema';

interface CourseEditFormProps {
  course: Course;
  onCancel: () => void;
}

export const CourseEditForm = ({ course, onCancel }: CourseEditFormProps) => {
  const term =
    COURSE_TERMS.find(
      (availableTerm) =>
        course.term === availableTerm ||
        course.term.startsWith(`${availableTerm} `),
    ) ?? course.term;
  const {
    formState: { errors },
    register,
  } = useForm<CourseFormValues>({
    defaultValues: {
      term,
      number: course.number,
      title: course.title,
      meets: course.meets,
    },
    mode: 'onChange',
    resolver: courseResolver,
  });

  return (
    <section aria-labelledby="course-edit-heading" className="max-w-xl space-y-4">
      <h1 className="text-2xl font-bold" id="course-edit-heading">
        Edit {course.term} CS{course.number}
      </h1>
      <form
        aria-labelledby="course-edit-heading"
        className="space-y-4"
        onSubmit={(event) => event.preventDefault()}
      >
        <div className="space-y-1">
          <label className="block font-medium" htmlFor="course-term">
            Term
          </label>
          <select
            aria-describedby={errors.term ? 'course-term-error' : undefined}
            aria-invalid={Boolean(errors.term)}
            className="w-full rounded border border-gray-400 px-3 py-2"
            id="course-term"
            {...register('term')}
          >
            <option value="">Select a term</option>
            {COURSE_TERMS.map((availableTerm) => (
              <option key={availableTerm} value={availableTerm}>
                {availableTerm}
              </option>
            ))}
          </select>
          {errors.term && (
            <p className="text-sm text-red-700" id="course-term-error">
              {errors.term.message}
            </p>
          )}
        </div>
        <div className="space-y-1">
          <label className="block font-medium" htmlFor="course-number">
            Course number
          </label>
          <input
            aria-describedby={errors.number ? 'course-number-error' : undefined}
            aria-invalid={Boolean(errors.number)}
            className="w-full rounded border border-gray-400 px-3 py-2"
            id="course-number"
            type="text"
            {...register('number')}
          />
          {errors.number && (
            <p className="text-sm text-red-700" id="course-number-error">
              {errors.number.message}
            </p>
          )}
        </div>
        <div className="space-y-1">
          <label className="block font-medium" htmlFor="course-title">
            Course title
          </label>
          <input
            aria-describedby={errors.title ? 'course-title-error' : undefined}
            aria-invalid={Boolean(errors.title)}
            className="w-full rounded border border-gray-400 px-3 py-2"
            id="course-title"
            type="text"
            {...register('title')}
          />
          {errors.title && (
            <p className="text-sm text-red-700" id="course-title-error">
              {errors.title.message}
            </p>
          )}
        </div>
        <div className="space-y-1">
          <label className="block font-medium" htmlFor="course-meets">
            Meeting times
          </label>
          <input
            aria-describedby={errors.meets ? 'course-meets-error' : undefined}
            aria-invalid={Boolean(errors.meets)}
            className="w-full rounded border border-gray-400 px-3 py-2"
            id="course-meets"
            type="text"
            {...register('meets')}
          />
          {errors.meets && (
            <p className="text-sm text-red-700" id="course-meets-error">
              {errors.meets.message}
            </p>
          )}
        </div>
        <button
          className="cursor-pointer rounded border border-gray-500 bg-white px-4 py-2 font-medium shadow-sm transition-colors hover:bg-gray-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          onClick={onCancel}
          type="button"
        >
          Cancel
        </button>
      </form>
    </section>
  );
};
