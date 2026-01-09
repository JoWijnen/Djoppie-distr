// Djoppie Dashboard - Client-side JavaScript

// ============================================
// THEME TOGGLE
// ============================================

// Initialize theme from localStorage or default to dark
function initTheme() {
  const savedTheme = localStorage.getItem('djoppie-theme') || 'dark';
  if (savedTheme === 'light') {
    document.body.classList.add('light-mode');
    updateThemeLabel('LIGHT');
  } else {
    updateThemeLabel('DARK');
  }
}

function toggleTheme() {
  const isLight = document.body.classList.toggle('light-mode');
  const theme = isLight ? 'light' : 'dark';
  const label = isLight ? 'LIGHT' : 'DARK';

  localStorage.setItem('djoppie-theme', theme);
  updateThemeLabel(label);

  showToast(`[THEME] Switched to ${label} mode`, 'info');
  console.log(`> Theme changed to ${theme} mode`);
}

function updateThemeLabel(label) {
  const themeLabel = document.getElementById('theme-label');
  if (themeLabel) {
    themeLabel.textContent = label;
  }
}

// Initialize theme on page load
initTheme();

// ============================================
// UTILITY FUNCTIONS
// ============================================
function showLoading(message = '[EXEC] Processing request...', showProgress = false) {
  const loadingEl = document.getElementById('loading');
  const messageEl = document.getElementById('loading-message');
  const progressEl = document.getElementById('loading-progress');

  loadingEl.classList.remove('hidden');

  if (messageEl) {
    messageEl.textContent = message;
  }

  if (showProgress && progressEl) {
    progressEl.classList.remove('hidden');
    setLoadingProgress(0);
  } else if (progressEl) {
    progressEl.classList.add('hidden');
  }
}

function hideLoading() {
  document.getElementById('loading').classList.add('hidden');

  // Reset progress bar
  const progressEl = document.getElementById('loading-progress');
  if (progressEl) {
    progressEl.classList.add('hidden');
  }
  setLoadingProgress(0);
}

function setLoadingProgress(percent) {
  const fillEl = document.getElementById('loading-progress-fill');
  const textEl = document.getElementById('loading-progress-text');

  if (fillEl) {
    fillEl.style.width = `${percent}%`;
  }

  if (textEl) {
    textEl.textContent = `${Math.round(percent)}%`;
  }
}

function updateLoadingMessage(message) {
  const messageEl = document.getElementById('loading-message');
  if (messageEl) {
    messageEl.textContent = message;
  }
}

function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;

  const icon = type === 'success' ? '[OK]' : type === 'error' ? '[ERR]' : type === 'warning' ? '[WARN]' : '[INFO]';
  toast.innerHTML = `<strong>${icon}</strong> <span>${message}</span>`;

  container.appendChild(toast);

  setTimeout(() => {
    toast.style.animation = 'slideIn 0.3s ease reverse';
    setTimeout(() => toast.remove(), 300);
  }, 4000);
}

function showSection(sectionId) {
  // Hide all sections
  document.querySelectorAll('.section').forEach(section => {
    if (section.id && section.id !== 'loading') {
      section.classList.add('hidden');
    }
  });

  // Show requested section
  const section = document.getElementById(sectionId);
  if (section) {
    section.classList.remove('hidden');
    section.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

function displayError(containerId, error) {
  const container = document.getElementById(containerId);
  container.innerHTML = `
    <div class="alert alert-danger">
      <strong>Fout:</strong> ${error}
    </div>
  `;
}

// API Functions
async function apiGet(endpoint) {
  showLoading();
  try {
    const response = await fetch(`/api${endpoint}`);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return await response.json();
  } catch (error) {
    showToast(`API fout: ${error.message}`, 'error');
    throw error;
  } finally {
    hideLoading();
  }
}

async function apiPost(endpoint, data) {
  showLoading();
  try {
    const response = await fetch(`/api${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return await response.json();
  } catch (error) {
    showToast(`API fout: ${error.message}`, 'error');
    throw error;
  } finally {
    hideLoading();
  }
}

// Check Computer Status
async function checkStatus() {
  const hostname = document.getElementById('status-hostname').value.trim();
  const resultContainer = document.getElementById('status-result');

  if (!hostname) {
    showToast('Voer een hostnaam in', 'warning');
    return;
  }

  try {
    const data = await apiGet(`/status/${hostname}`);

    const pingStatus = data.Ping ? 'online' : 'offline';
    const winrmStatus = data.WinRM ? 'online' : 'offline';

    resultContainer.innerHTML = `
      <div class="alert alert-info">
        <strong>Status voor ${data.Target}</strong>
      </div>
      <div style="display: flex; gap: 10px; flex-wrap: wrap;">
        <div class="status-badge status-${pingStatus}">
          Ping: ${data.Ping ? '✓ Online' : '✗ Offline'}
        </div>
        <div class="status-badge status-${winrmStatus}">
          WinRM: ${data.WinRM ? '✓ Beschikbaar' : '✗ Niet beschikbaar'}
        </div>
      </div>
      ${data.Error ? `<div class="alert alert-danger" style="margin-top: 15px;"><strong>Fout:</strong> ${data.Error}</div>` : ''}
    `;

    if (data.Ping && data.WinRM) {
      showToast(`${hostname} is online en bereikbaar!`, 'success');
    } else {
      showToast(`${hostname} is niet volledig bereikbaar`, 'warning');
    }
  } catch (error) {
    displayError('status-result', error.message);
  }
}

// Load Profiles
async function loadProfiles() {
  const resultContainer = document.getElementById('profiles-result');

  try {
    const profiles = await apiGet('/profiles');

    if (!profiles || profiles.length === 0) {
      resultContainer.innerHTML = '<p>Geen profielen gevonden.</p>';
      return;
    }

    let html = '<table class="data-table"><thead><tr><th>Naam</th><th>Type</th><th>Packages</th><th>Acties</th></tr></thead><tbody>';

    profiles.forEach(profile => {
      html += `
        <tr>
          <td><strong>${profile.Name}</strong></td>
          <td><span class="profile-badge">${profile.Type}</span></td>
          <td>${profile.Packages} package(s)</td>
          <td><button class="btn btn-secondary" onclick="viewProfile('${profile.Name}')">Details</button></td>
        </tr>
      `;
    });

    html += '</tbody></table>';
    resultContainer.innerHTML = html;
    showToast(`${profiles.length} profiel(en) geladen`, 'success');
  } catch (error) {
    displayError('profiles-result', error.message);
  }
}

// View Profile Details
async function viewProfile(name) {
  try {
    const profile = await apiGet(`/profile/${name}`);

    const html = `
      <div class="alert alert-info">
        <strong>Profiel Details: ${profile.name}</strong>
      </div>
      <p><strong>Type:</strong> ${profile.type}</p>
      <p><strong>Packages:</strong></p>
      <ul>
        ${profile.packages.map(pkg => `<li>${pkg}</li>`).join('')}
      </ul>
    `;

    const container = document.getElementById('profiles-result');
    container.innerHTML = html + container.innerHTML;
    showToast(`Profiel ${name} details geladen`, 'success');
  } catch (error) {
    showToast(`Fout bij laden profiel: ${error.message}`, 'error');
  }
}

// View Assignments
async function viewAssignments() {
  const hostname = document.getElementById('view-hostname').value.trim();
  const resultContainer = document.getElementById('assignments-result');

  if (!hostname) {
    showToast('Voer een hostnaam in', 'warning');
    return;
  }

  try {
    const data = await apiGet(`/assignments/${hostname}`);

    if (!data.profiles || data.profiles.length === 0) {
      resultContainer.innerHTML = `
        <div class="alert alert-warning">
          Geen profielen toegewezen aan <strong>${hostname}</strong>
        </div>
      `;
      return;
    }

    let html = `
      <div class="alert alert-success">
        <strong>${hostname}</strong> heeft ${data.profiles.length} profiel(en) toegewezen
      </div>
      <div style="display: flex; gap: 10px; flex-wrap: wrap; margin-top: 15px;">
    `;

    data.profiles.forEach(profile => {
      html += `<span class="profile-badge">${profile}</span>`;
    });

    html += '</div>';
    resultContainer.innerHTML = html;
    showToast('Toewijzingen geladen', 'success');
  } catch (error) {
    displayError('assignments-result', error.message);
  }
}

// Assign Profile
async function assignProfile() {
  const hostname = document.getElementById('assign-hostname').value.trim();
  const profile = document.getElementById('assign-profile').value.trim();

  if (!hostname || !profile) {
    showToast('Voer hostnaam en profiel in', 'warning');
    return;
  }

  try {
    const result = await apiPost('/assign', { target: hostname, profile: profile });
    showToast(result.message || `Profiel ${profile} toegewezen aan ${hostname}`, 'success');

    // Clear inputs
    document.getElementById('assign-hostname').value = '';
    document.getElementById('assign-profile').value = '';
  } catch (error) {
    showToast(`Fout bij toewijzen: ${error.message}`, 'error');
  }
}

// Unassign Profile
async function unassignProfile() {
  const hostname = document.getElementById('assign-hostname').value.trim();
  const profile = document.getElementById('assign-profile').value.trim();

  if (!hostname || !profile) {
    showToast('Voer hostnaam en profiel in', 'warning');
    return;
  }

  try {
    const result = await apiPost('/unassign', { target: hostname, profile: profile });
    showToast(result.message || `Profiel ${profile} verwijderd van ${hostname}`, 'success');

    // Clear inputs
    document.getElementById('assign-hostname').value = '';
    document.getElementById('assign-profile').value = '';
  } catch (error) {
    showToast(`Fout bij verwijderen: ${error.message}`, 'error');
  }
}

// Enforce Profile
async function enforceProfile() {
  const hostname = document.getElementById('enforce-hostname').value.trim();
  const resultContainer = document.getElementById('enforce-result');

  if (!hostname) {
    showToast('Voer een hostnaam in', 'warning');
    return;
  }

  if (!confirm(`Software installeren op ${hostname}? Dit kan enkele minuten duren.`)) {
    return;
  }

  // Show custom loading message for enforce operation
  showLoading(`[ENFORCE] Installeren op ${hostname}...`);

  try {
    const response = await fetch(`/api/enforce/${hostname}`);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const results = await response.json();

    if (!results || results.length === 0) {
      resultContainer.innerHTML = '<p>Geen resultaten ontvangen.</p>';
      return;
    }

    let html = '<div class="alert alert-success"><strong>Enforce voltooid!</strong></div>';

    results.forEach(item => {
      const statusClass = item.Status === 'Installed' || item.Status === 'AlreadyInstalled' ? 'installed' :
                         item.Status === 'Failed' ? 'failed' : 'unknown';

      html += `
        <div class="package-status ${statusClass}">
          <strong>${item.Package}</strong>
          <span>(${item.Engine})</span>
          <span style="margin-left: auto; font-weight: 600;">${item.Status}</span>
        </div>
      `;
    });

    resultContainer.innerHTML = html;
    showToast(`Enforce voltooid voor ${hostname}`, 'success');
  } catch (error) {
    showToast(`Enforce fout: ${error.message}`, 'error');
    displayError('enforce-result', error.message);
  } finally {
    hideLoading();
  }
}

// Get Software Inventory
async function getSoftware() {
  const hostname = document.getElementById('software-hostname').value.trim();
  const resultContainer = document.getElementById('software-result');

  if (!hostname) {
    showToast('Voer een hostnaam in', 'warning');
    return;
  }

  try {
    const software = await apiGet(`/software/${hostname}`);

    if (!software || software.length === 0) {
      resultContainer.innerHTML = '<p>Geen software gevonden.</p>';
      return;
    }

    let html = `
      <div class="alert alert-info">
        <strong>${software.length} software items gevonden op ${hostname}</strong>
      </div>
      <table class="data-table">
        <thead>
          <tr>
            <th>Naam</th>
            <th>Versie</th>
            <th>Uitgever</th>
            <th>Install Datum</th>
          </tr>
        </thead>
        <tbody>
    `;

    software.forEach(item => {
      html += `
        <tr>
          <td><strong>${item.Name || 'N/A'}</strong></td>
          <td>${item.Version || 'N/A'}</td>
          <td>${item.Publisher || 'N/A'}</td>
          <td>${item.InstallDate || 'N/A'}</td>
        </tr>
      `;
    });

    html += '</tbody></table>';
    resultContainer.innerHTML = html;
    showToast(`${software.length} software items geladen`, 'success');
  } catch (error) {
    displayError('software-result', error.message);
  }
}

// ============================================
// BULK OPERATIONS
// ============================================

let bulkResults = [];

function loadTargetsFromFile() {
  document.getElementById('bulk-file-input').click();
}

function handleFileSelect(event) {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (e) => {
    document.getElementById('bulk-targets').value = e.target.result;
    showToast(`Bestand ${file.name} geladen`, 'success');
  };
  reader.readAsText(file);
}

function clearBulkTargets() {
  document.getElementById('bulk-targets').value = '';
  document.getElementById('bulk-result').innerHTML = '';
  document.getElementById('bulk-progress').style.display = 'none';
  document.getElementById('export-bulk-btn').style.display = 'none';
  bulkResults = [];
}

function getTargetsFromTextarea() {
  const text = document.getElementById('bulk-targets').value;
  return text.split('\n')
    .map(line => line.trim())
    .filter(line => line.length > 0);
}

async function bulkCheckStatus() {
  const targets = getTargetsFromTextarea();
  if (targets.length === 0) {
    showToast('Voer targets in', 'warning');
    return;
  }

  bulkResults = [];
  const resultContainer = document.getElementById('bulk-result');
  const progressContainer = document.getElementById('bulk-progress');
  const progressFill = document.getElementById('progress-fill');
  const progressText = document.getElementById('progress-text');

  progressContainer.style.display = 'block';
  progressFill.style.width = '0%';
  progressText.textContent = `0 / ${targets.length} voltooid`;

  let completed = 0;
  const results = [];

  for (const target of targets) {
    try {
      const data = await apiGet(`/status/${target}`);
      results.push({ target, data, success: true });
    } catch (error) {
      results.push({ target, error: error.message, success: false });
    }

    completed++;
    const percentage = (completed / targets.length) * 100;
    progressFill.style.width = `${percentage}%`;
    progressText.textContent = `${completed} / ${targets.length} voltooid`;
  }

  bulkResults = results;
  displayBulkStatusResults(results);
  document.getElementById('export-bulk-btn').style.display = 'inline-block';
  showToast(`Bulk status check voltooid (${results.length} targets)`, 'success');
}

function displayBulkStatusResults(results) {
  const container = document.getElementById('bulk-result');

  let html = '<table class="bulk-results-table"><thead><tr><th>Target</th><th>Ping</th><th>WinRM</th><th>Status</th></tr></thead><tbody>';

  results.forEach(result => {
    if (result.success) {
      const ping = result.data.Ping ? '✓' : '✗';
      const winrm = result.data.WinRM ? '✓' : '✗';
      const status = result.data.Ping && result.data.WinRM ? 'Online' : 'Offline';
      const statusClass = result.data.Ping && result.data.WinRM ? 'online' : 'offline';

      html += `
        <tr>
          <td><strong>${result.target}</strong></td>
          <td>${ping}</td>
          <td>${winrm}</td>
          <td><span class="status-badge status-${statusClass}">${status}</span></td>
        </tr>
      `;
    } else {
      html += `
        <tr>
          <td><strong>${result.target}</strong></td>
          <td colspan="3"><span class="status-badge status-offline">Error: ${result.error}</span></td>
        </tr>
      `;
    }
  });

  html += '</tbody></table>';
  container.innerHTML = html;
}

async function bulkEnforce() {
  const targets = getTargetsFromTextarea();
  if (targets.length === 0) {
    showToast('Voer targets in', 'warning');
    return;
  }

  if (!confirm(`Software enforce op ${targets.length} computers? Dit kan lang duren!`)) {
    return;
  }

  bulkResults = [];
  const resultContainer = document.getElementById('bulk-result');
  const progressContainer = document.getElementById('bulk-progress');
  const progressFill = document.getElementById('progress-fill');
  const progressText = document.getElementById('progress-text');

  progressContainer.style.display = 'block';
  progressFill.style.width = '0%';
  progressText.textContent = `0 / ${targets.length} voltooid`;

  let completed = 0;
  const results = [];

  for (const target of targets) {
    try {
      const data = await apiGet(`/enforce/${target}`);
      results.push({ target, data, success: true });
    } catch (error) {
      results.push({ target, error: error.message, success: false });
    }

    completed++;
    const percentage = (completed / targets.length) * 100;
    progressFill.style.width = `${percentage}%`;
    progressText.textContent = `${completed} / ${targets.length} voltooid`;
  }

  bulkResults = results;
  displayBulkEnforceResults(results);
  document.getElementById('export-bulk-btn').style.display = 'inline-block';
  showToast(`Bulk enforce voltooid (${results.length} targets)`, 'success');
}

function displayBulkEnforceResults(results) {
  const container = document.getElementById('bulk-result');

  let html = '<table class="bulk-results-table"><thead><tr><th>Target</th><th>Status</th><th>Details</th></tr></thead><tbody>';

  results.forEach(result => {
    if (result.success) {
      const installed = result.data.filter(p => p.Status === 'Installed').length;
      const alreadyInstalled = result.data.filter(p => p.Status === 'AlreadyInstalled').length;
      const failed = result.data.filter(p => p.Status === 'Failed').length;

      html += `
        <tr>
          <td><strong>${result.target}</strong></td>
          <td><span class="status-badge status-online">Success</span></td>
          <td>Installed: ${installed}, Already: ${alreadyInstalled}, Failed: ${failed}</td>
        </tr>
      `;
    } else {
      html += `
        <tr>
          <td><strong>${result.target}</strong></td>
          <td><span class="status-badge status-offline">Error</span></td>
          <td>${result.error}</td>
        </tr>
      `;
    }
  });

  html += '</tbody></table>';
  container.innerHTML = html;
}

async function bulkGetSoftware() {
  const targets = getTargetsFromTextarea();
  if (targets.length === 0) {
    showToast('Voer targets in', 'warning');
    return;
  }

  bulkResults = [];
  const resultContainer = document.getElementById('bulk-result');
  const progressContainer = document.getElementById('bulk-progress');
  const progressFill = document.getElementById('progress-fill');
  const progressText = document.getElementById('progress-text');

  progressContainer.style.display = 'block';
  progressFill.style.width = '0%';
  progressText.textContent = `0 / ${targets.length} voltooid`;

  let completed = 0;
  const results = [];

  for (const target of targets) {
    try {
      const data = await apiGet(`/software/${target}`);
      results.push({ target, data, success: true });
    } catch (error) {
      results.push({ target, error: error.message, success: false });
    }

    completed++;
    const percentage = (completed / targets.length) * 100;
    progressFill.style.width = `${percentage}%`;
    progressText.textContent = `${completed} / ${targets.length} voltooid`;
  }

  bulkResults = results;
  displayBulkSoftwareResults(results);
  document.getElementById('export-bulk-btn').style.display = 'inline-block';
  showToast(`Bulk software inventaris voltooid (${results.length} targets)`, 'success');
}

function displayBulkSoftwareResults(results) {
  const container = document.getElementById('bulk-result');

  let html = '<table class="bulk-results-table"><thead><tr><th>Target</th><th>Software Count</th><th>Status</th></tr></thead><tbody>';

  results.forEach(result => {
    if (result.success) {
      html += `
        <tr>
          <td><strong>${result.target}</strong></td>
          <td>${result.data.length} packages</td>
          <td><span class="status-badge status-online">Success</span></td>
        </tr>
      `;
    } else {
      html += `
        <tr>
          <td><strong>${result.target}</strong></td>
          <td>-</td>
          <td><span class="status-badge status-offline">Error: ${result.error}</span></td>
        </tr>
      `;
    }
  });

  html += '</tbody></table>';
  container.innerHTML = html;
}

function exportBulkResults() {
  if (bulkResults.length === 0) {
    showToast('Geen resultaten om te exporteren', 'warning');
    return;
  }

  const csv = convertToCSV(bulkResults);
  downloadFile(csv, `bulk-results-${Date.now()}.csv`, 'text/csv');
  showToast('Bulk resultaten geëxporteerd', 'success');
}

// ============================================
// MONITORING
// ============================================

let monitoringInterval = null;
let monitoringData = [];

async function startMonitoring() {
  const targets = document.getElementById('monitor-targets').value
    .split('\n')
    .map(line => line.trim())
    .filter(line => line.length > 0);

  if (targets.length === 0) {
    showToast('Voer targets in', 'warning');
    return;
  }

  const interval = parseInt(document.getElementById('monitor-interval').value) * 1000;

  document.getElementById('start-monitor-btn').style.display = 'none';
  document.getElementById('stop-monitor-btn').style.display = 'inline-block';

  showToast('Monitoring gestart', 'success');

  // Run first check immediately
  await refreshMonitoring();

  // Set up interval
  monitoringInterval = setInterval(refreshMonitoring, interval);
}

function stopMonitoring() {
  if (monitoringInterval) {
    clearInterval(monitoringInterval);
    monitoringInterval = null;
  }

  document.getElementById('start-monitor-btn').style.display = 'inline-block';
  document.getElementById('stop-monitor-btn').style.display = 'none';

  showToast('Monitoring gestopt', 'info');
}

async function refreshMonitoring() {
  const targets = document.getElementById('monitor-targets').value
    .split('\n')
    .map(line => line.trim())
    .filter(line => line.length > 0);

  if (targets.length === 0) return;

  const results = [];

  for (const target of targets) {
    try {
      const data = await apiGet(`/status/${target}`);
      results.push({ target, ...data, timestamp: new Date() });
    } catch (error) {
      results.push({ target, error: error.message, Ping: false, WinRM: false, timestamp: new Date() });
    }
  }

  monitoringData = results;
  displayMonitoringResults(results);
}

function displayMonitoringResults(results) {
  const statsContainer = document.getElementById('monitoring-stats');
  const resultContainer = document.getElementById('monitoring-result');

  // Calculate stats
  const online = results.filter(r => r.Ping && r.WinRM).length;
  const offline = results.filter(r => !r.Ping).length;
  const partial = results.filter(r => r.Ping && !r.WinRM).length;

  // Display stats
  statsContainer.innerHTML = `
    <div class="stat-card online">
      <h4>Online</h4>
      <div class="stat-value">${online}</div>
    </div>
    <div class="stat-card offline">
      <h4>Offline</h4>
      <div class="stat-value">${offline}</div>
    </div>
    <div class="stat-card warning">
      <h4>Partial</h4>
      <div class="stat-value">${partial}</div>
    </div>
    <div class="stat-card">
      <h4>Total</h4>
      <div class="stat-value">${results.length}</div>
    </div>
  `;

  // Display grid
  let html = '<div class="monitoring-grid">';

  results.forEach(result => {
    const statusClass = result.Ping && result.WinRM ? 'online' : 'offline';
    const statusText = result.Ping && result.WinRM ? 'Online' : 'Offline';
    const time = result.timestamp.toLocaleTimeString();

    html += `
      <div class="monitor-card ${statusClass}">
        <h4>${result.Target || result.target}</h4>
        <div class="monitor-status">
          <span>Ping:</span>
          <strong>${result.Ping ? '✓ Online' : '✗ Offline'}</strong>
        </div>
        <div class="monitor-status">
          <span>WinRM:</span>
          <strong>${result.WinRM ? '✓ Online' : '✗ Offline'}</strong>
        </div>
        <div class="monitor-timestamp">Last check: ${time}</div>
      </div>
    `;
  });

  html += '</div>';
  resultContainer.innerHTML = html;
}

// ============================================
// EXPORT / IMPORT
// ============================================

function convertToCSV(data) {
  if (!data || data.length === 0) return '';

  const headers = Object.keys(data[0]);
  const csvRows = [headers.join(',')];

  data.forEach(row => {
    const values = headers.map(header => {
      const value = row[header];
      if (typeof value === 'object') return JSON.stringify(value);
      return `"${value}"`;
    });
    csvRows.push(values.join(','));
  });

  return csvRows.join('\n');
}

function downloadFile(content, filename, contentType) {
  const blob = new Blob([content], { type: contentType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

async function exportProfiles(format) {
  try {
    const profiles = await apiGet('/profiles');

    if (format === 'json') {
      const json = JSON.stringify(profiles, null, 2);
      downloadFile(json, `profiles-${Date.now()}.json`, 'application/json');
    } else if (format === 'csv') {
      const csv = convertToCSV(profiles);
      downloadFile(csv, `profiles-${Date.now()}.csv`, 'text/csv');
    }

    showToast(`Profielen geëxporteerd als ${format.toUpperCase()}`, 'success');
  } catch (error) {
    showToast(`Export fout: ${error.message}`, 'error');
  }
}

async function exportAssignments(format) {
  try {
    // Get assignments from data file via API
    const response = await fetch('/api/assignments-all');
    const assignments = await response.json();

    if (format === 'json') {
      const json = JSON.stringify(assignments, null, 2);
      downloadFile(json, `assignments-${Date.now()}.json`, 'application/json');
    } else if (format === 'csv') {
      // Convert to flat structure for CSV
      const flat = [];
      Object.keys(assignments).forEach(target => {
        assignments[target].forEach(profile => {
          flat.push({ target, profile });
        });
      });
      const csv = convertToCSV(flat);
      downloadFile(csv, `assignments-${Date.now()}.csv`, 'text/csv');
    }

    showToast(`Toewijzingen geëxporteerd als ${format.toUpperCase()}`, 'success');
  } catch (error) {
    showToast(`Export fout: ${error.message}`, 'error');
  }
}

function exportMonitoring(format) {
  if (monitoringData.length === 0) {
    showToast('Geen monitoring data beschikbaar', 'warning');
    return;
  }

  if (format === 'json') {
    const json = JSON.stringify(monitoringData, null, 2);
    downloadFile(json, `monitoring-${Date.now()}.json`, 'application/json');
  } else if (format === 'csv') {
    const csv = convertToCSV(monitoringData);
    downloadFile(csv, `monitoring-${Date.now()}.csv`, 'text/csv');
  }

  showToast(`Monitoring data geëxporteerd als ${format.toUpperCase()}`, 'success');
}

function exportSoftware() {
  const hostname = document.getElementById('software-hostname').value.trim();
  const resultContainer = document.getElementById('software-result');

  // Extract data from the table
  const table = resultContainer.querySelector('.data-table');
  if (!table) {
    showToast('Geen software data om te exporteren', 'warning');
    return;
  }

  const rows = table.querySelectorAll('tbody tr');
  const data = [];

  rows.forEach(row => {
    const cells = row.querySelectorAll('td');
    data.push({
      Name: cells[0]?.textContent || '',
      Version: cells[1]?.textContent || '',
      Publisher: cells[2]?.textContent || '',
      InstallDate: cells[3]?.textContent || ''
    });
  });

  const csv = convertToCSV(data);
  downloadFile(csv, `software-${hostname}-${Date.now()}.csv`, 'text/csv');
  showToast(`Software inventaris geëxporteerd voor ${hostname}`, 'success');
}

async function importData() {
  const fileInput = document.getElementById('import-file');
  const file = fileInput.files[0];

  if (!file) {
    showToast('Selecteer een bestand', 'warning');
    return;
  }

  const reader = new FileReader();
  reader.onload = async (e) => {
    try {
      const data = JSON.parse(e.target.result);
      // Send to server for processing
      await apiPost('/import', data);
      showToast('Data succesvol geïmporteerd', 'success');
    } catch (error) {
      showToast(`Import fout: ${error.message}`, 'error');
    }
  };
  reader.readAsText(file);
}

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
  // Enter key in input fields
  if (e.key === 'Enter') {
    const activeElement = document.activeElement;

    if (activeElement.id === 'status-hostname') {
      checkStatus();
    } else if (activeElement.id === 'view-hostname') {
      viewAssignments();
    } else if (activeElement.id === 'enforce-hostname') {
      enforceProfile();
    } else if (activeElement.id === 'software-hostname') {
      getSoftware();
    }
  }
});

// Initialize
console.log('> DJOPPIE DISTCTL v0.2.0');
console.log('> System initialized');
console.log('> Modules loaded: [Status, Profiles, Assignments, Enforce, Bulk, Monitor, Export]');
console.log('> Ready for commands');
showToast('[SYS] Djoppie DistCtl v0.2.0 ready', 'success');
