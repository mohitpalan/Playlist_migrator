from rapidfuzz import fuzz
from typing import Optional
from app.models.schemas import Track, MatchResult, Platform
from app.services.youtube_service import YouTubeService
from app.services.spotify_service import SpotifyService


class SongMatcher:
    """Service for matching songs across music platforms."""
    
    # Minimum score threshold for accepting a match
    MATCH_THRESHOLD = 75
    
    def __init__(
        self, 
        spotify_service: Optional[SpotifyService] = None,
        youtube_service: Optional[YouTubeService] = None
    ):
        self.spotify_service = spotify_service
        self.youtube_service = youtube_service
    
    def match_track(self, source_track: Track, destination: Platform) -> MatchResult:
        """
        Find a matching track on the destination platform.
        
        Uses fuzzy string matching to compare track name and artist.
        """
        # Build search query
        search_query = f"{source_track.name} {source_track.artist}"
        
        # Search on destination platform
        candidates = self._search_destination(search_query, destination)
        
        if not candidates:
            return MatchResult(
                source_track=source_track,
                matched_track=None,
                match_score=0.0,
                success=False,
                error_message="No results found on destination platform"
            )
        
        # Find best match
        best_match = None
        best_score = 0.0
        
        for candidate in candidates:
            score = self._calculate_match_score(source_track, candidate)
            if score > best_score:
                best_score = score
                best_match = candidate
        
        # Check if match meets threshold
        if best_score >= self.MATCH_THRESHOLD:
            return MatchResult(
                source_track=source_track,
                matched_track=best_match,
                match_score=best_score,
                success=True
            )
        else:
            return MatchResult(
                source_track=source_track,
                matched_track=best_match,
                match_score=best_score,
                success=False,
                error_message=f"Best match score ({best_score:.1f}%) below threshold ({self.MATCH_THRESHOLD}%)"
            )
    
    def _search_destination(self, query: str, destination: Platform) -> list[Track]:
        """Search for tracks on the destination platform."""
        if destination == Platform.YOUTUBE:
            if not self.youtube_service:
                raise ValueError("YouTube service not configured")
            return self.youtube_service.search_track(query)
        
        elif destination == Platform.SPOTIFY:
            if not self.spotify_service:
                raise ValueError("Spotify service not configured")
            return self.spotify_service.search_track(query)
        
        else:
            raise ValueError(f"Unsupported destination platform: {destination}")
    
    def _calculate_match_score(self, source: Track, candidate: Track) -> float:
        """
        Calculate similarity score between source and candidate tracks.
        
        Uses weighted combination of:
        - Track name similarity (60%)
        - Artist name similarity (40%)
        """
        # Normalize strings for comparison
        source_name = self._normalize(source.name)
        candidate_name = self._normalize(candidate.name)
        source_artist = self._normalize(source.artist)
        candidate_artist = self._normalize(candidate.artist)
        
        # Calculate individual scores using token set ratio
        # This handles word order differences and partial matches well
        name_score = fuzz.token_set_ratio(source_name, candidate_name)
        artist_score = fuzz.token_set_ratio(source_artist, candidate_artist)
        
        # Weighted combination
        combined_score = (name_score * 0.6) + (artist_score * 0.4)
        
        return combined_score
    
    @staticmethod
    def _normalize(text: str) -> str:
        """Normalize text for comparison."""
        if not text:
            return ""
        
        # Convert to lowercase
        text = text.lower()
        
        # Remove common suffixes that differ between platforms
        removals = [
            "(official video)",
            "(official music video)",
            "(official audio)",
            "(audio)",
            "(lyric video)",
            "(lyrics)",
            "(visualizer)",
            "- remastered",
            "(remastered)",
            "(remaster)",
            "(single version)",
            "(album version)",
            "(explicit)",
            "(clean)",
        ]
        
        for removal in removals:
            text = text.replace(removal.lower(), "")
        
        # Remove extra whitespace
        text = " ".join(text.split())
        
        return text.strip()


def batch_match_tracks(
    tracks: list[Track],
    destination: Platform,
    spotify_service: Optional[SpotifyService] = None,
    youtube_service: Optional[YouTubeService] = None
) -> list[MatchResult]:
    """
    Match a list of tracks to a destination platform.
    
    Returns list of match results for each track.
    """
    matcher = SongMatcher(
        spotify_service=spotify_service,
        youtube_service=youtube_service
    )
    
    results = []
    for track in tracks:
        result = matcher.match_track(track, destination)
        results.append(result)
    
    return results

