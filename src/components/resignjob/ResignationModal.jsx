import React, { useState, useEffect } from 'react';
import { X, AlertTriangle, User, Mail, Phone, MapPin, Building, CreditCard } from 'lucide-react';

const ResignationUI = () => {
  const [showModal, setShowModal] = useState(false);
  const [reasons, setReasons] = useState([]);
  const [formData, setFormData] = useState({
    hadDiscussion: 'Yes',
    discussionSummary: '',
    reason: '',
    otherReason: '',
    additionalComment: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  // Employee data (in real app, this would come from props or API)
  const employee = {
    name: 'Fayaz Ahmed',
    role: 'SAP ABAP',
    email: 'streamflix1906@gmail.com',
    phone: '0987654321',
    employeeId: 's21003',
    department: 'sap',
    location: 'India',
    reportingManager: 'Sai Sankarbabu'
  };

  // Fetch resignation reasons
  useEffect(() => {
    if (showModal) {
      fetchReasons();
    }
  }, [showModal]);

  const fetchReasons = async () => {
    try {
      // Replace with your actual API endpoint
      const response = await fetch('/api/resignations/reasons');
      const data = await response.json();
      setReasons(data);
    } catch (err) {
      console.error('Error fetching reasons:', err);
      // Fallback reasons for demo
      setReasons([
        { id: 1, reason_text: 'Better opportunity' },
        { id: 2, reason_text: 'Personal reasons' },
        { id: 3, reason_text: 'Relocation' },
        { id: 4, reason_text: 'Health issues' },
        { id: 5, reason_text: 'Other' }
      ]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    // Validation
    if (!formData.reason) {
      setError('Please select a reason for resignation');
      setLoading(false);
      return;
    }

    if (formData.reason === 'Other' && !formData.otherReason.trim()) {
      setError('Please specify your reason for selecting "Other"');
      setLoading(false);
      return;
    }

    try {
      // Replace with your actual API endpoint
      const response = await fetch('/api/resignations/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData)
      });

      const data = await response.json();

      if (response.ok) {
        setSuccess(true);
        setTimeout(() => {
          setShowModal(false);
          setSuccess(false);
          setFormData({
            hadDiscussion: 'Yes',
            discussionSummary: '',
            reason: '',
            otherReason: '',
            additionalComment: ''
          });
        }, 2000);
      } else {
        setError(data.message || 'Failed to submit resignation');
      }
    } catch (err) {
      setError('Server error. Please try again later.');
      console.error('Error submitting resignation:', err);
    } finally {
      setLoading(false);
    }
  };

  const noticeEndDate = new Date();
  noticeEndDate.setMonth(noticeEndDate.getMonth() + 2);
  const formattedDate = noticeEndDate.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-4 py-2 rounded-lg font-bold text-xl">
              S2
            </div>
            <div className="flex items-center gap-2">
              <div className="bg-gradient-to-r from-purple-500 to-pink-500 p-1 rounded">
                <div className="bg-white p-1 rounded">
                  <Building className="w-4 h-4 text-purple-500" />
                </div>
              </div>
              <span className="text-xl font-bold text-gray-800">S2INTEGRATORS</span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <input
              type="text"
              placeholder="Search anything..."
              className="px-4 py-2 border rounded-lg w-96 focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
            <div className="flex items-center gap-3">
              <button className="p-2 hover:bg-gray-100 rounded-full">
                <span className="text-xl">🔔</span>
              </button>
              <button className="p-2 hover:bg-gray-100 rounded-full">
                <span className="text-xl">💬</span>
              </button>
              <div className="bg-purple-500 text-white w-10 h-10 rounded-full flex items-center justify-center font-bold">
                S2
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">My Profile</h1>

        {/* Welcome Banner */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
          <p className="text-lg font-semibold text-gray-800">Welcome, {employee.name}!</p>
          <p className="text-blue-600">This is your employee dashboard. You can view and edit your profile information below.</p>
        </div>

        {/* Profile Card */}
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          {/* Gradient Header */}
          <div className="h-32 bg-gradient-to-r from-green-400 via-blue-400 to-purple-600"></div>
          
          {/* Profile Info */}
          <div className="px-8 pb-8">
            <div className="flex items-start justify-between -mt-16">
              <div className="flex items-end gap-4">
                <div className="relative">
                  <img
                    src="https://via.placeholder.com/120"
                    alt={employee.name}
                    className="w-32 h-32 rounded-full border-4 border-white shadow-lg object-cover"
                  />
                  <button className="absolute bottom-0 right-0 bg-green-500 text-white px-3 py-1 rounded-full text-sm font-medium shadow-lg hover:bg-green-600">
                    Upload
                  </button>
                </div>
                <div className="mb-2">
                  <h2 className="text-3xl font-bold text-gray-900">{employee.name}</h2>
                  <p className="text-gray-600 text-lg">{employee.role}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 mt-4">
                <span className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg font-medium">
                  NOT IN YET
                </span>
                <div className="relative">
                  <button className="p-2 hover:bg-gray-100 rounded-lg">
                    <span className="text-2xl">⋮</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Contact Information Grid */}
            <div className="grid grid-cols-3 gap-8 mt-8">
              <div>
                <div className="flex items-center gap-2 text-gray-500 text-sm mb-1">
                  <Mail className="w-4 h-4" />
                  <span>EMAIL</span>
                </div>
                <p className="text-gray-900 font-medium">{employee.email}</p>
              </div>
              <div>
                <div className="flex items-center gap-2 text-gray-500 text-sm mb-1">
                  <Phone className="w-4 h-4" />
                  <span>PHONE</span>
                </div>
                <p className="text-gray-900 font-medium">{employee.phone}</p>
              </div>
              <div>
                <div className="flex items-center gap-2 text-gray-500 text-sm mb-1">
                  <MapPin className="w-4 h-4" />
                  <span>LOCATION</span>
                </div>
                <p className="text-gray-900 font-medium">{employee.location}</p>
              </div>
              <div>
                <div className="flex items-center gap-2 text-gray-500 text-sm mb-1">
                  <CreditCard className="w-4 h-4" />
                  <span>EMPLOYEE ID</span>
                </div>
                <p className="text-gray-900 font-medium">{employee.employeeId}</p>
              </div>
              <div>
                <div className="flex items-center gap-2 text-gray-500 text-sm mb-1">
                  <Building className="w-4 h-4" />
                  <span>DEPARTMENT</span>
                </div>
                <p className="text-gray-900 font-medium">{employee.department}</p>
              </div>
              <div>
                <div className="flex items-center gap-2 text-gray-500 text-sm mb-1">
                  <User className="w-4 h-4" />
                  <span>REPORTING MANAGER</span>
                </div>
                <p className="text-gray-900 font-medium">{employee.reportingManager}</p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-4 mt-8 pt-6 border-t">
              <button className="flex items-center gap-2 px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                <CreditCard className="w-5 h-5" />
                <span>ID Card</span>
              </button>
              <button
                onClick={() => setShowModal(true)}
                className="flex items-center gap-2 px-6 py-2 text-red-600 border border-red-300 rounded-lg hover:bg-red-50 transition-colors"
              >
                <X className="w-5 h-5" />
                <span>Resign from Job</span>
              </button>
            </div>
          </div>

          {/* Tabs */}
          <div className="border-t">
            <div className="flex gap-8 px-8">
              <button className="py-4 border-b-2 border-green-500 text-green-600 font-medium">
                ABOUT
              </button>
              <button className="py-4 text-gray-600 hover:text-gray-900">
                PROFILE
              </button>
              <button className="py-4 text-gray-600 hover:text-gray-900">
                JOB
              </button>
              <button className="py-4 text-gray-600 hover:text-gray-900">
                DOCUMENTS
              </button>
            </div>
          </div>

          {/* About Section */}
          <div className="px-8 py-6">
            <h3 className="text-xl font-bold text-gray-900 mb-4">About</h3>
            <p className="text-gray-600">Employee profile information and details will be displayed here.</p>
          </div>
        </div>
      </div>

      {/* Resignation Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-6 border-b">
              <h2 className="text-xl font-semibold text-gray-900">Resign from job</h2>
              <button
                onClick={() => setShowModal(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6">
              {/* Warning Banner */}
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6 flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-yellow-800">
                  This will trigger your job resignation process. It is always advisable to talk to your management first before coming here!
                </p>
              </div>

              {success && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
                  <p className="text-green-800 font-medium">Resignation submitted successfully!</p>
                </div>
              )}

              {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
                  <p className="text-red-800">{error}</p>
                </div>
              )}

              {/* Discussion Question */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-900 mb-3">
                  Did you have discussion with manager on your decision to exit?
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
                  Please write the summary of your discussion
                </label>
                <textarea
                  value={formData.discussionSummary}
                  onChange={(e) => setFormData({ ...formData, discussionSummary: e.target.value })}
                  placeholder="Type here"
                  rows="4"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                />
              </div>

              {/* Reason Selection */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-900 mb-2">
                  Please select a reason for your resignation
                </label>
                <select
                  value={formData.reason}
                  onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                >
                  <option value="">Select reason</option>
                  {reasons.map((reason) => (
                    <option key={reason.id} value={reason.reason_text}>
                      {reason.reason_text}
                    </option>
                  ))}
                </select>
              </div>

              {/* Other Reason (conditional) */}
              {formData.reason === 'Other' && (
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-900 mb-2">
                    Please specify your reason
                  </label>
                  <textarea
                    value={formData.otherReason}
                    onChange={(e) => setFormData({ ...formData, otherReason: e.target.value })}
                    placeholder="Type here"
                    rows="3"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                  />
                </div>
              )}

              {/* Notice Period Info */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6 flex items-start gap-3">
                <div className="w-5 h-5 flex-shrink-0 mt-0.5">
                  <div className="w-5 h-5 rounded-full border-2 border-blue-600 flex items-center justify-center">
                    <span className="text-blue-600 text-xs font-bold">i</span>
                  </div>
                </div>
                <p className="text-sm text-blue-900">
                  Note: As per the company policy, you are required to serve notice period of 2 months, that is till <strong>{formattedDate}</strong>.
                </p>
              </div>

              {/* Additional Comment */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-900 mb-2">
                  Additional comment
                </label>
                <textarea
                  value={formData.additionalComment}
                  onChange={(e) => setFormData({ ...formData, additionalComment: e.target.value })}
                  placeholder="Type here"
                  rows="4"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                />
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 justify-end">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                  disabled={loading}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={loading}
                  className="px-6 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? 'Submitting...' : 'Submit resignation'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ResignationUI;

// previous is working