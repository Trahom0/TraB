export interface User {
  id: string;
  email: string;
  name: string;
  photoUrl?: string;
  role: "admin" | "staff" | "viewer";
  permissions: string[];
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface AuthResponse {
  user: User;
  token: string;
  refreshToken: string;
}
