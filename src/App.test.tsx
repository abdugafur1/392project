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
      isAdmin: false,
      isLoading: false,
      error: null,
      isAdminError: null,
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
      isAdmin: false,
      isLoading: true,
      error: null,
      isAdminError: null,
    });
    render(<App />);

    expect(screen.getByRole('button', { name: 'Checking...' })).toHaveProperty(
      'disabled',
      true,
    );
    expect(screen.queryByRole('button', { name: 'Sign In' })).toBeNull();
  });

  it('allows a signed-in non-admin to sign out without editing courses', () => {
    vi.mocked(useCurrentUser).mockReturnValue({
      user: {
        uid: 'user-id',
        email: 'user@example.com',
      } as User,
      isAdmin: false,
      isLoading: false,
      error: null,
      isAdminError: null,
    });
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: 'Sign Out' }));

    expect(signOutUser).toHaveBeenCalledOnce();
    expect(
      screen.queryByRole('button', { name: 'Edit Fall 2026 CS101' }),
    ).toBeNull();
  });

  it('shows editing for a signed-in administrator', () => {
    vi.mocked(useCurrentUser).mockReturnValue({
      user: {
        uid: 'user-id',
        email: 'user@example.com',
      } as User,
      isAdmin: true,
      isLoading: false,
      error: null,
      isAdminError: null,
    });
    render(<App />);

    fireEvent.click(
      screen.getByRole('button', { name: 'Edit Fall 2026 CS101' }),
    );

    expect(
      screen.getByRole('heading', { name: 'Edit Fall 2026 CS101' }),
    ).toBeTruthy();
  });
});
