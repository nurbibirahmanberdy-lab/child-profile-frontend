import { useAppDispatch, useAppSelector } from '@/shared/hooks';
import { Card } from '@/shared/ui';
import { updateProfile } from '../../model/authSlice';
import type { AuthState } from '../../model/authSlice';
import { selectProfileError, selectProfileStatus, selectUser } from '../../model/selectors';
import type { User } from '../../model/types';
import { ProfileForm } from '../presenters/ProfileForm';

type State = { auth: AuthState };

export function ProfileContainer() {
  const dispatch = useAppDispatch();
  const user = useAppSelector<State, User | null>(selectUser);
  const status = useAppSelector<State, AuthState['profileStatus']>(selectProfileStatus);
  const error = useAppSelector<State, string | null>(selectProfileError);

  if (!user) return null;
  return (
    <>
      <h1 className="page-title">Profile</h1>
      <Card>
        <ProfileForm
          key={user.id}
          user={user}
          saving={status === 'loading'}
          error={error}
          saved={status === 'succeeded'}
          onSubmit={(patch) => void dispatch(updateProfile(patch))}
        />
      </Card>
    </>
  );
}
