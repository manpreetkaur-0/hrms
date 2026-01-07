import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api, API_ENDPOINTS } from '@/shared/api';
import { AuthState, AuthUser, LoginCredentials, LoginResponse } from '@/shared/types';
import { useToast } from '@/hooks/use-toast';

interface AuthContextType extends AuthState {
  login: (credentials: LoginCredentials) => Promise<boolean>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export { AuthContext };

interface AuthProviderProps {
  children: React.ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [state, setState] = useState<AuthState>({
    user: null,
    token: null,
    isAuthenticated: false,
    isLoading: true,
  });
  const { toast } = useToast();

  const setAuthData = useCallback((user: AuthUser | null, token: string | null) => {
    setState({
      user,
      token,
      isAuthenticated: !!user && !!token,
      isLoading: false,
    });

    if (token) {
      localStorage.setItem('access_token', token);
    } else {
      localStorage.removeItem('access_token');
    }

    if (user) {
      localStorage.setItem('user', JSON.stringify(user));
    } else {
      localStorage.removeItem('user');
    }
  }, []);

  const refreshUser = useCallback(async () => {
    const token = localStorage.getItem('access_token');
    if (!token) {
      setState(prev => ({ ...prev, isLoading: false }));
      return;
    }

    try {
      const response = await api.get<AuthUser>(API_ENDPOINTS.AUTH.ME);
      setAuthData(response.data, token);
    } catch (error: any) {
      console.error('❌ Failed to refresh user data:', error);
      setAuthData(null, null);
    }
  }, [setAuthData]);

  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem('access_token');
      const storedUser = localStorage.getItem('user');

      if (token && storedUser) {
        try {
          const user = JSON.parse(storedUser) as AuthUser;
          setState({
            user,
            token,
            isAuthenticated: true,
            isLoading: false,
          });
          
          // Verify token is still valid
          refreshUser();
        } catch (error) {
          console.error('❌ Failed to parse stored auth data:', error);
          setAuthData(null, null);
        }
      } else {
        setState(prev => ({ ...prev, isLoading: false }));
      }
    };

    initAuth();
  }, [refreshUser, setAuthData]);

  const login = useCallback(async (credentials: LoginCredentials): Promise<boolean> => {
    try {
      setState(prev => ({ ...prev, isLoading: true }));
      
      // Step 1: Login to get token
      const loginResponse = await api.post<LoginResponse>(API_ENDPOINTS.AUTH.LOGIN, credentials);
      const { accessToken } = loginResponse.data;
      
      if (!accessToken) {
        throw new Error('No access token received from server');
      }
      
      // Step 2: Get user profile using the token
      localStorage.setItem('access_token', accessToken); // Set token first for the next request
      
      const userResponse = await api.get<AuthUser>(API_ENDPOINTS.AUTH.ME);
      const user = userResponse.data;
      
      if (!user || !user.email) {
        throw new Error('Invalid user data received from server');
      }
      
      // Step 3: Set auth data
      setAuthData(user, accessToken);
      
      toast({
        title: 'Welcome back!',
        description: `Logged in as ${user.email}`,
      });
      
      return true;
      
    } catch (error: any) {
      console.error('❌ Login failed:', error);
      setState(prev => ({ ...prev, isLoading: false }));
      
      // Clear any partial auth data
      localStorage.removeItem('access_token');
      localStorage.removeItem('user');
      
      let errorMessage = 'Login failed';
      
      if (error.response) {
        // Server responded with error status
        const status = error.response.status;
        const data = error.response.data;
        
        if (status === 401) {
          errorMessage = 'Invalid email or password';
        } else if (status === 400) {
          errorMessage = data.message || 'Invalid request data';
        } else if (status === 500) {
          errorMessage = 'Server error. Please try again later.';
        } else {
          errorMessage = data.message || `Server error (${status})`;
        }
      } else if (error.request) {
        // Network error
        errorMessage = 'Network error. Please check your connection.';
      } else if (error.message) {
        // Other error
        errorMessage = error.message;
      }
      
      toast({
        title: 'Login failed',
        description: errorMessage,
        variant: 'destructive',
      });
      
      return false;
    }
  }, [setAuthData, toast]);

  const logout = useCallback(() => {
    setAuthData(null, null);
    toast({
      title: 'Logged out',
      description: 'You have been logged out successfully',
    });
  }, [setAuthData, toast]);

  return (
    <AuthContext.Provider
      value={{
        ...state,
        login,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
