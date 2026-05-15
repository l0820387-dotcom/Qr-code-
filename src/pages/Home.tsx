import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Zap, 
  ArrowUpRight, 
  QrCode, 
  ShieldCheck, 
  Smartphone,
  ChevronRight,
  Sparkles,
  LogOut,
  Bell,
  X
} from 'lucide-react';
import { cn } from '../lib/utils';
import { useNavigate } from 'react-router-dom';
import { auth, db } from '../lib/firebase';
import { signOut, onAuthStateChanged } from 'firebase/auth';
import { collection, query, orderBy, limit, onSnapshot, doc } from 'firebase/firestore';

const Home = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState<any>(auth.currentUser);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [config, setConfig] = useState<any>({ appName: 'QRX Pro' });

  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, (u) => setUser(u));
    const qSnap = query(collection(db, 'notifications'), orderBy('timestamp', 'desc'), limit(1));
    const unsubNotif = onSnapshot(qSnap, (snapshot) => {
      setNotifications(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    const unsubConfig = onSnapshot(doc(db, 'config', 'global'), (s) => {
      if (s.exists()) setConfig(s.data());
    });

    return () => {
      unsubAuth();
      unsubNotif();
      unsubConfig();
    };
  }, []);
  
  const handleSignOut = async () => {
    await signOut(auth);
    navigate('/auth');
  };

  return (
    <div className="space-y-8 max-w-md mx-auto">
      {/* Notifications Banner */}
      <AnimatePresence>
        {notifications.length > 0 && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="glass-card bg-primary/10 border-primary/20 p-4 relative group">
              <div className="flex gap-4">
                <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
                  <Bell className="text-primary w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-primary">{notifications[0].title}</h4>
                  <p className="text-[11px] opacity-70 leading-relaxed">{notifications[0].message}</p>
                </div>
              </div>
              <button 
                onClick={() => setNotifications([])}
                className="absolute top-2 right-2 p-1 text-white/20 hover:text-white transition-colors"
                title="Dismiss"
              >
                <X size={14} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            {config.appName?.split(' ')[0]} <span className="text-primary">{config.appName?.split(' ').slice(1).join(' ')}</span>
          </h1>
          <p className="text-white/50 text-sm">Welcome back, {user?.displayName || user?.email?.split('@')[0] || 'User'}</p>
        </div>
        <div className="flex gap-2">
          {user?.email === 'l0820387@gmail.com' && (
            <button 
              onClick={() => navigate('/admin')}
              className="w-10 h-10 rounded-full glass-card flex items-center justify-center text-primary hover:bg-primary/10 transition-colors"
              title="Admin Panel"
            >
              <ShieldCheck className="w-5 h-5" />
            </button>
          )}
          <button 
            onClick={handleSignOut}
            className="w-10 h-10 rounded-full glass-card flex items-center justify-center text-white/40 hover:text-red-400 transition-colors"
          >
            <LogOut className="w-5 h-5" />
          </button>
          <div className="w-10 h-10 rounded-full glass-card flex items-center justify-center overflow-hidden">
            {user?.photoURL ? (
              <img src={user.photoURL} alt="Profile" className="w-full h-full object-cover" />
            ) : (
              <Sparkles className="w-5 h-5 text-yellow-400" />
            )}
          </div>
        </div>
      </header>

      {/* Hero Quick Scan */}
      <motion.div 
        whileTap={{ scale: 0.98 }}
        onClick={() => navigate('/scanner')}
        className="glass-card premium-gradient p-6 relative overflow-hidden group cursor-pointer"
      >
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-2">
            <div className="px-2 py-0.5 bg-white/20 rounded-full text-[10px] font-bold uppercase tracking-widest text-white">
              Instant
            </div>
          </div>
          <h2 className="text-2xl font-bold mb-1">Quick Scanner</h2>
          <p className="text-white/80 text-sm max-w-[180px]">Scan anything, instantly sync to the cloud.</p>
        </div>
        
        <div className="absolute right-[-20px] bottom-[-20px] opacity-20 group-hover:opacity-40 transition-opacity">
          <QrCode size={180} />
        </div>
        
        <motion.div 
          animate={{ x: [0, 10, 0] }}
          transition={{ repeat: Infinity, duration: 2 }}
          className="absolute right-6 top-1/2 -translate-y-1/2"
        >
          <ArrowUpRight className="w-8 h-8" />
        </motion.div>
      </motion.div>

      {/* Grid Features */}
      <div className="grid grid-cols-2 gap-4">
        {[
          { label: 'Generate', sub: 'Infinite Styles', icon: QrCode, path: '/generator', color: 'text-blue-400' },
          { label: 'History', sub: 'Saved Scans', icon: ShieldCheck, path: '/history', color: 'text-emerald-400' },
        ].map((item) => (
          <motion.div
            key={item.label}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate(item.path)}
            className="glass-card p-4 flex flex-col gap-3 cursor-pointer"
          >
            <item.icon className={cn("w-8 h-8", item.color)} />
            <div>
              <h3 className="font-bold">{item.label}</h3>
              <p className="text-[10px] text-white/40">{item.sub}</p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Recent Activity */}
      <section className="space-y-4">
        <div className="flex items-center justify-between px-1">
          <h3 className="font-semibold text-lg">Recent Activity</h3>
          <button onClick={() => navigate('/history')} className="text-blue-400 text-xs">View All</button>
        </div>
        
        <div className="space-y-3">
          {[1, 2, 3].map((_, i) => (
            <div key={i} className="glass-card p-4 flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center">
                <Smartphone className="w-5 h-5 text-white/40" />
              </div>
              <div className="flex-1">
                <h4 className="text-sm font-medium">Scan #482{i}</h4>
                <p className="text-xs text-white/30 italic">https://premium.link/...</p>
              </div>
              <ChevronRight className="w-4 h-4 text-white/20" />
            </div>
          ))}
        </div>
      </section>

      {/* Premium Banner */}
      <motion.div 
        whileTap={{ scale: 0.98 }}
        onClick={() => navigate('/premium')}
        className="glass-card bg-gradient-to-r from-purple-900/40 to-blue-900/40 border-purple-500/30 p-6 flex items-center gap-6 cursor-pointer"
      >
        <div className="p-3 rounded-2xl bg-purple-500/20">
          <Zap className="w-8 h-8 text-purple-400" />
        </div>
        <div>
          <h4 className="font-bold">Unlock Pro Power</h4>
          <p className="text-xs text-white/50">Dynamic QR editing, Ads-free, and Cloud Sync Pro.</p>
        </div>
      </motion.div>
    </div>
  );
};

export default Home;
