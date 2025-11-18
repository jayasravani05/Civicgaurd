import React, { useState, useEffect } from 'react';
import { MessageCircle, Flame, ThumbsUp, PlusCircle } from 'lucide-react';

type Message = { author: string; text: string; timestamp: number };
type Discussion = {
  id: string;
  title: string;
  author: string;
  messages: Message[];
  likes?: number;
};

const LOCAL_STORAGE_KEY = 'community_discussions';

const getInitialDiscussions = (): Discussion[] => {
  const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
  if (saved) return JSON.parse(saved);
  return [];
};

const LocalDiscussions: React.FC = () => {
  const [discussions, setDiscussions] = useState<Discussion[]>(getInitialDiscussions());
  const [showNew, setShowNew] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newMessage, setNewMessage] = useState('');
  const [selected, setSelected] = useState<Discussion | null>(null);
  const [reply, setReply] = useState('');
  const [likeMap, setLikeMap] = useState<{ [id: string]: boolean }>({});

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(discussions));
  }, [discussions]);

  const handleNewDiscussion = () => {
    if (!newTitle.trim() || !newMessage.trim()) return;
    const discussion: Discussion = {
      id: Date.now().toString(),
      title: newTitle,
      author: 'You',
      messages: [
        { author: 'You', text: newMessage, timestamp: Date.now() }
      ],
      likes: 0
    };
    setDiscussions([discussion, ...discussions]);
    setShowNew(false);
    setNewTitle('');
    setNewMessage('');
  };

  const handleLike = (id: string) => {
    if (likeMap[id]) return;
    setDiscussions(discussions.map(d => d.id === id ? { ...d, likes: (d.likes || 0) + 1 } : d));
    setLikeMap({ ...likeMap, [id]: true });
  };

  const handleReply = () => {
    if (!reply.trim() || !selected) return;
    const updated = discussions.map(d =>
      d.id === selected.id
        ? { ...d, messages: [...d.messages, { author: 'You', text: reply, timestamp: Date.now() }] }
        : d
    );
    setDiscussions(updated);
    setSelected({ ...selected, messages: [...selected.messages, { author: 'You', text: reply, timestamp: Date.now() }] });
    setReply('');
  };

  // Trending: top 3 by most messages
  const trending = [...discussions].sort((a, b) => (b.messages.length) - (a.messages.length)).slice(0, 3);

  return (
    <div className="max-w-2xl mx-auto py-8 px-4">
      <div className="flex items-center gap-3 mb-2">
        <MessageCircle className="text-blue-600 w-8 h-8" />
        <h2 className="text-2xl font-bold">Local Discussions</h2>
      </div>
      <div className="mb-4 text-gray-700 flex items-center gap-2">
        <span>Join your neighborhood conversations! Share ideas, report local issues, and get advice from fellow residents. Stay informed and make a real impact in your community.</span>
      </div>
      {!selected ? (
        <>
          <button
            className="mb-4 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 flex items-center gap-2 shadow"
            onClick={() => setShowNew(true)}
          >
            <PlusCircle className="w-5 h-5" /> Post an Issue/Question
          </button>
          {showNew && (
            <div className="mb-6 p-4 bg-gray-50 rounded shadow">
              <input
                className="block w-full mb-2 p-2 border rounded"
                placeholder="Discussion Title"
                value={newTitle}
                onChange={e => setNewTitle(e.target.value)}
              />
              <textarea
                className="block w-full mb-2 p-2 border rounded"
                placeholder="Message"
                value={newMessage}
                onChange={e => setNewMessage(e.target.value)}
              />
              <button
                className="px-3 py-1 bg-green-600 text-white rounded mr-2"
                onClick={handleNewDiscussion}
              >
                Post
              </button>
              <button
                className="px-3 py-1 bg-gray-300 rounded"
                onClick={() => setShowNew(false)}
              >
                Cancel
              </button>
            </div>
          )}
          {/* Trending Section */}
          {trending.length > 0 && (
            <div className="mb-6">
              <div className="flex items-center gap-2 mb-2 text-orange-600 font-semibold">
                <Flame className="w-5 h-5" /> Hot Discussions
              </div>
              <div className="flex flex-col gap-2">
                {trending.map(d => (
                  <div
                    key={d.id}
                    className="bg-orange-50 border-l-4 border-orange-400 rounded p-3 flex items-center gap-3 cursor-pointer hover:bg-orange-100 transition"
                    onClick={() => setSelected(d)}
                  >
                    <MessageCircle className="text-orange-500 w-5 h-5" />
                    <span className="font-semibold">{d.title}</span>
                    <span className="ml-auto text-xs text-gray-500">{d.messages.length} messages</span>
                  </div>
                ))}
              </div>
            </div>
          )}
          <div className="space-y-4">
            {discussions.length === 0 && <div className="text-gray-500">No discussions yet. Start one!</div>}
            {discussions.map(d => (
              <div
                key={d.id}
                className="bg-white rounded shadow p-4 cursor-pointer hover:bg-blue-50 flex items-center gap-3 transition"
                onClick={() => setSelected(d)}
              >
                <MessageCircle className="text-blue-400 w-5 h-5" />
                <div className="flex-1">
                  <div className="font-semibold text-lg flex items-center gap-2">
                    {d.title}
                    {d.messages.length > 5 && <Flame className="w-4 h-4 text-orange-500" />}
                  </div>
                  <div className="text-sm text-gray-500">By {d.author} • {d.messages.length} message{d.messages.length > 1 ? 's' : ''}</div>
                </div>
                <button
                  className={`flex items-center gap-1 px-2 py-1 rounded text-xs ${likeMap[d.id] ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-500 hover:bg-blue-50 hover:text-blue-700'}`}
                  onClick={e => { e.stopPropagation(); handleLike(d.id); }}
                  disabled={!!likeMap[d.id]}
                  title={likeMap[d.id] ? 'You liked this' : 'Like'}
                >
                  <ThumbsUp className="w-4 h-4" /> {d.likes || 0}
                </button>
              </div>
            ))}
          </div>
        </>
      ) : (
        <div className="bg-white rounded shadow p-4">
          <button className="mb-4 text-blue-600 hover:underline" onClick={() => setSelected(null)}>&larr; Back to Discussions</button>
          <div className="font-bold text-xl mb-2 flex items-center gap-2">
            <MessageCircle className="text-blue-400 w-5 h-5" /> {selected.title}
          </div>
          <div className="mb-4 space-y-2">
            {selected.messages.map((m, i) => (
              <div key={i} className="border-b pb-2">
                <div className="text-sm text-gray-700 font-semibold flex items-center gap-2">
                  {m.author} <span className="text-xs text-gray-400">{new Date(m.timestamp).toLocaleString()}</span>
                </div>
                <div className="text-gray-800">{m.text}</div>
              </div>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              className="flex-1 border rounded p-2"
              placeholder="Type your reply..."
              value={reply}
              onChange={e => setReply(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') handleReply(); }}
            />
            <button className="px-3 py-1 bg-blue-600 text-white rounded" onClick={handleReply}>Reply</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default LocalDiscussions;
