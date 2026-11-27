import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { saveCourse } from '../utilities/firebase';
import { CourseEditForm } from './CourseEditForm';

vi.mock('../utilities/firebase', () => ({
  saveCourse: vi.fn(),
}));

describe('CourseEditForm', () => {
  const course = {
    term: 'Fall 2026',
    number: '213',
    title: 'Algorithms',
    meets: 'MWF 09:00-10:00',
  };

  it('pre-populates the editable course fields', () => {
    render(
      <CourseEditForm
        course={course}
        databasePath="schedules/core/courses/fall"
        onCancel={() => {}}
      />,
    );

    expect(screen.getByLabelText('Term')).toHaveProperty('value', 'Fall');
    expect(screen.getByLabelText('Course number')).toHaveProperty('value', '213');
    expect(screen.getByLabelText('Course title')).toHaveProperty(
      'value',
      'Algorithms',
    );
    expect(screen.getByLabelText('Meeting times')).toHaveProperty(
      'value',
      'MWF 09:00-10:00',
    );
  });

  it('shows and clears validation messages as fields change', async () => {
    render(
      <CourseEditForm
        course={course}
        databasePath="schedules/core/courses/fall"
        onCancel={() => {}}
      />,
    );

    fireEvent.change(screen.getByLabelText('Term'), {
      target: { value: '' },
    });
    expect(await screen.findByText('Select a valid term.')).toBeTruthy();
    fireEvent.change(screen.getByLabelText('Term'), {
      target: { value: 'Spring' },
    });
    await waitFor(() =>
      expect(screen.queryByText('Select a valid term.')).toBeNull(),
    );

    fireEvent.change(screen.getByLabelText('Course number'), {
      target: { value: '21x' },
    });
    expect(
      await screen.findByText(/Course number must be numeric/),
    ).toBeTruthy();
    fireEvent.change(screen.getByLabelText('Course number'), {
      target: { value: '213-2' },
    });
    await waitFor(() =>
      expect(
        screen.queryByText(/Course number must be numeric/),
      ).toBeNull(),
    );

    fireEvent.change(screen.getByLabelText('Course title'), {
      target: { value: 'A' },
    });
    expect(
      await screen.findByText('Title must be at least 2 characters.'),
    ).toBeTruthy();
    fireEvent.change(screen.getByLabelText('Course title'), {
      target: { value: 'OS' },
    });
    await waitFor(() =>
      expect(
        screen.queryByText('Title must be at least 2 characters.'),
      ).toBeNull(),
    );

    fireEvent.change(screen.getByLabelText('Meeting times'), {
      target: { value: 'MWF' },
    });
    expect(
      await screen.findByText(/Enter a valid meeting time/),
    ).toBeTruthy();
    fireEvent.change(screen.getByLabelText('Meeting times'), {
      target: { value: '' },
    });
    await waitFor(() =>
      expect(
        screen.queryByText(/Enter a valid meeting time/),
      ).toBeNull(),
    );
  });

  it('does not save when unchanged or when a field is invalid', async () => {
    render(
      <CourseEditForm
        course={course}
        databasePath="schedules/core/courses/fall"
        onCancel={() => {}}
      />,
    );

    expect(screen.getByRole('button', { name: 'Submit' })).toHaveProperty(
      'disabled',
      true,
    );
    fireEvent.submit(screen.getByRole('form'));
    expect(saveCourse).not.toHaveBeenCalled();

    fireEvent.change(screen.getByLabelText('Course title'), {
      target: { value: 'A' },
    });
    fireEvent.submit(screen.getByRole('form'));

    expect(
      await screen.findByText('Title must be at least 2 characters.'),
    ).toBeTruthy();
    expect(saveCourse).not.toHaveBeenCalled();
  });

  it('saves valid changed fields to the course path', async () => {
    const onCancel = vi.fn();
    vi.mocked(saveCourse).mockResolvedValue();
    render(
      <CourseEditForm
        course={course}
        databasePath="schedules/core/courses/fall"
        onCancel={onCancel}
      />,
    );

    fireEvent.change(screen.getByLabelText('Course title'), {
      target: { value: 'Data Structures' },
    });
    fireEvent.submit(screen.getByRole('form'));

    await waitFor(() => {
      expect(saveCourse).toHaveBeenCalledWith(
        'schedules/core/courses/fall',
        {
          term: 'Fall 2026',
          number: '213',
          title: 'Data Structures',
          meets: 'MWF 09:00-10:00',
        },
      );
      expect(onCancel).toHaveBeenCalledOnce();
    });
  });
});
