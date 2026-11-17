import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { CourseEditForm } from './CourseEditForm';

describe('CourseEditForm', () => {
  const course = {
    term: 'Fall 2026',
    number: '213',
    title: 'Algorithms',
    meets: 'MWF 09:00-10:00',
  };

  it('pre-populates the editable course fields', () => {
    render(<CourseEditForm course={course} onCancel={() => {}} />);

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
    render(<CourseEditForm course={course} onCancel={() => {}} />);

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
});
