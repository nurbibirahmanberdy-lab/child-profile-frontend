import { useState, type FormEvent } from 'react';
import { Button } from '@/shared/ui';
import type { Credentials } from '../../model/types';

interface LoginFormProps {
  loading: boolean;
  error: string | null;
  onSubmit: (credentials: Credentials) => void;
}

/** Presenter: pure UI, receives data and callbacks, knows nothing about Redux. */
export function LoginForm({ loading, error, onSubmit }: LoginFormProps) {
  const [email, setEmail] = useState('demo@childprofile.dev');
  const [password, setPassword] = useState('demo123');

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    onSubmit({ email: email.trim(), password });
  };

  return (
    <form className="form" onSubmit={handleSubmit} aria-label="Sign in">
      <label>
        Email
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="username" />
      </label>
      <label>
        Password
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" />
      </label>
      {error ? (
        <p className="alert alert-error" role="alert">
          {error}
        </p>
      ) : null}
      <Button type="submit" loading={loading}>
        Sign in
      </Button>
      <p className="muted small">Demo account: demo@childprofile.dev / demo123</p>
    </form>
  );
}
