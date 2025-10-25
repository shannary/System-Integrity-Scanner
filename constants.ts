import type { DiagnosticStep } from './types';

export const getDiagnosticSteps = (t: (key: string) => string): DiagnosticStep[] => [
  {
    title: t('step1Title'),
    instructions: t('step1Instructions'),
    command: 'netstat -ano',
  },
  {
    title: t('step2Title'),
    instructions: t('step2Instructions'),
    command: 'tasklist',
  },
  {
    title: t('step3Title'),
    instructions: t('step3Instructions'),
    command: 'ipconfig /displaydns',
  },
  {
    title: t('step4Title'),
    instructions: t('step4Instructions'),
    command: 'type C:\\Windows\\System32\\drivers\\etc\\hosts',
  },
  {
    title: t('step5Title'),
    instructions: t('step5Instructions'),
    command: 'schtasks /query /fo LIST /v',
  },
  {
    title: t('step6Title'),
    instructions: t('step6Instructions'),
    command: 'wmic startup list full',
  },
  {
    title: t('step7Title'),
    instructions: t('step7Instructions'),
    command: 'driverquery',
  },
];