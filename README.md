# Playlist Migrator

A web application to seamlessly migrate playlists between Spotify and YouTube Music.

## Features

- **OAuth Authentication**: Secure login with both Spotify and YouTube Music
- **Smart Song Matching**: Fuzzy matching algorithm finds songs even with slight naming differences
- **Detailed Reports**: See exactly which songs transferred and which ones couldn't be found
- **Beautiful UI**: Modern, responsive interface with smooth animations

## Tech Stack

- **Backend**: Python 3.11+, FastAPI, spotipy, ytmusicapi
- **Frontend**: Next.js 14, TypeScript, Tailwind CSS
- **Song Matching**: rapidfuzz for fuzzy string matching

## Project Structure

```
├── backend/
│   ├── app/
│   │   ├── main.py           # FastAPI application
│   │   ├── config.py         # Environment configuration
│   │   ├── routers/          # API endpoints
│   │   │   ├── auth.py       # OAuth flows
│   │   │   ├── spotify.py    # Spotify operations
│   │   │   ├── youtube.py    # YouTube Music operations
│   │   │   └── migrate.py    # Migration logic
│   │   ├── services/         # Business logic
│   │   │   ├── spotify_service.py
│   │   │   ├── youtube_service.py
│   │   │   └── matcher.py    # Song matching algorithm
│   │   └── models/
│   │       └── schemas.py    # Pydantic models
│   └── requirements.txt
│
└── frontend/
    └── src/
        ├── app/              # Next.js App Router pages
        ├── components/       # React components
        └── lib/              # Utilities and API client
```

## Setup

### Prerequisites

1. **Spotify Developer Account**
   - Go to [developer.spotify.com/dashboard](https://developer.spotify.com/dashboard)
   - Create a new app
   - Get your Client ID and Client Secret
   - Add `http://localhost:3000/auth/spotify/callback` to Redirect URIs

2. **Google Cloud Console**
   - Go to [console.cloud.google.com](https://console.cloud.google.com)
   - Create a new project
   - Enable the YouTube Data API v3
   - Create OAuth 2.0 credentials (Web application)
   - Add `http://localhost:3000/auth/youtube/callback` to Authorized redirect URIs

### Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Copy environment file and fill in your credentials
cp env.example .env

# Run the server
uvicorn app.main:app --reload --port 8000
```

### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Copy environment file
cp env.local.example .env.local

# Run the development server
npm run dev
```

### Environment Variables

**Backend (.env)**:
```
SPOTIFY_CLIENT_ID=your_spotify_client_id
SPOTIFY_CLIENT_SECRET=your_spotify_client_secret
SPOTIFY_REDIRECT_URI=http://localhost:3000/auth/spotify/callback

GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GOOGLE_REDIRECT_URI=http://localhost:3000/auth/youtube/callback

FRONTEND_URL=http://localhost:3000
BACKEND_URL=http://localhost:8000
SECRET_KEY=your-secret-key
```

**Frontend (.env.local)**:
```
NEXT_PUBLIC_API_URL=http://localhost:8000
```

## Usage

1. Open [http://localhost:3000](http://localhost:3000)
2. Connect your Spotify account
3. Connect your YouTube Music account
4. Select a playlist to migrate
5. Confirm and start the migration
6. View the report showing successful and failed song matches

## How Song Matching Works

The app uses a fuzzy matching algorithm to find songs across platforms:

1. For each song in the source playlist, it searches the destination platform
2. It compares track names (60% weight) and artist names (40% weight)
3. Strings are normalized to remove common suffixes like "(Official Video)", "(Remastered)", etc.
4. A match score above 75% is considered successful
5. Songs below the threshold are reported as "not found"

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/auth/spotify/login` | Get Spotify OAuth URL |
| GET | `/auth/spotify/callback` | Handle Spotify OAuth callback |
| GET | `/auth/youtube/login` | Get YouTube OAuth URL |
| GET | `/auth/youtube/callback` | Handle YouTube OAuth callback |
| GET | `/spotify/playlists` | Get user's Spotify playlists |
| GET | `/spotify/playlists/{id}/tracks` | Get playlist tracks |
| POST | `/migrate/` | Migrate a playlist |
| POST | `/migrate/preview` | Preview migration without creating playlist |

## Known Limitations

- Currently only supports Spotify → YouTube Music migration
- YouTube Music API is unofficial (via ytmusicapi library)
- Some songs may not match due to licensing differences between platforms
- Large playlists may take a few minutes to process

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

MIT License - feel free to use this project for personal or commercial purposes.

