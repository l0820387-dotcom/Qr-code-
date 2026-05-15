/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, useNavigate, useLocation, Navigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { 
  QrCode, 
  ScanLine, 
  History, 
  Settings, 
  Crown, 
  LayoutDashboard,
  User,
  AlertTriangle
} from 'lucide-react';
import { cn } from './lib/utils';
import { auth, db } from './lib/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, onSnapshot } from 'firebase/firestore';

// Lazy load pages for performance
import Home from './pages/Home';
import Scanner from './pages/Scanner';
import Generator from './pages/Generator';
import HistoryPage from './pages/History';
import Premium from './pages/Premium';
import Admin from './pages/Admin';
import Auth from './pages/Auth';

const BottomNav = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState<any>(null);
  const [config, setConfig] = useState<any>(null);

  useEffect(() => {
    onAuthStateChanged(auth, (u) => {
      setUser(u);
    });

    return onSnapshot(doc(db, 'config', 'global'), (s) => {
      if (s.exists()) setConfig(s.data());
    });
  }, []);

  if (location.pathname === '/auth') return null;

  const isAdmin = user?.email === 'l0820387@gmail.com';

  useEffect(() => {
    if (config?.primaryColor) {
      document.documentElement.style.setProperty('--app-primary', config.primaryColor);
    }
  }, [config?.primaryColor]);

  if (config?.maintenanceMode && !isAdmin) {
    return (
      <div className="fixed inset-0 bg-black z-[100] flex items-center justify-center p-8 text-center">
        <div className="space-y-6">
          <div className="w-20 h-20 bg-orange-500/20 rounded-3xl mx-auto flex items-center justify-center text-orange-400">
            <AlertTriangle size={40} />
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl font-bold">System Maintenance</h1>
            <p className="text-white/40 text-sm max-w-[280px]">We are updating our systems to provide a better experience. Please check back later.</p>
          </div>
        </div>
      </div>
    );
  }

  const navItems = [
    { icon: LayoutDashboard, path: '/', label: 'Dash' },
    { icon: QrCode, path: '/generator', label: 'Create' },
    { icon: ScanLine, path: '/scanner', label: 'Scan', primary: true },
    { icon: History, path: '/history', label: 'History' },
    isAdmin 
      ? { icon: Settings, path: '/admin', label: 'Admin' }
      : { icon: Crown, path: '/premium', label: 'VIP' },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 px-4 pb-6 pt-2 bg-gradient-to-t from-black via-black/80 to-transparent">
      <div className="max-w-md mx-auto glass-card flex items-center justify-around p-2 gap-1 h-16">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={cn(
                "relative flex flex-col items-center justify-center transition-all duration-300 rounded-xl",
                item.primary ? "w-14 h-14 premium-gradient -translate-y-4 shadow-xl shadow-primary/20" : "flex-1 h-12",
                isActive && !item.primary && "text-primary"
              )}
            >
              <item.icon className={cn("w-6 h-6", item.primary ? "text-white" : "opacity-70")} />
              {!item.primary && <span className="text-[10px] mt-1 font-medium">{item.label}</span>}
              {isActive && !item.primary && (
                <motion.div 
                  layoutId="active-pill"
                  className="absolute inset-0 bg-primary/10 rounded-xl -z-10"
                />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
};

const AuthGate = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    return onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
    });
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black">
        <motion.div 
          animate={{ scale: [1, 1.2, 1], rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity }}
          className="w-12 h-12 border-4 border-blue-500/20 border-t-blue-500 rounded-full"
        />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth" />;
  }

  return <>{children}</>;
};

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen pb-24 font-sans selection:bg-blue-500/30">
        <AnimatePresence mode="wait">
          <Routes>
            <Route path="/auth" element={<Auth />} />
            <Route path="/" element={<AuthGate><PageWrapper><Home /></PageWrapper></AuthGate>} />
            <Route path="/scanner" element={<AuthGate><PageWrapper><Scanner /></PageWrapper></AuthGate>} />
            <Route path="/generator" element={<AuthGate><PageWrapper><Generator /></PageWrapper></AuthGate>} />
            <Route path="/history" element={<AuthGate><PageWrapper><HistoryPage /></PageWrapper></AuthGate>} />
            <Route path="/premium" element={<AuthGate><PageWrapper><Premium /></PageWrapper></AuthGate>} />
            <Route path="/admin" element={<AuthGate><PageWrapper><Admin /></PageWrapper></AuthGate>} />
          </Routes>
        </AnimatePresence>
        <BottomNav />
      </div>
    </BrowserRouter>
  );
}

function PageWrapper({ children }: { children: React.ReactNode }) {
  return (
    <motion.main
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className="p-4 pt-8"
    >
      {children}
    </motion.main>
  );
}
