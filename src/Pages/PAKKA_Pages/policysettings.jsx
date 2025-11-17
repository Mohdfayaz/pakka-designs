// import React, { useState, useEffect } from 'react';
// import { ChevronDown } from 'lucide-react';

// const ApprovalChainConfig = () => {
//   const [activeSection, setActiveSection] = useState('approval-chain');
//   const [chainName, setChainName] = useState('');
//   const [showCreateForm, setShowCreateForm] = useState(false);
//   const [showChainForm, setShowChainForm] = useState(true);
//   const [chains, setChains] = useState([]);
//   const [selectedChain, setSelectedChain] = useState(null);
//   const [roles, setRoles] = useState([]);
//   const [levels, setLevels] = useState({
//     1: { role: null, id: null, required: false },
//     2: { role: null, id: null, required: false }
//   });
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState(null);
//   const [projects, setProjects] = useState([]);
//   const [selectedProject, setSelectedProject] = useState(null);
//   const [showProjectDropdown, setShowProjectDropdown] = useState(false);
//   const [searchQuery, setSearchQuery] = useState('');
//   const [searching, setSearching] = useState(false);
//   const [assignedProjects, setAssignedProjects] = useState([]);
//   const [showAddProjectDropdown, setShowAddProjectDropdown] = useState(false);
  
//   // Billing Classification States
//   const [billingClassifications, setBillingClassifications] = useState([]);
//   const [showBillingModal, setShowBillingModal] = useState(false);
//   const [billingFormData, setBillingFormData] = useState({ name: '', description: '' });
//   const [editingBillingId, setEditingBillingId] = useState(null);
//   const [showDescriptionField, setShowDescriptionField] = useState(false);

//   const API_HOST = 'http://localhost:5550';
//   const API_PREFIX = '/api/policy-chains';

//   useEffect(() => {
//     fetchRoles();
//     fetchExistingChains();
//     fetchProjects();
//     fetchBillingClassifications();
//   }, []);

//   useEffect(() => {
//     if (!selectedChain) {
//       setAssignedProjects([]);
//       return;
//     }
    
//     const chainNameLower = (selectedChain.name || '').toString().toLowerCase().trim();
//     const matches = projects.filter(p => {
//       if (!p) return false;
//       const pChainName = (
//         p.approval_chain || 
//         p.approval_chain_name || 
//         p.chainName || 
//         p.approvalChain || 
//         p.assigned_chain || 
//         ''
//       ).toString().toLowerCase().trim();
      
//       return pChainName === chainNameLower && chainNameLower !== '';
//     });
    
//     setAssignedProjects(matches);
//   }, [projects, selectedChain]);

//   const availableProjectsForAdd = projects.filter(p => {
//     if (!p) return false;
//     const assignedName = (p.approval_chain || p.approval_chain_name || p.chainName || p.approvalChain || p.assigned_chain || '').toString().toLowerCase().trim();
//     const currentChainName = (selectedChain?.name || '').toString().toLowerCase().trim();
//     return assignedName === '' || assignedName !== currentChainName;
//   });

//   const getCurrentEmployeeId = () => {
//     const fromLocal = localStorage.getItem('empId') || localStorage.getItem('employeeId');
//     if (fromLocal) return fromLocal;
//     const match = document.cookie.match(/(?:^|;\s*)empId=([^;]+)/);
//     if (match) return decodeURIComponent(match[1]);
//     return null;
//   };

//   const fetchRoles = async () => {
//     try {
//       const response = await fetch(`${API_HOST}${API_PREFIX}/roles`);
//       if (!response.ok) throw new Error('Failed to fetch roles');
//       const data = await response.json();
//       setRoles(data || []);
//     } catch (err) {
//       console.error('Error fetching roles:', err);
//       setError('Failed to load roles');
//     }
//   };

//   const fetchProjects = async () => {
//     try {
//       const response = await fetch(`${API_HOST}/api/projects`);
//       if (!response.ok) throw new Error('Failed to fetch projects');
//       const data = await response.json();
//       setProjects(data || []);
//     } catch (err) {
//       console.error('Error fetching projects:', err);
//       setError('Failed to load projects');
//     }
//   };

//   const fetchExistingChains = async () => {
//     try {
//       const response = await fetch(`${API_HOST}${API_PREFIX}`);
//       if (!response.ok) throw new Error('Failed to fetch chains');
//       const data = await response.json();

//       const uniqueChains = {};
//       (data || []).forEach(item => {
//         if (!uniqueChains[item.name]) {
//           uniqueChains[item.name] = {
//             id: item.id,
//             name: item.name,
//             createdAt: item.created_at ? new Date(item.created_at) : new Date()
//           };
//         }
//       });

//       setChains(Object.values(uniqueChains));
//     } catch (error) {
//       console.error('Error fetching existing chains:', error);
//       setError('Failed to load existing chains');
//     }
//   };

//   const fetchProjectSettings = async (projectId) => {
//     try {
//       setLoading(true);
//       const response = await fetch(`${API_HOST}/api/projects/${projectId}/settings/timesheet-approval`);
//       if (!response.ok) throw new Error('Failed to fetch project settings');
//       const data = await response.json();

//       const mapToRoleObj = (timesheetVal) => {
//         if (!timesheetVal) return null;
//         const s = String(timesheetVal).trim().toUpperCase();
//         if (s === 'PROJECT_MANAGER' || s === 'PM') {
//           return roles.find(r => r.id === 'PM' || r.name === 'PM') || { id: 'PM', label: 'Project Manager', name: 'PM' };
//         }
//         if (s === 'REPORTING_MANAGER' || s === 'RM') {
//           return roles.find(r => r.id === 'RM' || r.name === 'RM') || { id: 'RM', label: 'Reporting Manager', name: 'RM' };
//         }
//         if (s === 'DEPARTMENT_HEAD' || s === 'DH' || s === 'HM' || s === 'HR') {
//           return roles.find(r => r.id === 'DH' || r.name === 'DH') || { id: 'DH', label: 'Department Head', name: 'DH' };
//         }
//         return null;
//       };

//       setSelectedProject(projects.find(p => String(p.id) === String(projectId)) || null);
//       setLevels({
//         1: { role: mapToRoleObj(data.l1_approver), required: !!data.l1_approver, id: null },
//         2: { role: mapToRoleObj(data.l2_approver), required: !!data.l2_approver, id: null }
//       });
//     } catch (err) {
//       console.error('Error fetching project settings:', err);
//       setError('Failed to load project settings');
//       alert('Failed to load project settings');
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleCreateChain = async () => {
//     if (!chainName.trim()) {
//       alert('Please enter a chain name');
//       return;
//     }

//     setLoading(true);
//     setError(null);

//     try {
//       const payload = {
//         name: chainName,
//         level1_required: levels[1].required ? 1 : 0,
//         level1_role: levels[1].required && levels[1].role ? levels[1].role.name : null,
//         level2_required: levels[2].required ? 1 : 0,
//         level2_role: levels[2].required && levels[2].role ? levels[2].role.name : null
//       };
      
//       const empId = getCurrentEmployeeId();
//       const headers = { 'Content-Type': 'application/json' };
//       if (empId) headers['x-emp-id'] = empId;

//       const response = await fetch(`${API_HOST}${API_PREFIX}`, {
//         method: 'POST',
//         headers,
//         body: JSON.stringify(payload)
//       });

//       if (!response.ok) {
//         const errBody = await response.json().catch(() => ({}));
//         throw new Error(errBody.error || 'Failed to create chain');
//       }

//       const result = await response.json();
//       const createdRow = result.row || { id: null, name: chainName, created_at: new Date().toISOString() };

//       const newChain = {
//         id: createdRow.id || chainName,
//         name: chainName,
//         createdAt: createdRow.created_at ? new Date(createdRow.created_at) : new Date()
//       };

//       setChains(prev => [newChain, ...prev]);
//       setSelectedChain(newChain);
//       setShowChainForm(false);
//       setShowCreateForm(false);
//       setChainName('');
      
//       alert('Chain created successfully!');
//     } catch (err) {
//       console.error('Error creating chain:', err);
//       setError(err.message || 'Failed to create chain');
//       alert(err.message || 'Failed to create chain');
//     }

//     setLoading(false);
//   };

//   const handleSelectChain = async (chain) => {
//     setSelectedChain(chain);
//     setSelectedProject(null);
//     setShowChainForm(false);
//     setShowCreateForm(false);
//     setLoading(true);
//     setError(null);

//     try {
//       const response = await fetch(`${API_HOST}${API_PREFIX}/approval-name/${encodeURIComponent(chain.name)}`);
//       if (!response.ok) throw new Error('Failed to fetch chain levels');
//       const data = await response.json();
//       const row = (data && data[0]) || null;

//       const newLevels = {
//         1: { role: null, id: row ? row.id : null, required: !!(row && row.level1_required) },
//         2: { role: null, id: row ? row.id : null, required: !!(row && row.level2_required) }
//       };

//       if (row) {
//         if (row.level1_role) {
//           const r = roles.find(x => x.name === row.level1_role || x.id === row.level1_role);
//           newLevels[1].role = r || { id: row.level1_role, name: row.level1_role, label: row.level1_role };
//         }
//         if (row.level2_role) {
//           const r2 = roles.find(x => x.name === row.level2_role || x.id === row.level2_role);
//           newLevels[2].role = r2 || { id: row.level2_role, name: row.level2_role, label: row.level2_role };
//         }
//       }

//       setLevels(newLevels);
//     } catch (error) {
//       console.error('Error fetching chain levels:', error);
//       setError('Failed to load chain levels');
//       alert('Failed to load chain levels');
//     }

//     setLoading(false);
//   };

//   const handleToggleRequired = (level) => {
//     const newRequired = !levels[level].required;
//     setLevels(prev => ({
//       ...prev,
//       [level]: { ...prev[level], required: newRequired }
//     }));
//   };

//   const handleSelectRole = (level, roleId) => {
//     const role = roles.find(r => r.id === roleId);
//     setLevels(prev => ({
//       ...prev,
//       [level]: { ...prev[level], role }
//     }));
//   };

//   const mapRoleToTimesheetEnum = (roleId) => {
//     if (!roleId) return null;
//     const r = String(roleId).trim().toUpperCase();
//     if (r === 'PM' || r === 'PROJECT_MANAGER') return 'PROJECT_MANAGER';
//     if (r === 'RM' || r === 'REPORTING_MANAGER') return 'REPORTING_MANAGER';
//     if (r === 'DH' || r === 'HM' || r === 'HR' || r === 'DEPARTMENT_HEAD') return 'DEPARTMENT_HEAD';
//     return null;
//   };

//   const handleSaveSettings = async () => {
//     if (selectedProject) {
//       setLoading(true);
//       setError(null);

//       try {
//         const payload = {
//           require_approval: (levels[1].required || levels[2].required) ? 1 : 0,
//           l1_approver: levels[1].required ? mapRoleToTimesheetEnum(levels[1].role?.id) : null,
//           l2_approver: levels[2].required ? mapRoleToTimesheetEnum(levels[2].role?.id) : null
//         };

//         const response = await fetch(`${API_HOST}/api/projects/${selectedProject.id}/settings/timesheet-approval`, {
//           method: 'PUT',
//           headers: { 'Content-Type': 'application/json' },
//           body: JSON.stringify(payload)
//         });

//         if (!response.ok) {
//           const errData = await response.json().catch(() => ({}));
//           throw new Error(errData.error || 'Failed to save project settings');
//         }

//         alert('Project settings saved successfully!');
//         await fetchProjectSettings(selectedProject.id);
//       } catch (error) {
//         console.error('Error saving project settings:', error);
//         setError(error.message);
//         alert(error.message || 'Failed to save project settings');
//       } finally {
//         setLoading(false);
//       }
//       return;
//     }

//     if (!selectedChain?.name && !showCreateForm) {
//       alert('No chain selected');
//       return;
//     }

//     setLoading(true);
//     setError(null);

//     try {
//       const payload = {
//         name: showCreateForm ? chainName : selectedChain.name,
//         level1_required: levels[1].required ? 1 : 0,
//         level1_role: levels[1].required && levels[1].role ? levels[1].role.name : null,
//         level2_required: levels[2].required ? 1 : 0,
//         level2_role: levels[2].required && levels[2].role ? levels[2].role.name : null
//       };

//       const empId = getCurrentEmployeeId();
//       const headers = { 'Content-Type': 'application/json' };
//       if (empId) headers['x-emp-id'] = empId;

//       const response = await fetch(`${API_HOST}${API_PREFIX}`, {
//         method: 'POST',
//         headers,
//         body: JSON.stringify(payload)
//       });

//       if (!response.ok) {
//         const errData = await response.json().catch(() => ({}));
//         throw new Error(errData.error || 'Failed to save');
//       }

//       const result = await response.json();
//       const savedRow = result.row || null;

//       if (savedRow) {
//         setLevels({
//           1: {
//             role: savedRow.level1_required && savedRow.level1_role ? (roles.find(r => r.name === savedRow.level1_role) || { id: savedRow.level1_role, name: savedRow.level1_role, label: savedRow.level1_role }) : null,
//             required: !!savedRow.level1_required,
//             id: savedRow.id
//           },
//           2: {
//             role: savedRow.level2_required && savedRow.level2_role ? (roles.find(r => r.name === savedRow.level2_role) || { id: savedRow.level2_role, name: savedRow.level2_role, label: savedRow.level2_role }) : null,
//             required: !!savedRow.level2_required,
//             id: savedRow.id
//           }
//         });
//       }

//       console.log('✅ Chain settings saved and synced to projects');
//       alert('Settings saved successfully!');
//     } catch (error) {
//       console.error('Error saving settings:', error);
//       setError(error.message);
//       alert(error.message || 'Failed to save settings');
//     }

//     setLoading(false);
//   };

//   const handleCloseChain = () => {
//     setSelectedChain(null);
//     setSelectedProject(null);
//     setShowChainForm(true);
//     setShowCreateForm(false);
//     setChainName('');
//     setLevels({
//       1: { role: null, id: null, required: false },
//       2: { role: null, id: null, required: false }
//     });
//   };

//   const handleDeleteChain = async () => {
//     if (!selectedChain) {
//       alert('No chain selected to delete');
//       return;
//     }

//     if (!window.confirm(`Are you sure you want to delete "${selectedChain.name}"?`)) {
//       return;
//     }

//     setLoading(true);
//     setError(null);

//     try {
//       let chainId = selectedChain.id;
//       if (!chainId || isNaN(chainId)) {
//         const searchResponse = await fetch(`${API_HOST}${API_PREFIX}/approval-name/${encodeURIComponent(selectedChain.name)}`);
//         if (searchResponse.ok) {
//           const data = await searchResponse.json();
//           if (data && data[0] && data[0].id) {
//             chainId = data[0].id;
//           }
//         }
//       }

//       if (!chainId || isNaN(chainId)) {
//         throw new Error('Could not find approval chain ID');
//       }

//       const empId = getCurrentEmployeeId();
//       const headers = { 'Content-Type': 'application/json' };
//       if (empId) headers['x-emp-id'] = empId;

//       const response = await fetch(`${API_HOST}${API_PREFIX}/${chainId}`, {
//         method: 'DELETE',
//         headers
//       });

//       if (!response.ok) {
//         const errData = await response.json().catch(() => ({}));
//         throw new Error(errData.error || 'Failed to delete chain');
//       }

//       setChains(prev => prev.filter(c => c.name !== selectedChain.name));
//       handleCloseChain();
//       alert('Approval chain deleted successfully!');
//     } catch (error) {
//       console.error('Error deleting chain:', error);
//       setError(error.message);
//       alert(error.message || 'Failed to delete approval chain');
//     }

//     setLoading(false);
//   };

//   const handleSearchByName = async (e) => {
//     e?.preventDefault();
//     const q = (searchQuery || '').trim();
//     if (!q) {
//       alert('Enter a chain name to search');
//       return;
//     }

//     setSearching(true);
//     setError(null);

//     try {
//       const local = chains.find(c => String(c.name).toLowerCase() === q.toLowerCase());
//       if (local) {
//         handleSelectChain(local);
//         setSearchQuery('');
//         return;
//       }

//       const response = await fetch(`${API_HOST}${API_PREFIX}/approval-name/${encodeURIComponent(q)}`);
//       if (!response.ok) throw new Error('Chain not found');
//       const data = await response.json();
//       if (!data || data.length === 0) throw new Error('Chain not found');

//       const item = data[0];
//       const newChain = {
//         id: item.id || q,
//         name: item.name || q,
//         createdAt: item.created_at ? new Date(item.created_at) : new Date()
//       };

//       setChains(prev => {
//         const exists = prev.find(p => String(p.name).toLowerCase() === String(newChain.name).toLowerCase());
//         if (exists) return prev;
//         return [newChain, ...prev];
//       });

//       handleSelectChain(newChain);
//       setSearchQuery('');
//     } catch (err) {
//       console.error('Search error:', err);
//       setError(err.message || 'Search failed');
//       alert(err.message || 'Search failed');
//     } finally {
//       setSearching(false);
//     }
//   };

//   const assignProjectToChain = async (project) => {
//     if (!selectedChain) {
//       alert('No chain selected to assign to');
//       return;
//     }

//     setLoading(true);
//     setError(null);

//     try {
//       const response = await fetch(`${API_HOST}/api/projects/${project.id}`, {
//         method: 'PUT',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({
//           name: project.name,
//           clientName: project.clientName,
//           approval_chain: selectedChain.name
//         })
//       });

//       if (!response.ok) {
//         const errData = await response.json().catch(() => ({}));
//         throw new Error(errData.error || `Failed to assign project`);
//       }

//       const assignResponse = await fetch(`${API_HOST}/api/chain-projects/assign`, {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({
//           chainId: selectedChain.id,
//           chainName: selectedChain.name,
//           projectId: project.id,
//           projectName: project.name
//         })
//       });

//       if (!assignResponse.ok) {
//         console.warn('Warning: Failed to store in chain-projects table', await assignResponse.json());
//       }

//       setProjects(prev => prev.map(p => 
//         p.id === project.id ? { ...p, approval_chain: selectedChain.name } : p
//       ));
      
//       setShowAddProjectDropdown(false);
//       alert(`Project "${project.name}" assigned to "${selectedChain.name}"`);
//     } catch (err) {
//       console.error('Error assigning project:', err);
//       setError(err.message);
//       alert(`Failed to assign project: ${err.message}`);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const unassignProjectFromChain = async (projectId) => {
//     setLoading(true);
//     setError(null);

//     try {
//       const projectToUpdate = projects.find(p => p.id === projectId);
//       if (!projectToUpdate) {
//         throw new Error('Project not found');
//       }

//       const response = await fetch(`${API_HOST}/api/projects/${projectId}`, {
//         method: 'PUT',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({
//           name: projectToUpdate.name,
//           clientName: projectToUpdate.clientName,
//           approval_chain: null
//         })
//       });

//       if (!response.ok) {
//         const errData = await response.json().catch(() => ({}));
//         throw new Error(errData.error || 'Failed to unassign project');
//       }

//       if (selectedChain && selectedChain.id) {
//         const unassignResponse = await fetch(`${API_HOST}/api/chain-projects/unassign`, {
//           method: 'POST',
//           headers: { 'Content-Type': 'application/json' },
//           body: JSON.stringify({
//             chainId: selectedChain.id,
//             projectId: projectId
//           })
//         });

//         if (!unassignResponse.ok) {
//           console.warn('Warning: Failed to remove from chain-projects table', await unassignResponse.json());
//         }
//       }

//       setProjects(prev => prev.map(p => 
//         p.id === projectId ? { ...p, approval_chain: null } : p
//       ));

//       alert(`Project "${projectToUpdate.name}" removed from chain`);
//     } catch (err) {
//       console.error('Error unassigning project:', err);
//       setError(err.message);
//       alert(`Failed to remove project: ${err.message}`);
//     } finally {
//       setLoading(false);
//     }
//   };

//   // Billing Classification Functions
//   const fetchBillingClassifications = async () => {
//     try {
//       const response = await fetch(`${API_HOST}/api/billing-classifications`);
//       if (!response.ok) throw new Error('Failed to fetch billing classifications');
//       const data = await response.json();
//       setBillingClassifications(data || []);
//     } catch (err) {
//       console.error('Error fetching billing classifications:', err);
//       setError('Failed to load billing classifications');
//     }
//   };

//   const handleOpenBillingModal = (classification = null) => {
//     if (classification) {
//       setBillingFormData({
//         name: classification.name || '',
//         description: classification.description || ''
//       });
//       setEditingBillingId(classification.id);
//       setShowDescriptionField(!!classification.description);
//     } else {
//       setBillingFormData({ name: '', description: '' });
//       setEditingBillingId(null);
//       setShowDescriptionField(false);
//     }
//     setShowBillingModal(true);
//   };

//   const handleCloseBillingModal = () => {
//     setShowBillingModal(false);
//     setBillingFormData({ name: '', description: '' });
//     setEditingBillingId(null);
//     setShowDescriptionField(false);
//   };

//   const handleSaveBillingClassification = async () => {
//     if (!billingFormData.name.trim()) {
//       alert('Please enter a name');
//       return;
//     }

//     setLoading(true);
//     setError(null);

//     try {
//       const method = editingBillingId ? 'PUT' : 'POST';
//       const url = editingBillingId 
//         ? `${API_HOST}/api/billing-classifications/${editingBillingId}`
//         : `${API_HOST}/api/billing-classifications`;

//       const response = await fetch(url, {
//         method,
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify(billingFormData)
//       });

//       if (!response.ok) {
//         const errData = await response.json().catch(() => ({}));
//         throw new Error(errData.error || 'Failed to save billing classification');
//       }

//       await fetchBillingClassifications();
//       handleCloseBillingModal();
//       alert(editingBillingId ? 'Billing classification updated successfully!' : 'Billing classification created successfully!');
//     } catch (err) {
//       console.error('Error saving billing classification:', err);
//       setError(err.message);
//       alert(err.message || 'Failed to save billing classification');
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleDeleteBillingClassification = async (id) => {
//     if (!window.confirm('Are you sure you want to delete this billing classification?')) {
//       return;
//     }

//     setLoading(true);
//     setError(null);

//     try {
//       const response = await fetch(`${API_HOST}/api/billing-classifications/${id}`, {
//         method: 'DELETE'
//       });

//       if (!response.ok) {
//         const errData = await response.json().catch(() => ({}));
//         throw new Error(errData.error || 'Failed to delete billing classification');
//       }

//       await fetchBillingClassifications();
//       alert('Billing classification deleted successfully!');
//     } catch (err) {
//       console.error('Error deleting billing classification:', err);
//       setError(err.message);
//       alert(err.message || 'Failed to delete billing classification');
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <div className="min-h-screen bg-gray-100 p-6">
//       <div className="max-w-6xl mx-auto">
//         {/* Policy Section Navigation */}
//         <div className="bg-white border-b border-gray-200 mb-6">
//           <div className="max-w-6xl mx-auto flex items-center gap-1 px-6">
//             <button
//               onClick={() => setActiveSection('approval-chain')}
//               className={`px-4 py-3 text-sm font-medium transition-colors border-b-2 ${
//                 activeSection === 'approval-chain'
//                   ? 'text-gray-900 border-gray-900'
//                   : 'text-gray-500 border-transparent hover:text-gray-700'
//               }`}
//             >
//               Approval Chain
//             </button>
//             <button
//               onClick={() => setActiveSection('billing-classification')}
//               className={`px-4 py-3 text-sm font-medium transition-colors border-b-2 ${
//                 activeSection === 'billing-classification'
//                   ? 'text-gray-900 border-gray-900'
//                   : 'text-gray-500 border-transparent hover:text-gray-700'
//               }`}
//             >
//               Billing Classification
//             </button>
//           </div>
//         </div>

//         {/* Approval Chain Section */}
//         {activeSection === 'approval-chain' && (
//           <>
//             <div className="bg-white border border-gray-300 rounded-lg mb-6">
//               <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
//                 <h1 className="text-xl font-semibold text-gray-900">Approval Chain Configuration</h1>
//                 <div className="flex items-center gap-3">
//                   <form onSubmit={handleSearchByName} className="flex items-center gap-2">
//                     <input
//                       type="text"
//                       placeholder="Search chain by name"
//                       value={searchQuery}
//                       onChange={(e) => setSearchQuery(e.target.value)}
//                       className="px-3 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:border-blue-500"
//                     />
//                     <button
//                       type="submit"
//                       disabled={searching}
//                       className="px-3 py-2 bg-white border border-gray-300 rounded text-sm hover:bg-gray-50"
//                     >
//                       Search
//                     </button>
//                   </form>
//                 </div>
//               </div>
//             </div>

//             {error && (
//               <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded">
//                 <p className="text-sm text-red-700">{error}</p>
//               </div>
//             )}

//             {showChainForm && !showCreateForm ? (
//               <div className="bg-white border border-gray-300 rounded-lg p-6">
//                 <h2 className="text-base font-semibold text-gray-900 mb-4">Approval Chains</h2>

//                 <div className="flex items-center gap-3 mb-4">
//                   <button
//                     onClick={() => {
//                       setShowCreateForm(true);
//                       setShowChainForm(false);
//                       setChainName('');
//                       setLevels({
//                         1: { role: null, id: null, required: false },
//                         2: { role: null, id: null, required: false }
//                       });
//                     }}
//                     className="px-4 py-2 bg-green-600 text-white text-sm font-medium rounded hover:bg-green-700"
//                   >
//                     Create Chain
//                   </button>
//                 </div>

//                 {chains.length > 0 && (
//                   <>
//                     <h3 className="text-sm font-semibold text-gray-700 mb-3 mt-6">Existing Chains</h3>
//                     <div className="space-y-2">
//                       {chains.map((chain) => (
//                         <button
//                           key={chain.id + chain.name}
//                           onClick={() => handleSelectChain(chain)}
//                           className="w-full p-3 bg-gray-50 border border-gray-200 rounded text-left hover:bg-gray-100 transition-colors"
//                         >
//                           <div className="font-medium text-sm text-gray-900">{chain.name}</div>
//                           <div className="text-xs text-gray-500 mt-1">
//                             Created: {chain.createdAt.toLocaleDateString()}
//                           </div>
//                         </button>
//                       ))}
//                     </div>
//                   </>
//                 )}
//               </div>
//             ) : (showCreateForm || selectedChain || selectedProject) ? (
//               <div className="bg-white border border-gray-300 rounded-lg">
//                 <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
//                   <div className="flex-1">
//                     {showCreateForm ? (
//                       <input
//                         type="text"
//                         value={chainName}
//                         onChange={(e) => setChainName(e.target.value)}
//                         placeholder="Enter approval chain name"
//                         className="w-full px-4 py-2 border border-gray-300 rounded text-base font-semibold focus:outline-none focus:border-blue-500"
//                       />
//                     ) : (
//                       <>
//                         <h2 className="text-base font-semibold text-gray-900">{selectedProject ? selectedProject.name : selectedChain.name}</h2>
//                         {selectedProject && selectedProject.clientName && (
//                           <p className="text-sm text-gray-500 mt-1">Client: {selectedProject.clientName}</p>
//                         )}
//                       </>
//                     )}
//                   </div>

//                   {selectedChain && !showCreateForm && (
//                     <div className="relative ml-4">
//                       <button
//                         onClick={() => setShowAddProjectDropdown(!showAddProjectDropdown)}
//                         className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded hover:bg-blue-700"
//                       >
//                         Add Project
//                         <ChevronDown className="w-4 h-4" />
//                       </button>

//                       {showAddProjectDropdown && (
//                         <div className="absolute right-0 mt-2 w-80 bg-white border border-gray-300 rounded-lg shadow-lg max-h-72 overflow-y-auto z-10">
//                           <div className="p-2">
//                             {availableProjectsForAdd.length === 0 ? (
//                               <div className="px-4 py-3 text-sm text-gray-500">No projects available to add</div>
//                             ) : (
//                               availableProjectsForAdd.map((project) => (
//                                 <button
//                                   key={project.id}
//                                   onClick={() => assignProjectToChain(project)}
//                                   className="w-full text-left px-4 py-3 hover:bg-gray-50 rounded text-sm border-b border-gray-100 last:border-b-0"
//                                 >
//                                   <div className="font-medium text-gray-900">{project.name}</div>
//                                   {project.clientName && (
//                                     <div className="text-xs text-gray-500 mt-1">Client: {project.clientName}</div>
//                                   )}
//                                 </button>
//                               ))
//                             )}
//                           </div>
//                         </div>
//                       )}
//                     </div>
//                   )}
//                 </div>

//                 <div className="p-6">
//                   {selectedChain && !showCreateForm && (
//                     <div className="mb-6">
//                       <h3 className="text-sm font-semibold text-gray-700 mb-3">Projects assigned to this chain</h3>
//                       {assignedProjects.length === 0 ? (
//                         <div className="p-4 border border-dashed border-gray-200 rounded text-sm text-gray-500">No projects assigned to this chain yet.</div>
//                       ) : (
//                         <ul className="space-y-2">
//                           {assignedProjects.map(p => (
//                             <li key={p.id} className="p-3 bg-blue-50 border border-blue-200 rounded flex items-center justify-between">
//                               <div>
//                                 <div className="font-medium text-sm text-gray-900">{p.name}</div>
//                                 {p.clientName && <div className="text-xs text-gray-500">Client: {p.clientName}</div>}
//                               </div>
//                               <div className="flex items-center gap-2">
//                                 <span className="px-2 py-1 text-xs bg-blue-200 text-blue-800 rounded">Assigned</span>
//                                 <button
//                                   onClick={() => {
//                                     if (window.confirm(`Remove "${p.name}" from this chain?`)) {
//                                       unassignProjectFromChain(p.id);
//                                     }
//                                   }}
//                                   disabled={loading}
//                                   className="px-2 py-1 text-xs bg-red-100 text-red-700 rounded hover:bg-red-200 disabled:opacity-50"
//                                 >
//                                   Remove
//                                 </button>
//                               </div>
//                             </li>
//                           ))}
//                         </ul>
//                       )}
//                     </div>
//                   )}

//                   <div className="border border-gray-300 rounded-lg mb-4">
//                     <div className="flex items-center justify-between px-4 py-3 bg-gray-50 border-b border-gray-300">
//                       <span className="text-sm font-semibold text-gray-900">LEVEL 1</span>
//                       <span className="text-xs text-gray-500">Approver: {levels[1].role?.label || 'Not Set'}</span>
//                     </div>
//                     <div className="px-4 py-4 flex items-center justify-between">
//                       <select
//                         value={levels[1].role?.id || ''}
//                         onChange={(e) => handleSelectRole(1, e.target.value)}
//                         disabled={!levels[1].required}
//                         className={`flex-1 px-3 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:border-blue-500 bg-white ${!levels[1].required ? 'opacity-60 pointer-events-none' : ''}`}
//                       >
//                         <option value="">Select role</option>
//                         {roles.map((role) => (
//                           <option key={role.id} value={role.id}>{role.label}</option>
//                         ))}
//                       </select>
//                       <div className="flex items-center gap-3 ml-6">
//                         <span className="text-sm font-medium text-gray-700">{levels[1].required ? 'ON' : 'OFF'}</span>
//                         <button
//                           onClick={() => handleToggleRequired(1)}
//                           className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${levels[1].required ? 'bg-blue-600' : 'bg-gray-300'}`}
//                         >
//                           <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${levels[1].required ? 'translate-x-6' : 'translate-x-1'}`} />
//                         </button>
//                       </div>
//                     </div>
//                   </div>

//                   <div className="border border-gray-300 rounded-lg mb-6">
//                     <div className="flex items-center justify-between px-4 py-3 bg-gray-50 border-b border-gray-300">
//                       <span className="text-sm font-semibold text-gray-900">LEVEL 2</span>
//                       <span className="text-xs text-gray-500">Approver: {levels[2].role?.label || 'Not Set'}</span>
//                     </div>
//                     <div className="px-4 py-4 flex items-center justify-between">
//                       <select
//                         value={levels[2].role?.id || ''}
//                         onChange={(e) => handleSelectRole(2, e.target.value)}
//                         disabled={!levels[2].required}
//                         className={`flex-1 px-3 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:border-blue-500 bg-white ${!levels[2].required ? 'opacity-60 pointer-events-none' : ''}`}
//                       >
//                         <option value="">Select role</option>
//                         {roles.map((role) => (
//                           <option key={role.id} value={role.id}>{role.label}</option>
//                         ))}
//                       </select>
//                       <div className="flex items-center gap-3 ml-6">
//                         <span className="text-sm font-medium text-gray-700">{levels[2].required ? 'ON' : 'OFF'}</span>
//                         <button
//                           onClick={() => handleToggleRequired(2)}
//                           className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${levels[2].required ? 'bg-blue-600' : 'bg-gray-300'}`}
//                         >
//                           <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${levels[2].required ? 'translate-x-6' : 'translate-x-1'}`} />
//                         </button>
//                       </div>
//                     </div>
//                   </div>

//                   <div className="flex justify-end gap-3">
//                     <button
//                       onClick={handleCloseChain}
//                       className="px-6 py-2 bg-gray-200 text-gray-700 text-sm font-medium rounded hover:bg-gray-300"
//                     >
//                       Close
//                     </button>
//                     <button
//                       onClick={showCreateForm ? handleCreateChain : handleSaveSettings}
//                       disabled={loading}
//                       className="px-6 py-2 bg-blue-600 text-white text-sm font-medium rounded hover:bg-blue-700 disabled:bg-gray-400"
//                     >
//                       {showCreateForm ? 'Create Chain' : 'Save Settings'}
//                     </button>
//                   </div>
//                 </div>
//               </div>
//             ) : null}

//             {selectedChain && !selectedProject && !showCreateForm && (
//               <div className="mt-6 flex justify-end">
//                 <button
//                   onClick={handleDeleteChain}
//                   disabled={loading}
//                   className="px-6 py-2 bg-red-600 text-white text-sm font-medium rounded hover:bg-red-700 disabled:bg-gray-400"
//                 >
//                   Delete Chain
//                 </button>
//               </div>
//             )}
//           </>
//         )}

//         {/* Billing Classification Section */}
//         {activeSection === 'billing-classification' && (
//           <div className="bg-white border border-gray-300 rounded-lg p-6">
//             <div className="flex items-center justify-between mb-6">
//               <h2 className="text-xl font-semibold text-gray-900">Billing Classification</h2>
//               <button
//                 onClick={() => handleOpenBillingModal()}
//                 className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded hover:bg-blue-700"
//               >
//                 Add Non-Billable Classification
//               </button>
//             </div>

//             {billingClassifications.length === 0 ? (
//               <div className="p-8 text-center border border-dashed border-gray-300 rounded-lg">
//                 <p className="text-gray-500">No billing classifications found. Create your first one!</p>
//               </div>
//             ) : (
//               <div className="space-y-3">
//                 {billingClassifications.map((classification) => (
//                   <div key={classification.id} className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
//                     <div className="flex items-start justify-between">
//                       <div className="flex-1">
//                         <h3 className="text-base font-semibold text-gray-900">{classification.name}</h3>
//                         {classification.description && (
//                           <p className="text-sm text-gray-600 mt-1">{classification.description}</p>
//                         )}
//                         <p className="text-xs text-gray-400 mt-2">
//                           Created: {new Date(classification.created_at).toLocaleDateString()}
//                         </p>
//                       </div>
//                       <div className="flex items-center gap-2 ml-4">
//                         <button
//                           onClick={() => handleOpenBillingModal(classification)}
//                           className="px-3 py-1.5 text-sm bg-blue-100 text-blue-700 rounded hover:bg-blue-200"
//                         >
//                           Edit
//                         </button>
//                         <button
//                           onClick={() => handleDeleteBillingClassification(classification.id)}
//                           disabled={loading}
//                           className="px-3 py-1.5 text-sm bg-red-100 text-red-700 rounded hover:bg-red-200 disabled:opacity-50"
//                         >
//                           Delete
//                         </button>
//                       </div>
//                     </div>
//                   </div>
//                 ))}
//               </div>
//             )}
//           </div>
//         )}

//         {/* Billing Classification Modal */}
//         {showBillingModal && (
//           <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
//             <div className="bg-white rounded-lg shadow-xl w-full max-w-md mx-4">
//               <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
//                 <h3 className="text-lg font-semibold text-gray-900">
//                   {editingBillingId ? 'Edit' : 'Add'} Non-Billable Classification
//                 </h3>
//                 <button
//                   onClick={handleCloseBillingModal}
//                   className="text-gray-400 hover:text-gray-600"
//                 >
//                   <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
//                   </svg>
//                 </button>
//               </div>

//               <div className="p-6">
//                 <div className="mb-4">
//                   <label className="block text-sm font-medium text-gray-700 mb-2">Name</label>
//                   <input
//                     type="text"
//                     placeholder="Enter Name"
//                     value={billingFormData.name}
//                     onChange={(e) => setBillingFormData({ ...billingFormData, name: e.target.value })}
//                     className="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:border-blue-500"
//                   />
//                 </div>

//                 {!showDescriptionField ? (
//                   <button
//                     onClick={() => setShowDescriptionField(true)}
//                     className="text-sm text-blue-600 hover:text-blue-700"
//                   >
//                     + Add Description
//                   </button>
//                 ) : (
//                   <div className="mb-4">
//                     <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
//                     <textarea
//                       placeholder="Enter Description"
//                       value={billingFormData.description}
//                       onChange={(e) => setBillingFormData({ ...billingFormData, description: e.target.value })}
//                       rows={4}
//                       className="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:border-blue-500 resize-none"
//                     />
//                   </div>
//                 )}
//               </div>

//               <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-200 bg-gray-50">
//                 <button
//                   onClick={handleCloseBillingModal}
//                   className="px-4 py-2 text-sm text-gray-700 bg-white border border-gray-300 rounded hover:bg-gray-50"
//                 >
//                   Cancel
//                 </button>
//                 <button
//                   onClick={handleSaveBillingClassification}
//                   disabled={loading}
//                   className="px-4 py-2 text-sm text-white bg-blue-600 rounded hover:bg-blue-700 disabled:bg-gray-400"
//                 >
//                   {editingBillingId ? 'Update' : 'Add'}
//                 </button>
//               </div>
//             </div>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// };

// export default ApprovalChainConfig;