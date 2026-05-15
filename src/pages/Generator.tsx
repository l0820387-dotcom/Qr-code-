import { useState, useRef, useEffect } from 'react';
import { motion } from 'motion/react';
import * as QRCode from 'qrcode';
import { 
  Type, 
  Link as LinkIcon, 
  Wifi, 
  Phone, 
  Mail, 
  MessageSquare, 
  Instagram, 
  Youtube, 
  Send,
  Download,
  Share2,
  Palette,
  Layout,
  RefreshCw,
  Check,
  QrCode,
  Sparkles
} from 'lucide-react';
import { cn } from '../lib/utils';
import { db, auth, handleFirestoreError, OperationType } from '../lib/firebase';
import { collection, addDoc, onSnapshot } from 'firebase/firestore';
import { QRType } from '../types';

const QR_TYPES: { type: QRType; icon: any; label: string }[] = [
  { type: 'text', icon: Type, label: 'Text' },
  { type: 'url', icon: LinkIcon, label: 'Link' },
  { type: 'wifi', icon: Wifi, label: 'WiFi' },
  { type: 'contact', icon: Phone, label: 'Contact' },
  { type: 'upi', icon: Send, label: 'UPI' },
  { type: 'email', icon: Mail, label: 'Email' },
  { type: 'whatsapp', icon: MessageSquare, label: 'WhatsApp' },
  { type: 'instagram', icon: Instagram, label: 'Instagram' },
  { type: 'youtube', icon: Youtube, label: 'YouTube' },
];

const COLORS = [
  '#000000', '#2563eb', '#16a34a', '#dc2626', '#d97706', '#9333ea', '#db2777'
];

const Generator = () => {
  const [type, setType] = useState<QRType>('text');
  const [content, setContent] = useState('');
  const [qrUrl, setQrUrl] = useState('');
  const [fgColor, setFgColor] = useState('#000000');
  const [bgColor, setBgColor] = useState('#ffffff');
  const [rounded, setRounded] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [saved, setSaved] = useState(false);
  const [templates, setTemplates] = useState<any[]>([]);
  const [activeTemplate, setActiveTemplate] = useState<string | null>(null);

  useEffect(() => {
    const unsub = onSnapshot(collection(db, 'templates'), (snapshot) => {
      setTemplates(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    return () => unsub();
  }, []);

  const applyTemplate = (template: any) => {
    setFgColor(template.fgColor);
    setBgColor(template.bgColor);
    setActiveTemplate(template.id);
  };

  const generateQR = async () => {
    if (!content) return;
    setGenerating(true);
    try {
      const url = await QRCode.toDataURL(content, {
        width: 1024,
        margin: 2,
        color: {
          dark: fgColor,
          light: bgColor,
        },
        errorCorrectionLevel: 'H',
      });
      setQrUrl(url);
    } catch (err) {
      console.error(err);
    } finally {
      setGenerating(false);
    }
  };

  useEffect(() => {
    const timeout = setTimeout(generateQR, 500);
    return () => clearTimeout(timeout);
  }, [content, fgColor, bgColor, type]);

  const handleDownload = () => {
    if (!qrUrl) return;
    const link = document.createElement('a');
    link.href = qrUrl;
    link.download = `QRX_${type}_${Date.now()}.png`;
    link.click();
  };

  const handleSave = async () => {
    if (!content || saved) return;
    try {
      await addDoc(collection(db, 'generations'), {
        content,
        type,
        fgColor,
        bgColor,
        timestamp: Date.now(),
        userId: auth.currentUser?.uid || 'anonymous'
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'generations');
    }
  };

  return (
    <div className="space-y-6 max-w-md mx-auto pb-12">
      <header>
        <h1 className="text-2xl font-bold">QR Generator</h1>
        <p className="text-white/50 text-sm italic">Create premium customized codes.</p>
      </header>

      {/* Preview Section */}
      <div className="glass-card p-8 flex flex-col items-center justify-center gap-6 min-h-[340px] relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-blue-500/5 to-transparent pointer-events-none" />
        
        <div className={cn(
          "bg-white p-4 shadow-2xl transition-all duration-500",
          rounded ? "rounded-[32px]" : "rounded-lg",
          !content && "opacity-20 grayscale blur-[2px]"
        )}>
          {qrUrl ? (
            <img src={qrUrl} alt="QR Code" className="w-48 h-48" />
          ) : (
            <div className="w-48 h-48 flex items-center justify-center text-black/10">
              <QrCode size={120} strokeWidth={1} />
            </div>
          )}
        </div>

        {content && (
          <div className="flex gap-3 w-full">
            <button 
              onClick={handleDownload}
              className="flex-1 glass-card bg-white/10 h-12 flex items-center justify-center gap-2 font-medium"
            >
              <Download className="w-4 h-4" /> Download
            </button>
            <button 
              onClick={handleSave}
              className={cn(
                "flex-1 h-12 flex items-center justify-center gap-2 font-medium transition-all",
                saved ? "bg-emerald-500 text-white" : "glass-card bg-white/10"
              )}
            >
              {saved ? <Check className="w-4 h-4" /> : <RefreshCw className={cn("w-4 h-4", generating && "animate-spin")} />}
              {saved ? 'Saved' : 'Cloud Sync'}
            </button>
          </div>
        )}
      </div>

      {/* Input Section */}
      <div className="space-y-6">
        {/* Templates Section */}
        {templates.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center gap-2 px-1 text-white/50">
              <Sparkles className="w-4 h-4 text-purple-400" />
              <h3 className="text-[10px] font-bold uppercase tracking-widest">Premium Templates</h3>
            </div>
            <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-none">
              {templates.map((t) => (
                <button
                  key={t.id}
                  onClick={() => applyTemplate(t)}
                  className={cn(
                    "flex-shrink-0 w-24 p-2 glass-card border flex flex-col items-center gap-2 transition-all",
                    activeTemplate === t.id ? "border-purple-500/50 bg-purple-500/10" : "border-transparent"
                  )}
                >
                  <div 
                    className="w-10 h-10 rounded-lg flex items-center justify-center"
                    style={{ backgroundColor: t.bgColor, color: t.fgColor }}
                  >
                    <QrCode size={20} />
                  </div>
                  <span className="text-[9px] font-bold truncate w-full text-center">{t.name}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
          {QR_TYPES.map((t) => (
            <button
              key={t.type}
              onClick={() => setType(t.type)}
              className={cn(
                "flex-shrink-0 px-4 py-2 rounded-xl text-sm font-medium border transition-all",
                type === t.type 
                  ? "bg-primary border-primary text-white shadow-lg shadow-primary/20" 
                  : "glass-card border-transparent text-white/50"
              )}
            >
              <t.icon className="w-4 h-4 inline-block mr-2" /> {t.label}
            </button>
          ))}
        </div>

        <div className="glass-card p-1">
          <input
            type="text"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder={`Enter ${type} here...`}
            className="w-full bg-transparent p-4 outline-none text-lg text-white placeholder:text-white/20 focus:border-primary/50"
          />
        </div>

        {/* Customization */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 px-1">
            <Palette className="w-4 h-4 text-primary" />
            <h3 className="text-sm font-semibold uppercase tracking-wider">Style Controls</h3>
          </div>
          
          <div className="glass-card p-4 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-white/60">Foreground Color</span>
              <div className="flex gap-2">
                {COLORS.map(c => (
                  <button 
                    key={c}
                    onClick={() => setFgColor(c)}
                    className={cn(
                      "w-6 h-6 rounded-full border-2 transition-all",
                      fgColor === c ? "border-white scale-110" : "border-transparent"
                    )}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-sm text-white/60">Rounded Corners</span>
              <button 
                onClick={() => setRounded(!rounded)}
                className={cn(
                  "w-12 h-6 rounded-full p-1 transition-all duration-300",
                  rounded ? "bg-primary" : "bg-white/10"
                )}
              >
                <div className={cn(
                  "w-4 h-4 bg-white rounded-full transition-transform",
                  rounded ? "translate-x-6" : "translate-x-0"
                )} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Generator;
