import React from 'react';
import type { AnalysisFinding, AnalysisReport } from '../types';
import { useTranslation } from '../hooks/useTranslation';

interface AnalysisResultProps {
  report: AnalysisReport;
  onReset: () => void;
}

const getRiskLevelStyles = (riskLevel: string) => {
    switch (riskLevel?.toLowerCase()) {
        case 'kritis':
        case 'critical':
            return { container: 'border-red-500 bg-red-900/20', text: 'text-red-400', badge: 'bg-red-500 text-white' };
        case 'tinggi':
        case 'high':
            return { container: 'border-orange-500 bg-orange-900/20', text: 'text-orange-400', badge: 'bg-orange-500 text-white' };
        case 'sedang':
        case 'medium':
            return { container: 'border-yellow-500 bg-yellow-900/20', text: 'text-yellow-400', badge: 'bg-yellow-500 text-black' };
        case 'rendah':
        case 'low':
        default:
            return { container: 'border-green-500 bg-green-900/20', text: 'text-green-400', badge: 'bg-green-500 text-black' };
    }
};

const getSuspicionLevelStyles = (suspicionLevel: string) => {
    switch (suspicionLevel?.toLowerCase()) {
        case 'critical': return 'bg-red-500/80 text-white';
        case 'high': return 'bg-orange-500/80 text-white';
        case 'medium': return 'bg-yellow-500/80 text-black';
        case 'low':
        default: return 'bg-green-500/80 text-black';
    }
}

const FindingCard: React.FC<{ item: AnalysisFinding }> = ({ item }) => {
    const { t } = useTranslation();
    const isLinkable = item.affectedEntity && item.affectedEntity.trim() !== '' && item.affectedEntity !== 'N/A';
    
    return (
        <div className="bg-slate-800/60 p-4 rounded-lg border border-slate-700">
            <div className="flex flex-wrap gap-2 mb-3">
                <span className={`px-2 py-1 text-xs font-bold rounded-full ${getSuspicionLevelStyles(item.suspicionLevel)}`}>
                    {t('suspicionLevelLabel')}: {item.suspicionLevel}
                </span>
                <span className="px-2 py-1 text-xs font-bold rounded-full bg-slate-600 text-slate-100">
                    {t('potentialThreatTypeLabel')}: {item.potentialThreatType}
                </span>
            </div>
            <p className="text-slate-200"><strong className="text-white">[{item.source}]</strong> {item.finding}</p>
            <p className="text-sm text-slate-400 mt-1 italic"><strong>{t('reasonLabel', {defaultValue: 'Reason'})}:</strong> {item.reason}</p>
            <div className="mt-3 pt-3 border-t border-slate-600/50 grid grid-cols-1 md:grid-cols-3 gap-2 text-xs">
                <div>
                    <strong className="block text-slate-300">{t('affectedEntityLabel')}</strong>
                    {isLinkable ? (
                        <a href={`http://${item.affectedEntity}`} target="_blank" rel="noopener noreferrer" className="text-cyan-400 hover:underline break-all">
                            {item.affectedEntity}
                        </a>
                    ) : (
                        <span className="text-slate-400">{item.affectedEntity || 'N/A'}</span>
                    )}
                </div>
                <div><strong className="block text-slate-300">{t('firstSeenLabel')}</strong> <span className="text-slate-400">{item.firstSeen}</span></div>
                <div><strong className="block text-slate-300">{t('occurrenceCountLabel')}</strong> <span className="text-slate-400">{item.occurrenceCount}</span></div>
            </div>
        </div>
    );
};


const AnalysisResult: React.FC<AnalysisResultProps> = ({ report, onReset }) => {
    const { t } = useTranslation();
    const styles = getRiskLevelStyles(report.riskLevel);

    return (
        <div className={`p-6 rounded-lg shadow-lg border animate-fade-in ${styles.container}`}>
            <div className="flex justify-between items-start mb-4">
                <div>
                    <h2 className="text-2xl font-bold text-white">{t('analysisCompleteTitle')}</h2>
                    <p className={`text-lg font-semibold ${styles.text}`}>
                        {report.overallAssessment}
                    </p>
                </div>
                <span className={`px-4 py-1 rounded-full text-sm font-bold capitalize ${styles.badge}`}>
                    {t('riskLevelLabel', { level: report.riskLevel })}
                </span>
            </div>

            <div className="space-y-6">
                 <div>
                    <h3 className="text-xl font-semibold border-b border-slate-600 pb-2 mb-3 text-white">{t('detailedConclusionTitle')}</h3>
                    <p className="text-slate-300 whitespace-pre-line">{report.detailedConclusion}</p>
                </div>

                <div>
                    <h3 className="text-xl font-semibold border-b border-slate-600 pb-2 mb-3 text-white">{t('detailedFindingsTitle')}</h3>
                    {report.detailedFindings.length > 0 ? (
                        <div className="space-y-4">
                             <p className="text-xs text-yellow-400 bg-yellow-900/20 border border-yellow-600 rounded-md p-2 mb-4">
                                <strong>{t('linkWarning').split(':')[0]}:</strong> {t('linkWarning').split(':')[1]}
                            </p>
                            {report.detailedFindings.map((item, index) => (
                                <FindingCard key={index} item={item} />
                            ))}
                        </div>
                    ) : (
                        <p className="text-slate-400">{t('noFindingsMessage')}</p>
                    )}
                </div>

                <div>
                    <h3 className="text-xl font-semibold border-b border-slate-600 pb-2 mb-3 text-white">{t('recommendationsTitle')}</h3>
                    <ul className="space-y-2 list-decimal list-inside text-slate-200">
                        {report.recommendations.map((rec, index) => (
                            <li key={index}>{rec}</li>
                        ))}
                    </ul>
                </div>
            </div>

            <div className="mt-8 text-center">
                <button
                    onClick={onReset}
                    className="bg-cyan-600 hover:bg-cyan-500 text-white font-bold py-2 px-6 rounded-lg transition-colors duration-300"
                >
                    {t('runNewScanButton')}
                </button>
            </div>
        </div>
    );
};

export default AnalysisResult;