import { useState, useEffect } from 'react';
import { communityAPI } from '../lib/api';
import { Community } from '../types';

export function Communities() {
  const [communities, setCommunities] = useState<Community[]>([]);
  const [myCommunities, setMyCommunities] = useState<Community[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'country' | 'language' | 'interest'>('all');

  useEffect(() => {
    loadCommunities();
    loadMyCommunities();
  }, [filter]);

  const loadCommunities = async () => {
    try {
      const response = await communityAPI.getCommunities(
        filter === 'all' ? undefined : filter
      ) as { communities: Community[] };
      setCommunities(response.communities);
    } catch (error) {
      console.error('Failed to load communities:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadMyCommunities = async () => {
    try {
      const response = await communityAPI.getMyCommunities() as { communities: Community[] };
      setMyCommunities(response.communities);
    } catch (error) {
      console.error('Failed to load my communities:', error);
    }
  };

  const handleJoin = async (id: string) => {
    try {
      await communityAPI.joinCommunity(id);
      await loadMyCommunities();
      await loadCommunities();
    } catch (error) {
      console.error('Failed to join community:', error);
      alert('Failed to join community');
    }
  };

  const handleLeave = async (id: string) => {
    try {
      await communityAPI.leaveCommunity(id);
      await loadMyCommunities();
      await loadCommunities();
    } catch (error) {
      console.error('Failed to leave community:', error);
      alert('Failed to leave community');
    }
  };

  const isMember = (id: string) => {
    return myCommunities.some((c) => c.id === id);
  };

  return (
    <div className="max-w-7xl mx-auto p-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Communities</h1>

      <div className="mb-6 flex gap-2">
        <button
          onClick={() => setFilter('all')}
          className={`px-4 py-2 rounded-md ${
            filter === 'all'
              ? 'bg-primary-600 text-white'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          All
        </button>
        <button
          onClick={() => setFilter('country')}
          className={`px-4 py-2 rounded-md ${
            filter === 'country'
              ? 'bg-primary-600 text-white'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          Countries
        </button>
        <button
          onClick={() => setFilter('language')}
          className={`px-4 py-2 rounded-md ${
            filter === 'language'
              ? 'bg-primary-600 text-white'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          Languages
        </button>
        <button
          onClick={() => setFilter('interest')}
          className={`px-4 py-2 rounded-md ${
            filter === 'interest'
              ? 'bg-primary-600 text-white'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          Interests
        </button>
      </div>

      {loading ? (
        <div className="text-center py-12">
          <p className="text-gray-600">Loading communities...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {communities.map((community) => {
            const member = isMember(community.id);
            return (
              <div key={community.id} className="bg-white rounded-lg shadow-md p-6">
                <h3 className="text-xl font-semibold mb-2">{community.name}</h3>
                {community.description && (
                  <p className="text-gray-600 mb-4">{community.description}</p>
                )}
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-500">
                    Type: {community.type}
                  </span>
                  {member ? (
                    <button
                      onClick={() => handleLeave(community.id)}
                      className="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 text-sm"
                    >
                      Leave
                    </button>
                  ) : (
                    <button
                      onClick={() => handleJoin(community.id)}
                      className="bg-primary-600 text-white px-4 py-2 rounded-md hover:bg-primary-700 text-sm"
                    >
                      Join
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

