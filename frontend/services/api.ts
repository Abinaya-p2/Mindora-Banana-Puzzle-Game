
import * as SecureStore from "expo-secure-store";

// ==========================================
// BACKEND API URL
// ==========================================

export const API_BASE_URL = "http://10.41.232.198:8000";

// Secure storage token key
const TOKEN_KEY = "auth_token";

// ==========================================
// USER TYPE
// ==========================================

export type LoggedInUser = {
  id?: number;
  user_id?: number;
  username: string;
  email: string;
  profile_image?: string | null;
};

// ==========================================
// SAVE LOGIN TOKEN
// ==========================================

export async function saveToken(
  token: string
): Promise<void> {
  await SecureStore.setItemAsync(TOKEN_KEY, token);
}

// ==========================================
// GET LOGIN TOKEN
// ==========================================

export async function getToken(): Promise<string | null> {
  return await SecureStore.getItemAsync(TOKEN_KEY);
}

// ==========================================
// REMOVE LOGIN TOKEN (LOGOUT)
// ==========================================

export async function removeToken(): Promise<void> {
  await SecureStore.deleteItemAsync(TOKEN_KEY);
}

// ==========================================
// COMMON API REQUEST FUNCTION
// ==========================================

export async function apiRequest<T>(
  endpoint: string,
  method: string = "GET",
  body?: unknown,
  token?: string
): Promise<T> {

  // Public authentication endpoints
  const isPublicAuthEndpoint =
    endpoint === "/api/auth/login" ||
    endpoint === "/api/auth/register";

  // Get saved token
  const savedToken = token ?? (await getToken());

  // Check authentication
  if (!isPublicAuthEndpoint && !savedToken) {
    throw new Error(
      "Not authenticated. Please login first."
    );
  }

  // Request headers
  const headers: Record<string, string> = {
    Accept: "application/json",
  };

  // Add authentication token
  if (!isPublicAuthEndpoint && savedToken) {
    headers.Authorization = `Bearer ${savedToken}`;
  }

  // Check FormData
  const isFormData =
    typeof FormData !== "undefined" &&
    body instanceof FormData;

  // Add JSON content type
  if (body !== undefined && !isFormData) {
    headers["Content-Type"] = "application/json";
  }

  // Send request
  const response = await fetch(
    `${API_BASE_URL}${endpoint}`,
    {
      method,
      headers,
      ...(body !== undefined
        ? {
            body: isFormData
              ? (body as FormData)
              : JSON.stringify(body),
          }
        : {}),
    }
  );

  // Read response
  const responseText = await response.text();

  let data: any = {};

  try {
    data = responseText
      ? JSON.parse(responseText)
      : {};
  } catch {
    data = {
      detail: responseText,
    };
  }

  // Handle errors
  if (!response.ok) {
    const errorMessage =
      data?.detail ||
      data?.message ||
      `API Error: ${response.status}`;

    throw new Error(
      typeof errorMessage === "string"
        ? errorMessage
        : JSON.stringify(errorMessage)
    );
  }

  return data as T;
}

// ==========================================
// GET LOGGED-IN USER PROFILE
// ==========================================

export async function getCurrentUser(): Promise<LoggedInUser> {
  return await apiRequest<LoggedInUser>(
    "/api/auth/me",
    "GET"
  );
}

// ==========================================
// GET PROFILE IMAGE URL
// ==========================================

export function getProfileImageUrl(
  profileImage?: string | null
): string | null {

  if (!profileImage) {
    return null;
  }

  // Already a complete URL
  if (
    profileImage.startsWith("http://") ||
    profileImage.startsWith("https://")
  ) {
    return profileImage;
  }

  // Convert backend image path to full URL
  const cleanPath = profileImage.startsWith("/")
    ? profileImage
    : `/${profileImage}`;

  return `${API_BASE_URL}${cleanPath}`;
}
