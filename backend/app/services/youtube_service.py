from ytmusicapi import YTMusic
from google_auth_oauthlib.flow import Flow
from google.oauth2.credentials import Credentials
from typing import Optional
import json
import os
from app.config import settings
from app.models.schemas import Playlist, Track, Platform


class YouTubeService:
    """Service for interacting with YouTube Music API."""
    
    def __init__(self, credentials: Optional[dict] = None):
        self.credentials = credentials
        self._client: Optional[YTMusic] = None
    
    @property
    def client(self) -> YTMusic:
        """Get or create YouTube Music client."""
        if self._client is None:
            if self.credentials:
                # Create YTMusic client with OAuth credentials
                self._client = YTMusic(auth=json.dumps(self.credentials))
            else:
                raise ValueError("No credentials provided")
        return self._client
    
    @staticmethod
    def get_oauth_flow() -> Flow:
        """Get Google OAuth flow."""
        client_config = {
            "web": {
                "client_id": settings.GOOGLE_CLIENT_ID,
                "client_secret": settings.GOOGLE_CLIENT_SECRET,
                "auth_uri": "https://accounts.google.com/o/oauth2/auth",
                "token_uri": "https://oauth2.googleapis.com/token",
                "redirect_uris": [settings.GOOGLE_REDIRECT_URI]
            }
        }
        
        flow = Flow.from_client_config(
            client_config,
            scopes=settings.YOUTUBE_SCOPES,
            redirect_uri=settings.GOOGLE_REDIRECT_URI
        )
        return flow
    
    @staticmethod
    def get_auth_url() -> tuple[str, str]:
        """Get YouTube authorization URL and state."""
        flow = YouTubeService.get_oauth_flow()
        auth_url, state = flow.authorization_url(
            access_type="offline",
            include_granted_scopes="true",
            prompt="consent"
        )
        return auth_url, state
    
    @staticmethod
    def exchange_code(code: str) -> dict:
        """Exchange authorization code for tokens."""
        flow = YouTubeService.get_oauth_flow()
        flow.fetch_token(code=code)
        credentials = flow.credentials
        
        return {
            "access_token": credentials.token,
            "refresh_token": credentials.refresh_token,
            "token_uri": credentials.token_uri,
            "client_id": credentials.client_id,
            "client_secret": credentials.client_secret,
            "scopes": list(credentials.scopes) if credentials.scopes else []
        }
    
    @staticmethod
    def create_ytmusic_auth(tokens: dict) -> dict:
        """Create auth format expected by ytmusicapi."""
        return {
            "access_token": tokens.get("access_token"),
            "refresh_token": tokens.get("refresh_token"),
            "scope": "https://www.googleapis.com/auth/youtube",
            "token_type": "Bearer",
            "expires_at": 0  # Will be refreshed automatically
        }
    
    def get_playlists(self) -> list[Playlist]:
        """Get user's playlists."""
        playlists = []
        
        try:
            library_playlists = self.client.get_library_playlists(limit=100)
            
            for item in library_playlists:
                playlists.append(Playlist(
                    id=item["playlistId"],
                    name=item["title"],
                    description=item.get("description"),
                    image_url=item["thumbnails"][0]["url"] if item.get("thumbnails") else None,
                    track_count=item.get("count", 0),
                    owner=None,
                    platform=Platform.YOUTUBE
                ))
        except Exception as e:
            print(f"Error fetching playlists: {e}")
        
        return playlists
    
    def get_playlist_tracks(self, playlist_id: str) -> list[Track]:
        """Get all tracks from a playlist."""
        tracks = []
        
        try:
            playlist = self.client.get_playlist(playlist_id, limit=None)
            
            for item in playlist.get("tracks", []):
                if item.get("videoId"):
                    artists = ", ".join([a["name"] for a in item.get("artists", [])])
                    tracks.append(Track(
                        id=item["videoId"],
                        name=item["title"],
                        artist=artists,
                        album=item.get("album", {}).get("name") if item.get("album") else None,
                        duration_ms=self._parse_duration(item.get("duration")),
                        platform=Platform.YOUTUBE
                    ))
        except Exception as e:
            print(f"Error fetching playlist tracks: {e}")
        
        return tracks
    
    def search_track(self, query: str) -> list[Track]:
        """Search for tracks on YouTube Music."""
        tracks = []
        
        try:
            results = self.client.search(query, filter="songs", limit=5)
            
            for item in results:
                if item.get("videoId"):
                    artists = ", ".join([a["name"] for a in item.get("artists", [])])
                    tracks.append(Track(
                        id=item["videoId"],
                        name=item["title"],
                        artist=artists,
                        album=item.get("album", {}).get("name") if item.get("album") else None,
                        duration_ms=self._parse_duration(item.get("duration")),
                        platform=Platform.YOUTUBE
                    ))
        except Exception as e:
            print(f"Error searching tracks: {e}")
        
        return tracks
    
    def create_playlist(self, title: str, description: str = "") -> str:
        """Create a new playlist and return its ID."""
        playlist_id = self.client.create_playlist(
            title=title,
            description=description,
            privacy_status="PRIVATE"
        )
        return playlist_id
    
    def add_tracks_to_playlist(self, playlist_id: str, video_ids: list[str]) -> bool:
        """Add tracks to a playlist."""
        try:
            if video_ids:
                self.client.add_playlist_items(playlist_id, video_ids)
            return True
        except Exception as e:
            print(f"Error adding tracks to playlist: {e}")
            return False
    
    @staticmethod
    def _parse_duration(duration_str: Optional[str]) -> Optional[int]:
        """Parse duration string (e.g., '3:45') to milliseconds."""
        if not duration_str:
            return None
        
        try:
            parts = duration_str.split(":")
            if len(parts) == 2:
                minutes, seconds = int(parts[0]), int(parts[1])
                return (minutes * 60 + seconds) * 1000
            elif len(parts) == 3:
                hours, minutes, seconds = int(parts[0]), int(parts[1]), int(parts[2])
                return (hours * 3600 + minutes * 60 + seconds) * 1000
        except ValueError:
            pass
        
        return None

