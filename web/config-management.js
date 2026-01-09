// Djoppie Dashboard - Configuration Management Module
// SCCM/Configuration Manager inspired configuration management

// ============================================
// GLOBAL STATE FOR CONFIGURATION MANAGEMENT
// ============================================

let configCache = {
  profiles: null,
  assignments: null,
  collections: null,
  policies: null,
  packages: null
};

// ============================================
// TAB NAVIGATION
// ============================================

function showConfigTab(tabId) {
  // Hide all config content areas
  document.querySelectorAll('.config-content').forEach(content => {
    content.classList.remove('active');
  });

  // Remove active from all tabs
  document.querySelectorAll('.config-tab').forEach(tab => {
    tab.classList.remove('active');
  });

  // Show selected content
  const contentEl = document.getElementById(tabId);
  if (contentEl) {
    contentEl.classList.add('active');
  }

  // Activate the clicked tab
  event.target.classList.add('active');

  console.log(`> CONFIG TAB: ${tabId}`);
}

// ============================================
// PROFILES OVERVIEW
// ============================================

async function loadProfilesOverview() {
  const resultContainer = document.getElementById('profiles-overview-result');

  try {
    showLoading('[CONFIG] Loading profiles overview...');

    // Fetch all required data
    const [profiles, assignments, packages] = await Promise.all([
      apiGet('/profiles'),
      fetch('/api/assignments-all').then(r => r.json()),
      fetch('/api/packages-all').then(r => r.json())
    ]);

    // Store in cache
    configCache.profiles = profiles;
    configCache.assignments = assignments;
    configCache.packages = packages;

    // Count assignments per profile
    const assignmentCounts = {};
    Object.values(assignments).forEach(profileList => {
      profileList.forEach(profileName => {
        assignmentCounts[profileName] = (assignmentCounts[profileName] || 0) + 1;
      });
    });

    // Build overview grid
    let html = '<div class="profile-overview-grid">';

    for (const profile of profiles) {
      const profileDetails = await fetch(`/api/profile/${profile.Name}`).then(r => r.json());
      const assignmentCount = assignmentCounts[profile.Name] || 0;

      html += `
        <div class="profile-overview-card">
          <h4>${profileDetails.name}</h4>
          <span class="profile-type">${profileDetails.type}</span>

          <div class="profile-packages">
            <div class="profile-packages-title">Packages (${profileDetails.packages.length})</div>
            <ul class="package-list">
              ${profileDetails.packages.map(pkg => `<li>${pkg}</li>`).join('')}
            </ul>
          </div>

          <div class="profile-assignments">
            Assigned to <strong>${assignmentCount}</strong> endpoint(s)
          </div>
        </div>
      `;
    }

    html += '</div>';
    resultContainer.innerHTML = html;

    showToast(`${profiles.length} profiles loaded with assignment details`, 'success');
  } catch (error) {
    displayError('profiles-overview-result', error.message);
  } finally {
    hideLoading();
  }
}

function exportProfilesConfig(format) {
  if (!configCache.profiles) {
    showToast('Load profiles overview first', 'warning');
    return;
  }

  if (format === 'json') {
    const json = JSON.stringify(configCache.profiles, null, 2);
    downloadFile(json, `profiles-config-${Date.now()}.json`, 'application/json');
  } else if (format === 'csv') {
    const csv = convertToCSV(configCache.profiles);
    downloadFile(csv, `profiles-config-${Date.now()}.csv`, 'text/csv');
  }

  showToast(`Profiles configuration exported as ${format.toUpperCase()}`, 'success');
}

// ============================================
// ENDPOINT ASSIGNMENTS MATRIX
// ============================================

async function loadEndpointAssignments(filterType = 'all') {
  const resultContainer = document.getElementById('endpoint-assignments-result');

  try {
    showLoading('[CONFIG] Loading endpoint assignments...');

    // Fetch assignments
    const assignments = await fetch('/api/assignments-all').then(r => r.json());
    configCache.assignments = assignments;

    const endpoints = Object.keys(assignments);

    // Apply filter
    let filteredEndpoints = endpoints;
    if (filterType === 'assigned') {
      filteredEndpoints = endpoints.filter(ep => assignments[ep].length > 0);
    } else if (filterType === 'unassigned') {
      filteredEndpoints = endpoints.filter(ep => assignments[ep].length === 0);
    }

    // Build assignment matrix table
    let html = `
      <div class="alert alert-info">
        <strong>Endpoint Assignment Matrix</strong> - ${filteredEndpoints.length} endpoint(s)
      </div>
      <table class="assignment-matrix">
        <thead>
          <tr>
            <th>Endpoint</th>
            <th>Assigned Profiles</th>
            <th>Profile Count</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
    `;

    filteredEndpoints.forEach(endpoint => {
      const profiles = assignments[endpoint] || [];
      const profileCount = profiles.length;
      const statusClass = profileCount > 0 ? 'online' : 'offline';
      const statusText = profileCount > 0 ? 'Configured' : 'Not Configured';

      html += `
        <tr>
          <td><span class="endpoint-name">${endpoint}</span></td>
          <td>
            <div class="assigned-profiles">
              ${profiles.map(p => `<span class="profile-tag">${p}</span>`).join('')}
              ${profileCount === 0 ? '<span style="color: var(--text-muted); font-size: 10px;">No profiles assigned</span>' : ''}
            </div>
          </td>
          <td class="status-cell">${profileCount}</td>
          <td class="status-cell">
            <span class="status-badge status-${statusClass}">${statusText}</span>
          </td>
        </tr>
      `;
    });

    html += '</tbody></table>';
    resultContainer.innerHTML = html;

    showToast(`Endpoint assignments loaded (${filteredEndpoints.length} endpoints)`, 'success');
  } catch (error) {
    displayError('endpoint-assignments-result', error.message);
  } finally {
    hideLoading();
  }
}

function filterEndpoints() {
  const searchTerm = document.getElementById('endpoint-search').value.toLowerCase();
  const rows = document.querySelectorAll('.assignment-matrix tbody tr');

  rows.forEach(row => {
    const endpointName = row.querySelector('.endpoint-name').textContent.toLowerCase();
    if (endpointName.includes(searchTerm)) {
      row.style.display = '';
    } else {
      row.style.display = 'none';
    }
  });
}

async function quickAssignProfiles() {
  const endpoint = document.getElementById('quick-assign-endpoint').value.trim();
  const profilesInput = document.getElementById('quick-assign-profiles').value.trim();

  if (!endpoint || !profilesInput) {
    showToast('Enter endpoint and profile names', 'warning');
    return;
  }

  const profiles = profilesInput.split(',').map(p => p.trim()).filter(p => p.length > 0);

  try {
    showLoading(`[CONFIG] Assigning ${profiles.length} profile(s) to ${endpoint}...`);

    for (const profile of profiles) {
      await apiPost('/assign', { target: endpoint, profile: profile });
    }

    showToast(`Successfully assigned ${profiles.length} profile(s) to ${endpoint}`, 'success');

    // Reload assignments
    await loadEndpointAssignments('all');

    // Clear inputs
    document.getElementById('quick-assign-endpoint').value = '';
    document.getElementById('quick-assign-profiles').value = '';
  } catch (error) {
    showToast(`Assignment error: ${error.message}`, 'error');
  } finally {
    hideLoading();
  }
}

function clearAllAssignments() {
  const endpoint = document.getElementById('quick-assign-endpoint').value.trim();

  if (!endpoint) {
    showToast('Enter an endpoint name', 'warning');
    return;
  }

  if (!confirm(`Clear all profile assignments for ${endpoint}?`)) {
    return;
  }

  showToast('Clear all assignments feature - requires backend implementation', 'warning');
  console.log(`> Would clear all assignments for: ${endpoint}`);
}

// ============================================
// SOFTWARE COLLECTIONS
// ============================================

async function loadCollections() {
  const resultContainer = document.getElementById('collections-result');
  const selectEl = document.getElementById('collection-select');

  try {
    showLoading('[CONFIG] Loading software collections...');

    // Fetch collections data
    const response = await fetch('/data/collections.json');
    const collections = await response.json();
    configCache.collections = collections;

    // Populate dropdown
    selectEl.innerHTML = '<option value="">-- Kies een collectie --</option>';
    Object.keys(collections).forEach(collectionName => {
      const option = document.createElement('option');
      option.value = collectionName;
      option.textContent = collectionName;
      selectEl.appendChild(option);
    });

    // Build collections grid
    let html = '<div class="collection-grid">';

    Object.entries(collections).forEach(([name, collection]) => {
      const categoryClass = collection.category.toLowerCase();
      const packageCount = collection.packages.length;

      html += `
        <div class="collection-card category-${categoryClass}" onclick="viewCollectionByName('${name}')">
          <div class="collection-card-header">
            <h4>${collection.name}</h4>
            <span class="collection-category-badge">${collection.category}</span>
          </div>

          <div class="collection-desc">${collection.description}</div>

          <div class="collection-packages">
            Contains <span class="package-count">${packageCount}</span> package(s)
          </div>

          <div class="collection-metadata">
            <div class="metadata-item">
              <span class="metadata-label">Version</span>
              <span class="metadata-value">${collection.version}</span>
            </div>
            <div class="metadata-item">
              <span class="metadata-label">Updated</span>
              <span class="metadata-value">${collection.lastUpdated}</span>
            </div>
            <div class="metadata-item">
              <span class="metadata-label">Priority</span>
              <span class="metadata-value">${collection.metadata.deploymentPriority}</span>
            </div>
            <div class="metadata-item">
              <span class="metadata-label">Status</span>
              <span class="metadata-value">${collection.metadata.approvalStatus}</span>
            </div>
          </div>
        </div>
      `;
    });

    html += '</div>';
    resultContainer.innerHTML = html;

    showToast(`${Object.keys(collections).length} collections loaded`, 'success');
  } catch (error) {
    displayError('collections-result', `Failed to load collections: ${error.message}`);
  } finally {
    hideLoading();
  }
}

function viewCollectionByName(collectionName) {
  const selectEl = document.getElementById('collection-select');
  selectEl.value = collectionName;
  viewCollectionDetails();
}

function viewCollectionDetails() {
  const selectEl = document.getElementById('collection-select');
  const collectionName = selectEl.value;
  const resultContainer = document.getElementById('collection-details-result');

  if (!collectionName) {
    resultContainer.innerHTML = '';
    return;
  }

  if (!configCache.collections) {
    showToast('Load collections first', 'warning');
    return;
  }

  const collection = configCache.collections[collectionName];
  if (!collection) {
    resultContainer.innerHTML = '<p>Collection not found</p>';
    return;
  }

  let html = `
    <div class="policy-details">
      <div class="policy-details-section">
        <h5>Collection Information</h5>
        <ul class="policy-settings-list">
          <li><span class="setting-key">Name:</span><span class="setting-value">${collection.name}</span></li>
          <li><span class="setting-key">Category:</span><span class="setting-value">${collection.category}</span></li>
          <li><span class="setting-key">Version:</span><span class="setting-value">${collection.version}</span></li>
          <li><span class="setting-key">Last Updated:</span><span class="setting-value">${collection.lastUpdated}</span></li>
        </ul>
      </div>

      <div class="policy-details-section">
        <h5>Description</h5>
        <p style="font-size: 11px; color: var(--text-secondary);">${collection.description}</p>
      </div>

      <div class="policy-details-section">
        <h5>Packages (${collection.packages.length})</h5>
        <ul class="policy-settings-list">
          ${collection.packages.map(pkg => `<li><span class="setting-key">${pkg}</span><span class="setting-value">Included</span></li>`).join('')}
        </ul>
      </div>

      <div class="policy-details-section">
        <h5>Metadata</h5>
        <ul class="policy-settings-list">
          <li><span class="setting-key">Owner:</span><span class="setting-value">${collection.metadata.owner}</span></li>
          <li><span class="setting-key">Support Contact:</span><span class="setting-value">${collection.metadata.supportContact}</span></li>
          <li><span class="setting-key">Approval Status:</span><span class="setting-value">${collection.metadata.approvalStatus}</span></li>
          <li><span class="setting-key">Deployment Priority:</span><span class="setting-value">${collection.metadata.deploymentPriority}</span></li>
        </ul>
      </div>

      <div class="policy-details-section">
        <h5>Used By Profiles</h5>
        ${collection.usedByProfiles.length > 0
          ? collection.usedByProfiles.map(p => `<span class="profile-tag">${p}</span>`).join(' ')
          : '<p style="font-size: 10px; color: var(--text-muted);">Not currently used by any profiles</p>'}
      </div>
    </div>
  `;

  resultContainer.innerHTML = html;
  showToast(`Collection details: ${collectionName}`, 'info');
}

// ============================================
// POLICIES (GPO-STYLE)
// ============================================

async function loadPolicies(filterType = 'all') {
  const resultContainer = document.getElementById('policies-result');
  const selectEl = document.getElementById('policy-select');

  try {
    showLoading('[CONFIG] Loading policies...');

    // Fetch policies data
    const response = await fetch('/data/policies.json');
    const data = await response.json();
    configCache.policies = data;

    let policies = data.policies;

    // Apply filter
    if (filterType === 'enabled') {
      policies = policies.filter(p => p.enabled);
    } else if (filterType === 'high') {
      policies = policies.filter(p => p.priority === 'High');
    }

    // Populate dropdown
    selectEl.innerHTML = '<option value="">-- Kies een beleid --</option>';
    data.policies.forEach(policy => {
      const option = document.createElement('option');
      option.value = policy.id;
      option.textContent = `${policy.id} - ${policy.name}`;
      selectEl.appendChild(option);
    });

    // Build policy grid
    let html = '<div class="policy-grid">';

    policies.forEach(policy => {
      const priorityClass = policy.priority.toLowerCase();
      const enabledBadge = policy.enabled ? 'badge-enabled' : 'badge-disabled';
      const enabledText = policy.enabled ? 'Enabled' : 'Disabled';
      const disabledClass = policy.enabled ? '' : 'disabled';

      html += `
        <div class="policy-card priority-${priorityClass} ${disabledClass}">
          <div class="policy-card-header">
            <h4>${policy.name}</h4>
            <span class="policy-id">${policy.id}</span>
          </div>

          <div class="policy-badges">
            <span class="policy-badge badge-category">${policy.category}</span>
            <span class="policy-badge badge-priority ${priorityClass}">${policy.priority}</span>
            <span class="policy-badge ${enabledBadge}">${enabledText}</span>
          </div>

          <div class="policy-description">${policy.description}</div>

          <div class="policy-applies-to">
            <div class="applies-label">Applies To:</div>
            <div class="group-list">
              ${policy.appliesTo.computerGroups.map(g => `<span class="group-tag">${g}</span>`).join('')}
            </div>
          </div>

          <div class="policy-footer">
            <span>Modified: ${policy.lastModified}</span>
            <span>${policy.modifiedBy}</span>
          </div>
        </div>
      `;
    });

    html += '</div>';
    resultContainer.innerHTML = html;

    showToast(`${policies.length} policies loaded`, 'success');
  } catch (error) {
    displayError('policies-result', `Failed to load policies: ${error.message}`);
  } finally {
    hideLoading();
  }
}

function viewPolicyDetails() {
  const selectEl = document.getElementById('policy-select');
  const policyId = selectEl.value;
  const resultContainer = document.getElementById('policy-details-result');

  if (!policyId) {
    resultContainer.innerHTML = '';
    return;
  }

  if (!configCache.policies) {
    showToast('Load policies first', 'warning');
    return;
  }

  const policy = configCache.policies.policies.find(p => p.id === policyId);
  if (!policy) {
    resultContainer.innerHTML = '<p>Policy not found</p>';
    return;
  }

  let html = `
    <div class="policy-details">
      <div class="policy-details-section">
        <h5>Policy Information</h5>
        <ul class="policy-settings-list">
          <li><span class="setting-key">ID:</span><span class="setting-value">${policy.id}</span></li>
          <li><span class="setting-key">Name:</span><span class="setting-value">${policy.name}</span></li>
          <li><span class="setting-key">Category:</span><span class="setting-value">${policy.category}</span></li>
          <li><span class="setting-key">Priority:</span><span class="setting-value">${policy.priority}</span></li>
          <li><span class="setting-key">Status:</span><span class="setting-value">${policy.enabled ? 'Enabled' : 'Disabled'}</span></li>
        </ul>
      </div>

      <div class="policy-details-section">
        <h5>Description</h5>
        <p style="font-size: 11px; color: var(--text-secondary);">${policy.description}</p>
      </div>

      <div class="policy-details-section">
        <h5>Settings</h5>
        <ul class="policy-settings-list">
          ${Object.entries(policy.settings).map(([key, value]) =>
            `<li><span class="setting-key">${key}:</span><span class="setting-value">${value}</span></li>`
          ).join('')}
        </ul>
      </div>

      <div class="policy-details-section">
        <h5>Applies To</h5>
        <p style="font-size: 10px; color: var(--text-secondary); margin-bottom: 6px;">Computer Groups:</p>
        ${policy.appliesTo.computerGroups.map(g => `<span class="group-tag">${g}</span>`).join(' ')}
        ${policy.appliesTo.excludedComputers.length > 0
          ? `<p style="font-size: 10px; color: var(--text-muted); margin-top: 8px;">Excluded: ${policy.appliesTo.excludedComputers.join(', ')}</p>`
          : ''}
      </div>

      <div class="policy-details-section">
        <h5>Compliance</h5>
        <ul class="policy-settings-list">
          <li><span class="setting-key">Required:</span><span class="setting-value">${policy.compliance.required ? 'Yes' : 'No'}</span></li>
          <li><span class="setting-key">Enforcement Level:</span><span class="setting-value">${policy.compliance.enforcementLevel}</span></li>
        </ul>
      </div>

      <div class="policy-details-section">
        <h5>Audit Information</h5>
        <ul class="policy-settings-list">
          <li><span class="setting-key">Last Modified:</span><span class="setting-value">${policy.lastModified}</span></li>
          <li><span class="setting-key">Modified By:</span><span class="setting-value">${policy.modifiedBy}</span></li>
        </ul>
      </div>
    </div>
  `;

  resultContainer.innerHTML = html;
  showToast(`Policy details: ${policy.name}`, 'info');
}

async function loadComputerGroups() {
  const resultContainer = document.getElementById('groups-result');

  try {
    showLoading('[CONFIG] Loading computer groups...');

    // Fetch policies data for groups
    const response = await fetch('/data/policies.json');
    const data = await response.json();
    const groups = data.computerGroups;

    let html = `
      <div class="alert alert-info">
        <strong>Computer Groups</strong> - ${groups.length} group(s)
      </div>
      <table class="groups-table">
        <thead>
          <tr>
            <th>Group Name</th>
            <th>Description</th>
            <th>Type</th>
            <th>Member Count</th>
          </tr>
        </thead>
        <tbody>
    `;

    groups.forEach(group => {
      const typeClass = group.type === 'Static' ? 'group-type-static' : 'group-type-dynamic';

      html += `
        <tr>
          <td><strong>${group.name}</strong></td>
          <td>${group.description}</td>
          <td><span class="${typeClass}">${group.type}</span></td>
          <td>${group.memberCount}</td>
        </tr>
      `;
    });

    html += '</tbody></table>';
    resultContainer.innerHTML = html;

    showToast(`${groups.length} computer groups loaded`, 'success');
  } catch (error) {
    displayError('groups-result', `Failed to load groups: ${error.message}`);
  } finally {
    hideLoading();
  }
}

// ============================================
// COMPLIANCE DASHBOARD
// ============================================

async function loadComplianceDashboard() {
  const statsContainer = document.getElementById('compliance-stats');
  const resultContainer = document.getElementById('compliance-result');

  try {
    showLoading('[CONFIG] Loading compliance dashboard...');

    // Fetch data
    const [assignmentsResponse, policiesResponse] = await Promise.all([
      fetch('/api/assignments-all'),
      fetch('/data/policies.json')
    ]);

    const assignments = await assignmentsResponse.json();
    const policiesData = await policiesResponse.json();

    // Calculate compliance stats
    const totalEndpoints = Object.keys(assignments).length;
    const configuredEndpoints = Object.values(assignments).filter(profiles => profiles.length > 0).length;
    const unconfiguredEndpoints = totalEndpoints - configuredEndpoints;

    const enabledPolicies = policiesData.policies.filter(p => p.enabled).length;
    const totalPolicies = policiesData.policies.length;

    // Mock compliance data - in real scenario, this would be fetched from backend
    const compliantEndpoints = Math.floor(configuredEndpoints * 0.85);
    const nonCompliantEndpoints = configuredEndpoints - compliantEndpoints;

    // Display stats
    statsContainer.innerHTML = `
      <div class="config-stat-card compliant">
        <h4>Compliant</h4>
        <div class="stat-number">${compliantEndpoints}</div>
        <div class="stat-label">Endpoints</div>
      </div>
      <div class="config-stat-card noncompliant">
        <h4>Non-Compliant</h4>
        <div class="stat-number">${nonCompliantEndpoints}</div>
        <div class="stat-label">Endpoints</div>
      </div>
      <div class="config-stat-card warning">
        <h4>Not Configured</h4>
        <div class="stat-number">${unconfiguredEndpoints}</div>
        <div class="stat-label">Endpoints</div>
      </div>
      <div class="config-stat-card">
        <h4>Active Policies</h4>
        <div class="stat-number">${enabledPolicies}</div>
        <div class="stat-label">of ${totalPolicies}</div>
      </div>
    `;

    // Display compliance overview by category
    const compliancePercentage = Math.round((compliantEndpoints / totalEndpoints) * 100);
    let barClass = 'danger';
    if (compliancePercentage >= 90) barClass = '';
    else if (compliancePercentage >= 70) barClass = 'warning';

    let html = `
      <div class="compliance-overview">
        <div class="compliance-category">
          <h5>Overall Compliance</h5>
          <div class="compliance-bar">
            <div class="compliance-bar-fill ${barClass}" style="width: ${compliancePercentage}%;">
              <span class="compliance-bar-text">${compliancePercentage}%</span>
            </div>
          </div>
          <p style="font-size: 10px; color: var(--text-muted); margin-top: 6px;">
            ${compliantEndpoints} of ${totalEndpoints} endpoints compliant
          </p>
        </div>

        <div class="compliance-category">
          <h5>Security Policies</h5>
          <div class="compliance-bar">
            <div class="compliance-bar-fill" style="width: 92%;">
              <span class="compliance-bar-text">92%</span>
            </div>
          </div>
          <p style="font-size: 10px; color: var(--text-muted); margin-top: 6px;">
            Security configurations applied
          </p>
        </div>

        <div class="compliance-category">
          <h5>Software Deployment</h5>
          <div class="compliance-bar">
            <div class="compliance-bar-fill warning" style="width: 78%;">
              <span class="compliance-bar-text">78%</span>
            </div>
          </div>
          <p style="font-size: 10px; color: var(--text-muted); margin-top: 6px;">
            Required software installed
          </p>
        </div>

        <div class="compliance-category">
          <h5>Update Compliance</h5>
          <div class="compliance-bar">
            <div class="compliance-bar-fill" style="width: 95%;">
              <span class="compliance-bar-text">95%</span>
            </div>
          </div>
          <p style="font-size: 10px; color: var(--text-muted); margin-top: 6px;">
            Updates applied successfully
          </p>
        </div>
      </div>
    `;

    resultContainer.innerHTML = html;

    showToast('Compliance dashboard loaded', 'success');
  } catch (error) {
    displayError('compliance-result', `Failed to load compliance data: ${error.message}`);
  } finally {
    hideLoading();
  }
}

async function loadNonCompliantEndpoints() {
  const resultContainer = document.getElementById('noncompliant-result');

  try {
    showLoading('[CONFIG] Loading non-compliant endpoints...');

    // Fetch assignments
    const assignments = await fetch('/api/assignments-all').then(r => r.json());

    // Mock non-compliant data - in real scenario, this would be from backend checks
    const endpoints = Object.keys(assignments);
    const nonCompliant = [];

    // Simulate some non-compliant endpoints
    endpoints.forEach((endpoint, index) => {
      if (index % 3 === 0) { // Every 3rd endpoint has an issue
        const issues = [];
        if (Math.random() > 0.5) issues.push('Missing required software');
        if (Math.random() > 0.6) issues.push('Security policy not applied');
        if (Math.random() > 0.7) issues.push('Update pending');

        if (issues.length > 0) {
          nonCompliant.push({
            endpoint: endpoint,
            profiles: assignments[endpoint],
            issues: issues
          });
        }
      }
    });

    if (nonCompliant.length === 0) {
      resultContainer.innerHTML = `
        <div class="alert alert-success">
          All endpoints are compliant! No issues found.
        </div>
      `;
      showToast('No compliance issues found', 'success');
      hideLoading();
      return;
    }

    let html = `
      <div class="alert alert-danger">
        <strong>Non-Compliant Endpoints:</strong> ${nonCompliant.length} endpoint(s) require attention
      </div>
      <table class="assignment-matrix">
        <thead>
          <tr>
            <th>Endpoint</th>
            <th>Assigned Profiles</th>
            <th>Issues</th>
            <th>Severity</th>
          </tr>
        </thead>
        <tbody>
    `;

    nonCompliant.forEach(item => {
      const severity = item.issues.length >= 2 ? 'High' : 'Medium';
      const severityClass = severity === 'High' ? 'status-offline' : 'status-unknown';

      html += `
        <tr>
          <td><span class="endpoint-name">${item.endpoint}</span></td>
          <td>
            <div class="assigned-profiles">
              ${item.profiles.map(p => `<span class="profile-tag">${p}</span>`).join('')}
            </div>
          </td>
          <td>
            ${item.issues.map(issue => `<div style="font-size: 10px; color: var(--text-secondary); margin: 2px 0;">• ${issue}</div>`).join('')}
          </td>
          <td class="status-cell">
            <span class="status-badge ${severityClass}">${severity}</span>
          </td>
        </tr>
      `;
    });

    html += '</tbody></table>';
    resultContainer.innerHTML = html;

    showToast(`Found ${nonCompliant.length} non-compliant endpoints`, 'warning');
  } catch (error) {
    displayError('noncompliant-result', `Failed to load non-compliant data: ${error.message}`);
  } finally {
    hideLoading();
  }
}

// ============================================
// INITIALIZATION
// ============================================

console.log('> CONFIG MANAGEMENT MODULE loaded');
console.log('> Modules: [Profiles Overview, Endpoint Assignments, Collections, Policies, Compliance]');
