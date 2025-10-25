export interface DiagnosticStep {
  title: string;
  instructions: string;
  command: string;
}

export interface AnalysisFinding {
  source: string;
  finding: string;
  reason: string;
  affectedEntity: string;
  firstSeen: string;
  occurrenceCount: number;
  suspicionLevel: 'Low' | 'Medium' | 'High' | 'Critical';
  potentialThreatType: string;
}

export interface AnalysisReport {
  overallAssessment: string;
  riskLevel: 'Low' | 'Medium' | 'High' | 'Critical';
  detailedFindings: AnalysisFinding[];
  recommendations: string[];
  detailedConclusion: string;
}