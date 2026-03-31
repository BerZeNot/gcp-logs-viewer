import { createElement, Info, AlertTriangle, XCircle, Bug, Bell, AlertOctagon, CircleDot, Flame, HelpCircle } from 'lucide';

const SEVERITY_CONFIG: Record<string, { icon: Parameters<typeof createElement>[0]; color: string; label: string }> = {
  DEFAULT: { icon: HelpCircle, color: '#5f6368', label: 'Default' },
  DEBUG: { icon: Bug, color: '#9aa0a6', label: 'Debug' },
  INFO: { icon: Info, color: '#1a73e8', label: 'Info' },
  NOTICE: { icon: CircleDot, color: '#1a73e8', label: 'Notice' },
  WARNING: { icon: AlertTriangle, color: '#f9ab00', label: 'Warning' },
  ERROR: { icon: XCircle, color: '#d93025', label: 'Error' },
  CRITICAL: { icon: Flame, color: '#a50e0e', label: 'Critical' },
  ALERT: { icon: Bell, color: '#a50e0e', label: 'Alert' },
  EMERGENCY: { icon: AlertOctagon, color: '#a50e0e', label: 'Emergency' },
};

export function getSeverityConfig(severity: string) {
  return SEVERITY_CONFIG[severity.toUpperCase()] || SEVERITY_CONFIG.DEFAULT;
}

export function createSeverityIcon(severity: string): SVGElement {
  const config = getSeverityConfig(severity);
  const svg = createElement(config.icon, {
    size: 16,
    color: config.color,
    'stroke-width': 2,
  }) as unknown as SVGElement;
  return svg;
}

export function getBadgeClass(severity: string): string {
  const s = severity.toUpperCase();
  if (s === 'ERROR' || s === 'CRITICAL' || s === 'ALERT' || s === 'EMERGENCY') return 'badge-error';
  if (s === 'WARNING') return 'badge-warning';
  if (s === 'INFO' || s === 'NOTICE') return 'badge-info';
  if (s === 'DEBUG') return 'badge-debug';
  return 'badge-default';
}
