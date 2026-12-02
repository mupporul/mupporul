import React, { useState } from 'react';
import {
  CheckCircle2,
  Droplets,
  Flame,
  Lock,
  RotateCcw,
  Scissors,
  Sparkles,
  Trophy,
  XCircle,
} from 'lucide-react';
import { InteractiveWidgetId } from './types';

interface RasiCell {
  id: string;
  nameTa: string;
  lordId: 'mars' | 'venus' | 'mercury' | 'moon' | 'sun' | 'jupiter' | 'saturn';
  lordTa: string;
  gridArea: string;
}

const SOUTH_INDIAN_RASI: RasiCell[] = [
  { id: 'meenam', nameTa: 'மீனம்', lordId: 'jupiter', lordTa: 'குரு', gridArea: '1 / 1' },
  { id: 'mesham', nameTa: 'மேஷம்', lordId: 'mars', lordTa: 'செவ்வாய்', gridArea: '1 / 2' },
  { id: 'rishabam', nameTa: 'ரிஷபம்', lordId: 'venus', lordTa: 'சுக்கிரன்', gridArea: '1 / 3' },
  { id: 'mithunam', nameTa: 'மிதுனம்', lordId: 'mercury', lordTa: 'புதன்', gridArea: '1 / 4' },
  { id: 'kumbam', nameTa: 'கும்பம்', lordId: 'saturn', lordTa: 'சனி', gridArea: '2 / 1' },
  { id: 'kadagam', nameTa: 'கடகம்', lordId: 'moon', lordTa: 'சந்திரன்', gridArea: '2 / 4' },
  { id: 'makaram', nameTa: 'மகரம்', lordId: 'saturn', lordTa: 'சனி', gridArea: '3 / 1' },
  { id: 'simmam', nameTa: 'சிம்மம்', lordId: 'sun', lordTa: 'சூரியன்', gridArea: '3 / 4' },
  { id: 'dhanusu', nameTa: 'தனுசு', lordId: 'jupiter', lordTa: 'குரு', gridArea: '4 / 1' },
  { id: 'viruchigam', nameTa: 'விருச்சிகம்', lordId: 'mars', lordTa: 'செவ்வாய்', gridArea: '4 / 2' },
  { id: 'thulam', nameTa: 'துலாம்', lordId: 'venus', lordTa: 'சுக்கிரன்', gridArea: '4 / 3' },
  { id: 'kanni', nameTa: 'கன்னி', lordId: 'mercury', lordTa: 'புதன்', gridArea: '4 / 4' },
];

const RASI_CLOCKWISE_IDS = [
  'mesham',
  'rishabam',
  'mithunam',
  'kadagam',
  'simmam',
  'kanni',
  'thulam',
  'viruchigam',
  'dhanusu',
  'makaram',
  'kumbam',
  'meenam',
] as const;

const getBhavaNumFromLagna = (rasiId: string, lagnaId: string): number => {
  const rIdx = RASI_CLOCKWISE_IDS.indexOf(rasiId as (typeof RASI_CLOCKWISE_IDS)[number]);
  const lIdx = RASI_CLOCKWISE_IDS.indexOf(lagnaId as (typeof RASI_CLOCKWISE_IDS)[number]);
  if (rIdx === -1 || lIdx === -1) return 1;
  return ((rIdx - lIdx + 12) % 12) + 1;
};

const RasiOwnershipWidget: React.FC = () => {
  const [selectedLord, setSelectedLord] = useState<RasiCell['lordId']>('mars');

  const matchingHouses = SOUTH_INDIAN_RASI.filter((r) => r.lordId === selectedLord);
  const lordName = matchingHouses[0]?.lordTa ?? 'செவ்வாய்';

  return (
    <div className="rounded-2xl border border-[#DFC99E] bg-[#FBF4E4] p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-semibold text-[#6F4E28]">
          ஏதேனும் ஒரு கட்டத்தைத் தொட்டு அதன் &ldquo;வீட்டு ஓனரை&rdquo; பாருங்கள்:
        </p>
        <span className="text-xs font-semibold text-[#9A3412]">
          உரிமையாளர்: {lordName} ({matchingHouses.map((h) => h.nameTa).join(' & ')})
        </span>
      </div>

      <div className="grid grid-cols-4 grid-rows-4 gap-1.5 max-w-sm mx-auto aspect-square bg-[#E8D8B8] p-1.5 rounded-xl border border-[#CBB182]">
        {SOUTH_INDIAN_RASI.map((cell) => {
          const isMatch = cell.lordId === selectedLord;
          return (
            <button
              key={cell.id}
              type="button"
              onClick={() => setSelectedLord(cell.lordId)}
              style={{ gridArea: cell.gridArea }}
              className={`rounded-lg p-1.5 flex flex-col items-center justify-center text-center transition-all cursor-pointer border ${
                isMatch
                  ? 'bg-[#B45309] text-white border-[#78350F] shadow-sm scale-[1.03]'
                  : 'bg-[#FFFBF2] text-[#3F2E1E] border-[#DFC99E] hover:bg-[#FEF3C7]'
              }`}
            >
              <span className="text-[11px] font-bold leading-tight">{cell.nameTa}</span>
              <span className={`text-[10px] mt-0.5 ${isMatch ? 'text-amber-100' : 'text-[#8C6D46]'}`}>
                {cell.lordTa}
              </span>
            </button>
          );
        })}

        <div
          style={{ gridArea: '2 / 2 / 4 / 4' }}
          className="rounded-lg bg-[#FFF8EB] border border-dashed border-[#D6BA89] p-2.5 flex flex-col items-center justify-center text-center"
        >
          <p className="text-[11px] font-bold text-[#7C2D12]">{lordName} வீடுகள்</p>
          <p className="text-[10px] text-[#5C4530] mt-1 leading-snug">
            {matchingHouses.length === 2
              ? `${matchingHouses[0].nameTa} & ${matchingHouses[1].nameTa} இரண்டிற்கும் ஒரே ஓனர்! இங்குள்ள கிரகங்கள் இணைந்ததற்குச் சமம்.`
              : `${matchingHouses[0].nameTa} — தனி வீடு! கடகம் (சந்திரன்) & சிம்மம் (சூரியன்) இரட்டை வீட்டுக்குள் வராது.`}
          </p>
        </div>
      </div>
    </div>
  );
};

const SaturnTransitWidget: React.FC = () => {
  const [saturnPos, setSaturnPos] = useState<'makaram' | 'kumbam'>('makaram');
  const [showNarrowLane, setShowNarrowLane] = useState(true);

  const narrowLaneIds = ['viruchigam', 'dhanusu', 'makaram'];

  return (
    <div className="rounded-2xl border border-[#DFC99E] bg-[#FBF4E4] p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1 p-1 bg-[#EFE4CC] rounded-lg">
          <button
            type="button"
            onClick={() => setSaturnPos('makaram')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
              saturnPos === 'makaram' ? 'bg-[#1E3A8A] text-white' : 'text-[#4B3826] hover:text-[#1E3A8A]'
            }`}
          >
            சனி மகரத்தில்
          </button>
          <button
            type="button"
            onClick={() => setSaturnPos('kumbam')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
              saturnPos === 'kumbam' ? 'bg-[#1E3A8A] text-white' : 'text-[#4B3826] hover:text-[#1E3A8A]'
            }`}
          >
            சனி கும்பத்தில்
          </button>
        </div>

        <button
          type="button"
          onClick={() => setShowNarrowLane((prev) => !prev)}
          className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
            showNarrowLane
              ? 'bg-[#C2410C] text-white border-[#9A3412]'
              : 'bg-white text-[#6B4E31] border-[#D7C098]'
          }`}
        >
          குறுகிய வீதி {showNarrowLane ? 'காட்டுகிறது' : 'காட்டு'}
        </button>
      </div>

      <div className="grid grid-cols-4 grid-rows-4 gap-1.5 max-w-sm mx-auto aspect-square bg-[#E8D8B8] p-1.5 rounded-xl border border-[#CBB182]">
        {SOUTH_INDIAN_RASI.map((cell) => {
          const isSaturnHere = cell.id === saturnPos;
          const is100 =
            (saturnPos === 'makaram' && cell.id === 'kadagam') ||
            (saturnPos === 'kumbam' && cell.id === 'simmam');
          const is50 =
            (saturnPos === 'makaram' && cell.id === 'simmam') ||
            (saturnPos === 'kumbam' && cell.id === 'kadagam');
          const isNarrow = showNarrowLane && narrowLaneIds.includes(cell.id);

          let cellStyle = 'bg-[#FFFBF2] text-[#3F2E1E] border-[#DFC99E]';
          let badgeText = '';

          if (isSaturnHere) {
            cellStyle = 'bg-[#1E3A8A] text-white border-[#172554]';
            badgeText = 'சனி (கோச்சாரம்)';
          } else if (is100) {
            cellStyle = 'bg-[#047857] text-white border-[#065F46]';
            badgeText = '100% பார்வை';
          } else if (is50) {
            cellStyle = 'bg-[#D97706] text-white border-[#92400E]';
            badgeText = '50% தாக்கம்';
          } else if (isNarrow) {
            cellStyle = 'bg-[#FFEDD5] text-[#9A3412] border-[#FDBA74]';
            badgeText = 'குறுகிய வீதி';
          }

          return (
            <div
              key={cell.id}
              style={{ gridArea: cell.gridArea }}
              className={`rounded-lg p-1 flex flex-col items-center justify-center text-center border ${cellStyle}`}
            >
              <span className="text-[11px] font-bold leading-tight">{cell.nameTa}</span>
              {badgeText && <span className="text-[9px] font-semibold mt-0.5 leading-tight">{badgeText}</span>}
            </div>
          );
        })}

        <div
          style={{ gridArea: '2 / 2 / 4 / 4' }}
          className="rounded-lg bg-[#FFF8EB] border border-dashed border-[#D6BA89] p-2.5 flex flex-col items-center justify-center text-center"
        >
          <p className="text-[11px] font-bold text-[#1E3A8A]">
            {saturnPos === 'makaram' ? 'மகரம் → கடகம் 100% · சிம்மம் 50%' : 'கும்பம் → சிம்மம் 100% · கடகம் 50%'}
          </p>
          <p className="text-[10px] text-[#5C4530] mt-1 leading-snug">
            சனியின் இரண்டு பிளாட்டுகளும் ஒன்றாகவே கணக்கில் வரும்! ஆரஞ்சு நிறம்: விருச்சிகம் · தனுசு · மகரம் = குறுகிய வீதி.
          </p>
        </div>
      </div>
    </div>
  );
};

interface BottleData {
  id: string;
  shortTa: string;
  planetTa: string;
  metaphorTa: string;
  detailTa: string;
  colorClass: string;
}

const PLANET_BOTTLES: BottleData[] = [
  {
    id: 'sun',
    shortTa: 'சூரியன்',
    planetTa: 'சூரியன் (சுடுதண்ணீர்)',
    metaphorTa: 'தெளிவான வெப்பமும் மாறாத ஒளியும்!',
    detailTa:
      'பாட்டிலில் வெதுவெதுப்பான சுடுதண்ணீர் போல! ஆளுமை, ஒளி, கௌரவம் மற்றும் தெளிவான ஆற்றல் கொண்டது.',
    colorClass: 'bg-orange-100 border-orange-400 text-orange-950',
  },
  {
    id: 'moon',
    shortTa: 'சந்திரன்',
    planetTa: 'சந்திரன் (தூய குடிநீர்)',
    metaphorTa: 'சுத்தமான நீரும் தாயின் அன்பும்!',
    detailTa:
      'திடப்பொருள் எதுவும் கலக்காத தூய நீர்! மாதம் ஒருமுறை எல்லா கிரகங்களையும் தொட்டு நலம் விசாரிக்கும் தாய் மனம்.',
    colorClass: 'bg-sky-100 border-sky-400 text-sky-950',
  },
  {
    id: 'mars',
    shortTa: 'செவ்வாய்',
    planetTa: 'செவ்வாய் (கொதிக்கும் நீர்)',
    metaphorTa: 'உஷ்ணமும் கூர்மையான வேகமும்!',
    detailTa:
      'சுடச்சுடக் கொதிக்கும் நீர் போல! சக்தி, வீரம், தைரியம் மற்றும் எதையும் உடனே செயலாற்றும் வேகம் கொண்டது.',
    colorClass: 'bg-rose-100 border-rose-400 text-rose-950',
  },
  {
    id: 'mercury',
    shortTa: 'புதன்',
    planetTa: 'புதன் (பாதரசம் / பாயசம் / கூழ்)',
    metaphorTa: 'திடமும் அல்ல, நீரும் அல்ல!',
    detailTa:
      'பாட்டிலில் உள்ள நீர் பாதரசம் போலவோ பாயசம்/கூழ் போலவோ கெட்டியும் இல்லாமல் தண்ணீரும் இல்லாமல் அரை-திட நிலையில் இருக்கும்!',
    colorClass: 'bg-emerald-100 border-emerald-400 text-emerald-950',
  },
  {
    id: 'guru',
    shortTa: 'குரு',
    planetTa: 'குரு (பலூன் / ஹீலியம்)',
    metaphorTa: 'பாட்டிலில் நீர் வளர்ந்துகொண்டே போகும்!',
    detailTa:
      'தனஸ்தானத்தைப் பார்த்தால் பணம் பெருகும்; ஆனால் 6-ம் வீட்டையோ வியாதியையோ பார்த்தால் வியாதியும் பெருகும்! எதையும் விசாலப்படுத்துவார்.',
    colorClass: 'bg-amber-100 border-amber-400 text-amber-950',
  },
  {
    id: 'venus',
    shortTa: 'சுக்கிரன்',
    planetTa: 'சுக்கிரன் (இனிப்பு–புளிப்பு பானகம்)',
    metaphorTa: 'ருசியான சுவையும் இன்பமும்!',
    detailTa:
      'வெறும் தண்ணீர் அல்ல — இனிப்பும் புளிப்பும் கலந்த சுவையான பானகம்! பால், அழகு, ஆடம்பரம் மற்றும் சுவையைத் தருவார்.',
    colorClass: 'bg-pink-100 border-pink-400 text-pink-950',
  },
  {
    id: 'saturn',
    shortTa: 'சனி',
    planetTa: 'சனி (மூடி சீல் / இரும்புப் பூட்டு)',
    metaphorTa: 'கையைக் கட்டி Zero Energy ஆக்குவார்!',
    detailTa:
      'பாட்டிலுக்கு மூடி போட்டு சீல் வைத்து குடிக்க விடாமல் தடுப்பார். ஆனால் தீமை செய்யும் கிரகத்தைப் பார்த்தால் அந்தத் தீமையைத் தடுத்து நன்மையாக மாற்றிவிடுவார்!',
    colorClass: 'bg-slate-200 border-slate-400 text-slate-900',
  },
  {
    id: 'rahu',
    shortTa: 'ராகு',
    planetTa: 'ராகு (அளவைக் குறுக்கும்)',
    metaphorTa: 'பாட்டிலில் உள்ள நீரைக் குறைத்துக் காட்டுவார்!',
    detailTa:
      '18 மாதங்கள் ஒரு ராசியில் நகரும் வெட்டுப்புள்ளி; பாட்டிலில் உள்ள நீரின் அளவைச் சிறிது சிறிதாகக் குறுக்கிக்கொண்டே போவார்.',
    colorClass: 'bg-indigo-100 border-indigo-400 text-indigo-950',
  },
  {
    id: 'ketu',
    shortTa: 'கேது',
    planetTa: 'கேது (தெளித்து 200 பிளாட்டாக்குதல்)',
    metaphorTa: 'ஒன்றைப் பல துகள்களாக Split செய்வார்!',
    detailTa:
      'நீரைத் துளிகளாக ஊற்றித் தெளிப்பது போலவும், 5 ஏக்கர் பெரிய நிலத்தை 200 சிறு பிளாட்டுகளாகப் பிரிப்பது போலவும் உதிரி உதிரியாகச் சிதறடிப்பார்.',
    colorClass: 'bg-amber-50 border-amber-500 text-amber-950',
  },
];

const PlanetaryBottlesWidget: React.FC = () => {
  const [activeId, setActiveId] = useState<string>('guru');
  const active = PLANET_BOTTLES.find((b) => b.id === activeId) ?? PLANET_BOTTLES[4];

  return (
    <div className="rounded-2xl border border-[#DFC99E] bg-[#FBF4E4] p-4 space-y-3">
      <p className="text-xs font-semibold text-[#6F4E28]">
        9 நவகிரகங்களையும் தொட்டு &ldquo;பாதி நீர் பாட்டில்&rdquo; எப்படி மாறுகிறது எனப் பாருங்கள்:
      </p>
      <div className="grid grid-cols-3 gap-1.5">
        {PLANET_BOTTLES.map((item) => {
          const isSelected = item.id === activeId;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveId(item.id)}
              className={`px-2 py-1.5 rounded-lg text-xs font-bold border text-center transition-all cursor-pointer ${
                isSelected
                  ? 'bg-[#7C2D12] text-white border-[#5C1E0B] shadow-xs'
                  : 'bg-white text-[#4E3A27] border-[#DFC99E] hover:bg-amber-50'
              }`}
            >
              {item.shortTa}
            </button>
          );
        })}
      </div>

      <div className={`rounded-xl border p-3.5 transition-colors ${active.colorClass}`}>
        <div className="flex items-center gap-2 font-bold text-sm">
          {active.id === 'saturn' ? (
            <Lock className="w-4 h-4 shrink-0" />
          ) : active.id === 'ketu' ? (
            <Scissors className="w-4 h-4 shrink-0" />
          ) : active.id === 'sun' || active.id === 'mars' ? (
            <Flame className="w-4 h-4 shrink-0" />
          ) : active.id === 'moon' ? (
            <Droplets className="w-4 h-4 shrink-0" />
          ) : (
            <Sparkles className="w-4 h-4 shrink-0" />
          )}
          <span>
            {active.planetTa} — {active.metaphorTa}
          </span>
        </div>
        <p className="text-xs mt-1.5 leading-relaxed opacity-90">{active.detailTa}</p>
      </div>
    </div>
  );
};

const RahuKetuAxisWidget: React.FC = () => {
  const [mode, setMode] = useState<'rules' | 'solo' | 'family'>('rules');

  const getAxisCellMeta = (cellId: string) => {
    if (mode === 'rules') {
      if (cellId === 'rishabam') return { style: 'bg-[#1E3A8A] text-white border-[#172554]', badge: 'ராகு (அச்சு)' };
      if (cellId === 'viruchigam') return { style: 'bg-[#1E3A8A] text-white border-[#172554]', badge: 'கேது (அச்சு)' };
      if (cellId === 'mesham') return { style: 'bg-[#047857] text-white border-[#065F46]', badge: 'ஆட்சி செவ்வாய்!' };
      if (['mithunam', 'kadagam', 'simmam'].includes(cellId))
        return { style: 'bg-[#FEF3C7] text-[#78350F] border-[#D97706]', badge: 'வலது பக்கம் (3)' };
      if (['dhanusu', 'makaram', 'kumbam'].includes(cellId))
        return { style: 'bg-[#FFEDD5] text-[#9A3412] border-[#FDBA74]', badge: 'இடது பக்கம் (3)' };
    } else if (mode === 'solo') {
      if (cellId === 'rishabam') return { style: 'bg-[#1E3A8A] text-white border-[#172554]', badge: 'ராகு (அச்சு)' };
      if (cellId === 'viruchigam') return { style: 'bg-[#1E3A8A] text-white border-[#172554]', badge: 'கேது (அச்சு)' };
      if (['mithunam', 'kadagam', 'simmam', 'kanni', 'thulam'].includes(cellId))
        return { style: 'bg-[#FFEDD5] text-[#9A3412] border-[#FDBA74]', badge: 'கூட்ட நெரிசல்' };
      if (cellId === 'dhanusu')
        return { style: 'bg-[#047857] text-white border-[#065F46] shadow-sm scale-[1.03]', badge: 'தனி · 100%!' };
    } else {
      if (cellId === 'rishabam') return { style: 'bg-[#1E3A8A] text-white border-[#172554]', badge: 'ராகு' };
      if (cellId === 'viruchigam') return { style: 'bg-[#1E3A8A] text-white border-[#172554]', badge: 'கேது' };
      if (cellId === 'dhanusu' || cellId === 'makaram')
        return { style: 'bg-[#FEF3C7] text-[#78350F] border-[#D97706]', badge: 'தந்தை/சகோதரர்' };
      if (cellId === 'kumbam') return { style: 'bg-[#B45309] text-white border-[#78350F]', badge: 'குரு+சந்திரன்' };
      if (cellId === 'simmam') return { style: 'bg-[#FFEDD5] text-[#9A3412] border-[#FDBA74]', badge: 'தாய்/சகோதரி' };
      if (cellId === 'thulam')
        return { style: 'bg-[#047857] text-white border-[#065F46]', badge: '7-ம் வீடு (மனைவி)' };
    }
    return { style: 'bg-[#FFFBF2] text-[#3F2E1E] border-[#DFC99E]', badge: '' };
  };

  return (
    <div className="rounded-2xl border border-[#DFC99E] bg-[#FBF4E4] p-4 space-y-3">
      <div className="flex flex-wrap items-center gap-1 p-1 bg-[#EFE4CC] rounded-lg w-fit">
        <button
          type="button"
          onClick={() => setMode('rules')}
          className={`px-2.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
            mode === 'rules' ? 'bg-[#7C2D12] text-white' : 'text-[#5A422B]'
          }`}
        >
          5 பெயர் விதிகள் &amp; சமப் புதிர்
        </button>
        <button
          type="button"
          onClick={() => setMode('solo')}
          className={`px-2.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
            mode === 'solo' ? 'bg-[#7C2D12] text-white' : 'text-[#5A422B]'
          }`}
        >
          கூட்டம் vs தனிமை
        </button>
        <button
          type="button"
          onClick={() => setMode('family')}
          className={`px-2.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
            mode === 'family' ? 'bg-[#7C2D12] text-white' : 'text-[#5A422B]'
          }`}
        >
          குருவின் குடும்பப் பாலம்
        </button>
      </div>

      <div className="grid grid-cols-4 grid-rows-4 gap-1.5 max-w-sm mx-auto aspect-square bg-[#E8D8B8] p-1.5 rounded-xl border border-[#CBB182]">
        {SOUTH_INDIAN_RASI.map((cell) => {
          const meta = getAxisCellMeta(cell.id);
          return (
            <div
              key={cell.id}
              style={{ gridArea: cell.gridArea }}
              className={`rounded-lg p-1 flex flex-col items-center justify-center text-center border transition-all ${meta.style}`}
            >
              <span className="text-[11px] font-bold leading-tight">{cell.nameTa}</span>
              {meta.badge && <span className="text-[9px] font-semibold mt-0.5 leading-tight">{meta.badge}</span>}
            </div>
          );
        })}

        <div
          style={{ gridArea: '2 / 2 / 4 / 4' }}
          className="rounded-lg bg-[#FFF8EB] border border-dashed border-[#D6BA89] p-2.5 flex flex-col items-center justify-center text-center"
        >
          <p className="text-[11px] font-bold text-[#7C2D12]">
            {mode === 'rules'
              ? 'ராகு–கேது அச்சு · சமப் புதிர் (3 vs 3)'
              : mode === 'solo'
              ? 'கூட்ட நெரிசல் vs தனிமை'
              : 'குரு + சந்திரன் 9-ம் பார்வைப் பாலம்'}
          </p>
          <p className="text-[10px] text-[#5C4530] mt-1 leading-snug">
            {mode === 'rules'
              ? 'இரு பக்கமும் சமம் (3–3) என்றால் ஆட்சி/உச்சம் உள்ள பக்கமே நேர்மறையாக வெல்லும்!'
              : mode === 'solo'
              ? 'அச்சுக்குள் சிக்கிய கூட்டத்தை விட வெளியே தனித்திருக்கும் கிரகமே நொடியில் பலன் தரும்!'
              : '7-ஆம் வீட்டை குரு+சந்திரன் பார்ப்பதால் மனைவி அழகுராணி இரு பக்கத்தையும் இணைத்தார்!'}
          </p>
        </div>
      </div>

      {mode === 'rules' && (
        <div className="space-y-2 text-xs">
          <div className="rounded-xl bg-white border border-[#DFC99E] p-3 space-y-1">
            <p className="font-bold text-[#7C2D12]">பெயர் தரும் 5 முதன்மை விதிகள்:</p>
            <p className="text-[#4A3723] leading-relaxed">
              1) லக்னம் (1-ம் பாவம்), 5-ம் அதிபதி, 9-ம் அதிபதி · 2) வீட்டின் உரிமையாளர் · 3) உள்ளே அமர்ந்த கிரகம் · 4) ஆட்சி அல்லது உச்சம் பெற்ற கிரகம் · 5) ராகு–கேது அச்சுக்கு வெளியில் தனித்துப் பலம் பெற்ற கிரகம்!
            </p>
          </div>
          <div className="rounded-xl bg-[#FFF7ED] border border-[#FDBA74] p-3">
            <p className="font-bold text-[#9A3412]">சம எண்ணிக்கை (3 vs 3) புதிர் விடை:</p>
            <p className="text-[#5C4530] mt-0.5 leading-relaxed">
              ஒரு கிரகம் ராகு–கேதுவுடன் சிக்கி இரு பக்கமும் சமமாக 3–3 கிரகங்கள் இருந்தால், எந்தப் பக்கம் ஆட்சி/உச்சம் (எ.கா: ஆட்சி பெற்ற செவ்வாய் அல்லது குரு) பலமாக இருக்கிறதோ அந்தப் பக்கமே நேர்மறையாகச் செயல்படும்!
            </p>
          </div>
        </div>
      )}

      {mode === 'solo' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="rounded-xl bg-white border border-[#DFC99E] p-3">
            <p className="font-bold text-[#9A3412]">இடது பக்கம் · கூட்ட நெரிசல் (5–6 கிரகம்)</p>
            <p className="text-[#5C4530] mt-1 leading-relaxed">
              மாநாட்டு நாற்காலிகளின் நடுவில் சிக்கிய பிரவீன் குமாரை மேடையிலிருந்து கூப்பிட்டால் வர 5 நிமிடம் ஆகும்.
            </p>
          </div>
          <div className="rounded-xl bg-[#ECFDF5] border border-[#86EFAC] p-3">
            <p className="font-bold text-[#065F46]">வலது பக்கம் · அச்சுக்கு வெளியே (1–2 கிரகம்)</p>
            <p className="text-[#14532D] mt-1 leading-relaxed">
              ஓரத்தில் தனியாக இருப்பதால் நெரிசல் இல்லை — கூப்பிட்ட உடனே நொடியில் ஓடி வந்து 100% பலன் தரும்!
            </p>
          </div>
        </div>
      )}

      {mode === 'family' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="rounded-xl bg-white border border-[#DFC99E] p-3">
            <p className="font-bold text-[#78350F]">இடது பக்கம் (இடைவெளி)</p>
            <p className="text-[#5C4530] mt-1 leading-relaxed">
              தந்தை இரத்தினவேலு · சகோதரர்கள் சுந்தர் &amp; ரமேஷ் (ஆற்றில் குளித்தால் அப்பாவிடம் பயந்து ஒளிவார்கள்!).
            </p>
          </div>
          <div className="rounded-xl bg-[#FFF7ED] border border-[#FDBA74] p-3">
            <p className="font-bold text-[#9A3412]">வலது பக்கம் (நெருக்கம் &amp; பாலம்!)</p>
            <p className="text-[#7C2D12] mt-1 leading-relaxed">
              தாய் விஜயலட்சுமி (சுக்கிரன்) · அசோக் · அக்கா மங்கையற்கரசி (சந்திரன்+குரு) · சதீஷ் · மனைவி அழகுராணி (7-ம் வீட்டைக் குரு+சந்திரன் 9-ம் பார்வை — அனைவரையும் இணைத்த பாலம்!).
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

interface MuruganForm {
  id: string;
  comboTa: string;
  formTa: string;
  templeOrStoryTa: string;
  reasonTa: string;
}

const SEVEN_MURUGAN_FORMS: MuruganForm[] = [
  {
    id: 'kandhan',
    comboTa: 'செவ்வாய் (8-ம் பார்வை)',
    formTa: '1. கந்தன்',
    templeOrStoryTa: 'சொந்த வீட்டைத் தானே பார்க்கும் ஆற்றல்',
    reasonTa: 'செவ்வாய் தனது 8-ஆம் பார்வையாகச் சொந்த வீட்டைப் பார்க்கும்போது கந்தன் திருநாமம் அமையும்.',
  },
  {
    id: 'kathirvelan',
    comboTa: 'செவ்வாய் + சூரியன்',
    formTa: '2. கதிர்வேலன் / முருகப்பா',
    templeOrStoryTa: 'வைத்தீஸ்வரர் & மருந்தீஸ்வரர் மருத்துவ ஆலயங்கள்',
    reasonTa: 'கதிர் (சூரியன்) + வேலன் (செவ்வாய்) இணைவதால் மருத்துவமும் ஒளியும் சேர்ந்த திருக்கோலம்.',
  },
  {
    id: 'dhandapani',
    comboTa: 'செவ்வாய் + சந்திரன்',
    formTa: '3. தண்டபாணி (பழனி)',
    templeOrStoryTa: 'மலை + நீர்/அபிஷேக ஆற்றல்',
    reasonTa: 'தண்டம் (ஆயுதம் = செவ்வாய்) + பாணி (நீர் = சந்திரன்) இணைந்த அழகிய பெயர்.',
  },
  {
    id: 'subramanyan',
    comboTa: 'செவ்வாய் + சனி (+ ராகு)',
    formTa: '4. சுப்பிரமணியன் / குக்கே',
    templeOrStoryTa: 'கர்நாடக குக்கே சுப்பிரமணியா திருத்தலம்',
    reasonTa: 'செவ்வாயுடன் சனி சேர்ந்தால் சுப்பிரமணியன்; கூடவே ராகுவும் சேர்ந்தால் நாகத் தலமான குக்கே சுப்பிரமணியா!',
  },
  {
    id: 'kuzhandhai',
    comboTa: 'செவ்வாய் + குரு',
    formTa: '5. குழந்தை வேலப்பன்',
    templeOrStoryTa: 'பாலமுருகன் / குழந்தை வடிவம்',
    reasonTa: 'குரு புத்திரக்காரகன் (குழந்தை) என்பதால் செவ்வாய் + குரு சேரும்போது குழந்தை வேலப்பன்.',
  },
  {
    id: 'rajalangaram',
    comboTa: 'செவ்வாய் + சூரியன் + சுக்கிரன்',
    formTa: '6. ராஜ அலங்கார முருகன்',
    templeOrStoryTa: 'IBC ஊடக மேலாளர் உண்மைக் கதை!',
    reasonTa: 'அலங்காரம் (சுக்கிரன்) + ராஜ கம்பீரம் (சூரியன்) + வேலன் (செவ்வாய்). IBC நேர்காணல் மேலாளர் அறையிலும் முன்னால் செல்லும் வாகனத்திலும் இதே படம் இருந்தது!',
  },
  {
    id: 'vinayagar',
    comboTa: 'செவ்வாய் + கேது',
    formTa: '7. வெற்றி விநாயகர்!',
    templeOrStoryTa: 'முருகன் அல்ல — சகோதரர் விநாயகர்!',
    reasonTa: 'செவ்வாயுடன் கேது இணையும்போது அது முருகன் அல்ல — வெற்றி (செவ்வாய்) + விநாயகர் (கேது) = வெற்றி விநாயகராக வடிவெடுக்கிறது!',
  },
];

const SevenMuruganWidget: React.FC = () => {
  const [selectedId, setSelectedId] = useState<string>('kandhan');
  const active = SEVEN_MURUGAN_FORMS.find((f) => f.id === selectedId) ?? SEVEN_MURUGAN_FORMS[0];

  return (
    <div className="rounded-2xl border border-[#DFC99E] bg-[#FBF4E4] p-4 space-y-3">
      <p className="text-xs font-bold text-[#7C2D12]">
        கிரகக் கூட்டணியைத் தொட்டு 7 திருக்கோலங்களைப் பாருங்கள்:
      </p>
      <div className="flex flex-wrap gap-1.5">
        {SEVEN_MURUGAN_FORMS.map((item) => {
          const isSelected = item.id === selectedId;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedId(item.id)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                isSelected
                  ? 'bg-[#9A3412] text-white border-[#7C2D12]'
                  : 'bg-white text-[#4A3723] border-[#DFC99E] hover:bg-amber-50'
              }`}
            >
              {item.formTa}
            </button>
          );
        })}
      </div>

      <div className="rounded-xl bg-white border border-[#DFC99E] p-3.5 space-y-1.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold text-[#9A3412]">{active.formTa}</span>
          <span className="text-[11px] font-semibold text-[#6F4E28] bg-[#FDF1D4] px-2 py-0.5 rounded">
            {active.comboTa}
          </span>
        </div>
        <p className="text-xs font-semibold text-[#2C221B]">{active.templeOrStoryTa}</p>
        <p className="text-xs text-[#4A3723] leading-relaxed">{active.reasonTa}</p>
      </div>
    </div>
  );
};

interface NameQuizCard {
  nameTa: string;
  planetTa: string;
  reasonTa: string;
  category: 'sun' | 'moon' | 'mars' | 'correction';
}

const NAME_CLUES: NameQuizCard[] = [
  {
    nameTa: 'கண்ணப்பன் / நேத்திரா',
    planetTa: 'சூரியன் (கண் + அப்பன்)',
    reasonTa: 'கண் என்பது சூரியன் (மற்றும் 2-ம் வீடு); அப்பன் என்பதும் சூரியன். "கண்ணப்பன்" இருமுறை சூரியன்!',
    category: 'sun',
  },
  {
    nameTa: 'சத்யா / சதிரேசன் / இளங்கதிர்',
    planetTa: 'சூரியன்',
    reasonTa: 'சத்தியம், கொடுத்த வாக்கு, கௌரவம், கதிர் ஒளி ஆகியவை சூரியன்! (கௌரவம் பார்க்காமல் உழைப்பது சனி).',
    category: 'sun',
  },
  {
    nameTa: 'தலை (அஜித்) vs தளபதி',
    planetTa: 'சூரியன் vs செவ்வாய்',
    reasonTa: 'தலைமை & ராஜா = சூரியன்/குரு; ஆனால் "தளபதி" என்பது படைத்தலைவர் (போர்வீரன்) என்பதால் செவ்வாய்!',
    category: 'sun',
  },
  {
    nameTa: 'மருந்தீஸ்வரர் vs கேது ஹீலிங்',
    planetTa: 'சூரியன்+செவ்வாய் vs கேது',
    reasonTa: 'இரசாயன அலோபதி மருந்துகள் = சூரியன் + செவ்வாய்; மருந்தில்லாத தொடு வர்மம் & எனர்ஜி ஹீலிங் = கேது!',
    category: 'sun',
  },
  {
    nameTa: 'மனோ / வெள்ளையப்பன் / நிர்மலா',
    planetTa: 'சந்திரன்',
    reasonTa: 'மனோகாரகன், வெண்மை நிறம், தூய்மை (நிர்மலா), இந்துமதி ஆகியவை சந்திரனின் நேரடிப் பெயர்கள்.',
    category: 'moon',
  },
  {
    nameTa: 'ஜலகண்டேஸ்வரர் / நெல்லை வசந்தன்',
    planetTa: 'சந்திரன்+சூரியன் / சந்திரன்+சுக்கிரன்',
    reasonTa: 'ஜலம் (சந்திரன்) + ஈஸ்வரன் (சூரியன்); நெல் (சந்திரன்) + வசந்தம் (சுக்கிரன்) — நெல்லை வசந்தன் ஐயா பெயர்!',
    category: 'moon',
  },
  {
    nameTa: 'காயத்ரி / மெய்யழகன் / யாத்ரா',
    planetTa: 'சந்திரன்',
    reasonTa: 'காயம் = உடல், மெய் = உடல், யாத்ரா = தினசரிப் பயணம், பாரதி/தேன்மொழி = தமிழ் மொழி — எல்லாம் சந்திரன்!',
    category: 'moon',
  },
  {
    nameTa: 'ரியா அனகரிக்கா (நவீனப் பெயர்!)',
    planetTa: 'பெயர் அர்த்தம் → சுக்கிரன்',
    reasonTa: 'ஆரி + நதியா இணைந்து "ரியா"; பிற மொழியில் "அனகரிக்கா" என்றால் பூ! பூ என்ற பொருள் சுக்கிரனைக் குறிக்கும்.',
    category: 'correction',
  },
  {
    nameTa: 'பன்னிரு கைப் பெருமாள்',
    planetTa: '3-ம் & 12-ம் புதன்!',
    reasonTa: '"பன்னீர்" சந்திரன்; ஆனால் "பன்னிரு கை" (12=12-ம் வீடு, கை=3-ம் வீடு) + பெருமாள் = புதன்! வகுப்பில் மாணவி கேட்ட சுவாரஸ்யப் பெயர்.',
    category: 'correction',
  },
  {
    nameTa: 'பால் (Milk) vs தாயன்பு',
    planetTa: 'பால் = சுக்கிரன்!',
    reasonTa: 'பால் சுக்கிரனுக்குரியது; அதில் கலக்கும் நீரும் வீட்டில் எல்லாரையும் விசாரிக்கும் தாயின் பரிவும் தான் சந்திரன்!',
    category: 'correction',
  },
  {
    nameTa: 'நீலா vs வெண்ணிலா / ஸ்ரீ & கௌரி',
    planetTa: 'நீலா=சனி · ஸ்ரீ/கௌரி=சுக்கிரன்',
    reasonTa: 'வெண்ணிலா = சந்திரன், நீலா (நீல நிறம்) = சனி! ஸ்ரீ (லட்சுமி) & கௌரி = சுக்கிரன்; அம்மாள் / அம்மன் = சந்திரன்.',
    category: 'correction',
  },
  {
    nameTa: 'குஜராத் / மாருதி / சிரஞ்சீவி',
    planetTa: 'செவ்வாய்',
    reasonTa: 'குஜன் (செவ்வாய்) + ராத்திரி (சனி) = குஜராத்! ஆஞ்சநேயர் பெயர்களான சிரஞ்சீவி, சஞ்சீவி, மாருதி ஆகியவையும் செவ்வாய்.',
    category: 'mars',
  },
  {
    nameTa: 'வெற்றிமாறன் / கிரிநாதன் / எல்லைச்சாமி',
    planetTa: 'செவ்வாய் (இரட்டை வீரம்!)',
    reasonTa: 'வெற்றி = செவ்வாய், மாறன் (போர்வீரன்) = செவ்வாய்! மலை (கிரி), எல்லை, தீபம், திலகம் எல்லாம் செவ்வாய் (பற்கள் = சூரியன்).',
    category: 'mars',
  },
  {
    nameTa: 'ராமராஜ் vs ராமர் ராஜா',
    planetTa: 'ராஜ் = செவ்வாய் · ராஜா = குரு',
    reasonTa: '"ராஜ்" என்றால் நிலப்பரப்பு/ராஜ்ஜியம் (செவ்வாய்); "ராஜா" என்றால் ஆளும் அரசர்/அறிஞர் (குரு)!',
    category: 'mars',
  },
];

const NamePlanetExplorerWidget: React.FC = () => {
  const [filter, setFilter] = useState<'all' | 'sun' | 'moon' | 'mars' | 'correction'>('all');
  const [selectedName, setSelectedName] = useState<NameQuizCard>(NAME_CLUES[4]);

  const filteredCards =
    filter === 'all' ? NAME_CLUES : NAME_CLUES.filter((c) => c.category === filter);

  return (
    <div className="rounded-2xl border border-[#DFC99E] bg-[#FBF4E4] p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-bold text-[#7C2D12]">
          பெயரைத் தொட்டு கிரக ரகசியத்தைக் கண்டுபிடியுங்கள்:
        </p>
        <div className="flex flex-wrap gap-1">
          {[
            { id: 'all', label: 'அனைத்தும்' },
            { id: 'sun', label: 'சூரியன்' },
            { id: 'moon', label: 'சந்திரன்' },
            { id: 'mars', label: 'செவ்வாய்' },
            { id: 'correction', label: 'திருத்தங்கள்' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id as typeof filter)}
              className={`px-2 py-1 rounded-md text-[11px] font-semibold cursor-pointer transition-colors ${
                filter === tab.id
                  ? 'bg-[#7C2D12] text-white'
                  : 'bg-[#EFE4CC] text-[#4E3A27] hover:bg-[#E5D3B3]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {filteredCards.map((item) => {
          const isSelected = item.nameTa === selectedName.nameTa;
          return (
            <button
              key={item.nameTa}
              type="button"
              onClick={() => setSelectedName(item)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                isSelected
                  ? 'bg-[#9A3412] text-white border-[#7C2D12]'
                  : 'bg-white text-[#4A3723] border-[#DFC99E] hover:bg-amber-50'
              }`}
            >
              {item.nameTa}
            </button>
          );
        })}
      </div>

      <div className="rounded-xl bg-white border border-[#DFC99E] p-3.5 space-y-1">
        <p className="text-xs text-[#7C5F3B]">
          பெயர்: <strong className="text-[#2C221B]">{selectedName.nameTa}</strong> · கிரகம்:{' '}
          <strong className="text-[#9A3412]">{selectedName.planetTa}</strong>
        </p>
        <p className="text-xs text-[#4A3723] leading-relaxed">{selectedName.reasonTa}</p>
      </div>
    </div>
  );
};

interface QuizQuestion {
  q: string;
  options: string[];
  correctIdx: number;
  explain: string;
}

const CLASS1_QUIZ: QuizQuestion[] = [
  {
    q: '90 ஆண்டுகள் வாழும் ஒருவரின் வாழ்நாளில் கோச்சார குரு எத்தனை முறை 12 ராசிகளையும் சுற்றி வரும்?',
    options: ['3 சுற்றுகள்', 'சுமார் 7 சுற்றுகள்', '12 சுற்றுகள்'],
    correctIdx: 1,
    explain: 'குரு 1 ராசியைக் கடக்க 1 வருடம் (12 ராசிக்கு 12 வருடம்) என்பதால் 90 ஆண்டில் ~7 சுற்றுகளும், சனி ~3 சுற்றுகளும் சுற்றும்!',
  },
  {
    q: 'கடகம் மற்றும் சிம்மத்தில் உள்ள கிரகங்கள் ஏன் "ஒரே வீட்டு ஓனர் இணைவுக்கு" வராது?',
    options: [
      'அவை இரண்டும் குறுகிய வீதி என்பதால்',
      'சந்திரன், சூரியன் ஆகிய தனித்தனி அதிபதிகளைக் கொண்டதால்',
      'அவை எதிர் எதிரே உள்ளதால்',
    ],
    correctIdx: 1,
    explain: 'மற்ற 5 கிரகங்களுக்கும் தலா 2 வீடுகள் உண்டு; ஆனால் கடகத்திற்கு சந்திரன், சிம்மத்திற்கு சூரியன் எனத் தனித்தனி ஓனர்கள்!',
  },
  {
    q: 'தீராத தீமை செய்யும் கிரகத்தைச் சனி பார்வை செய்தால் என்ன நடக்கும்?',
    options: [
      'தீமை இரட்டிப்பாகும்',
      'தீமையின் ஆற்றல் Zero ஆகி நன்மையாகத் தடுக்கப்படும்',
      'குருவாக மாறும்',
    ],
    correctIdx: 1,
    explain: 'சனி பூட்டுப் போட்டு எதையும் தடுப்பவர் — எனவே தீய கிரகத்தைத் தடுத்தால் நமக்கு நன்மையே நடக்கும்!',
  },
  {
    q: 'குருவின் "அழகுராணி" என்ற பெயர் ஜாதகத்தில் எந்தப் பாவத்தை குரு+சந்திரன் பார்த்ததால் அமைந்தது?',
    options: ['4-ஆம் வீடு', '7-ஆம் வீடு (மனைவி ஸ்தானம்)', '10-ஆம் வீடு'],
    correctIdx: 1,
    explain: 'வலது பக்கத்தில் நின்ற குரு + சந்திரன் 9-ஆம் பார்வையாக 7-ஆம் வீட்டைப் பார்த்ததால் மனைவி "அழகுராணி" குடும்பப் பாலமானார்!',
  },
  {
    q: 'இரசாயன மருந்தின்றி தொடுவர்மம் மற்றும் Energy Healing மூலம் குணப்படுத்தும் கிரகம் எது?',
    options: ['சூரியன் + செவ்வாய்', 'கேது', 'புதன்'],
    correctIdx: 1,
    explain: 'அலோபதி/மருந்து = சூரியன் + செவ்வாய்; மருந்தில்லா ஹீலிங் = கேது!',
  },
  {
    q: 'ஆசிரியரின் வகுப்புத் திருத்தத்தின்படி "பால்" & "நீலா" ஆகியவை முறையே எந்தக் கிரகங்கள்?',
    options: ['இரண்டும் சந்திரன்', 'பால் = சுக்கிரன் · நீலா = சனி', 'பால் = குரு · நீலா = ராகு'],
    correctIdx: 1,
    explain: 'தாயின் அன்பும் தண்ணீருமே சந்திரன்; பால் = சுக்கிரன், நீல நிறம் (நீலா) = சனி!',
  },
  {
    q: 'செவ்வாயும் கேதுவும் இணையும்போது முருகனுக்குப் பதிலாக எந்தத் திருக்கோலம் அமையும்?',
    options: ['கதிர்வேலன்', 'வெற்றி விநாயகர்', 'சுப்பிரமணியன்'],
    correctIdx: 1,
    explain: 'வெற்றி (செவ்வாய்) + விநாயகர் (கேது) = வெற்றி விநாயகர்! (செவ்வாய் + சனி + ராகு = குக்கே சுப்பிரமணியா).',
  },
];

const Class1QuizWidget: React.FC = () => {
  const [qIdx, setQIdx] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);

  const current = CLASS1_QUIZ[qIdx];

  const handleSelect = (optIdx: number) => {
    if (selectedOpt !== null) return;
    setSelectedOpt(optIdx);
    setAnsweredCount((c) => c + 1);
    if (optIdx === current.correctIdx) {
      setScore((s) => s + 1);
    }
  };

  const handleNextQ = () => {
    setSelectedOpt(null);
    setQIdx((prev) => (prev + 1) % CLASS1_QUIZ.length);
  };

  const handleReset = () => {
    setQIdx(0);
    setSelectedOpt(null);
    setScore(0);
    setAnsweredCount(0);
  };

  return (
    <div className="rounded-2xl border border-[#DFC99E] bg-[#FBF4E4] p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#7C2D12]">
          <Trophy className="w-4 h-4 text-amber-600" />
          <span>கேள்வி {qIdx + 1} / {CLASS1_QUIZ.length}</span>
        </span>
        <div className="flex items-center gap-3 text-xs font-semibold text-[#5C4530] tabular-nums">
          <span>மதிப்பெண்: {score} / {answeredCount}</span>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1 text-[11px] text-[#9A3412] hover:underline cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            <span>மீண்டும்</span>
          </button>
        </div>
      </div>

      <p className="text-xs sm:text-[13px] font-bold text-[#2C221B] leading-relaxed">{current.q}</p>

      <div className="space-y-1.5">
        {current.options.map((opt, idx) => {
          const isPicked = selectedOpt === idx;
          const isRight = idx === current.correctIdx;
          let style = 'bg-white text-[#3F2E1E] border-[#DFC99E] hover:bg-amber-50';
          if (selectedOpt !== null) {
            if (isRight) style = 'bg-emerald-700 text-white border-emerald-800';
            else if (isPicked) style = 'bg-rose-700 text-white border-rose-800';
            else style = 'bg-white/60 text-[#7A6144] border-[#E5CFA3]';
          }
          return (
            <button
              key={opt}
              type="button"
              onClick={() => handleSelect(idx)}
              className={`w-full text-left px-3 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer flex items-center justify-between gap-2 ${style}`}
            >
              <span>{opt}</span>
              {selectedOpt !== null && isRight && <CheckCircle2 className="w-4 h-4 shrink-0" />}
              {selectedOpt !== null && isPicked && !isRight && <XCircle className="w-4 h-4 shrink-0" />}
            </button>
          );
        })}
      </div>

      {selectedOpt !== null && (
        <div className="rounded-xl bg-white border border-[#DFC99E] p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <p className="text-xs text-[#3F2E1E] leading-relaxed">{current.explain}</p>
          <button
            type="button"
            onClick={handleNextQ}
            className="px-3 py-1.5 rounded-lg bg-[#9A3412] hover:bg-[#7C2D12] text-white text-xs font-bold shrink-0 cursor-pointer"
          >
            அடுத்த கேள்வி →
          </button>
        </div>
      )}
    </div>
  );
};

/* ── CLASS 2 WIDGETS ─────────────────────────────────────────────────────── */

const SaniLagnaLensWidget: React.FC = () => {
  const [tab, setTab] = useState<'ashtama' | 'ezharai' | 'debt'>('ashtama');
  const [baseRasiId, setBaseRasiId] = useState<string>('mesham');

  const baseCell = SOUTH_INDIAN_RASI.find((r) => r.id === baseRasiId) ?? SOUTH_INDIAN_RASI[1];

  return (
    <div className="rounded-2xl border border-[#DFC99E] bg-[#FBF4E4] p-4 space-y-3">
      <div className="flex flex-wrap gap-1.5">
        {[
          { id: 'ashtama', label: 'அஷ்டம சனி (லக்னம் vs ராசி)' },
          { id: 'ezharai', label: 'ஏழரை சனி & வெளிநாட்டு செல்வம்' },
          { id: 'debt', label: 'கடன் vs பண வரவு' },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id as typeof tab)}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              tab === item.id
                ? 'bg-[#1E3A8A] text-white'
                : 'bg-[#EFE4CC] text-[#4E3A27] hover:bg-[#E5D3B3]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {(tab === 'ashtama' || tab === 'ezharai') && (
        <div className="space-y-2">
          <p className="text-xs font-semibold text-[#6F4E28]">
            {tab === 'ashtama'
              ? 'ஏதேனும் ஒரு கட்டத்தைத் தொட்டு லக்னமாக மாற்றவும் (8-ல் சனி + 3/7/10 பார்வைகள்):'
              : 'ஏதேனும் ஒரு கட்டத்தைத் தொட்டு சந்திர ராசியாக மாற்றவும் (12, 1, 2 ஏழரை சனி):'}
          </p>
          <div className="grid grid-cols-4 grid-rows-4 gap-1.5 max-w-sm mx-auto aspect-square bg-[#E8D8B8] p-1.5 rounded-xl border border-[#CBB182]">
            {SOUTH_INDIAN_RASI.map((cell) => {
              const bhava = getBhavaNumFromLagna(cell.id, baseRasiId);
              let style = 'bg-[#FFFBF2] text-[#3F2E1E] border-[#DFC99E] hover:bg-[#FEF3C7]';
              let badge = `${bhava}-ம் வீடு`;

              if (tab === 'ashtama') {
                if (bhava === 1) {
                  style = 'bg-[#B45309] text-white border-[#78350F] shadow-sm scale-[1.03]';
                  badge = '1 · லக்னம்';
                } else if (bhava === 8) {
                  style = 'bg-[#1E3A8A] text-white border-[#172554] shadow-sm';
                  badge = '8 · அஷ்டம சனி';
                } else if (bhava === 2) {
                  style = 'bg-[#FEF3C7] text-[#78350F] border-[#D97706]';
                  badge = '2 · தனம் (7-பார்வை)';
                } else if (bhava === 5) {
                  style = 'bg-[#FEF3C7] text-[#78350F] border-[#D97706]';
                  badge = '5 · புத்தி (10-பார்வை)';
                } else if (bhava === 10) {
                  style = 'bg-[#FEF3C7] text-[#78350F] border-[#D97706]';
                  badge = '10 · தொழில் (3-பார்வை)';
                }
              } else {
                if (bhava === 1) {
                  style = 'bg-[#1E3A8A] text-white border-[#172554] shadow-sm scale-[1.03]';
                  badge = '1 · ஜென்ம சனி';
                } else if (bhava === 12) {
                  style = 'bg-[#D97706] text-white border-[#92400E]';
                  badge = '12 · விரய சனி';
                } else if (bhava === 2) {
                  style = 'bg-[#D97706] text-white border-[#92400E]';
                  badge = '2 · பாத சனி';
                }
              }

              return (
                <button
                  key={cell.id}
                  type="button"
                  onClick={() => setBaseRasiId(cell.id)}
                  style={{ gridArea: cell.gridArea }}
                  className={`rounded-lg p-1 flex flex-col items-center justify-center text-center transition-all cursor-pointer border ${style}`}
                >
                  <span className="text-[11px] font-bold leading-tight">{cell.nameTa}</span>
                  <span className="text-[9px] font-semibold mt-0.5 leading-tight opacity-90">{badge}</span>
                </button>
              );
            })}

            <div
              style={{ gridArea: '2 / 2 / 4 / 4' }}
              className="rounded-lg bg-[#FFF8EB] border border-dashed border-[#D6BA89] p-2.5 flex flex-col items-center justify-center text-center"
            >
              <p className="text-[11px] font-bold text-[#1E3A8A]">
                {tab === 'ashtama'
                  ? `${baseCell.nameTa} லக்னம் · அஷ்டம சனி`
                  : `${baseCell.nameTa} ராசி · ஏழரை சனி`}
              </p>
              <p className="text-[10px] text-[#5C4530] mt-1 leading-snug">
                {tab === 'ashtama'
                  ? '8-ல் சனி அமர்ந்து 2 (பணம்), 5 (புத்தி), 10 (தொழில்) ஆகிய 3 வீடுகளையும் பார்வை செய்கிறார்!'
                  : '12 (விரயம்) → 1 (ஜென்மம்) → 2 (பாதம்) ஆகிய 3 கட்டங்களில் சனி சஞ்சரிப்பதே ஏழரை சனி!'}
              </p>
            </div>
          </div>
        </div>
      )}

      {tab === 'ashtama' && (
        <div className="rounded-xl bg-white border border-[#DFC99E] p-3.5 space-y-2 text-xs text-[#3F2E1E] leading-relaxed">
          <p className="font-bold text-[#1E3A8A]">
            ராசியை மட்டும் வைத்துப் பயப்படாதீர்கள் — 3 கோணங்கள்:
          </p>
          <p>
            • <strong>லக்னம்:</strong> முதன்மை & உண்மையான அடிப்படை · <strong>சந்திர ராசி:</strong> மனநிலைப் பார்வை · <strong>சூரியன்:</strong> தனிப் பார்வை முறை.
          </p>
          <p>
            • <strong>லக்னத்திற்கு 8-ல் சனி அமர்ந்தால்:</strong> அமர்ந்த 8-ஆம் வீட்டையும், <strong>2-ஆம் வீடு</strong> (பணம், சேமிப்பு, குடும்பம், வருமானம்), <strong>5-ஆம் வீடு</strong> (புத்தி/குழந்தை), <strong>10-ஆம் வீடு</strong> (தொழில், சம்பள உயர்வு, சமூக அந்தஸ்து) ஆகியவற்றையும் பார்வை செய்து தாமதமும் மன அழுத்தமும் தரும்.
          </p>
        </div>
      )}

      {tab === 'ezharai' && (
        <div className="rounded-xl bg-white border border-[#DFC99E] p-3.5 space-y-2 text-xs text-[#3F2E1E] leading-relaxed">
          <p className="font-bold text-[#047857]">
            ஏழரை சனி எல்லோருக்கும் கெடுதல் செய்யாது!
          </p>
          <p>
            • <strong>வெளிநாட்டு உயர்வுக் கதை:</strong> ஒருவர் ஏழரை சனி தொடங்கிய காலத்திலேயே வெளிநாடு சென்று அதிக வருமானம் ஈட்டி, அதை முதலீடு செய்து பெரிய செல்வந்தராக உயர்ந்தார்!
          </p>
          <p>
            • <strong>சந்திரன் + சனி:</strong> குழப்பம், அதிக யோசனை, தாமத முடிவு வரலாமே தவிர வாழ்க்கை அழியாது. 12-ல் (தூக்கம்), 4-ல் (வீடு/வாகனம்), 7-ல் (துணை/கூட்டாளி), 6-ல் (கடன்/நோய்), 9-ல் (தந்தை/மருத்துவச் செலவு) என எந்த பாவம் எனப் பார்க்க வேண்டும் — நம் தவறான முதலீட்டுக்கு சனியைக் குறை சொல்லக் கூடாது!
          </p>
        </div>
      )}

      {tab === 'debt' && (
        <div className="rounded-xl bg-white border border-[#DFC99E] p-3.5 space-y-2 text-xs text-[#3F2E1E] leading-relaxed">
          <p className="font-bold text-[#9A3412]">
            லட்சக்கணக்கான கடன் தீரப் பரிகாரம் மட்டும் போதுமா?
          </p>
          <p>
            • <strong>ஏல வழக்கு உண்மைச் சம்பவம்:</strong> வேலைக்குப் போகாமல் வீட்டில் உட்கார்ந்து, சொத்துகள் வழக்கு & வங்கி ஏலத்திற்குப் போன நிலையில் ஒருவர் &ldquo;பரிகாரம் சொல்லுங்கள்&rdquo; என்றார். ஆசிரியரின் பதில்: உங்களிடம் உள்ள மற்ற சொத்துகளைச் சரியாகப் பயன்படுத்தி, வேலை செய்து பண வரவைப் பெருக்குவதே தீர்வு!
          </p>
          <p>
            • <strong>சுய சோதனை:</strong> உங்கள் ஜாதகத்தில் கடந்த சனி சஞ்சாரக் காலங்களில் எப்போது முன்னேற்றம், அவமானம், நோய் அல்லது அறுவை சிகிச்சை வந்தது என ஒப்பிட்டுப் பாருங்கள்!
          </p>
        </div>
      )}
    </div>
  );
};

interface BhavaItem {
  num: number;
  nameTa: string;
  coreTa: string;
  guruTwistTa: string;
}

const BHAVA_12_LIST: BhavaItem[] = [
  {
    num: 1,
    nameTa: 'லக்னம் (நான்)',
    coreTa: 'உடல் அமைப்பு, தோற்றம், தனித்துவம், குணநலம், வாழ்க்கை அணுகுமுறை, ஆளுமை.',
    guruTwistTa: 'கம்பீரம், அழகு, மரியாதை — சனி ஒவ்வொரு லக்னத்திற்கும் வெவ்வேறு பலன் தரும்!',
  },
  {
    num: 2,
    nameTa: 'தனம் & வாக்கு',
    coreTa: 'தனம், சேமிப்பு, குடும்பம், முகம், ஆரம்பக் கல்வி, வருமானம்.',
    guruTwistTa: '"வாக்கு" = பேசும் திறமை அல்ல; கடன் திருப்பும் நாணயம், உறுதிமொழி, கணவன்–மனைவி எழுதப்படாத நம்பிக்கை!',
  },
  {
    num: 3,
    nameTa: 'தைரியம் & பேச்சு',
    coreTa: 'பேச்சு (Communication), எழுத்து, கையெழுத்து, கழுத்து–கை–தோள்பட்டை, குறுகிய பயணம், முயற்சி.',
    guruTwistTa: 'குழந்தை 3 வயதில் பேசவில்லை என்றால் 3-ம் பாவம்! ஆண்களுக்கு Sperm count & பெண்களுக்கு Fallopian tube. சனி பார்த்தால் பயம்/ஒத்திப்போடல் (குருவின் சொத்து-காப்பீட்டுக் குறிப்பேடு!).',
  },
  {
    num: 4,
    nameTa: 'தாய், வீடு & உணவு',
    coreTa: 'தாய், வீடு, நிலம், சொத்து, வாகனம், சுகம் & வாழும் இடம்.',
    guruTwistTa: 'உணவு & வயிறு/செரிமானம் (சூரியன்/சனி பாதிப்பு)! ஆண்களின் Sperm Motility (இயக்க வேகம்) & பெண்களின் கருப்பை (Uterus)!',
  },
  {
    num: 5,
    nameTa: 'புத்தி & குலதெய்வம்',
    coreTa: 'குழந்தை பிறப்பு/வளர்ச்சி, புத்திசாலித்தனம், நினைவாற்றல், தாய்மாமன், குலதெய்வம்.',
    guruTwistTa: 'LKG முதல் IAS வரை அறிவு பதிய 5-ம் வீடே! 70–80 வயதில் சனி வந்தால் "மறதி/சிந்தனை". குலதெய்வம்: சூரியன்(மரம்/மலை), சந்திரன்(பழைய அம்மன்), செவ்வாய்(ஆயுத காவல் தெய்வம்), புதன்+ராகு/கேது(சப்த கன்னிமார்)!',
  },
  {
    num: 6,
    nameTa: 'போராட்டம் & வெற்றி',
    coreTa: 'கடன், நோய், எதிரிகள், வழக்கு, தினசரி வேலை, சேவை & சக ஊழியர்.',
    guruTwistTa: 'கெட்ட பாவம் அல்ல! உட்புற பலவீனம் (சோம்பேறித்தனம்/பயம்) வெல்லல் · அரசுப் போட்டித் தேர்வுகள் & விளையாட்டு வீரர்களின் சாதனைத் திறன்!',
  },
  {
    num: 7,
    nameTa: '"மற்றவர்கள்" ஸ்தானம்',
    coreTa: 'வாழ்க்கைத் துணை, திருமணம், கூட்டுத் தொழில், ஒப்பந்தம், வெளிநாடு.',
    guruTwistTa: 'லக்னம் = "நான்"; 7-ம் வீடு = எனக்கு எதிரில் இருக்கும் வாடிக்கையாளர்கள், பொதுமக்கள் & அரசியல்வாதிகளின் மக்கள் ஆதரவு! (திருமணத்திற்கு 2, 4, 7, 8 இணைத்துப் பார்க்க வேண்டும்).',
  },
  {
    num: 8,
    nameTa: 'ஆராய்ச்சி & மாற்றம்',
    coreTa: 'ஆயுள், திடீர் பண வரவு (காப்பீடு/வாரிசு சொத்து), திடீர் செலவு, ரகசியம்.',
    guruTwistTa: 'பயம் வேண்டாம்! விஞ்ஞானிகள், துப்பறிவாளர்கள், ஆழ்ந்த ஆராய்ச்சி & வாழ்க்கையை நல்வழிப்படுத்தும் பெரிய திருப்புமுனைகள்!',
  },
  {
    num: 9,
    nameTa: 'வழிகாட்டுதல் & பாக்கியம்',
    coreTa: 'தந்தை, குருமார்கள், தர்மம், ஆன்மீகம், யாத்திரை, வெளிநாட்டு உயர்கல்வி.',
    guruTwistTa: '2=ஆரம்பக் கல்வி, 5=நினைவாற்றல், 9=உயர்கல்வி & தத்துவம்! பாக்கியம் வானத்திலிருந்து விழாது — நல்ல செயல் + சரியான வழிகாட்டுதலே பாக்கியம்!',
  },
  {
    num: 10,
    nameTa: 'சமூகப் பொறுப்பு & தொழில்',
    coreTa: 'தொழில், பதவி, அதிகாரம், புகழ், சமூக அந்தஸ்து, அங்கீகாரம்.',
    guruTwistTa: 'மருத்துவர்/ஆசிரியர்/தொழிலதிபர் சமூகத்திற்குத் தரும் பங்களிப்பு! வெற்றியைப் பார்க்க 6+7+2+10+11 இணைக்க வேண்டும் (பதவியை விட மனநிறைவே பெரிது).',
  },
  {
    num: 11,
    nameTa: 'லாபம் & ஆசைகள்',
    coreTa: 'தொழில் லாபம், ஆசை நிறைவேறுதல், நண்பர்கள், சமூக வட்டம், மூத்த சகோதரர்.',
    guruTwistTa: 'பணம் மட்டுமல்ல, இலக்குகள் நிறைவேறுவது! நம் ஆசைகள் தர்மமானவையா, நண்பர்கள் நல்வழி காட்டுகிறார்களா என்பதும் முக்கியம்.',
  },
  {
    num: 12,
    nameTa: 'நல்ல செலவு & தூக்கம்',
    coreTa: 'செலவு, இழப்பு, ஆழ்ந்த உறக்கம், வெளிநாட்டு வாழ்க்கை, ஆன்மீக விடுதலை.',
    guruTwistTa: 'கல்வி/வீடு/தானம் = நல்ல செலவு! மருத்துவமனை, சிறை, ஆசிரமம், தியான மையம் எனச் சமூகத்திலிருந்து தனித்திருத்தல் & நிம்மதியான தூக்கம்!',
  },
];

const Bhava12WheelWidget: React.FC = () => {
  const [activeNum, setActiveNum] = useState<number>(3);
  const current = BHAVA_12_LIST.find((b) => b.num === activeNum) ?? BHAVA_12_LIST[0];
  const oppositeNum = ((activeNum + 5) % 12) + 1;
  const currentRasiId = RASI_CLOCKWISE_IDS[activeNum - 1];
  const currentRasi = SOUTH_INDIAN_RASI.find((r) => r.id === currentRasiId);

  return (
    <div className="rounded-2xl border border-[#DFC99E] bg-[#FBF4E4] p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-bold text-[#7C2D12]">
          ராசி கட்டத்தில் பாவம் 1 முதல் 12-ஐத் தொட்டு குருவின் விளக்கத்தைக் காண்க:
        </p>
        <span className="text-xs font-semibold text-[#9A3412]">
          {current.num}-ஆம் பாவம் · {currentRasi?.nameTa} ({currentRasi?.lordTa})
        </span>
      </div>

      <div className="grid grid-cols-4 grid-rows-4 gap-1.5 max-w-sm mx-auto aspect-square bg-[#E8D8B8] p-1.5 rounded-xl border border-[#CBB182]">
        {SOUTH_INDIAN_RASI.map((cell) => {
          const bhavaNum = getBhavaNumFromLagna(cell.id, 'mesham');
          const bhavaInfo = BHAVA_12_LIST[bhavaNum - 1];
          const isSelected = bhavaNum === activeNum;
          const isOpposite = bhavaNum === oppositeNum;

          return (
            <button
              key={cell.id}
              type="button"
              onClick={() => setActiveNum(bhavaNum)}
              style={{ gridArea: cell.gridArea }}
              className={`rounded-lg p-1 flex flex-col items-center justify-center text-center transition-all cursor-pointer border ${
                isSelected
                  ? 'bg-[#B45309] text-white border-[#78350F] shadow-sm scale-[1.03]'
                  : isOpposite
                  ? 'bg-[#FEF3C7] text-[#78350F] border-[#D97706]'
                  : 'bg-[#FFFBF2] text-[#3F2E1E] border-[#DFC99E] hover:bg-[#FEF3C7]'
              }`}
            >
              <span className="text-[11px] font-bold leading-tight tabular-nums">
                {bhavaNum}. {cell.nameTa}
              </span>
              <span
                className={`text-[9px] mt-0.5 leading-tight line-clamp-1 ${
                  isSelected ? 'text-amber-100' : 'text-[#8C6D46]'
                }`}
              >
                {bhavaInfo?.nameTa.split(' ')[0]}
              </span>
            </button>
          );
        })}

        <div
          style={{ gridArea: '2 / 2 / 4 / 4' }}
          className="rounded-lg bg-[#FFF8EB] border border-dashed border-[#D6BA89] p-2.5 flex flex-col items-center justify-center text-center"
        >
          <p className="text-[11px] font-bold text-[#7C2D12]">
            {current.num}-ஆம் பாவம் · {current.nameTa}
          </p>
          <p className="text-[10px] text-[#5C4530] mt-1 leading-snug line-clamp-4">
            {current.coreTa}
          </p>
        </div>
      </div>

      <div className="rounded-xl bg-white border border-[#DFC99E] p-3.5 space-y-1.5 text-xs">
        <p className="font-bold text-[#9A3412]">
          {current.num}-ஆம் பாவம் · {current.nameTa} ({currentRasi?.nameTa})
        </p>
        <p className="text-[#4A3723] leading-relaxed">
          <strong>அடிப்படை:</strong> {current.coreTa}
        </p>
        <p className="text-[#1E3A8A] leading-relaxed bg-[#F8FAFC] p-2 rounded-lg border border-[#E2E8F0]">
          <strong>குருவின் நுட்பம்:</strong> {current.guruTwistTa}
        </p>
      </div>
    </div>
  );
};

interface Class2NameClue {
  titleTa: string;
  planetTa: string;
  category: 'budhan' | 'guru' | 'sukran' | 'sani' | 'compound';
  detailTa: string;
}

const CLASS2_NAME_CLUES: Class2NameClue[] = [
  {
    titleTa: 'இளவரசன் / யுவராஜன் / யுவதி / பச்சையப்பன் / துளசி / மரகதம்',
    planetTa: 'புதன் (Mercury)',
    category: 'budhan',
    detailTa: 'தாய்மாமன், இளைஞன், பச்சை நிறம், மரகதம், துளசிநாதன், கல்வி, விவேகம், தூதுவர், பெருமாள். சமையல், ஓவியம், விவசாயம், கணிதம், டிரைவிங், டீ போடும் கலை வரை எந்தத் தனித்திறமையும் (வித்தை) புதனே!',
  },
  {
    titleTa: 'ஆதவன் → யாதவன் & "வித்யா" / "Connecting People"',
    planetTa: 'புதன் + சனி / புதன் + குரு + சுக்கிரன்',
    category: 'budhan',
    detailTa: 'புதன்+சனி = "யாதவன்" (குரு தன் மகனுக்கு ஆதவன் என வைக்க நினைத்து யாதவன் என்றான கதை!). புதன்+குரு+சுக்கிரன் = வித்யா, வித்யாலயா, சரஸ்வதி. கோழிக்கறியில் உப்பு-மசாலா கலப்பது போல சட்டை பட்டன், கண்ணாடி பிரேம், ஆப் இணைப்பு எல்லாம் புதன்! புதன் அஸ்தமனமானாலும் திறமை அழியாது!',
  },
  {
    titleTa: 'செல்வன் / செல்வி / தனம் / தனசேகர் / தனபால் / சேகர்',
    planetTa: 'குரு (Jupiter — சுக்கிரன் அல்ல!)',
    category: 'guru',
    detailTa: 'திருத்தம்: செல்வம், வளம், சேமிப்பின் முதன்மை அதிபதி குரு! (சிறப்புச் சேர்க்கையில் மட்டுமே சுக்கிரன் "செல்வ விநாயகர்" போன்றவற்றோடு சேரும்).',
  },
  {
    titleTa: 'குமார் / பாபு / பாப்பா / பேபி / குட்டி / மஞ்சுளா / சொர்ணா / தேன்மொழி',
    planetTa: 'குரு (Jupiter)',
    category: 'guru',
    detailTa: 'குழந்தை அன்புப் பெயர்கள் (வயதானாலும் "குட்டி/பாப்பா"), மஞ்சள்/சந்தனம்/தங்கம் (மஞ்சுநாத், சந்தானம், சந்தனபாண்டி, ஹேமா, பொன்னி, பங்காரப்பா), தேன்/இனிப்பு (மதுமிதா, மதுபாலா), பெருமை (சுந்தரம், பிரபு, துரை, ஐயா, வேதம், வேதமூர்த்தி, மந்திரம், விஷால்).',
  },
  {
    titleTa: 'லட்சுமி / ஸ்ரீ / மங்கை / கலைவாணி / கவிதா / நவீன் / ரோசி',
    planetTa: 'சுக்கிரன் (Venus)',
    category: 'sukran',
    detailTa: 'லட்சுமி, மங்கை, கலைச்செல்வன், கலைஞானம், அபரணா (ஆபரணம்), வைரமுத்து (வைரம்), வெள்ளி, பால், பட்டு, மலர், சுகந்தி/சுகந்தா (வாசனை), கல்யாணம்/கல்யாணி/கல்யாணராமன் — அழகு, நவீனம் & திருமணக் கிரகம் சுக்கிரன்!',
  },
  {
    titleTa: 'சாந்தி / சாரதா / மீனாட்சி / கருப்பன் / நீலா / கேசவன் / ராமதாஸ் / தயாநிதி',
    planetTa: 'சனி (Saturn)',
    category: 'sani',
    detailTa: 'கருப்பு (கருப்பையா, கருப்பசாமி, கருநாகராஜ்), நீலம்/ஆகாயம் (நீலமேகம், நீலகண்டன், நீலாம்பிகை), நீண்ட முடி (கேசவன்), சாந்தி/சாந்தன்/சாந்தினி/ஸ்ரத்தா/சரஸ்வதி, அடிமை/தாசன் (முருகதாஸ், பாரிதாஸ், தாஸ் பிரகாஷ்), கருணை/நீதி (கருணாநிதி, தயாளம்மாள், நீதிமான்)!',
  },
  {
    titleTa: '"நாதன்" — குருவா? சனியா? (மாணவர் கேள்வி)',
    planetTa: 'குரு அல்லது சனி (குடும்ப நிலை சொல்லும்!)',
    category: 'compound',
    detailTa: 'குடும்பம் தொடர்ந்து வளர்ச்சியும் மரியாதையும் பெற்றால் குருவின் "நாதன்"; நீண்ட காலச் சிரமமும் தடையும் இருந்தால் சனியின் "நாதன்"! அதேபோல "ஸ்ரீனிவாசன்/பாலாஜி" = சந்திரன்; "பெரிய-" = குரு(+சனி).',
  },
  {
    titleTa: 'கஜலட்சுமி · சொர்ணலதா · சுதா · பால்ராஜ் · அகில்',
    planetTa: 'இரு கிரகக் கூட்டுப் பெயர்கள்!',
    category: 'compound',
    detailTa: 'கஜலட்சுமி/கஜேந்திரன் = குரு(கஜம்/யானை)+சுக்கிரன்(லட்சுமி); சொர்ணலதா = சொர்ணம்(குரு)+லதா; சுதா = சந்திரன் அல்லது சுக்கிரன்; பால்ராஜ்/தனபால் = பால் இணைவு; "அகில்" = இரு பொருள்/இரு கிரக இணைவு! முதலில் ஒற்றைக் கிரகம் பழகி, பிறகு ஜாதகத்தோடு இணைக்க வேண்டும்.',
  },
];

const Class2PlanetDecoderWidget: React.FC = () => {
  const [filter, setFilter] = useState<'all' | 'budhan' | 'guru' | 'sukran' | 'sani' | 'compound'>('all');
  const [selectedIdx, setSelectedIdx] = useState(0);

  const visible =
    filter === 'all'
      ? CLASS2_NAME_CLUES
      : CLASS2_NAME_CLUES.filter((item) => item.category === filter);

  const activeItem = visible[selectedIdx] ?? visible[0];

  return (
    <div className="rounded-2xl border border-[#DFC99E] bg-[#FBF4E4] p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-bold text-[#7C2D12]">
          புதன் · குரு · சுக்கிரன் · சனி — பெயர் & காரகத்துவ ஆய்வகம்:
        </p>
        <div className="flex flex-wrap gap-1">
          {[
            { id: 'all', label: 'அனைத்தும்' },
            { id: 'budhan', label: 'புதன்' },
            { id: 'guru', label: 'குரு' },
            { id: 'sukran', label: 'சுக்கிரன்' },
            { id: 'sani', label: 'சனி' },
            { id: 'compound', label: 'கூட்டு/நுட்பம்' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setFilter(tab.id as typeof filter);
                setSelectedIdx(0);
              }}
              className={`px-2 py-1 rounded-md text-[11px] font-semibold cursor-pointer transition-colors ${
                filter === tab.id
                  ? 'bg-[#7C2D12] text-white'
                  : 'bg-[#EFE4CC] text-[#4E3A27] hover:bg-[#E5D3B3]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {visible.map((item, idx) => {
          const isSelected = activeItem?.titleTa === item.titleTa;
          return (
            <button
              key={item.titleTa}
              type="button"
              onClick={() => setSelectedIdx(idx)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer text-left ${
                isSelected
                  ? 'bg-[#9A3412] text-white border-[#7C2D12]'
                  : 'bg-white text-[#4A3723] border-[#DFC99E] hover:bg-amber-50'
              }`}
            >
              {item.titleTa}
            </button>
          );
        })}
      </div>

      {activeItem && (
        <div className="rounded-xl bg-white border border-[#DFC99E] p-3.5 space-y-1">
          <p className="text-xs text-[#7C5F3B]">
            கிரகம்: <strong className="text-[#9A3412]">{activeItem.planetTa}</strong>
          </p>
          <p className="text-xs text-[#4A3723] leading-relaxed">{activeItem.detailTa}</p>
        </div>
      )}
    </div>
  );
};

const CLASS2_QUIZ: QuizQuestion[] = [
  {
    q: 'ஒரு குழந்தை 2–3 வயதாகியும் பேசவில்லை என்றால், தகவல் பரிமாற்றமாகிய பேச்சை எந்த பாவத்தில் பார்க்க வேண்டும்?',
    options: ['2-ஆம் பாவம் மட்டுமே (பழைய முறை)', '3-ஆம் பாவம் (Communication) — 2-ஆம் பாவம் உறுதிமொழி/வாக்கு', '8-ஆம் பாவம்'],
    correctIdx: 1,
    explain: '2-ஆம் பாவம் "வாக்கு" என்பது கொடுத்த உறுதிமொழி/நாணயம்; பேச்சுத் தாமதம் = 3-ஆம் பாவம் (சனி பாதித்தால் தாமதம்)!',
  },
  {
    q: 'கடன் பிரச்சனை & வங்கி ஏல வழக்கு உள்ள ஒருவர் வேலைக்குப் போகாமல் பரிகாரம் கேட்டால் உண்மையான தீர்வு என்ன?',
    options: [
      'வெறும் பரிகாரம் மட்டும் செய்வது',
      'வருமானம்/பண வரவை அதிகரித்து மற்ற சொத்துகளைப் பயன்படுத்துவது',
      'ஏழரை சனி முடியும் வரை காத்திருப்பது',
    ],
    correctIdx: 1,
    explain: 'கையில் பணம் வந்தால் கடன் பயம் தானாகப் போகும்; முயற்சி, தொழில் மற்றும் சரியான முடிவுகளே தீர்வு!',
  },
  {
    q: 'குருவின் சொந்த அனுபவத்தில், சனி தனது 3-ஆம் பாவத்தைப் பார்த்தபோது அவர் என்ன செய்தார்?',
    options: [
      'பயத்தினால் மனைவிக்கு வங்கி, சொத்து, காப்பீட்டு விவரங்களைக் குறிப்பேட்டில் எழுதிக் கொடுத்தார்',
      'வெளிநாடு சென்றார்',
      'புதிய வீடு வாங்கினார்',
    ],
    correctIdx: 0,
    explain: '3-ஆம் பாவத்தில் சனி தாக்கினால் எதிர்காலப் பயமும் தயக்கமும் வரலாம்; அந்தப் பாவ வலிமையைப் புரிந்துகொள்வதே முக்கியம்!',
  },
  {
    q: 'குழந்தை பிறப்பு உயிரியல் ரீதியாக 3, 4, 5 பாவங்களில் எவ்வாறு பிரிகிறது?',
    options: [
      '3=கருப்பை · 4=படிப்பு · 5=வயிறு',
      '3=Sperm count/Fallopian tube · 4=Motility & கருப்பை · 5=புத்திர ஸ்தானம்',
      '5-ஆம் பாவம் மட்டுமே போதும்',
    ],
    correctIdx: 1,
    explain: '3-ஆம் வீடு உயிரணு எண்ணிக்கை/கருப்பாதை, 4-ஆம் வீடு இயக்க வேகம் (Motility) & கருப்பை, 5-ஆம் வீடு குழந்தை வளர்ச்சி — கணவன், மனைவி & முகூர்த்த லக்னம் அனைத்தும் பார்க்க வேண்டும்!',
  },
  {
    q: '5-ஆம் பாவத்துடன் செவ்வாய் தொடர்பு கொண்டால் குலதெய்வ வழிபாடு பொதுவாக எவ்வாறு இருக்கும்?',
    options: [
      'மரம்/மலை இயற்கை வழிபாடு',
      'ஆயுதம் ஏந்திய வீர / கிராம காவல் தெய்வ வழிபாடு',
      'சப்த கன்னிமார்கள்',
    ],
    correctIdx: 1,
    explain: 'சூரியன்=இயற்கை/மரம்/மலை; சந்திரன்=பழமையான அம்மன்; செவ்வாய்=ஆயுதம் ஏந்திய காவல் தெய்வம்; புதன்(+ராகு/கேது)=சப்த கன்னிமார்!',
  },
  {
    q: 'சமையலில் உப்பு, மிளகாய்த் தூள், மசாலா, எண்ணெய் தனித்தனியாக இல்லாமல் ஒன்றாக இணைக்கும் சக்தி எந்த கிரகம்?',
    options: ['குரு', 'புதன் (Connection / இணைப்பு)', 'செவ்வாய்'],
    correctIdx: 1,
    explain: 'சட்டை பட்டன், கண்ணாடி பிரேம், கம்ப்யூட்டர் திருகு, மசாலா கலவை, தரகர்/ஆப் இணைப்பு எல்லாம் புதனின் "Connecting People" குணம்!',
  },
  {
    q: '"செல்வம்", "செல்வன்", "தனம்" ஆகிய பெயர்களுக்கு முதன்மை காரக கிரகம் எது?',
    options: ['சுக்கிரன் மட்டுமே', 'குரு (Jupiter)', 'சனி'],
    correctIdx: 1,
    explain: 'செல்வம், வளம், சேமிப்பு & குழந்தை அன்புப் பெயர்கள் (குமார், பாபு, குட்டி, தேன்மொழி, சொர்ணா) அனைத்திற்கும் குருவே முதன்மை காரகம்!',
  },
  {
    q: '"நாதன்" என்ற பெயர் குருவா அல்லது சனியா என்பதை எவ்வாறு கண்டறிய வேண்டும்?',
    options: [
      'எழுத்து எண்ணிக்கையை வைத்து',
      'குடும்ப வளர்ச்சி & மரியாதை (குரு) vs நீண்டகால சிரமம் & தடை (சனி) வைத்து',
      'பிறந்த கிழமையை வைத்து',
    ],
    correctIdx: 1,
    explain: 'புத்தக விதியை மனப்பாடம் செய்யாமல், வாழ்க்கை அனுபவம் மற்றும் குடும்பச் சூழலுடன் இணைத்து ஆய்வு செய்ய வேண்டும்!',
  },
];

const Class2QuizWidget: React.FC = () => {
  const [qIdx, setQIdx] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);

  const current = CLASS2_QUIZ[qIdx];

  const handleSelect = (optIdx: number) => {
    if (selectedOpt !== null) return;
    setSelectedOpt(optIdx);
    setAnsweredCount((c) => c + 1);
    if (optIdx === current.correctIdx) {
      setScore((s) => s + 1);
    }
  };

  const handleNextQ = () => {
    setSelectedOpt(null);
    setQIdx((prev) => (prev + 1) % CLASS2_QUIZ.length);
  };

  const handleReset = () => {
    setQIdx(0);
    setSelectedOpt(null);
    setScore(0);
    setAnsweredCount(0);
  };

  return (
    <div className="rounded-2xl border border-[#DFC99E] bg-[#FBF4E4] p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#7C2D12]">
          <Trophy className="w-4 h-4 text-amber-600" />
          <span>வகுப்பு 2 கேள்வி {qIdx + 1} / {CLASS2_QUIZ.length}</span>
        </span>
        <div className="flex items-center gap-3 text-xs font-semibold text-[#5C4530] tabular-nums">
          <span>மதிப்பெண்: {score} / {answeredCount}</span>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1 text-[11px] text-[#9A3412] hover:underline cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            <span>மீண்டும்</span>
          </button>
        </div>
      </div>

      <p className="text-xs sm:text-[13px] font-bold text-[#2C221B] leading-relaxed">{current.q}</p>

      <div className="space-y-1.5">
        {current.options.map((opt, idx) => {
          const isPicked = selectedOpt === idx;
          const isRight = idx === current.correctIdx;
          let style = 'bg-white text-[#3F2E1E] border-[#DFC99E] hover:bg-amber-50';
          if (selectedOpt !== null) {
            if (isRight) style = 'bg-emerald-700 text-white border-emerald-800';
            else if (isPicked) style = 'bg-rose-700 text-white border-rose-800';
            else style = 'bg-white/60 text-[#7A6144] border-[#E5CFA3]';
          }
          return (
            <button
              key={opt}
              type="button"
              onClick={() => handleSelect(idx)}
              className={`w-full text-left px-3 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer flex items-center justify-between gap-2 ${style}`}
            >
              <span>{opt}</span>
              {selectedOpt !== null && isRight && <CheckCircle2 className="w-4 h-4 shrink-0" />}
              {selectedOpt !== null && isPicked && !isRight && <XCircle className="w-4 h-4 shrink-0" />}
            </button>
          );
        })}
      </div>

      {selectedOpt !== null && (
        <div className="rounded-xl bg-white border border-[#DFC99E] p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <p className="text-xs text-[#3F2E1E] leading-relaxed">{current.explain}</p>
          <button
            type="button"
            onClick={handleNextQ}
            className="px-3 py-1.5 rounded-lg bg-[#9A3412] hover:bg-[#7C2D12] text-white text-xs font-bold shrink-0 cursor-pointer"
          >
            அடுத்த கேள்வி →
          </button>
        </div>
      )}
    </div>
  );
};

/* ── CLASS 3 WIDGETS ─────────────────────────────────────────────────────── */

const BhavaNameCluesWidget: React.FC = () => {
  const [tab, setTab] = useState<'bhava12' | 'bhava9645' | 'stories'>('bhava12');

  return (
    <div className="rounded-2xl border border-[#DFC99E] bg-[#FBF4E4] p-4 space-y-3">
      <div className="flex flex-wrap gap-1.5">
        {[
          { id: 'bhava12', label: '12-ஆம் பாவம்: கொடி·சரம்·மாலை·ஆரத்தி' },
          { id: 'bhava9645', label: '9, 6/2, 4, 5 பாவப் பெயர்கள்' },
          { id: 'stories', label: 'வகுப்புச் சம்பவங்கள் & பரிகார நகைச்சுவை' },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id as typeof tab)}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              tab === item.id
                ? 'bg-[#9A3412] text-white'
                : 'bg-[#EFE4CC] text-[#4E3A27] hover:bg-[#E5D3B3]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {(tab === 'bhava12' || tab === 'bhava9645') && (
        <div className="grid grid-cols-4 grid-rows-4 gap-1.5 max-w-sm mx-auto aspect-square bg-[#E8D8B8] p-1.5 rounded-xl border border-[#CBB182]">
          {SOUTH_INDIAN_RASI.map((cell) => {
            const bhavaNum = getBhavaNumFromLagna(cell.id, 'mesham');
            let style = 'bg-[#FFFBF2] text-[#3F2E1E] border-[#DFC99E]';
            let sub = `${bhavaNum}-ம் வீடு`;

            if (tab === 'bhava12') {
              if (bhavaNum === 12) {
                style = 'bg-[#B45309] text-white border-[#78350F] shadow-sm scale-[1.03]';
                sub = '12 · கொடி/மாலை';
              } else if (bhavaNum === 1) {
                style = 'bg-[#FEF3C7] text-[#78350F] border-[#D97706]';
                sub = '1 · தொடக்கம்';
              } else {
                style = 'bg-[#FFF8EB] text-[#5C4530] border-[#DFC99E]';
              }
            } else {
              if (bhavaNum === 2) {
                style = 'bg-[#B45309] text-white border-[#78350F]';
                sub = '2 · முகம் (சண்)';
              } else if (bhavaNum === 6) {
                style = 'bg-[#B45309] text-white border-[#78350F]';
                sub = '6 · சண்முகம்';
              } else if (bhavaNum === 4) {
                style = 'bg-[#FEF3C7] text-[#78350F] border-[#D97706]';
                sub = '4 · சாரதி';
              } else if (bhavaNum === 5) {
                style = 'bg-[#FEF3C7] text-[#78350F] border-[#D97706]';
                sub = '5 · குழந்தை';
              } else if (bhavaNum === 9) {
                style = 'bg-[#1E3A8A] text-white border-[#172554]';
                sub = '9 · நவநீதன்';
              }
            }

            return (
              <div
                key={cell.id}
                style={{ gridArea: cell.gridArea }}
                className={`rounded-lg p-1 flex flex-col items-center justify-center text-center border ${style}`}
              >
                <span className="text-[11px] font-bold leading-tight tabular-nums">
                  {bhavaNum}. {cell.nameTa}
                </span>
                <span className="text-[9px] font-semibold mt-0.5 leading-tight opacity-90">{sub}</span>
              </div>
            );
          })}

          <div
            style={{ gridArea: '2 / 2 / 4 / 4' }}
            className="rounded-lg bg-[#FFF8EB] border border-dashed border-[#D6BA89] p-2.5 flex flex-col items-center justify-center text-center"
          >
            <p className="text-[11px] font-bold text-[#7C2D12]">
              {tab === 'bhava12'
                ? 'மேஷம் (1) → மீனம் (12) · முழு வட்ட மாலை'
                : '9, 6/2, 4, 5 பாவப் பெயர் இணைப்பு'}
            </p>
            <p className="text-[10px] text-[#5C4530] mt-1 leading-snug">
              {tab === 'bhava12'
                ? '12 ராசிகளும் வட்டமாக இணைந்து மீனத்தில் (12) முடிவதால் கொடி, சரம், மாலை பெயர்கள் அமையும்!'
                : '2 (முகம்) ↔ 6 (ஷண்) = சண்முகம் · 4 = சாரதி · 5 = குழந்தை · 9 = நவநீதன் / நவமணி!'}
            </p>
          </div>
        </div>
      )}

      {tab === 'bhava12' && (
        <div className="rounded-xl bg-white border border-[#DFC99E] p-3.5 space-y-2 text-xs text-[#3F2E1E] leading-relaxed">
          <p className="font-bold text-[#9A3412]">
            12-ஆம் பாவம் & மீனத்தின் காலபுருஷ ரகசியம்:
          </p>
          <p>
            • <strong>கொடி · சரம் · மாலை:</strong> மேஷத்தில் தொடங்கும் ராசி சக்கரம் 12-ஆம் வீடான <strong>மீனத்தில்</strong> முடிவதால் (வட்டத்தின் முடிவு), 12 ராசிகளும் ஒன்றாக இணைந்து <strong>மலர்கொடி, பூங்கொடி, சரம், மாலை</strong> போலத் தோற்றம் தரும்!
          </p>
          <p>
            • <strong>ஆரத்தி & ஆராதனா:</strong> நெருப்பைக் காட்டி வழிபடுவதால் நெருப்பு + &ldquo;தீ&rdquo; ஒலி = <strong>செவ்வாய்</strong> + 12-ஆம் பாவம்.
          </p>
          <p>
            • <strong>மந்திரா:</strong> தனியாக அமர்ந்து செய்யும் மந்திர உபாசனை = <strong>குரு</strong> + 12-ஆம் பாவ ஜபம்/தியானம். <strong>பன்னீர், கை, பெருமாள்</strong> போன்றவையும் 12-இல் பொருந்தின!
          </p>
        </div>
      )}

      {tab === 'bhava9645' && (
        <div className="rounded-xl bg-white border border-[#DFC99E] p-3.5 space-y-2 text-xs text-[#3F2E1E] leading-relaxed">
          <p className="font-bold text-[#1E3A8A]">
            பாவங்களும் கிரகங்களும் இணைந்து தரும் பெயர்கள்:
          </p>
          <p>
            • <strong>நவநீதன்:</strong> &ldquo;நவம்&rdquo; = 9! 9-ஆம் அதிபதி அல்லது 9-ல் <strong>புதன்</strong> (பெருமாள் பெயர்) இருப்பின் வரலாம்.
          </p>
          <p>
            • <strong>சண்முகம் / ஆறுமுகம்:</strong> முகம் = <strong>2-ஆம் பாவம்</strong>; &ldquo;ஷண்&rdquo; = <strong>6</strong>! 6-ஆம் அதிபதி 2-இல் அல்லது 2-ஆம் அதிபதி 6-இல் இருந்தால் வரலாம்.
          </p>
          <p>
            • <strong>நவமணி:</strong> பையனின் 9-ஆம் வீட்டில் <strong>செவ்வாய் + சனி</strong> (&ldquo;மணி&rdquo;) இருந்தால் காதலி பெயர் &ldquo;நவமணி&rdquo;!
          </p>
          <p>
            • <strong>சாரதி & குழந்தை:</strong> <strong>சாரதி</strong> = தேரோட்டி/வாகனம் (4-ஆம் பாவம்); <strong>குழந்தை</strong> = குரு காரகம் + 5-ஆம் பாவம்!
          </p>
        </div>
      )}

      {tab === 'stories' && (
        <div className="rounded-xl bg-white border border-[#DFC99E] p-3.5 space-y-2 text-xs text-[#3F2E1E] leading-relaxed">
          <p className="font-bold text-[#047857]">
            உண்மை வெளிவரும் கதைகளும் போலிப் பரிகார நகைச்சுவையும்:
          </p>
          <p>
            • <strong>சிம்மம் ரங்கநாதன் & லீக் வீடியோ:</strong> ALP ஆசிரியருக்குப் பதில் செக்ரட்டரி அம்மா வகுப்புக்கு வந்ததும் சட்டையின்றி கேமரா ஆன் ஆகிச் சிக்கியது; வகுப்பை ரெக்கார்ட் செய்தவர் தவறுதலாக நம்ம குரூப்பிலேயே அனுப்பியது — <strong>நம் கிரகம் பலமாக இருந்தால் மறைக்கப்பட்ட உண்மை தானே வெளிவரும்!</strong>
          </p>
          <p>
            • <strong>சிரிப்பு பரிகாரங்கள்:</strong> &ldquo;ஆற்றைத் தாண்டினால் 7 (கல்யாணம்) வரும் — தவறி 8 வந்தால் ஆயுள்/கடன்!&rdquo; &amp; கணவன்–மனைவி சண்டைக்கு <strong>Feviquick + பாக்கெட் திருக்குறள்</strong>! (&ldquo;பெயரியல் ஜோதிடம்னு பேர் மட்டும்தான் வச்சிருக்காங்க — உண்மை இங்கதான் வரும்!&rdquo;)
          </p>
        </div>
      )}
    </div>
  );
};

interface RahuKetuClue {
  titleTa: string;
  planetTa: string;
  category: 'rahu' | 'dargah' | 'ketu' | 'debate';
  detailTa: string;
}

const RAHU_KETU_CLUES: RahuKetuClue[] = [
  {
    titleTa: 'ராகுல் / நாகராஜன் / வாசுகி / சேஷாயி / சேஷாத்ரி',
    planetTa: 'ராகு (பாம்பு & பெயர்கள்)',
    category: 'rahu',
    detailTa: 'ராகுல் = ராகு (அல்லது "Rock"/பாறை அடிப்படையில் செவ்வாய்). பாம்புப் பெயர்கள்: நாகராஜன், நாகராணி, வாசுதேவன், வாசுகி; ஐயங்கார் பெயர்கள்: சேஷாயி, சேஷசாயி, சேஷன், சேஷாத்ரி!',
  },
  {
    titleTa: 'துர்க்கை · வெக்காளி அம்மன் · வனபத்திர காளி',
    planetTa: 'ராகு + சூரியன்/சந்திரன்/செவ்வாய்/சனி',
    category: 'rahu',
    detailTa: 'துர்க்கை = ராகு அல்லது செவ்வாய்+ராகு. வெக்காளி = சூரியன்(வெக்கை)+ராகு(காளி)+சந்திரன். வனபத்திர காளி = சனி(வனம்)+செவ்வாய்(வீரம்/பத்ரம்)+ராகு (அல்லது சனி+ராகு)!',
  },
  {
    titleTa: 'மாயாவதி / மாயவன் / சாயாதேவி (vs சாய் = சனி!)',
    planetTa: 'மாயை–சாயா (ராகு) vs சாய் (சனி)',
    category: 'rahu',
    detailTa: 'மாயை/நிழல் கிரகம் ராகு என்பதால் மாயாவதி, மாயவன், மாயத்தேவன், சாயாதேவி வரும். எச்சரிக்கை: "சாய்" (Sai) என்பது சனியின் பெயர் — சாயாதேவி வேறு, சாய் வேறு!',
  },
  {
    titleTa: 'இஸ்லாமியர் · தர்கா · விராலிமலை 7-பவுன் நகை வழக்கு',
    planetTa: 'ராகு = முஸ்லிம் பெயர்கள் & தர்கா',
    category: 'dargah',
    detailTa: 'நண்பர் ஸ்ரீகாந்தின் மனைவி (போலீஸ் இன்ஸ்பெக்டர்) வழக்கில், விராலிமலைப் பாட்டி தாக்கப்பட்டு 6–7 பவுன் நகை கொள்ளை போனபோது துப்பே இல்லை; குருவின் பிரசன்னத்தில் "தர்கா அருகே பாருங்கள்" என்றதும் தர்கா CCTV-யில் திருடன் சிக்கி 2 நாளில் கைது!',
  },
  {
    titleTa: 'ஞானேஸ்வர் · விக்னேஷ் · போகர் · அகத்தியன் · மோட்சா · முக்தீஸ்வர்',
    planetTa: 'கேது (ஞானம், விநாயகர், சித்தர், முக்தி)',
    category: 'ketu',
    detailTa: 'ஞானகாரகன் (ஞானேஸ்வர், ஞானரதம், ஞானசேகரன்), விநாயகர் (விக்னேஷ், கணேஷ், கணபதி ஐயர்), சித்தர்கள் (நண்பர் போகர், இயக்குநர் அகத்தியன்), மோட்சம்/முக்தி (மோட்சா, முக்தீஸ்வர்), மற்றும் ஒரே பாம்பு சுற்றிய நிர்வாண நாக தெய்வம்!',
  },
  {
    titleTa: 'பிரபு · ஜெயசந்திரன் · சாந்தா (கிறிஸ்தவர்) & ஆங்கிலப் பெயர்கள்',
    planetTa: 'கேது = கிறிஸ்தவர்கள்',
    category: 'ketu',
    detailTa: 'கிறிஸ்தவர் பெயர்களும் பல சமயம் இந்துப் பெயர்களாகவே இருக்கும் (உ.ம்: குருவின் நண்பர் பிரபு, தந்தை ஜெயசந்திரன், தாய் சாந்தா); கண்டுபிடிக்க முடியாத ஆங்கில வார்த்தை பெயர்களையும் கேதுவில் எடுக்கலாம்!',
  },
  {
    titleTa: 'லட்சுமணன் – சீதா – ராமர் விவாதம் & கார்த்திக் சார் பார்வை',
    planetTa: 'தனுசு–மிதுனம் vs ஆதிசேஷன் (ராகு)',
    category: 'debate',
    detailTa: 'கோதண்ட ராமர் வீடு தனுசு; நேரெதிர் வீடு மிதுனம் — எனவே ராமர்/சீதா/லட்சுமணன் தனுசு–மிதுனம்! கார்த்திக் சார் லட்சுமணனை ஆதிசேஷன் (பாம்பு = ராகு) என்றார்; "லட்சுமி" வேறு, "லட்சுமணன்" வேறு என குரு தெளிவுபடுத்துகிறார்!',
  },
];

const RahuKetuNamesWidget: React.FC = () => {
  const [filter, setFilter] = useState<'all' | 'rahu' | 'dargah' | 'ketu' | 'debate'>('all');
  const [selectedIdx, setSelectedIdx] = useState(0);

  const visible =
    filter === 'all'
      ? RAHU_KETU_CLUES
      : RAHU_KETU_CLUES.filter((c) => c.category === filter);
  const current = visible[selectedIdx] ?? visible[0];

  return (
    <div className="rounded-2xl border border-[#DFC99E] bg-[#FBF4E4] p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-bold text-[#7C2D12]">
          ராகு & கேது பெயர்கள், தர்கா துப்பு & நுட்ப விவாதங்கள்:
        </p>
        <div className="flex flex-wrap gap-1">
          {[
            { id: 'all', label: 'அனைத்தும்' },
            { id: 'rahu', label: 'ராகு & காளி' },
            { id: 'dargah', label: 'விராலிமலை தர்கா' },
            { id: 'ketu', label: 'கேது & சித்தர்' },
            { id: 'debate', label: 'லட்சுமணன் விவாதம்' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setFilter(tab.id as typeof filter);
                setSelectedIdx(0);
              }}
              className={`px-2 py-1 rounded-md text-[11px] font-semibold cursor-pointer transition-colors ${
                filter === tab.id
                  ? 'bg-[#7C2D12] text-white'
                  : 'bg-[#EFE4CC] text-[#4E3A27] hover:bg-[#E5D3B3]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {visible.map((item, idx) => {
          const isSelected = current?.titleTa === item.titleTa;
          return (
            <button
              key={item.titleTa}
              type="button"
              onClick={() => setSelectedIdx(idx)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer text-left ${
                isSelected
                  ? 'bg-[#9A3412] text-white border-[#7C2D12]'
                  : 'bg-white text-[#4A3723] border-[#DFC99E] hover:bg-amber-50'
              }`}
            >
              {item.titleTa}
            </button>
          );
        })}
      </div>

      {current?.category === 'debate' && (
        <div className="grid grid-cols-4 grid-rows-4 gap-1.5 max-w-sm mx-auto aspect-square bg-[#E8D8B8] p-1.5 rounded-xl border border-[#CBB182]">
          {SOUTH_INDIAN_RASI.map((cell) => {
            const isDhanusu = cell.id === 'dhanusu';
            const isMithunam = cell.id === 'mithunam';
            return (
              <div
                key={cell.id}
                style={{ gridArea: cell.gridArea }}
                className={`rounded-lg p-1 flex flex-col items-center justify-center text-center border ${
                  isDhanusu
                    ? 'bg-[#B45309] text-white border-[#78350F] shadow-sm scale-[1.03]'
                    : isMithunam
                    ? 'bg-[#1E3A8A] text-white border-[#172554] shadow-sm scale-[1.03]'
                    : 'bg-[#FFFBF2] text-[#3F2E1E] border-[#DFC99E]'
                }`}
              >
                <span className="text-[11px] font-bold leading-tight">{cell.nameTa}</span>
                {isDhanusu && <span className="text-[9px] font-semibold mt-0.5 leading-tight">கோதண்ட ராமர்</span>}
                {isMithunam && <span className="text-[9px] font-semibold mt-0.5 leading-tight">நேரெதிர் 7-ம் வீடு</span>}
              </div>
            );
          })}
          <div
            style={{ gridArea: '2 / 2 / 4 / 4' }}
            className="rounded-lg bg-[#FFF8EB] border border-dashed border-[#D6BA89] p-2.5 flex flex-col items-center justify-center text-center"
          >
            <p className="text-[11px] font-bold text-[#7C2D12]">தனுசு ↔ மிதுனம்</p>
            <p className="text-[10px] text-[#5C4530] mt-1 leading-snug">
              கோதண்ட ராமர் (தனுசு) நேரெதிர் 7-ம் வீடான மிதுனத்தைப் பார்ப்பதால் ராமர்–சீதா–லட்சுமணன் இணைகிறார்கள்!
            </p>
          </div>
        </div>
      )}

      {current && (
        <div className="rounded-xl bg-white border border-[#DFC99E] p-3.5 space-y-1">
          <p className="text-xs text-[#7C5F3B]">
            தொடர்பு: <strong className="text-[#9A3412]">{current.planetTa}</strong>
          </p>
          <p className="text-xs text-[#4A3723] leading-relaxed">{current.detailTa}</p>
        </div>
      )}
    </div>
  );
};

const PLANET_LANGUAGES: { planet: string; language: string; reason: string }[] = [
  { planet: 'சூரியன்', language: 'இந்தி', reason: 'மத்திய அரசு / இந்தியாவின் பரவலான தலைமை மொழி' },
  { planet: 'சந்திரன்', language: 'தமிழ் (தாய்மொழி)', reason: 'சந்திரன் தாய் கிரகம் — அவரவர் தாய்மொழி' },
  { planet: 'செவ்வாய்', language: 'மலையாளம்', reason: 'மலையகம் / மலைப்பிரதேசமான கேரளா' },
  { planet: 'புதன்', language: 'சித்திர எழுத்துக்கள் (சைனீஸ்)', reason: 'ஓவியம்/படம் போல வரையப்படும் எழுத்து வடிவம்' },
  { planet: 'குரு', language: 'தெலுங்கு', reason: '"சுந்தரத் தெலுங்கு" — சுந்தரம் = குரு' },
  { planet: 'சுக்கிரன்', language: 'நவீன மொழிகள் (சௌராஷ்டிரா போன்றவை)', reason: 'புதுப்புது கலப்பு & நவீன மொழிகள்' },
  { planet: 'சனி', language: 'கன்னடம்', reason: 'வசந்தன் ஐயா கூறிய நகைச்சுவை நடைமுறை அடையாளம் ("சுத்த கர்நாடகா")' },
  { planet: 'ராகு', language: 'உருது', reason: 'இஸ்லாமியர் & தர்கா தொடர்பான மொழி' },
  { planet: 'கேது', language: 'ஆங்கிலம் & தேவ பாஷை (சமஸ்கிருதம்)', reason: 'ஆங்கிலேயர்/கிறிஸ்தவர் & மந்திர சமஸ்கிருதம் (மந்திரம்=குரு மட்டுமல்ல!)' },
];

const VakyamVsThirukkanidhamWidget: React.FC = () => {
  const [tab, setTab] = useState<'vijayawada' | 'subramani' | 'languages'>('vijayawada');
  const [softwareMode, setSoftwareMode] = useState<'vakyam' | 'thirukkanidham'>('vakyam');

  return (
    <div className="rounded-2xl border border-[#DFC99E] bg-[#FBF4E4] p-4 space-y-3">
      <div className="flex flex-wrap gap-1.5">
        {[
          { id: 'vijayawada', label: '25-12-1941 விஜயவாடா ஒப்பீடு' },
          { id: 'subramani', label: '2 சாப்ட்வேர் & சுப்பிரமணி சோதனை' },
          { id: 'languages', label: '9 கிரக மொழிகள் & குஜராத் ரகசியம்' },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id as typeof tab)}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              tab === item.id
                ? 'bg-[#1E3A8A] text-white'
                : 'bg-[#EFE4CC] text-[#4E3A27] hover:bg-[#E5D3B3]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === 'vijayawada' && (
        <div className="space-y-3">
          <div className="grid grid-cols-4 grid-rows-4 gap-1.5 max-w-sm mx-auto aspect-square bg-[#E8D8B8] p-1.5 rounded-xl border border-[#CBB182]">
            {SOUTH_INDIAN_RASI.map((cell) => {
              const isKadagam = cell.id === 'kadagam';
              const isKumbam = cell.id === 'kumbam';
              const isMeenam = cell.id === 'meenam';
              return (
                <div
                  key={cell.id}
                  style={{ gridArea: cell.gridArea }}
                  className={`rounded-lg p-1 flex flex-col items-center justify-center text-center border ${
                    isKadagam
                      ? 'bg-[#B45309] text-white border-[#78350F] shadow-sm scale-[1.03]'
                      : isKumbam
                      ? 'bg-[#FEF3C7] text-[#78350F] border-[#D97706]'
                      : isMeenam
                      ? 'bg-[#1E3A8A] text-white border-[#172554]'
                      : 'bg-[#FFFBF2] text-[#3F2E1E] border-[#DFC99E]'
                  }`}
                >
                  <span className="text-[11px] font-bold leading-tight">{cell.nameTa}</span>
                  {isKadagam && <span className="text-[9px] font-semibold mt-0.5 leading-tight">லக்னம்</span>}
                  {isKumbam && <span className="text-[9px] font-semibold mt-0.5 leading-tight">சனி (மார்ச் 3 வரை)</span>}
                  {isMeenam && <span className="text-[9px] font-semibold mt-0.5 leading-tight">பெயர்ச்சி · 9</span>}
                </div>
              );
            })}
            <div
              style={{ gridArea: '2 / 2 / 4 / 4' }}
              className="rounded-lg bg-[#FFF8EB] border border-dashed border-[#D6BA89] p-2.5 flex flex-col items-center justify-center text-center"
            >
              <p className="text-[11px] font-bold text-[#1E3A8A]">25-12-1941 · கடக லக்னம்</p>
              <p className="text-[10px] text-[#5C4530] mt-1 leading-snug">
                வாக்கியத்தில் மார்ச் 3 வரை சனி கும்பத்திலேயே இருப்பார்; அதன் பிறகே மீனம் (9-ம் வீடு) செல்வார்!
              </p>
            </div>
          </div>

          <div className="rounded-xl bg-white border border-[#DFC99E] p-3.5 space-y-2 text-xs text-[#3F2E1E] leading-relaxed">
            <p className="font-bold text-[#1E3A8A]">
              நேரடி வகுப்புச் சோதனை: 25-12-1941 · இரவு 8:30 PM · விஜயவாடா (கடக லக்னம்)
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div className="rounded-lg bg-[#FEF3C7]/60 border border-[#E5CFA3] p-2.5">
                <p className="font-bold text-[#9A3412]">வாக்கியம் (Vakyam)</p>
                <p>நட்சத்திரம்: பூரட்டாதி 3-ஆம் பாதம்</p>
                <p>சனி பெயர்ச்சி: மார்ச் 3 வரை கும்ப பலன் → பிறகே மீனம்!</p>
              </div>
              <div className="rounded-lg bg-[#EFF6FF] border border-[#BFDBFE] p-2.5">
                <p className="font-bold text-[#1E3A8A]">திருக்கணிதம் (1941 vs 1942)</p>
                <p>நட்சத்திரம்: உத்திரட்டாதி 3 (1942 தவறில் பூசம் 3)</p>
                <p>சனி இருப்பு: 6 வரு 0 மா 17 நா · ராகு தசை கேது புக்தி!</p>
              </div>
            </div>
            <p>
              • <strong>24 மணி நேர வித்தியாசம் & 2–3 வருட இருப்பு மாற்றம்:</strong> குருவின் மனைவி ஜாதகத்திலேயே 2 வருடம் 8 மாதம் வித்தியாசம்; ஒரு மாணவருக்கு உத்திரட்டாதியிலிருந்து புனர்பூசத்திற்கே மாறியது!
            </p>
          </div>
        </div>
      )}

      {tab === 'subramani' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <span className="text-xs font-bold text-[#7C2D12]">
              கட்டத்தில் &ldquo;சுப்பிரமணி&rdquo; பெயர் சோதனை:
            </span>
            <div className="flex items-center gap-1 p-1 bg-[#EFE4CC] rounded-lg">
              <button
                type="button"
                onClick={() => setSoftwareMode('vakyam')}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md cursor-pointer transition-colors ${
                  softwareMode === 'vakyam' ? 'bg-[#047857] text-white' : 'text-[#4B3826]'
                }`}
              >
                வாக்கியம் (பொருந்தும் ✓)
              </button>
              <button
                type="button"
                onClick={() => setSoftwareMode('thirukkanidham')}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md cursor-pointer transition-colors ${
                  softwareMode === 'thirukkanidham' ? 'bg-[#9A3412] text-white' : 'text-[#4B3826]'
                }`}
              >
                திருக்கணிதம் (பிரிவு)
              </button>
            </div>
          </div>

          <div className="grid grid-cols-4 grid-rows-4 gap-1.5 max-w-sm mx-auto aspect-square bg-[#E8D8B8] p-1.5 rounded-xl border border-[#CBB182]">
            {SOUTH_INDIAN_RASI.map((cell) => {
              const bhavaNum = getBhavaNumFromLagna(cell.id, 'kadagam');
              let style = 'bg-[#FFFBF2] text-[#3F2E1E] border-[#DFC99E]';
              let badge = `${bhavaNum}`;

              if (bhavaNum === 1) {
                style = 'bg-[#B45309] text-white border-[#78350F]';
                badge = '1 · லக்னம்';
              } else if (softwareMode === 'vakyam' && bhavaNum === 9) {
                style = 'bg-[#047857] text-white border-[#065F46] shadow-sm scale-[1.03]';
                badge = '9 · செவ்+சனி ✓';
              } else if (softwareMode === 'thirukkanidham' && bhavaNum === 9) {
                style = 'bg-[#1E3A8A] text-white border-[#172554]';
                badge = '9 · சனி மட்டும்';
              } else if (softwareMode === 'thirukkanidham' && bhavaNum === 10) {
                style = 'bg-[#D97706] text-white border-[#92400E]';
                badge = '10 · செவ்வாய்';
              }

              return (
                <div
                  key={cell.id}
                  style={{ gridArea: cell.gridArea }}
                  className={`rounded-lg p-1 flex flex-col items-center justify-center text-center border transition-all ${style}`}
                >
                  <span className="text-[11px] font-bold leading-tight">{cell.nameTa}</span>
                  <span className="text-[9px] font-semibold mt-0.5 leading-tight opacity-90">{badge}</span>
                </div>
              );
            })}
            <div
              style={{ gridArea: '2 / 2 / 4 / 4' }}
              className="rounded-lg bg-[#FFF8EB] border border-dashed border-[#D6BA89] p-2.5 flex flex-col items-center justify-center text-center"
            >
              <p className="text-[11px] font-bold text-[#7C2D12]">
                {softwareMode === 'vakyam' ? 'வாக்கியம்: 9-ல் செவ்வாய் + சனி' : 'திருக்கணிதம்: 9-ல் சனி · 10-ல் செவ்'}
              </p>
              <p className="text-[10px] text-[#5C4530] mt-1 leading-snug">
                {softwareMode === 'vakyam'
                  ? 'தந்தை ஸ்தானத்தில் (9) செவ்வாய் + சனி இணைவதால் அப்பா பெயர் "சுப்பிரமணி" சரியாகப் பொருந்துகிறது!'
                  : 'செவ்வாயும் சனியும் 9 & 10 எனப் பிரிந்தால், நிஜ பெயர் பொருந்தும் கட்டத்தையே எடுக்க வேண்டும்!'}
              </p>
            </div>
          </div>

          <div className="rounded-xl bg-white border border-[#DFC99E] p-3.5 space-y-2 text-xs text-[#3F2E1E] leading-relaxed">
            <p className="font-bold text-[#9A3412]">
              திருக்கணிதம் இலவசம் vs வாக்கியம் பணம் · எதை எடுப்பது?
            </p>
            <p>
              • <strong>பஞ்சாங்க அரசியல்:</strong> பதிப்பகக் காப்புரிமை (Copyright) வழக்கைத் தவிர்க்க 13°→14°→12°, 4:32→4:37 என மாற்றி &ldquo;சதீஷ் லகிரி / ராதா&rdquo; எனப் பெயரிடுகிறார்கள்!
            </p>
            <p>
              • <strong>தந்தை &ldquo;சுப்பிரமணி&rdquo; சோதனை:</strong> 9-ஆம் வீட்டில் செவ்வாய்+சனி (&ldquo;மணி&rdquo; → சுப்பிரமணி) வர வேண்டும். வாக்கியத்தில் 9-இல் இணைந்து, திருக்கணிதத்தில் 9-சனி 10-செவ்வாய் எனப் பிரிந்தால் <strong>அப்பா பெயருக்குப் பொருந்தும் சாப்ட்வேரையே எடுங்கள்</strong> — இரண்டு சாப்ட்வேரும் வைத்திருக்க வேண்டும்!
            </p>
            <p>
              • <strong>தசாபுத்தி ஏன் வேண்டாம்?</strong> வசந்தன் ஐயா 8 ஆண்டுகள் (17 பேட்ச்) தசை பார்க்கவே இல்லை; &ldquo;யோக தசை / அவயோக தசை&rdquo; என்பதெல்லாம் வெறும் வாதமே — பலன் சரியாகச் சொன்னால் குருவின் <strong>50%+ கிளையண்ட்கள் Repeaters!</strong>
            </p>
          </div>
        </div>
      )}

      {tab === 'languages' && (
        <div className="space-y-2">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
            {PLANET_LANGUAGES.map((item) => (
              <div
                key={item.planet}
                className="rounded-lg bg-white border border-[#DFC99E] p-2 text-[11px] leading-snug"
              >
                <p className="font-bold text-[#9A3412]">
                  {item.planet} → <span className="text-[#1E3A8A]">{item.language}</span>
                </p>
                <p className="text-[#5C4530] mt-0.5">{item.reason}</p>
              </div>
            ))}
          </div>
          <div className="rounded-lg bg-white border border-[#DFC99E] p-2.5 text-xs text-[#3F2E1E]">
            <strong>வசந்தன் ஐயாவின் &ldquo;குஜராத்&rdquo; சூத்திரம்:</strong> <strong>குஜன்</strong> (செவ்வாய்) + <strong>ராத்திரி</strong> (சனி → &ldquo;ரா&rdquo; எடுத்து) = <strong>குஜராத்</strong> (செவ்வாய் + சனி இணைவு)!
          </div>
        </div>
      )}
    </div>
  );
};

const CLASS3_QUIZ: QuizQuestion[] = [
  {
    q: 'காலபுருஷ தத்துவப்படி 12-ஆம் பாவம் / மீனம் ஏன் "கொடி", "சரம்", "மாலை" என்ற பெயர்களைத் தருகிறது?',
    options: [
      'மீனம் ஒரு வட்டத்தின் தொடக்கம் என்பதால்',
      'மேஷம் முதல் மீனம் வரை 12 ராசிகள் இணைந்து வட்டத்தின் முடிவான மாலை போல் அமைவதால்',
      'சூரியன் உச்சமாவதால்',
    ],
    correctIdx: 1,
    explain: '12-ஆம் இடம் ஒரு சுற்றின் முடிவு; மேஷம் முதல் மீனம் வரை 12 ராசிகளையும் இணைத்தால் கழுத்து மாலை/கொடி/சரம் போல முழுச் சுற்றாகத் தோன்றும்!',
  },
  {
    q: '"ஆறுமுகம்" அல்லது "சண்முகம்" என்ற பெயர் எந்த இரு பாவங்களின் தொடர்பால் உருவாகிறது?',
    options: [
      '2-ஆம் பாவம் (முகம்) & 6-ஆம் பாவம் ("ஷண்"=6)',
      '1-ஆம் பாவம் & 12-ஆம் பாவம்',
      '5-ஆம் பாவம் & 9-ஆம் பாவம்',
    ],
    correctIdx: 0,
    explain: 'முகம் = 2-ஆம் பாவம், "ஷண்" = 6! 6-ஆம் அதிபதி 2-இலும் அல்லது 2-ஆம் அதிபதி 6-இலும் இருந்தால் சண்முகம்/ஆறுமுகம் பெயர் வரலாம்!',
  },
  {
    q: 'ஒரு பையனின் 9-ஆம் வீட்டில் செவ்வாய் + சனி இருந்தால் அவனது காதலியின் பெயர் "நவமணி" என எவ்வாறு பொருந்துகிறது?',
    options: [
      'நவம் = 9-ஆம் பாவம் · மணி = செவ்வாய் + சனி சேர்க்கை',
      'நவம் = புதன் · மணி = சுக்கிரன்',
      '9-ஆம் வீடு = சந்திரன்',
    ],
    correctIdx: 0,
    explain: 'போன வகுப்பில் கற்றது போல செவ்வாய் + சனி = "மணி", "நவம்" = 9-ஆம் பாவம் — பாவமும் கிரக சேர்க்கையும் இணைந்த அழகிய உதாரணம்!',
  },
  {
    q: '"வெக்காளி அம்மன்" மற்றும் "சாய்" (Sai) ஆகிய பெயர்களில் உள்ள கிரக நுட்பம் எது?',
    options: [
      'வெக்காளி = புதன் மட்டுமே · சாய் = ராகு',
      'வெக்காளி = சூரியன்(வெக்கை)+ராகு(காளி)+சந்திரன் · சாய் = சனி (சாயாதேவி மட்டுமே ராகு!)',
      'இரண்டுமே குருவின் பெயர்கள்',
    ],
    correctIdx: 1,
    explain: 'சாயாதேவி = சாயா கிரகமான ராகு; ஆனால் "சாய்" என்பது சனியின் பெயர்! வெக்காளி அம்மன் = சூரியன்(வெக்கை)+ராகு+சந்திரன்.',
  },
  {
    q: 'விராலிமலை 7-பவுன் நகைக் கொள்ளை வழக்கில் குருவின் பிரசன்னம் எந்த இடத்தின் CCTV மூலம் திருடனைப் பிடிக்க உதவியது?',
    options: [
      'ரயில் நிலையம்',
      'பக்கத்தில் இருந்த தர்கா (ராகு = இஸ்லாமிய வழிபாட்டுத் தலம்)',
      'அரசு மருத்துவமனை',
    ],
    correctIdx: 1,
    explain: 'போலீஸ் இன்ஸ்பெக்டர் வழக்கில் தர்கா அருகே பார்க்கச் சொன்னதும் தர்கா CCTV-யில் முகம் பதிவாகி 2 நாளில் குற்றவாளி சிக்கினார்!',
  },
  {
    q: 'வசந்தன் ஐயா பெயரில் வெளியான 12 புத்தகங்களில் "பின்னோக்கிய 3, 6 ராகு–கேது பார்வை" பற்றி குரு என்ன உண்மை சொன்னார்?',
    options: [
      'வசந்தன் ஐயா ராகு–கேது பார்வைக்கு முக்கியத்துவம் தந்ததே இல்லை; மரணத்திற்குப் பின் காப்பி பேஸ்ட் செய்து தொகுத்தவை',
      'அனைத்தும் வசந்தன் ஐயா கையால் எழுதியவை',
      'கேதுவுக்கு 7 பார்வை உண்டு',
    ],
    correctIdx: 0,
    explain: 'கோயம்புத்தூர் ஜாமக்கோல் ஆரிடம் ஆசிரியரின் பக்கம் 30–75 வரை காப்பியடிக்கப்பட்டு "நன்றி" ஸ்டிக்கர் ஒட்டப்பட்ட சம்பவத்தையும் குரு விவரித்தார்!',
  },
  {
    q: 'வாக்கியம் vs திருக்கணிதம் முரண்படும்போது (எ.கா: தந்தை "சுப்பிரமணி" — 9-இல் செவ்வாய்+சனி), எதைத் தேர்ந்தெடுக்க வேண்டும்?',
    options: [
      'திருக்கணிதம் இலவசம் என்பதால் எப்போதும் அதையே எடுக்க வேண்டும்',
      'இரு சாப்ட்வேர்களையும் வைத்து, நிஜ பெயர்/நிகழ்வு ("சுப்பிரமணி") பொருந்தும் கட்டத்தையே எடுக்க வேண்டும்',
      'பெயரை மாற்றச் சொல்ல வேண்டும்',
    ],
    correctIdx: 1,
    explain: '25-12-1941 விஜயவாடா ஜாதகத்தில் 24 மணி நட்சத்திர வித்தியாசமும் 2–3 வருட தசை மாற்றமும் வந்தது; எனவே பெயர்/உண்மையோடு பொருந்தும் சாப்ட்வேரே சரி!',
  },
  {
    q: 'மொழிகள் பட்டியலில் சித்திர எழுத்து (சைனீஸ்) & தேவ பாஷை (சமஸ்கிருதம்) எந்த கிரகங்கள்?',
    options: [
      'சித்திர எழுத்து = புதன் · தேவ பாஷை = கேது',
      'சித்திர எழுத்து = சுக்கிரன் · தேவ பாஷை = சூரியன்',
      'இரண்டுமே குரு',
    ],
    correctIdx: 0,
    explain: 'புதன் = படம்/சித்திர எழுத்து (சைனீஸ்); சுக்கிரன் = சௌராஷ்டிரா போன்ற நவீன மொழிகள்; கேது = ஆங்கிலம் & தேவ பாஷை (சமஸ்கிருதம்)!',
  },
];

const Class3QuizWidget: React.FC = () => {
  const [qIdx, setQIdx] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);

  const current = CLASS3_QUIZ[qIdx];

  const handleSelect = (optIdx: number) => {
    if (selectedOpt !== null) return;
    setSelectedOpt(optIdx);
    setAnsweredCount((c) => c + 1);
    if (optIdx === current.correctIdx) {
      setScore((s) => s + 1);
    }
  };

  const handleNextQ = () => {
    setSelectedOpt(null);
    setQIdx((prev) => (prev + 1) % CLASS3_QUIZ.length);
  };

  const handleReset = () => {
    setQIdx(0);
    setSelectedOpt(null);
    setScore(0);
    setAnsweredCount(0);
  };

  return (
    <div className="rounded-2xl border border-[#DFC99E] bg-[#FBF4E4] p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#7C2D12]">
          <Trophy className="w-4 h-4 text-amber-600" />
          <span>வகுப்பு 3 கேள்வி {qIdx + 1} / {CLASS3_QUIZ.length}</span>
        </span>
        <div className="flex items-center gap-3 text-xs font-semibold text-[#5C4530] tabular-nums">
          <span>மதிப்பெண்: {score} / {answeredCount}</span>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1 text-[11px] text-[#9A3412] hover:underline cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            <span>மீண்டும்</span>
          </button>
        </div>
      </div>

      <p className="text-xs sm:text-[13px] font-bold text-[#2C221B] leading-relaxed">{current.q}</p>

      <div className="space-y-1.5">
        {current.options.map((opt, idx) => {
          const isPicked = selectedOpt === idx;
          const isRight = idx === current.correctIdx;
          let style = 'bg-white text-[#3F2E1E] border-[#DFC99E] hover:bg-amber-50';
          if (selectedOpt !== null) {
            if (isRight) style = 'bg-emerald-700 text-white border-emerald-800';
            else if (isPicked) style = 'bg-rose-700 text-white border-rose-800';
            else style = 'bg-white/60 text-[#7A6144] border-[#E5CFA3]';
          }
          return (
            <button
              key={opt}
              type="button"
              onClick={() => handleSelect(idx)}
              className={`w-full text-left px-3 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer flex items-center justify-between gap-2 ${style}`}
            >
              <span>{opt}</span>
              {selectedOpt !== null && isRight && <CheckCircle2 className="w-4 h-4 shrink-0" />}
              {selectedOpt !== null && isPicked && !isRight && <XCircle className="w-4 h-4 shrink-0" />}
            </button>
          );
        })}
      </div>

      {selectedOpt !== null && (
        <div className="rounded-xl bg-white border border-[#DFC99E] p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <p className="text-xs text-[#3F2E1E] leading-relaxed">{current.explain}</p>
          <button
            type="button"
            onClick={handleNextQ}
            className="px-3 py-1.5 rounded-lg bg-[#9A3412] hover:bg-[#7C2D12] text-white text-xs font-bold shrink-0 cursor-pointer"
          >
            அடுத்த கேள்வி →
          </button>
        </div>
      )}
    </div>
  );
};

export const StoryWidget: React.FC<{ widget: InteractiveWidgetId }> = ({ widget }) => {
  switch (widget) {
    case 'rasi-ownership':
      return <RasiOwnershipWidget />;
    case 'saturn-transit-overlap':
    case 'narrow-lane':
      return <SaturnTransitWidget />;
    case 'planetary-bottles':
      return <PlanetaryBottlesWidget />;
    case 'rahu-ketu-axis':
      return <RahuKetuAxisWidget />;
    case 'seven-murugans':
      return <SevenMuruganWidget />;
    case 'name-planet-explorer':
      return <NamePlanetExplorerWidget />;
    case 'class1-quiz':
      return <Class1QuizWidget />;
    case 'sani-lagna-lens':
      return <SaniLagnaLensWidget />;
    case 'bhava-12-wheel':
      return <Bhava12WheelWidget />;
    case 'class2-planet-decoder':
      return <Class2PlanetDecoderWidget />;
    case 'class2-quiz':
      return <Class2QuizWidget />;
    case 'bhava-name-clues':
      return <BhavaNameCluesWidget />;
    case 'rahu-ketu-names':
      return <RahuKetuNamesWidget />;
    case 'vakyam-vs-thirukkanidham':
      return <VakyamVsThirukkanidhamWidget />;
    case 'class3-quiz':
      return <Class3QuizWidget />;
    default:
      return null;
  }
};
