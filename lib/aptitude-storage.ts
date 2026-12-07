import { isAptitudeReport, type AptitudeReport } from './aptitude-report';

const latestKey = 'lifenavigator:latest-aptitude-report:v1';
let lastReport: AptitudeReport | null = null;

export function saveAptitudeReport(report: AptitudeReport) {
  lastReport = report;
  try { localStorage.setItem(latestKey, JSON.stringify(report)); }
  catch { /* In-memory copy remains available for this page session. */ }
}

export function readAptitudeReport(): AptitudeReport | null {
  if (lastReport) return lastReport;
  try {
    const value = JSON.parse(localStorage.getItem(latestKey) ?? 'null');
    return isAptitudeReport(value) ? value : null;
  } catch { return null; }
}
