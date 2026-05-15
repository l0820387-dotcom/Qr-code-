import { motion } from 'motion/react';
import { 
  Crown, 
  ShieldCheck, 
  Zap, 
  Cloud, 
  Infinity as InfinityIcon, 
  Smartphone,
  Check,
  Star,
  Sparkles
} from 'lucide-react';
import { cn } from '../lib/utils';
import confetti from 'canvas-confetti';

const Premium = () => {
  const handleUpgrade = () => {
    confetti({
      particleCount: 150,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#3b82f6', '#8b5cf6', '#ec4899']
    });
  };

  const perks = [
    { icon: InfinityIcon, title: 'Unlimited Dynamic QR', desc: 'Edit links without changing the QR image.', color: 'text-blue-400' },
    { icon: Cloud, title: 'Cloud Sync Pro', desc: 'Sync history across multiple devices.', color: 'text-sky-400' },
    { icon: ShieldCheck, title: 'Zero Ads', desc: 'Clean, lightning-fast experience.', color: 'text-emerald-400' },
    { icon: Zap, title: 'Priority Detection', desc: 'AI-powered scanning in low light.', color: 'text-yellow-400' },
    { icon: Sparkles, title: 'Custom Themes', desc: 'Gold, OLED, and Glassmorphism Pro.', color: 'text-purple-400' },
  ];

  return (
    <div className="max-w-md mx-auto space-y-8 pb-32">
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-yellow-500/10 border border-yellow-500/20 rounded-full text-yellow-500 text-[10px] font-bold uppercase tracking-widest mb-4">
          <Star className="w-3 h-3 fill-yellow-500" /> VIP Membership
        </div>
        <h1 className="text-4xl font-bold">QRX <span className="text-blue-500">Gold</span></h1>
        <p className="text-white/40 text-sm italic italic">Experience the ultimate scanning suite.</p>
      </div>

      {/* Pricing Card */}
      <div className="glass-card premium-gradient p-[1px] rounded-3xl group">
        <div className="bg-amoled-black rounded-[23px] p-8 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white/40 text-xs font-bold uppercase">Family Plan (Beta)</p>
              <h2 className="text-3xl font-bold mt-1">$4.99<span className="text-sm font-normal opacity-40">/month</span></h2>
            </div>
            <div className="w-14 h-14 premium-gradient rounded-2xl flex items-center justify-center shadow-xl shadow-blue-500/30">
              <Crown className="text-white w-8 h-8" />
            </div>
          </div>

          <div className="space-y-4 pt-4 border-t border-white/5">
            {['No hidden costs', 'Cancel anytime', 'Lifetime storage'].map(item => (
              <div key={item} className="flex items-center gap-3 text-sm">
                <div className="w-5 h-5 rounded-full bg-blue-500/20 flex items-center justify-center">
                  <Check className="text-blue-400 w-3 h-3" />
                </div>
                <span className="opacity-80">{item}</span>
              </div>
            ))}
          </div>

          <button 
            onClick={handleUpgrade}
            className="w-full h-14 premium-gradient rounded-2xl font-bold shadow-2xl shadow-purple-500/20 active:scale-95 transition-transform"
          >
            Upgrade Now
          </button>
        </div>
      </div>

      {/* Perks List */}
      <div className="space-y-4">
        <h3 className="text-sm font-bold uppercase tracking-widest px-1 opacity-50">Pro Features</h3>
        <div className="space-y-3">
          {perks.map((perk, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.1 }}
              className="glass-card p-4 flex gap-4"
            >
              <div className={cn("shrink-0 p-3 rounded-xl bg-white/5", perk.color)}>
                <perk.icon size={20} />
              </div>
              <div className="flex-1">
                <h4 className="text-sm font-bold">{perk.title}</h4>
                <p className="text-[10px] opacity-40 mt-0.5">{perk.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Premium;
