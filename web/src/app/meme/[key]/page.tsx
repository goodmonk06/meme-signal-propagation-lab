import Link from 'next/link';
import {
  fetchMemeByKey,
  fetchOccurrences,
  fetchRealtimeMetrics,
  fetchMetricSnapshots,
} from '@/lib/api';
import MetricsChart from '@/components/MetricsChart';

export default async function MemeDetailPage({ params }: { params: { key: string } }) {
  const { key } = params;

  const [meme, { data: occurrences }, realtimeMetrics, snapshots] = await Promise.all([
    fetchMemeByKey(key),
    fetchOccurrences('', { limit: 20 }).catch(() => ({ data: [], pagination: {} })),
    fetchRealtimeMetrics('').catch(() => null),
    fetchMetricSnapshots('', { limit: 30 }).catch(() => []),
  ]);

  // Re-fetch with actual meme ID
  const [occurrencesData, metrics, snapshotsData] = await Promise.all([
    fetchOccurrences(meme.id, { limit: 20 }),
    fetchRealtimeMetrics(meme.id),
    fetchMetricSnapshots(meme.id, { limit: 30 }),
  ]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-12">
        <Link
          href="/"
          className="inline-flex items-center text-blue-600 dark:text-blue-400 hover:underline mb-6"
        >
          ← Back to all memes
        </Link>

        <header className="mb-8">
          <h1 className="text-5xl font-bold text-gray-900 dark:text-white mb-4">
            {meme.phrase}
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-300">/{meme.key}</p>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
            Tracking since {new Date(meme.seedTs).toLocaleDateString()}
          </p>
        </header>

        {meme.descriptionMarkdown && (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 mb-8">
            <div
              className="prose dark:prose-invert max-w-none"
              dangerouslySetInnerHTML={{ __html: meme.descriptionMarkdown }}
            />
          </div>
        )}

        {/* Real-time Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
            <h3 className="text-sm text-gray-600 dark:text-gray-400 mb-2">Total Occurrences</h3>
            <p className="text-4xl font-bold text-blue-600 dark:text-blue-400">
              {metrics.totalOccurrences}
            </p>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
            <h3 className="text-sm text-gray-600 dark:text-gray-400 mb-2">Active Communities</h3>
            <p className="text-4xl font-bold text-purple-600 dark:text-purple-400">
              {metrics.activeCommunities}
            </p>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
            <h3 className="text-sm text-gray-600 dark:text-gray-400 mb-2">Diversity Score</h3>
            <p className="text-4xl font-bold text-green-600 dark:text-green-400">
              {(metrics.diversityScore * 100).toFixed(1)}%
            </p>
            <p className="text-xs text-gray-500 mt-1">
              {metrics.sampleSize} samples analyzed
            </p>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
            <h3 className="text-sm text-gray-600 dark:text-gray-400 mb-2">Source Types</h3>
            {metrics.sourceTypeBreakdown.map((source) => (
              <div key={source.sourceType} className="flex justify-between text-sm">
                <span className="text-gray-700 dark:text-gray-300">{source.sourceType}</span>
                <span className="font-semibold text-gray-900 dark:text-white">
                  {source.count}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Metrics Chart */}
        {snapshotsData.length > 0 && (
          <div className="mb-8">
            <MetricsChart snapshots={snapshotsData} />
          </div>
        )}

        {/* Recent Occurrences */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
            Recent Occurrences
          </h2>

          <div className="space-y-4">
            {occurrencesData.data.map((occurrence) => (
              <div
                key={occurrence.id}
                className="border-l-4 border-blue-500 bg-gray-50 dark:bg-gray-700 rounded-r-lg p-4"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <p className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                      {occurrence.variantText}
                    </p>
                    <div className="flex flex-wrap gap-3 text-sm text-gray-600 dark:text-gray-400">
                      <span className="bg-blue-100 dark:bg-blue-900 px-2 py-1 rounded">
                        {occurrence.sourceType}
                      </span>
                      {occurrence.communityId && (
                        <span className="bg-purple-100 dark:bg-purple-900 px-2 py-1 rounded">
                          {occurrence.communityId}
                        </span>
                      )}
                      <span>{new Date(occurrence.ts).toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {occurrencesData.data.length === 0 && (
            <p className="text-center text-gray-500 dark:text-gray-400 py-8">
              No occurrences recorded yet.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
