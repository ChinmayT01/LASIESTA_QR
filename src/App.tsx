import { useEffect, useState } from 'react';

const BG_IMAGE = '/assets/aistudio/d767ad979117e2548900ccdab40ce3ac_b5cb2567.jpg';
const LOGO_IMAGE = '/assets/aistudio/53_0b0cc8be.png';

const MENU = [
  { name: 'Heirloom Pan con Tomate', category: 'Morning Table', price: '$11' },
  { name: 'Saffron & Orange Blossom Toast', category: 'Morning Table', price: '$15' },
  { name: 'Warm Olive Oil & Fig Cake', category: 'Morning Table', price: '$13' },
  { name: 'Wood-Fired Sea Bass & Fennel', category: 'Wood-Fired Plates', price: '$32' },
  { name: 'Slow-Braised Lamb Shoulder', category: 'Wood-Fired Plates', price: '$34' },
  { name: 'Smoked Aubergine Flatbread', category: 'Wood-Fired Plates', price: '$19' },
  { name: 'Cortado de la Casa', category: 'Cellar & Press', price: '$6' },
  { name: 'Sicilian Blood Orange Agua Fresca', category: 'Cellar & Press', price: '$8' },
];

// Converts white logo background to transparent warm ivory so it blends cleanly everywhere
function useTransparentLogo(src: string) {
  const [logoUrl, setLogoUrl] = useState<string>('');

  useEffect(() => {
    const img = new Image();
    img.src = src;
    img.onload = () => {
      const w = img.naturalWidth;
      const h = img.naturalHeight;
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.drawImage(img, 0, 0);
      const frame = ctx.getImageData(0, 0, w, h);
      const px = frame.data;
      let minX = w, minY = h, maxX = 0, maxY = 0;

      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const i = (y * w + x) * 4;
          const lum = 0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2];
          const alpha = Math.max(0, Math.min(1, (245 - lum) / 108));
          if (alpha > 0.06) {
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
          }
          px[i] = 250;
          px[i + 1] = 244;
          px[i + 2] = 234;
          px[i + 3] = Math.round(alpha * 255);
        }
      }
      ctx.putImageData(frame, 0, 0);

      const pad = 10;
      const cx = Math.max(0, minX - pad);
      const cy = Math.max(0, minY - pad);
      const cw = Math.min(w - cx, maxX - minX + 1 + pad * 2);
      const ch = Math.min(h - cy, maxY - minY + 1 + pad * 2);

      const out = document.createElement('canvas');
      out.width = cw;
      out.height = ch;
      out.getContext('2d')?.drawImage(canvas, cx, cy, cw, ch, 0, 0, cw, ch);
      setLogoUrl(out.toDataURL('image/png'));
    };
  }, [src]);

  return logoUrl;
}

export default function App() {
  const [settled, setSettled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [runCount, setRunCount] = useState(0);
  const [centerY, setCenterY] = useState(320);
  const [isMobile, setIsMobile] = useState(false);

  const logoUrl = useTransparentLogo(LOGO_IMAGE);

  useEffect(() => {
    const updateSize = () => {
      setCenterY(Math.round(window.innerHeight / 2 - 42));
      setIsMobile(window.innerWidth < 640);
    };
    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  useEffect(() => {
    setSettled(false);
    const timer = window.setTimeout(() => setSettled(true), 1450);
    return () => window.clearTimeout(timer);
  }, [runCount]);

  const zoomScale = isMobile ? 2.3 : 2.75;

  return (
    <div className="relative h-screen w-full overflow-hidden bg-[#1e120a] text-[#faf6ef]">
      {/* Background Image */}
      <img
        src={BG_IMAGE}
        alt="La Siesta background"
        className={`absolute inset-0 h-full w-full object-cover transition-transform duration-[2200ms] ease-out ${
          settled ? 'scale-100' : 'scale-105'
        }`}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#160c06]/60 via-[#160c06]/35 to-[#160c06]/70" />

      {/* Top Navigation Bar */}
      <header className="fixed top-0 inset-x-0 z-30 h-20 px-4 sm:px-8 grid grid-cols-[1fr_auto_1fr] items-center">
        <div />

        {/* Logo: Zoomed Center -> Glides to Top Middle */}
        <div
          className="justify-self-center transition-all duration-[950ms] ease-[cubic-bezier(0.16,1,0.3,1)]"
          style={{
            transform: settled
              ? 'translateY(0px) scale(1)'
              : `translateY(${centerY}px) scale(${zoomScale})`,
          }}
        >
          {logoUrl && (
            <img
              src={logoUrl}
              alt="La Siesta"
              className="h-12 sm:h-14 w-auto object-contain drop-shadow-[0_2px_10px_rgba(18,10,5,0.35)]"
            />
          )}
        </div>

        {/* Top-Right Glass View Menu Button */}
        <div
          className={`justify-self-end transition-all duration-500 delay-300 ${
            settled ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-2 pointer-events-none'
          }`}
        >
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            className="px-4 sm:px-5 py-2 text-xs sm:text-sm font-medium bg-[#faf6ef]/12 hover:bg-[#faf6ef]/22 text-[#faf6ef] border border-[#faf6ef]/35 backdrop-blur-md rounded-md transition-colors whitespace-nowrap"
          >
            View Menu →
          </button>
        </div>
      </header>

      {/* Welcome Overlay Text (Centered during loading animation) */}
      <div
        className={`fixed inset-0 z-20 pointer-events-none flex flex-col items-center justify-center transition-all duration-500 ${
          settled ? 'opacity-0 -translate-y-4' : 'opacity-100 translate-y-0'
        }`}
      >
        <p className="-translate-y-24 sm:-translate-y-32 font-serif italic text-2xl sm:text-3xl tracking-wider text-[#faf6ef]">
          Welcome to
        </p>
        <p className="translate-y-22 sm:translate-y-28 text-xs sm:text-sm font-medium tracking-[0.22em] text-[#efe2cf]">
          Pause • Relax • Indulge
        </p>
      </div>

      {/* Main Hero Content */}
      <main
        className={`relative z-10 h-full flex flex-col items-center justify-center text-center px-6 transition-all duration-700 delay-300 ${
          settled ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6 pointer-events-none'
        }`}
      >
        <p className="text-xs sm:text-sm font-medium tracking-[0.24em] text-[#efe2cf] mb-5">
          Pause • Relax • Indulge
        </p>

        <h1
          className="font-serif font-medium text-[#faf6ef] leading-[1.12] tracking-tight drop-shadow-[0_2px_18px_rgba(18,10,5,0.4)] mb-10"
          style={{ fontSize: 'clamp(2.15rem, 4.4vw, 4.1rem)' }}
        >
          <span className="block">Comfort is always waiting—</span>
          <span className="block italic font-normal text-[#f3dfc1] mt-1">
            what can we get you?
          </span>
        </h1>

        {/* Center Glass View Menu Button */}
        <button
          type="button"
          onClick={() => setMenuOpen(true)}
          className="px-8 py-4 text-sm sm:text-base font-medium text-[#faf6ef] bg-[#faf6ef]/12 hover:bg-[#faf6ef]/22 border border-[#faf6ef]/35 hover:border-[#faf6ef]/60 backdrop-blur-md rounded-md shadow-[0_8px_32px_rgba(18,10,5,0.28)] transition-all whitespace-nowrap"
        >
          View Menu →
        </button>

        {/* Replay Welcome Animation */}
        <button
          type="button"
          onClick={() => setRunCount((n) => n + 1)}
          className="absolute bottom-6 text-xs font-medium text-[#efe2cf]/75 hover:text-[#faf6ef] py-1.5 px-3 rounded-md hover:bg-[#faf6ef]/10 transition-colors"
        >
          ↺ Replay Welcome
        </button>
      </main>

      {/* Menu Modal (Opens when either View Menu button is clicked) */}
      {menuOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#120a05]/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setMenuOpen(false)}
        >
          <div
            className="w-full max-w-lg bg-[#faf6ef] text-[#1e120a] rounded-xl p-6 sm:p-8 shadow-2xl max-h-[85vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#1e120a]/12 pb-4 mb-4">
              <div>
                <h2 className="font-serif text-3xl font-medium">La Siesta Menu</h2>
                <p className="text-xs text-[#8c471c] mt-0.5">Pause • Relax • Indulge</p>
              </div>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="Close menu"
                className="w-9 h-9 rounded-full flex items-center justify-center text-lg hover:bg-[#1e120a]/10"
              >
                ✕
              </button>
            </div>

            <div className="divide-y divide-[#1e120a]/10">
              {MENU.map((item) => (
                <div key={item.name} className="py-3.5 flex items-baseline justify-between gap-4">
                  <div>
                    <p className="font-serif text-lg font-medium">{item.name}</p>
                    <p className="text-xs text-[#6b5748]">{item.category}</p>
                  </div>
                  <span className="text-sm font-medium tabular-nums shrink-0">{item.price}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
