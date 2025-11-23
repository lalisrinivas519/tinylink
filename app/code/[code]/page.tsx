'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';

interface LinkStats {
  code: string;
  target_url: string;
  clicks: number;
  last_clicked: string | null;
  created_at: string;
}

export default function StatsPage() {
  const params = useParams();
  const router = useRouter();
  const [stats, setStats] = useState<LinkStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchStats = async () => {
      try {
        // Extract code - it might be an array or string
        const code = Array.isArray(params.code) ? params.code[0] : params.code;
        
        console.log('Fetching stats for code:', code); // Debug log
        
        const res = await fetch(`/api/links/${code}`);
        console.log('Response status:', res.status); // Debug log
        
        if (!res.ok) {
          const errorData = await res.json();
          console.error('Error response:', errorData); // Debug log
          setError('Link not found');
          setLoading(false);
          return;
        }
        
        const data = await res.json();
        console.log('Stats data:', data); // Debug log
        setStats(data);
        setError('');
      } catch (err) {
        console.error('Fetch error:', err); // Debug log
        setError('Failed to load stats');
      } finally {
        setLoading(false);
      }
    };

    if (params.code) {
      fetchStats();
    }
  }, [params.code]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-600 text-lg">Loading...</div>
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            {error || 'Link not found'}
          </h2>
          <p className="text-gray-600 mb-4">
            The link you're looking for doesn't exist or may have been deleted.
          </p>
          <button
            onClick={() => router.push('/')}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const shortUrl = typeof window !== 'undefined' ? `${window.location.origin}/${stats.code}` : '';

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <button
            onClick={() => router.push('/')}
            className="text-blue-600 hover:underline mb-2 font-medium"
          >
            ← Back to Dashboard
          </button>
          <h1 className="text-2xl font-bold text-gray-900">TinyLink Stats</h1>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-lg shadow p-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-8">
            Link Statistics
          </h2>

          <div className="space-y-6">
            {/* Short Code */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Short Code
              </label>
              <div className="text-2xl font-bold text-blue-600">
                {stats.code}
              </div>
            </div>

            {/* Short URL with Copy Button */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Short URL
              </label>
              <div className="flex items-center gap-2">
                <code className="flex-1 px-4 py-3 bg-gray-100 text-gray-900 rounded border border-gray-300 font-mono text-sm">
                  {shortUrl}
                </code>
                <button
                  onClick={() => {
                    if (typeof window !== 'undefined') {
                      navigator.clipboard.writeText(shortUrl);
                      alert('✓ Short URL copied to clipboard!');
                    }
                  }}
                  className="px-6 py-3 bg-green-600 text-white rounded hover:bg-green-700 font-medium whitespace-nowrap"
                >
                  Copy URL
                </button>
              </div>
              <p className="text-sm text-gray-500 mt-2">
                Click "Copy URL" to copy the short link, then paste it anywhere to share.
              </p>
            </div>

            {/* Target URL */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Target URL (Original Link)
              </label>
              <a
                href={stats.target_url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:underline break-all inline-block"
              >
                {stats.target_url}
              </a>
            </div>

            {/* Statistics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
              <div className="bg-gray-50 rounded-lg p-6 border border-gray-200">
                <div className="text-sm font-medium text-gray-700 mb-2">
                  Total Clicks
                </div>
                <div className="text-3xl font-bold text-gray-900">
                  {stats.clicks}
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Times this link was visited
                </p>
              </div>

              <div className="bg-gray-50 rounded-lg p-6 border border-gray-200">
                <div className="text-sm font-medium text-gray-700 mb-2">
                  Created On
                </div>
                <div className="text-lg font-semibold text-gray-900">
                  {new Date(stats.created_at).toLocaleDateString()}
                </div>
                <div className="text-sm text-gray-500">
                  {new Date(stats.created_at).toLocaleTimeString()}
                </div>
              </div>

              <div className="bg-gray-50 rounded-lg p-6 border border-gray-200">
                <div className="text-sm font-medium text-gray-700 mb-2">
                  Last Clicked
                </div>
                <div className="text-lg font-semibold text-gray-900">
                  {stats.last_clicked
                    ? new Date(stats.last_clicked).toLocaleDateString()
                    : 'Never'}
                </div>
                <div className="text-sm text-gray-500">
                  {stats.last_clicked
                    ? new Date(stats.last_clicked).toLocaleTimeString()
                    : 'No clicks yet'}
                </div>
              </div>
            </div>

            {/* Test Button */}
            <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
              <p className="text-sm text-gray-700 mb-3">
                <strong>Test your short link:</strong> Click the button below to test the redirect
              </p>
              <a
                href={`/${stats.code}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block px-6 py-3 bg-blue-600 text-white rounded hover:bg-blue-700 font-medium"
              >
                Test Redirect →
              </a>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}