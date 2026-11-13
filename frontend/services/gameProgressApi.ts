
import { apiRequest } from "./api";

// User level progress interface
export interface UserLevelProgress {
  progress_id: number;
  user_id: number;
  level_id: number;
  is_unlocked: boolean;
  is_completed: boolean;
  highest_score: number;
  updated_at: string;
}

// Dashboard level progress interface
export interface GameLevel {
  level_id: number;
  level_number: number;
  level_name: string;
  total_puzzles: number;
  is_unlocked: boolean;
  is_completed: boolean;
  highest_score: number;
  updated_at: string;
}

// Initialize user game progress
export async function initializeGameProgress() {
  return await apiRequest<{
    success: boolean;
    message: string;
    created_levels: number;
  }>(
    "/api/game/progress/initialize",
    "POST"
  );
}

// Get user game progress
export async function getGameProgress() {
  return await apiRequest<UserLevelProgress[]>(
    "/api/game/progress/",
    "GET"
  );
}

// Get dashboard level progress
export async function getDashboardProgress() {
  return await apiRequest<GameLevel[]>(
    "/api/game/progress/dashboard",
    "GET"
  );
}

// Update level progress
export async function updateGameProgress(
  levelId: number,
  isCompleted: boolean,
  highestScore: number
) {
  return await apiRequest<UserLevelProgress>(
    `/api/game/progress/${levelId}`,
    "PUT",
    {
      is_completed: isCompleted,
      highest_score: highestScore,
    }
  );
}
