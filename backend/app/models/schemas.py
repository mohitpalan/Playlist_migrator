from pydantic import BaseModel
from typing import Optional
from enum import Enum


class Platform(str, Enum):
    SPOTIFY = "spotify"
    YOUTUBE = "youtube"


class Track(BaseModel):
    """Represents a single track/song."""
    id: str
    name: str
    artist: str
    album: Optional[str] = None
    duration_ms: Optional[int] = None
    platform: Platform
    

class Playlist(BaseModel):
    """Represents a playlist."""
    id: str
    name: str
    description: Optional[str] = None
    image_url: Optional[str] = None
    track_count: int
    owner: Optional[str] = None
    platform: Platform


class MigrationRequest(BaseModel):
    """Request to migrate a playlist."""
    source_platform: Platform
    destination_platform: Platform
    playlist_id: str
    new_playlist_name: Optional[str] = None


class MatchResult(BaseModel):
    """Result of matching a single track."""
    source_track: Track
    matched_track: Optional[Track] = None
    match_score: float = 0.0
    success: bool = False
    error_message: Optional[str] = None


class MigrationStatus(str, Enum):
    PENDING = "pending"
    IN_PROGRESS = "in_progress"
    COMPLETED = "completed"
    FAILED = "failed"


class MigrationResult(BaseModel):
    """Result of a playlist migration."""
    status: MigrationStatus
    source_playlist: Playlist
    destination_playlist_id: Optional[str] = None
    destination_playlist_url: Optional[str] = None
    total_tracks: int
    successful_matches: int
    failed_matches: int
    match_results: list[MatchResult] = []
    error_message: Optional[str] = None


class SpotifyTokens(BaseModel):
    """Spotify OAuth tokens."""
    access_token: str
    refresh_token: Optional[str] = None
    expires_in: int
    token_type: str = "Bearer"


class YouTubeTokens(BaseModel):
    """YouTube OAuth tokens."""
    access_token: str
    refresh_token: Optional[str] = None
    expires_in: int
    token_type: str = "Bearer"


class AuthStatus(BaseModel):
    """Authentication status for both platforms."""
    spotify_connected: bool = False
    youtube_connected: bool = False
    spotify_user: Optional[str] = None
    youtube_user: Optional[str] = None

