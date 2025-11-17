// Pages/HRAllocation/HRAllocation.jsx
import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { hrAllocationAPI } from "../../utils/api";
import { toast } from "react-toastify";
import { FaPlus, FaEdit, FaTrash, FaMapMarkerAlt, FaBuilding, FaUserTie } from "react-icons/fa";

const HRAllocation = () => {
  const navigate = useNavigate();
  const location = useLocation();
  
  // Determine active tab from URL
  const getActiveTab = () => {
    if (location.pathname.includes("/locations")) return "locations";
    if (location.pathname.includes("/branches")) return "branches";
    if (location.pathname.includes("/assign")) return "assign";
    return "locations";
  };

  const [activeTab, setActiveTab] = useState(getActiveTab());

  // Update tab when URL changes
  useEffect(() => {
    setActiveTab(getActiveTab());
  }, [location.pathname]);

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    navigate(`/hr-allocation/${tab}`);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
            <FaUserTie className="text-blue-600" />
            HR Allocation Management
          </h1>
          <p className="text-gray-600 mt-2">Manage locations, branches, and HR assignments</p>
        </div>

        {/* Tab Navigation */}
        <div className="bg-white rounded-lg shadow-sm mb-6">
          <div className="flex border-b">
            <button
              onClick={() => handleTabChange("locations")}
              className={`flex-1 px-6 py-4 font-medium text-sm flex items-center justify-center gap-2 transition-colors ${
                activeTab === "locations"
                  ? "text-blue-600 border-b-2 border-blue-600 bg-blue-50"
                  : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
              }`}
            >
              <FaMapMarkerAlt />
              Manage Locations
            </button>
            <button
              onClick={() => handleTabChange("branches")}
              className={`flex-1 px-6 py-4 font-medium text-sm flex items-center justify-center gap-2 transition-colors ${
                activeTab === "branches"
                  ? "text-blue-600 border-b-2 border-blue-600 bg-blue-50"
                  : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
              }`}
            >
              <FaBuilding />
              Manage Branches
            </button>
            <button
              onClick={() => handleTabChange("assign")}
              className={`flex-1 px-6 py-4 font-medium text-sm flex items-center justify-center gap-2 transition-colors ${
                activeTab === "assign"
                  ? "text-blue-600 border-b-2 border-blue-600 bg-blue-50"
                  : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
              }`}
            >
              <FaUserTie />
              Assign HR
            </button>
          </div>
        </div>

        {/* Tab Content */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          {activeTab === "locations" && <LocationsTab />}
          {activeTab === "branches" && <BranchesTab />}
          {activeTab === "assign" && <AssignHRTab />}
        </div>
      </div>
    </div>
  );
};

// ========== LOCATIONS TAB ==========
const LocationsTab = () => {
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [currentLocation, setCurrentLocation] = useState({ id: null, name: "" });

  useEffect(() => {
    fetchLocations();
  }, []);

  const fetchLocations = async () => {
    try {
      const response = await hrAllocationAPI.getAllLocations();
      setLocations(response.data);
    } catch (error) {
      toast.error("Failed to fetch locations");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!currentLocation.name.trim()) {
      toast.error("Location name is required");
      return;
    }

    try {
      if (editMode) {
        await hrAllocationAPI.updateLocation(currentLocation.id, { name: currentLocation.name });
        toast.success("Location updated successfully");
      } else {
        await hrAllocationAPI.createLocation({ name: currentLocation.name });
        toast.success("Location created successfully");
      }
      fetchLocations();
      setShowModal(false);
      setCurrentLocation({ id: null, name: "" });
    } catch (error) {
      toast.error(error.response?.data?.error || "Failed to save location");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this location? This will also delete all associated branches and HR allocations.")) return;

    try {
      await hrAllocationAPI.deleteLocation(id);
      toast.success("Location deleted successfully");
      fetchLocations();
    } catch (error) {
      toast.error("Failed to delete location");
    }
  };

  const openAddModal = () => {
    setEditMode(false);
    setCurrentLocation({ id: null, name: "" });
    setShowModal(true);
  };

  const openEditModal = (location) => {
    setEditMode(true);
    setCurrentLocation(location);
    setShowModal(true);
  };

  if (loading) return <div className="text-center py-8">Loading...</div>;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold text-gray-900">Locations</h2>
        <button
          onClick={openAddModal}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2"
        >
          <FaPlus /> Add Location
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {locations.map((loc) => (
          <div key={loc.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
            <div className="flex justify-between items-start">
              <div className="flex items-center gap-2">
                <FaMapMarkerAlt className="text-blue-600" />
                <h3 className="font-semibold text-gray-900">{loc.name}</h3>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => openEditModal(loc)}
                  className="text-blue-600 hover:text-blue-800"
                >
                  <FaEdit />
                </button>
                <button
                  onClick={() => handleDelete(loc.id)}
                  className="text-red-600 hover:text-red-800"
                >
                  <FaTrash />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {locations.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          No locations found. Click "Add Location" to create one.
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">
              {editMode ? "Edit Location" : "Add Location"}
            </h3>
            <input
              type="text"
              value={currentLocation.name}
              onChange={(e) => setCurrentLocation({ ...currentLocation, name: e.target.value })}
              placeholder="Location name (e.g., India, USA, Canada)"
              className="w-full px-4 py-2 border rounded-lg mb-4"
            />
            <div className="flex gap-2 justify-end">
              <button
                onClick={() => setShowModal(false)}
                className="px-4 py-2 border rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                {editMode ? "Update" : "Create"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ========== BRANCHES TAB ==========
const BranchesTab = () => {
  const [branches, setBranches] = useState([]);
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [currentBranch, setCurrentBranch] = useState({ id: null, location_id: "", name: "" });
  const [filterLocationId, setFilterLocationId] = useState("");

  useEffect(() => {
    fetchData();
  }, [filterLocationId]);

  const fetchData = async () => {
    try {
      const [branchesRes, locationsRes] = await Promise.all([
        hrAllocationAPI.getAllBranches(filterLocationId || null),
        hrAllocationAPI.getAllLocations(),
      ]);
      setBranches(branchesRes.data);
      setLocations(locationsRes.data);
    } catch (error) {
      toast.error("Failed to fetch data");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!currentBranch.location_id || !currentBranch.name.trim()) {
      toast.error("Please select a location and enter branch name");
      return;
    }

    try {
      if (editMode) {
        await hrAllocationAPI.updateBranch(currentBranch.id, { name: currentBranch.name });
        toast.success("Branch updated successfully");
      } else {
        await hrAllocationAPI.createBranch({
          location_id: currentBranch.location_id,
          name: currentBranch.name,
        });
        toast.success("Branch created successfully");
      }
      fetchData();
      setShowModal(false);
      setCurrentBranch({ id: null, location_id: "", name: "" });
    } catch (error) {
      toast.error(error.response?.data?.error || "Failed to save branch");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this branch?")) return;

    try {
      await hrAllocationAPI.deleteBranch(id);
      toast.success("Branch deleted successfully");
      fetchData();
    } catch (error) {
      toast.error("Failed to delete branch");
    }
  };

  const openAddModal = () => {
    setEditMode(false);
    setCurrentBranch({ id: null, location_id: "", name: "" });
    setShowModal(true);
  };

  const openEditModal = (branch) => {
    setEditMode(true);
    setCurrentBranch({ id: branch.id, location_id: branch.location_id, name: branch.name });
    setShowModal(true);
  };

  if (loading) return <div className="text-center py-8">Loading...</div>;

  // Group branches by location
  const groupedBranches = branches.reduce((acc, branch) => {
    const locName = branch.location_name;
    if (!acc[locName]) acc[locName] = [];
    acc[locName].push(branch);
    return acc;
  }, {});

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold text-gray-900">Branches</h2>
        <div className="flex gap-3 items-center">
          <select
            value={filterLocationId}
            onChange={(e) => setFilterLocationId(e.target.value)}
            className="px-4 py-2 border rounded-lg"
          >
            <option value="">All Locations</option>
            {locations.map((loc) => (
              <option key={loc.id} value={loc.id}>
                {loc.name}
              </option>
            ))}
          </select>
          <button
            onClick={openAddModal}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2"
          >
            <FaPlus /> Add Branch
          </button>
        </div>
      </div>

      {locations.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          Please create locations first before adding branches.
        </div>
      ) : (
        <div className="space-y-6">
          {Object.keys(groupedBranches).length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              No branches found. Click "Add Branch" to create one.
            </div>
          ) : (
            Object.entries(groupedBranches).map(([locationName, locationBranches]) => (
              <div key={locationName} className="border rounded-lg p-4">
                <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <FaMapMarkerAlt className="text-blue-600" />
                  {locationName}
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {locationBranches.map((branch) => (
                    <div
                      key={branch.id}
                      className="border rounded-lg p-3 hover:shadow-md transition-shadow bg-gray-50"
                    >
                      <div className="flex justify-between items-start">
                        <div className="flex items-center gap-2">
                          <FaBuilding className="text-green-600" />
                          <span className="font-medium text-gray-900">{branch.name}</span>
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => openEditModal(branch)}
                            className="text-blue-600 hover:text-blue-800"
                          >
                            <FaEdit size={14} />
                          </button>
                          <button
                            onClick={() => handleDelete(branch.id)}
                            className="text-red-600 hover:text-red-800"
                          >
                            <FaTrash size={14} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">
              {editMode ? "Edit Branch" : "Add Branch"}
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Location
                </label>
                <select
                  value={currentBranch.location_id}
                  onChange={(e) =>
                    setCurrentBranch({ ...currentBranch, location_id: e.target.value })
                  }
                  className="w-full px-4 py-2 border rounded-lg"
                  disabled={editMode}
                >
                  <option value="">Select Location</option>
                  {locations.map((loc) => (
                    <option key={loc.id} value={loc.id}>
                      {loc.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Branch Name
                </label>
                <input
                  type="text"
                  value={currentBranch.name}
                  onChange={(e) =>
                    setCurrentBranch({ ...currentBranch, name: e.target.value })
                  }
                  placeholder="Branch name (e.g., Chennai, Mumbai)"
                  className="w-full px-4 py-2 border rounded-lg"
                />
              </div>
            </div>
            <div className="flex gap-2 justify-end mt-6">
              <button
                onClick={() => setShowModal(false)}
                className="px-4 py-2 border rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                {editMode ? "Update" : "Create"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ========== ASSIGN HR TAB ==========
const AssignHRTab = () => {
  const [allocations, setAllocations] = useState([]);
  const [hrEmployees, setHrEmployees] = useState([]);
  const [locations, setLocations] = useState([]);
  const [branches, setBranches] = useState([]);
  const [filteredBranches, setFilteredBranches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [newAllocation, setNewAllocation] = useState({
    emp_id: "",
    location_id: "",
    branch_id: "",
  });

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    // Filter branches when location changes
    if (newAllocation.location_id) {
      const filtered = branches.filter(
        (b) => b.location_id === parseInt(newAllocation.location_id)
      );
      setFilteredBranches(filtered);
      // Reset branch selection if current branch doesn't belong to new location
      if (
        newAllocation.branch_id &&
        !filtered.find((b) => b.id === parseInt(newAllocation.branch_id))
      ) {
        setNewAllocation({ ...newAllocation, branch_id: "" });
      }
    } else {
      setFilteredBranches([]);
      setNewAllocation({ ...newAllocation, branch_id: "" });
    }
  }, [newAllocation.location_id, branches]);

  const fetchData = async () => {
    try {
      const [allocationsRes, hrRes, locationsRes, branchesRes] = await Promise.all([
        hrAllocationAPI.getAllAllocations(),
        hrAllocationAPI.getHREmployees(),
        hrAllocationAPI.getAllLocations(),
        hrAllocationAPI.getAllBranches(),
      ]);
      setAllocations(allocationsRes.data);
      setHrEmployees(hrRes.data);
      setLocations(locationsRes.data);
      setBranches(branchesRes.data);
    } catch (error) {
      toast.error("Failed to fetch data");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!newAllocation.emp_id || !newAllocation.location_id || !newAllocation.branch_id) {
      toast.error("Please fill all fields");
      return;
    }

    try {
      await hrAllocationAPI.createAllocation(newAllocation);
      toast.success("HR allocation created successfully");
      fetchData();
      setShowModal(false);
      setNewAllocation({ emp_id: "", location_id: "", branch_id: "" });
    } catch (error) {
      toast.error(error.response?.data?.error || "Failed to create allocation");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this HR allocation?")) return;

    try {
      await hrAllocationAPI.deleteAllocation(id);
      toast.success("HR allocation deleted successfully");
      fetchData();
    } catch (error) {
      toast.error("Failed to delete allocation");
    }
  };

  if (loading) return <div className="text-center py-8">Loading...</div>;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold text-gray-900">HR Assignments</h2>
        <button
          onClick={() => setShowModal(true)}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2"
          disabled={hrEmployees.length === 0 || locations.length === 0 || branches.length === 0}
        >
          <FaPlus /> Assign HR
        </button>
      </div>

      {hrEmployees.length === 0 || locations.length === 0 || branches.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          {hrEmployees.length === 0 && <p>No HR employees found in the system.</p>}
          {locations.length === 0 && <p>Please create locations first.</p>}
          {branches.length === 0 && locations.length > 0 && <p>Please create branches first.</p>}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  HR Employee
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Employee ID
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Location
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Branch
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {allocations.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-8 text-center text-gray-500">
                    No HR allocations found. Click "Assign HR" to create one.
                  </td>
                </tr>
              ) : (
                allocations.map((allocation) => (
                  <tr key={allocation.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10 bg-blue-100 rounded-full flex items-center justify-center">
                          <FaUserTie className="text-blue-600" />
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">
                            {allocation.First_name} {allocation.Last_name}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {allocation.emp_id}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                        {allocation.location_name}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                        {allocation.branch_name}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <button
                        onClick={() => handleDelete(allocation.id)}
                        className="text-red-600 hover:text-red-900"
                      >
                        <FaTrash />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">Assign HR to Location & Branch</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Choose HR
                </label>
                <select
                  value={newAllocation.emp_id}
                  onChange={(e) =>
                    setNewAllocation({ ...newAllocation, emp_id: e.target.value })
                  }
                  className="w-full px-4 py-2 border rounded-lg"
                >
                  <option value="">Select HR Employee</option>
                  {hrEmployees.map((hr) => (
                    <option key={hr.Emp_id} value={hr.Emp_id}>
                      {hr.Emp_id} - {hr.First_name} {hr.Last_name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Location
                </label>
                <select
                  value={newAllocation.location_id}
                  onChange={(e) =>
                    setNewAllocation({ ...newAllocation, location_id: e.target.value })
                  }
                  className="w-full px-4 py-2 border rounded-lg"
                >
                  <option value="">Select Location</option>
                  {locations.map((loc) => (
                    <option key={loc.id} value={loc.id}>
                      {loc.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Branch Location
                </label>
                <select
                  value={newAllocation.branch_id}
                  onChange={(e) =>
                    setNewAllocation({ ...newAllocation, branch_id: e.target.value })
                  }
                  className="w-full px-4 py-2 border rounded-lg"
                  disabled={!newAllocation.location_id}
                >
                  <option value="">Select Branch</option>
                  {filteredBranches.map((branch) => (
                    <option key={branch.id} value={branch.id}>
                      {branch.name}
                    </option>
                  ))}
                </select>
                {!newAllocation.location_id && (
                  <p className="text-xs text-gray-500 mt-1">
                    Please select a location first
                  </p>
                )}
              </div>
            </div>
            <div className="flex gap-2 justify-end mt-6">
              <button
                onClick={() => {
                  setShowModal(false);
                  setNewAllocation({ emp_id: "", location_id: "", branch_id: "" });
                }}
                className="px-4 py-2 border rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Assign
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HRAllocation;