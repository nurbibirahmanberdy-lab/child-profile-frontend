import { useState, type FormEvent } from 'react';
import { Button } from '@/shared/ui';
import type { ProfilePatch, User } from '../../model/types';

interface ProfileFormProps {
  user: User;
  saving: boolean;
  error: string | null;
  saved: boolean;
  onSubmit: (patch: ProfilePatch) => void;
}

export function ProfileForm({ user, saving, error, saved, onSubmit }: ProfileFormProps) {
  const [name, setName] = useState(user.name);
  const [jobTitle, setJobTitle] = useState(user.jobTitle);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    onSubmit({ name: name.trim(), jobTitle: jobTitle.trim() });
  };

  return (
    <form className="form" onSubmit={handleSubmit} aria-label="Profile">
      <label>
        Email
        <input type="email" value={user.email} disabled />
      </label>
      <label>
        Full name
        <input value={name} onChange={(e) => setName(e.target.value)} required minLength={2} />
      </label>
      <label>
        Job title
        <input value={jobTitle} onChange={(e) => setJobTitle(e.target.value)} />
      </label>
      {error ? (
        <p className="alert alert-error" role="alert">
          {error}
        </p>
      ) : null}
      {saved ? <p className="alert alert-success">Profile saved.</p> : null}
      <Button type="submit" loading={saving}>
        Save changes
      </Button>
    </form>
  );
}
