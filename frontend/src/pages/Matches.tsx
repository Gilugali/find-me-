import { useState, useEffect } from 'react';
import { matchAPI } from '../lib/api';
import { MatchCard } from '../components/MatchCard';
import { User } from '../types';

interface Match extends User {
  matchScore: number;
  matchReasons: string[];
}

export function Matches() {
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    country: '',
    language: '',
    hobby: '',
  });

  useEffect(() => {
    loadMatches();
  }, [filters]);

  const loadMatches = async () => {
    setLoading(true);
    try {
      const response = await matchAPI.getMatches(
        Object.keys(filters).reduce((acc, key) => {
          const value = filters[key as keyof typeof filters];
          if (value) acc[key as keyof typeof filters] = value;
          return acc;
        }, {} as typeof filters)
      ) as { matches: Match[] };
      setMatches(response.matches);
    } catch (error) {
      console.error('Failed to load matches:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto p-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Find Your Matches</h1>

      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <h2 className="text-lg font-semibold mb-4">Filters</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Country</label>
            <input
              type="text"
              className="w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
              placeholder="Filter by country"
              value={filters.country}
              onChange={(e) => setFilters({ ...filters, country: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Language</label>
            <input
              type="text"
              className="w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
              placeholder="Filter by language"
              value={filters.language}
              onChange={(e) => setFilters({ ...filters, language: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Hobby</label>
            <input
              type="text"
              className="w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
              placeholder="Filter by hobby"
              value={filters.hobby}
              onChange={(e) => setFilters({ ...filters, hobby: e.target.value })}
            />
          </div>
        </div>
        <button
          onClick={() => setFilters({ country: '', language: '', hobby: '' })}
          className="mt-4 text-sm text-primary-600 hover:text-primary-700"
        >
          Clear Filters
        </button>
      </div>

      {loading ? (
        <div className="text-center py-12">
          <p className="text-gray-600">Loading matches...</p>
        </div>
      ) : matches.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-600">No matches found. Try adjusting your filters.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {matches.map((match) => (
            <MatchCard
              key={match.id}
              match={match}
              onFriendRequestSent={loadMatches}
            />
          ))}
        </div>
      )}
    </div>
  );
}

