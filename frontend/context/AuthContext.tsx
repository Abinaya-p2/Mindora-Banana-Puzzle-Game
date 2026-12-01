import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  ReactNode,
} from "react";

import {
  ApiError,
  LoggedInUser,
  ProfileImageUpload,
  getCurrentUser,
  updateCurrentUser,
  uploadProfileImage,
  removeToken,
  getToken,
} from "../services/api";

// ======================================
// AUTH CONTEXT TYPE
// ======================================

type AuthContextType = {
  user: LoggedInUser | null;
  loading: boolean;
  refreshUser: () => Promise<void>;
  updateProfile: (username: string, email: string) => Promise<void>;
  updateProfileImage: (image: ProfileImageUpload) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

type AuthProviderProps = {
  children: ReactNode;
};

// ======================================
// ERROR HANDLING
// ======================================

const isUnauthorizedError = (error: unknown): boolean => {
  return error instanceof ApiError && error.status === 401;
};

// ======================================
// AUTH PROVIDER
// ======================================

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<LoggedInUser | null>(null);
  const [loading, setLoading] = useState(true);

  // ======================================
  // REFRESH USER
  // ======================================

  const refreshUser = useCallback(async () => {
    const token = await getToken();

    if (!token) {
      setUser(null);
      return;
    }

    try {
      const currentUser = await getCurrentUser();
      setUser(currentUser);
    } catch (error) {
      if (isUnauthorizedError(error)) {
        await removeToken();
        setUser(null);
        return;
      }

      throw error;
    }
  }, []);

  // ======================================
  // UPDATE PROFILE
  // ======================================

  const updateProfile = useCallback(
    async (username: string, email: string) => {
      const cleanUsername = username.trim();
      const cleanEmail = email.trim().toLowerCase();

      if (!cleanUsername || !cleanEmail) {
        throw new Error("Username and email are required.");
      }

      const updatedUser = await updateCurrentUser({
        username: cleanUsername,
        email: cleanEmail,
      });

      setUser(updatedUser);
    },
    []
  );

  // ======================================
  // UPLOAD PROFILE IMAGE
  // ======================================

  const updateProfileImage = useCallback(
    async (image: ProfileImageUpload) => {
      if (!image.uri) {
        throw new Error("Please select a profile image.");
      }

      // Upload image and receive the updated user from backend.
      const updatedUser = await uploadProfileImage(image);

      // Update AuthContext immediately.
      setUser(updatedUser);
    },
    []
  );

  // ======================================
  // LOGOUT
  // ======================================

  const logout = useCallback(async () => {
    await removeToken();
    setUser(null);
  }, []);

  // ======================================
  // INITIALIZE AUTHENTICATION
  // ======================================

  useEffect(() => {
    let isMounted = true;

    const initializeAuth = async () => {
      try {
        const token = await getToken();

        if (!token) {
          if (isMounted) {
            setUser(null);
          }
          return;
        }

        const currentUser = await getCurrentUser();

        if (isMounted) {
          setUser(currentUser);
        }
      } catch (error) {
        if (isUnauthorizedError(error)) {
          await removeToken();
        }

        if (isMounted) {
          setUser(null);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    initializeAuth();

    return () => {
      isMounted = false;
    };
  }, []);

  // ======================================
  // CONTEXT PROVIDER
  // ======================================

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        refreshUser,
        updateProfile,
        updateProfileImage,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// ======================================
// USE AUTH HOOK
// ======================================

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}