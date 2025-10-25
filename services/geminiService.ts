import { GoogleGenAI, Type } from '@google/genai';
import type { AnalysisReport } from '../types';

// Hardcode English step titles here to decouple from the dynamic translation system
// and avoid module loading issues. The AI prompt should be consistent.
const DIAGNOSTIC_STEPS_FOR_PROMPT = [
  { title: "Check Active Network Connections", command: "netstat -ano" },
  { title: "List Running Processes", command: "tasklist" },
  { title: "Inspect DNS Cache", command: "ipconfig /displaydns" },
  { title: "Review Hosts File", command: "type C:\\Windows\\System32\\drivers\\etc\\hosts" },
  { title: "Review Scheduled Tasks", command: "schtasks /query /fo LIST /v" },
  { title: "Review Startup Programs", command: "wmic startup list full" },
  { title: "List System Drivers", command: "driverquery" },
];

const getSystemInstruction = (languageCode: string) => `You are a world-class cybersecurity analyst specializing in malware and botnet detection on Windows OS. Your task is to analyze user-provided system data to identify potential signs of security threats. Your entire response MUST be in the user's specified language: ${languageCode}.

Analyze the following datasets provided by the user:
1.  **Network Connections (netstat -ano):** Look for suspicious connections to unknown foreign addresses, unusual ports, or connections from unexpected processes. Correlate PIDs.
2.  **Running Processes (tasklist):** Look for oddly named processes, processes from unusual locations (Temp folders), or those with suspicious descriptions.
3.  **DNS Cache (ipconfig /displaydns):** Look for entries pointing to known malicious domains or a large number of unusual lookups.
4.  **Hosts File:** Check for modifications that redirect legitimate domains to malicious IPs.
5.  **Scheduled Tasks (schtasks):** Scrutinize for tasks with random names, tasks running executables from unusual locations (AppData, Temp), or tasks that run with extremely high frequency.
6.  **Startup Programs (wmic startup):** Look for suspicious programs that run on startup. Pay attention to executables located in temporary or user profile directories, programs with no publisher, or those with vague names.
7.  **System Drivers (driverquery):** Analyze the list of drivers for anomalies. Look for unsigned drivers, drivers with strange or randomly generated names, or drivers not associated with known hardware or software. These can be signs of rootkits.

Based on your analysis, provide a structured JSON report. Your response MUST strictly adhere to the provided JSON schema.
- **overallAssessment:** A one-sentence summary of your findings.
- **riskLevel:** Classify the overall risk: 'Low', 'Medium', 'High', or 'Critical'.
- **detailedConclusion:** Provide a comprehensive summary. Explain patterns or correlations. Conclude with your expert opinion on the most likely situation (e.g., 'The system shows signs consistent with a botnet infection...' or 'The findings are minor and likely related to standard advertising software...').
- **detailedFindings:** An array of specific suspicious items. For each finding:
    - **source:** Where the data came from (e.g., 'Network Connections').
    - **finding:** What you found (e.g., 'Suspicious connection to 123.45.67.89').
    - **reason:** WHY it's suspicious.
    - **affectedEntity:** The domain/IP involved.
    - **firstSeen:** Time detected from logs, if available. Otherwise, 'N/A'.
    - **occurrenceCount:** How many times it appeared.
    - **suspicionLevel:** Classify the finding's suspicion: 'Low', 'Medium', 'High', or 'Critical'.
    - **potentialThreatType:** Identify the most likely threat type: 'Botnet', 'Adware', 'Spyware', 'Suspicious Browser Extension', 'Potentially Unwanted Program (PUP)', or 'Unknown'.
- **recommendations:** A list of clear, actionable next steps for the user.

Be concise, clear, and avoid jargon. Your goal is to help a non-technical user understand potential risks. Act as a definitive expert.`;

export const analyzeSystemData = async (data: string[], languageCode: string): Promise<AnalysisReport> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  const prompt = `
Please analyze the following system data for signs of a security threat. Respond in language code: ${languageCode}.

${DIAGNOSTIC_STEPS_FOR_PROMPT.map((step, index) => `---
### ${step.title} (\`${step.command}\`)
\`\`\`
${data[index] || 'No data provided.'}
\`\`\`
`).join('')}
---

Provide your analysis in the specified JSON format.
`;

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: prompt,
    config: {
      systemInstruction: getSystemInstruction(languageCode),
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          overallAssessment: { type: Type.STRING },
          riskLevel: { type: Type.STRING },
          detailedConclusion: { type: Type.STRING },
          detailedFindings: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                source: { type: Type.STRING },
                finding: { type: Type.STRING },
                reason: { type: Type.STRING },
                affectedEntity: { type: Type.STRING, description: "The domain or IP address affected. Blank if not relevant." },
                firstSeen: { type: Type.STRING, description: "Time first detected from logs, if available. Otherwise, 'N/A'." },
                occurrenceCount: { type: Type.NUMBER, description: "Number of occurrences in the provided data." },
                suspicionLevel: { type: Type.STRING, description: "Threat level of the finding: Low, Medium, High, or Critical." },
                potentialThreatType: { type: Type.STRING, description: "Most likely threat type: Botnet, Adware, etc." }
              },
              required: ['source', 'finding', 'reason', 'affectedEntity', 'firstSeen', 'occurrenceCount', 'suspicionLevel', 'potentialThreatType'],
            },
          },
          recommendations: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
        },
        required: ['overallAssessment', 'riskLevel', 'detailedConclusion', 'detailedFindings', 'recommendations'],
      },
    },
  });
  
  try {
    const jsonText = response.text.trim();
    const parsedJson = JSON.parse(jsonText);
    return parsedJson as AnalysisReport;
  } catch (error) {
    console.error("Failed to parse Gemini response:", response.text, error);
    throw new Error("Analysis returned an invalid format.");
  }
};