import { useAppDispatch, useAppSelector } from '@/shared/hooks';
import { Card } from '@/shared/ui';
import { login } from '../../model/authSlice';
import type { AuthState } from '../../model/authSlice';
import { selectLoginError, selectLoginStatus } from '../../model/selectors';
import { LoginForm } from '../presenters/LoginForm';

type State = { auth: AuthState };

/** Container: connects the presenter to the store. */
export function LoginContainer() {
  const dispatch = useAppDispatch();
  const status = useAppSelector<State, AuthState['loginStatus']>(selectLoginStatus);
  const error = useAppSelector<State, string | null>(selectLoginError);

  return (
    <div className="login-wrap">
      <Card title="Sign in to Child Profile">
        <LoginForm loading={status === 'loading'} error={error} onSubmit={(credentials) => void dispatch(login(credentials))} />
      </Card>
    </div>
  );
}
