/* BadgePill — Color-coded venue attribute badge
   Design: Small pill with VT323 font, color-coded by type */

interface BadgePillProps {
  type: '21+' | 'all-ages' | 'mixed' | 'pinball' | 'free-play' | 'food' | 'featured' | 'tournament' | 'barcade' | 'museum';
  label?: string;
}

const badgeConfig: Record<string, { bg: string; text: string; label: string }> = {
  '21+':       { bg: 'bg-[#CC2200]', text: 'text-white', label: '21+' },
  'all-ages':  { bg: 'bg-[#44AA44]', text: 'text-white', label: 'ALL AGES' },
  'mixed':     { bg: 'bg-[#C84B11]', text: 'text-white', label: 'MIXED AGES' },
  'pinball':   { bg: 'bg-[#C84B11]', text: 'text-[#F5DEB3]', label: '🎯 PINBALL' },
  'free-play': { bg: 'bg-[#FF6600]', text: 'text-[#2A1A0E]', label: '🎮 FREE PLAY' },
  'food':      { bg: 'bg-[#5C3D1E]', text: 'text-[#F5DEB3]', label: '🍔 FOOD' },
  'featured':  { bg: 'bg-[#FFD700]', text: 'text-[#2A1A0E]', label: '★ FEATURED' },
  'tournament':{ bg: 'bg-[#FF6600]', text: 'text-[#2A1A0E]', label: '🏆 TOURNAMENT' },
  'barcade':   { bg: 'bg-[#C84B11]', text: 'text-white', label: '🍺 BARCADE' },
  'museum':    { bg: 'bg-[#FFD700]', text: 'text-[#2A1A0E]', label: '🏛 MUSEUM' },
};

export default function BadgePill({ type, label }: BadgePillProps) {
  const config = badgeConfig[type] || badgeConfig['all-ages'];

  return (
    <span className={`inline-block font-terminal text-sm px-2 py-0.5 ${config.bg} ${config.text}`}>
      {label || config.label}
    </span>
  );
}
