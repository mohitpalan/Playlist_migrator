'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, Music2, Shuffle, Zap, Shield, ChevronRight } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { PlatformCard } from '@/components/PlatformCard';
import { getSpotifyLoginUrl, getYouTubeLoginUrl } from '@/lib/api';

// Spotify icon component
function SpotifyIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z"/>
    </svg>
  );
}

// YouTube Music icon component
function YouTubeMusicIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 0C5.376 0 0 5.376 0 12s5.376 12 12 12 12-5.376 12-12S18.624 0 12 0zm0 19.104c-3.924 0-7.104-3.18-7.104-7.104S8.076 4.896 12 4.896s7.104 3.18 7.104 7.104-3.18 7.104-7.104 7.104zm0-13.332c-3.432 0-6.228 2.796-6.228 6.228S8.568 18.228 12 18.228s6.228-2.796 6.228-6.228S15.432 5.772 12 5.772zM9.684 15.54V8.46L15.816 12l-6.132 3.54z"/>
    </svg>
  );
}

export default function HomePage() {
  const router = useRouter();
  const { spotifyToken, spotifyUser, youtubeConnected, clearSpotifyAuth, clearYouTubeAuth } = useAuth();
  const [loadingSpotify, setLoadingSpotify] = useState(false);
  const [loadingYouTube, setLoadingYouTube] = useState(false);

  const handleSpotifyConnect = async () => {
    setLoadingSpotify(true);
    try {
      const authUrl = await getSpotifyLoginUrl();
      window.location.href = authUrl;
    } catch (error) {
      console.error('Failed to get Spotify auth URL:', error);
      setLoadingSpotify(false);
    }
  };

  const handleYouTubeConnect = async () => {
    setLoadingYouTube(true);
    try {
      const authUrl = await getYouTubeLoginUrl();
      window.location.href = authUrl;
    } catch (error) {
      console.error('Failed to get YouTube auth URL:', error);
      setLoadingYouTube(false);
    }
  };

  const canProceed = spotifyToken && youtubeConnected;

  return (
    <div className="min-h-screen gradient-bg">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        {/* Decorative elements */}
        <div className="absolute top-20 left-10 w-72 h-72 bg-green-500/20 rounded-full blur-[100px]" />
        <div className="absolute top-40 right-20 w-96 h-96 bg-red-500/20 rounded-full blur-[120px]" />
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-violet-500/10 rounded-full blur-[150px]" />

        <div className="relative max-w-6xl mx-auto px-6 py-20">
          {/* Header */}
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 mb-6">
              <Shuffle className="w-4 h-4 text-violet-400" />
              <span className="text-sm text-white/70">Free Playlist Migration</span>
            </div>
            
            <h1 className="text-5xl md:text-7xl font-bold text-white mb-6 leading-tight">
              Move Your Music
              <br />
              <span className="bg-gradient-to-r from-green-400 via-violet-400 to-red-400 bg-clip-text text-transparent">
                Anywhere
              </span>
            </h1>
            
            <p className="text-xl text-white/60 max-w-2xl mx-auto mb-8">
              Transfer your playlists between Spotify and YouTube Music in seconds. 
              Smart matching ensures your music follows you.
            </p>

            {/* Flow indicator */}
            <div className="flex items-center justify-center gap-4 mb-12">
              <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-green-500/10 border border-green-500/20">
                <SpotifyIcon className="w-6 h-6 text-green-400" />
                <span className="text-green-400 font-medium">Spotify</span>
              </div>
              <ArrowRight className="w-6 h-6 text-white/40" />
              <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-red-500/10 border border-red-500/20">
                <YouTubeMusicIcon className="w-6 h-6 text-red-400" />
                <span className="text-red-400 font-medium">YouTube Music</span>
              </div>
            </div>
          </div>

          {/* Platform Connection Cards */}
          <div className="max-w-2xl mx-auto mb-12">
            <h2 className="text-lg font-medium text-white/80 mb-4 text-center">
              Connect your accounts to get started
            </h2>
            
            <div className="grid md:grid-cols-2 gap-4">
              <PlatformCard
                name="Spotify"
                icon={<SpotifyIcon className="w-6 h-6 text-green-400" />}
                connected={!!spotifyToken}
                userName={spotifyUser?.display_name}
                onConnect={handleSpotifyConnect}
                onDisconnect={clearSpotifyAuth}
                loading={loadingSpotify}
                accentColor="from-green-500 to-green-600"
              />
              
              <PlatformCard
                name="YouTube Music"
                icon={<YouTubeMusicIcon className="w-6 h-6 text-red-400" />}
                connected={youtubeConnected}
                userName={youtubeConnected ? 'Connected' : undefined}
                onConnect={handleYouTubeConnect}
                onDisconnect={clearYouTubeAuth}
                loading={loadingYouTube}
                accentColor="from-red-500 to-red-600"
              />
            </div>
          </div>

          {/* CTA Button */}
          <div className="text-center">
            <button
              onClick={() => router.push('/dashboard')}
              disabled={!canProceed}
              className={`
                inline-flex items-center gap-3 px-8 py-4 rounded-xl font-medium text-lg
                transition-all duration-300 group
                ${canProceed 
                  ? 'bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white hover:opacity-90 glow-purple' 
                  : 'bg-white/10 text-white/40 cursor-not-allowed'
                }
              `}
            >
              {canProceed ? 'Choose Playlist to Migrate' : 'Connect Both Accounts to Continue'}
              <ChevronRight className={`w-5 h-5 transition-transform ${canProceed ? 'group-hover:translate-x-1' : ''}`} />
            </button>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="max-w-6xl mx-auto px-6 py-20">
        <div className="grid md:grid-cols-3 gap-6">
          <FeatureCard
            icon={<Zap className="w-6 h-6" />}
            title="Lightning Fast"
            description="Transfer hundreds of songs in seconds with our optimized matching algorithm."
            gradient="from-amber-500 to-orange-500"
          />
          <FeatureCard
            icon={<Music2 className="w-6 h-6" />}
            title="Smart Matching"
            description="Intelligent fuzzy matching finds the right songs even with slight naming differences."
            gradient="from-violet-500 to-purple-500"
          />
          <FeatureCard
            icon={<Shield className="w-6 h-6" />}
            title="Secure & Private"
            description="We never store your credentials. OAuth ensures your accounts stay safe."
            gradient="from-emerald-500 to-teal-500"
          />
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-white/10 py-8">
        <div className="max-w-6xl mx-auto px-6 text-center text-white/40 text-sm">
          <p>Playlist Migrator - Transfer your music with ease</p>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ 
  icon, 
  title, 
  description, 
  gradient 
}: { 
  icon: React.ReactNode; 
  title: string; 
  description: string;
  gradient: string;
}) {
  return (
    <div className="p-6 rounded-2xl bg-white/5 border border-white/10 hover:border-white/20 transition-colors">
      <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center text-white mb-4`}>
        {icon}
      </div>
      <h3 className="text-lg font-semibold text-white mb-2">{title}</h3>
      <p className="text-white/50">{description}</p>
    </div>
  );
}
