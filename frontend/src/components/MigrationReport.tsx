'use client';

import { Check, X, AlertCircle, ExternalLink, Music } from 'lucide-react';
import type { MigrationResult, MatchResult } from '@/lib/api';

interface MigrationReportProps {
  result: MigrationResult;
  onNewMigration: () => void;
}

export function MigrationReport({ result, onNewMigration }: MigrationReportProps) {
  const successRate = result.total_tracks > 0 
    ? Math.round((result.successful_matches / result.total_tracks) * 100) 
    : 0;

  const failedTracks = result.match_results.filter(r => !r.success);
  const successfulTracks = result.match_results.filter(r => r.success);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <div className={`
          w-20 h-20 rounded-full mx-auto mb-4 flex items-center justify-center
          ${result.status === 'completed' ? 'bg-emerald-500/20' : 'bg-red-500/20'}
        `}>
          {result.status === 'completed' ? (
            <Check className="w-10 h-10 text-emerald-400" />
          ) : (
            <X className="w-10 h-10 text-red-400" />
          )}
        </div>
        
        <h2 className="text-2xl font-bold text-white mb-2">
          {result.status === 'completed' ? 'Migration Complete!' : 'Migration Failed'}
        </h2>
        
        {result.destination_playlist_url && (
          <a
            href={result.destination_playlist_url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-violet-400 hover:text-violet-300 transition-colors"
          >
            Open playlist in YouTube Music
            <ExternalLink className="w-4 h-4" />
          </a>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <StatCard
          label="Total Tracks"
          value={result.total_tracks}
          icon={<Music className="w-5 h-5" />}
        />
        <StatCard
          label="Matched"
          value={result.successful_matches}
          icon={<Check className="w-5 h-5" />}
          color="emerald"
        />
        <StatCard
          label="Failed"
          value={result.failed_matches}
          icon={<X className="w-5 h-5" />}
          color="red"
        />
      </div>

      {/* Success rate bar */}
      <div className="p-4 rounded-xl bg-white/5 border border-white/10">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-white/60">Match Rate</span>
          <span className="text-sm font-medium text-white">{successRate}%</span>
        </div>
        <div className="h-2 bg-white/10 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-emerald-500 to-emerald-400 transition-all duration-500"
            style={{ width: `${successRate}%` }}
          />
        </div>
      </div>

      {/* Failed tracks list */}
      {failedTracks.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-amber-400" />
            Songs Not Found ({failedTracks.length})
          </h3>
          
          <div className="max-h-64 overflow-y-auto space-y-2 pr-2">
            {failedTracks.map((match, index) => (
              <TrackRow key={index} match={match} success={false} />
            ))}
          </div>
        </div>
      )}

      {/* Successful tracks (collapsed) */}
      {successfulTracks.length > 0 && (
        <details className="group">
          <summary className="cursor-pointer text-lg font-semibold text-white flex items-center gap-2 hover:text-white/80">
            <Check className="w-5 h-5 text-emerald-400" />
            Successfully Matched ({successfulTracks.length})
            <span className="text-sm font-normal text-white/40">
              (click to expand)
            </span>
          </summary>
          
          <div className="mt-3 max-h-64 overflow-y-auto space-y-2 pr-2">
            {successfulTracks.map((match, index) => (
              <TrackRow key={index} match={match} success={true} />
            ))}
          </div>
        </details>
      )}

      {/* Action button */}
      <button
        onClick={onNewMigration}
        className="w-full py-4 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 
                   text-white font-medium hover:opacity-90 transition-opacity"
      >
        Migrate Another Playlist
      </button>
    </div>
  );
}

function StatCard({ 
  label, 
  value, 
  icon, 
  color = 'white' 
}: { 
  label: string; 
  value: number; 
  icon: React.ReactNode;
  color?: 'white' | 'emerald' | 'red';
}) {
  const colorClasses = {
    white: 'text-white',
    emerald: 'text-emerald-400',
    red: 'text-red-400',
  };

  return (
    <div className="p-4 rounded-xl bg-white/5 border border-white/10 text-center">
      <div className={`inline-flex items-center justify-center w-10 h-10 rounded-full bg-white/10 mb-2 ${colorClasses[color]}`}>
        {icon}
      </div>
      <div className={`text-2xl font-bold ${colorClasses[color]}`}>{value}</div>
      <div className="text-sm text-white/50">{label}</div>
    </div>
  );
}

function TrackRow({ match, success }: { match: MatchResult; success: boolean }) {
  return (
    <div className={`
      p-3 rounded-lg border
      ${success 
        ? 'bg-emerald-500/5 border-emerald-500/20' 
        : 'bg-red-500/5 border-red-500/20'
      }
    `}>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="font-medium text-white truncate">
            {match.source_track.name}
          </p>
          <p className="text-sm text-white/50 truncate">
            {match.source_track.artist}
          </p>
        </div>
        
        <div className="flex-shrink-0 text-right">
          {success ? (
            <span className="text-xs text-emerald-400">
              {Math.round(match.match_score)}% match
            </span>
          ) : (
            <span className="text-xs text-red-400">
              {match.error_message || 'Not found'}
            </span>
          )}
        </div>
      </div>
      
      {success && match.matched_track && (
        <div className="mt-2 pt-2 border-t border-white/10">
          <p className="text-xs text-white/40">Matched to:</p>
          <p className="text-sm text-white/70">
            {match.matched_track.name} - {match.matched_track.artist}
          </p>
        </div>
      )}
    </div>
  );
}

