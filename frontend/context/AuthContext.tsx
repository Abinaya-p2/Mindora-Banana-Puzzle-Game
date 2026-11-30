
import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  ReactNode,
} from "react";

import {
  LoggedInUser,
  getCurrentUser,
  updateCurrentUser,
  removeToken,
} from "../services/api";

// ==============================
// AUTH CONTEXT TYPE
// ==============================

type AuthContextType = {
  user: LoggedInUser | null;
  loading: boolean;
  refreshUser: () => Promise<void>;
  updateProfile: (
    username: string,
    email: string
  ) => Promise<void>;
  logout: () => Promise<void>;
};

// ==============================
// CREATE AUTH CONTEXT
// ==============================

const AuthContext = createContext<AuthContextType | undefined>(
  undefined
);

type AuthProviderProps = {
  children: ReactNode;
};

// ==============================
// AUTH PROVIDER
// ==============================

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<LoggedInUser | null>(null);
  const [loading, setLoading] = useState(true);

  // ==============================
  // LOAD CURRENT USER
  // ==============================

  const refreshUser = useCallback(async () => {
    try {
      const currentUser = await getCurrentUser();

      setUser(currentUser);
    } catch (error) {
      console.error("Failed to load current user:", error);
      setUser(null);
    }
  }, []);

  // ==============================
  // UPDATE USER PROFILE
  // ==============================

  const updateProfile = useCallback(
    async (username: string, email: string) => {
      try {
        const cleanUsername = username.trim();
        const cleanEmail = email.trim().toLowerCase();

        if (!cleanUsername || !cleanEmail) {
          throw new Error("Username and email are required.");
        }

        // Update profile in backend
        const updatedUser = await updateCurrentUser({
          username: cleanUsername,
          email: cleanEmail,
        });

        // Update global user state
        setUser(updatedUser);
      } catch (error) {
        console.error("Profile update failed:", error);
        throw error;
      }
    },
    []
  );

  // ==============================
  // LOGOUT
  // ==============================

  const logout = useCallback(async () => {
    try {
      await removeToken();
      setUser(null);
    } catch (error) {
      console.error("Logout failed:", error);
      throw error;
    }
  }, []);

  // ==============================
  // INITIALIZE AUTHENTICATION
  // ==============================

  useEffect(() => {
    let isMounted = true;

    const initializeAuth = async () => {
      try {
        const currentUser = await getCurrentUser();

        if (isMounted) {
          setUser(currentUser);
        }
      } catch (error) {
        console.error("Authentication initialization failed:", error);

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

  // ==============================
  // PROVIDER
  // ==============================

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        refreshUser,
        updateProfile,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// ==============================
// CUSTOM AUTH HOOK
// ==============================

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used inside AuthProvider"
    );
  }

  return context;
}
