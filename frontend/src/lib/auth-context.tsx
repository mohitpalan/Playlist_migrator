'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface AuthState {
  spotifyToken: string | null;
  spotifyUser: { display_name: string; image_url?: string } | null;
  youtubeAuth: object | null;
  youtubeConnected: boolean;
}

interface AuthContextType extends AuthState {
  setSpotifyAuth: (token: string, user: { display_name: string; image_url?: string }) => void;
  setYouTubeAuth: (auth: object) => void;
  clearSpotifyAuth: () => void;
  clearYouTubeAuth: () => void;
  clearAllAuth: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [authState, setAuthState] = useState<AuthState>({
    spotifyToken: null,
    spotifyUser: null,
    youtubeAuth: null,
    youtubeConnected: false,
  });

  // Load from localStorage on mount
  useEffect(() => {
    const savedSpotifyToken = localStorage.getItem('spotify_token');
    const savedSpotifyUser = localStorage.getItem('spotify_user');
    const savedYoutubeAuth = localStorage.getItem('youtube_auth');

    setAuthState({
      spotifyToken: savedSpotifyToken,
      spotifyUser: savedSpotifyUser ? JSON.parse(savedSpotifyUser) : null,
      youtubeAuth: savedYoutubeAuth ? JSON.parse(savedYoutubeAuth) : null,
      youtubeConnected: !!savedYoutubeAuth,
    });
  }, []);

  const setSpotifyAuth = (token: string, user: { display_name: string; image_url?: string }) => {
    localStorage.setItem('spotify_token', token);
    localStorage.setItem('spotify_user', JSON.stringify(user));
    setAuthState((prev) => ({
      ...prev,
      spotifyToken: token,
      spotifyUser: user,
    }));
  };

  const setYouTubeAuth = (auth: object) => {
    localStorage.setItem('youtube_auth', JSON.stringify(auth));
    setAuthState((prev) => ({
      ...prev,
      youtubeAuth: auth,
      youtubeConnected: true,
    }));
  };

  const clearSpotifyAuth = () => {
    localStorage.removeItem('spotify_token');
    localStorage.removeItem('spotify_user');
    setAuthState((prev) => ({
      ...prev,
      spotifyToken: null,
      spotifyUser: null,
    }));
  };

  const clearYouTubeAuth = () => {
    localStorage.removeItem('youtube_auth');
    setAuthState((prev) => ({
      ...prev,
      youtubeAuth: null,
      youtubeConnected: false,
    }));
  };

  const clearAllAuth = () => {
    clearSpotifyAuth();
    clearYouTubeAuth();
  };

  return (
    <AuthContext.Provider
      value={{
        ...authState,
        setSpotifyAuth,
        setYouTubeAuth,
        clearSpotifyAuth,
        clearYouTubeAuth,
        clearAllAuth,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

