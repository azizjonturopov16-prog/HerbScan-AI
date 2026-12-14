import { useState } from 'react';
import { Sprout } from 'lucide-react';
import type { MedicinalPlant, PlantPlateVariant } from '../types/plant.ts';

interface PlantVisualProps {
  plant: MedicinalPlant;
  className?: string;
}

function HerbariumSvgPlate({
  variant,
  latinName,
  accessionCode,
}: {
  variant: PlantPlateVariant;
  latinName: string;
  accessionCode: string;
}) {
  return (
    <div className="relative flex h-full w-full flex-col justify-between bg-[#F4F2EA] p-5 text-[#174435] select-none">
      <div className="flex items-center justify-between text-[11px] font-mono tracking-wider text-[#516157]">
        <span>GERBARIY PLITASI</span>
        <span className="tabular-nums">{accessionCode}</span>
      </div>

      <div className="my-auto flex items-center justify-center py-2">
        {variant === 'melissa' && (
          <svg viewBox="0 0 200 150" className="h-36 w-48" aria-hidden="true">
            <path
              d="M100 138 C100 100, 98 60, 102 22"
              stroke="#174435"
              strokeWidth="2"
              fill="none"
              strokeLinecap="round"
            />
            <path
              d="M100 104 C78 96, 62 78, 52 84 C58 104, 78 112, 100 104 Z"
              fill="#DCE6D7"
              stroke="#174435"
              strokeWidth="1.5"
            />
            <path
              d="M100 98 C122 90, 138 72, 148 78 C142 98, 122 106, 100 98 Z"
              fill="#DCE6D7"
              stroke="#174435"
              strokeWidth="1.5"
            />
            <path
              d="M100 72 C76 62, 62 44, 54 50 C60 70, 78 78, 100 72 Z"
              fill="#C7D7C0"
              stroke="#174435"
              strokeWidth="1.5"
            />
            <path
              d="M100 66 C124 56, 138 38, 146 44 C140 64, 122 72, 100 66 Z"
              fill="#C7D7C0"
              stroke="#174435"
              strokeWidth="1.5"
            />
            <path
              d="M102 42 C86 30, 82 18, 102 14 C122 18, 118 30, 102 42 Z"
              fill="#DCE6D7"
              stroke="#174435"
              strokeWidth="1.5"
            />
            <path d="M100 104 L68 90 M100 98 L132 84 M100 72 L70 56 M100 66 L130 50" stroke="#3E6655" strokeWidth="0.9" />
          </svg>
        )}

        {variant === 'rosehip' && (
          <svg viewBox="0 0 200 150" className="h-36 w-48" aria-hidden="true">
            <path
              d="M45 128 C78 102, 108 72, 148 36"
              stroke="#2C4A39"
              strokeWidth="2.2"
              fill="none"
              strokeLinecap="round"
            />
            <path d="M74 102 L68 95 L79 97" stroke="#2C4A39" strokeWidth="1.4" fill="none" />
            <path d="M112 68 L119 72 L107 74" stroke="#2C4A39" strokeWidth="1.4" fill="none" />
            <ellipse cx="78" cy="64" rx="14" ry="8" transform="rotate(-25 78 64)" fill="#DCE6D7" stroke="#174435" strokeWidth="1.4" />
            <ellipse cx="98" cy="48" rx="13" ry="7.5" transform="rotate(-15 98 48)" fill="#C7D7C0" stroke="#174435" strokeWidth="1.4" />
            <ellipse cx="114" cy="94" rx="14" ry="8" transform="rotate(20 114 94)" fill="#DCE6D7" stroke="#174435" strokeWidth="1.4" />
            <ellipse cx="144" cy="42" rx="11" ry="15" transform="rotate(35 144 42)" fill="#D97757" stroke="#7A321D" strokeWidth="1.5" />
            <path d="M153 31 L159 25 M151 28 L155 21 M155 34 L162 31" stroke="#174435" strokeWidth="1.3" strokeLinecap="round" />
            <ellipse cx="118" cy="62" rx="9" ry="12" transform="rotate(-10 118 62)" fill="#D97757" stroke="#7A321D" strokeWidth="1.5" />
          </svg>
        )}

        {variant === 'valerian' && (
          <svg viewBox="0 0 200 150" className="h-36 w-48" aria-hidden="true">
            <path d="M100 140 L100 48" stroke="#174435" strokeWidth="2" strokeLinecap="round" />
            <path d="M100 115 L72 95 M100 115 L128 95 M100 95 L76 76 M100 95 L124 76" stroke="#174435" strokeWidth="1.4" />
            <ellipse cx="68" cy="92" rx="10" ry="4.5" transform="rotate(-20 68 92)" fill="#C7D7C0" stroke="#174435" strokeWidth="1.2" />
            <ellipse cx="132" cy="92" rx="10" ry="4.5" transform="rotate(20 132 92)" fill="#C7D7C0" stroke="#174435" strokeWidth="1.2" />
            <ellipse cx="72" cy="73" rx="9" ry="4" transform="rotate(-18 72 73)" fill="#DCE6D7" stroke="#174435" strokeWidth="1.2" />
            <ellipse cx="128" cy="73" rx="9" ry="4" transform="rotate(18 128 73)" fill="#DCE6D7" stroke="#174435" strokeWidth="1.2" />
            <path d="M100 48 L74 30 M100 48 L88 26 M100 48 L100 24 M100 48 L112 26 M100 48 L126 30" stroke="#3E6655" strokeWidth="1.2" />
            {[
              [74, 28],
              [88, 24],
              [100, 22],
              [112, 24],
              [126, 28],
              [81, 34],
              [94, 31],
              [106, 31],
              [119, 34],
            ].map(([cx, cy], idx) => (
              <circle
                key={idx}
                cx={cx}
                cy={cy}
                r="4.5"
                fill="#F4E2E4"
                stroke="#6E4452"
                strokeWidth="1.1"
              />
            ))}
          </svg>
        )}
      </div>

      <div className="border-t border-[#D4DED0] pt-2 text-center font-serif text-xs italic text-[#3E6655]">
        {latinName}
      </div>
    </div>
  );
}

export default function PlantVisual({ plant, className = '' }: PlantVisualProps) {
  const [imgFailed, setImgFailed] = useState(false);

  if (plant.imageUrl && !imgFailed) {
    return (
      <img
        src={plant.imageUrl}
        alt={`${plant.uzbekName} (${plant.latinName})`}
        referrerPolicy="no-referrer"
        loading="lazy"
        onError={() => setImgFailed(true)}
        className={`h-full w-full object-cover ${className}`}
      />
    );
  }

  if (plant.plateVariant) {
    return (
      <HerbariumSvgPlate
        variant={plant.plateVariant}
        latinName={plant.latinName}
        accessionCode={plant.accessionCode}
      />
    );
  }

  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-[#EFF3EC] p-6 text-center text-[#3E6655]">
      <Sprout className="h-8 w-8 stroke-[1.5]" aria-hidden="true" />
      <span className="font-serif text-sm font-medium text-[#142119]">{plant.uzbekName}</span>
      <span className="font-serif text-xs italic text-[#516157]">{plant.latinName}</span>
    </div>
  );
}
