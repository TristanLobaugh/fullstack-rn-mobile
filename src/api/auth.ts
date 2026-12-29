import type {
  AuthResponse,
  LoginPayload,
  RegisterPayload,
} from "../types/auth";

const API_URL = process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:3000";

const postAuth = async <TBody>(
  path: string,
  body: TBody,
): Promise<AuthResponse> => {
  const response = await fetch(`${API_URL}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error ?? "Authentication failed");
  }

  return data as AuthResponse;
};

export const loginRequest = (payload: LoginPayload): Promise<AuthResponse> =>
  postAuth("/api/auth/login", payload);

export const registerRequest = (
  payload: RegisterPayload,
): Promise<AuthResponse> => postAuth("/api/auth/register", payload);
