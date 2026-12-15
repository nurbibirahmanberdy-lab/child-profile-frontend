import type { Credentials, ProfilePatch, User } from '../model/types';

/** Port: what the auth feature needs from the outside world. */
export interface AuthApi {
  login(credentials: Credentials): Promise<{ user: User; token: string }>;
  me(token: string): Promise<User>;
  updateProfile(token: string, patch: ProfilePatch): Promise<User>;
}
