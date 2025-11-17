import React, { useState, useEffect } from 'react';

const PolicyAdminDashboard = ({ onClose }) => {
  // --- STATE MANAGEMENT ---
  const [activeTab, setActiveTab] = useState('view');
  const [policyToEdit, setPolicyToEdit] = useState(null);
  const initialFormState = {
    policyName: '',
    leaveTypes: { sick: 0, casual: 0, earned: 0, unpaid: 'No' },
  };
  const [formData, setFormData] = useState(initialFormState);

  const [policies, setPolicies] = useState([
    { id: 'p1', policyName: 'Full-Time Standard', leaveTypes: { sick: 12, casual: 12, earned: 15, unpaid: 'Yes (Approval)' } },
    { id: 'p2', policyName: 'Part-Time (24hrs/week)', leaveTypes: { sick: 6, casual: 6, earned: 9, unpaid: 'No' } },
    { id: 'p3', policyName: 'Senior Management', leaveTypes: { sick: 15, casual: 12, earned: 20, unpaid: 'Yes (Approval)' } },
    { id: 'p4', policyName: 'Contractor (No Benefits)', leaveTypes: { sick: 0, casual: 0, earned: 0, unpaid: 'No' } },
  ]);

  useEffect(() => {
    if (policyToEdit) {
      setFormData(policyToEdit);
    } else {
      setFormData(initialFormState);
    }
  }, [policyToEdit]);

  const handleSavePolicy = (e) => {
    e.preventDefault();
    if (formData.id) {
      setPolicies(policies.map(p => (p.id === formData.id ? formData : p)));
    } else {
      const newPolicy = { ...formData, id: `p${Date.now()}` };
      setPolicies([...policies, newPolicy]);
    }
    setPolicyToEdit(null);
    setActiveTab('view');
  };

  const handleDeletePolicy = (policyId) => {
    if (window.confirm("Are you sure you want to delete this policy?")) {
      setPolicies(policies.filter(p => p.id !== policyId));
    }
  };

  const handleEditPolicy = (policy) => {
    setPolicyToEdit(policy);
    setActiveTab('add');
  };
  
  return (
    <>
      <div className="modal-overlay" onClick={onClose}>
        <div className="admin-modal-content" onClick={(e) => e.stopPropagation()}>
          <div className="admin-modal-header">
            <h2>Leave Policy Administration</h2>
            <button className="close-button" onClick={onClose}>&times;</button>
          </div>
          <div className="admin-modal-tabs">
            <button
              className={`tab-button ${activeTab === 'view' ? 'active' : ''}`}
              onClick={() => { setPolicyToEdit(null); setActiveTab('view'); }}
            >
              View Policies
            </button>
            <button
              className={`tab-button ${activeTab === 'add' ? 'active' : ''}`}
              onClick={() => { setPolicyToEdit(null); setActiveTab('add'); }}
            >
              Add New Policy
            </button>
          </div>
          <div className="admin-modal-body">
            {activeTab === 'view' ? (
              <div className="policy-list-view">
                <h4>All Defined Leave Policies</h4>
                <div className="table-responsive">
                  <table className="policies-table">
                    <thead>
                      <tr>
                        <th>Policy Name</th><th>Sick</th><th>Casual</th><th>Earned</th><th>Unpaid</th><th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {policies.map((policy) => (
                        <tr key={policy.id}>
                          <td>{policy.policyName}</td>
                          <td>{policy.leaveTypes.sick} days</td>
                          <td>{policy.leaveTypes.casual} days</td>
                          <td>{policy.leaveTypes.earned} days</td>
                          <td>{policy.leaveTypes.unpaid}</td>
                          <td className="actions-cell">
                            <button className="edit-button" onClick={() => handleEditPolicy(policy)}>Edit</button>
                            <button className="delete-button" onClick={() => handleDeletePolicy(policy.id)}>Delete</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="list-footer">
                  <button className="add-new-button" onClick={() => { setPolicyToEdit(null); setActiveTab('add'); }}>+ Add New Policy</button>
                </div>
              </div>
            ) : (
              <div className="policy-form-view">
                <h4>{policyToEdit ? 'Edit Leave Policy' : 'Define a New Leave Policy'}</h4>
                <form onSubmit={handleSavePolicy}>
                  <div className="form-group">
                    <label htmlFor="policyName">Policy Name</label>
                    <input type="text" id="policyName" value={formData.policyName} onChange={(e) => setFormData({ ...formData, policyName: e.target.value })} required />
                  </div>
                  <h5>Define Leave Limits (Days/Year)</h5>
                  <div className="leave-inputs-grid">
                    <div className="form-group-inline">
                      <label>Sick</label>
                      <input type="number" value={formData.leaveTypes.sick} onChange={(e) => setFormData({ ...formData, leaveTypes: { ...formData.leaveTypes, sick: e.target.value } })} />
                    </div>
                    <div className="form-group-inline">
                      <label>Casual</label>
                      <input type="number" value={formData.leaveTypes.casual} onChange={(e) => setFormData({ ...formData, leaveTypes: { ...formData.leaveTypes, casual: e.target.value } })} />
                    </div>
                    <div className="form-group-inline">
                      <label>Earned</label>
                      <input type="number" value={formData.leaveTypes.earned} onChange={(e) => setFormData({ ...formData, leaveTypes: { ...formData.leaveTypes, earned: e.target.value } })} />
                    </div>
                    <div className="form-group-inline">
                      <label>Unpaid</label>
                      <select value={formData.leaveTypes.unpaid} onChange={(e) => setFormData({ ...formData, leaveTypes: { ...formData.leaveTypes, unpaid: e.target.value } })}>
                        <option value="No">No</option>
                        <option value="Yes (Approval)">Yes (Approval)</option>
                        <option value="Yes">Yes</option>
                      </select>
                    </div>
                  </div>
                  <div className="form-actions">
                    <button type="submit" className="create-button">{policyToEdit ? 'Save Changes' : '+ Create Policy'}</button>
                    <button type="button" className="cancel-button" onClick={() => { setPolicyToEdit(null); setActiveTab('view'); }}>Cancel</button>
                  </div>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>
      <style>{`
        .modal-overlay { position: fixed; top: 0; left: 0; width: 100%; height: 100%; background-color: rgba(0, 0, 0, 0.6); display: flex; justify-content: center; align-items: center; z-index: 1000; backdrop-filter: blur(4px); }
        .admin-modal-content { background: white; padding: 25px; border-radius: 8px; box-shadow: 0 5px 20px rgba(0, 0, 0, 0.25); width: 95%; max-width: 800px; max-height: 90vh; display: flex; flex-direction: column; animation: fadeIn 0.3s ease-out; }
        @keyframes fadeIn { from { opacity: 0; transform: scale(0.98); } to { opacity: 1; transform: scale(1); } }
        .admin-modal-header { display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #e5e7eb; padding-bottom: 15px; margin-bottom: 15px; }
        .admin-modal-header h2 { margin: 0; font-size: 1.5rem; }
        .close-button { background: none; border: none; font-size: 2rem; cursor: pointer; color: #888; }
        .admin-modal-tabs { display: flex; border-bottom: 2px solid #e5e7eb; }
        .tab-button { padding: 10px 20px; border: none; background-color: transparent; cursor: pointer; font-size: 1rem; color: #6b7280; margin-bottom: -2px; border-bottom: 3px solid transparent; transition: all 0.2s ease-in-out; }
        .tab-button.active { color: #007bff; border-bottom: 3px solid #007bff; font-weight: 600; }
        .admin-modal-body { padding: 20px 5px; overflow-y: auto; }
        .policy-list-view h4, .policy-form-view h4 { margin-top: 0; font-size: 1.2rem; color: #333; }
        .table-responsive { overflow-x: auto; }
        .policies-table { width: 100%; border-collapse: collapse; }
        .policies-table th, .policies-table td { padding: 12px 15px; text-align: left; border-bottom: 1px solid #ddd; }
        .policies-table th { background-color: #f8f9fa; font-weight: 600; }
        .policies-table tr:hover { background-color: #f1f1f1; }
        .actions-cell { display: flex; gap: 10px; }
        .edit-button, .delete-button { padding: 6px 12px; border: 1px solid transparent; border-radius: 4px; cursor: pointer; color: white; font-weight: 500; transition: opacity 0.2s; }
        .edit-button:hover, .delete-button:hover { opacity: 0.85; }
        .edit-button { background-color: #007bff; }
        .delete-button { background-color: #dc3545; }
        .list-footer { text-align: right; margin-top: 20px; }
        .add-new-button { padding: 10px 20px; background-color: #28a745; color: white; border: none; border-radius: 5px; cursor: pointer; font-size: 1rem; }
        .form-group, .form-group-inline { margin-bottom: 20px; }
        .form-group label, .form-group-inline label { display: block; font-weight: 600; margin-bottom: 8px; color: #333; }
        .form-group input, .form-group select, .form-group-inline input, .form-group-inline select { width: 100%; padding: 10px; border: 1px solid #ccc; border-radius: 4px; font-size: 1rem; }
        .policy-form-view h5 { font-size: 1rem; color: #555; margin-top: 25px; margin-bottom: 15px; border-top: 1px solid #eee; padding-top: 20px;}
        .leave-inputs-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 20px; }
        .form-actions { margin-top: 30px; display: flex; gap: 10px; justify-content: flex-end; }
        .create-button, .cancel-button { padding: 10px 20px; border: none; border-radius: 5px; cursor: pointer; font-size: 1rem; font-weight: 500; }
        .create-button { background-color: #28a745; color: white; }
        .cancel-button { background-color: #6c757d; color: white; }
      `}</style>
    </>
  );
};

export default PolicyAdminDashboard;