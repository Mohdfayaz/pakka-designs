


import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import Header from '../components/Header';
import Sidebar from '../components/Siderbar';
import { useNavigate } from "react-router-dom";

const RoleBasedDashboard = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [profileData, setProfileData] = useState(null);
    const [allProfiles, setAllProfiles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedProfile, setSelectedProfile] = useState("");

    useEffect(() => {
        if (user) {
            // UPDATED: Include reporting_manager with employee behavior
            if (['employee', 'reporting_manager'].includes(user.role)) {
                fetchMyProfile();
            } else if (user.role === 'hr' || user.role === 'admin') {
                fetchAllEmployeeIds();
            }
        }
    }, [user]);

    const fetchMyProfile = async () => {
        try {
            const response = await fetch(`http://127.0.0.1:5550/api/View_Profile/profile/${user.emp_id}`, {
                credentials: 'include'
            });
            const data = await response.json();
            if (response.ok) {
                setProfileData(data);
            }
        } catch (error) {
            console.error('Error fetching profile:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchAllEmployeeIds = async () => {
        try {
            const response = await fetch('http://127.0.0.1:5550/api/View_Profile/employee-ids', {
                credentials: 'include'
            });
            const data = await response.json();
            if (response.ok) {
                setAllProfiles(data);
            }
        } catch (error) {
            console.error('Error fetching employee IDs:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchSelectedProfile = async (empId) => {
        if (!empId) return;
        
        setLoading(true);
        try {
            const response = await fetch(`http://127.0.0.1:5550/api/View_Profile/profile/${empId}`, {
                credentials: 'include'
            });
            const data = await response.json();
            if (response.ok) {
                setProfileData(data);
            }
        } catch (error) {
            console.error('Error fetching selected profile:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleProfileChange = (e) => {
        const empId = e.target.value;
        setSelectedProfile(empId);
        if (empId) {
            fetchSelectedProfile(empId);
        } else {
            setProfileData(null);
        }
    };

    if (loading) {
        return (
            <div className="flex h-screen bg-gray-100">
                <Sidebar />
                <main className="flex-1">
                    <Header />
                    <div className="flex items-center justify-center h-96">
                        <div className="text-lg">Loading...</div>
                    </div>
                </main>
            </div>
        );
    }

    return (
        <div className="flex h-screen bg-gray-100">
            <Sidebar />
            <main className="flex-1">
                <Header />
                <div className="p-6">
                    {/* Role-based Header */}
                    <div className="bg-white rounded-lg shadow-md p-6 mb-6">
                        <div className="flex justify-between items-center">
                            <div>
                                <h1 className="text-2xl font-bold text-gray-800">
                                    {/* UPDATED: Include reporting_manager in My Profile condition */}
                                    {['employee', 'reporting_manager'].includes(user.role) ? 'My Profile' : 'Employee Management'}
                                </h1>
                                <p className="text-gray-600 mt-1">
                                    Welcome, {user.name} ({user.role.charAt(0).toUpperCase() + user.role.replace('_', ' ').slice(1)})
                                </p>
                            </div>
                            
                            {/* HR/Admin Actions */}
                            {(user.role === 'hr' || user.role === 'admin') && (
                                <div className="space-x-3">
                                    <button
                                        onClick={() => navigate('/basic-details')}
                                        className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors"
                                    >
                                        Create Employee
                                    </button>
                                    <button
                                        onClick={() => navigate('/register')}
                                        className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                                        style={{display: user.role === 'admin' ? 'inline-block' : 'none'}}
                                    >
                                        Register HR
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* HR/Admin Profile Selector */}
                    {(user.role === 'hr' || user.role === 'admin') && (
                        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
                            <h2 className="text-lg font-semibold mb-4">View Employee Profiles</h2>
                            <div className="flex items-center space-x-4">
                                <label className="text-sm font-medium text-gray-700">Select Employee:</label>
                                <select
                                    value={selectedProfile}
                                    onChange={handleProfileChange}
                                    className="border rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                >
                                    <option value="">Choose an employee...</option>
                                    {allProfiles.map(emp => (
                                        <option key={emp.emp_id} value={emp.emp_id}>
                                            {emp.emp_id}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    )}

                    {/* Profile Display */}
                    {profileData && (
                        <div className="bg-white rounded-lg shadow-md p-6">
                            <div className="border-b pb-4 mb-6">
                                <h2 className="text-xl font-semibold text-gray-800">
                                    {profileData.topBar.display_name || `${profileData.aboutPage.first_name} ${profileData.aboutPage.last_name}`}
                                </h2>
                                <p className="text-gray-600">{profileData.topBar.job_title} • {profileData.topBar.department}</p>
                                <p className="text-sm text-gray-500">Employee ID: {profileData.aboutPage.emp_id}</p>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* Personal Information */}
                                <div>
                                    <h3 className="text-lg font-semibold mb-3 text-gray-800">Personal Information</h3>
                                    <div className="space-y-2">
                                        <div><span className="font-medium">First Name:</span> {profileData.aboutPage.first_name}</div>
                                        <div><span className="font-medium">Middle Name:</span> {profileData.aboutPage.middle_name || 'N/A'}</div>
                                        <div><span className="font-medium">Last Name:</span> {profileData.aboutPage.last_name}</div>
                                        <div><span className="font-medium">Gender:</span> {profileData.aboutPage.gender}</div>
                                        <div><span className="font-medium">Date of Birth:</span> {new Date(profileData.aboutPage.dob).toLocaleDateString()}</div>
                                        <div><span className="font-medium">Country:</span> {profileData.aboutPage.work_country}</div>
                                    </div>
                                </div>

                                {/* Work Information */}
                                <div>
                                    <h3 className="text-lg font-semibold mb-3 text-gray-800">Work Information</h3>
                                    <div className="space-y-2">
                                        <div><span className="font-medium">Email:</span> {profileData.topBar.work_email}</div>
                                        <div><span className="font-medium">Mobile:</span> {profileData.topBar.mobile_no}</div>
                                        <div><span className="font-medium">Job Title:</span> {profileData.topBar.job_title || 'N/A'}</div>
                                        <div><span className="font-medium">Department:</span> {profileData.topBar.department || 'N/A'}</div>
                                        <div><span className="font-medium">Location:</span> {profileData.topBar.location || 'N/A'}</div>
                                        <div><span className="font-medium">Manager:</span> {profileData.topBar.reporting_manager || 'N/A'}</div>
                                    </div>
                                </div>
                            </div>

                            {/* Employee and Reporting Manager Access Restriction Notice */}
                            {['employee', 'reporting_manager'].includes(user.role) && (
                                <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                                    <p className="text-blue-800 text-sm">
                                        <strong>Note:</strong> As a{user.role === 'reporting_manager' ? ' reporting manager' : 'n employee'}, you can only view your own profile information. 
                                        To make changes, please contact your HR department.
                                    </p>
                                </div>
                            )}
                        </div>
                    )}

                    {/* No Profile Selected (HR/Admin) */}
                    {(user.role === 'hr' || user.role === 'admin') && !profileData && !loading && (
                        <div className="bg-white rounded-lg shadow-md p-6 text-center">
                            <div className="text-gray-500 mb-4">
                                <svg className="mx-auto h-12 w-12 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5 0a4 4 0 11-8.001 3.005 4 4 0 010-6.01" />
                                </svg>
                                <h3 className="text-lg font-medium">No Employee Selected</h3>
                                <p className="mt-1">Select an employee from the dropdown above to view their profile</p>
                            </div>
                        </div>
                    )}

                    {/* Empty State for Employee/Reporting Manager with no profile data */}
                    {['employee', 'reporting_manager'].includes(user.role) && !profileData && !loading && (
                        <div className="bg-white rounded-lg shadow-md p-6 text-center">
                            <div className="text-gray-500">
                                <svg className="mx-auto h-12 w-12 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                <h3 className="text-lg font-medium">Profile Not Found</h3>
                                <p className="mt-1">Your {user.role === 'reporting_manager' ? 'reporting manager' : 'employee'} profile is not yet available. Please contact your HR department.</p>
                            </div>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
};

export default RoleBasedDashboard;