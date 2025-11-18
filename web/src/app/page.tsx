import Link from 'next/link';
import { fetchMemes } from '@/lib/api';

export default async function HomePage() {
  const memes = await fetchMemes();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-12">
        <header className="mb-12 text-center">
          <h1 className="text-5xl font-bold text-gray-900 dark:text-white mb-4">
            Meme Propagation Lab
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
            Track how phrases and concepts spread through communities. Measure adoption, mutation,
            and fade-out patterns.
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {memes.map((meme) => (
            <Link
              key={meme.id}
              href={`/meme/${meme.key}`}
              className="block bg-white dark:bg-gray-800 rounded-lg shadow-lg hover:shadow-xl transition-shadow p-6 border border-gray-200 dark:border-gray-700"
            >
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                    {meme.phrase}
                  </h2>
                  <p className="text-sm text-gray-500 dark:text-gray-400">/{meme.key}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mt-6">
                <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-3">
                  <p className="text-sm text-gray-600 dark:text-gray-400">Occurrences</p>
                  <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                    {meme._count?.occurrences || 0}
                  </p>
                </div>
                <div className="bg-purple-50 dark:bg-purple-900/20 rounded-lg p-3">
                  <p className="text-sm text-gray-600 dark:text-gray-400">Snapshots</p>
                  <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                    {meme._count?.metrics || 0}
                  </p>
                </div>
              </div>

              <div className="mt-4 text-sm text-gray-500 dark:text-gray-400">
                Tracking since {new Date(meme.seedTs).toLocaleDateString()}
              </div>
            </Link>
          ))}
        </div>

        {memes.length === 0 && (
          <div className="text-center py-12">
            <p className="text-xl text-gray-600 dark:text-gray-400">
              No memes tracked yet. Run the seed script to get started!
            </p>
            <code className="block mt-4 bg-gray-800 text-green-400 p-4 rounded-lg inline-block">
              npm run db:seed
            </code>
          </div>
        )}
      </div>
    </div>
  );
}
