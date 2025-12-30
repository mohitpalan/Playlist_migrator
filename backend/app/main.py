from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.routers import auth, spotify, youtube, migrate

app = FastAPI(
    title="Playlist Migrator API",
    description="API for migrating playlists between Spotify and YouTube Music",
    version="1.0.0"
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        settings.FRONTEND_URL,
        "http://localhost:3000",
        "http://127.0.0.1:3000"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth.router)
app.include_router(spotify.router)
app.include_router(youtube.router)
app.include_router(migrate.router)


@app.get("/")
async def root():
    """Health check endpoint."""
    return {
        "status": "ok",
        "message": "Playlist Migrator API",
        "version": "1.0.0"
    }


@app.get("/health")
async def health_check():
    """Detailed health check."""
    return {
        "status": "healthy",
        "spotify_configured": bool(settings.SPOTIFY_CLIENT_ID),
        "youtube_configured": bool(settings.GOOGLE_CLIENT_ID)
    }

