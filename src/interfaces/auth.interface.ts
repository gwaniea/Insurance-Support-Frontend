export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  password: string;
  name: string;
  email: string;
  gender: boolean;
  role: string;
}

export interface AuthResponse {
  token: string;
}

export interface UserProfile {
  id: string;
  username: string;
  email: string;
  name: string;
  role: string;
  sub?: string;
  iat?: number;
  exp?: number;
}
