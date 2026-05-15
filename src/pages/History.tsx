import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  History as HistoryIcon, 
  Search, 
  Trash2, 
  ExternalLink, 
  QrCode, 
  Smartphone,
  Calendar,
  ChevronRight,
  Filter
} from 'lucide-react';
import { cn, formatDate } from '../lib/utils';
import { db, auth } from '../lib/firebase';
import { collection, query, where, orderBy, onSnapshot, deleteDoc, doc } from 'firebase/firestore';

const HistoryPage = () => {
  const [activeTab, setActiveTab] = useState<'scanned' | 'generated'>('scanned');
  const [scans, setScans] = useState<any[]>([]);
  const [gens, setGens] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const qScans = query(
      collection(db, 'scans'),
      where('userId', '==', auth.currentUser?.uid || 'anonymous'),
      orderBy('timestamp', 'desc')
    );
    const qGens = query(
      collection(db, 'generations'),
      where('userId', '==', auth.currentUser?.uid || 'anonymous'),
      orderBy('timestamp', 'desc')
    );

    const unsubScans = onSnapshot(qScans, (snap) => {
      setScans(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setLoading(false);
    });

    const unsubGens = onSnapshot(qGens, (snap) => {
      setGens(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    return () => {
      unsubScans();
      unsubGens();
    };
  }, []);

  const handleDelete = async (coll: string, id: string) => {
    try {
      await deleteDoc(doc(db, coll, id));
    } catch (err) {
      console.error("Delete failed:", err);
    }
  };

  return (
    <div className="space-y-6 max-w-md mx-auto min-h-screen pb-20">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Activity Cloud</h1>
        <button className="glass-card p-2 text-white/40"><Filter size={20} /></button>
      </header>

      {/* Tabs */}
      <div className="glass-card p-1 flex gap-1">
        {(['scanned', 'generated'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={cn(
              "flex-1 py-3 text-sm font-bold uppercase tracking-wider rounded-xl transition-all",
              activeTab === tab ? "bg-white/10 text-white shadow-inner" : "text-white/30"
            )}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="glass-card flex items-center px-4 h-12">
        <Search className="w-4 h-4 text-white/20 mr-3" />
        <input 
          type="text" 
          placeholder={`Search ${activeTab} items...`}
          className="bg-transparent text-sm w-full outline-none placeholder:text-white/10"
        />
      </div>

      {/* List */}
      <div className="space-y-3">
        {loading ? (
          [1, 2, 3].map(i => <div key={i} className="glass-card h-20 animate-pulse" />)
        ) : (activeTab === 'scanned' ? scans : gens).length === 0 ? (
          <div className="text-center py-20 text-white/20">
            <HistoryIcon size={48} className="mx-auto mb-4 opacity-10" />
            <p>No records found in cloud.</p>
          </div>
        ) : (activeTab === 'scanned' ? scans : gens).map((item) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            className="glass-card p-4 flex items-center gap-4 group"
          >
            <div className={cn(
              "w-12 h-12 rounded-2xl flex items-center justify-center shrink-0",
              activeTab === 'scanned' ? "bg-blue-500/10" : "bg-purple-500/10"
            )}>
              {activeTab === 'scanned' ? <Smartphone className="text-blue-400 w-6 h-6" /> : <QrCode className="text-purple-400 w-6 h-6" />}
            </div>
            
            <div className="flex-1 min-w-0">
              <h4 className="text-sm font-bold truncate pr-4">
                {activeTab === 'scanned' ? item.content : `${item.type.toUpperCase()}: ${item.content}`}
              </h4>
              <div className="flex items-center gap-3 mt-1 text-[10px] text-white/30">
                <span className="flex items-center gap-1"><Calendar size={10} /> {formatDate(item.timestamp)}</span>
              </div>
            </div>

            <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
              <button 
                onClick={() => handleDelete(activeTab === 'scanned' ? 'scans' : 'generations', item.id)}
                className="p-2 text-red-400/50 hover:text-red-400"
              >
                <Trash2 size={16} />
              </button>
              <button className="p-2 text-white/30 hover:text-white">
                <ChevronRight size={16} />
              </button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default HistoryPage;
