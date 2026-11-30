
import * as SecureStore from "expo-secure-store";

export const API_BASE_URL = "http://10.122.210.198:8000";

const TOKEN_KEY = "auth_token";

// ==============================
// USER TYPES
// ==============================

export type LoggedInUser = {
  id?: number;
  user_id?: number;
  username: string;
  email: string;
  profile_image?: string | null;
};

export type UpdateProfileRequest = {
  username: string;
  email: string;
};

// ==============================
// TOKEN MANAGEMENT
// ==============================

export async function saveToken(token: string): Promise<void> {
  await SecureStore.setItemAsync(TOKEN_KEY, token);
}

export async function getToken(): Promise<string | null> {
  return await SecureStore.getItemAsync(TOKEN_KEY);
}

export async function removeToken(): Promise<void> {
  await SecureStore.deleteItemAsync(TOKEN_KEY);
}

// ==============================
// COMMON API REQUEST
// ==============================

export async function apiRequest<T>(
  endpoint: string,
  method: string = "GET",
  body?: unknown,
  token?: string
): Promise<T> {
  const publicEndpoints = [
    "/api/auth/login",
    "/api/auth/register",
    "/api/auth/forgot-password",
    "/api/auth/verify-otp",
    "/api/auth/reset-password",
  ];

  const isPublicAuthEndpoint = publicEndpoints.includes(endpoint);

  const savedToken = token ?? (await getToken());

  if (!isPublicAuthEndpoint && !savedToken) {
    throw new Error("Not authenticated. Please login first.");
  }

  const headers: Record<string, string> = {
    Accept: "application/json",
  };

  if (!isPublicAuthEndpoint && savedToken) {
    headers.Authorization = `Bearer ${savedToken}`;
  }

  const isFormData =
    typeof FormData !== "undefined" && body instanceof FormData;

  if (body !== undefined && !isFormData) {
    headers["Content-Type"] = "application/json";
  }

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method,
      headers,
      ...(body !== undefined
        ? {
            body: isFormData
              ? (body as FormData)
              : JSON.stringify(body),
          }
        : {}),
    });

    const responseText = await response.text();

    let data: any = {};

    try {
      data = responseText ? JSON.parse(responseText) : {};
    } catch {
      data = { detail: responseText };
    }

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
  } catch (error) {
    console.error(
      `API Request Failed: ${method} ${endpoint}`,
      error
    );

    throw error;
  }
}

// ==============================
// CURRENT USER
// ==============================

export async function getCurrentUser(): Promise<LoggedInUser> {
  return await apiRequest<LoggedInUser>(
    "/api/auth/me",
    "GET"
  );
}

// ==============================
// UPDATE PROFILE
// ==============================

export async function updateCurrentUser(
  profile: UpdateProfileRequest
): Promise<LoggedInUser> {
  return await apiRequest<LoggedInUser>(
    "/api/auth/me",
    "PATCH",
    {
      username: profile.username.trim(),
      email: profile.email.trim().toLowerCase(),
    }
  );
}

// ==============================
// PROFILE IMAGE URL
// ==============================

export function getProfileImageUrl(
  profileImage?: string | null
): string | null {
  if (!profileImage) return null;

  if (
    profileImage.startsWith("http://") ||
    profileImage.startsWith("https://")
  ) {
    return profileImage;
  }

  const cleanPath = profileImage.startsWith("/")
    ? profileImage
    : `/${profileImage}`;

  return `${API_BASE_URL}${cleanPath}`;
}

// ==============================
// GAME PROGRESS
// ==============================

export type GameProgress = {
  level_id: number;
  level_number: number;
  level_name: string;
  total_puzzles: number;
  is_unlocked: boolean;
  is_completed: boolean;
  highest_score: number;
  updated_at?: string;
};

export type GameProgressDashboard = {
  user_id: number;
  current_level: number;
  player_title: string;
  progress: GameProgress[];
};

export async function getGameProgressDashboard(): Promise<GameProgressDashboard> {
  return await apiRequest<GameProgressDashboard>(
    "/api/game/progress/dashboard",
    "GET"
  );
}

// ==============================
// GAME RESULTS
// ==============================

export type GameResult = {
  level_id: number;
  score: number;
  correct_answers: number;
  total_questions: number;
  is_won: boolean;
};

export type GameStatistics = {
  total_score: number;
  personal_best: number;
  games_played: number;
  games_won: number;
  win_rate: number;
};

// Save game result
export async function saveGameResult(
  result: GameResult
): Promise<any> {
  return await apiRequest(
    "/api/game/results",
    "POST",
    result
  );
}

// Get game statistics
export async function getGameStatistics(): Promise<GameStatistics> {
  return await apiRequest<GameStatistics>(
    "/api/game/results/statistics",
    "GET"
  );
}

// ==============================
// GAME HISTORY
// ==============================

export type GameResultHistory = {
  result_id: number;
  user_id: number;
  level_id: number;
  score: number;
  correct_answers: number;
  total_questions: number;
  is_won: boolean;
  played_at: string;
};

// Get all game attempts of logged-in user
export async function getGameHistory(): Promise<GameResultHistory[]> {
  return await apiRequest<GameResultHistory[]>(
    "/api/game/results",
    "GET"
  );
}

// ==============================
// FORGOT PASSWORD
// ==============================

export type ForgotPasswordResponse = {
  message: string;
};

export async function forgotPassword(
  email: string
): Promise<ForgotPasswordResponse> {
  return await apiRequest<ForgotPasswordResponse>(
    "/api/auth/forgot-password",
    "POST",
    {
      email: email.trim().toLowerCase(),
    }
  );
}

// ==============================
// VERIFY OTP
// ==============================

export type VerifyOTPResponse = {
  message: string;
};

export async function verifyPasswordOTP(
  email: string,
  otp: string
): Promise<VerifyOTPResponse> {
  return await apiRequest<VerifyOTPResponse>(
    "/api/auth/verify-otp",
    "POST",
    {
      email: email.trim().toLowerCase(),
      otp: otp.trim(),
    }
  );
}

// ==============================
// RESET PASSWORD
// ==============================

export type ResetPasswordResponse = {
  message: string;
};

export async function resetPassword(
  email: string,
  otp: string,
  newPassword: string
): Promise<ResetPasswordResponse> {
  return await apiRequest<ResetPasswordResponse>(
    "/api/auth/reset-password",
    "POST",
    {
      email: email.trim().toLowerCase(),
      otp: otp.trim(),
      new_password: newPassword,
    }
  );
}
