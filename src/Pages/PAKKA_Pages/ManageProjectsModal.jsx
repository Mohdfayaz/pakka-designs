import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import './ManageProjectsModal.css';

const ManageProjectsModal = ({ member, onClose, refreshData }) => {
  const [currentProjects, setCurrentProjects] = useState([]);
  const [availableProjects, setAvailableProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Wrapped the function in useCallback for optimization
  const fetchAllData = useCallback(async () => {
    if (!member) return;
    setIsLoading(true);
    try {
      const currentRes = await axios.get(`http://localhost:5550/api/employees/${member.emp_id}/projects`); // Updated API URL
      setCurrentProjects(currentRes.data);
      
      const availableRes = await axios.get(`http://localhost:5550/api/employees/${member.emp_id}/available-projects`); // Updated API URL
      setAvailableProjects(availableRes.data);
      
      // Set a default value for the dropdown
      if (availableRes.data.length > 0) {
        setSelectedProject(availableRes.data[0].id);
      } else {
        setSelectedProject('');
      }
    } catch (error) {
      console.error("Error fetching project data:", error);
    }
    setIsLoading(false);
  }, [member]);

  useEffect(() => {
    fetchAllData();
  }, [fetchAllData]);

  const handleRemove = async (projectId) => {
    try {
      await axios.delete(`http://localhost:5550/api/employees/${member.emp_id}/projects/${projectId}`); // Updated API URL
      fetchAllData(); 
    } catch (error) {
      console.error("Error unassigning project:", error);
      alert('Failed to unassign project.');
    }
  };

  const handleAssign = async (e) => {
    e.preventDefault();
    if (!selectedProject) {
      alert("Please select a project to assign.");
      return;
    }
    
    const projectToAssign = availableProjects.find(p => p.id == selectedProject);
    if (!projectToAssign || !projectToAssign.client_id) {
        alert('Could not find client details for the selected project.');
        return;
    }

    try {
      // Send the data to the backend API
      await axios.post(`http://localhost:5550/api/employees/${member.emp_id}/projects`, { // Updated API URL
        // Use snake_case to match what your backend expects
        project_id: projectToAssign.id,
        client_id: projectToAssign.client_id,
        emp_id: member.emp_id,
      });

      // If successful, refresh the main dashboard and close the modal
      refreshData();
      onClose();
      
    } catch (error) {
      console.error("Error assigning new project:", error);
      alert('Failed to assign project.');
    }
  };
  
  if (!member) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <button className="close-button" onClick={onClose}>×</button>
        <h2>Manage Projects for {member.emp_name}</h2>
        {isLoading ? <p>Loading projects...</p> : (
          <>
            <h4>Current Projects</h4>
            <div className="project-list">
              {currentProjects.length > 0 ? currentProjects.map(proj => (
                <div key={proj.id} className="project-item">
                  <div className="project-info">
                    <span>{proj.name}</span>
                  </div>
                  <button className="remove-button" onClick={() => handleRemove(proj.id)}>
                    Remove
                  </button>
                </div>
              )) : <p>No projects currently assigned.</p>}
            </div>
            
            <hr />

            <h4>Assign to New Project</h4>
            <form onSubmit={handleAssign} className="assign-form">
              <select
                value={selectedProject}
                onChange={(e) => setSelectedProject(e.target.value)}
              >
                {availableProjects.length === 0 ? (
                  <option value="">No available projects</option>
                ) : (
                  availableProjects.map(proj => (
                    <option key={proj.id} value={proj.id}>{proj.name}</option>
                  ))
                )}
              </select>
              <button type="submit" className="assign-button" disabled={!selectedProject}>Assign</button>
            </form>
          </>
        )}
      </div>
    </div>
  );
};

export default ManageProjectsModal;