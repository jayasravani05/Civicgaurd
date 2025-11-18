import { useState, useEffect } from 'react';
import { BarChart3, TrendingUp, Users, PlusCircle, Trophy, Vote, Clock, CheckCircle, Eye, Share2, ArrowLeft } from 'lucide-react';

interface CommunityPollsProps {
  onBack?: () => void;
}

const POLL_CATEGORIES = [
  { key: 'all', label: 'All Polls' },
  { key: 'community', label: 'Community' },
  { key: 'infrastructure', label: 'Infrastructure' },
  { key: 'events', label: 'Events' },
  { key: 'budget', label: 'Budget' },
  { key: 'safety', label: 'Safety' },
];

const POLL_BADGES = {
  trending: <TrendingUp className="w-4 h-4 text-orange-500 inline" />,
  hot: <BarChart3 className="w-4 h-4 text-red-500 inline" />,
  new: <span className="inline-block text-blue-500 text-xs font-bold ml-1">🆕</span>,
  ending: <Clock className="w-4 h-4 text-yellow-500 inline" />,
  closed: <CheckCircle className="w-4 h-4 text-gray-500 inline" />,
  popular: <Trophy className="w-4 h-4 text-yellow-600 inline" />,
};

const LOCAL_STORAGE_KEY = 'community_polls_v2';

function getInitialPolls() {
  const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
  const lastUpdate = localStorage.getItem(LOCAL_STORAGE_KEY + '_updated');
  const now = Date.now();
  
  // If no saved data or it's been more than 1 hour, use sample data
  if (!saved || !lastUpdate || (now - parseInt(lastUpdate)) > 60 * 60 * 1000) {
    const sampleData = [
      {
        id: '1',
        title: 'Should we install more bike lanes on Main Street?',
        description: 'The city is considering adding dedicated bike lanes along Main Street to improve cyclist safety and reduce traffic congestion. What are your thoughts?',
        category: 'infrastructure',
        author: 'City Planning Committee',
        avatar: '',
        createdAt: Date.now() - 2 * 24 * 60 * 60 * 1000, // 2 days ago
        expiresAt: Date.now() + 5 * 24 * 60 * 60 * 1000, // 5 days from now
        options: [
          { id: 'a', text: 'Yes, definitely needed', votes: 156, voters: ['user1', 'user2'] },
          { id: 'b', text: 'No, keep current layout', votes: 89, voters: [] },
          { id: 'c', text: 'Only on weekends', votes: 34, voters: [] },
        ],
        totalVotes: 279,
        userVote: null,
        comments: [
          { author: 'John Smith', text: 'Great idea! I bike to work daily and this would be so much safer.', ts: Date.now() - 1 * 60 * 60 * 1000 },
          { author: 'Lisa Johnson', text: 'Worried about parking. Where will cars park?', ts: Date.now() - 30 * 60 * 1000 }
        ],
        tags: ['infrastructure', 'transportation', 'safety'],
        featured: true,
        trending: true,
      },
      {
        id: '2',
        title: 'Best time for the Annual Community Festival?',
        description: 'Help us decide when to schedule our annual community festival. We want maximum participation from all residents!',
        category: 'events',
        author: 'Community Events Team',
        avatar: '',
        createdAt: Date.now() - 1 * 24 * 60 * 60 * 1000, // 1 day ago
        expiresAt: Date.now() + 3 * 24 * 60 * 60 * 1000, // 3 days from now
        options: [
          { id: 'a', text: 'Memorial Day Weekend', votes: 67, voters: [] },
          { id: 'b', text: 'Fourth of July Weekend', votes: 123, voters: ['user1'] },
          { id: 'c', text: 'Labor Day Weekend', votes: 45, voters: [] },
          { id: 'd', text: 'Columbus Day Weekend', votes: 12, voters: [] },
        ],
        totalVotes: 247,
        userVote: 'b',
        comments: [
          { author: 'Maria Garcia', text: 'Fourth of July makes the most sense - already a celebration!', ts: Date.now() - 2 * 60 * 60 * 1000 }
        ],
        tags: ['events', 'festival', 'community'],
        featured: false,
        trending: true,
      },
      {
        id: '3',
        title: 'Community Garden Location Preference',
        description: 'The city approved funding for a new community garden! Help us choose the best location that serves everyone.',
        category: 'community',
        author: 'Green Spaces Initiative',
        avatar: '',
        createdAt: Date.now() - 6 * 60 * 60 * 1000, // 6 hours ago
        expiresAt: Date.now() + 7 * 24 * 60 * 60 * 1000, // 7 days from now
        options: [
          { id: 'a', text: 'Central Park (north side)', votes: 78, voters: [] },
          { id: 'b', text: 'Riverside Park', votes: 92, voters: [] },
          { id: 'c', text: 'School District Land', votes: 45, voters: [] },
        ],
        totalVotes: 215,
        userVote: null,
        comments: [],
        tags: ['community', 'environment', 'recreation'],
        featured: false,
        trending: false,
      }
    ];
    
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(sampleData));
    localStorage.setItem(LOCAL_STORAGE_KEY + '_updated', now.toString());
    return sampleData;
  }
  
  return JSON.parse(saved);
}

function getTimeAgo(ts: number) {
  const diff = Math.floor((Date.now() - ts) / 60000);
  if (diff < 1) return 'just now';
  if (diff < 60) return `${diff} min ago`;
  if (diff < 1440) return `${Math.floor(diff / 60)}h ago`;
  return new Date(ts).toLocaleDateString();
}

function getTimeLeft(expiresAt: number) {
  const diff = expiresAt - Date.now();
  if (diff <= 0) return 'Closed';
  const days = Math.floor(diff / (24 * 60 * 60 * 1000));
  const hours = Math.floor((diff % (24 * 60 * 60 * 1000)) / (60 * 60 * 1000));
  if (days > 0) return `${days}d ${hours}h left`;
  if (hours > 0) return `${hours}h left`;
  return 'Ending soon';
}

type Comment = { author: string; text: string; ts: number };
type PollOption = { id: string; text: string; votes: number; voters: string[] };
type Poll = {
  id: string;
  title: string;
  description: string;
  category: string;
  author: string;
  avatar: string;
  createdAt: number;
  expiresAt: number;
  options: PollOption[];
  totalVotes: number;
  userVote: string | null;
  comments: Comment[];
  tags: string[];
  featured: boolean;
  trending: boolean;
};

function CommunityPolls({ onBack }: CommunityPollsProps) {
  const [polls, setPolls] = useState<Poll[]>(getInitialPolls());
  const [category, setCategory] = useState<string>('all');
  const [showModal, setShowModal] = useState<boolean>(false);
  const [modalData, setModalData] = useState<{
    title: string;
    description: string;
    category: string;
    options: string[];
    duration: number;
  }>({
    title: '',
    description: '',
    category: 'community',
    options: ['', ''],
    duration: 7,
  });
  const [expandedPoll, setExpandedPoll] = useState<string | null>(null);
  const [comment, setComment] = useState<string>('');
  const [userPoints, setUserPoints] = useState<number>(150); // Gamification points
  const [notifications, setNotifications] = useState<number>(2);

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(polls));
  }, [polls]);

  // Filter and sort polls
  const filteredPolls = category === 'all' ? polls : polls.filter((p: Poll) => p.category === category);
  const trendingPolls = polls.filter((p: Poll) => p.trending).slice(0, 3);
  const featuredPolls = polls.filter((p: Poll) => p.featured);

  function handleVote(pollId: string, optionId: string) {
    setPolls((prevPolls: Poll[]) =>
      prevPolls.map((poll: Poll) => {
        if (poll.id === pollId && !poll.userVote && Date.now() < poll.expiresAt) {
          return {
            ...poll,
            options: poll.options.map((option: PollOption) =>
              option.id === optionId
                ? { ...option, votes: option.votes + 1, voters: [...option.voters, 'current_user'] }
                : option
            ),
            totalVotes: poll.totalVotes + 1,
            userVote: optionId,
          };
        }
        return poll;
      })
    );
    
    // Add points for voting
    setUserPoints(prev => prev + 5);
    setNotifications(prev => prev + 1);
  }

  function handleComment(pollId: string) {
    if (!comment.trim()) return;
    setPolls((prevPolls: Poll[]) =>
      prevPolls.map((poll: Poll) =>
        poll.id === pollId
          ? {
              ...poll,
              comments: [...poll.comments, { author: 'You', text: comment, ts: Date.now() }],
            }
          : poll
      )
    );
    setComment('');
    setUserPoints(prev => prev + 2); // Points for commenting
  }

  function addOption() {
    if (modalData.options.length < 6) {
      setModalData({ ...modalData, options: [...modalData.options, ''] });
    }
  }

  function removeOption(index: number) {
    if (modalData.options.length > 2) {
      setModalData({
        ...modalData,
        options: modalData.options.filter((_, i) => i !== index),
      });
    }
  }

  function handleCreatePoll() {
    if (!modalData.title.trim() || !modalData.description.trim()) return;
    const validOptions = modalData.options.filter(opt => opt.trim());
    if (validOptions.length < 2) return;

    const newPoll: Poll = {
      id: Date.now().toString(),
      title: modalData.title,
      description: modalData.description,
      category: modalData.category,
      author: 'You',
      avatar: '',
      createdAt: Date.now(),
      expiresAt: Date.now() + modalData.duration * 24 * 60 * 60 * 1000,
      options: validOptions.map((text, index) => ({
        id: index.toString(),
        text,
        votes: 0,
        voters: [],
      })),
      totalVotes: 0,
      userVote: null,
      comments: [],
      tags: [modalData.category],
      featured: false,
      trending: false,
    };

    setPolls([newPoll, ...polls]);
    setShowModal(false);
    setModalData({
      title: '',
      description: '',
      category: 'community',
      options: ['', ''],
      duration: 7,
    });
    setUserPoints(prev => prev + 10); // Points for creating poll
  }

  function getVotePercentage(option: PollOption, totalVotes: number) {
    return totalVotes > 0 ? Math.round((option.votes / totalVotes) * 100) : 0;
  }

  return (
    <div className="max-w-6xl mx-auto py-2 px-2 md:px-4">
      {/* Back Button */}
      {onBack && (
        <div className="mb-2">
          <button
            onClick={onBack}
            className="flex items-center space-x-2 text-gray-600 hover:text-gray-800 p-2 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Back to Community</span>
          </button>
        </div>
      )}
      
      <div className="flex flex-col lg:flex-row gap-8">
      {/* Sidebar */}
      <aside className="lg:w-80 w-full mb-6 lg:mb-0">
        <div className="space-y-6">
          {/* Header */}
          <div className="flex items-center gap-2 mb-4">
            <Vote className="w-6 h-6 text-purple-600" />
            <span className="font-bold text-lg">Community Polls</span>
            {notifications > 0 && (
              <span className="ml-2 bg-red-500 text-white rounded-full px-2 text-xs">{notifications}</span>
            )}
          </div>

          {/* User Stats */}
          <div className="bg-gradient-to-r from-purple-100 to-blue-100 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <Trophy className="w-5 h-5 text-yellow-600" />
              <span className="font-semibold">Your Points</span>
            </div>
            <div className="text-2xl font-bold text-purple-600">{userPoints}</div>
            <div className="text-sm text-gray-600">Vote & comment to earn more!</div>
          </div>

          {/* Trending Polls */}
          <div className="bg-white rounded-xl shadow p-4">
            <div className="font-semibold mb-3 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-orange-500" />
              Trending Polls
            </div>
            <div className="space-y-2">
              {trendingPolls.map((poll: Poll) => (
                <div
                  key={poll.id}
                  className="text-sm cursor-pointer hover:bg-gray-50 p-2 rounded"
                  onClick={() => setExpandedPoll(poll.id)}
                >
                  <div className="font-medium truncate">{poll.title}</div>
                  <div className="text-gray-500 flex items-center gap-2">
                    <Users className="w-3 h-3" />
                    {poll.totalVotes} votes
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Category Filters */}
          <div className="bg-white rounded-xl shadow p-4">
            <div className="font-semibold mb-3">Categories</div>
            <div className="space-y-1">
              {POLL_CATEGORIES.map(cat => (
                <button
                  key={cat.key}
                  className={`w-full text-left px-3 py-2 rounded text-sm font-medium transition ${
                    category === cat.key
                      ? 'bg-purple-100 text-purple-700 border border-purple-300'
                      : 'text-gray-600 hover:bg-gray-50'
                  }`}
                  onClick={() => setCategory(cat.key)}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-3">
              <BarChart3 className="text-purple-600 w-8 h-8" />
              Community Polls
            </h1>
            <p className="text-gray-600 mt-2">
              Have your say on local matters! Vote on community decisions, share your opinions, and help shape your neighborhood's future.
            </p>
          </div>
          <button
            className="bg-purple-600 text-white rounded-full p-3 shadow-lg hover:bg-purple-700 flex items-center gap-2"
            onClick={() => setShowModal(true)}
          >
            <PlusCircle className="w-5 h-5" />
            <span className="hidden md:inline">Create Poll</span>
          </button>
        </div>

        {/* Featured Polls */}
        {featuredPolls.length > 0 && (
          <div className="mb-8">
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
              <Trophy className="w-5 h-5 text-yellow-600" />
              Featured Polls
            </h2>
            <div className="grid gap-4">
              {featuredPolls.map((poll: Poll) => (
                <div key={poll.id} className="border-l-4 border-yellow-400 bg-yellow-50">
                  {/* Featured poll content would go here */}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Poll Feed */}
        <div className="space-y-6">
          {filteredPolls.length === 0 && (
            <div className="text-center text-gray-500 py-12">
              <Vote className="w-12 h-12 mx-auto mb-4 text-gray-400" />
              <div>No polls in this category yet.</div>
              <div>Be the first to create one!</div>
            </div>
          )}

          {filteredPolls.map((poll: Poll) => (
            <div
              key={poll.id}
              className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-all duration-300 hover:scale-[1.01] border border-gray-100"
            >
              {/* Poll Header */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="font-semibold text-gray-800">{poll.author}</span>
                    <span className="text-sm text-gray-500">{getTimeAgo(poll.createdAt)}</span>
                    {poll.trending && POLL_BADGES.trending}
                    {poll.totalVotes > 100 && POLL_BADGES.popular}
                    {Date.now() > poll.expiresAt && POLL_BADGES.closed}
                  </div>
                  <h3 className="text-xl font-bold mb-2">{poll.title}</h3>
                  <p className="text-gray-600 mb-3">{poll.description}</p>
                  <div className="flex items-center gap-4 text-sm text-gray-500 mb-4">
                    <span className="flex items-center gap-1">
                      <Users className="w-4 h-4" />
                      {poll.totalVotes} votes
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      {getTimeLeft(poll.expiresAt)}
                    </span>
                    <span className="px-2 py-1 bg-gray-100 rounded text-xs">
                      {POLL_CATEGORIES.find(c => c.key === poll.category)?.label}
                    </span>
                  </div>
                </div>
              </div>

              {/* Poll Options */}
              <div className="space-y-3 mb-4">
                {poll.options.map((option: PollOption) => {
                  const percentage = getVotePercentage(option, poll.totalVotes);
                  const isVoted = poll.userVote === option.id;
                  const canVote = !poll.userVote && Date.now() < poll.expiresAt;

                  return (
                    <div
                      key={option.id}
                      className={`relative border rounded-lg p-3 transition-all cursor-pointer ${
                        isVoted
                          ? 'border-purple-500 bg-purple-50'
                          : canVote
                          ? 'border-gray-200 hover:border-purple-300 hover:bg-purple-25'
                          : 'border-gray-200 bg-gray-50'
                      }`}
                      onClick={() => canVote && handleVote(poll.id, option.id)}
                    >
                      <div className="flex items-center justify-between relative z-10">
                        <span className={`font-medium ${isVoted ? 'text-purple-800' : 'text-gray-800'}`}>
                          {option.text}
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold">{percentage}%</span>
                          <span className="text-sm text-gray-500">({option.votes})</span>
                        </div>
                      </div>
                      {poll.userVote && (
                        <div
                          className="absolute left-0 top-0 bottom-0 bg-purple-200 rounded-lg transition-all duration-500"
                          style={{ width: `${percentage}%` }}
                        />
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Poll Actions */}
              <div className="flex items-center justify-between pt-4 border-t">
                <div className="flex items-center gap-4">
                  <button
                    className="flex items-center gap-1 text-gray-500 hover:text-purple-600 transition"
                    onClick={() => setExpandedPoll(expandedPoll === poll.id ? null : poll.id)}
                  >
                    <Eye className="w-4 h-4" />
                    {expandedPoll === poll.id ? 'Less' : 'More'}
                  </button>
                  <button className="flex items-center gap-1 text-gray-500 hover:text-blue-600 transition">
                    <Share2 className="w-4 h-4" />
                    Share
                  </button>
                </div>
                <div className="text-sm text-gray-500">
                  {poll.comments.length} comment{poll.comments.length !== 1 ? 's' : ''}
                </div>
              </div>

              {/* Expanded Content */}
              {expandedPoll === poll.id && (
                <div className="mt-4 pt-4 border-t">
                  <div className="mb-4">
                    <h4 className="font-semibold mb-2">Comments</h4>
                    <div className="space-y-3 max-h-48 overflow-y-auto">
                      {poll.comments.length === 0 && (
                        <div className="text-gray-400 text-sm">No comments yet. Be the first!</div>
                      )}
                      {poll.comments.map((comment, i) => (
                        <div key={i} className="flex gap-3">
                          <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                            <Users className="w-4 h-4 text-gray-500" />
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <span className="font-medium text-sm">{comment.author}</span>
                              <span className="text-xs text-gray-400">{getTimeAgo(comment.ts)}</span>
                            </div>
                            <div className="text-sm text-gray-800">{comment.text}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <input
                      className="flex-1 border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                      placeholder="Add a comment..."
                      value={comment}
                      onChange={e => setComment(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && handleComment(poll.id)}
                    />
                    <button
                      className="px-4 py-2 bg-purple-600 text-white rounded-lg text-sm hover:bg-purple-700 transition"
                      onClick={() => handleComment(poll.id)}
                    >
                      Comment
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </main>

      {/* Create Poll Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-lg p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <PlusCircle className="w-5 h-5" />
                Create New Poll
              </h2>
              <button
                className="text-gray-400 hover:text-gray-700"
                onClick={() => setShowModal(false)}
              >
                ×
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Poll Title</label>
                <input
                  className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="What would you like to ask?"
                  value={modalData.title}
                  onChange={e => setModalData({ ...modalData, title: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Description</label>
                <textarea
                  className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="Provide more context about your poll..."
                  rows={3}
                  value={modalData.description}
                  onChange={e => setModalData({ ...modalData, description: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Category</label>
                <select
                  className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  value={modalData.category}
                  onChange={e => setModalData({ ...modalData, category: e.target.value })}
                >
                  {POLL_CATEGORIES.filter(c => c.key !== 'all').map(cat => (
                    <option key={cat.key} value={cat.key}>
                      {cat.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Poll Options</label>
                <div className="space-y-2">
                  {modalData.options.map((option, index) => (
                    <div key={index} className="flex gap-2">
                      <input
                        className="flex-1 border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500"
                        placeholder={`Option ${index + 1}`}
                        value={option}
                        onChange={e => {
                          const newOptions = [...modalData.options];
                          newOptions[index] = e.target.value;
                          setModalData({ ...modalData, options: newOptions });
                        }}
                      />
                      {modalData.options.length > 2 && (
                        <button
                          className="px-3 py-2 text-red-500 hover:bg-red-50 rounded"
                          onClick={() => removeOption(index)}
                        >
                          ×
                        </button>
                      )}
                    </div>
                  ))}
                </div>
                {modalData.options.length < 6 && (
                  <button
                    className="mt-2 text-purple-600 hover:text-purple-700 text-sm"
                    onClick={addOption}
                  >
                    + Add option
                  </button>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Duration (days)</label>
                <select
                  className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  value={modalData.duration}
                  onChange={e => setModalData({ ...modalData, duration: parseInt(e.target.value) })}
                >
                  <option value={1}>1 day</option>
                  <option value={3}>3 days</option>
                  <option value={7}>1 week</option>
                  <option value={14}>2 weeks</option>
                  <option value={30}>1 month</option>
                </select>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition"
                onClick={() => setShowModal(false)}
              >
                Cancel
              </button>
              <button
                className="flex-1 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition"
                onClick={handleCreatePoll}
              >
                Create Poll
              </button>
            </div>
          </div>
        </div>
      )}
      </div>
    </div>
  );
}

export default CommunityPolls;