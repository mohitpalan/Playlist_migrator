from fastapi import APIRouter, HTTPException, Header
from pydantic import BaseModel
from typing import Optional
import json
from app.services.spotify_service import SpotifyService
from app.services.youtube_service import YouTubeService
from app.services.matcher import SongMatcher
from app.models.schemas import (
    Platform, 
    MigrationRequest, 
    MigrationResult, 
    MigrationStatus,
    MatchResult
)

router = APIRouter(prefix="/migrate", tags=["Migration"])


class MigrateRequest(BaseModel):
    source_platform: Platform
    destination_platform: Platform
    playlist_id: str
    new_playlist_name: Optional[str] = None


@router.post("/", response_model=MigrationResult)
async def migrate_playlist(
    request: MigrateRequest,
    spotify_token: str = Header(None, alias="X-Spotify-Token"),
    youtube_auth: str = Header(None, alias="X-YouTube-Auth")
):
    """
    Migrate a playlist from one platform to another.
    
    This endpoint:
    1. Fetches all tracks from the source playlist
    2. Searches for each track on the destination platform
    3. Creates a new playlist on the destination
    4. Adds matched tracks to the new playlist
    5. Returns a report of successful and failed matches
    """
    
    # Validate we have the required tokens
    if request.source_platform == Platform.SPOTIFY and not spotify_token:
        raise HTTPException(status_code=401, detail="Spotify token required for source")
    
    if request.destination_platform == Platform.SPOTIFY and not spotify_token:
        raise HTTPException(status_code=401, detail="Spotify token required for destination")
    
    if request.source_platform == Platform.YOUTUBE and not youtube_auth:
        raise HTTPException(status_code=401, detail="YouTube auth required for source")
    
    if request.destination_platform == Platform.YOUTUBE and not youtube_auth:
        raise HTTPException(status_code=401, detail="YouTube auth required for destination")
    
    # Initialize services
    spotify_service = None
    youtube_service = None
    
    if spotify_token:
        spotify_service = SpotifyService(access_token=spotify_token)
    
    if youtube_auth:
        try:
            credentials = json.loads(youtube_auth)
            youtube_service = YouTubeService(credentials=credentials)
        except json.JSONDecodeError:
            raise HTTPException(status_code=401, detail="Invalid YouTube auth format")
    
    try:
        # Step 1: Get source playlist info and tracks
        if request.source_platform == Platform.SPOTIFY:
            source_playlist = spotify_service.get_playlist(request.playlist_id)
            source_tracks = spotify_service.get_playlist_tracks(request.playlist_id)
        else:
            # YouTube source
            source_tracks = youtube_service.get_playlist_tracks(request.playlist_id)
            from app.models.schemas import Playlist
            source_playlist = Playlist(
                id=request.playlist_id,
                name=request.new_playlist_name or 'Migrated Playlist',
                description='',
                image_url=None,
                track_count=len(source_tracks),
                owner=None,
                platform=Platform.YOUTUBE
            )
        
        if not source_tracks:
            raise HTTPException(status_code=400, detail="No tracks found in source playlist")
        
        # Step 2: Match tracks on destination platform
        matcher = SongMatcher(
            spotify_service=spotify_service,
            youtube_service=youtube_service
        )
        
        match_results: list[MatchResult] = []
        matched_ids = []
        
        for track in source_tracks:
            result = matcher.match_track(track, request.destination_platform)
            match_results.append(result)
            
            if result.success and result.matched_track:
                matched_ids.append(result.matched_track.id)
        
        # Step 3: Create destination playlist and add tracks
        playlist_name = request.new_playlist_name or f"{source_playlist.name} (Migrated)"
        playlist_description = f"Migrated from {request.source_platform.value}"
        
        destination_playlist_id = None
        destination_playlist_url = None
        
        if request.destination_platform == Platform.YOUTUBE:
            destination_playlist_id = youtube_service.create_playlist(
                title=playlist_name,
                description=playlist_description
            )
            
            if matched_ids:
                youtube_service.add_tracks_to_playlist(destination_playlist_id, matched_ids)
            
            destination_playlist_url = f"https://music.youtube.com/playlist?list={destination_playlist_id}"
        
        else:
            # Spotify destination - would need playlist creation API
            # For now, we'll just return the match results
            raise HTTPException(
                status_code=501, 
                detail="Spotify as destination not yet implemented"
            )
        
        # Step 4: Build and return result
        successful = sum(1 for r in match_results if r.success)
        failed = sum(1 for r in match_results if not r.success)
        
        return MigrationResult(
            status=MigrationStatus.COMPLETED,
            source_playlist=source_playlist,
            destination_playlist_id=destination_playlist_id,
            destination_playlist_url=destination_playlist_url,
            total_tracks=len(source_tracks),
            successful_matches=successful,
            failed_matches=failed,
            match_results=match_results
        )
        
    except HTTPException:
        raise
    except Exception as e:
        return MigrationResult(
            status=MigrationStatus.FAILED,
            source_playlist=None,
            total_tracks=0,
            successful_matches=0,
            failed_matches=0,
            error_message=str(e)
        )


@router.post("/preview")
async def preview_migration(
    request: MigrateRequest,
    spotify_token: str = Header(None, alias="X-Spotify-Token"),
    youtube_auth: str = Header(None, alias="X-YouTube-Auth")
):
    """
    Preview migration without creating the playlist.
    
    Returns match results for review before actual migration.
    """
    # Similar to migrate, but without creating the destination playlist
    
    if request.source_platform == Platform.SPOTIFY and not spotify_token:
        raise HTTPException(status_code=401, detail="Spotify token required")
    
    if request.destination_platform == Platform.YOUTUBE and not youtube_auth:
        raise HTTPException(status_code=401, detail="YouTube auth required")
    
    spotify_service = None
    youtube_service = None
    
    if spotify_token:
        spotify_service = SpotifyService(access_token=spotify_token)
    
    if youtube_auth:
        try:
            credentials = json.loads(youtube_auth)
            youtube_service = YouTubeService(credentials=credentials)
        except json.JSONDecodeError:
            raise HTTPException(status_code=401, detail="Invalid YouTube auth format")
    
    try:
        # Get source tracks
        if request.source_platform == Platform.SPOTIFY:
            source_tracks = spotify_service.get_playlist_tracks(request.playlist_id)
        else:
            source_tracks = youtube_service.get_playlist_tracks(request.playlist_id)
        
        # Match tracks
        matcher = SongMatcher(
            spotify_service=spotify_service,
            youtube_service=youtube_service
        )
        
        match_results = []
        for track in source_tracks:
            result = matcher.match_track(track, request.destination_platform)
            match_results.append(result)
        
        successful = sum(1 for r in match_results if r.success)
        
        return {
            "total_tracks": len(source_tracks),
            "expected_matches": successful,
            "expected_failures": len(source_tracks) - successful,
            "match_results": match_results
        }
        
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

