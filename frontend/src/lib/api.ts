import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Types
export interface Playlist {
  id: string;
  name: string;
  description?: string;
  image_url?: string;
  track_count: number;
  owner?: string;
  platform: 'spotify' | 'youtube';
}

export interface Track {
  id: string;
  name: string;
  artist: string;
  album?: string;
  duration_ms?: number;
  platform: 'spotify' | 'youtube';
}

export interface MatchResult {
  source_track: Track;
  matched_track?: Track;
  match_score: number;
  success: boolean;
  error_message?: string;
}

export interface MigrationResult {
  status: 'pending' | 'in_progress' | 'completed' | 'failed';
  source_playlist: Playlist;
  destination_playlist_id?: string;
  destination_playlist_url?: string;
  total_tracks: number;
  successful_matches: number;
  failed_matches: number;
  match_results: MatchResult[];
  error_message?: string;
}

// Auth functions
export async function getSpotifyLoginUrl(): Promise<string> {
  const response = await api.get('/auth/spotify/login');
  return response.data.auth_url;
}

export async function getYouTubeLoginUrl(): Promise<string> {
  const response = await api.get('/auth/youtube/login');
  return response.data.auth_url;
}

export async function exchangeSpotifyCode(code: string) {
  const response = await api.get(`/auth/spotify/callback?code=${code}`);
  return response.data;
}

export async function exchangeYouTubeCode(code: string) {
  const response = await api.get(`/auth/youtube/callback?code=${code}`);
  return response.data;
}

// Spotify functions
export async function getSpotifyPlaylists(token: string): Promise<Playlist[]> {
  const response = await api.get('/spotify/playlists', {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
}

export async function getSpotifyUser(token: string) {
  const response = await api.get('/spotify/me', {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
}

// YouTube functions
export async function getYouTubePlaylists(auth: object): Promise<Playlist[]> {
  const response = await api.get('/youtube/playlists', {
    headers: { Authorization: `Bearer ${JSON.stringify(auth)}` },
  });
  return response.data;
}

// Migration functions
export async function migratePlaylist(
  sourcePlatform: 'spotify' | 'youtube',
  destinationPlatform: 'spotify' | 'youtube',
  playlistId: string,
  spotifyToken?: string,
  youtubeAuth?: object,
  newPlaylistName?: string
): Promise<MigrationResult> {
  const headers: Record<string, string> = {};
  
  if (spotifyToken) {
    headers['X-Spotify-Token'] = spotifyToken;
  }
  if (youtubeAuth) {
    headers['X-YouTube-Auth'] = JSON.stringify(youtubeAuth);
  }
  
  const response = await api.post(
    '/migrate/',
    {
      source_platform: sourcePlatform,
      destination_platform: destinationPlatform,
      playlist_id: playlistId,
      new_playlist_name: newPlaylistName,
    },
    { headers }
  );
  
  return response.data;
}

export async function previewMigration(
  sourcePlatform: 'spotify' | 'youtube',
  destinationPlatform: 'spotify' | 'youtube',
  playlistId: string,
  spotifyToken?: string,
  youtubeAuth?: object
) {
  const headers: Record<string, string> = {};
  
  if (spotifyToken) {
    headers['X-Spotify-Token'] = spotifyToken;
  }
  if (youtubeAuth) {
    headers['X-YouTube-Auth'] = JSON.stringify(youtubeAuth);
  }
  
  const response = await api.post(
    '/migrate/preview',
    {
      source_platform: sourcePlatform,
      destination_platform: destinationPlatform,
      playlist_id: playlistId,
    },
    { headers }
  );
  
  return response.data;
}

