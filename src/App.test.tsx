import { fireEvent, render, screen } from '@testing-library/react';
import type { User } from 'firebase/auth';
import {
  signInWithGoogle,
  signOutUser,
  useCurrentUser,
  useFirebaseQuery,
} from './utilities/firebase';
import App from './App';

vi.mock('./utilities/firebase', () => ({
  signInWithGoogle: vi.fn(),
  signOutUser: vi.fn(),
  useCurrentUser: vi.fn(),
  useFirebaseQuery: vi.fn(),
}));

describe('App authentication banner', () => {
  const courseData = {
    schedules: {
      core: {
        title: 'Core courses',
        courses: {
          fall: {
            term: 'Fall 2026',
            number: '101',
            title: 'Fall course',
            meets: 'Monday',
          },
        },
      },
    },
  };

  beforeEach(() => {
    vi.mocked(useFirebaseQuery).mockReturnValue([courseData, false, null]);
    vi.mocked(useCurrentUser).mockReturnValue({
      user: null,
      isLoading: false,
      error: null,
    });
  });

  it('shows Sign In and invokes Google sign-in while signed out', () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: 'Sign In' }));

    expect(signInWithGoogle).toHaveBeenCalledOnce();
    expect(
      screen.queryByRole('button', { name: 'Edit Fall 2026 CS101' }),
    ).toBeNull();
  });

  it('waits for Firebase to resolve the current user before showing an auth action', () => {
    vi.mocked(useCurrentUser).mockReturnValue({
      user: null,
      isLoading: true,
      error: null,
    });
    render(<App />);

    expect(screen.getByRole('button', { name: 'Checking...' })).toHaveProperty(
      'disabled',
      true,
    );
    expect(screen.queryByRole('button', { name: 'Sign In' })).toBeNull();
  });

  it('shows Sign Out and allows editing while signed in', () => {
    vi.mocked(useCurrentUser).mockReturnValue({
      user: {
        uid: 'user-id',
        email: 'user@example.com',
      } as User,
      isLoading: false,
      error: null,
    });
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: 'Sign Out' }));
    fireEvent.click(
      screen.getByRole('button', { name: 'Edit Fall 2026 CS101' }),
    );

    expect(signOutUser).toHaveBeenCalledOnce();
    expect(
      screen.getByRole('heading', { name: 'Edit Fall 2026 CS101' }),
    ).toBeTruthy();
  });
});
