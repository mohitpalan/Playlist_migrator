from fastapi import APIRouter, HTTPException, Header
import json
from app.services.youtube_service import YouTubeService
from app.models.schemas import Playlist, Track

router = APIRouter(prefix="/youtube", tags=["YouTube Music"])


def get_youtube_service(authorization: str) -> YouTubeService:
    """Extract auth from Authorization header and create service."""
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Missing or invalid authorization header")
    
    # The authorization header contains the ytmusic auth JSON
    auth_data = authorization.replace("Bearer ", "")
    
    try:
        credentials = json.loads(auth_data)
    except json.JSONDecodeError:
        raise HTTPException(status_code=401, detail="Invalid authorization format")
    
    return YouTubeService(credentials=credentials)


@router.get("/playlists", response_model=list[Playlist])
async def get_playlists(authorization: str = Header(...)):
    """Get user's YouTube Music playlists."""
    try:
        service = get_youtube_service(authorization)
        playlists = service.get_playlists()
        return playlists
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.get("/playlists/{playlist_id}/tracks", response_model=list[Track])
async def get_playlist_tracks(playlist_id: str, authorization: str = Header(...)):
    """Get all tracks from a playlist."""
    try:
        service = get_youtube_service(authorization)
        tracks = service.get_playlist_tracks(playlist_id)
        return tracks
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/playlists")
async def create_playlist(
    title: str,
    description: str = "",
    authorization: str = Header(...)
):
    """Create a new playlist."""
    try:
        service = get_youtube_service(authorization)
        playlist_id = service.create_playlist(title, description)
        return {
            "playlist_id": playlist_id,
            "url": f"https://music.youtube.com/playlist?list={playlist_id}"
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

