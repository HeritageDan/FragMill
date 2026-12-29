import React, { useState, useEffect } from 'react';
import { ClientManagementView } from './ClientManagementView';
import { ProjectSampleView } from './ProjectSampleView';
import { NewAnalysisView } from './NewAnalysisView';
import { ReportsListView } from './ReportsListView';
import { AnalysisDetailView } from './AnalysisDetailView';
import { OrganisationProfileView } from './OrganisationProfileView';
import { StudyReportsListView } from './StudyReportsListView';
import { StudyReportEditorView } from './StudyReportEditorView';
import { seedGeoLabDemoData } from '../../db/geolabSeed';
import {
  Users,
  FolderOpen,
  PlusCircle,
  FileSpreadsheet,
  Building2,
  ArrowRightLeft, Compass,
  Sparkles,
  BookOpen,
} from 'lucide-react';

export type GeoLabTab =
  | 'clients'
  | 'projects'
  | 'new_analysis'
  | 'reports'
  | 'studies'
  | 'study_editor'
  | 'profile'
  | 'analysis_detail';

interface Props {
  language: 'en' | 'fr';
  onSwitchToFragMill: () => void;
}

export const GeoLabShell: React.FC<Props> = ({ language, onSwitchToFragMill }) => {
  const [activeTab, setActiveTab] = useState<GeoLabTab>('reports');
  const [selectedSampleIdForNewAnalysis, setSelectedSampleIdForNewAnalysis] = useState<string | undefined>(undefined);
  const [selectedAnalysisIdForDetail, setSelectedAnalysisIdForDetail] = useState<string | null>(null);
  const [selectedClientIdForProjects, setSelectedClientIdForProjects] = useState<string | undefined>(undefined);
  const [selectedStudyIdForEditor, setSelectedStudyIdForEditor] = useState<string | null>(null);
  const [dataVersion, setDataVersion] = useState(0);

  const handleLoadDemo = async () => {
    await seedGeoLabDemoData();
    setDataVersion((v) => v + 1);
  };

  const handleStartAnalysis = (sampleId: string) => {
    setSelectedSampleIdForNewAnalysis(sampleId);
    setActiveTab('new_analysis');
  };

  const handleViewAnalysis = (analysisId: string) => {
    setSelectedAnalysisIdForDetail(analysisId);
    setActiveTab('analysis_detail');
  };

  const handleNavigateToProjects = (clientId: string) => {
    setSelectedClientIdForProjects(clientId);
    setActiveTab('projects');
  };

  return (
    <div className="geolab-root min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      {/* Top Application Bar */}
      <header className="sticky top-0 z-40 bg-slate-900 border-b border-slate-800 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-2 min-h-16 py-1">
            {/* Left: Brand & Module Switcher */}
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center font-black text-white text-base shadow">
                  <Compass className="w-5 h-5" />
                </div>
                <div>
                  <h1 className="text-base font-bold text-white leading-tight">FRAGEO · Geolab</h1>
                  <p className="text-[10px] text-blue-400 font-medium">
                    {language === 'fr' ? 'Laboratoire Géotechnique & Sols' : 'Geotechnical Soil Testing Lab'}
                  </p>
                </div>
              </div>

              {/* Module Toggle Switcher */}
              <button
                onClick={onSwitchToFragMill}
                className="flex items-center gap-1.5 px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-lg text-xs font-semibold border border-slate-700 transition shadow-sm ml-2"
                title={language === 'fr' ? 'Basculer vers Fragmill' : 'Switch back to Fragmill'}
              >
                <ArrowRightLeft className="w-3.5 h-3.5 text-blue-400" />
                <span>Fragmill</span>
              </button>
            </div>

            {/* GeoLab Sub-Nav Tabs */}
            <nav className="flex items-center gap-1 overflow-x-auto py-2 max-w-full">
              <button
                onClick={() => setActiveTab('clients')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                  activeTab === 'clients'
                    ? 'bg-blue-600 text-white shadow'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800'
                }`}
              >
                <Users className="w-3.5 h-3.5" />
                {language === 'fr' ? 'Clients' : 'Clients'}
              </button>

              <button
                onClick={() => {
                  setSelectedClientIdForProjects(undefined);
                  setActiveTab('projects');
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                  activeTab === 'projects'
                    ? 'bg-blue-600 text-white shadow'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800'
                }`}
              >
                <FolderOpen className="w-3.5 h-3.5" />
                {language === 'fr' ? 'Projets & Échantillons' : 'Projects & Samples'}
              </button>

              <button
                onClick={() => {
                  setSelectedSampleIdForNewAnalysis(undefined);
                  setActiveTab('new_analysis');
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                  activeTab === 'new_analysis'
                    ? 'bg-blue-600 text-white shadow'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800'
                }`}
              >
                <PlusCircle className="w-3.5 h-3.5" />
                {language === 'fr' ? 'Nouvelle Analyse' : 'New Analysis'}
              </button>

              <button
                onClick={() => setActiveTab('reports')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                  activeTab === 'reports' || activeTab === 'analysis_detail'
                    ? 'bg-blue-600 text-white shadow'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800'
                }`}
              >
                <FileSpreadsheet className="w-3.5 h-3.5" />
                {language === 'fr' ? 'Rapports & PV' : 'Reports'}
              </button>

              <button
                onClick={() => {
                  setSelectedStudyIdForEditor(null);
                  setActiveTab('studies');
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                  activeTab === 'studies' || activeTab === 'study_editor'
                    ? 'bg-blue-600 text-white shadow'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                {language === 'fr' ? 'Études' : 'Study Reports'}
              </button>

              <button
                onClick={() => setActiveTab('profile')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                  activeTab === 'profile'
                    ? 'bg-blue-600 text-white shadow'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800'
                }`}
              >
                <Building2 className="w-3.5 h-3.5" />
                {language === 'fr' ? 'Profil Laboratoire' : 'Organisation Profile'}
              </button>

              <button
                onClick={handleLoadDemo}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-amber-300 hover:text-amber-200 hover:bg-slate-800 border border-amber-500/30 transition ml-2"
                title={language === 'fr' ? 'Charger les données de démonstration' : 'Load Demo Data'}
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>{language === 'fr' ? 'Données Démo' : 'Demo Data'}</span>
              </button>
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main key={dataVersion} className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {activeTab === 'clients' && (
          <ClientManagementView
            language={language}
            onNavigateToProjects={handleNavigateToProjects}
          />
        )}

        {activeTab === 'projects' && (
          <ProjectSampleView
            language={language}
            initialClientId={selectedClientIdForProjects}
            onStartAnalysis={handleStartAnalysis}
            onViewAnalysis={handleViewAnalysis}
          />
        )}

        {activeTab === 'new_analysis' && (
          <NewAnalysisView
            language={language}
            initialSampleId={selectedSampleIdForNewAnalysis}
            onAnalysisCreated={handleViewAnalysis}
          />
        )}

        {activeTab === 'reports' && (
          <ReportsListView
            language={language}
            onSelectAnalysis={handleViewAnalysis}
            onNavigateToStudies={() => setActiveTab('studies')}
          />
        )}

        {activeTab === 'studies' && (
          <StudyReportsListView
            language={language}
            onSelectStudy={(studyId) => {
              setSelectedStudyIdForEditor(studyId);
              setActiveTab('study_editor');
            }}
          />
        )}

        {activeTab === 'study_editor' && selectedStudyIdForEditor && (
          <StudyReportEditorView
            studyId={selectedStudyIdForEditor}
            language={language}
            onBack={() => {
              setSelectedStudyIdForEditor(null);
              setActiveTab('studies');
            }}
          />
        )}

        {activeTab === 'analysis_detail' && selectedAnalysisIdForDetail && (
          <AnalysisDetailView
            analysisId={selectedAnalysisIdForDetail}
            language={language}
            onBack={() => setActiveTab('reports')}
          />
        )}

        {activeTab === 'profile' && (
          <OrganisationProfileView language={language} />
        )}
      </main>
    </div>
  );
};

