/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, 
  Search, 
  TrendingUp, 
  Flame, 
  UserCircle, 
  ChevronLeft, 
  Copy, 
  RefreshCw, 
  Upload, 
  CheckCircle2,
  Instagram,
  Twitter,
  Facebook,
  MessageCircle,
  AlertCircle,
  Check,
  Loader2,
  Target,
  BarChart2,
  Lightbulb,
  DollarSign,
  Zap,
  TriangleAlert
} from 'lucide-react';
import { 
  generateBios, 
  analyzeBio, 
  getViralBioIdeas, 
  roastBioText, 
  generateUsernames,
  analyzeNichePositioning
} from './services/geminiService';

// --- Components ---

const Navbar: React.FC<{ onHome: () => void; onFeatures: () => void; activeView: string }> = ({ onHome, onFeatures, activeView }) => {
  const [isMobile, setIsMobile] = useState(typeof window !== 'undefined' ? window.innerWidth < 1024 : false);
  
  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 1024);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  if (activeView === 'landing') return null;

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 px-3 md:px-4 py-2 md:py-3 bg-white/80 backdrop-blur-md border-b border-slate-100">
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        <div 
          className="flex items-center gap-2 cursor-pointer group" 
          onClick={onHome}
        >
          <div className="w-8 h-8 rounded-lg gradient-bg flex items-center justify-center shadow-lg shadow-primary/20 group-hover:rotate-12 transition-transform">
            <Sparkles className="text-white w-5 h-5" />
          </div>
          <span className="text-xl font-black tracking-tighter gradient-text uppercase">BIOLY</span>
        </div>
        <div className="hidden md:flex items-center gap-8 text-sm font-bold text-slate-600">
          <button onClick={onHome} className={`hover:text-primary transition-colors ${activeView === 'landing' ? 'text-primary' : ''}`}>Home</button>
          <button onClick={onFeatures} className={`hover:text-primary transition-colors ${activeView === 'features' ? 'text-primary' : ''}`}>Fitur</button>
          <button className="hover:text-primary transition-colors">Tentang</button>
        </div>
        <div className="flex items-center gap-2">
          <button className="w-9 h-9 rounded-full bg-slate-50 flex items-center justify-center text-slate-400">
            <UserCircle className="w-5 h-5" />
          </button>
        </div>
      </div>
    </nav>
  );
};

const FeatureCard: React.FC<{ 
  title: string; 
  description: string; 
  icon: any; 
  onClick: () => void;
  color: string;
}> = ({ 
  title, 
  description, 
  icon: Icon, 
  onClick, 
  color 
}) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    whileHover={{ y: -5 }}
    className="bg-white p-5 md:p-6 rounded-[20px] md:rounded-[24px] shadow-[0_4px_12px_rgba(0,0,0,0.08)] md:shadow-soft flex flex-col items-center text-center border border-slate-50 w-full h-full"
  >
    <div className={`w-12 h-12 md:w-14 md:h-14 rounded-xl md:rounded-2xl ${color} flex items-center justify-center mb-3 md:mb-4 shadow-lg shadow-slate-100`}>
      <Icon className="text-white w-6 h-6 md:w-7 md:h-7" />
    </div>
    <h3 className="text-[18px] md:text-lg font-semibold md:font-bold mb-2 text-slate-800">{title}</h3>
    <p className="text-slate-500 text-[14px] leading-[1.5] md:text-sm md:leading-relaxed mb-4 md:mb-6 flex-grow line-clamp-3 md:line-clamp-none">{description}</p>
    <button 
      onClick={onClick}
      className="w-full h-12 md:h-12 rounded-xl font-bold text-[14px] md:text-sm border-2 border-slate-100 hover:border-primary hover:text-primary transition-all flex items-center justify-center mt-3 md:mt-0"
    >
      Gunakan Fitur
    </button>
  </motion.div>
);

const ResultItem: React.FC<{ text: string; onCopy: (t: string) => void }> = ({ text, onCopy }) => (
  <div className="p-5 rounded-[20px] bg-white border border-slate-100 flex flex-col gap-4 shadow-soft hover:border-primary/30 transition-all">
    <p className="text-slate-700 text-base leading-relaxed whitespace-pre-wrap">{text}</p>
    <div className="flex gap-2">
      <button 
        onClick={() => onCopy(text)}
        className="flex-1 h-12 rounded-xl bg-slate-50 text-slate-600 font-bold text-sm flex items-center justify-center gap-2 hover:bg-slate-100 transition-all"
      >
        <Copy className="w-4 h-4" /> Salin Bio
      </button>
      <button 
        onClick={() => onCopy(text)}
        className="flex-1 h-12 rounded-xl gradient-bg text-white font-bold text-sm flex items-center justify-center gap-2 hover:opacity-90 transition-all"
      >
        Gunakan Bio Ini
      </button>
    </div>
  </div>
);

// --- Feature Views ---

const TypewriterText: React.FC<{ text: string; speed?: number; onComplete?: () => void }> = ({ text, speed = 20, onComplete }) => {
  const [displayedText, setDisplayedText] = useState("");
  const [index, setIndex] = useState(0);

  useEffect(() => {
    setDisplayedText("");
    setIndex(0);
  }, [text]);

  useEffect(() => {
    if (index < text.length) {
      const timeout = setTimeout(() => {
        setDisplayedText((prev) => prev + text[index]);
        setIndex((prev) => prev + 1);
      }, speed);
      return () => clearTimeout(timeout);
    } else if (onComplete) {
      onComplete();
    }
  }, [index, text, speed, onComplete]);

  return (
    <span className="whitespace-pre-wrap">
      {displayedText}
      {index < text.length && <span className="inline-block w-1.5 h-4 bg-primary ml-0.5 animate-pulse align-middle" />}
    </span>
  );
};

const InstagramPreviewCard: React.FC<{ 
  bio: string; 
  username: string; 
  name: string; 
  isTyping: boolean;
  onCopy: (t: string) => void;
  onRegenerate?: () => void;
  onComplete?: () => void;
}> = ({ bio, username, name, isTyping, onCopy, onRegenerate, onComplete }) => (
  <motion.div 
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    className="bg-white border border-slate-200 rounded-[20px] overflow-hidden shadow-card w-full max-w-[400px] mx-auto"
  >
    {/* Header */}
    <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
      <div className="flex items-center gap-2">
        <ChevronLeft className="w-5 h-5 text-slate-800" />
        <span className="font-bold text-sm text-slate-800">{username.toLowerCase().replace(/\s+/g, '')}</span>
      </div>
      <div className="flex gap-4">
        <AlertCircle className="w-5 h-5 text-slate-800" />
        <div className="flex flex-col gap-1 justify-center">
          {[1, 2, 3].map(i => <div key={i} className="w-1 h-1 rounded-full bg-slate-800" />)}
        </div>
      </div>
    </div>

    {/* Profile Info */}
    <div className="p-3 md:p-5 space-y-3 md:space-y-4">
      <div className="flex items-center gap-4 md:gap-6">
        <div className="w-14 h-14 md:w-20 md:h-20 rounded-full bg-linear-to-tr from-amber-400 via-rose-500 to-purple-600 p-[2px] shrink-0">
          <div className="w-full h-full rounded-full bg-white p-[2px]">
            <div className="w-full h-full rounded-full bg-slate-100 flex items-center justify-center overflow-hidden">
              <UserCircle className="w-10 h-10 md:w-16 md:h-16 text-slate-300" />
            </div>
          </div>
        </div>
        <div className="flex flex-1 justify-around text-center">
          <div>
            <p className="font-bold text-sm md:text-base">12</p>
            <p className="text-[10px] md:text-[11px] text-slate-500">Posts</p>
          </div>
          <div>
            <p className="font-bold text-sm md:text-base">1.2k</p>
            <p className="text-[10px] md:text-[11px] text-slate-500">Followers</p>
          </div>
          <div>
            <p className="font-bold text-sm md:text-base">450</p>
            <p className="text-[10px] md:text-[11px] text-slate-500">Following</p>
          </div>
        </div>
      </div>

      <div className="space-y-1">
        <p className="font-bold text-sm text-slate-900">{name}</p>
        <div className="text-sm text-slate-700 leading-relaxed min-h-[80px]">
          {isTyping ? (
            <TypewriterText text={bio} speed={15} onComplete={onComplete} />
          ) : (
            <p className="whitespace-pre-wrap">{bio}</p>
          )}
        </div>
      </div>

      <div className="flex gap-2">
        <button className="flex-1 h-9 rounded-lg bg-blue-500 font-bold text-xs text-white hover:bg-blue-600 transition-colors">
          Follow
        </button>
        <button className="flex-1 h-9 rounded-lg bg-slate-100 font-bold text-xs text-slate-700 hover:bg-slate-200 transition-colors">
          Message
        </button>
        <button className="w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center hover:bg-slate-200 transition-colors">
          <UserCircle className="w-4 h-4 text-slate-600" />
        </button>
      </div>
    </div>

    {/* Actions */}
    <div className="p-3 md:p-4 bg-slate-50/50 border-t border-slate-100 flex flex-col gap-2">
      <div className="flex gap-2">
        <button 
          onClick={() => onCopy(bio)}
          className="flex-1 h-9 md:h-11 rounded-xl bg-white border border-slate-200 text-slate-700 font-bold text-[10px] md:text-xs flex items-center justify-center gap-1 md:gap-2 hover:border-primary hover:text-primary transition-all"
        >
          <Copy className="w-3 h-3 md:w-4 md:h-4" /> Salin
        </button>
        <button 
          onClick={onRegenerate}
          className="flex-1 h-9 md:h-11 rounded-xl bg-slate-100 text-slate-700 font-bold text-[10px] md:text-xs flex items-center justify-center gap-1 md:gap-2 hover:bg-slate-200 transition-all"
        >
          <RefreshCw className="w-3 h-3 md:w-4 md:h-4" /> Ulang
        </button>
      </div>
      <button 
        onClick={() => onCopy(bio)}
        className="w-full h-9 md:h-11 rounded-xl gradient-bg text-white font-bold text-[10px] md:text-xs flex items-center justify-center gap-1 md:gap-2 shadow-lg shadow-primary/20"
      >
        <CheckCircle2 className="w-3 h-3 md:w-4 md:h-4" /> Gunakan Bio Ini
      </button>
    </div>
  </motion.div>
);

const BioGeneratorView: React.FC<{ onCopy: (t: string) => void }> = ({ onCopy }) => {
  const [formData, setFormData] = useState({
    platform: 'Instagram',
    name: '',
    niche: 'Content Creator',
    customNiche: '',
    targetAudience: '',
    contentTopic: '',
    cta: '',
    style: 'Profesional'
  });
  const [results, setResults] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [typingIndex, setTypingIndex] = useState(-1);

  const niches = [
    'Parenting', 'Finance', 'Bisnis', 'Digital Marketing', 'Content Creator', 
    'AI / Teknologi', 'Edukasi', 'Kesehatan', 'Lifestyle', 'Travel', 
    'Kuliner', 'Fashion', 'Personal Branding', 'Custom'
  ];

  const styles = ['Profesional', 'Santai', 'Aesthetic', 'Minimalis', 'Kreator', 'Inspiratif'];

  const handleGenerate = async () => {
    setLoading(true);
    setResults([]);
    setTypingIndex(-1);
    try {
      const finalNiche = formData.niche === 'Custom' ? formData.customNiche : formData.niche;
      const bios = await generateBios({
        ...formData,
        niche: finalNiche
      });
      setResults(bios);
      setTypingIndex(0); // Start typing the first one
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-4 md:gap-8 items-start">
      <div className="w-full">
        <div className="glass-card space-y-4 md:space-y-6">
          <div className="space-y-1 md:space-y-2">
            <h3 className="text-xl md:text-2xl font-black text-slate-900">Detail Profil</h3>
            <p className="text-xs md:text-sm text-slate-500 font-medium">Lengkapi data di bawah untuk hasil bio yang maksimal.</p>
          </div>

          <div className="space-y-3 md:space-y-6">
            <div>
              <label className="label-text">Platform</label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {['Instagram', 'Threads', 'TikTok', 'Facebook'].map(p => (
                  <button
                    key={p}
                    onClick={() => setFormData({ ...formData, platform: p })}
                    className={`h-9 md:h-11 rounded-xl text-[10px] md:text-xs font-bold transition-all ${formData.platform === p ? 'gradient-bg text-white shadow-lg' : 'bg-slate-50 text-slate-400 hover:bg-slate-100 border border-slate-100'}`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="label-text">Nama Akun</label>
              <input 
                type="text" 
                className="input-field"
                placeholder="Contoh: Budi Santoso"
                value={formData.name}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
              />
            </div>
            <div>
              <label className="label-text">Niche / Industri</label>
              <div className="relative">
                <select 
                  className="input-field appearance-none"
                  value={formData.niche}
                  onChange={e => setFormData({ ...formData, niche: e.target.value })}
                >
                  {niches.map(n => (
                    <option key={n} value={n}>{n}</option>
                  ))}
                </select>
                <div className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                  <ChevronLeft className="w-4 h-4 rotate-270" />
                </div>
              </div>
            </div>
            {formData.niche === 'Custom' && (
              <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
                <label className="label-text">Tulis Niche Kamu</label>
                <input 
                  type="text" 
                  className="input-field"
                  placeholder="Contoh: Fotografi Makro"
                  value={formData.customNiche}
                  onChange={e => setFormData({ ...formData, customNiche: e.target.value })}
                />
              </motion.div>
            )}
            <div>
              <label className="label-text">Siapa yang Kamu Bantu</label>
              <input 
                type="text" 
                className="input-field"
                placeholder="Contoh: Membantu UMKM berkembang"
                value={formData.targetAudience}
                onChange={e => setFormData({ ...formData, targetAudience: e.target.value })}
              />
            </div>
            <div>
              <label className="label-text">Topik Konten</label>
              <input 
                type="text" 
                className="input-field"
                placeholder="Contoh: Tips marketing / Strategi konten"
                value={formData.contentTopic}
                onChange={e => setFormData({ ...formData, contentTopic: e.target.value })}
              />
            </div>
            <div>
              <label className="label-text">CTA (Call To Action)</label>
              <input 
                type="text" 
                className="input-field"
                placeholder="Contoh: Klik link di bawah"
                value={formData.cta}
                onChange={e => setFormData({ ...formData, cta: e.target.value })}
              />
            </div>
            <div>
              <label className="label-text">Gaya Bahasa</label>
              <div className="relative">
                <select 
                  className="input-field appearance-none"
                  value={formData.style}
                  onChange={e => setFormData({ ...formData, style: e.target.value })}
                >
                  {styles.map(s => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
                <div className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                  <ChevronLeft className="w-4 h-4 rotate-270" />
                </div>
              </div>
            </div>
          </div>

          <button 
            onClick={handleGenerate}
            disabled={loading || !formData.name}
            className="btn-primary gradient-bg text-lg"
          >
            {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : <Sparkles className="w-6 h-6" />}
            Buat Bio AI
          </button>
        </div>
      </div>

      <div className="w-full space-y-8">
        {loading && (
          <div className="flex flex-col items-center justify-center py-12 space-y-6">
            <div className="relative">
              <div className="w-16 h-16 rounded-full border-4 border-slate-100 border-t-primary animate-spin" />
              <div className="absolute inset-0 flex items-center justify-center">
                <Sparkles className="w-6 h-6 text-primary animate-pulse" />
              </div>
            </div>
            <div className="text-center space-y-1">
              <h4 className="text-lg font-black text-slate-900">AI sedang menulis bio...</h4>
              <p className="text-sm text-slate-500 font-medium">Menganalisis profil dan merangkai kata terbaik.</p>
            </div>
          </div>
        )}

        {results.length > 0 && (
          <div className="space-y-8">
            <div className="flex flex-col gap-4">
              <div className="space-y-1">
                <h3 className="text-2xl font-black text-slate-900">Hasil Bio AI</h3>
                <p className="text-sm text-slate-500 font-medium">Pilih bio yang paling cocok untuk profilmu.</p>
              </div>
              <button 
                onClick={handleGenerate}
                disabled={loading}
                className="w-full h-12 bg-slate-100 text-slate-700 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 hover:bg-slate-200 transition-all disabled:opacity-50"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} /> Generate Ulang
              </button>
            </div>

            <div className="space-y-6">
              {results.map((bio, i) => (
                <div key={i} className="space-y-4">
                  <InstagramPreviewCard 
                    bio={bio}
                    username={formData.name || 'User'}
                    name={formData.name || 'User Name'}
                    isTyping={typingIndex === i}
                    onComplete={() => {
                      if (typingIndex === i && typingIndex < results.length - 1) {
                        setTypingIndex(i + 1);
                      }
                    }}
                    onRegenerate={handleGenerate}
                    onCopy={onCopy}
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {!loading && results.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 text-slate-300 space-y-6 border-2 border-dashed border-slate-200 rounded-[32px] bg-white/50">
            <div className="w-20 h-20 rounded-full bg-white shadow-soft flex items-center justify-center">
              <Sparkles className="w-10 h-10 opacity-20" />
            </div>
            <div className="text-center space-y-1">
              <p className="text-lg font-bold text-slate-400">Siap untuk bio baru?</p>
              <p className="text-sm font-medium text-slate-400">Isi detail di atas dan biarkan AI bekerja.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const BioAnalyzerView: React.FC<{ isRoast?: boolean; onCopy: (t: string) => void }> = ({ isRoast = false, onCopy }) => {
  const [image, setImage] = useState<string | null>(null);
  const [bioText, setBioText] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAnalyze = async () => {
    setLoading(true);
    try {
      if (image) {
        const base64 = image.split(',')[1];
        const res = await analyzeBio(base64, isRoast);
        setResult(res);
      } else if (bioText && isRoast) {
        const res = await roastBioText(bioText);
        setResult(res);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid md:grid-cols-2 gap-4 md:gap-8">
      <div className="space-y-4 md:space-y-6">
        <div className="glass-card p-4 md:p-6 rounded-[16px] md:rounded-[20px] space-y-4 md:space-y-6">
          <div className="space-y-4">
            <label className="label-text">Upload Screenshot Profil</label>
            <div 
              className="border-2 border-dashed border-slate-200 rounded-2xl p-6 flex flex-col items-center justify-center gap-4 hover:border-primary/50 transition-all cursor-pointer bg-slate-50/50 relative overflow-hidden min-h-[160px]"
              onClick={() => document.getElementById('file-upload')?.click()}
            >
              {image ? (
                <img src={image} className="w-full h-40 object-contain rounded-xl" alt="Preview" />
              ) : (
                <>
                  <div className="w-12 h-12 rounded-xl bg-white shadow-sm flex items-center justify-center">
                    <Upload className="text-primary w-6 h-6" />
                  </div>
                  <div className="text-center">
                    <p className="text-sm font-bold text-slate-700">Klik untuk upload</p>
                    <p className="text-xs text-slate-400 mt-1">PNG, JPG up to 5MB</p>
                  </div>
                </>
              )}
              <input 
                id="file-upload" 
                type="file" 
                className="hidden" 
                accept="image/*" 
                onChange={handleImageUpload} 
              />
            </div>
          </div>

          {isRoast && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <div className="h-px flex-grow bg-slate-100" />
                <span className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">Atau</span>
                <div className="h-px flex-grow bg-slate-100" />
              </div>
              <label className="label-text">Masukkan Teks Bio</label>
              <textarea 
                className="input-field min-h-[120px] py-4"
                placeholder="Paste bio kamu di sini..."
                value={bioText}
                onChange={e => setBioText(e.target.value)}
              />
            </div>
          )}

          <button 
            onClick={handleAnalyze}
            disabled={loading || (!image && !bioText)}
            className={`btn-primary ${isRoast ? 'bg-linear-to-r from-pink-500 to-rose-500 shadow-pink-200' : 'gradient-bg'}`}
          >
            {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : (isRoast ? <Flame className="w-6 h-6" /> : <Search className="w-6 h-6" />)}
            {isRoast ? 'Roast Bio Saya!' : 'Analisis Bio'}
          </button>
        </div>
      </div>

      <div className="space-y-4 md:space-y-6">
        <div className="glass-card p-4 md:p-8 rounded-[16px] md:rounded-3xl min-h-[300px] md:min-h-[400px]">
          <h3 className="text-base md:text-lg font-bold mb-4 md:mb-6 flex items-center gap-2">
            {isRoast ? <Flame className="text-rose-500 w-5 h-5" /> : <TrendingUp className="text-primary w-5 h-5" />}
            Hasil {isRoast ? 'Roast' : 'Analisis'}
          </h3>
          
          {result ? (
            <div className="space-y-6">
              <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 border border-slate-100">
                <span className="text-sm font-bold text-slate-500">Skor Bio</span>
                <div className="flex items-center gap-2">
                  <span className={`text-3xl font-black ${result.score > 7 ? 'text-emerald-500' : result.score > 4 ? 'text-amber-500' : 'text-rose-500'}`}>
                    {result.score}
                  </span>
                  <span className="text-slate-300 font-bold">/ 10</span>
                </div>
              </div>

              {isRoast ? (
                <div className="space-y-4">
                  <div className="p-5 rounded-2xl bg-rose-50 border border-rose-100 italic text-rose-700 text-sm leading-relaxed">
                    "{result.roast}"
                  </div>
                  <div className="space-y-2">
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Saran Perbaikan</h4>
                    <p className="text-sm text-slate-600">{result.suggestions}</p>
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <h4 className="text-xs font-bold text-emerald-500 uppercase tracking-widest">Kelebihan</h4>
                      <ul className="space-y-1">
                        {result.pros.map((p: string, i: number) => (
                          <li key={i} className="text-xs text-slate-600 flex items-start gap-2">
                            <div className="w-1 h-1 rounded-full bg-emerald-400 mt-1.5" />
                            {p}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="space-y-2">
                      <h4 className="text-xs font-bold text-rose-500 uppercase tracking-widest">Kekurangan</h4>
                      <ul className="space-y-1">
                        {result.cons.map((c: string, i: number) => (
                          <li key={i} className="text-xs text-slate-600 flex items-start gap-2">
                            <div className="w-1 h-1 rounded-full bg-rose-400 mt-1.5" />
                            {c}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Saran Perbaikan</h4>
                    <p className="text-sm text-slate-600">{result.suggestions}</p>
                  </div>
                  <div className="space-y-3">
                    <h4 className="text-xs font-bold text-primary uppercase tracking-widest">Versi Lebih Baik</h4>
                    {result.improvedVersions.map((v: string, i: number) => (
                      <ResultItem 
                        key={i} 
                        text={v} 
                        onCopy={onCopy} 
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="h-64 flex flex-col items-center justify-center text-slate-400 space-y-4">
              {isRoast ? <Flame className="w-12 h-12 opacity-20" /> : <Search className="w-12 h-12 opacity-20" />}
              <p className="text-sm">Upload gambar untuk memulai</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const ViralIdeasView: React.FC<{ onCopy: (t: string) => void }> = ({ onCopy }) => {
  const [niche, setNiche] = useState('Kreator konten');
  const [results, setResults] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const categories = ['Kreator konten', 'Bisnis', 'Personal branding', 'Influencer', 'Affiliate'];

  const handleFetch = async (cat: string) => {
    setNiche(cat);
    setLoading(true);
    try {
      const ideas = await getViralBioIdeas(cat);
      setResults(ideas);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-4 md:space-y-6">
      <div className="flex overflow-x-auto pb-2 gap-2 md:gap-3 no-scrollbar">
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => handleFetch(cat)}
            className={`whitespace-nowrap px-6 py-2 rounded-full text-xs font-bold transition-all ${niche === cat ? 'gradient-bg text-white shadow-lg' : 'bg-white text-slate-500 hover:bg-slate-100 border border-slate-200'}`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="glass-card p-4 md:p-6 rounded-[16px] md:rounded-[20px] min-h-[200px] md:min-h-[300px]">
        <div className="flex items-center justify-between mb-4 md:mb-6">
          <h3 className="text-base md:text-lg font-bold flex items-center gap-2">
            <TrendingUp className="text-primary w-5 h-5" />
            Ide Bio Viral
          </h3>
          {loading && <Loader2 className="w-5 h-5 animate-spin text-primary" />}
        </div>

        {results.length > 0 ? (
          <div className="grid grid-cols-1 gap-4">
            {results.map((idea, i) => (
              <ResultItem 
                key={i} 
                text={idea} 
                onCopy={onCopy} 
              />
            ))}
          </div>
        ) : (
          <div className="h-48 flex flex-col items-center justify-center text-slate-400 space-y-4">
            <TrendingUp className="w-10 h-10 opacity-20" />
            <p className="text-sm">Pilih kategori untuk melihat ide viral</p>
          </div>
        )}
      </div>
    </div>
  );
};

const UsernameGeneratorView: React.FC<{ onCopy: (t: string) => void }> = ({ onCopy }) => {
  const [name, setName] = useState('');
  const [niche, setNiche] = useState('');
  const [results, setResults] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const usernames = await generateUsernames(name, niche);
      setResults(usernames);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid md:grid-cols-2 gap-4 md:gap-8">
      <div className="space-y-4 md:space-y-6">
        <div className="glass-card p-4 md:p-6 rounded-[16px] md:rounded-[20px] space-y-4 md:space-y-6">
          <div>
            <label className="label-text">Nama</label>
            <input 
              type="text" 
              className="input-field"
              placeholder="Contoh: Budi"
              value={name}
              onChange={e => setName(e.target.value)}
            />
          </div>
          <div>
            <label className="label-text">Niche / Topik</label>
            <input 
              type="text" 
              className="input-field"
              placeholder="Contoh: Tech, Design, Food"
              value={niche}
              onChange={e => setNiche(e.target.value)}
            />
          </div>
          <button 
            onClick={handleGenerate}
            disabled={loading || !name}
            className="btn-primary gradient-bg"
          >
            {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : <UserCircle className="w-6 h-6" />}
            Buat Username
          </button>
        </div>
      </div>
      <div className="space-y-4 md:space-y-6">
        <div className="glass-card p-4 md:p-8 rounded-[16px] md:rounded-3xl min-h-[300px] md:min-h-[400px]">
          <h3 className="text-base md:text-lg font-bold mb-4 md:mb-6 flex items-center gap-2">
            <CheckCircle2 className="text-emerald-500 w-5 h-5" />
            Ide Username
          </h3>
          {results.length > 0 ? (
            <div className="grid grid-cols-2 gap-3">
              {results.map((u, i) => (
                <div key={i} className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex justify-between items-center group hover:border-primary/30 transition-all">
                  <span className="text-slate-700 font-bold text-sm">@{u}</span>
                  <button 
                    onClick={() => onCopy(u)}
                    className="p-1.5 rounded-lg hover:bg-white hover:shadow-sm transition-all text-slate-400 hover:text-primary"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="h-64 flex flex-col items-center justify-center text-slate-400 space-y-4">
              <UserCircle className="w-12 h-12 opacity-20" />
              <p className="text-sm">Isi form untuk membuat username</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// --- Main App ---

const SAMPLE_BIOS = [
  {
    username: "@syariah.finansial",
    avatar: "https://images.unsplash.com/photo-1551836022-d5d88e9218df?q=80&w=100&h=100&auto=format&fit=crop",
    lines: [
      { emoji: "💰", text: "Edukasi Keuangan Syariah" },
      { emoji: "📊", text: "Sharing keuangan syariah sederhana" },
      { emoji: "📚", text: "Belajar finansial tanpa riba" },
      { emoji: "👇", text: "Follow untuk belajar bersama" }
    ]
  },
  {
    username: "@kopikita.id",
    avatar: "https://images.unsplash.com/photo-1497935586351-b67a49e012bf?q=80&w=100&h=100&auto=format&fit=crop",
    lines: [
      { emoji: "☕", text: "Kopi lokal kualitas premium" },
      { emoji: "🌱", text: "100% Biji kopi Nusantara" },
      { emoji: "✨", text: "Seduh kebahagiaan setiap hari" },
      { emoji: "🛒", text: "Pesan sekarang via link di bawah" }
    ]
  },
  {
    username: "@tech.reviewer",
    avatar: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?q=80&w=100&h=100&auto=format&fit=crop",
    lines: [
      { emoji: "📱", text: "Review gadget & tech terbaru" },
      { emoji: "💡", text: "Tips & trik produktivitas" },
      { emoji: "🎥", text: "Video baru setiap minggu" },
      { emoji: "🔗", text: "Cek rekomendasi gadgetku" }
    ]
  },
  {
    username: "@sehat.alami",
    avatar: "https://images.unsplash.com/photo-1540420773420-3366772f4999?q=80&w=100&h=100&auto=format&fit=crop",
    lines: [
      { emoji: "🥗", text: "Inspirasi menu sehat harian" },
      { emoji: "🏃‍♀️", text: "Tips diet & olahraga ringan" },
      { emoji: "🌿", text: "Gaya hidup natural & seimbang" },
      { emoji: "👇", text: "Dapatkan e-book resep gratis" }
    ]
  },
  {
    username: "@travel.diary",
    avatar: "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?q=80&w=100&h=100&auto=format&fit=crop",
    lines: [
      { emoji: "✈️", text: "Keliling dunia satu negara per bulan" },
      { emoji: "📸", text: "Mengabadikan momen tak terlupakan" },
      { emoji: "🗺️", text: "Tips travel hemat & aman" },
      { emoji: "👇", text: "Baca blog perjalananku" }
    ]
  }
];

const BioCard = ({ username, avatar, lines }: any) => (
  <div className="bg-white rounded-[20px] md:rounded-[24px] p-4 md:p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 w-[260px] md:w-[320px] flex-shrink-0 flex flex-col">
    <div className="flex items-center gap-3 md:gap-4 mb-3 md:mb-5">
      <div className="w-10 h-10 md:w-14 md:h-14 rounded-full border-2 border-slate-50 overflow-hidden shrink-0">
        <img src={avatar} alt={username} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
      </div>
      <div>
        <h4 className="font-bold text-slate-800 text-[13px] md:text-[15px]">{username}</h4>
        <div className="flex gap-2 mt-1.5">
          <div className="h-1.5 md:h-2 w-8 md:w-10 bg-slate-100 rounded-full"></div>
          <div className="h-1.5 md:h-2 w-10 md:w-12 bg-slate-100 rounded-full"></div>
        </div>
      </div>
    </div>
    <div className="space-y-2 md:space-y-3 mb-4 md:mb-6 flex-grow">
      {lines.map((line: any, i: number) => (
        <p key={i} className="text-[11px] md:text-[13px] text-slate-600 font-medium flex items-start gap-2 md:gap-3 leading-snug">
          <span className="text-[13px] md:text-base leading-none">{line.emoji}</span>
          <span>{line.text}</span>
        </p>
      ))}
    </div>
    <div className="pt-3 md:pt-4 border-t border-slate-50 flex items-center justify-between mt-auto">
      <div className="flex -space-x-2">
        <div className="w-5 h-5 md:w-6 md:h-6 rounded-full bg-slate-100 border-2 border-white"></div>
        <div className="w-5 h-5 md:w-6 md:h-6 rounded-full bg-slate-100 border-2 border-white"></div>
        <div className="w-5 h-5 md:w-6 md:h-6 rounded-full bg-slate-100 border-2 border-white"></div>
      </div>
      <div className="h-6 w-14 md:h-7 md:w-16 bg-blue-50 rounded-full flex items-center justify-center">
        <div className="h-1 md:h-1.5 w-5 md:w-6 bg-blue-200 rounded-full"></div>
      </div>
    </div>
  </div>
);

const LandingPage: React.FC<{ onStart: () => void }> = ({ onStart }) => {
  const [currentBioIndex, setCurrentBioIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentBioIndex((prev) => (prev + 1) % SAMPLE_BIOS.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-[#f8fafc] text-[#0f172a] flex flex-col font-sans relative overflow-x-hidden pb-24 md:pb-0">
      
      {/* Header / Logo */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="pt-6 md:pt-8 px-4 md:px-12 lg:px-24 flex items-center gap-2 md:gap-3"
      >
        <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl md:rounded-2xl bg-gradient-to-br from-[#4f46e5] via-[#a855f7] to-[#ec4899] flex items-center justify-center shadow-lg shadow-purple-500/20">
          <Sparkles className="text-white w-5 h-5 md:w-6 md:h-6" />
        </div>
        <span className="text-2xl md:text-3xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-[#4f46e5] via-[#a855f7] to-[#ec4899] uppercase font-display">BIOLY</span>
      </motion.div>

      {/* Main Content */}
      <div className="flex-grow flex flex-col justify-center items-center px-4 md:px-6 py-8 md:py-12 max-w-[900px] mx-auto w-full">
        
        {/* Badge */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1, ease: "easeOut" }}
          className="inline-flex items-center gap-2 px-5 py-2.5 md:px-6 md:py-3 rounded-full bg-white shadow-sm border border-slate-100 mb-6 md:mb-10 w-fit"
        >
          <Sparkles className="w-5 h-5 md:w-5 md:h-5 text-[#2563eb]" />
          <span className="text-xs md:text-sm font-black text-slate-700 tracking-[0.2em] uppercase">POWERED BY SCALEUPWITHAI</span>
        </motion.div>

        {/* Headline */}
        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2, ease: "easeOut" }}
          className="text-[42px] md:text-[110px] lg:text-[140px] font-black leading-[0.85] tracking-[-0.04em] mb-6 md:mb-10 font-display text-[#0f172a] text-center"
        >
          Make Bio <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#4f46e5] via-[#d946ef] to-[#ec4899]">Quickly</span>
        </motion.h1>
        
        {/* Subheadlines */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3, ease: "easeOut" }}
          className="space-y-4 md:space-y-6 mb-8 md:mb-12 max-w-3xl text-center"
        >
          <p className="text-lg md:text-3xl font-bold text-[#334155] leading-snug">
            Buat bio sosial media yang menarik dan profesional dalam hitungan detik
          </p>
        </motion.div>

        {/* Bio Examples Single View */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.6, ease: "easeOut" }}
          className="mb-8 md:mb-12 relative flex justify-center items-center h-[200px] md:h-[300px] w-full max-w-sm"
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={currentBioIndex}
              initial={{ opacity: 0, y: 30, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -30, scale: 0.95 }}
              transition={{ duration: 0.4, ease: "easeInOut" }}
              className="absolute"
            >
              <div className="shadow-lg shadow-slate-200/50 rounded-[20px] md:rounded-[24px]">
                <BioCard {...SAMPLE_BIOS[currentBioIndex]} />
              </div>
            </motion.div>
          </AnimatePresence>
        </motion.div>

        {/* CTA Button */}
        <motion.button 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.8, ease: "easeOut" }}
          onClick={onStart}
          className="w-fit mt-4 md:mt-8 px-10 py-4 md:px-16 md:py-5 rounded-full bg-gradient-to-r from-[#6366f1] via-[#d946ef] to-[#ec4899] text-white font-black text-xl md:text-2xl tracking-wide shadow-xl shadow-purple-500/20 hover:scale-105 active:scale-95 transition-transform font-display"
        >
          START
        </motion.button>
      </div>
    </div>
  );
};

const FeaturesPage: React.FC<{ features: any[]; onSelect: (id: string) => void }> = ({ features, onSelect }) => (
  <div className="py-6 md:py-20 min-h-screen">
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="text-center mb-8 md:mb-20 space-y-3 md:space-y-4 pt-4 md:pt-0 flex flex-col items-center"
    >
      <div className="inline-flex items-center gap-2 px-5 py-2.5 md:px-6 md:py-3 rounded-full bg-white shadow-sm border border-slate-100 mb-2 md:mb-4 w-fit">
        <Sparkles className="w-5 h-5 md:w-5 md:h-5 text-[#2563eb]" />
        <span className="text-xs md:text-sm font-black text-slate-700 tracking-[0.2em] uppercase">POWERED BY SCALEUPWITHAI</span>
      </div>
      <h2 className="text-[28px] md:text-7xl font-black text-slate-900 tracking-tight leading-[1.3] md:leading-tight break-words">Pilih Fitur <span className="gradient-text">BIOLY</span></h2>
      <p className="text-[14px] md:text-xl text-slate-500 max-w-2xl mx-auto font-medium leading-[1.4]">
        Gunakan AI untuk membuat, menganalisis, dan meningkatkan bio media sosial kamu.
      </p>
    </motion.div>
    
    <div className="flex flex-col md:grid md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-8 max-w-6xl mx-auto">
      {features.map((f, i) => (
        <motion.div
          key={f.id}
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: i * 0.1 }}
          className="w-full"
        >
          <FeatureCard 
            {...f} 
            onClick={() => onSelect(f.id)} 
          />
        </motion.div>
      ))}
    </div>
  </div>
);

const DropdownWithCustom = ({ 
  options, 
  value, 
  onChange, 
  placeholder, 
  className 
}: { 
  options: string[], 
  value: string, 
  onChange: (val: string) => void, 
  placeholder: string, 
  className: string 
}) => {
  const isCustomValue = value !== '' && !options.includes(value);
  const [isCustomMode, setIsCustomMode] = useState(isCustomValue);

  if (isCustomMode) {
    return (
      <div className="relative flex items-center w-full">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={`Ketik ${placeholder.toLowerCase()}`}
          className={className}
          autoFocus
        />
        <button
          onClick={() => { setIsCustomMode(false); onChange(''); }}
          className="absolute right-3 text-slate-400 hover:text-slate-600 p-1 bg-white rounded-full"
          title="Pilih dari daftar"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
        </button>
      </div>
    );
  }

  return (
    <div className="relative w-full">
      <select
        value={value}
        onChange={(e) => {
          if (e.target.value === 'custom') {
            setIsCustomMode(true);
            onChange('');
          } else {
            onChange(e.target.value);
          }
        }}
        className={`${className} appearance-none cursor-pointer pr-10`}
      >
        <option value="" disabled>{placeholder}</option>
        {options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
        <option value="custom" className="font-bold text-blue-600">+ Tulis Custom Sendiri...</option>
      </select>
      <div className="absolute inset-y-0 right-0 flex items-center px-4 pointer-events-none text-slate-400">
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
      </div>
    </div>
  );
};

const NicheFinderView: React.FC = () => {
  const [grandNiche, setGrandNiche] = useState('');
  const [subNiche, setSubNiche] = useState('');
  const [targetAudience, setTargetAudience] = useState('');
  const [targetAction, setTargetAction] = useState('');
  const [targetResult, setTargetResult] = useState('');
  
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<any>(null);

  const GRAND_NICHES = [
    'Parenting & Keluarga',
    'Teknologi/ Ai',
    'Kuliner & Makanan',
    'Finance & Investasi',
    'Kesehatan & Kebugaran',
    'Self-Improvement',
    'Travel & Wisata',
    'Lifestyle',
    'Fashion/Beauty'
  ];
  
  const SUB_NICHES_MAP: Record<string, string[]> = {
    'Parenting & Keluarga': ['Tips anak (makan, tidur, tantrum)', 'Aktivitas anak di rumah', 'Parenting sehari-hari', 'Edukasi anak'],
    'Teknologi/ Ai': ['Tools AI', 'Cara pakai AI', 'Cuan dari AI', 'Tips produktivitas'],
    'Kuliner & Makanan': ['Resep simpel', 'Makanan viral', 'Ide jualan', 'Food review'],
    'Finance & Investasi': ['Nabung & hemat', 'Investasi pemula', 'Cara cari uang', 'Budget harian'],
    'Kesehatan & Kebugaran': ['Workout rumah', 'Diet simpel', 'Tips sehat', 'Mental health'],
    'Self-Improvement': ['Habit baik', 'Produktivitas', 'Mindset sukses', 'Anti malas'],
    'Travel & Wisata': ['Wisata murah', 'Hidden gems', 'Tips jalan-jalan', 'Review tempat'],
    'Lifestyle': ['Daily routine', 'Life hacks', 'Minimalis', 'Produktif'],
    'Fashion/Beauty': ['OOTD', 'Skincare', 'Makeup', 'Mix & match']
  };

  const currentSubNiches = SUB_NICHES_MAP[grandNiche] || [];

  const AUDIENCES = ['Pelajar / Mahasiswa', 'Karyawan', 'Freelancer', 'Pebisnis / UMKM', 'Ibu Rumah Tangga', 'Konten Kreator', 'Pekerja Lapangan', 'Profesional (guru, dokter, dll)', 'Job Seeker / Pengangguran'];
  
  const ACTIONS_MAP: Record<string, string[]> = {
    'Parenting & Keluarga': ['Mengatasi tantrum anak', 'Mengatur jadwal anak', 'Mengajarkan anak mandiri', 'Menenangkan anak rewel'],
    'Teknologi/ Ai': ['Pakai AI untuk kerja', 'Buat konten pakai AI', 'Automasi tugas harian', 'Cari uang dengan AI'],
    'Kuliner & Makanan': ['Masak cepat 10 menit', 'Bikin menu hemat', 'Coba makanan viral', 'Mulai jualan makanan'],
    'Finance & Investasi': ['Mulai investasi', 'Atur keuangan bulanan', 'Nabung efektif', 'Tambah penghasilan'],
    'Kesehatan & Kebugaran': ['Mulai diet', 'Workout di rumah', 'Turunin berat badan', 'Jaga pola hidup sehat'],
    'Self-Improvement': ['Bangun kebiasaan baik', 'Tingkatkan fokus', 'Atasi overthinking', 'Disiplin setiap hari'],
    'Travel & Wisata': ['Rencanakan liburan', 'Traveling hemat', 'Cari tempat hidden gem', 'Susun itinerary'],
    'Lifestyle': ['Atur rutinitas harian', 'Hidup minimalis', 'Produktif setiap hari', 'Kurangi distraksi'],
    'Fashion/Beauty': ['Mix & match outfit', 'Mulai skincare routine', 'Makeup natural', 'Glow up sederhana']
  };

  const currentActions = ACTIONS_MAP[grandNiche] || [];

  const RESULTS_MAP: Record<string, string[]> = {
    'Parenting & Keluarga': ['Anak lebih tenang & mudah diatur', 'Hubungan keluarga lebih harmonis', 'Orang tua lebih percaya diri', 'Anak tumbuh lebih mandiri'],
    'Teknologi/ Ai': ['Kerja lebih cepat & efisien', 'Lebih produktif', 'Punya peluang penghasilan baru', 'Tidak ketinggalan teknologi'],
    'Kuliner & Makanan': ['Hemat biaya makan', 'Bisa masak sendiri', 'Punya ide jualan', 'Lebih kreatif di dapur'],
    'Finance & Investasi': ['Keuangan lebih stabil', 'Punya tabungan', 'Mulai punya aset', 'Lebih tenang secara finansial'],
    'Kesehatan & Kebugaran': ['Badan lebih fit', 'Berat badan ideal', 'Energi lebih tinggi', 'Hidup lebih sehat'],
    'Self-Improvement': ['Lebih disiplin', 'Fokus meningkat', 'Percaya diri naik', 'Hidup lebih terarah'],
    'Travel & Wisata': ['Liburan lebih hemat', 'Pengalaman baru', 'Refresh pikiran', 'Lebih menikmati hidup'],
    'Lifestyle': ['Hidup lebih rapi & teratur', 'Lebih tenang & tidak stres', 'Waktu lebih terkontrol', 'Kualitas hidup meningkat'],
    'Fashion/Beauty': ['Lebih percaya diri', 'Penampilan lebih menarik', 'Tahu cara merawat diri', 'Lebih stylish']
  };

  const currentResults = RESULTS_MAP[grandNiche] || [];

  const isFormValid = grandNiche && subNiche && targetAudience && targetAction && targetResult;

  const handleAnalyze = async () => {
    if (!isFormValid) return;
    
    setIsAnalyzing(true);
    setAnalysisResult(null);
    
    try {
      const result = await analyzeNichePositioning({
        grandNiche,
        subNiche,
        targetAudience,
        targetAction,
        targetResult
      });
      setAnalysisResult(result);
    } catch (error) {
      console.error("Error analyzing niche:", error);
      // You could add a toast here if you pass it down as a prop
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto py-4 md:py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 md:gap-8">
        {/* Left Column - Form */}
        <div className="lg:col-span-7">
          <div className="bg-white rounded-3xl p-4 md:p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100">
            <div className="flex items-center gap-2 md:gap-3 mb-4 md:mb-8">
              <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-sm md:text-lg">01</div>
              <h3 className="text-xl md:text-2xl font-bold text-slate-800">Step 1</h3>
            </div>

            <div className="space-y-4 md:space-y-8">
              {/* Step 1 */}
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Step 1: Grand Niche (Umum)</label>
                <DropdownWithCustom 
                  options={GRAND_NICHES}
                  value={grandNiche}
                  onChange={(val) => {
                    setGrandNiche(val);
                    setSubNiche('');
                    setTargetAction('');
                    setTargetResult('');
                  }}
                  placeholder="Pilih Grand Niche..." 
                  className="w-full p-3 md:p-4 rounded-xl border border-slate-200 bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all font-medium text-slate-700 text-sm md:text-base"
                />
                <div className="mt-3 bg-blue-50/50 border border-blue-100 rounded-lg p-3 flex items-center gap-2 text-sm text-blue-600">
                  <span className="font-semibold">Contoh:</span> AI
                </div>
              </div>

              {/* Step 2 */}
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Step 2: Sub Niche (Fokus)</label>
                <DropdownWithCustom 
                  options={currentSubNiches}
                  value={subNiche}
                  onChange={setSubNiche}
                  placeholder="Pilih Sub Niche..." 
                  className="w-full p-3 md:p-4 rounded-xl border border-slate-200 bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all font-medium text-slate-700 text-sm md:text-base"
                />
                <div className="mt-3 bg-blue-50/50 border border-blue-100 rounded-lg p-3 flex items-center gap-2 text-sm text-blue-600">
                  <span className="font-semibold">Contoh:</span> Bikin konten pake AI
                </div>
              </div>

              {/* Step 3 */}
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Step 3: Target Niche (Spesifik)</label>
                <div className="p-3 md:p-5 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3 md:space-y-4">
                  <div className="flex flex-wrap items-center gap-2 md:gap-3 text-slate-600 font-medium w-full text-sm md:text-base">
                    <span>Saya membantu</span>
                    <div className="flex-1 min-w-[200px]">
                      <DropdownWithCustom 
                        options={AUDIENCES}
                        value={targetAudience}
                        onChange={setTargetAudience}
                        placeholder="Pilih Audiens..." 
                        className="w-full p-2.5 rounded-lg border border-slate-200 bg-white focus:ring-2 focus:ring-blue-500 outline-none"
                      />
                    </div>
                    <span>untuk</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 md:gap-3 text-slate-600 font-medium w-full text-sm md:text-base">
                    <div className="flex-1 min-w-[150px] md:min-w-[200px]">
                      <DropdownWithCustom 
                        options={currentActions}
                        value={targetAction}
                        onChange={setTargetAction}
                        placeholder="Pilih Action..." 
                        className="w-full p-2.5 rounded-lg border border-slate-200 bg-white focus:ring-2 focus:ring-blue-500 outline-none"
                      />
                    </div>
                    <span>agar</span>
                    <div className="flex-1 min-w-[200px]">
                      <DropdownWithCustom 
                        options={currentResults}
                        value={targetResult}
                        onChange={setTargetResult}
                        placeholder="Pilih Hasil..." 
                        className="w-full p-2.5 rounded-lg border border-slate-200 bg-white focus:ring-2 focus:ring-blue-500 outline-none"
                      />
                    </div>
                    <span>.</span>
                  </div>
                </div>
                <div className="mt-3 bg-blue-50/50 border border-blue-100 rounded-lg p-3 text-sm text-blue-600 leading-relaxed">
                  <span className="font-semibold">Contoh:</span> Saya membantu <span className="font-bold">UMKM dan affiliator</span> untuk <span className="font-bold">bikin konten pake AI</span> agar <span className="font-bold">jualan laris</span>.
                </div>
              </div>

              <button 
                onClick={handleAnalyze}
                disabled={!isFormValid || isAnalyzing}
                className={`w-full py-3 md:py-4 rounded-xl font-bold text-base md:text-lg flex items-center justify-center gap-2 transition-all ${
                  isFormValid && !isAnalyzing
                    ? 'bg-blue-600 text-white hover:bg-blue-700 shadow-lg shadow-blue-600/20 hover:shadow-blue-600/40' 
                    : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                }`}
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    MENGANALISIS...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5" />
                    ANALISIS POSITIONING
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Result Card (Moved below the button) */}
          <AnimatePresence>
            {analysisResult && (
              <motion.div 
                initial={{ opacity: 0, y: 20, height: 0 }}
                animate={{ opacity: 1, y: 0, height: 'auto' }}
                exit={{ opacity: 0, y: -20, height: 0 }}
                className="mt-8 bg-white rounded-3xl p-6 md:p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 overflow-hidden"
              >
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 pb-6 border-b border-slate-100">
                  <div className="flex items-center gap-3">
                    <BarChart2 className="w-6 h-6 text-blue-600" />
                    <h3 className="text-xl font-bold text-slate-800">Hasil Analisis AI</h3>
                  </div>
                  
                  <div className="flex items-center gap-4 self-start md:self-auto">
                    <div className="text-right">
                      <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">COMPETITION</div>
                      <div className={`text-sm font-bold ${
                        analysisResult.competitionLevel === 'High' ? 'text-rose-600' :
                        analysisResult.competitionLevel === 'Medium' ? 'text-amber-500' :
                        'text-emerald-500'
                      }`}>
                        {analysisResult.competitionLevel}
                      </div>
                    </div>
                    <div className="w-14 h-14 rounded-2xl border-2 border-blue-600 flex flex-col items-center justify-center bg-blue-50/50">
                      <span className="text-xl font-black text-blue-600 leading-none">{analysisResult.score}</span>
                      <span className="text-[8px] font-bold text-blue-600 uppercase tracking-wider mt-0.5">SCORE</span>
                    </div>
                  </div>
                </div>

                {/* Grid Content */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-10">
                  
                  {/* Positioning Alternatif */}
                  <div>
                    <div className="flex items-center gap-2 mb-4">
                      <Target className="w-4 h-4 text-blue-400" />
                      <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">POSITIONING ALTERNATIF</h4>
                    </div>
                    <div className="space-y-3">
                      {analysisResult.alternativePositionings?.map((item: string, i: number) => (
                        <div key={i} className="bg-slate-50/80 border border-slate-100 rounded-xl p-4 flex gap-3">
                          <span className="text-blue-600 font-bold text-sm shrink-0">0{i + 1}</span>
                          <p className="text-sm text-slate-600 leading-relaxed">{item}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Angle Konten Utama */}
                  <div>
                    <div className="flex items-center gap-2 mb-4">
                      <Lightbulb className="w-4 h-4 text-blue-400" />
                      <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">ANGLE KONTEN UTAMA</h4>
                    </div>
                    <div className="space-y-3">
                      {analysisResult.contentAngles?.map((item: string, i: number) => (
                        <div key={i} className="bg-slate-50/80 border border-slate-100 rounded-xl p-4 flex gap-3">
                          <span className="text-blue-600 font-bold text-sm shrink-0">0{i + 1}</span>
                          <p className="text-sm text-slate-600 leading-relaxed">{item}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Ide Monetisasi */}
                  <div>
                    <div className="flex items-center gap-2 mb-4">
                      <DollarSign className="w-4 h-4 text-blue-400" />
                      <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">IDE MONETISASI</h4>
                    </div>
                    <div className="space-y-3">
                      {analysisResult.monetizationIdeas?.map((item: string, i: number) => (
                        <div key={i} className="bg-slate-50/80 border border-slate-100 rounded-xl p-4 flex gap-3">
                          <span className="text-blue-600 font-bold text-sm shrink-0">0{i + 1}</span>
                          <p className="text-sm text-slate-600 leading-relaxed">{item}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Rekomendasi Diferensiasi */}
                  <div>
                    <div className="flex items-center gap-2 mb-4">
                      <Zap className="w-4 h-4 text-blue-400" />
                      <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">REKOMENDASI DIFERENSIASI</h4>
                    </div>
                    <div className="bg-blue-50/50 border-l-4 border-blue-500 rounded-r-xl p-5">
                      <p className="text-sm text-slate-600 leading-relaxed">
                        {analysisResult.differentiationRecommendation}
                      </p>
                    </div>
                  </div>

                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Right Column - Visualizer & Guide */}
        <div className="lg:col-span-5 space-y-6">
          {/* Visualizer Card */}
          <div className="bg-[#0f172a] rounded-3xl p-8 text-white shadow-xl relative overflow-hidden">
            <h4 className="text-xs font-bold text-blue-400 uppercase tracking-wider mb-8">Niche Funnel Visualizer</h4>
            
            <div className="relative flex flex-col items-center">
              {/* Connecting Line */}
              <div className="absolute top-0 bottom-0 w-px bg-slate-700 z-0"></div>

              {/* Level 1 */}
              <div className="relative z-10 bg-[#1e293b] border border-slate-700 rounded-xl p-5 mb-8 shadow-lg w-full">
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Level 1: Grand Niche</div>
                <div className="text-xl font-bold text-white">{grandNiche || 'Pilih Grand Niche'}</div>
              </div>

              {/* Level 2 */}
              <div className="relative z-10 bg-[#1e293b] border border-slate-700 rounded-xl p-5 mb-8 shadow-lg w-[90%]">
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Level 2: Sub Niche</div>
                <div className="text-lg font-bold text-white">{subNiche || 'Pilih Sub Niche'}</div>
              </div>

              {/* Level 3 */}
              <div className="relative z-10 bg-[#1e293b] border border-slate-700 rounded-xl p-5 shadow-lg w-[80%]">
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Level 3: Target Niche</div>
                <div className="text-base font-bold text-white">
                  {targetAudience || targetAction || targetResult ? 
                    `Membantu ${targetAudience || '...'} untuk ${targetAction || '...'} agar ${targetResult || '...'}` : 
                    'Lengkapi Target Statement'}
                </div>
              </div>
            </div>

            <p className="mt-8 text-sm text-slate-400 leading-relaxed text-center">
              Semakin spesifik target Anda (Level 3), semakin mudah bagi audiens untuk mengenali bahwa Anda adalah solusi bagi masalah mereka.
            </p>
          </div>

          {/* Guide Card (Always show guide on the right) */}
          <div className="bg-white rounded-3xl p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center">
                <svg className="w-4 h-4 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477-4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
              </div>
              <h3 className="text-lg font-bold text-slate-800">Panduan Penggunaan</h3>
            </div>

            <p className="text-sm text-slate-500 mb-6">Berikut adalah contoh cara mengisi setiap level untuk menemukan niche yang tajam:</p>

            <div className="space-y-4">
              <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
                <h4 className="text-sm font-bold text-slate-800 mb-1">Level 1: Grand Niche</h4>
                <p className="text-xs text-slate-500 mb-2">Pilih topik besar yang paling Anda kuasai atau minati.</p>
                <div className="text-xs font-semibold text-blue-600">Contoh: AI</div>
              </div>
              
              <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
                <h4 className="text-sm font-bold text-slate-800 mb-1">Level 2: Sub Niche</h4>
                <p className="text-xs text-slate-500 mb-2">Pilih fokus spesifik dari topik besar tersebut.</p>
                <div className="text-xs font-semibold text-blue-600">Contoh: Bikin konten pake AI</div>
              </div>

              <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
                <h4 className="text-sm font-bold text-slate-800 mb-1">Level 3: Target Niche</h4>
                <p className="text-xs text-slate-500 mb-2">Tentukan siapa target audiens Anda dan apa hasil akhirnya.</p>
                <div className="text-xs font-semibold text-blue-600 leading-relaxed">
                  Contoh: Saya membantu <span className="font-bold">UMKM dan affiliator</span> untuk <span className="font-bold">bikin konten pake AI</span> agar <span className="font-bold">jualan laris</span>.
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default function App() {
  const [activeView, setActiveView] = useState<'landing' | 'features' | 'create' | 'analyze' | 'viral' | 'roast' | 'username' | 'niche'>('landing');
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (message: string) => {
    setToast(message);
    setTimeout(() => setToast(null), 2000);
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    showToast('Berhasil disalin!');
  };

  const features = [
    { 
      id: 'niche', 
      title: 'Tentukan Niche', 
      description: 'Temukan niche yang tajam dengan format 3 level.', 
      icon: Target, 
      color: 'bg-cyan-500' 
    },
    { 
      id: 'create', 
      title: 'Buat Bio', 
      description: 'Gunakan AI untuk membuat bio media sosial yang menarik, jelas, dan kuat untuk personal branding.', 
      icon: Sparkles, 
      color: 'bg-blue-500' 
    },
    { 
      id: 'analyze', 
      title: 'Analisis Bio', 
      description: 'Upload screenshot bio dan dapatkan analisis AI.', 
      icon: Search, 
      color: 'bg-indigo-500' 
    },
    { 
      id: 'viral', 
      title: 'Ide Bio Viral', 
      description: 'Temukan inspirasi bio yang sedang tren.', 
      icon: TrendingUp, 
      color: 'bg-emerald-500' 
    },
    { 
      id: 'roast', 
      title: 'Roast Bio', 
      description: 'AI memberikan komentar lucu tentang bio kamu.', 
      icon: Flame, 
      color: 'bg-rose-500' 
    },
    { 
      id: 'username', 
      title: 'Generator Username', 
      description: 'Buat username unik untuk sosial media.', 
      icon: UserCircle, 
      color: 'bg-amber-500' 
    },
  ];

  const renderView = () => {
    switch (activeView) {
      case 'landing': return <LandingPage onStart={() => setActiveView('features')} />;
      case 'features': return <FeaturesPage features={features} onSelect={(id) => setActiveView(id as any)} />;
      case 'create': return <BioGeneratorView onCopy={handleCopy} />;
      case 'analyze': return <BioAnalyzerView onCopy={handleCopy} />;
      case 'viral': return <ViralIdeasView onCopy={handleCopy} />;
      case 'roast': return <BioAnalyzerView isRoast onCopy={handleCopy} />;
      case 'username': return <UsernameGeneratorView onCopy={handleCopy} />;
      case 'niche': return <NicheFinderView />;
      default: return <LandingPage onStart={() => setActiveView('features')} />;
    }
  };

  const getViewTitle = () => {
    switch (activeView) {
      case 'create': return 'Buat Bio';
      case 'analyze': return 'Analisis Bio';
      case 'viral': return 'Ide Bio Viral';
      case 'roast': return 'Roast Bio';
      case 'username': return 'Username Generator';
      case 'niche': return 'Tentukan Niche';
      default: return '';
    }
  };

  const getViewDesc = () => {
    switch (activeView) {
      case 'create': return 'Gunakan AI untuk membuat bio media sosial yang menarik, jelas, dan kuat untuk personal branding.';
      case 'analyze': return 'Tingkatkan kualitas profil kamu dengan analisis mendalam.';
      case 'viral': return 'Inspirasi bio yang sedang trending saat ini.';
      case 'roast': return 'Siapkan mental untuk komentar jujur dari AI.';
      case 'username': return 'Temukan identitas unik untuk profil kamu.';
      case 'niche': return 'Mulai dari broad → fokus → tajam biar konten kamu jelas & cepat berkembang.';
      default: return '';
    }
  };

  return (
    <div className={`min-h-screen bg-slate-50 ${activeView === 'landing' ? '' : 'pb-8'}`}>
      <Navbar 
        onHome={() => setActiveView('landing')} 
        onFeatures={() => setActiveView('features')} 
        activeView={activeView}
      />
      
      <main className={activeView === 'landing' ? '' : 'max-w-7xl mx-auto px-4 md:px-6'}>
        {activeView !== 'landing' && activeView !== 'features' && (
          <div className="pt-16 md:pt-24 text-center mb-4 md:mb-8 space-y-2 md:space-y-4">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeView}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-2"
              >
                <button 
                  onClick={() => setActiveView('features')}
                  className="inline-flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-primary transition-colors mb-2"
                >
                  <ChevronLeft className="w-4 h-4" /> Kembali ke Fitur
                </button>
                <div className="flex justify-center mb-2 md:mb-4">
                  <div className="inline-flex items-center gap-2 px-5 py-2.5 md:px-6 md:py-3 rounded-full bg-white shadow-sm border border-slate-100 w-fit">
                    <Sparkles className="w-5 h-5 md:w-5 md:h-5 text-[#2563eb]" />
                    <span className="text-xs md:text-sm font-black text-slate-700 tracking-[0.2em] uppercase">POWERED BY SCALEUPWITHAI</span>
                  </div>
                </div>
                <h1 className="text-3xl md:text-6xl font-black tracking-tight text-slate-900">
                  {getViewTitle()}
                </h1>
                <p className="text-sm md:text-lg text-slate-500 max-w-2xl mx-auto font-medium">
                  {getViewDesc()}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>
        )}

        <AnimatePresence mode="wait">
          <motion.div
            key={activeView}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
          >
            {renderView()}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Footer / Catatan Kaki */}
      <footer className="max-w-7xl mx-auto px-4 md:px-6 my-8">
        <div className="bg-slate-50/50 border border-slate-200 rounded-[20px] py-10 px-6 text-center">
          <div className="flex justify-center mb-4">
            <TriangleAlert className="w-6 h-6 text-slate-700" />
          </div>
          <p className="text-sm font-bold text-slate-700 tracking-wide mb-2">
            BIOLY ADALAH APLIKASI USER ONLY.
          </p>
          <p className="text-[13px] font-bold text-slate-600 tracking-wide mb-3 max-w-4xl mx-auto leading-relaxed">
            DILARANG MENGUBAH, MENGEDIT, MENYALIN, ATAU MENDUPLIKASI APLIKASI INI DALAM BENTUK APA PUN TANPA IZIN RESMI.
          </p>
          <p className="text-[13px] font-bold text-slate-600">
            &copy; TIM SCALE WITH AI
          </p>
        </div>
      </footer>

      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50 px-6 py-3 bg-slate-900 text-white rounded-full text-sm font-bold shadow-2xl flex items-center gap-2"
          >
            <Check className="w-4 h-4 text-emerald-400" />
            {toast}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Footer */}
      <footer className="mt-20 py-12 border-t border-slate-100 bg-white hidden md:block">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg gradient-bg flex items-center justify-center shadow-md">
              <Sparkles className="text-white w-4 h-4" />
            </div>
            <span className="text-xl font-extrabold tracking-tighter gradient-text">BIOLY</span>
          </div>
          <p className="text-slate-400 text-sm">© 2026 BIOLY AI. Dibuat dengan ❤️ untuk kreator.</p>
          <div className="flex gap-6">
            <Instagram className="w-5 h-5 text-slate-300 hover:text-primary cursor-pointer transition-colors" />
            <Twitter className="w-5 h-5 text-slate-300 hover:text-primary cursor-pointer transition-colors" />
            <MessageCircle className="w-5 h-5 text-slate-300 hover:text-primary cursor-pointer transition-colors" />
          </div>
        </div>
      </footer>
    </div>
  );
}
