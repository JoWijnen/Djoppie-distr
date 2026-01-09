# Configuration Management Module

## Overview

The Configuration Management module for Djoppie DistCtl provides a comprehensive, SCCM/Configuration Manager-inspired interface for managing software deployments, profiles, collections, and policies across your endpoint infrastructure.

**Version:** 1.0.0
**Added:** 2026-01-09
**Compatible with:** Djoppie DistCtl v0.3.0+

---

## Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [Data Structures](#data-structures)
3. [User Interface Components](#user-interface-components)
4. [Features](#features)
5. [API Requirements](#api-requirements)
6. [Usage Guide](#usage-guide)
7. [Best Practices](#best-practices)
8. [Troubleshooting](#troubleshooting)

---

## Architecture Overview

The Configuration Management module follows enterprise configuration management principles inspired by Microsoft SCCM/Configuration Manager:

### Design Principles

- **Collection-Based Organization**: Software grouped into reusable collections
- **Policy-Driven Configuration**: GPO-style policies for endpoint management
- **Assignment Matrix**: Clear visibility of profile-to-endpoint mappings
- **Compliance Monitoring**: Dashboard for tracking configuration compliance
- **Hierarchical Structure**: Profiles → Collections → Packages

### Technology Stack

- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Data Storage**: JSON files for configuration data
- **API Integration**: RESTful endpoints for PowerShell backend
- **UI Style**: Console/terminal aesthetic matching Djoppie DistCtl theme

---

## Data Structures

### 1. Collections (`src/Data/collections.json`)

Collections are reusable bundles of software packages organized by purpose or function.

```json
{
  "Collection-Name": {
    "name": "Collection-Name",
    "description": "Description of the collection",
    "category": "Professional|Standard|Specialized|Security",
    "packages": ["package1", "package2", "package3"],
    "usedByProfiles": ["Profile-A", "Profile-B"],
    "version": "1.0.0",
    "lastUpdated": "2026-01-09",
    "metadata": {
      "owner": "Department Name",
      "supportContact": "email@domain.be",
      "approvalStatus": "Approved|Pending|Rejected",
      "deploymentPriority": "High|Medium|Low"
    }
  }
}
```

**Field Descriptions:**

- `name`: Unique identifier for the collection
- `description`: Human-readable description of the collection's purpose
- `category`: Classification category (affects UI color coding)
- `packages`: Array of package IDs from `packages.json`
- `usedByProfiles`: Array of profile names that include this collection
- `version`: Semantic versioning for the collection
- `lastUpdated`: Date of last modification (YYYY-MM-DD)
- `metadata.owner`: Responsible department or team
- `metadata.supportContact`: Email for support inquiries
- `metadata.approvalStatus`: Approval workflow state
- `metadata.deploymentPriority`: Deployment scheduling priority

### 2. Policies (`src/Data/policies.json`)

Policies define configuration rules and settings applied to endpoint groups (GPO-style).

```json
{
  "policies": [
    {
      "id": "POL-XXX-###",
      "name": "Policy Name",
      "category": "Security|Software Restriction|User Configuration|Network Configuration|System Configuration|Update Management",
      "description": "Detailed description of what this policy controls",
      "priority": "High|Medium|Low",
      "enabled": true,
      "appliesTo": {
        "computerGroups": ["Group1", "Group2"],
        "excludedComputers": ["PC-EXCEPTION"]
      },
      "settings": {
        "settingKey1": "value1",
        "settingKey2": "value2"
      },
      "compliance": {
        "required": true,
        "enforcementLevel": "Mandatory|Advisory"
      },
      "lastModified": "2026-01-09",
      "modifiedBy": "admin@diepenbeek.be"
    }
  ],
  "computerGroups": [
    {
      "name": "Group Name",
      "description": "Group description",
      "memberCount": 150,
      "type": "Static|Dynamic"
    }
  ]
}
```

**Policy Categories:**

- **Security**: Antivirus, firewall, encryption settings
- **Software Restriction**: Application whitelisting/blacklisting
- **User Configuration**: User account settings, UAC, permissions
- **Network Configuration**: Network access, VPN, proxy settings
- **System Configuration**: Power management, regional settings
- **Update Management**: Windows Update configuration

**Enforcement Levels:**

- **Mandatory**: Non-compliance blocks operations
- **Advisory**: Non-compliance generates warnings only

### 3. Existing Data Structures

The module also utilizes existing data structures:

- **Profiles** (`src/Data/profiles/*.json`): Software profile definitions
- **Assignments** (`src/Data/assignments.json`): Endpoint-to-profile mappings
- **Packages** (`src/Data/packages.json`): Package catalog with winget/choco IDs

---

## User Interface Components

### Navigation Tabs

The Configuration Management section uses a tabbed interface with five primary views:

1. **Profiel Overzicht** (Profile Overview)
2. **Endpoint Toewijzingen** (Endpoint Assignments)
3. **Software Collecties** (Software Collections)
4. **Beleid & GPO** (Policies & GPO)
5. **Compliance Dashboard**

### Visual Design Elements

#### Console-Style Aesthetics

- Monospace fonts (Cascadia Code, Fira Code)
- Dark navy/cyan color scheme with orange accents
- Minimalistic borders and spacing
- Console-style prefixes (`>`, `$`, `#`)
- Bracket indicators `[...]` for active elements

#### Color Coding

**Categories:**

- Professional: Cyan (#00d9ff)
- Standard: Green (#00ff88)
- Specialized: Amber (#ffb86c)
- Security: Red (#ff5555)

**Status:**

- Compliant: Green (#3fb950)
- Non-Compliant: Red (#f85149)
- Warning: Amber (#d29922)

---

## Features

### 1. Profile Overview

**Purpose**: Comprehensive view of all software profiles with their packages and endpoint assignments.

**Capabilities:**

- Display all profiles with their associated packages
- Show package counts per profile
- Display endpoint assignment counts
- Export profile configurations (JSON/CSV)
- Visual card-based layout with hover effects

**Use Cases:**

- Audit profile configurations
- Identify which endpoints use which profiles
- Export profile data for documentation or migration

### 2. Endpoint Assignment Matrix

**Purpose**: Manage and visualize endpoint-to-profile assignments.

**Capabilities:**

- Display all endpoints with assigned profiles
- Filter views: All, Assigned Only, Not Configured
- Search/filter by endpoint hostname
- Quick assignment interface
- Status indicators for configured/unconfigured endpoints

**Use Cases:**

- Quickly identify which endpoints lack configuration
- Assign multiple profiles to an endpoint
- Audit assignment coverage across infrastructure
- Search for specific endpoint configurations

**Quick Assignment:**
```
Endpoint: PC-0123
Profiles: Core-Client, IT-Tools
```
Assigns both profiles with a single action.

### 3. Software Collections

**Purpose**: Organize packages into reusable, purpose-driven bundles.

**Capabilities:**

- Browse all software collections
- View detailed collection information
- See which profiles use each collection
- Display collection metadata (version, owner, approval status)
- Category-based color coding

**Collection Categories:**

- **Professional**: IT tools, development environments
- **Standard**: Office productivity, basic utilities
- **Specialized**: Role-specific software (CAD, graphics, etc.)
- **Security**: Security tools, compliance software

**Use Cases:**

- Create logical groupings for related software
- Track collection usage across profiles
- Manage software bundle versions
- Document collection ownership and support

### 4. Policies & GPO Configuration

**Purpose**: Define and manage configuration policies similar to Group Policy Objects.

**Capabilities:**

- View all configuration policies
- Filter by: All, Enabled Only, High Priority
- Display policy details with settings
- Show computer group assignments
- Track policy modification history

**Policy Structure:**

- **Settings**: Key-value pairs defining configurations
- **Applies To**: Computer groups that receive the policy
- **Compliance**: Enforcement level and requirements
- **Audit Trail**: Last modified date and user

**Computer Groups:**

- Static groups (manually defined membership)
- Dynamic groups (rule-based membership)

**Use Cases:**

- Document security configurations
- Plan policy rollouts by group
- Audit policy coverage and compliance
- Track configuration changes

### 5. Compliance Dashboard

**Purpose**: Monitor configuration compliance across the endpoint infrastructure.

**Capabilities:**

- Overall compliance statistics
- Compliance by category (Security, Software, Updates)
- Identify non-compliant endpoints
- Display compliance issues and severity
- Visual compliance percentage bars

**Metrics Tracked:**

- Compliant endpoints count
- Non-compliant endpoints count
- Not configured endpoints count
- Active policies count
- Compliance percentage by category

**Issue Severity Levels:**

- **High**: Multiple compliance failures
- **Medium**: Single compliance issue
- **Low**: Minor configuration deviations

**Use Cases:**

- Monitor deployment health
- Identify problematic endpoints
- Track compliance trends
- Generate compliance reports

---

## API Requirements

The Configuration Management module requires the following API endpoints:

### Existing Endpoints (Already Implemented)

```
GET  /api/profiles              - List all profiles
GET  /api/profile/{name}        - Get profile details
GET  /api/assignments/{hostname} - Get assignments for endpoint
POST /api/assign                - Assign profile to endpoint
POST /api/unassign              - Remove profile from endpoint
GET  /api/assignments-all       - Get all assignments (custom endpoint needed)
GET  /api/packages-all          - Get all packages (custom endpoint needed)
```

### New Endpoints Required

```
GET  /data/collections.json     - Fetch collections data (static file)
GET  /data/policies.json        - Fetch policies data (static file)
```

**Note**: Collections and policies are served as static JSON files. For production, consider implementing PowerShell-backed endpoints:

```powershell
# Example PowerShell endpoint structure
GET  /api/collections           - List all collections
GET  /api/collection/{name}     - Get collection details
GET  /api/policies              - List all policies
GET  /api/policy/{id}           - Get policy details
GET  /api/compliance/status     - Get compliance statistics
GET  /api/compliance/noncompliant - Get non-compliant endpoints
```

---

## Usage Guide

### Accessing Configuration Management

1. Open Djoppie DistCtl web dashboard
2. Click the "Configuratie" card in the Quick Actions section
3. Use the tab navigation to switch between views

### Profile Overview Workflow

1. Click "Overzicht Laden" to load all profiles
2. Review profile cards showing packages and assignment counts
3. Export data if needed (JSON or CSV format)

### Managing Endpoint Assignments

1. Navigate to "Endpoint Toewijzingen" tab
2. Load assignments using filter buttons:
   - **Alle Endpoints**: Show all managed endpoints
   - **Alleen Toegewezen**: Show only configured endpoints
   - **Niet Toegewezen**: Show endpoints without profiles
3. Use search box to filter by hostname
4. Quick assign profiles using the form:
   - Enter endpoint hostname
   - Enter comma-separated profile names
   - Click "Toewijzen"

### Working with Collections

1. Navigate to "Software Collecties" tab
2. Click "Collecties Laden" to display all collections
3. Click on a collection card to view details in dropdown
4. Or use the dropdown selector to choose a specific collection
5. Review collection details including:
   - Packages included
   - Profiles using the collection
   - Metadata (owner, version, approval status)

### Policy Management

1. Navigate to "Beleid & GPO" tab
2. Load policies using filter buttons:
   - **Alle Beleidsregels**: All policies
   - **Alleen Actief**: Enabled policies only
   - **Hoge Prioriteit**: High priority policies only
3. Select a policy from dropdown to view detailed settings
4. Review policy application scope (computer groups)
5. View "Computergroepen" section to see group membership

### Compliance Monitoring

1. Navigate to "Compliance Dashboard" tab
2. Click "Dashboard Laden" to fetch compliance statistics
3. Review overview metrics:
   - Compliant/Non-Compliant/Not Configured counts
   - Active policies count
   - Compliance percentages by category
4. Click "Toon Problemen" to display non-compliant endpoints
5. Review issues, severity, and affected endpoints

---

## Best Practices

### Collection Design

1. **Purpose-Driven Grouping**: Create collections based on job function or purpose
   - Example: "IT-Admin-Tools", "Finance-Applications", "Developer-Essentials"

2. **Avoid Duplication**: Don't repeat the same packages across multiple collections
   - Use collections as building blocks within profiles

3. **Version Control**: Update collection versions when making changes
   - Semantic versioning: MAJOR.MINOR.PATCH

4. **Documentation**: Always provide clear descriptions
   - Include purpose, target audience, and prerequisites

5. **Metadata Maintenance**: Keep ownership and contact information current

### Policy Configuration

1. **Clear Naming Conventions**: Use ID format `POL-CAT-###`
   - Example: `POL-SEC-001` for first security policy

2. **Categorization**: Assign appropriate category for filtering and reporting

3. **Priority Assignment**:
   - **High**: Security, compliance, critical system settings
   - **Medium**: Performance, user experience configurations
   - **Low**: Optional optimizations, cosmetic settings

4. **Group Targeting**:
   - Use computer groups for scalable policy application
   - Leverage exclusions for exceptions
   - Document group membership criteria

5. **Compliance Requirements**:
   - Mark critical policies as required
   - Use Mandatory enforcement for security/compliance policies
   - Use Advisory enforcement for recommendations

6. **Audit Trail**: Always document changes
   - Update `lastModified` and `modifiedBy` fields
   - Maintain change log for significant modifications

### Assignment Management

1. **Baseline Profiles**: Assign a baseline profile to all endpoints
   - Example: "Core-Client" for all workstations

2. **Role-Based Addons**: Layer additional profiles based on job function
   - Example: "IT-Tools" for IT department, "Finance-Apps" for finance

3. **Avoid Over-Assignment**: Don't assign overlapping profiles
   - Check for package conflicts before assigning multiple profiles

4. **Regular Audits**: Periodically review assignments
   - Identify orphaned endpoints (no assignments)
   - Remove obsolete profile assignments
   - Verify assignments match current roles

5. **Documentation**: Maintain assignment rationale
   - Document why specific profiles are assigned to endpoint groups

### Compliance Monitoring

1. **Regular Reviews**: Check compliance dashboard weekly
   - Address non-compliant endpoints promptly
   - Investigate compliance trends

2. **Issue Prioritization**: Address high-severity issues first
   - Security policy failures = immediate action
   - Software deployment issues = scheduled remediation

3. **Root Cause Analysis**: Don't just fix symptoms
   - Identify why endpoints become non-compliant
   - Improve policies or profiles to prevent recurrence

4. **Reporting**: Export compliance data for stakeholders
   - Management reporting
   - Audit compliance documentation

---

## Troubleshooting

### Common Issues

#### Collections Not Loading

**Symptoms**: Empty collection grid, error messages

**Solutions**:

1. Verify `/data/collections.json` exists in web directory
2. Check JSON syntax validity (use JSON validator)
3. Ensure web server can serve static JSON files
4. Check browser console for network errors

#### Policies Not Displaying

**Symptoms**: Policy grid empty, dropdown not populated

**Solutions**:

1. Verify `/data/policies.json` exists and is accessible
2. Validate JSON structure matches schema
3. Check browser network tab for 404 errors
4. Clear browser cache and reload

#### Assignment Matrix Empty

**Symptoms**: No endpoints shown in assignment matrix

**Solutions**:

1. Verify API endpoint `/api/assignments-all` is implemented
2. Check that `assignments.json` contains data
3. Ensure endpoint returns proper JSON format
4. Review browser console for JavaScript errors

#### Compliance Dashboard Shows No Data

**Symptoms**: Stats show zeros, no compliance bars

**Solutions**:

1. Load assignments first (endpoint data required)
2. Verify policies are loaded (needed for calculations)
3. Check that API endpoints return valid data
4. Refresh the page and retry

### Error Messages

#### "Load profiles overview first"

**Cause**: Attempting to export before loading data

**Solution**: Click "Overzicht Laden" before exporting

#### "Failed to load collections: [error]"

**Cause**: Network error or missing file

**Solution**:

- Check network connectivity
- Verify file exists at `/data/collections.json`
- Check file permissions

#### "API fout: [error]"

**Cause**: Backend API failure

**Solution**:

- Verify PowerShell backend is running
- Check API endpoint availability
- Review backend logs for errors

### Performance Optimization

#### Large Dataset Handling

If you have many endpoints (>500):

1. **Pagination**: Implement pagination for assignment matrix
2. **Lazy Loading**: Load details on-demand rather than all at once
3. **Caching**: Use configCache to avoid redundant API calls
4. **Indexing**: Consider server-side filtering for large datasets

#### Browser Performance

If dashboard feels slow:

1. **Reduce Animations**: Disable CSS transitions for large tables
2. **Limit Concurrent Requests**: Use throttling for bulk operations
3. **Clear Cache**: Periodically clear browser cache
4. **Update Browser**: Ensure using modern browser version

---

## Future Enhancements

### Planned Features

1. **Inline Editing**: Edit profiles, collections, policies directly in UI
2. **Drag-and-Drop**: Assign profiles by dragging to endpoints
3. **Real-Time Compliance**: Live compliance monitoring with WebSocket
4. **Historical Trends**: Compliance trend charts over time
5. **Automated Remediation**: One-click fix for common compliance issues
6. **Advanced Filtering**: Multi-criteria filtering across all views
7. **Bulk Operations**: Assign/unassign profiles to multiple endpoints
8. **Export Templates**: Pre-configured export templates for reporting
9. **Role-Based Access**: Different views based on user permissions
10. **Integration**: Connect with Active Directory for group management

### Extensibility

The module is designed for extensibility:

- **Custom Collections**: Add new collection categories
- **Custom Policies**: Define custom policy categories
- **Custom Metrics**: Add compliance metrics to dashboard
- **Custom Views**: Create additional tabs for specific needs

---

## Integration with SCCM/Configuration Manager Concepts

This module implements Configuration Manager principles:

### Collections (CM Collections)

**SCCM Equivalent**: Device Collections / User Collections

- Logical groupings of software packages
- Reusable across multiple deployments
- Version-controlled and managed

### Policies (Group Policy Objects)

**SCCM Equivalent**: Configuration Baselines / Compliance Settings

- Define desired configurations
- Apply to computer groups
- Enforce or monitor compliance

### Assignment Matrix (Deployments)

**SCCM Equivalent**: Deployment Relationships

- Maps profiles (applications) to endpoints (devices)
- Tracks deployment status
- Provides visibility into configuration coverage

### Compliance Dashboard (Compliance Reporting)

**SCCM Equivalent**: Compliance Reports / Monitoring

- Shows deployment health
- Identifies non-compliant devices
- Tracks remediation progress

---

## Support and Feedback

For questions, issues, or feature requests:

- **Project**: Djoppie DistCtl
- **Organization**: Gemeente Diepenbeek IT Department
- **Version**: v0.3.0 with Configuration Management Module v1.0.0

---

## Changelog

### Version 1.0.0 (2026-01-09)

**Added**:

- Profile Overview with assignment counts
- Endpoint Assignment Matrix with filtering
- Software Collections management
- Policy & GPO configuration view
- Compliance Dashboard with statistics
- Non-compliant endpoint identification
- Export capabilities (JSON/CSV)
- Console-style UI matching Djoppie theme

**Data Structures**:

- `collections.json` schema
- `policies.json` schema with computer groups

**UI Components**:

- Tab navigation for configuration views
- Profile overview cards
- Assignment matrix table
- Collection cards with metadata
- Policy cards with GPO-style display
- Compliance stat cards and progress bars

---

**Document Version**: 1.0.0
**Last Updated**: 2026-01-09
**Author**: Claude Sonnet 4.5 (Configuration Management Architect)
