import { useState, useEffect } from 'react';
import { Trophy, Brain, Lightbulb, Plus, Rocket, Award, Loader2, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

type User = {
  id: string;
  name: string;
  points: number;
  badges: string[];
};

type Riddle = {
  id: string;
  userId: string;
  riddleName: string;
  logicLearned: string;
  startupIdea: string;
  date: string;
};

export default function App() {
  const [users, setUsers] = useState<User[]>([]);
  const [riddles, setRiddles] = useState<Riddle[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Form State
  const [selectedUser, setSelectedUser] = useState<string>("user1");
  const [riddleName, setRiddleName] = useState("");
  const [logicLearned, setLogicLearned] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const fetchData = async () => {
    try {
      const [usersRes, riddlesRes] = await Promise.all([
        fetch('/api/users'),
        fetch('/api/riddles')
      ]);
      const usersData = await usersRes.json();
      const riddlesData = await riddlesRes.json();
      setUsers(usersData);
      setRiddles(riddlesData);
    } catch (err) {
      console.error("Failed to fetch data", err);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await fetch('/api/riddles', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          userId: selectedUser,
          riddleName,
          logicLearned
        })
      });
      // Reset and refetch
      setIsModalOpen(false);
      setRiddleName('');
      setLogicLearned('');
      await fetchData();
    } catch (err) {
      console.error("Failed to submit riddle", err);
    } finally {
      setIsLoading(false);
    }
  };

  const getUserName = (id: string) => users.find(u => u.id === id)?.name || "Unknown";

  return (
    <div className="min-h-screen font-sans selection:bg-blue-900 selection:text-white pb-20">
      
      {/* HEADER */}
      <header className="border-b border-blue-900/40 bg-slate-950/80 backdrop-blur-xl sticky top-0 z-40">
        <div className="max-w-5xl mx-auto px-4 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center shadow-[0_0_20px_rgba(37,99,235,0.4)]">
              <Rocket className="text-white w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-white font-mono">Billionaire Builders</h1>
              <p className="text-xs text-blue-400 uppercase tracking-widest font-semibold flex items-center gap-1">
                <Brain className="w-3 h-3" /> Riddle Tracker X AI Idea Gen
              </p>
            </div>
          </div>
          <button
            onClick={() => setIsModalOpen(true)}
            className="hidden sm:flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white px-5 py-2.5 rounded-full font-semibold transition-all shadow-[0_0_15px_rgba(37,99,235,0.3)] hover:shadow-[0_0_25px_rgba(37,99,235,0.6)]"
          >
            <Plus className="w-4 h-4" /> Log Riddle
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 mt-12 grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* LEADERBOARD (LEFT COL) */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 relative overflow-hidden backdrop-blur-sm">
            {/* Ambient glow */}
            <div className="absolute -top-24 -right-24 w-48 h-48 bg-blue-600/20 rounded-full blur-[60px]" />
            
            <h2 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-6 flex items-center gap-2">
              <Trophy className="w-4 h-4 text-yellow-500" /> Leaderboard
            </h2>
            
            <div className="space-y-4 relative z-10">
              {users.map((user, index) => (
                <div key={user.id} className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col gap-3 transition-colors hover:border-blue-900/50">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${index === 0 ? 'bg-yellow-500/20 text-yellow-500' : 'bg-slate-800 text-slate-300'}`}>
                        #{index + 1}
                      </div>
                      <span className="font-semibold text-white">{user.name}</span>
                    </div>
                    <div className="font-mono text-xl font-bold text-blue-400">
                      {user.points} <span className="text-xs text-slate-500">pts</span>
                    </div>
                  </div>
                  
                  {/* Badges */}
                  <div className="flex flex-wrap gap-2">
                    {user.badges.map(badge => (
                      <span key={badge} className="px-2 py-1 rounded bg-blue-900/30 text-blue-300 text-[10px] font-mono uppercase tracking-wider border border-blue-800/50 flex items-center gap-1.5">
                        <Award className="w-3 h-3" /> {badge}
                      </span>
                    ))}
                    {user.badges.length === 0 && (
                      <span className="text-xs text-slate-600 italic">No badges yet</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* FEED (RIGHT COL) */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
              <LineChartIcon className="w-4 h-4 text-blue-500" /> Knowledge Vault
            </h2>
            <div className="text-xs text-slate-500 font-mono">
              {riddles.length} entries
            </div>
          </div>

          <div className="space-y-6">
            {riddles.length === 0 ? (
              <div className="text-center py-20 border border-dashed border-slate-800 rounded-2xl bg-slate-900/20">
                <Brain className="w-12 h-12 text-slate-700 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-slate-300">No riddles solved yet</h3>
                <p className="text-sm text-slate-500 mt-2">Log your first riddle to get startup ideas!</p>
              </div>
            ) : (
              riddles.map((riddle) => (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  key={riddle.id} 
                  className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 group hover:bg-slate-900 transition-colors"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-xl font-bold text-white group-hover:text-blue-400 transition-colors">
                        {riddle.riddleName}
                      </h3>
                      <div className="text-xs text-slate-500 mt-1 font-mono">
                        Solved by <span className="text-blue-300">{getUserName(riddle.userId)}</span> • {new Date(riddle.date).toLocaleDateString()}
                      </div>
                    </div>
                  </div>

                  <div className="bg-slate-950 rounded-xl p-4 border border-slate-800/80 mb-4">
                    <div className="text-[10px] text-slate-500 uppercase font-mono mb-2">Logic Learned</div>
                    <p className="text-slate-300 text-sm leading-relaxed">{riddle.logicLearned}</p>
                  </div>

                  {/* AI Startup Idea */}
                  <div className="bg-blue-950/20 rounded-xl p-4 border border-blue-900/50 relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-1 h-full bg-blue-600" />
                    <div className="text-[10px] text-blue-400 font-bold uppercase tracking-widest mb-2 flex items-center gap-1.5">
                      <Lightbulb className="w-3 h-3 text-yellow-400" /> Startup Idea Generated
                    </div>
                    
                    {/* Render Markdown-like text safely but simply for the preview */}
                    <div className="text-blue-100/90 text-sm leading-relaxed whitespace-pre-wrap">
                      {riddle.startupIdea}
                    </div>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </div>
      </main>

      {/* FAB for mobile */}
      <button
        onClick={() => setIsModalOpen(true)}
        className="sm:hidden fixed bottom-6 right-6 w-14 h-14 bg-blue-600 rounded-full flex items-center justify-center shadow-[0_0_20px_rgba(37,99,235,0.5)] z-50 text-white"
      >
        <Plus className="w-6 h-6" />
      </button>

      {/* MODAL */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm"
              onClick={() => !isLoading && setIsModalOpen(false)}
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-slate-900 border border-slate-700 w-full max-w-lg rounded-3xl overflow-hidden relative z-10 shadow-2xl"
            >
              <div className="p-6 border-b border-slate-800 flex justify-between items-center">
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <Brain className="text-blue-500 w-5 h-5" /> Log Daily Riddle
                </h2>
                <button onClick={() => !isLoading && setIsModalOpen(false)} className="text-slate-400 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-5 flex flex-col">
                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-slate-400 mb-2">Who solved it?</label>
                  <div className="grid grid-cols-2 gap-3">
                    {users.map(u => (
                      <button
                        type="button"
                        key={u.id}
                        onClick={() => setSelectedUser(u.id)}
                        className={`py-3 px-4 rounded-xl border text-sm font-semibold transition-all ${selectedUser === u.id ? 'bg-blue-600/20 border-blue-500 text-blue-300 shadow-[0_0_15px_rgba(37,99,235,0.2)]' : 'bg-slate-950 border-slate-800 text-slate-400 hover:bg-slate-800'}`}
                      >
                        {u.name}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-slate-400 mb-2">Riddle Name / Short Desc</label>
                  <input 
                    required
                    maxLength={100}
                    type="text"
                    placeholder="e.g. The Two Doors..."
                    value={riddleName}
                    onChange={e => setRiddleName(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white placeholder:text-slate-600 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-slate-400 mb-2">Logic Learned / Core Concept</label>
                  <textarea 
                    required
                    placeholder="What principle did this teach us? e.g. Working backwards from the solution, asking meta-questions..."
                    value={logicLearned}
                    onChange={e => setLogicLearned(e.target.value)}
                    className="w-full h-28 bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white placeholder:text-slate-600 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors resize-none mb-2"
                  />
                  <p className="text-[10px] text-blue-400/80 font-mono italic">
                    AI will generate a startup product idea based precisely on this logic.
                  </p>
                </div>

                <div className="pt-4 mt-2 border-t border-slate-800">
                  <button 
                    type="submit" 
                    disabled={isLoading}
                    className="w-full bg-white text-black hover:bg-slate-200 disabled:opacity-50 disabled:cursor-not-allowed font-bold text-lg py-4 rounded-xl flex items-center justify-center gap-2 transition-colors"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin text-blue-600" /> Generating Startup Idea...
                      </>
                    ) : (
                      <>
                        <Rocket className="w-5 h-5 text-blue-600" /> Submit & Generate Startup Idea
                      </>
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

// Simple missing icon component
function LineChartIcon(props: React.ComponentProps<'svg'>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 3v18h18" />
      <path d="m19 9-5 5-4-4-3 3" />
    </svg>
  );
}
