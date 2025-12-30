from fastapi import APIRouter, HTTPException, Query
from fastapi.responses import RedirectResponse
from app.services.spotify_service import SpotifyService
from app.services.youtube_service import YouTubeService
from app.config import settings

router = APIRouter(prefix="/auth", tags=["Authentication"])


# ============== Spotify Auth ==============

@router.get("/spotify/login")
async def spotify_login():
    """Initiate Spotify OAuth flow."""
    auth_url = SpotifyService.get_auth_url()
    return {"auth_url": auth_url}


@router.get("/spotify/callback")
async def spotify_callback(code: str = Query(...), error: str = Query(None)):
    """Handle Spotify OAuth callback."""
    if error:
        raise HTTPException(status_code=400, detail=f"Spotify auth error: {error}")
    
    try:
        token_info = SpotifyService.exchange_code(code)
        
        # Return tokens to be stored by frontend
        return {
            "access_token": token_info["access_token"],
            "refresh_token": token_info.get("refresh_token"),
            "expires_in": token_info.get("expires_in", 3600),
            "token_type": "Bearer"
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Failed to exchange code: {str(e)}")


@router.post("/spotify/refresh")
async def spotify_refresh(refresh_token: str):
    """Refresh Spotify access token."""
    try:
        token_info = SpotifyService.refresh_token(refresh_token)
        return {
            "access_token": token_info["access_token"],
            "refresh_token": token_info.get("refresh_token", refresh_token),
            "expires_in": token_info.get("expires_in", 3600),
            "token_type": "Bearer"
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Failed to refresh token: {str(e)}")


# ============== YouTube Auth ==============

@router.get("/youtube/login")
async def youtube_login():
    """Initiate YouTube OAuth flow."""
    auth_url, state = YouTubeService.get_auth_url()
    return {"auth_url": auth_url, "state": state}


@router.get("/youtube/callback")
async def youtube_callback(code: str = Query(...), error: str = Query(None)):
    """Handle YouTube OAuth callback."""
    if error:
        raise HTTPException(status_code=400, detail=f"YouTube auth error: {error}")
    
    try:
        tokens = YouTubeService.exchange_code(code)
        ytmusic_auth = YouTubeService.create_ytmusic_auth(tokens)
        
        return {
            "access_token": tokens["access_token"],
            "refresh_token": tokens.get("refresh_token"),
            "ytmusic_auth": ytmusic_auth,
            "token_type": "Bearer"
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Failed to exchange code: {str(e)}")


# ============== Auth Status ==============

@router.get("/status")
async def auth_status(
    spotify_token: str = Query(None),
    youtube_token: str = Query(None)
):
    """Check authentication status for both platforms."""
    status = {
        "spotify_connected": False,
        "youtube_connected": False,
        "spotify_user": None,
        "youtube_user": None
    }
    
    # Check Spotify
    if spotify_token:
        try:
            spotify_service = SpotifyService(access_token=spotify_token)
            user = spotify_service.get_current_user()
            status["spotify_connected"] = True
            status["spotify_user"] = user.get("display_name", user.get("id"))
        except Exception:
            pass
    
    # Note: YouTube Music API doesn't have a simple "get current user" endpoint
    # We'll assume valid if token is present
    if youtube_token:
        status["youtube_connected"] = True
        status["youtube_user"] = "Connected"
    
    return status

