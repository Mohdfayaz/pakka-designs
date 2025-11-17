



import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import ViewProfile from "./ViewProfile";
import IdCardModal from '../components/IdCardModal';
import ResignationModal from "../components/ResignationModal"; // NEW: Import the resignation modal

function ProfileMe() {
  const [profileData, setProfileData] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // State for ID Card Modal
  const [showIdCard, setShowIdCard] = useState(false);
  
  // NEW: State to manage the visibility of the Resignation Modal
  const [isResignModalOpen, setIsResignModalOpen] = useState(false);

  useEffect(() => {
    const fetchMyProfile = async () => {
      try {
        const response = await fetch("http://localhost:5550/api/profile/me", {
          credentials: "include",
        });

        if (!response.ok) {
          navigate("/");
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        setProfileData(data);
      } catch (error) {
        console.error("Error fetching your profile:", error);
        navigate("/");
      } finally {
        setLoading(false);
      }
    };
    fetchMyProfile();
  }, [navigate]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg font-semibold text-gray-600">Loading your profile...</div>
      </div>
    );
  }

  if (!profileData || !profileData.aboutPage) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg font-semibold text-red-600">Could not load profile data.</div>
      </div>
    );
  }

  return (
    <>
      {/* Pass both the profile data and the modal trigger functions to ViewProfile */}
      <ViewProfile
        initialProfileData={profileData}
        onShowIdCard={() => setShowIdCard(true)}
        onOpenResignModal={() => setIsResignModalOpen(true)} // NEW: Pass the handler for the resignation modal
      />

      {/* ID Card Modal */}
      {showIdCard && (
        <IdCardModal
          show={showIdCard}
          onClose={() => setShowIdCard(false)}
          profileData={profileData}
        />
      )}
      
      {/* NEW: Render the ResignationModal and control its visibility with state */}
      <ResignationModal
        isOpen={isResignModalOpen}
        onClose={() => setIsResignModalOpen(false)}
      />
    </>
  );
}

export default ProfileMe;