export type QRType = 'text' | 'url' | 'wifi' | 'contact' | 'upi' | 'email' | 'sms' | 'whatsapp' | 'instagram' | 'telegram' | 'youtube' | 'dynamic';

export interface QRData {
  id: string;
  userId: string;
  type: QRType;
  content: string;
  title: string;
  options: {
    fgColor: string;
    bgColor: string;
    gradient?: boolean;
    gradientColor?: string;
    logo?: string;
    rounded?: boolean;
  };
  createdAt: number;
  scanCount: number;
  isFavorite: boolean;
}

export interface ScanResult {
  id: string;
  userId: string;
  content: string;
  format: string;
  timestamp: number;
}

export interface UserProfile {
  uid: string;
  email: string;
  isPremium: boolean;
  scanHistory: ScanResult[];
  generatedHistory: string[];
}
