'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, ArrowRight, Loader2, Music, Search } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { PlaylistCard } from '@/components/PlaylistCard';
import { getSpotifyPlaylists, type Playlist } from '@/lib/api';

export default function DashboardPage() {
  const router = useRouter();
  const { spotifyToken, youtubeConnected } = useAuth();
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPlaylist, setSelectedPlaylist] = useState<Playlist | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [error, setError] = useState<string | null>(null);

  // Redirect if not authenticated
  useEffect(() => {
    if (!spotifyToken || !youtubeConnected) {
      router.push('/');
    }
  }, [spotifyToken, youtubeConnected, router]);

  // Fetch playlists
  useEffect(() => {
    const fetchPlaylists = async () => {
      if (!spotifyToken) return;

      try {
        setLoading(true);
        const data = await getSpotifyPlaylists(spotifyToken);
        setPlaylists(data);
      } catch (err) {
        console.error('Failed to fetch playlists:', err);
        setError('Failed to load playlists. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchPlaylists();
  }, [spotifyToken]);

  // Filter playlists by search
  const filteredPlaylists = playlists.filter(
    (p) =>
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.owner?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleContinue = () => {
    if (selectedPlaylist) {
      // Store selected playlist in session storage for the migrate page
      sessionStorage.setItem('selectedPlaylist', JSON.stringify(selectedPlaylist));
      router.push('/migrate');
    }
  };

  if (!spotifyToken || !youtubeConnected) {
    return null;
  }

  return (
    <div className="min-h-screen gradient-bg">
      <div className="max-w-4xl mx-auto px-6 py-12">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => router.push('/')}
            className="flex items-center gap-2 text-white/60 hover:text-white transition-colors mb-4"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </button>

          <h1 className="text-3xl font-bold text-white mb-2">Choose a Playlist</h1>
          <p className="text-white/60">
            Select a Spotify playlist to migrate to YouTube Music
          </p>
        </div>

        {/* Search */}
        <div className="relative mb-6">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
          <input
            type="text"
            placeholder="Search playlists..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-3 rounded-xl bg-white/5 border border-white/10 
                       text-white placeholder-white/40 focus:outline-none focus:border-violet-500/50
                       transition-colors"
          />
        </div>

        {/* Content */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="w-12 h-12 text-violet-400 animate-spin mb-4" />
            <p className="text-white/60">Loading your playlists...</p>
          </div>
        ) : error ? (
          <div className="text-center py-20">
            <p className="text-red-400 mb-4">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="px-6 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg transition-colors"
            >
              Try Again
            </button>
          </div>
        ) : filteredPlaylists.length === 0 ? (
          <div className="text-center py-20">
            <Music className="w-16 h-16 text-white/20 mx-auto mb-4" />
            <p className="text-white/60">
              {searchQuery ? 'No playlists match your search' : 'No playlists found'}
            </p>
          </div>
        ) : (
          <>
            {/* Playlist grid */}
            <div className="space-y-3 mb-8">
              {filteredPlaylists.map((playlist) => (
                <PlaylistCard
                  key={playlist.id}
                  playlist={playlist}
                  selected={selectedPlaylist?.id === playlist.id}
                  onSelect={() => setSelectedPlaylist(playlist)}
                />
              ))}
            </div>

            {/* Footer with continue button */}
            <div className="sticky bottom-6">
              <div className="p-4 rounded-2xl glass">
                <div className="flex items-center justify-between">
                  <div>
                    {selectedPlaylist ? (
                      <p className="text-white">
                        Selected: <span className="font-medium">{selectedPlaylist.name}</span>
                        <span className="text-white/50 ml-2">
                          ({selectedPlaylist.track_count} tracks)
                        </span>
                      </p>
                    ) : (
                      <p className="text-white/50">Select a playlist to continue</p>
                    )}
                  </div>

                  <button
                    onClick={handleContinue}
                    disabled={!selectedPlaylist}
                    className={`
                      flex items-center gap-2 px-6 py-3 rounded-xl font-medium transition-all
                      ${selectedPlaylist
                        ? 'bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white hover:opacity-90'
                        : 'bg-white/10 text-white/40 cursor-not-allowed'
                      }
                    `}
                  >
                    Continue
                    <ArrowRight className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

