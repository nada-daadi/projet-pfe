export interface UserPublic {
  id: string;
  name: string;
  email: string;
  is_active: boolean;
  role: string;
  provider?: string | null;
  google_id?: string | null;
  is_email_verified?: boolean;
  created_at: string;
  updated_at: string;
}

export interface GoogleLoginRequest {
  id_token: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface TokenResponse {
  access_token: string;
  token_type: 'bearer';
  user: UserPublic;
}
