import { confirmDialog } from '../confirmDialog';
import React from 'react';
import type { AppSettings, Project, Blast } from '../../types';
import {
  Compass,
  Wand2,
  Sliders,
  Scale,
  TrendingUp,
  Settings as SettingsIcon,
  HelpCircle,
  Sun,
  Moon,
  Globe,
  PlusCircle,
  Database,
  Trash2,
  FileText,
  FlaskConical,
} from 'lucide-react';
import { useReportVault } from '../../context/ReportVaultContext';

export type NavigationTab =
  | 'wizard'
  | 'blast'
  | 'validation'
  | 'optimise'
  | 'experimental'
  | 'settings'
  | 'help';

interface AppHeaderProps {
  currentProject: Project | null;
  blasts: Blast[];
  activeBlastId: string;
  onSelectBlast: (id: string) => void;
  onDeleteBlast?: (id: string) => void;
  activeTab: NavigationTab;
  onSelectTab: (tab: NavigationTab) => void;
  settings: AppSettings;
  onUpdateSettings: (settings: AppSettings) => void;
  onNewBlast: () => void;
  onLoadDemoProject: () => void;
  onOpenReportVault?: () => void;
  activeAppModule?: 'fragmill' | 'geolab';
  onSwitchAppModule?: (mod: 'fragmill' | 'geolab') => void;
}

export const AppHeader: React.FC<AppHeaderProps> = ({
  currentProject,
  blasts,
  activeBlastId,
  onSelectBlast,
  onDeleteBlast,
  activeTab,
  onSelectTab,
  settings,
  onUpdateSettings,
  onNewBlast,
  onLoadDemoProject,
  onOpenReportVault,
  activeAppModule = 'fragmill',
  onSwitchAppModule,
}) => {
  const isFrench = settings.language === 'fr';
  const { stagedCount, totalSections } = useReportVault();

  const toggleLanguage = () => {
    onUpdateSettings({
      ...settings,
      language: settings.language === 'en' ? 'fr' : 'en',
    });
  };

  const toggleTheme = () => {
    let nextTheme: 'default' | 'outdoor' | 'dark' = 'default';
    if (settings.theme === 'default') nextTheme = 'outdoor';
    else if (settings.theme === 'outdoor') nextTheme = 'dark';
    else nextTheme = 'default';

    onUpdateSettings({ ...settings, theme: nextTheme });
    document.body.classList.remove('outdoor-mode', 'dark');
    if (nextTheme === 'outdoor') document.body.classList.add('outdoor-mode');
    if (nextTheme === 'dark') document.body.classList.add('dark');
  };

  const toggleMode = () => {
    const nextMode = settings.mode === 'field' ? 'expert' : 'field';
    onUpdateSettings({ ...settings, mode: nextMode });
    if (nextMode === 'field') {
      onSelectTab('wizard');
    } else {
      onSelectTab('blast');
    }
  };

  const field = settings.mode === 'field';
  const exp = Boolean(settings.showExperimentalModules);
  const tabs = [
    ...(field
      ? [{ id: 'wizard', icon: Wand2, label: isFrench ? 'Assistant' : 'Wizard' }]
      : [
          { id: 'blast', icon: Compass, label: isFrench ? 'Tir' : 'Blast' },
          { id: 'validation', icon: Scale, label: isFrench ? 'Validation' : 'Validate' },
          { id: 'optimise', icon: TrendingUp, label: isFrench ? 'Optimiser' : 'Optimise' },
          ...(exp ? [{ id: 'experimental', icon: FlaskConical, label: 'Labs' }] : []),
        ]),
    { id: 'settings', icon: SettingsIcon, label: isFrench ? 'Réglages' : 'Settings' },
    { id: 'help', icon: HelpCircle, label: isFrench ? 'Aide' : 'Guide' },
  ] as { id: NavigationTab; icon: typeof Compass; label: string }[];

  const run = (fn: () => void) => (e: React.MouseEvent) => {
    (e.currentTarget.closest('details') as HTMLDetailsElement).open = false;
    fn();
  };
  const deleteBlast = async () => {
    const id = blasts.find((b) => b.id === activeBlastId)?.blastId || '';
    const msg = isFrench ? `Supprimer définitivement le tir ${id} et ses données ?` : `Permanently delete blast ${id} and its data?`;
    if (await confirmDialog(msg)) onDeleteBlast?.(activeBlastId);
  };
  const item = 'w-full flex items-center gap-2 px-3 py-2.5 text-left text-sm rounded-lg hover:bg-slate-100 text-slate-700';

  return (
    <>
      <header className="app-header bg-white text-slate-900 border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 h-14 flex items-center gap-3">
          <Compass className="w-6 h-6 text-blue-700 shrink-0" />
          <span className="hidden sm:block font-bold text-sm tracking-tight">FRAGEO</span>
          {onSwitchAppModule && (
            <div className="flex bg-slate-100 p-0.5 rounded-lg text-xs font-semibold">
              {(['fragmill', 'geolab'] as const).map((m) => (
                <button key={m} onClick={() => onSwitchAppModule(m)} className={`px-2.5 py-1.5 rounded-md ${activeAppModule === m ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500'}`}>
                  {m === 'fragmill' ? 'Fragmill' : 'Geolab'}
                </button>
              ))}
            </div>
          )}
          <div className="flex-1" />
          {blasts.length > 0 && (
            <select aria-label={isFrench ? 'Tir actif' : 'Active blast'} value={activeBlastId} onChange={(e) => onSelectBlast(e.target.value)} className="min-w-0 border border-slate-200 bg-white rounded-lg px-2 py-1.5 text-sm font-medium">
              {blasts.map((b) => (
                <option key={b.id} value={b.id}>{b.blastId}</option>
              ))}
            </select>
          )}
          {onOpenReportVault && (
            <button onClick={onOpenReportVault} className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-700 text-white text-sm font-semibold">
              <FileText className="w-4 h-4" />
              {isFrench ? 'Rapport' : 'Report'}
              {stagedCount > 0 && <span>({stagedCount}/{totalSections})</span>}
            </button>
          )}
          <details className="relative">
            <summary aria-label="Menu" className="list-none cursor-pointer px-2.5 py-1 rounded-lg border border-slate-200 text-lg leading-6">⋯</summary>
            <div className="absolute right-0 mt-2 w-56 p-1.5 bg-white border border-slate-200 rounded-xl shadow-xl z-50">
              <button className={item} onClick={run(onNewBlast)}><PlusCircle className="w-4 h-4" />{isFrench ? 'Nouveau tir' : 'New blast'}</button>
              {onOpenReportVault && <button className={item} onClick={run(onOpenReportVault)}><FileText className="w-4 h-4" />{isFrench ? 'Rapport général' : 'General report'}</button>}
              <button className={item} onClick={run(toggleMode)}><Sliders className="w-4 h-4" />{field ? (isFrench ? 'Passer en mode expert' : 'Switch to expert mode') : (isFrench ? 'Passer en mode terrain' : 'Switch to field mode')}</button>
              <button className={item} onClick={run(toggleLanguage)}><Globe className="w-4 h-4" />{isFrench ? 'English' : 'Français'}</button>
              <button className={item} onClick={run(toggleTheme)}>{settings.theme === 'outdoor' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}{isFrench ? 'Changer de thème' : 'Change theme'}</button>
              <button className={item} onClick={run(onLoadDemoProject)}><Database className="w-4 h-4" />{isFrench ? 'Charger la démo' : 'Load demo data'}</button>
              {onDeleteBlast && blasts.length > 0 && <button className={`${item} !text-red-600`} onClick={run(deleteBlast)}><Trash2 className="w-4 h-4" />{isFrench ? 'Supprimer ce tir' : 'Delete this blast'}</button>}
            </div>
          </details>
        </div>
      </header>
      <nav className="app-nav">
        {tabs.map(({ id, icon: Icon, label }) => (
          <button key={id} onClick={() => onSelectTab(id)} aria-current={activeTab === id ? 'page' : undefined}>
            <Icon className="w-5 h-5 md:w-4 md:h-4" />
            {label}
          </button>
        ))}
      </nav>
    </>
  );
};
