'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface Link {
  code: string;
  target_url: string;
  clicks: number;
  last_clicked: string | null;
}

export default function Dashboard() {
  const [links, setLinks] = useState<Link[]>([]);
  const [targetUrl, setTargetUrl] = useState('');
  const [customCode, setCustomCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isDark, setIsDark] = useState(false); // Change true to false // Start with light theme instead of true
  const router = useRouter();

  useEffect(() => {
    fetchLinks();
  }, []);

  const fetchLinks = async () => {
    try {
      const res = await fetch('/api/links');
      if (!res.ok) {
        console.error('Failed to fetch links:', res.status);
        return;
      }
      const data = await res.json();
      setLinks(data);
    } catch (err) {
      console.error('Failed to fetch links:', err);
    }
  };

  const createLink = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    // Validate URL
    if (!targetUrl.match(/^https?:\/\/.+/)) {
      setError('Please enter a valid URL starting with http:// or https://');
      setLoading(false);
      return;
    }

    // Validate custom code if provided
    if (customCode && !customCode.match(/^[A-Za-z0-9]{6,8}$/)) {
      setError('Custom code must be 6-8 alphanumeric characters');
      setLoading(false);
      return;
    }

    try {
      const res = await fetch('/api/links', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          target_url: targetUrl,
          custom_code: customCode || undefined,
        }),
      });

      if (res.status === 409) {
        setError('This custom code already exists. Please choose another.');
        setLoading(false);
        return;
      }

      if (!res.ok) {
        throw new Error('Failed to create link');
      }

      const data = await res.json();
      setSuccess(`✓ Link created! Short code: ${data.code}`);
      setTargetUrl('');
      setCustomCode('');
      await fetchLinks();
      
      // Clear success message after 5 seconds
      setTimeout(() => setSuccess(''), 5000);
    } catch (err) {
      setError('Failed to create link. Please try again.');
      console.error('Create link error:', err);
    } finally {
      setLoading(false);
    }
  };

  const deleteLink = async (code: string) => {
    if (!confirm(`Are you sure you want to delete the link "${code}"?`)) return;

    try {
      const res = await fetch(`/api/links/${code}`, { 
        method: 'DELETE' 
      });
      
      if (res.ok) {
        await fetchLinks();
        setSuccess('✓ Link deleted successfully!');
        setTimeout(() => setSuccess(''), 3000);
      } else {
        setError('Failed to delete link. Please try again.');
        setTimeout(() => setError(''), 3000);
      }
    } catch (err) {
      console.error('Failed to delete link:', err);
      setError('Error deleting link. Please try again.');
      setTimeout(() => setError(''), 3000);
    }
  };

  const copyLink = (code: string) => {
    const url = `${window.location.origin}/${code}`;
    navigator.clipboard.writeText(url);
    setSuccess(`✓ Short link copied: ${url}`);
    setTimeout(() => setSuccess(''), 3000);
  };

  const viewStats = (code: string) => {
    router.push(`/code/${code}`);
  };

  return (
    <div className={isDark ? 'dark' : ''}>
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors">
        {/* Header */}
        <header className="bg-white dark:bg-gray-800 shadow">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              TinyLink
            </h1>
            <button
              onClick={() => setIsDark(!isDark)}
              className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
            >
              {isDark ? '☀️ Light' : '🌙 Dark'}
            </button>
          </div>
        </header>

        {/* Main Content */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-8">
            Dashboard
          </h2>

          {/* Success/Error Messages */}
          {success && (
            <div className="mb-6 p-4 bg-green-100 dark:bg-green-900 border border-green-400 dark:border-green-700 text-green-700 dark:text-green-200 rounded-lg">
              {success}
            </div>
          )}

          {/* Create Link Form */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 mb-8">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Create New Short Link
            </h3>
            <form onSubmit={createLink} className="flex flex-col sm:flex-row gap-4">
              <input
                type="text"
                placeholder="https://example.com"
                value={targetUrl}
                onChange={(e) => setTargetUrl(e.target.value)}
                className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
              <input
                type="text"
                placeholder="custom-code (optional)"
                value={customCode}
                onChange={(e) => setCustomCode(e.target.value)}
                className="sm:w-48 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium transition-colors"
              >
                {loading ? 'Creating...' : 'Create'}
              </button>
            </form>
            {error && (
              <div className="mt-4 p-3 bg-red-100 dark:bg-red-900 border border-red-400 dark:border-red-700 text-red-700 dark:text-red-200 rounded">
                {error}
              </div>
            )}
            <p className="mt-3 text-sm text-gray-600 dark:text-gray-400">
              Custom code must be 6-8 alphanumeric characters (A-Z, a-z, 0-9)
            </p>
          </div>

          {/* Links Table */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Your Links ({links.length})
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-100 dark:bg-gray-700">
                  <tr>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900 dark:text-white">
                      Code
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900 dark:text-white">
                      Target URL
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900 dark:text-white">
                      Clicks
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900 dark:text-white">
                      Last Clicked
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900 dark:text-white">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  {links.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-6 py-12 text-center">
                        <div className="text-gray-500 dark:text-gray-400">
                          <p className="text-lg font-medium mb-2">No links yet</p>
                          <p className="text-sm">Create your first short link above!</p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    links.map((link) => (
                      <tr key={link.code} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                        <td className="px-6 py-4">
                          <button
                            onClick={() => viewStats(link.code)}
                            className="text-blue-600 dark:text-blue-400 hover:underline font-medium"
                            title="View stats"
                          >
                            {link.code}
                          </button>
                        </td>
                        <td className="px-6 py-4 text-gray-900 dark:text-gray-200">
                          <div className="max-w-xs truncate" title={link.target_url}>
                            {link.target_url}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-gray-900 dark:text-gray-200 font-medium">
                          {link.clicks}
                        </td>
                        <td className="px-6 py-4 text-gray-900 dark:text-gray-200 text-sm">
                          {link.last_clicked
                            ? new Date(link.last_clicked).toLocaleString()
                            : '-'}
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex gap-2">
                            <button
                              onClick={() => copyLink(link.code)}
                              className="px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700 text-sm font-medium transition-colors"
                              title="Copy short link"
                            >
                              Copy
                            </button>
                            <button
                              onClick={() => viewStats(link.code)}
                              className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm font-medium transition-colors"
                              title="View statistics"
                            >
                              Stats
                            </button>
                            <button
                              onClick={() => deleteLink(link.code)}
                              className="px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700 text-sm font-medium transition-colors"
                              title="Delete link"
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </main>

        {/* Footer */}
        <footer className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 mt-12">
          <div className="text-center text-sm text-gray-600 dark:text-gray-400">
            <p>TinyLink - URL Shortener</p>
            <p className="mt-1">
              Health Check: <a href="/healthz" className="text-blue-600 dark:text-blue-400 hover:underline">/healthz</a>
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
}