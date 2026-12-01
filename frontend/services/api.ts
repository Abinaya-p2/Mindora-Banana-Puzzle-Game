import * as SecureStore from "expo-secure-store";
import { fetch as expoFetch } from "expo/fetch";
import { File } from "expo-file-system";

export const API_BASE_URL = "http://10.128.76.198:8000";

const TOKEN_KEY = "auth_token";

// ======================================
// USER TYPES
// ======================================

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

export type ProfileImageUpload = {
  uri: string;
  fileName?: string | null;
  mimeType?: string | null;
};

export type RegisterResponse = LoggedInUser;

export type LoginResponse = {
  access_token: string;
  token_type: string;
  user: LoggedInUser;
};

// ======================================
// GAME PROGRESS TYPES
// ======================================

export type GameProgress = {
  level_id: number;
  level_number: number;
  level_name: string;
  total_puzzles: number;
  is_unlocked: boolean;
  is_completed: boolean;
  highest_score: number;
  updated_at?: string | null;
};

export type GameProgressDashboard = {
  user_id: number;
  current_level: number;
  player_title: string;
  progress: GameProgress[];
};

// ======================================
// GAME STATISTICS TYPE
// ======================================

export type GameStatistics = {
  total_score: number;
  personal_best: number;
  games_played: number;
  games_won: number;
  win_rate: number;
};

// ======================================
// GAME RESULT TYPES
// ======================================

export type GameResult = {
  result_id: number;
  user_id: number;
  level_id: number;
  score: number;
  correct_answers: number;
  total_questions: number;
  is_won: boolean;
  played_at: string;
};

export type GameResultCreate = {
  level_id: number;
  score: number;
  correct_answers: number;
  total_questions: number;
  is_won: boolean;
};

// ======================================
// LEADERBOARD TYPES
// ======================================

export type LeaderboardPlayer = {
  rank: number;
  user_id: number;
  username: string;
  profile_image: string | null;
  total_score: number;
};

export type LeaderboardResponse = {
  success: boolean;
  total_users: number;
  leaderboard: LeaderboardPlayer[];
};

export type MyRankResponse = {
  success: boolean;
  my_rank: LeaderboardPlayer | null;
};

// ======================================
// TOKEN FUNCTIONS
// ======================================

export const saveToken = async (
  token: string
): Promise<void> => {
  await SecureStore.setItemAsync(TOKEN_KEY, token);
};

export const getToken = async (): Promise<string | null> => {
  return await SecureStore.getItemAsync(TOKEN_KEY);
};

export const removeToken = async (): Promise<void> => {
  await SecureStore.deleteItemAsync(TOKEN_KEY);
};

// ======================================
// API ERROR
// ======================================

export class ApiError extends Error {
  status: number;
  detail: string;

  constructor(status: number, detail: string) {
    super(detail);
    this.name = "ApiError";
    this.status = status;
    this.detail = detail;
  }
}

// ======================================
// PUBLIC ENDPOINTS
// ======================================

const PUBLIC_ENDPOINTS = [
  "/api/auth/login",
  "/api/auth/register",
  "/api/auth/forgot-password",
  "/api/auth/verify-otp",
  "/api/auth/reset-password",
];

// ======================================
// API REQUEST FUNCTION
// ======================================

export const apiRequest = async <T>(
  endpoint: string,
  method: string = "GET",
  body?: any
): Promise<T> => {
  const token = await getToken();

  const isFormData =
    typeof FormData !== "undefined" &&
    body instanceof FormData;

  const headers: Record<string, string> = {};

  // Do not manually set Content-Type for FormData.
  // Expo fetch automatically handles multipart boundary.
  if (!isFormData && body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  const isPublicEndpoint = PUBLIC_ENDPOINTS.includes(endpoint);

  if (token && !isPublicEndpoint) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  let response: Response;

  try {
    response = await expoFetch(
      `${API_BASE_URL}${endpoint}`,
      {
        method,
        headers,
        body:
          body === undefined
            ? undefined
            : isFormData
              ? body
              : JSON.stringify(body),
      }
    );
  } catch (error) {
    console.error("API network error:", error);

    throw new ApiError(
      0,
      "Unable to connect to server. Check that the backend is running and your phone and computer are connected to the same Wi-Fi network."
    );
  }

  const responseText = await response.text();

  let data: any = null;

  try {
    data = responseText ? JSON.parse(responseText) : null;
  } catch {
    data = responseText;
  }

  if (!response.ok) {
    const detail =
      data?.detail ||
      data?.message ||
      `Request failed with status ${response.status}`;

    throw new ApiError(response.status, detail);
  }

  return data as T;
};

// ======================================
// REGISTER
// ======================================

export const registerUser = async (
  formData: FormData
): Promise<RegisterResponse> => {
  return apiRequest<RegisterResponse>(
    "/api/auth/register",
    "POST",
    formData
  );
};

// ======================================
// LOGIN
// ======================================

export const loginUser = async (
  email: string,
  password: string
): Promise<LoginResponse> => {
  const response = await apiRequest<LoginResponse>(
    "/api/auth/login",
    "POST",
    {
      email,
      password,
    }
  );

  if (response.access_token) {
    await saveToken(response.access_token);
  }

  return response;
};

// ======================================
// LOGOUT
// ======================================

export const logoutUser = async (): Promise<void> => {
  await removeToken();
};

// ======================================
// GET CURRENT USER
// ======================================

export const getCurrentUser = async (): Promise<LoggedInUser> => {
  return apiRequest<LoggedInUser>(
    "/api/auth/me",
    "GET"
  );
};

// ======================================
// UPDATE USER PROFILE
// ======================================

export const updateCurrentUser = async (
  profile: UpdateProfileRequest
): Promise<LoggedInUser> => {
  return apiRequest<LoggedInUser>(
    "/api/auth/me",
    "PATCH",
    profile
  );
};

// ======================================
// UPLOAD PROFILE IMAGE
// ======================================

export const uploadProfileImage = async (
  image: ProfileImageUpload
): Promise<LoggedInUser> => {
  if (!image.uri) {
    throw new Error("Please select an image.");
  }

  const token = await getToken();

  if (!token) {
    throw new ApiError(401, "Please login again.");
  }

  try {
    const imageFile = new File(image.uri);

    if (!imageFile.exists) {
      throw new Error("Selected image file does not exist.");
    }

    if (imageFile.size > 5 * 1024 * 1024) {
      throw new Error("Profile image must be smaller than 5 MB.");
    }

    const fileName =
      image.fileName ||
      imageFile.name ||
      `profile_${Date.now()}.jpg`;

    const formData = new FormData();

    formData.append(
      "profile_image",
      imageFile,
      fileName
    );

    const response = await expoFetch(
      `${API_BASE_URL}/api/auth/me/profile-image`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
        body: formData,
      }
    );

    const responseText = await response.text();

    let data: any = null;

    try {
      data = responseText ? JSON.parse(responseText) : null;
    } catch {
      data = null;
    }

    if (!response.ok) {
      const detail =
        data?.detail ||
        data?.message ||
        `Profile image upload failed (${response.status}).`;

      throw new ApiError(response.status, detail);
    }

    if (!data) {
      throw new Error("Invalid response from backend.");
    }

    return data as LoggedInUser;
  } catch (error) {
    console.error("Profile image upload error:", error);

    if (error instanceof ApiError) {
      throw error;
    }

    throw new Error(
      error instanceof Error
        ? error.message
        : "Unable to upload profile image."
    );
  }
};

// ======================================
// PROFILE IMAGE URL
// ======================================

export const getProfileImageUrl = (
  profileImage?: string | null
): string | null => {
  if (!profileImage) {
    return null;
  }

  if (
    profileImage.startsWith("http://") ||
    profileImage.startsWith("https://")
  ) {
    return profileImage;
  }

  return `${API_BASE_URL}${
    profileImage.startsWith("/") ? "" : "/"
  }${profileImage}`;
};

// ======================================
// INITIALIZE GAME PROGRESS
// ======================================

export const initializeGameProgress = async () => {
  return apiRequest<{
    success: boolean;
    message: string;
    created_levels: number;
  }>(
    "/api/game/progress/initialize",
    "POST"
  );
};

// ======================================
// GET GAME PROGRESS
// ======================================

export const getGameProgress = async (): Promise<GameProgress[]> => {
  return apiRequest<GameProgress[]>(
    "/api/game/progress/",
    "GET"
  );
};

// ======================================
// GET GAME PROGRESS DASHBOARD
// ======================================

export const getGameProgressDashboard =
  async (): Promise<GameProgressDashboard> => {
    return apiRequest<GameProgressDashboard>(
      "/api/game/progress/dashboard",
      "GET"
    );
  };

// ======================================
// UPDATE LEVEL PROGRESS
// ======================================

export const updateLevelProgress = async (
  levelId: number,
  data: {
    is_completed: boolean;
    highest_score: number;
  }
): Promise<GameProgress> => {
  return apiRequest<GameProgress>(
    `/api/game/progress/${levelId}`,
    "PUT",
    data
  );
};

// ======================================
// SAVE GAME RESULT
// ======================================

export const saveGameResult = async (
  data: GameResultCreate
): Promise<GameResult> => {
  return apiRequest<GameResult>(
    "/api/game/results",
    "POST",
    data
  );
};

// ======================================
// GET GAME HISTORY
// ======================================

export const getGameHistory = async (): Promise<GameResult[]> => {
  return apiRequest<GameResult[]>(
    "/api/game/results",
    "GET"
  );
};

// ======================================
// GET GAME STATISTICS
// ======================================

export const getGameStatistics =
  async (): Promise<GameStatistics> => {
    return apiRequest<GameStatistics>(
      "/api/game/results/statistics",
      "GET"
    );
  };

// ======================================
// GET LEADERBOARD
// ======================================

export const getLeaderboard =
  async (): Promise<LeaderboardResponse> => {
    return apiRequest<LeaderboardResponse>(
      "/api/leaderboard/",
      "GET"
    );
  };

// ======================================
// GET MY LEADERBOARD RANK
// ======================================

export const getMyLeaderboardRank =
  async (): Promise<MyRankResponse> => {
    return apiRequest<MyRankResponse>(
      "/api/leaderboard/me",
      "GET"
    );
  };