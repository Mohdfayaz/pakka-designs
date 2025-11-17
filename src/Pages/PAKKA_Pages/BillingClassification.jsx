import React, { useState, useEffect } from 'react';

const BillingClassification = () => {
  const [billingClassifications, setBillingClassifications] = useState([]);
  const [showBillingModal, setShowBillingModal] = useState(false);
  const [billingFormData, setBillingFormData] = useState({ name: '', description: '' });
  const [editingBillingId, setEditingBillingId] = useState(null);
  const [showDescriptionField, setShowDescriptionField] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const API_HOST = 'http://localhost:5550';

  useEffect(() => {
    fetchBillingClassifications();
  }, []);

  const fetchBillingClassifications = async () => {
    try {
      const response = await fetch(`${API_HOST}/api/billing-classifications`);
      if (!response.ok) throw new Error('Failed to fetch billing classifications');
      const data = await response.json();
      setBillingClassifications(data || []);
    } catch (err) {
      console.error('Error fetching billing classifications:', err);
      setError('Failed to load billing classifications');
    }
  };

  const handleOpenBillingModal = (classification = null) => {
    if (classification) {
      setBillingFormData({
        name: classification.name || '',
        description: classification.description || ''
      });
      setEditingBillingId(classification.id);
      setShowDescriptionField(!!classification.description);
    } else {
      setBillingFormData({ name: '', description: '' });
      setEditingBillingId(null);
      setShowDescriptionField(false);
    }
    setShowBillingModal(true);
  };

  const handleCloseBillingModal = () => {
    setShowBillingModal(false);
    setBillingFormData({ name: '', description: '' });
    setEditingBillingId(null);
    setShowDescriptionField(false);
  };

  const handleSaveBillingClassification = async () => {
    if (!billingFormData.name.trim()) {
      alert('Please enter a name');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const method = editingBillingId ? 'PUT' : 'POST';
      const url = editingBillingId 
        ? `${API_HOST}/api/billing-classifications/${editingBillingId}`
        : `${API_HOST}/api/billing-classifications`;

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(billingFormData)
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || 'Failed to save billing classification');
      }

      await fetchBillingClassifications();
      handleCloseBillingModal();
      alert(editingBillingId ? 'Billing classification updated successfully!' : 'Billing classification created successfully!');
    } catch (err) {
      console.error('Error saving billing classification:', err);
      setError(err.message);
      alert(err.message || 'Failed to save billing classification');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteBillingClassification = async (id) => {
    if (!window.confirm('Are you sure you want to delete this billing classification?')) {
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_HOST}/api/billing-classifications/${id}`, {
        method: 'DELETE'
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || 'Failed to delete billing classification');
      }

      await fetchBillingClassifications();
      alert('Billing classification deleted successfully!');
    } catch (err) {
      console.error('Error deleting billing classification:', err);
      setError(err.message);
      alert(err.message || 'Failed to delete billing classification');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white border border-gray-300 rounded-lg p-6">
      {error && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded">
          <p className="text-sm text-red-700">{error}</p>
        </div>
      )}

      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-gray-900">Billing Classification</h2>
        <button
          onClick={() => handleOpenBillingModal()}
          className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded hover:bg-blue-700"
        >
          Add Non-Billable Classification
        </button>
      </div>

      {billingClassifications.length === 0 ? (
        <div className="p-8 text-center border border-dashed border-gray-300 rounded-lg">
          <p className="text-gray-500">No billing classifications found. Create your first one!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {billingClassifications.map((classification) => (
            <div key={classification.id} className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="text-base font-semibold text-gray-900">{classification.name}</h3>
                  {classification.description && (
                    <p className="text-sm text-gray-600 mt-1">{classification.description}</p>
                  )}
                  <p className="text-xs text-gray-400 mt-2">
                    Created: {new Date(classification.created_at).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex items-center gap-2 ml-4">
                  <button
                    onClick={() => handleOpenBillingModal(classification)}
                    className="px-3 py-1.5 text-sm bg-blue-100 text-blue-700 rounded hover:bg-blue-200"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDeleteBillingClassification(classification.id)}
                    disabled={loading}
                    className="px-3 py-1.5 text-sm bg-red-100 text-red-700 rounded hover:bg-red-200 disabled:opacity-50"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Billing Classification Modal */}
      {showBillingModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md mx-4">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">
                {editingBillingId ? 'Edit' : 'Add'} Non-Billable Classification
              </h3>
              <button
                onClick={handleCloseBillingModal}
                className="text-gray-400 hover:text-gray-600"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="p-6">
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Name</label>
                <input
                  type="text"
                  placeholder="Enter Name"
                  value={billingFormData.name}
                  onChange={(e) => setBillingFormData({ ...billingFormData, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:border-blue-500"
                />
              </div>

              {!showDescriptionField ? (
                <button
                  onClick={() => setShowDescriptionField(true)}
                  className="text-sm text-blue-600 hover:text-blue-700"
                >
                  + Add Description
                </button>
              ) : (
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                  <textarea
                    placeholder="Enter Description"
                    value={billingFormData.description}
                    onChange={(e) => setBillingFormData({ ...billingFormData, description: e.target.value })}
                    rows={4}
                    className="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:border-blue-500 resize-none"
                  />
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-200 bg-gray-50">
              <button
                onClick={handleCloseBillingModal}
                className="px-4 py-2 text-sm text-gray-700 bg-white border border-gray-300 rounded hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveBillingClassification}
                disabled={loading}
                className="px-4 py-2 text-sm text-white bg-blue-600 rounded hover:bg-blue-700 disabled:bg-gray-400"
              >
                {editingBillingId ? 'Update' : 'Add'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BillingClassification;