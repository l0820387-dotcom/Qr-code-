import { useState, useEffect, useRef } from 'react';
import { Html5QrcodeScanner, Html5Qrcode } from 'html5-qrcode';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Scan, 
  Flashlight, 
  Image as ImageIcon, 
  X, 
  ExternalLink, 
  Copy, 
  History,
  Check,
  Smartphone,
  ShieldAlert
} from 'lucide-react';
import { cn } from '../lib/utils';
import { db, auth, handleFirestoreError, OperationType } from '../lib/firebase';
import { collection, addDoc } from 'firebase/firestore';

const Scanner = () => {
  const [scanResult, setScanResult] = useState<string | null>(null);
  const [scanning, setScanning] = useState(true);
  const [copied, setCopied] = useState(false);
  const [isFlashOn, setIsFlashOn] = useState(false);
  const qrScannerRef = useRef<Html5Qrcode | null>(null);

  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const scanner = new Html5Qrcode("reader");
    qrScannerRef.current = scanner;

    const startScanner = async () => {
      setError(null);
      try {
        const devices = await Html5Qrcode.getCameras();
        if (devices && devices.length > 0) {
          await scanner.start(
            { facingMode: "environment" },
            {
              fps: 10,
              qrbox: { width: 250, height: 250 },
            },
            (decodedText) => {
              setScanResult(decodedText);
              setScanning(false);
              handleSaveScan(decodedText);
              scanner.stop();
            },
            (errorMessage) => {
              // silent fail for frame scan errors
            }
          );
        } else {
          setError("No cameras found on this device.");
        }
      } catch (err: any) {
        console.error("Camera access failed", err);
        setError(err.message || "Camera access denied. Please enable permissions.");
      }
    };

    if (scanning) {
      startScanner();
    }

    return () => {
      if (scanner.isScanning) {
        scanner.stop();
      }
    };
  }, [scanning]);

  const handleSaveScan = async (content: string) => {
    try {
      await addDoc(collection(db, 'scans'), {
        content,
        timestamp: Date.now(),
        userId: auth.currentUser?.uid || 'anonymous'
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'scans');
    }
  };

  const handleCopy = () => {
    if (scanResult) {
      navigator.clipboard.writeText(scanResult);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const resetScanner = () => {
    setScanResult(null);
    setScanning(true);
  };

  return (
    <div className="space-y-6 max-w-md mx-auto">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Native Scanner</h1>
        <div className="flex gap-2">
          <button className="glass-card p-2 text-white/50"><ImageIcon size={20} /></button>
          <button 
            className={cn("glass-card p-2", isFlashOn ? "text-yellow-400" : "text-white/50")}
            onClick={() => setIsFlashOn(!isFlashOn)}
          >
            <Flashlight size={20} />
          </button>
        </div>
      </header>

      <div className="relative aspect-square w-full glass-card overflow-hidden bg-black flex items-center justify-center">
        <div id="reader" className="w-full h-full opacity-60"></div>
        
        {error && (
          <div className="absolute inset-x-8 top-1/2 -translate-y-1/2 p-6 glass-card bg-red-500/10 border-red-500/20 text-center space-y-3 z-30">
            <ShieldAlert className="w-10 h-10 text-red-400 mx-auto" />
            <p className="text-sm font-medium text-red-400">{error}</p>
            <button 
              onClick={() => setScanning(true)} 
              className="text-white/40 text-xs underline underline-offset-4"
            >
              Retry Camera Access
            </button>
          </div>
        )}

        {/* Scanner HUD */}
        {scanning && (
          <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center">
            <div className="w-[250px] h-[250px] border-2 border-white/20 rounded-3xl relative">
              {/* Corner Accents */}
              <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-blue-500 rounded-tl-2xl" />
              <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-blue-500 rounded-tr-2xl" />
              <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-blue-500 rounded-bl-2xl" />
              <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-blue-500 rounded-br-2xl" />
              
              {/* Scan Line */}
              <motion.div 
                animate={{ top: ['0%', '100%', '0%'] }}
                transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
                className="absolute left-0 right-0 h-0.5 bg-blue-500 shadow-[0_0_15px_rgba(59,130,246,0.8)] z-10"
              />
            </div>
            <p className="text-white/40 text-xs mt-8 uppercase tracking-[0.2em]">Align QR Code within frame</p>
          </div>
        )}

        {/* Result Overlay */}
        <AnimatePresence>
          {scanResult && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="absolute inset-0 z-20 bg-black/90 p-8 flex flex-col items-center justify-center text-center"
            >
              <div className="w-16 h-16 rounded-full bg-emerald-500/20 flex items-center justify-center mb-6">
                <Check className="text-emerald-400 w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold mb-2">Scan Successful</h3>
              <p className="text-white/50 text-sm mb-6 break-all max-w-[280px] line-clamp-3 italic">
                {scanResult}
              </p>
              
              <div className="grid grid-cols-2 gap-4 w-full">
                <button 
                  onClick={handleCopy}
                  className="glass-card flex items-center justify-center gap-2 h-12 text-sm font-medium"
                >
                  {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" /> }
                  {copied ? 'Copied' : 'Copy'}
                </button>
                <a 
                  href={scanResult.startsWith('http') ? scanResult : `https://google.com/search?q=${encodeURIComponent(scanResult)}`}
                  target="_blank"
                  className="glass-card premium-gradient flex items-center justify-center gap-2 h-12 text-sm font-medium"
                >
                  <ExternalLink className="w-4 h-4" /> Open
                </a>
              </div>

              <button 
                onClick={resetScanner}
                className="mt-8 text-white/40 text-sm underline underline-offset-4"
              >
                Scan Another
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Feature Hints */}
      <div className="grid grid-cols-2 gap-4">
        <div className="glass-card p-4 flex gap-3">
          <Smartphone className="w-5 h-5 text-blue-400" />
          <div className="text-[10px]">
            <p className="font-bold opacity-80">Gallery Scan</p>
            <p className="opacity-40">Import from photos</p>
          </div>
        </div>
        <div className="glass-card p-4 flex gap-3">
          <History className="w-5 h-5 text-purple-400" />
          <div className="text-[10px]">
            <p className="font-bold opacity-80">Smart History</p>
            <p className="opacity-40">Auto-cloud sync</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Scanner;
