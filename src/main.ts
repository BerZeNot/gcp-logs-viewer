import './style.css';
import { GCPLogEntry } from './types';
import { renderLogs } from './renderer';

let allLogs: GCPLogEntry[] = [];
let searchTerm = '';

const fileInput = document.getElementById('file-input') as HTMLInputElement;
const importBtn = document.getElementById('import-btn') as HTMLButtonElement;
const clearBtn = document.getElementById('clear-btn') as HTMLButtonElement;
const searchInput = document.getElementById('search-input') as HTMLInputElement;
const logsContainer = document.getElementById('logs-container') as HTMLDivElement;
const logCount = document.getElementById('log-count') as HTMLSpanElement;
const fileName = document.getElementById('file-name') as HTMLSpanElement;

function filterLogs(logs: GCPLogEntry[], term: string): GCPLogEntry[] {
  if (!term) return logs;
  const lower = term.toLowerCase();
  return logs.filter((entry) => {
    const text = JSON.stringify(entry).toLowerCase();
    return text.includes(lower);
  });
}

function updateUI(): void {
  const filtered = filterLogs(allLogs, searchTerm);
  logCount.textContent = `${filtered.length} resultado${filtered.length !== 1 ? 's' : ''}`;
  renderLogs(logsContainer, filtered, searchTerm);
}

function loadFile(file: File): void {
  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const data = JSON.parse(e.target?.result as string);
      if (Array.isArray(data)) {
        allLogs = data as GCPLogEntry[];
      } else {
        allLogs = [data as GCPLogEntry];
      }
      fileName.textContent = file.name;
      clearBtn.classList.remove('hidden');
      updateUI();
    } catch (err) {
      alert('Erro ao ler arquivo JSON. Verifique se o formato está correto.');
      console.error(err);
    }
  };
  reader.readAsText(file);
}

importBtn.addEventListener('click', () => {
  fileInput.click();
});

fileInput.addEventListener('change', () => {
  const file = fileInput.files?.[0];
  if (file) {
    loadFile(file);
  }
});

clearBtn.addEventListener('click', () => {
  allLogs = [];
  searchTerm = '';
  searchInput.value = '';
  fileName.textContent = '';
  clearBtn.classList.add('hidden');
  fileInput.value = '';
  updateUI();
});

let debounceTimer: ReturnType<typeof setTimeout>;
searchInput.addEventListener('input', () => {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => {
    searchTerm = searchInput.value.trim();
    updateUI();
  }, 250);
});

// Drag and drop support
const dropZone = document.getElementById('drop-zone') as HTMLDivElement;

document.addEventListener('dragover', (e) => {
  e.preventDefault();
  dropZone.classList.remove('hidden');
});

document.addEventListener('dragleave', (e) => {
  if (e.relatedTarget === null) {
    dropZone.classList.add('hidden');
  }
});

document.addEventListener('drop', (e) => {
  e.preventDefault();
  dropZone.classList.add('hidden');
  const file = e.dataTransfer?.files[0];
  if (file && file.name.endsWith('.json')) {
    loadFile(file);
  }
});

updateUI();
