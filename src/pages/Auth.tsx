import { useState } from 'react';
import { motion } from 'motion/react';
import { auth, db } from '../lib/firebase';
import { signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { QrCode, Smartphone, Sparkles, ShieldCheck, Zap } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Auth = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError(null);
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      // Save user profile to Firestore
      await setDoc(doc(db, 'users', user.uid), {
        email: user.email,
        displayName: user.displayName,
        photoURL: user.photoURL,
        lastSeen: serverTimestamp(),
      }, { merge: true });

      navigate('/');
    } catch (err: any) {
      console.error('Login Error:', err);
      if (err.code === 'auth/popup-blocked') {
        setError('Popup blocked! Please allow popups for this site or open in a new tab.');
      } else if (err.code === 'auth/unauthorized-domain') {
        setError('This domain is not authorized. Please check your Firebase Console settings.');
      } else {
        setError(err.message || 'Login failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-amoled-black">
      <div className="w-full max-w-md space-y-12">
        {/* Brand */}
        <div className="text-center space-y-4">
          <motion.div 
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-20 h-20 premium-gradient rounded-3xl mx-auto flex items-center justify-center shadow-2xl shadow-blue-500/20"
          >
            <QrCode className="text-white w-10 h-10" />
          </motion.div>
          <div>
            <h1 className="text-4xl font-bold tracking-tight">QRX <span className="text-blue-500">Pro</span></h1>
            <p className="text-white/40 text-sm italic mt-1">Enterprise-grade scanning suite.</p>
          </div>
        </div>

        {/* Features Preview */}
        <div className="grid grid-cols-2 gap-4">
          {[
            { icon: Zap, label: 'Instant Scan', color: 'text-blue-400' },
            { icon: ShieldCheck, label: 'Safe & Secure', color: 'text-emerald-400' },
            { icon: Smartphone, label: 'Cloud Sync', color: 'text-purple-400' },
            { icon: Sparkles, label: 'Custom Styles', color: 'text-yellow-400' },
          ].map((f, i) => (
            <motion.div 
              key={f.label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="glass-card p-4 flex flex-col items-center gap-2"
            >
              <f.icon className={f.color} size={20} />
              <span className="text-[10px] font-bold uppercase tracking-wider opacity-60">{f.label}</span>
            </motion.div>
          ))}
        </div>

        {/* Login Button */}
        <div className="space-y-4">
          <button
            onClick={handleGoogleLogin}
            disabled={loading}
            className="w-full h-14 glass-card bg-white text-black flex items-center justify-center gap-3 font-bold active:scale-[0.98] transition-all disabled:opacity-50"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-black/20 border-t-black rounded-full animate-spin" />
            ) : (
              <img src="https://www.google.com/favicon.ico" className="w-5 h-5" alt="Google" />
            )}
            Sign in with Google
          </button>
          
          {error && (
            <p className="text-red-400 text-xs text-center font-medium">{error}</p>
          )}

          <p className="text-[10px] text-white/20 text-center px-8 leading-relaxed">
            By signing in, you agree to our Terms of Service and Privacy Policy for personal data storage.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Auth;
