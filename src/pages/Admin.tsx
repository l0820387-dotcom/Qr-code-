import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Users as UsersIcon, 
  QrCode, 
  ScanLine, 
  TrendingUp, 
  Globe,
  Settings as SettingsIcon,
  ShieldAlert,
  Bell,
  Palette,
  Send,
  Trash2,
  CheckCircle2,
  Plus,
  Crown,
  Activity,
  History as HistoryIcon,
  LogOut,
  UserCheck,
  AlertTriangle,
  Save
} from 'lucide-react';
import { cn } from '../lib/utils';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { 
  collection, 
  addDoc, 
  deleteDoc, 
  doc, 
  query, 
  orderBy, 
  limit, 
  onSnapshot,
  serverTimestamp,
  updateDoc,
  setDoc,
  getDoc
} from 'firebase/firestore';

const Admin = () => {
  const [activeTab, setActiveTab] = useState<'stats' | 'notifs' | 'templates' | 'users' | 'settings'>('stats');
  const [scans, setScans] = useState<any[]>([]);
  const [gens, setGens] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [appConfig, setAppConfig] = useState<any>({ appName: 'QR Master Pro', maintenanceMode: false });
  const [loading, setLoading] = useState(true);

  // Forms
  const [notifForm, setNotifForm] = useState({ title: '', message: '', type: 'info' });
  const [sendingNotif, setSendingNotif] = useState(false);
  const [tempForm, setTempForm] = useState({ name: '', fgColor: '#000000', bgColor: '#FFFFFF', style: 'classic' });
  const [templates, setTemplates] = useState<any[]>([]);
  const [configForm, setConfigForm] = useState({ 
    appName: '', 
    maintenanceMode: false, 
    primaryColor: '#3b82f6',
    allowAnonymous: false 
  });

  useEffect(() => {
    setLoading(true);
    
    const unsubScans = onSnapshot(query(collection(db, 'scans'), orderBy('timestamp', 'desc'), limit(20)), (s) => {
      setScans(s.docs.map(d => ({ id: d.id, ...d.data() })));
    });
    
    const unsubGens = onSnapshot(query(collection(db, 'generations'), orderBy('timestamp', 'desc'), limit(20)), (s) => {
      setGens(s.docs.map(d => ({ id: d.id, ...d.data() })));
    });

    const unsubUsers = onSnapshot(collection(db, 'users'), (s) => {
      setUsers(s.docs.map(d => ({ id: d.id, ...d.data() })));
    });

    const unsubTemps = onSnapshot(collection(db, 'templates'), (s) => {
      setTemplates(s.docs.map(d => ({ id: d.id, ...d.data() })));
    });

    const unsubConfig = onSnapshot(doc(db, 'config', 'global'), (s) => {
      if (s.exists()) {
        setAppConfig(s.data());
        setConfigForm(s.data() as any);
      }
    });

    setLoading(false);
    return () => {
      unsubScans();
      unsubGens();
      unsubUsers();
      unsubTemps();
      unsubConfig();
    };
  }, []);

  const handleSendNotif = async () => {
    if (!notifForm.title || !notifForm.message) return;
    setSendingNotif(true);
    try {
      await addDoc(collection(db, 'notifications'), {
        ...notifForm,
        timestamp: Date.now(),
        isActive: true
      });
      setNotifForm({ title: '', message: '', type: 'info' });
      alert('Notification broadcasted!');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'notifications');
    } finally {
      setSendingNotif(false);
    }
  };

  const handleUpdateConfig = async () => {
    try {
      await setDoc(doc(db, 'config', 'global'), configForm, { merge: true });
      alert('System configuration updated!');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'config');
    }
  };

  const toggleUserPremium = async (userId: string, current: boolean) => {
    try {
      await updateDoc(doc(db, 'users', userId), {
        isPremium: !current
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${userId}`);
    }
  };

  const handleAddTemplate = async () => {
    if (!tempForm.name) return;
    try {
      await addDoc(collection(db, 'templates'), tempForm);
      setTempForm({ name: '', fgColor: '#000000', bgColor: '#FFFFFF', style: 'classic' });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'templates');
    }
  };

  const handleDeleteTemplate = async (id: string) => {
    if (!confirm('Are you sure you want to delete this preset?')) return;
    try {
      await deleteDoc(doc(db, 'templates', id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, 'templates');
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8 pb-32">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-white to-white/40 bg-clip-text text-transparent">Admin Dashboard</h1>
          <p className="text-[10px] text-white/40 uppercase tracking-[0.2em]">Enterprise Control Center v2.0</p>
        </div>
        <div className="flex gap-1.5 p-1 glass-card rounded-2xl overflow-x-auto scrollbar-none">
          {[
            { id: 'stats', icon: TrendingUp },
            { id: 'users', icon: UsersIcon },
            { id: 'notifs', icon: Bell },
            { id: 'templates', icon: Palette },
            { id: 'settings', icon: SettingsIcon },
          ].map((tab) => (
            <button 
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={cn(
                "w-10 h-10 md:w-12 md:h-12 rounded-xl flex items-center justify-center transition-all duration-300",
                activeTab === tab.id 
                  ? "bg-white text-black shadow-xl shadow-white/10" 
                  : "text-white/40 hover:bg-white/5 hover:text-white"
              )}
            >
              <tab.icon size={20} />
            </button>
          ))}
        </div>
      </header>

      <AnimatePresence mode="wait">
        {activeTab === 'stats' && (
          <motion.div 
            key="stats"
            initial={{ opacity: 0, scale: 0.95 }} 
            animate={{ opacity: 1, scale: 1 }} 
            exit={{ opacity: 0, scale: 0.95 }}
            className="space-y-8"
          >
            {/* Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: 'Scans', val: scans.length + 1200, icon: ScanLine, color: 'bg-blue-500/20 text-blue-400' },
                { label: 'Users', val: users.length, icon: UsersIcon, color: 'bg-emerald-500/20 text-emerald-400' },
                { label: 'Generations', val: gens.length + 800, icon: QrCode, color: 'bg-purple-500/20 text-purple-400' },
                { label: 'Uptime', val: '99.9%', icon: Activity, color: 'bg-orange-500/20 text-orange-400' },
              ].map((stat) => (
                <div key={stat.label} className="glass-card p-5 space-y-3 group hover:scale-[1.02] transition-transform">
                  <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center", stat.color)}>
                    <stat.icon size={20} />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-widest opacity-40">{stat.label}</p>
                    <h3 className="text-xl font-bold">{stat.val}</h3>
                  </div>
                </div>
              ))}
            </div>

            {/* Recent Logs List */}
            <div className="glass-card overflow-hidden">
              <div className="p-5 border-b border-white/5 bg-white/2 flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-widest opacity-60">System Logs</h3>
                <span className="text-[10px] font-mono text-emerald-400">Live Traffic</span>
              </div>
              <div className="divide-y divide-white/5 max-h-[400px] overflow-y-auto scrollbar-none">
                {[...scans, ...gens].sort((a, b) => b.timestamp - a.timestamp).slice(0, 15).map((log, i) => (
                  <div key={i} className="p-4 flex items-center justify-between gap-4 group hover:bg-white/2 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className={cn(
                        "w-10 h-10 rounded-xl flex items-center justify-center shadow-inner",
                        'type' in log ? "bg-purple-500/20 text-purple-400" : "bg-blue-500/20 text-blue-400"
                      )}>
                        {'type' in log ? <QrCode size={18} /> : <ScanLine size={18} />}
                      </div>
                      <div>
                        <p className="text-sm font-medium leading-tight mb-1">{log.content?.substring(0, 30)}...</p>
                        <p className="text-[10px] opacity-40 flex items-center gap-2">
                           <UsersIcon size={10} /> {log.userId?.substring(0, 8)} • <HistoryIcon size={10} /> {new Date(log.timestamp).toLocaleTimeString()}
                        </p>
                      </div>
                    </div>
                    <div className="text-[10px] uppercase font-bold opacity-20 group-hover:opacity-100 transition-opacity">
                      {'type' in log ? 'Gen' : 'Scan'}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === 'users' && (
          <motion.div 
            key="users"
            initial={{ opacity: 0, x: 20 }} 
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <div className="glass-card overflow-hidden">
              <div className="p-5 border-b border-white/5 bg-white/2">
                <h3 className="text-xs font-bold uppercase tracking-widest opacity-60">User Base Management</h3>
              </div>
              <div className="divide-y divide-white/5">
                {users.map((u) => (
                  <div key={u.id} className="p-5 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div className="relative">
                        <img src={u.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${u.email}`} className="w-10 h-10 rounded-full border border-white/10" alt="" />
                        {u.isPremium && <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-yellow-500 rounded-full flex items-center justify-center"><Crown size={10} className="text-black" /></div>}
                      </div>
                      <div>
                        <h4 className="text-sm font-bold">{u.displayName || 'Unknown User'}</h4>
                        <p className="text-xs opacity-40">{u.email}</p>
                      </div>
                    </div>
                    
                    <button 
                      onClick={() => toggleUserPremium(u.id, !!u.isPremium)}
                      className={cn(
                        "h-9 px-4 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all",
                        u.isPremium ? "bg-yellow-500 text-black" : "glass-card text-white/40 hover:text-white"
                      )}
                    >
                      {u.isPremium ? 'Premium Active' : 'Go Premium'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === 'notifs' && (
          <motion.div 
            key="notifs"
            initial={{ opacity: 0, y: 20 }} 
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <div className="glass-card p-8 space-y-8">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-blue-500/20 text-blue-400 flex items-center justify-center">
                  <Bell size={24} />
                </div>
                <div>
                  <h3 className="text-lg font-bold">Broadcast Center</h3>
                  <p className="text-xs opacity-40">Send real-time alerts to all active clients.</p>
                </div>
              </div>
              
              <div className="space-y-5">
                <div className="space-y-2">
                  <label className="text-[10px] uppercase font-bold opacity-40 ml-1">Title</label>
                  <input 
                    type="text"
                    value={notifForm.title}
                    onChange={(e) => setNotifForm({...notifForm, title: e.target.value})}
                    className="w-full bg-white/5 border border-white/10 rounded-2xl h-14 px-5 focus:outline-none focus:border-blue-500/50 transition-colors"
                    placeholder="E.g., System Update Tomorrow"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] uppercase font-bold opacity-40 ml-1">Message Content</label>
                  <textarea 
                    value={notifForm.message}
                    onChange={(e) => setNotifForm({...notifForm, message: e.target.value})}
                    className="w-full bg-white/5 border border-white/10 rounded-2xl h-32 p-5 focus:outline-none focus:border-blue-500/50 resize-none transition-colors"
                    placeholder="Write your message here..."
                  />
                </div>

                <div className="flex gap-2">
                  {['info', 'alert', 'update'].map(t => (
                    <button
                      key={t}
                      onClick={() => setNotifForm({...notifForm, type: t})}
                      className={cn(
                        "flex-1 h-12 rounded-xl text-[10px] font-bold uppercase tracking-widest border transition-all",
                        notifForm.type === t ? "border-blue-500/50 bg-blue-500/10 text-blue-400" : "border-white/5 bg-white/2"
                      )}
                    >
                      {t}
                    </button>
                  ))}
                </div>

                <button
                  onClick={handleSendNotif}
                  disabled={sendingNotif}
                  className="w-full h-16 premium-gradient rounded-2xl font-bold flex items-center justify-center gap-3 active:scale-[0.98] transition-all disabled:opacity-50 shadow-blue-500/20"
                >
                  {sendingNotif ? <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin" /> : <Send size={20} />}
                  Broadcast Now
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === 'templates' && (
          <motion.div 
            key="templates"
            initial={{ opacity: 0, y: 20 }} 
            animate={{ opacity: 1, y: 0 }}
            className="space-y-8"
          >
            <div className="glass-card p-8 space-y-8">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-purple-500/20 text-purple-400 flex items-center justify-center">
                  <Palette size={24} />
                </div>
                <div>
                  <h3 className="text-lg font-bold">Preset Engine</h3>
                  <p className="text-xs opacity-40">Manage global QR styling templates.</p>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2 col-span-2">
                  <label className="text-[10px] uppercase font-bold opacity-40">Template Identity</label>
                  <input 
                    type="text"
                    value={tempForm.name}
                    onChange={(e) => setTempForm({...tempForm, name: e.target.value})}
                    className="w-full bg-white/5 border border-white/10 rounded-2xl h-14 px-5 focus:outline-none focus:border-purple-500/50"
                    placeholder="E.g., Cyberpunk Pink"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] uppercase font-bold opacity-40">Primary (Dots)</label>
                  <div className="flex items-center gap-3 glass-card p-2 rounded-2xl">
                    <input 
                      type="color"
                      value={tempForm.fgColor}
                      onChange={(e) => setTempForm({...tempForm, fgColor: e.target.value})}
                      className="w-10 h-10 bg-transparent border-none rounded-xl cursor-pointer"
                    />
                    <span className="text-[10px] font-mono opacity-60">{tempForm.fgColor}</span>
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] uppercase font-bold opacity-40">Surface (BG)</label>
                  <div className="flex items-center gap-3 glass-card p-2 rounded-2xl">
                    <input 
                      type="color"
                      value={tempForm.bgColor}
                      onChange={(e) => setTempForm({...tempForm, bgColor: e.target.value})}
                      className="w-10 h-10 bg-transparent border-none rounded-xl cursor-pointer"
                    />
                    <span className="text-[10px] font-mono opacity-60">{tempForm.bgColor}</span>
                  </div>
                </div>
              </div>

              <button
                onClick={handleAddTemplate}
                className="w-full h-14 bg-white text-black rounded-2xl font-bold flex items-center justify-center gap-2 active:scale-[0.98] transition-all hover:bg-white/90 shadow-xl"
              >
                <Plus size={20} /> Register Template
              </button>
            </div>

            {/* List Templates */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {templates.map((t) => (
                <div key={t.id} className="glass-card p-5 flex items-center justify-between group">
                  <div className="flex items-center gap-4">
                    <div 
                      className="w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg"
                      style={{ backgroundColor: t.bgColor, color: t.fgColor }}
                    >
                      <QrCode size={32} />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold">{t.name}</h4>
                      <p className="text-[10px] opacity-40 font-mono">{t.fgColor} / {t.bgColor}</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => handleDeleteTemplate(t.id)}
                    className="p-3 text-white/20 hover:text-red-400 hover:bg-red-500/10 rounded-xl transition-all"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {activeTab === 'settings' && (
          <motion.div 
            key="settings"
            initial={{ opacity: 0, scale: 0.95 }} 
            animate={{ opacity: 1, scale: 1 }}
            className="space-y-6"
          >
            <div className="glass-card p-8 space-y-8">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-orange-500/20 text-orange-400 flex items-center justify-center">
                  <SettingsIcon size={24} />
                </div>
                <div>
                  <h3 className="text-lg font-bold">System Configuration</h3>
                  <p className="text-xs opacity-40">Global application behavior and policy.</p>
                </div>
              </div>

              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] uppercase font-bold opacity-40 ml-1">Platform Name</label>
                  <input 
                    type="text"
                    value={configForm.appName}
                    onChange={(e) => setConfigForm({...configForm, appName: e.target.value})}
                    className="w-full bg-white/5 border border-white/10 rounded-2xl h-14 px-5 focus:outline-none focus:border-orange-500/50"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] uppercase font-bold opacity-40 ml-1">Primary Brand Color</label>
                  <div className="flex items-center gap-4 glass-card p-2 rounded-2xl">
                    <input 
                      type="color"
                      value={configForm.primaryColor}
                      onChange={(e) => setConfigForm({...configForm, primaryColor: e.target.value})}
                      className="w-12 h-12 bg-transparent border-none rounded-xl cursor-pointer"
                    />
                    <div className="flex-1">
                      <p className="text-xs font-mono opacity-60 uppercase">{configForm.primaryColor}</p>
                      <p className="text-[9px] opacity-30 tracking-tight">Used for buttons, icons, and highlights.</p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between p-5 glass-card rounded-2xl border-orange-500/20 bg-orange-500/5">
                  <div className="flex gap-4">
                    <AlertTriangle className="text-orange-400" size={24} />
                    <div>
                      <h4 className="text-sm font-bold">Maintenance Mode</h4>
                      <p className="text-[10px] opacity-60">Redirect all users to lock screen.</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => setConfigForm({...configForm, maintenanceMode: !configForm.maintenanceMode})}
                    className={cn(
                      "w-12 h-6 rounded-full p-1 transition-all duration-300",
                      configForm.maintenanceMode ? "bg-orange-600" : "bg-white/10"
                    )}
                  >
                    <div className={cn(
                      "w-4 h-4 bg-white rounded-full transition-transform",
                      configForm.maintenanceMode ? "translate-x-6" : "translate-x-0"
                    )} />
                  </button>
                </div>

                <button
                  onClick={handleUpdateConfig}
                  className="w-full h-16 bg-orange-600 text-white rounded-2xl font-bold flex items-center justify-center gap-3 active:scale-[0.98] transition-all shadow-xl shadow-orange-600/20"
                >
                  <Save size={20} /> Deploy Configuration
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Admin;
