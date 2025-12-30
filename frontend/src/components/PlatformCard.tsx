'use client';

import { Check, LogOut, Loader2 } from 'lucide-react';

interface PlatformCardProps {
  name: string;
  icon: React.ReactNode;
  connected: boolean;
  userName?: string;
  userImage?: string;
  onConnect: () => void;
  onDisconnect: () => void;
  loading?: boolean;
  accentColor: string;
}

export function PlatformCard({
  name,
  icon,
  connected,
  userName,
  onConnect,
  onDisconnect,
  loading = false,
  accentColor,
}: PlatformCardProps) {
  return (
    <div
      className={`
        relative overflow-hidden rounded-2xl border-2 transition-all duration-300
        ${connected ? 'border-emerald-500/50 bg-emerald-500/5' : 'border-white/10 bg-white/5'}
        hover:border-white/20 hover:bg-white/10
      `}
    >
      {/* Accent gradient */}
      <div
        className={`absolute inset-0 opacity-10 bg-gradient-to-br ${accentColor}`}
      />

      <div className="relative p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-white/10">
              {icon}
            </div>
            <div>
              <h3 className="text-lg font-semibold text-white">{name}</h3>
              {connected && userName && (
                <p className="text-sm text-white/60">{userName}</p>
              )}
            </div>
          </div>

          {connected && (
            <div className="flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-400 text-sm">
              <Check className="w-4 h-4" />
              Connected
            </div>
          )}
        </div>

        {/* Action button */}
        {connected ? (
          <button
            onClick={onDisconnect}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl
                       bg-white/5 hover:bg-red-500/20 text-white/70 hover:text-red-400
                       transition-all duration-200 border border-white/10 hover:border-red-500/30"
          >
            <LogOut className="w-4 h-4" />
            Disconnect
          </button>
        ) : (
          <button
            onClick={onConnect}
            disabled={loading}
            className={`
              w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl
              bg-gradient-to-r ${accentColor} text-white font-medium
              hover:opacity-90 transition-all duration-200 disabled:opacity-50
            `}
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Connecting...
              </>
            ) : (
              `Connect ${name}`
            )}
          </button>
        )}
      </div>
    </div>
  );
}

