import { useState, useEffect } from 'react';
import { MessageCircle, Flame, ThumbsUp, PlusCircle, Bell, Star, CheckCircle, Pin, UserCircle, Image as ImageIcon, ArrowLeft } from 'lucide-react';

interface LocalDiscussionsV2Props {
  onBack?: () => void;
}

const CATEGORIES = [
  { key: 'all', label: 'All' },
  { key: 'safety', label: 'Safety' },
  { key: 'events', label: 'Events' },
  { key: 'repairs', label: 'Repairs' },
  { key: 'social', label: 'Social' },
];

const BADGES = {
  hot: <Flame className="w-4 h-4 text-orange-500 inline" />,
  top: <Star className="w-4 h-4 text-yellow-500 inline" />,
  new: <span className="inline-block text-blue-500 text-xs font-bold ml-1">🆕</span>,
  pinned: <Pin className="w-4 h-4 text-green-500 inline" />,
  resolved: <CheckCircle className="w-4 h-4 text-green-600 inline" />,
};

const LOCAL_STORAGE_KEY = 'community_discussions_v2';

function getInitialDiscussions() {
  const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
  const lastUpdate = localStorage.getItem(LOCAL_STORAGE_KEY + '_updated');
  const now = Date.now();
  
  // If no saved data or it's been more than 1 hour, use sample data
  if (!saved || !lastUpdate || (now - parseInt(lastUpdate)) > 60 * 60 * 1000) {
    const sampleData = [
      {
        id: '1',
        title: 'Street Light Outage on Oak Avenue',
        desc: 'The street lights on Oak Avenue between 5th and 7th street have been out for 3 days. This is creating safety concerns for pedestrians and drivers. Has anyone reported this to the city yet?',
        cat: 'safety',
        image: '',
        author: 'Sarah Chen',
        avatar: '',
        ts: Date.now() - 2 * 60 * 60 * 1000, // 2 hours ago
        likes: 12,
        comments: [
          { author: 'Mike Johnson', text: 'I called the city yesterday, they said it will be fixed within 48 hours.', ts: Date.now() - 1 * 60 * 60 * 1000 },
          { author: 'Lisa Park', text: 'Same issue on Maple Street last month, took them a week to fix.', ts: Date.now() - 30 * 60 * 1000 }
        ],
        pinned: true,
        resolved: false,
      },
      {
        id: '2',
        title: 'Community BBQ This Weekend!',
        desc: 'Hey neighbors! We are organizing a community BBQ this Saturday at Central Park. Bring your family and friends. We will have music, games for kids, and lots of food. RSVP if you can make it!',
        cat: 'events',
        image: '',
        author: 'Alex Rodriguez',
        avatar: '',
        ts: Date.now() - 30 * 60 * 1000, // 30 min ago
        likes: 25,
        comments: [
          { author: 'Emma Wilson', text: 'Count us in! What should we bring?', ts: Date.now() - 15 * 60 * 1000 },
          { author: 'Tom Davis', text: 'Sounds great! I can bring my grill if needed.', ts: Date.now() - 10 * 60 * 1000 },
          { author: 'Nina Kumar', text: 'My kids are so excited! What time does it start?', ts: Date.now() - 5 * 60 * 1000 }
        ],
        pinned: false,
        resolved: false,
      },
      {
        id: '3',
        title: 'Pothole on Elm Street Needs Repair',
        desc: 'There is a large pothole on Elm Street right in front of house #234. It is getting worse with each rain and damaging cars. Someone needs to report this urgently.',
        cat: 'repairs',
        image: '',
        author: 'David Thompson',
        avatar: '',
        ts: Date.now() - 6 * 60 * 60 * 1000, // 6 hours ago
        likes: 8,
        comments: [
          { author: 'Maria Garcia', text: 'I damaged my tire there yesterday! Definitely needs fixing.', ts: Date.now() - 4 * 60 * 60 * 1000 }
        ],
        pinned: false,
        resolved: true,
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

function getSnippet(text: string) {
  return text.length > 60 ? text.slice(0, 60) + '…' : text;
}

type Comment = { author: string; text: string; ts: number };
type Discussion = {
  id: string;
  title: string;
  desc: string;
  cat: string;
  image: string;
  author: string;
  avatar: string;
  ts: number;
  likes: number;
  comments: Comment[];
  pinned: boolean;
  resolved: boolean;
};

function LocalDiscussionsV2({ onBack }: LocalDiscussionsV2Props) {
  const placeholderAvatar = <UserCircle className="w-7 h-7 text-gray-400" />;
  const [discussions, setDiscussions] = useState<Discussion[]>(getInitialDiscussions());
  const [category, setCategory] = useState<string>('all');
  const [showModal, setShowModal] = useState<boolean>(false);
  const [modalData, setModalData] = useState<{ title: string; desc: string; cat: string; image: string }>({ title: '', desc: '', cat: 'all', image: '' });
  const [expanded, setExpanded] = useState<string | null>(null);
  const [comment, setComment] = useState<string>('');
  const [notif, setNotif] = useState<number>(0);
  const [followed, setFollowed] = useState<Record<string, boolean>>({});

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(discussions));
  }, [discussions]);

  // Trending: most comments/likes in last 7 days
  const trending = [...discussions]
    .filter((d: Discussion) => Date.now() - d.ts < 7 * 24 * 60 * 60 * 1000)
    .sort((a: Discussion, b: Discussion) => (b.comments.length + (b.likes || 0)) - (a.comments.length + (a.likes || 0)))
    .slice(0, 3);
  const mostLiked = [...discussions].sort((a: Discussion, b: Discussion) => (b.likes || 0) - (a.likes || 0)).slice(0, 3);

  const filtered = category === 'all' ? discussions : discussions.filter((d: Discussion) => d.cat === category);

  function handleLike(id: string) {
    setDiscussions((ds: Discussion[]) => ds.map((d: Discussion) => d.id === id ? { ...d, likes: (d.likes || 0) + 1 } : d));
  }
  function handleComment(id: string) {
    if (!comment.trim()) return;
    setDiscussions((ds: Discussion[]) => ds.map((d: Discussion) => d.id === id ? { ...d, comments: [...d.comments, { author: 'You', text: comment, ts: Date.now() }] } : d));
    setComment('');
    setNotif((n: number) => n + 1);
  }
  function handleFollow(id: string) {
    setFollowed((f: Record<string, boolean>) => ({ ...f, [id]: !f[id] }));
  }
  function handlePost() {
    if (!modalData.title.trim() || !modalData.desc.trim()) return;
    setDiscussions([
      {
        id: Date.now().toString(),
        title: modalData.title,
        desc: modalData.desc,
        cat: modalData.cat,
        image: modalData.image,
        author: 'You',
        avatar: '',
        ts: Date.now(),
        likes: 0,
        comments: [],
        pinned: false,
        resolved: false,
      },
      ...discussions,
    ]);
    setShowModal(false);
    setModalData({ title: '', desc: '', cat: 'all', image: '' });
  }

  return (
    <div className="max-w-5xl mx-auto py-2 px-2 md:px-4">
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
      
      <div className="flex flex-col md:flex-row gap-8">
      {/* Sidebar */}
      <aside className="md:w-64 w-full mb-6 md:mb-0">
        <div className="flex items-center gap-2 mb-4">
          <Bell className="w-6 h-6 text-blue-600" />
          <span className="font-bold text-lg">Community Hub</span>
          {notif > 0 && <span className="ml-2 bg-red-500 text-white rounded-full px-2 text-xs">{notif}</span>}
        </div>
        <div className="mb-6">
          <div className="font-semibold mb-2">Hot Discussions {BADGES.hot}</div>
          <ul className="space-y-1">
            {trending.map((d: Discussion) => (
              <li key={d.id} className="flex items-center gap-2 text-sm">
                {BADGES.hot} <span className="truncate">{d.title}</span>
              </li>
            ))}
            {trending.length === 0 && <li className="text-gray-400">No trending topics</li>}
          </ul>
        </div>
        <div className="mb-6">
          <div className="font-semibold mb-2">Most Liked {BADGES.top}</div>
          <ul className="space-y-1">
            {mostLiked.map((d: Discussion) => (
              <li key={d.id} className="flex items-center gap-2 text-sm">
                {BADGES.top} <span className="truncate">{d.title}</span>
              </li>
            ))}
            {mostLiked.length === 0 && <li className="text-gray-400">No liked posts</li>}
          </ul>
        </div>
        <div className="mb-6">
          <div className="font-semibold mb-2">Category Filters</div>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map(cat => (
              <button
                key={cat.key}
                className={`px-3 py-1 rounded-full text-xs font-medium border ${category === cat.key ? 'bg-blue-100 text-blue-700 border-blue-400' : 'bg-gray-100 text-gray-600 border-gray-200'} transition`}
                onClick={() => setCategory(cat.key)}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>
      </aside>
      {/* Main Feed */}
      <main className="flex-1">
        <div className="flex items-center gap-3 mb-2">
          <MessageCircle className="text-blue-600 w-8 h-8" />
          <h2 className="text-2xl font-bold">Local Discussions</h2>
        </div>
        <div className="mb-4 text-gray-700 flex items-center gap-2">
          <span>Join your neighborhood conversations! Share ideas, report local issues, and get advice from fellow residents. Stay informed, comment, and make a real impact in your community.</span>
        </div>
        <div className="relative">
          <button
            className="fixed md:static bottom-8 right-8 z-20 bg-blue-600 text-white rounded-full p-4 shadow-lg hover:bg-blue-700 flex items-center gap-2"
            onClick={() => setShowModal(true)}
            style={{ minWidth: 56 }}
          >
            <PlusCircle className="w-6 h-6" />
            <span className="hidden md:inline">Post an Issue/Question</span>
          </button>
        </div>
        {/* Feed */}
        <div className="mt-6 space-y-4">
          {filtered.length === 0 && <div className="text-gray-500">No discussions yet. Start one!</div>}
          {filtered.map((d: Discussion) => (
            <div
              key={d.id}
              className={`bg-white rounded-xl shadow p-4 transition transform hover:shadow-xl hover:scale-[1.01] cursor-pointer border-l-4 ${d.pinned ? 'border-green-400' : d.resolved ? 'border-green-600' : d.likes > 10 ? 'border-orange-400' : 'border-blue-200'}`}
              onClick={() => setExpanded(expanded === d.id ? null : d.id)}
            >
              <div className="flex items-center gap-2 mb-1">
                {d.avatar ? <img src={d.avatar} alt="avatar" className="w-7 h-7 rounded-full" /> : placeholderAvatar}
                <span className="font-semibold">{d.author}</span>
                <span className="text-xs text-gray-400 ml-2">{getTimeAgo(d.ts)}</span>
                {d.pinned && BADGES.pinned}
                {d.resolved && BADGES.resolved}
                {d.likes > 10 && BADGES.hot}
                {d.ts > Date.now() - 24*60*60*1000 && BADGES.new}
              </div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-lg">{d.title}</span>
                <span className="ml-2 px-2 py-0.5 rounded-full text-xs bg-gray-100 text-gray-600">{CATEGORIES.find(c => c.key === d.cat)?.label || 'Other'}</span>
              </div>
              {d.image && <img src={d.image} alt="attachment" className="w-24 h-16 object-cover rounded mt-2" />}
              <div className="text-gray-700 mt-1 mb-2">{getSnippet(d.desc)}</div>
              <div className="flex items-center gap-4 text-sm">
                <button className="flex items-center gap-1 text-gray-500 hover:text-blue-600" onClick={e => { e.stopPropagation(); handleLike(d.id); }}><ThumbsUp className="w-4 h-4" /> {d.likes || 0}</button>
                <span className="flex items-center gap-1 text-gray-500"><MessageCircle className="w-4 h-4" /> {d.comments.length}</span>
                <button className={`ml-auto flex items-center gap-1 text-xs px-2 py-1 rounded ${followed[d.id] ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-500 hover:bg-blue-50 hover:text-blue-700'}`} onClick={e => { e.stopPropagation(); handleFollow(d.id); }}>{followed[d.id] ? 'Following' : 'Follow'}</button>
              </div>
              {/* Inline comments */}
              {expanded === d.id && (
                <div className="mt-4 border-t pt-3">
                  <div className="mb-2 font-semibold text-gray-700">Comments</div>
                  <div className="space-y-2 max-h-40 overflow-y-auto">
                    {d.comments.length === 0 && <div className="text-gray-400 text-sm">No comments yet.</div>}
                    {d.comments.map((c: Comment, i: number) => (
                      <div key={i} className="flex items-start gap-2">
                        {placeholderAvatar}
                        <div>
                          <div className="font-semibold text-sm">{c.author} <span className="text-xs text-gray-400">{getTimeAgo(c.ts)}</span></div>
                          <div className="text-gray-800 text-sm">{c.text}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="flex gap-2 mt-2">
                    <input
                      className="flex-1 border rounded p-2 text-sm"
                      placeholder="Type your comment..."
                      value={comment}
                      onChange={e => setComment(e.target.value)}
                      onKeyDown={e => { if (e.key === 'Enter') handleComment(d.id); }}
                    />
                    <button className="px-3 py-1 bg-blue-600 text-white rounded text-sm" onClick={() => handleComment(d.id)}>Comment</button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </main>
      {/* Modal for new post */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-30">
          <div className="bg-white rounded-xl shadow-lg p-6 w-full max-w-md relative">
            <button className="absolute top-2 right-2 text-gray-400 hover:text-gray-700" onClick={() => setShowModal(false)}>&times;</button>
            <div className="text-lg font-bold mb-2 flex items-center gap-2"><PlusCircle className="w-5 h-5" /> New Discussion</div>
            <input
              className="block w-full mb-2 p-2 border rounded"
              placeholder="Title"
              value={modalData.title}
              onChange={e => setModalData({ ...modalData, title: e.target.value })}
            />
            <textarea
              className="block w-full mb-2 p-2 border rounded"
              placeholder="Description"
              value={modalData.desc}
              onChange={e => setModalData({ ...modalData, desc: e.target.value })}
            />
            <div className="mb-2">
              <label className="block text-xs mb-1">Category</label>
              <select
                className="w-full border rounded p-2"
                value={modalData.cat}
                onChange={e => setModalData({ ...modalData, cat: e.target.value })}
              >
                {CATEGORIES.filter(c => c.key !== 'all').map(cat => (
                  <option key={cat.key} value={cat.key}>{cat.label}</option>
                ))}
              </select>
            </div>
            <div className="mb-2">
              <label className="block text-xs mb-1">Image (URL)</label>
              <div className="flex gap-2 items-center">
                <input
                  className="flex-1 border rounded p-2"
                  placeholder="Paste image URL (optional)"
                  value={modalData.image}
                  onChange={e => setModalData({ ...modalData, image: e.target.value })}
                />
                <ImageIcon className="w-5 h-5 text-gray-400" />
              </div>
            </div>
            <button className="w-full mt-2 bg-blue-600 text-white py-2 rounded font-semibold hover:bg-blue-700" onClick={handlePost}>Post</button>
          </div>
        </div>
      )}
      </div>
    </div>
  );
}

export default LocalDiscussionsV2;