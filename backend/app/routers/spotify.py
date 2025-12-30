from fastapi import APIRouter, HTTPException, Header
from app.services.spotify_service import SpotifyService
from app.models.schemas import Playlist, Track

router = APIRouter(prefix="/spotify", tags=["Spotify"])


def get_spotify_service(authorization: str) -> SpotifyService:
    """Extract token from Authorization header and create service."""
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Missing or invalid authorization header")
    
    token = authorization.replace("Bearer ", "")
    return SpotifyService(access_token=token)


@router.get("/playlists", response_model=list[Playlist])
async def get_playlists(authorization: str = Header(...)):
    """Get user's Spotify playlists."""
    try:
        service = get_spotify_service(authorization)
        playlists = service.get_playlists()
        return playlists
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.get("/playlists/{playlist_id}", response_model=Playlist)
async def get_playlist(playlist_id: str, authorization: str = Header(...)):
    """Get a specific playlist."""
    try:
        service = get_spotify_service(authorization)
        playlist = service.get_playlist(playlist_id)
        return playlist
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.get("/playlists/{playlist_id}/tracks", response_model=list[Track])
async def get_playlist_tracks(playlist_id: str, authorization: str = Header(...)):
    """Get all tracks from a playlist."""
    try:
        service = get_spotify_service(authorization)
        tracks = service.get_playlist_tracks(playlist_id)
        return tracks
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.get("/me")
async def get_current_user(authorization: str = Header(...)):
    """Get current user profile."""
    try:
        service = get_spotify_service(authorization)
        user = service.get_current_user()
        return {
            "id": user["id"],
            "display_name": user.get("display_name", user["id"]),
            "email": user.get("email"),
            "image_url": user["images"][0]["url"] if user.get("images") else None
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

