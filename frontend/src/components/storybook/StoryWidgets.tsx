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
    default:
      return null;
  }
};
