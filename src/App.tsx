import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Music, VolumeX, Heart } from 'lucide-react';
import { Toaster } from 'sonner';

import { EnvelopeOpening } from './components/EnvelopeOpening';
import { Hero } from './components/Hero';
import { CoupleDetails } from './components/CoupleDetails';
import { CeremonyDetails } from './components/CeremonyDetails';
import { Location } from './components/Location';
import { Timeline } from './components/Timeline';
import { Countdown } from './components/Countdown';
import { RSVPForm } from './components/RSVPForm';
import { WishesSection } from './components/WishesSection';
import { WEDDING } from './config';

export default function App() {
  const [showInvitation, setShowInvitation] = useState(false);
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    audioRef.current = new Audio('/paulyudin-wedding-485932.mp3');
    audioRef.current.loop = true;
    audioRef.current.volume = 0.3;
    audioRef.current.preload = 'auto';

    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  const handleMusicStart = () => {
    setIsMusicPlaying(true);
    if (audioRef.current) {
      audioRef.current.play().catch(console.error);
    }
  };

  const toggleMusic = () => {
    if (audioRef.current) {
      if (isMusicPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play().catch(console.error);
      }
      setIsMusicPlaying(!isMusicPlaying);
    }
  };

  if (!showInvitation) {
    return (
      <EnvelopeOpening
        onComplete={() => setShowInvitation(true)}
        onMusicStart={handleMusicStart}
      />
    );
  }

  // Set the wedding date for the countdown
  const weddingDate = new Date(WEDDING.dateISO);

  return (
    <div className="font-sans text-stone-800 bg-brand-ivory overflow-hidden selection:bg-brand-beige-deep/20">
      <Toaster position="top-center" />
      
      {/* Premium Floating Music Toggle */}
      <motion.button
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 1, duration: 1 }}
        onClick={toggleMusic}
        className="fixed top-6 right-6 z-50 w-12 sm:w-14 h-12 sm:h-14 bg-white/70 backdrop-blur-md rounded-full shadow-[0_8px_30px_rgba(196,146,122,0.15)] flex items-center justify-center border border-brand-beige/50 text-brand-beige-deep hover:scale-105 transition-all duration-300"
      >
        {isMusicPlaying ? <Music className="w-5 h-5 sm:w-6 sm:h-6" /> : <VolumeX className="w-5 h-5 sm:w-6 sm:h-6" />}
      </motion.button>

      <Hero />
      
      
      <div className="pastel-ribbon" />
      <div className="py-24 sm:py-32 bg-gradient-to-b from-pastel-rose via-white to-pastel-peach relative">
        <CoupleDetails />
      </div>

      <div className="py-24 sm:py-32 bg-gradient-to-b from-pastel-peach via-pastel-butter/60 to-white relative">
        <CeremonyDetails />
      </div>

      <div className="py-24 sm:py-32 bg-gradient-to-b from-white via-pastel-mint/70 to-pastel-sky relative">
        <Location />
      </div>

      <div className="py-24 sm:py-32 bg-gradient-to-b from-pastel-sky via-pastel-lavender to-pastel-lavender relative">
        <Timeline />
      </div>

      <div className="py-24 sm:py-32 bg-gradient-to-b from-pastel-lavender via-pastel-rose to-pastel-peach relative">
          <div className="max-w-6xl mx-auto px-6 mb-16 text-center">
            <span className="text-brand-beige-deep uppercase tracking-[0.4em] text-[10px] sm:text-[11px] font-bold drop-shadow-sm">
              The Wait Is Almost Over
            </span>
          </div>
          <Countdown targetDate={weddingDate} />
      </div>

      <div className="py-24 sm:py-32 bg-gradient-to-br from-pastel-peach via-pastel-butter to-pastel-mint relative">
        <RSVPForm />
      </div>

      <div className="py-24 sm:py-32 bg-gradient-to-b from-pastel-mint via-pastel-sky to-pastel-lavender relative">
        <WishesSection />
      </div>

      {/* Elegant Footer Signature */}
      <div className="pastel-ribbon" />
      <footer className="py-12 bg-gradient-to-r from-pastel-rose via-pastel-lavender to-pastel-sky text-center relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-brand-beige/10 blur-[80px] rounded-full pointer-events-none" />
        <Heart className="w-6 h-6 mx-auto mb-6 text-brand-beige-deep fill-brand-beige/20" />
        <p className="font-display text-4xl sm:text-5xl text-stone-800 mb-2">{WEDDING.bride.name} &&nbsp;{WEDDING.groom.name}</p>
        <span className="text-[10px] sm:text-[11px] uppercase tracking-[0.4em] font-sans text-stone-400 font-semibold block mb-8">
          {WEDDING.dateLong}
        </span>

      </footer>
    </div>
  );
}