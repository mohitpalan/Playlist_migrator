'use client';

import { Music, Check } from 'lucide-react';
import type { Playlist } from '@/lib/api';

interface PlaylistCardProps {
  playlist: Playlist;
  selected: boolean;
  onSelect: () => void;
}

export function PlaylistCard({ playlist, selected, onSelect }: PlaylistCardProps) {
  return (
    <button
      onClick={onSelect}
      className={`
        w-full text-left p-4 rounded-xl border-2 transition-all duration-200
        ${selected 
          ? 'border-violet-500 bg-violet-500/10' 
          : 'border-white/10 bg-white/5 hover:border-white/20 hover:bg-white/10'
        }
      `}
    >
      <div className="flex items-center gap-4">
        {/* Playlist image */}
        <div className="relative w-16 h-16 rounded-lg overflow-hidden bg-white/10 flex-shrink-0">
          {playlist.image_url ? (
            <img
              src={playlist.image_url}
              alt={playlist.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <Music className="w-6 h-6 text-white/40" />
            </div>
          )}
          
          {/* Selected checkmark */}
          {selected && (
            <div className="absolute inset-0 bg-violet-500/80 flex items-center justify-center">
              <Check className="w-6 h-6 text-white" />
            </div>
          )}
        </div>

        {/* Playlist info */}
        <div className="flex-1 min-w-0">
          <h4 className="font-medium text-white truncate">{playlist.name}</h4>
          <p className="text-sm text-white/50">
            {playlist.track_count} tracks
            {playlist.owner && ` • ${playlist.owner}`}
          </p>
        </div>

        {/* Platform badge */}
        <div className={`
          px-2 py-1 rounded text-xs font-medium
          ${playlist.platform === 'spotify' 
            ? 'bg-green-500/20 text-green-400' 
            : 'bg-red-500/20 text-red-400'
          }
        `}>
          {playlist.platform === 'spotify' ? 'Spotify' : 'YouTube'}
        </div>
      </div>

      {playlist.description && (
        <p className="mt-2 text-sm text-white/40 line-clamp-2">
          {playlist.description}
        </p>
      )}
    </button>
  );
}

