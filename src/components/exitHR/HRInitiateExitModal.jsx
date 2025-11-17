import React, { useState, useEffect } from 'react';

const HRInitiateExitModal = ({ 
  isOpen, 
  onClose, 
  employeeData,
  onSuccess 
}) => {
 const [formData, setFormData] = useState({
  exitType: 'termination',
  hadDiscussion: 'Yes',
  discussionSummary: '',
  terminationReason: '',
  terminationNoticeDate: new Date().toISOString().split('T')[0],
  recommendedLastDay: '',
  okToRehire: false,
  additionalComments: '',
  attachment: null  // Add this
});
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const FIXED_TERMINATION_REASONS = [
    { id: 'absconding',         reason_text: 'Absconding' },
    { id: 'death',              reason_text: 'Death' },
    { id: 'medical_condition',  reason_text: 'Medical Condition' },
    { id: 'misconduct',         reason_text: 'Misconduct' },
    { id: 'performance_issue',  reason_text: 'Performance Issue' },
  ];

  const API_BASE_URL = 'http://localhost:5550';

  useEffect(() => {
    if (isOpen) {
      calculateDefaultLastDay();
    }
  }, [isOpen]);

  useEffect(() => {
    calculateDefaultLastDay();
  }, [formData.terminationNoticeDate]);

  const calculateDefaultLastDay = () => {
    if (formData.terminationNoticeDate) {
      const noticeDate = new Date(formData.terminationNoticeDate);
      const lastDay = new Date(noticeDate);
      lastDay.setMonth(lastDay.getMonth() + 2);
      setFormData(prev => ({
        ...prev,
        recommendedLastDay: lastDay.toISOString().split('T')[0]
      }));
    }
  };

 const handleSubmit = async (e) => {
  e.preventDefault();
  
  if (!formData.discussionSummary.trim()) {
    setError('Discussion summary is required');
    return;
  }

  if (formData.exitType === 'termination' && !formData.terminationReason) {
    setError('Termination reason is required');
    return;
  }

  if (!formData.terminationNoticeDate) {
    setError('Termination notice date is required');
    return;
  }

  if (!formData.recommendedLastDay) {
    setError('Recommended last working day is required');
    return;
  }

  setLoading(true);
  setError('');

  try {
    // Create FormData to handle file upload
    const formDataToSend = new FormData();
    formDataToSend.append('employeeId', employeeData.emp_id);
    formDataToSend.append('exitType', formData.exitType);
    formDataToSend.append('hadDiscussion', formData.hadDiscussion);
    formDataToSend.append('discussionSummary', formData.discussionSummary);
    formDataToSend.append('terminationReason', formData.terminationReason);
    formDataToSend.append('terminationNoticeDate', formData.terminationNoticeDate);
    formDataToSend.append('recommendedLastDay', formData.recommendedLastDay);
    formDataToSend.append('okToRehire', formData.okToRehire);
    formDataToSend.append('additionalComments', formData.additionalComments);
    
    // Add attachment if exists
    if (formData.attachment) {
      formDataToSend.append('attachment', formData.attachment);
    }

    const response = await fetch(`${API_BASE_URL}/api/hr-exits/initiate`, {
      method: 'POST',
      credentials: 'include',
      body: formDataToSend  // Don't set Content-Type header, browser will set it automatically with boundary
    });

    const result = await response.json();

    if (response.ok) {
      alert('Exit initiated successfully! Manager will be notified for approval.');
      onSuccess();
      onClose();
      setFormData({
        exitType: 'termination',
        hadDiscussion: 'Yes',
        discussionSummary: '',
        terminationReason: '',
        terminationNoticeDate: new Date().toISOString().split('T')[0],
        recommendedLastDay: '',
        okToRehire: false,
        additionalComments: '',
        attachment: null
      });
    } else {
      setError(result.message || 'Failed to initiate exit');
    }
  } catch (err) {
    console.error('Error submitting exit:', err);
    setError('Failed to initiate exit. Please try again.');
  } finally {
    setLoading(false);
  }
};
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b sticky top-0 bg-white">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">
              Initiate exit - {employeeData?.first_name} {employeeData?.last_name}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Employee Info Card */}
        <div className="p-6 border-b bg-gray-50">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-16 h-16 bg-gradient-to-r from-blue-400 to-purple-500 rounded-full flex items-center justify-center">
              <span className="text-2xl font-bold text-white">
                {employeeData?.first_name?.charAt(0)?.toUpperCase()}
              </span>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">
                {employeeData?.first_name} {employeeData?.last_name}
              </h3>
              <p className="text-sm text-gray-600">{employeeData?.job_title || 'Employee'}</p>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4 text-sm">
            <div>
              <span className="text-gray-500">Worker type</span>
              <p className="font-medium text-gray-900">{employeeData?.Worker_type || 'N/A'}</p>
            </div>
            <div>
              <span className="text-gray-500">Department</span>
              <p className="font-medium text-gray-900">{employeeData?.department || 'N/A'}</p>
            </div>
            <div>
              <span className="text-gray-500">Date of joining</span>
              <p className="font-medium text-gray-900">{employeeData?.Joining_date || 'N/A'}</p>
            </div>
          </div>
        </div>

        {/* Form Content */}
        <form onSubmit={handleSubmit} className="p-6">
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
              <p className="text-red-800">{error}</p>
            </div>
          )}

          {/* Exit Type */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-900 mb-3">
              What is the reason for initiating this exit?
            </label>
            <div className="flex gap-6">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="exitType"
                  value="resignation"
                  checked={formData.exitType === 'resignation'}
                  onChange={(e) => setFormData({ ...formData, exitType: e.target.value })}
                  className="w-4 h-4 text-blue-600"
                />
                <span className="text-gray-700">Employee wants to resign</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="exitType"
                  value="termination"
                  checked={formData.exitType === 'termination'}
                  onChange={(e) => setFormData({ ...formData, exitType: e.target.value })}
                  className="w-4 h-4 text-blue-600"
                />
                <span className="text-gray-700">Company decides to terminate</span>
              </label>
            </div>
          </div>

          {/* Discussion Question */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-900 mb-3">
              Did you have discussion with employee regarding this?
            </label>
            <div className="flex gap-6">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="hadDiscussion"
                  value="Yes"
                  checked={formData.hadDiscussion === 'Yes'}
                  onChange={(e) => setFormData({ ...formData, hadDiscussion: e.target.value })}
                  className="w-4 h-4 text-blue-600"
                />
                <span className="text-gray-700">Yes</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="hadDiscussion"
                  value="No"
                  checked={formData.hadDiscussion === 'No'}
                  onChange={(e) => setFormData({ ...formData, hadDiscussion: e.target.value })}
                  className="w-4 h-4 text-blue-600"
                />
                <span className="text-gray-700">No</span>
              </label>
            </div>
          </div>

          {/* Discussion Summary */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-900 mb-2">
              Discussion Summary *
            </label>
            <textarea
              value={formData.discussionSummary}
              onChange={(e) => setFormData({ ...formData, discussionSummary: e.target.value })}
              placeholder="Type here"
              rows="4"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            />
          </div>

          {/* Reason and Notice Date - Side by Side */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2">
                Reason for {formData.exitType === 'termination' ? 'termination' : 'exit'}
                {formData.exitType === 'termination' && <span className="text-red-500"> *</span>}
              </label>
              <select
                value={formData.terminationReason}
                onChange={(e) => setFormData({ ...formData, terminationReason: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
              >
                <option value="">Select Reason</option>
                {FIXED_TERMINATION_REASONS.map((r) => (
                  <option key={r.id} value={r.reason_text}>
                    {r.reason_text}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-900 mb-2 flex items-center gap-2">
                  Termination notice date *
                  <span className="text-gray-400 cursor-help" title="Date when termination notice is given">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </span>
                </label>
              <input
                type="date"
                value={formData.terminationNoticeDate}
                onChange={(e) => setFormData({ ...formData, terminationNoticeDate: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Recommended Last Working Day */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-900 mb-2">
              Recommended last working day? *
            </label>
            <input
              type="date"
              value={formData.recommendedLastDay}
              onChange={(e) => setFormData({ ...formData, recommendedLastDay: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <p className="text-xs text-gray-500 mt-1">
              (Default: 2 months from notice date)
            </p>
          </div>

          {/* Ok to Rehire Checkbox */}
          <div className="mb-6">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.okToRehire}
                onChange={(e) => setFormData({ ...formData, okToRehire: e.target.checked })}
                className="w-4 h-4 text-green-600 rounded"
              />
              <span className="text-gray-700">Mark employee as Ok to rehire</span>
            </label>
          </div>

          {/* Info Box */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6 flex items-start gap-3">
            <div className="w-5 h-5 flex-shrink-0 mt-0.5">
              <div className="w-5 h-5 rounded-full border-2 border-blue-600 flex items-center justify-center">
                <span className="text-blue-600 text-xs font-bold">i</span>
              </div>
            </div>
            <p className="text-sm text-blue-900">
              Submitting this will initiate an approval chain for approving this exit
            </p>
          </div>

          {/* Additional Comments */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-900 mb-2">
              Additional comments
            </label>
            <textarea
              value={formData.additionalComments}
              onChange={(e) => setFormData({ ...formData, additionalComments: e.target.value })}
              placeholder="Type here"
              rows="4"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            />
          </div>

          {/* Add Attachment Section */}
<div className="mb-6">
  <label className="block text-sm font-medium text-gray-900 mb-2">
    Add attachment
  </label>
  <div className="border-2 border-dashed border-gray-300 rounded-lg p-4">
    <input
      type="file"
      id="exit-attachment"
      onChange={(e) => setFormData({ ...formData, attachment: e.target.files[0] })}
      className="hidden"
      accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
    />
    <label 
      htmlFor="exit-attachment" 
      className="flex items-center gap-2 cursor-pointer text-blue-600 hover:text-blue-700"
    >
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
      </svg>
      <span className="text-sm">Choose file or drag and drop</span>
    </label>
    {formData.attachment && (
      <div className="mt-2 flex items-center justify-between bg-blue-50 p-2 rounded">
        <span className="text-sm text-gray-700">{formData.attachment.name}</span>
        <button
          type="button"
          onClick={() => setFormData({ ...formData, attachment: null })}
          className="text-red-500 hover:text-red-700"
        >
          ✕
        </button>
      </div>
    )}
  </div>
  <p className="text-xs text-gray-500 mt-1">
    Supported formats: PDF, DOC, DOCX, JPG, PNG (Max 10MB)
  </p>
</div>

{/* Info Box with Link */}
<div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6 flex items-start gap-3">
  <div className="w-5 h-5 flex-shrink-0 mt-0.5">
    <div className="w-5 h-5 rounded-full border-2 border-blue-600 flex items-center justify-center">
      <span className="text-blue-600 text-xs font-bold">i</span>
    </div>
  </div>
  <div>
    <p className="text-sm text-blue-900">
      Need to assign shift and weekly off policies to an employee?{' '}
      <a href="#" className="text-blue-600 underline hover:text-blue-700">
        Learn how to do it quickly in this guide.
      </a>
    </p>
  </div>
</div>

          {/* Action Buttons */}
          <div className="flex gap-3 justify-end">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Initiating...' : 'Initiate exit'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default HRInitiateExitModal;
