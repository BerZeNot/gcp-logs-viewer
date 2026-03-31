import { GCPLogEntry } from './types';
import { createSeverityIcon, getBadgeClass } from './icons';
import { formatTimestamp, getContainerName, isObject, isArray } from './formatter';
import { createElement, ChevronRight, ChevronDown } from 'lucide';

function createChevronRight(): SVGElement {
  return createElement(ChevronRight, { size: 14, color: '#5f6368', 'stroke-width': 2 }) as unknown as SVGElement;
}

function createChevronDown(): SVGElement {
  return createElement(ChevronDown, { size: 14, color: '#5f6368', 'stroke-width': 2 }) as unknown as SVGElement;
}

function escapeHtml(str: string): string {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

function highlightText(text: string, searchTerm: string): string {
  if (!searchTerm) return escapeHtml(text);
  const escaped = escapeHtml(text);
  const escapedTerm = escapeHtml(searchTerm);
  const regex = new RegExp(`(${escapedTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
  return escaped.replace(regex, '<mark class="search-highlight">$1</mark>');
}

function renderPrimitiveValue(value: unknown): string {
  if (typeof value === 'string') return `"${value}"`;
  return String(value);
}

function createCollapsibleObject(key: string, value: unknown, searchTerm: string, startCollapsed: boolean = true): HTMLElement {
  const wrapper = document.createElement('div');
  wrapper.className = 'my-1';

  const toggle = document.createElement('div');
  toggle.className = 'nested-toggle';

  const chevronContainer = document.createElement('span');
  chevronContainer.className = 'inline-flex items-center';

  const content = document.createElement('div');
  content.className = 'nested-content';

  if (startCollapsed) {
    chevronContainer.appendChild(createChevronRight());
    content.style.display = 'none';
  } else {
    chevronContainer.appendChild(createChevronDown());
    content.style.display = 'block';
  }

  const keyLabel = document.createElement('span');
  keyLabel.className = 'font-medium text-gray-700';
  keyLabel.innerHTML = highlightText(key, searchTerm);

  const preview = document.createElement('span');
  preview.className = 'text-gray-400 ml-1';
  if (isArray(value)) {
    preview.textContent = `(${value.length})`;
  } else if (isObject(value)) {
    preview.textContent = `(${Object.keys(value).length})`;
  }

  toggle.appendChild(chevronContainer);
  toggle.appendChild(keyLabel);
  toggle.appendChild(preview);

  toggle.addEventListener('click', (e) => {
    e.stopPropagation();
    const isHidden = content.style.display === 'none';
    content.style.display = isHidden ? 'block' : 'none';
    chevronContainer.innerHTML = '';
    chevronContainer.appendChild(isHidden ? createChevronDown() : createChevronRight());
  });

  if (isObject(value)) {
    for (const [k, v] of Object.entries(value)) {
      if (isObject(v) || isArray(v)) {
        content.appendChild(createCollapsibleObject(k, v, searchTerm, true));
      } else {
        const line = document.createElement('div');
        line.className = 'text-sm py-0.5 font-mono';
        line.innerHTML = `<span class="text-purple-600">${highlightText(k, searchTerm)}</span>: <span class="text-gray-800">${highlightText(renderPrimitiveValue(v), searchTerm)}</span>`;
        content.appendChild(line);
      }
    }
  } else if (isArray(value)) {
    value.forEach((item, index) => {
      if (isObject(item) || isArray(item)) {
        content.appendChild(createCollapsibleObject(String(index), item, searchTerm, true));
      } else {
        const line = document.createElement('div');
        line.className = 'text-sm py-0.5 font-mono';
        line.innerHTML = `<span class="text-purple-600">${index}</span>: <span class="text-gray-800">${highlightText(renderPrimitiveValue(item), searchTerm)}</span>`;
        content.appendChild(line);
      }
    });
  }

  wrapper.appendChild(toggle);
  wrapper.appendChild(content);
  return wrapper;
}

function renderLogDetails(entry: GCPLogEntry, searchTerm: string): HTMLElement {
  const container = document.createElement('div');
  container.className = 'p-4 bg-white border-t border-gray-100 font-mono text-sm';

  const knownKeys = ['textPayload', 'jsonPayload', 'insertId', 'resource', 'timestamp', 'severity', 'labels', 'logName', 'receiveTimestamp'];
  const allKeys = [...knownKeys, ...Object.keys(entry).filter(k => !knownKeys.includes(k))];

  for (const key of allKeys) {
    const value = entry[key];
    if (value === undefined) continue;

    if (isObject(value) || isArray(value)) {
      container.appendChild(createCollapsibleObject(key, value, searchTerm, true));
    } else {
      const line = document.createElement('div');
      line.className = 'py-0.5';
      line.innerHTML = `<span class="text-purple-600">${highlightText(key, searchTerm)}</span>: <span class="text-gray-800">${highlightText(renderPrimitiveValue(value), searchTerm)}</span>`;
      container.appendChild(line);
    }
  }

  return container;
}

export function renderLogRow(entry: GCPLogEntry, searchTerm: string): HTMLElement {
  const row = document.createElement('div');
  row.className = 'log-row';

  const summary = document.createElement('div');
  summary.className = 'flex items-center gap-3 px-4 py-2 text-sm';

  // Expand chevron
  const expandBtn = document.createElement('div');
  expandBtn.className = 'flex items-center justify-center w-4 h-4 flex-shrink-0 transition-transform';
  expandBtn.appendChild(createChevronRight());

  // Severity icon
  const severityContainer = document.createElement('div');
  severityContainer.className = 'severity-icon';
  severityContainer.title = entry.severity;
  severityContainer.appendChild(createSeverityIcon(entry.severity));

  // Timestamp
  const timestamp = document.createElement('span');
  timestamp.className = 'text-gray-500 whitespace-nowrap font-mono text-xs';
  timestamp.innerHTML = highlightText(formatTimestamp(entry.timestamp), searchTerm);

  // Resource badge
  const containerName = getContainerName(entry.resource);
  const badge = document.createElement('span');
  badge.className = `badge ${getBadgeClass(entry.severity)}`;
  badge.innerHTML = highlightText(containerName, searchTerm);

  // Text payload summary
  const text = document.createElement('span');
  text.className = 'text-gray-700 truncate min-w-0';
  const payload = entry.textPayload || (entry.jsonPayload ? JSON.stringify(entry.jsonPayload).substring(0, 200) : '');
  text.innerHTML = highlightText(payload, searchTerm);

  summary.appendChild(expandBtn);
  summary.appendChild(severityContainer);
  summary.appendChild(timestamp);
  summary.appendChild(badge);
  summary.appendChild(text);

  const details = document.createElement('div');
  details.style.display = 'none';

  let detailsRendered = false;

  summary.addEventListener('click', () => {
    const isExpanded = details.style.display !== 'none';
    if (!isExpanded) {
      if (!detailsRendered) {
        details.appendChild(renderLogDetails(entry, searchTerm));
        detailsRendered = true;
      }
      details.style.display = 'block';
      row.classList.add('expanded');
      expandBtn.innerHTML = '';
      expandBtn.appendChild(createChevronDown());
    } else {
      details.style.display = 'none';
      row.classList.remove('expanded');
      expandBtn.innerHTML = '';
      expandBtn.appendChild(createChevronRight());
    }
  });

  row.appendChild(summary);
  row.appendChild(details);

  return row;
}

export function renderLogs(container: HTMLElement, logs: GCPLogEntry[], searchTerm: string): void {
  container.innerHTML = '';

  if (logs.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'flex flex-col items-center justify-center py-20 text-gray-400';
    empty.innerHTML = `
      <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" class="mb-4 opacity-50"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
      <p class="text-lg font-medium">Nenhum log carregado</p>
      <p class="text-sm mt-1">Importe um arquivo JSON de logs da GCP para começar</p>
    `;
    container.appendChild(empty);
    return;
  }

  const fragment = document.createDocumentFragment();
  for (const entry of logs) {
    fragment.appendChild(renderLogRow(entry, searchTerm));
  }
  container.appendChild(fragment);
}
