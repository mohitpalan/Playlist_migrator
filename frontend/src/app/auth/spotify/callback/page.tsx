'use client';

import { Suspense } from 'react';
import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Loader2, CheckCircle, XCircle } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { exchangeSpotifyCode, getSpotifyUser } from '@/lib/api';

function SpotifyCallbackContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setSpotifyAuth } = useAuth();
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const handleCallback = async () => {
      const code = searchParams.get('code');
      const errorParam = searchParams.get('error');

      if (errorParam) {
        setError(errorParam);
        setStatus('error');
        return;
      }

      if (!code) {
        setError('No authorization code received');
        setStatus('error');
        return;
      }

      try {
        // Exchange code for tokens
        const tokens = await exchangeSpotifyCode(code);
        
        // Get user info
        const user = await getSpotifyUser(tokens.access_token);
        
        // Store in auth context
        setSpotifyAuth(tokens.access_token, {
          display_name: user.display_name,
          image_url: user.image_url,
        });
        
        setStatus('success');
        
        // Redirect back to home after short delay
        setTimeout(() => {
          router.push('/');
        }, 1500);
      } catch (err) {
        console.error('Spotify auth error:', err);
        setError(err instanceof Error ? err.message : 'Authentication failed');
        setStatus('error');
      }
    };

    handleCallback();
  }, [searchParams, setSpotifyAuth, router]);

  return (
    <div className="text-center p-8 rounded-2xl bg-white/5 border border-white/10 max-w-md w-full mx-4">
      {status === 'loading' && (
        <>
          <Loader2 className="w-16 h-16 text-green-400 mx-auto mb-4 animate-spin" />
          <h2 className="text-xl font-semibold text-white mb-2">Connecting to Spotify</h2>
          <p className="text-white/60">Please wait while we authenticate your account...</p>
        </>
      )}

      {status === 'success' && (
        <>
          <CheckCircle className="w-16 h-16 text-green-400 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-white mb-2">Connected!</h2>
          <p className="text-white/60">Redirecting you back...</p>
        </>
      )}

      {status === 'error' && (
        <>
          <XCircle className="w-16 h-16 text-red-400 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-white mb-2">Connection Failed</h2>
          <p className="text-white/60 mb-4">{error}</p>
          <button
            onClick={() => router.push('/')}
            className="px-6 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg transition-colors"
          >
            Go Back
          </button>
        </>
      )}
    </div>
  );
}

export default function SpotifyCallbackPage() {
  return (
    <div className="min-h-screen gradient-bg flex items-center justify-center">
      <Suspense
        fallback={
          <div className="text-center p-8 rounded-2xl bg-white/5 border border-white/10 max-w-md w-full mx-4">
            <Loader2 className="w-16 h-16 text-green-400 mx-auto mb-4 animate-spin" />
            <h2 className="text-xl font-semibold text-white mb-2">Loading...</h2>
          </div>
        }
      >
        <SpotifyCallbackContent />
      </Suspense>
    </div>
  );
}
