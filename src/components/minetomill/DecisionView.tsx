import React, { useState } from 'react';
import type { Blast, BlastParameters } from '../../types';
import { computeKuzRam, runBlastAdvisor, withStemming } from '../../services/kuzram';
import { evaluateMineToMillEconomics } from '../../services/economics';

const LIMITS = { minBurden: 1.8, maxBurden: 4, minSpacing: 2, maxSpacing: 5, minStemming: 1.5, maxStemming: 3, minPowderFactor: 0.45, maxPowderFactor: 1.1 };
const USD_DEFAULTS = { drill: 16.5, explosive: 1.85, boulder: 45, power: 0.14 };

export const DecisionView: React.FC<{ blast: Blast; totalBlasts: number; plantBlasts: number; lang: 'en' | 'fr' }> = ({ blast, totalBlasts, plantBlasts, lang }) => {
  const t = (en: string, fr: string) => (lang === 'fr' ? fr : en);
  const [currency, setCurrency] = useState<'FCFA' | 'USD'>('FCFA');
  const [rate, setRate] = useState(600);
  const fx = currency === 'FCFA' ? rate : 1;
  const [usd, setUsd] = useState(USD_DEFAULTS);
  const [answer, setAnswer] = useState<ReturnType<typeof solve> | null>(null);

  function solve() {
    const econ = {
      drillingCostPerMeter: usd.drill,
      explosiveCostPerKg: usd.explosive,
      secondaryBreakingCostPerBoulder: usd.boulder,
      crushingEnergyCostPerKwh: usd.power,
      millingEnergyCostPerKwh: usd.power,
    };
    const now = withStemming(blast.parameters, blast.parameters.stemmingLength);
    const base = computeKuzRam(now, blast.rockMass);
    // Scale the model to the P80 measured on this blast's photos, when there is one
    const measured = blast.images.find((im) => im.segmentationRuns?.[0]?.metrics?.p80)?.segmentationRuns?.[0]?.metrics?.p80;
    const k = measured ? measured / base.p80Mm : 1;
    const price = (p: BlastParameters, p80: number) =>
      evaluateMineToMillEconomics({ ...blast, parameters: p }, p80, undefined, econ).evaluation.totalCostPerTon;
    let best: { p: BlastParameters; p80: number; cost: number } | null = null;
    for (let target = 80; target <= 360; target += 40) {
      const r = runBlastAdvisor(now, blast.rockMass, base.rockFactorA, { targetP80Mm: target, bounds: LIMITS });
      if (r.recommendedStemming < LIMITS.minStemming || r.recommendedStemming > LIMITS.maxStemming) continue;
      const burden = r.recommendedBurden;
      const spacing = r.recommendedSpacing;
      const p = withStemming(
        { ...now, burden, spacing, chargePerHole: r.recommendedPowderFactor * burden * spacing * now.benchHeight, holeDepth: now.benchHeight + (now.subdrill ?? 1) },
        r.recommendedStemming
      );
      const cost = price(p, r.predictedP80Mm * k);
      if (!best || cost < best.cost) best = { p, p80: r.predictedP80Mm * k, cost };
    }
    return { now, measured, p80: base.p80Mm * k, cost: price(now, base.p80Mm * k), best };
  }

  const money = (v: number) => `${(v * fx).toLocaleString(lang, { maximumFractionDigits: currency === 'FCFA' ? 0 : 2 })} ${currency}`;
  const box = 'bg-white border border-slate-200 rounded-xl p-4 space-y-3';
  const fields: [keyof typeof USD_DEFAULTS, string][] = [
    ['drill', t('Drilling, per metre', 'Foration, par mètre')],
    ['explosive', t('Explosive, per kg', 'Explosif, par kg')],
    ['boulder', t('Breaking one boulder', 'Casser un bloc')],
    ['power', t('Electricity, per kWh', 'Électricité, par kWh')],
  ];
  const saving = answer?.best ? answer.cost - answer.best.cost : 0;
  const tonnes = answer?.best ? answer.best.p.burden * answer.best.p.spacing * answer.best.p.benchHeight * blast.rockMass.density : 0;

  return (
    <div className="space-y-4">
      <div className={box}>
        <h2 className="text-lg font-bold">{t('What should I change on my next blast?', 'Que changer au prochain tir ?')}</h2>
        <p className="text-sm text-slate-600">
          {t('Step 1: check the costs for', 'Étape 1 : vérifiez les coûts pour')} {blast.blastId}
        </p>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-sm">
          <label>{t('Currency', 'Devise')}
            <select value={currency} onChange={(e) => { setCurrency(e.target.value as 'FCFA' | 'USD'); setAnswer(null); }} className="block w-full border border-slate-300 rounded-lg p-2">
              <option>FCFA</option>
              <option>USD</option>
            </select>
          </label>
          {currency === 'FCFA' && (
            <label>{t('FCFA for 1 USD', 'FCFA pour 1 USD')}
              <input type="number" value={rate} onChange={(e) => { setRate(Number(e.target.value) || 1); setAnswer(null); }} className="block w-full border border-slate-300 rounded-lg p-2" />
            </label>
          )}
          {fields.map(([key, label]) => (
            <label key={key}>{label}
              <input type="number" value={Number((usd[key] * fx).toFixed(2))} onChange={(e) => { setUsd({ ...usd, [key]: Number(e.target.value) / fx }); setAnswer(null); }} className="block w-full border border-slate-300 rounded-lg p-2" />
            </label>
          ))}
        </div>
        <button onClick={() => setAnswer(solve())} className="bg-blue-700 text-white rounded-lg px-4 py-2 text-sm font-semibold">
          {t('Show my answer', 'Voir la réponse')}
        </button>
      </div>

      {answer && (
        <div className={box} aria-live="polite">
          <h3 className="font-bold">{t('Step 2: the answer', 'Étape 2 : la réponse')}</h3>
          {!answer.best ? (
            <p>{t('No loadable design was found within the limits. Check bench height and hole diameter.', 'Aucun plan chargeable trouvé. Vérifiez la hauteur du gradin et le diamètre.')}</p>
          ) : saving <= 0.05 ? (
            <p className="text-base font-semibold">{t('Keep your current design. No cheaper option was found.', 'Gardez le plan actuel. Aucune option moins chère trouvée.')}</p>
          ) : (
            <>
              <p className="text-base font-semibold">
                {t('Estimated saving', 'Économie estimée')}: {money(saving)} {t('per tonne', 'par tonne')} ({money(saving * tonnes)} {t('per hole', 'par trou')})
              </p>
              <table className="w-full text-sm text-left">
                <thead><tr><th>{t('Change', 'Réglage')}</th><th>{t('Now', 'Actuel')}</th><th>{t('Next blast', 'Prochain tir')}</th></tr></thead>
                <tbody>
                  {([
                    [t('Burden (m)', 'Banquette (m)'), 'burden'],
                    [t('Spacing (m)', 'Espacement (m)'), 'spacing'],
                    [t('Stemming (m)', 'Bourrage (m)'), 'stemmingLength'],
                    [t('Explosive per hole (kg)', 'Explosif par trou (kg)'), 'chargePerHole'],
                  ] as const).map(([label, key]) => (
                    <tr key={key} className="border-t border-slate-100"><td className="py-1.5">{label}</td><td>{answer.now[key].toFixed(1)}</td><td className="font-bold">{answer.best!.p[key].toFixed(1)}</td></tr>
                  ))}
                </tbody>
              </table>
              <p className="text-sm">{t('80% of rock smaller than (P80)', '80 % de la roche plus petite que (P80)')}: {answer.p80.toFixed(0)} → <b>{answer.best.p80.toFixed(0)} mm</b></p>
            </>
          )}
          <p className="text-sm text-slate-600">
            {answer.measured
              ? t('Current P80 is measured from your photos; the new P80 is estimated from it.', 'La P80 actuelle vient de vos photos ; la nouvelle P80 en est déduite.')
              : t('No photo measurement for this blast, so both P80 values are pure model output. Add a photo before relying on the saving.', 'Aucune mesure photo : les deux P80 sont théoriques. Ajoutez une photo avant de vous fier à l’économie.')}
            {answer.best && (answer.best.p.burden <= LIMITS.minBurden + 0.05 || answer.best.p.stemmingLength <= LIMITS.minStemming + 0.05) &&
              ' ' + t('This design sits at the edge of the allowed limits: test it on a small area first.', 'Ce plan est à la limite autorisée : testez-le d’abord sur une petite zone.')}
          </p>
          <p className="text-sm bg-amber-50 border border-amber-200 rounded-lg p-3">
            {t(`Reliability: low. This is an uncalibrated model estimate. ${plantBlasts} of your ${totalBlasts} blasts have plant data saved. Flyrock and vibration are not checked here: have a qualified blaster review any change.`,
              `Fiabilité : faible. Estimation d’un modèle non calé. ${plantBlasts} de vos ${totalBlasts} tirs ont des données d’usine. Projections et vibrations non vérifiées : faites valider tout changement par un boutefeu qualifié.`)}
          </p>
        </div>
      )}
    </div>
  );
};
