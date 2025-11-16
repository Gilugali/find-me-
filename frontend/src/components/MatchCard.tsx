import { User } from '../types';
import { friendAPI } from '../lib/api';
import { useState } from 'react';

interface MatchCardProps {
  match: User & { matchScore: number; matchReasons: string[] };
  onFriendRequestSent?: () => void;
}

export function MatchCard({ match, onFriendRequestSent }: MatchCardProps) {
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSendRequest = async () => {
    setLoading(true);
    try {
      await friendAPI.sendFriendRequest(match.id);
      setSent(true);
      onFriendRequestSent?.();
    } catch (error) {
      console.error('Failed to send friend request:', error);
      alert('Failed to send friend request');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
      <div className="flex items-start space-x-4">
        <div className="flex-shrink-0">
          {match.profilePicture ? (
            <img
              src={match.profilePicture}
              alt={match.fullName}
              className="h-16 w-16 rounded-full object-cover"
            />
          ) : (
            <div className="h-16 w-16 rounded-full bg-primary-200 flex items-center justify-center">
              <span className="text-primary-600 text-xl font-semibold">
                {match.fullName.charAt(0).toUpperCase()}
              </span>
            </div>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-lg font-semibold text-gray-900">{match.fullName}</h3>
          <p className="text-sm text-gray-600">{match.university}</p>
          <p className="text-sm text-gray-500">{match.country}</p>
          
          {match.major && (
            <p className="text-sm text-gray-500 mt-1">Major: {match.major}</p>
          )}

          <div className="mt-2 flex flex-wrap gap-1">
            {match.languages.map((lang) => (
              <span
                key={lang}
                className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800"
              >
                {lang}
              </span>
            ))}
          </div>

          <div className="mt-2 flex flex-wrap gap-1">
            {match.hobbies.slice(0, 3).map((hobby) => (
              <span
                key={hobby}
                className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800"
              >
                {hobby}
              </span>
            ))}
          </div>

          <div className="mt-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-primary-600">
                  Match Score: {match.matchScore}%
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {match.matchReasons.join(', ')}
                </p>
              </div>
              <button
                onClick={handleSendRequest}
                disabled={loading || sent}
                className={`px-4 py-2 rounded-md text-sm font-medium ${
                  sent
                    ? 'bg-gray-300 text-gray-600 cursor-not-allowed'
                    : 'bg-primary-600 text-white hover:bg-primary-700'
                }`}
              >
                {sent ? 'Request Sent' : 'Add Friend'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

