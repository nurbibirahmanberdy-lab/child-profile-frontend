export interface User {
  id: string;
  email: string;
  name: string;
  jobTitle: string;
}

export interface Credentials {
  email: string;
  password: string;
}

export interface ProfilePatch {
  name: string;
  jobTitle: string;
}
