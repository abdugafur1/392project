import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { parseMeetingTime } from './courseConflict';

export const COURSE_TERMS = ['Fall', 'Winter', 'Spring', 'Summer'] as const;

export const courseSchema = z.object({
  term: z
    .string()
    .refine(
      (value) => COURSE_TERMS.some((availableTerm) => availableTerm === value),
      'Select a valid term.',
    ),
  number: z
    .string()
    .regex(
      /^\d+(?:-\d+)?$/,
      'Course number must be numeric, optionally followed by a section (e.g. 213-2).',
    ),
  title: z.string().min(2, 'Title must be at least 2 characters.'),
  meets: z
    .string()
    .refine(
      (value) => value === '' || parseMeetingTime(value) !== null,
      'Enter a valid meeting time (e.g. MWF 09:00-10:00), or leave it empty.',
    ),
});

export type CourseFormValues = z.infer<typeof courseSchema>;

export const courseResolver = zodResolver(courseSchema);
