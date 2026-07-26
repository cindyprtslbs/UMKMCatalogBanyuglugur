'use client';

import { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';

export default function ScrollToTopButton() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    function handleScroll() {
      setVisible(window.scrollY > 480);
    }
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  if (!visible) return null;

  return (
    <button
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      className="fixed bottom-5 right-5 z-40 bg-primary text-primary-foreground w-11 h-11 rounded-full shadow-modal flex items-center justify-center hover:bg-primary/90 transition-all active:scale-95"
      aria-label="Kembali ke atas"
    >
      <ArrowUp size={19} />
    </button>
  );
}
