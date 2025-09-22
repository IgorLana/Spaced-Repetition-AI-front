// src/app/models/auth-response.model.ts
export interface AuthResponse {
  token: string;
  cloudfrontSignedCookie: { [key: string]: string };
}