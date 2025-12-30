import spotipy
from spotipy.oauth2 import SpotifyOAuth
from typing import Optional
from app.config import settings
from app.models.schemas import Playlist, Track, Platform


class SpotifyService:
    """Service for interacting with Spotify API."""
    
    def __init__(self, access_token: Optional[str] = None):
        self.access_token = access_token
        self._client: Optional[spotipy.Spotify] = None
    
    @property
    def client(self) -> spotipy.Spotify:
        """Get or create Spotify client."""
        if self._client is None:
            if self.access_token:
                self._client = spotipy.Spotify(auth=self.access_token)
            else:
                raise ValueError("No access token provided")
        return self._client
    
    @staticmethod
    def get_oauth() -> SpotifyOAuth:
        """Get Spotify OAuth handler."""
        return SpotifyOAuth(
            client_id=settings.SPOTIFY_CLIENT_ID,
            client_secret=settings.SPOTIFY_CLIENT_SECRET,
            redirect_uri=settings.SPOTIFY_REDIRECT_URI,
            scope=settings.SPOTIFY_SCOPES,
            show_dialog=True
        )
    
    @staticmethod
    def get_auth_url() -> str:
        """Get Spotify authorization URL."""
        oauth = SpotifyService.get_oauth()
        return oauth.get_authorize_url()
    
    @staticmethod
    def exchange_code(code: str) -> dict:
        """Exchange authorization code for tokens."""
        oauth = SpotifyService.get_oauth()
        token_info = oauth.get_access_token(code, as_dict=True)
        return token_info
    
    @staticmethod
    def refresh_token(refresh_token: str) -> dict:
        """Refresh access token."""
        oauth = SpotifyService.get_oauth()
        token_info = oauth.refresh_access_token(refresh_token)
        return token_info
    
    def get_current_user(self) -> dict:
        """Get current user profile."""
        return self.client.current_user()
    
    def get_playlists(self, limit: int = 50) -> list[Playlist]:
        """Get user's playlists."""
        playlists = []
        offset = 0
        
        while True:
            response = self.client.current_user_playlists(limit=limit, offset=offset)
            items = response.get("items", [])
            
            if not items:
                break
            
            for item in items:
                playlists.append(Playlist(
                    id=item["id"],
                    name=item["name"],
                    description=item.get("description"),
                    image_url=item["images"][0]["url"] if item.get("images") else None,
                    track_count=item["tracks"]["total"],
                    owner=item["owner"]["display_name"],
                    platform=Platform.SPOTIFY
                ))
            
            if not response.get("next"):
                break
            
            offset += limit
        
        return playlists
    
    def get_playlist_tracks(self, playlist_id: str) -> list[Track]:
        """Get all tracks from a playlist."""
        tracks = []
        offset = 0
        limit = 100
        
        while True:
            response = self.client.playlist_tracks(
                playlist_id,
                limit=limit,
                offset=offset,
                fields="items(track(id,name,artists,album,duration_ms)),next"
            )
            
            items = response.get("items", [])
            
            if not items:
                break
            
            for item in items:
                track_data = item.get("track")
                if track_data and track_data.get("id"):  # Skip local files
                    artists = ", ".join([a["name"] for a in track_data.get("artists", [])])
                    tracks.append(Track(
                        id=track_data["id"],
                        name=track_data["name"],
                        artist=artists,
                        album=track_data.get("album", {}).get("name"),
                        duration_ms=track_data.get("duration_ms"),
                        platform=Platform.SPOTIFY
                    ))
            
            if not response.get("next"):
                break
            
            offset += limit
        
        return tracks
    
    def get_playlist(self, playlist_id: str) -> Playlist:
        """Get playlist details."""
        response = self.client.playlist(playlist_id, fields="id,name,description,images,tracks.total,owner.display_name")
        return Playlist(
            id=response["id"],
            name=response["name"],
            description=response.get("description"),
            image_url=response["images"][0]["url"] if response.get("images") else None,
            track_count=response["tracks"]["total"],
            owner=response["owner"]["display_name"],
            platform=Platform.SPOTIFY
        )
    
    def search_track(self, query: str) -> list[Track]:
        """Search for tracks."""
        response = self.client.search(q=query, type="track", limit=5)
        tracks = []
        
        for item in response.get("tracks", {}).get("items", []):
            artists = ", ".join([a["name"] for a in item.get("artists", [])])
            tracks.append(Track(
                id=item["id"],
                name=item["name"],
                artist=artists,
                album=item.get("album", {}).get("name"),
                duration_ms=item.get("duration_ms"),
                platform=Platform.SPOTIFY
            ))
        
        return tracks

