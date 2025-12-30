'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, ArrowRight, Loader2, Music, Sparkles } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { MigrationReport } from '@/components/MigrationReport';
import { migratePlaylist, type Playlist, type MigrationResult } from '@/lib/api';

type MigrationState = 'confirm' | 'migrating' | 'complete';

export default function MigratePage() {
  const router = useRouter();
  const { spotifyToken, youtubeAuth } = useAuth();
  const [playlist, setPlaylist] = useState<Playlist | null>(null);
  const [state, setState] = useState<MigrationState>('confirm');
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<MigrationResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [newPlaylistName, setNewPlaylistName] = useState('');

  // Load selected playlist from session storage
  useEffect(() => {
    const stored = sessionStorage.getItem('selectedPlaylist');
    if (stored) {
      const parsed = JSON.parse(stored);
      setPlaylist(parsed);
      setNewPlaylistName(parsed.name);
    } else {
      router.push('/dashboard');
    }
  }, [router]);

  // Redirect if not authenticated
  useEffect(() => {
    if (!spotifyToken || !youtubeAuth) {
      router.push('/');
    }
  }, [spotifyToken, youtubeAuth, router]);

  const handleMigrate = async () => {
    if (!playlist || !spotifyToken || !youtubeAuth) return;

    setState('migrating');
    setProgress(0);
    setError(null);

    // Simulate progress (actual API call is synchronous for now)
    const progressInterval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 90) return prev;
        return prev + Math.random() * 10;
      });
    }, 500);

    try {
      const migrationResult = await migratePlaylist(
        'spotify',
        'youtube',
        playlist.id,
        spotifyToken,
        youtubeAuth,
        newPlaylistName
      );

      clearInterval(progressInterval);
      setProgress(100);
      setResult(migrationResult);
      setState('complete');

      // Clear session storage
      sessionStorage.removeItem('selectedPlaylist');
    } catch (err) {
      clearInterval(progressInterval);
      console.error('Migration failed:', err);
      setError(err instanceof Error ? err.message : 'Migration failed');
      setState('confirm');
    }
  };

  const handleNewMigration = () => {
    setResult(null);
    setState('confirm');
    router.push('/dashboard');
  };

  if (!playlist) {
    return (
      <div className="min-h-screen gradient-bg flex items-center justify-center">
        <Loader2 className="w-12 h-12 text-violet-400 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen gradient-bg">
      <div className="max-w-2xl mx-auto px-6 py-12">
        {/* Header */}
        {state !== 'complete' && (
          <div className="mb-8">
            <button
              onClick={() => router.push('/dashboard')}
              className="flex items-center gap-2 text-white/60 hover:text-white transition-colors mb-4"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to playlists
            </button>

            <h1 className="text-3xl font-bold text-white mb-2">
              {state === 'confirm' ? 'Confirm Migration' : 'Migrating...'}
            </h1>
          </div>
        )}

        {/* Confirm state */}
        {state === 'confirm' && (
          <div className="space-y-6">
            {/* Playlist preview */}
            <div className="p-6 rounded-2xl bg-white/5 border border-white/10">
              <div className="flex items-start gap-4">
                <div className="w-24 h-24 rounded-xl overflow-hidden bg-white/10 flex-shrink-0">
                  {playlist.image_url ? (
                    <img
                      src={playlist.image_url}
                      alt={playlist.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Music className="w-8 h-8 text-white/40" />
                    </div>
                  )}
                </div>

                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="px-2 py-0.5 rounded text-xs font-medium bg-green-500/20 text-green-400">
                      Spotify
                    </span>
                    <ArrowRight className="w-4 h-4 text-white/40" />
                    <span className="px-2 py-0.5 rounded text-xs font-medium bg-red-500/20 text-red-400">
                      YouTube Music
                    </span>
                  </div>
                  <h3 className="text-xl font-semibold text-white">{playlist.name}</h3>
                  <p className="text-white/50">
                    {playlist.track_count} tracks
                    {playlist.owner && ` • by ${playlist.owner}`}
                  </p>
                </div>
              </div>
            </div>

            {/* New playlist name input */}
            <div>
              <label className="block text-sm text-white/60 mb-2">
                Playlist name on YouTube Music
              </label>
              <input
                type="text"
                value={newPlaylistName}
                onChange={(e) => setNewPlaylistName(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 
                           text-white placeholder-white/40 focus:outline-none focus:border-violet-500/50
                           transition-colors"
                placeholder="Enter playlist name"
              />
            </div>

            {/* Error message */}
            {error && (
              <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20">
                <p className="text-red-400">{error}</p>
              </div>
            )}

            {/* Action buttons */}
            <div className="flex gap-4">
              <button
                onClick={() => router.push('/dashboard')}
                className="flex-1 py-4 rounded-xl bg-white/5 border border-white/10 
                           text-white hover:bg-white/10 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleMigrate}
                disabled={!newPlaylistName.trim()}
                className="flex-1 flex items-center justify-center gap-2 py-4 rounded-xl 
                           bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white 
                           font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
              >
                <Sparkles className="w-5 h-5" />
                Start Migration
              </button>
            </div>
          </div>
        )}

        {/* Migrating state */}
        {state === 'migrating' && (
          <div className="py-12">
            <div className="text-center mb-8">
              <div className="w-24 h-24 rounded-full bg-violet-500/20 flex items-center justify-center mx-auto mb-6">
                <Loader2 className="w-12 h-12 text-violet-400 animate-spin" />
              </div>
              <h2 className="text-2xl font-bold text-white mb-2">Migrating Your Playlist</h2>
              <p className="text-white/60">
                This may take a moment depending on the playlist size...
              </p>
            </div>

            {/* Progress bar */}
            <div className="max-w-md mx-auto">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-white/60">Progress</span>
                <span className="text-sm font-medium text-white">{Math.round(progress)}%</span>
              </div>
              <div className="h-3 bg-white/10 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-violet-500 to-fuchsia-500 transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            {/* Fun messages */}
            <div className="mt-8 text-center">
              <p className="text-white/40 text-sm animate-pulse">
                {progress < 30 && "Fetching your tracks..."}
                {progress >= 30 && progress < 60 && "Searching for matches on YouTube Music..."}
                {progress >= 60 && progress < 90 && "Creating your new playlist..."}
                {progress >= 90 && "Almost there..."}
              </p>
            </div>
          </div>
        )}

        {/* Complete state */}
        {state === 'complete' && result && (
          <MigrationReport result={result} onNewMigration={handleNewMigration} />
        )}
      </div>
    </div>
  );
}

