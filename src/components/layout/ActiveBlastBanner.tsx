import React, { useState } from 'react';
import type { Blast } from '../../types';

export interface ActiveBlastBannerProps {
  blasts: Blast[];
  activeBlast: Blast;
  activeBlastId: string;
  onSelectBlast: (blastId: string) => void;
  onUpdateBlast?: (blast: Blast) => void;
  onNewBlast?: () => void;
  lang?: 'en' | 'fr';
}

export const ActiveBlastBanner: React.FC<ActiveBlastBannerProps> = ({
  blasts,
  activeBlast,
  activeBlastId,
  onSelectBlast,
  onUpdateBlast,
  onNewBlast,
  lang = 'en',
}) => {
  const isFrench = lang === 'fr';
  const [isSaved, setIsSaved] = useState(false);

  const handleSaveBlast = () => {
    if (onUpdateBlast) {
      onUpdateBlast(activeBlast);
    }
    if (typeof localStorage !== 'undefined') {
      try {
        localStorage.setItem('fragmill_last_active_blast_id', activeBlast.id);
      } catch (e) {
        console.warn('LocalStorage save error:', e);
      }
    }
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2500);
  };

  const burden = activeBlast.parameters.burden || 2.4;
  const spacing = activeBlast.parameters.spacing || 2.8;
  const benchHeight = activeBlast.parameters.benchHeight || 6.0;
  const holeVol = burden * spacing * benchHeight;
  const chargePerHole = activeBlast.parameters.chargePerHole || 22.0;
  const powderFactor = chargePerHole / Math.max(0.1, holeVol);
  const numberOfHoles = activeBlast.parameters.numberOfHoles || 30;
  const rockType = activeBlast.rockMass.rockType || (isFrench ? 'Granodiorite' : 'Granodiorite');
  const density = activeBlast.rockMass.density || 2.68;
  const ucs = activeBlast.rockMass.ucsMPa || 120;

  const stats = [
    [isFrench ? 'Maille B×S' : 'Pattern B×S', `${burden} × ${spacing} m`],
    [isFrench ? 'Gradin' : 'Bench', `${benchHeight} m`],
    [isFrench ? 'Trous' : 'Holes', String(numberOfHoles)],
    [isFrench ? 'Charge spécifique' : 'Powder factor', `${powderFactor.toFixed(2)} kg/m³`],
  ];

  return (
    <section className="bg-white border border-slate-200 rounded-xl p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-lg font-bold text-slate-900">{activeBlast.blastId}</h2>
          <p className="text-sm text-slate-500">{rockType} · {density} t/m³ · {ucs} MPa</p>
        </div>
        <button onClick={handleSaveBlast} className="shrink-0 px-3 py-1.5 rounded-lg border border-slate-200 text-sm font-semibold text-slate-700">
          {isSaved ? (isFrench ? 'Enregistré' : 'Saved') : (isFrench ? 'Enregistrer' : 'Save')}
        </button>
      </div>
      <dl className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-3 pt-3 border-t border-slate-100">
        {stats.map(([label, value]) => (
          <div key={label}>
            <dt className="text-xs text-slate-500">{label}</dt>
            <dd className="text-sm font-semibold text-slate-900">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
};
