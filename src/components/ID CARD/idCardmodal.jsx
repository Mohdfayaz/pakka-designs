// src/components/Id Card/IdCardModal.jsx

import React, { useRef, useState, useEffect } from 'react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
// Removed QRCode import as it's no longer needed

const IdCardModal = ({ isOpen, onClose, profileData, profilePic, profileTabData }) => {
  const cardRef = useRef(null);
  const [imageBase64, setImageBase64] = useState('');

  useEffect(() => {
    if (profilePic) {
      const imageUrl = `http://localhost:5550${profilePic}`;
      const convertImageToBase64 = async () => {
        try {
          const response = await fetch(imageUrl);
          if (!response.ok) throw new Error('Image fetch failed');
          const blob = await response.blob();
          const reader = new FileReader();
          reader.onloadend = () => setImageBase64(reader.result);
          reader.readAsDataURL(blob);
        } catch (error) {
          console.error("Failed to fetch or convert image:", error);
          setImageBase64('');
        }
      };
      convertImageToBase64();
    } else {
      setImageBase64('');
    }
  }, [profilePic]);

  if (!isOpen || !profileData) return null;

  const handleDownloadPDF = async () => {
    const element = cardRef.current;
    if (!element) return;
    try {
      const canvas = await html2canvas(element, {
        scale: 3,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff',
      });
      const imgData = canvas.toDataURL('image/png');
      const pdfWidth = 85.6;
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: [pdfWidth, pdfHeight] });
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      const firstName = profileData?.aboutPage?.first_name || 'Employee';
      const lastName = profileData?.aboutPage?.last_name || '';
      pdf.save(`${firstName}_${lastName}_ID_Card.pdf`);
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('Failed to generate PDF. Please try again.');
    }
  };

  // Safely extract data
  const aboutPage = profileData?.aboutPage || {};
  const topBar = profileData?.topBar || {};
  const primaryDetails = profileTabData?.primaryDetails || {};
  
  const employeeName = topBar.display_name || `${aboutPage.first_name || ''} ${aboutPage.last_name || ''}`.trim() || 'Employee';
  const jobTitle = topBar.job_title || aboutPage.job_title || 'N/A';
  const empId = aboutPage.emp_id || topBar.emp_id || 'N/A';
  const department = topBar.department || aboutPage.department || 'N/A';
  const email = topBar.work_email || aboutPage.work_email || 'N/A';
  const phone = topBar.mobile_no || aboutPage.mobile_no || 'N/A';
  const location = topBar.location || aboutPage.work_country || 'N/A';
  const bloodGroup = primaryDetails.blood_group || aboutPage.blood_group || topBar.blood_group || 'N/A';


  // --- STYLES FOR THE NEW ADVANCED PREMIUM LIGHT THEME ---
  const styles = {
    card: {
      width: '350px',
      margin: '0 auto',
      backgroundColor: '#FFFFFF', // Clean white background
      borderRadius: '16px',
      overflow: 'hidden',
      boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)', // Softer shadow
      fontFamily: 'Roboto, "Helvetica Neue", Arial, sans-serif',
      position: 'relative',
      border: '1px solid #E0E0E0' // Light border
    },
    headerBackground: {
      background: 'linear-gradient(135deg, #60A5FA 0%, #3B82F6 100%)', // Vibrant blue gradient
      height: '120px',
      position: 'relative'
    },
    companyName: {
      fontSize: '18px',
      fontWeight: '600',
      color: '#FFFFFF',
      letterSpacing: '0.05em',
      textTransform: 'uppercase',
      padding: '20px 24px',
      textAlign: 'left'
    },
    profileImageContainer: {
      position: 'absolute',
      top: '60px', // Adjusted to overlap more
      left: '50%',
      transform: 'translateX(-50%)',
      zIndex: 10,
    },
    profileImage: {
      width: '110px',
      height: '110px',
      borderRadius: '50%',
      border: '6px solid #FFFFFF', // Thicker white border
      boxShadow: '0 8px 16px -4px rgba(0, 0, 0, 0.2)', // Pronounced shadow for depth
      objectFit: 'cover'
    },
    body: {
      padding: '80px 24px 24px 24px', // Increased top padding for image
      textAlign: 'center',
      backgroundColor: '#F9FAFB' // Slightly off-white background for body
    },
    employeeName: {
      fontSize: '26px',
      fontWeight: '700',
      color: '#1F2937',
      margin: '0 0 4px 0'
    },
    jobTitle: {
      fontSize: '15px',
      color: '#6B7280',
      fontWeight: '500',
      margin: '0 0 28px 0'
    },
    infoGrid: {
      display: 'grid',
      gridTemplateColumns: '1fr', // Single column for clarity
      gap: '12px',
      textAlign: 'left',
      backgroundColor: '#FFFFFF',
      borderRadius: '12px',
      padding: '16px',
      boxShadow: '0 4px 10px rgba(0,0,0,0.05)'
    },
    infoItem: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingBottom: '8px',
      borderBottom: '1px solid #F3F4F6',
      '&:last-child': { // This will need to be handled by removing the borderBottom for the last item directly
        borderBottom: 'none',
        paddingBottom: '0'
      }
    },
    infoLabel: {
      fontSize: '13px',
      color: '#6B7280',
      fontWeight: '500',
      flexShrink: 0, // Prevent label from shrinking
      marginRight: '10px'
    },
    infoValue: {
      fontSize: '14px',
      fontWeight: '600',
      color: '#1F2937',
      textAlign: 'right',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap'
    },
    footer: {
      padding: '16px',
      textAlign: 'center',
      backgroundColor: '#E5E7EB', // Light footer background
      borderTop: '1px solid #D1D5DB'
    },
    footerText: {
      fontSize: '11px',
      color: '#4B5563',
      fontWeight: '500'
    }
  };

  const InfoRow = ({ label, value, isLast }) => (
    <div style={{ ...styles.infoItem, ...(isLast && { borderBottom: 'none', paddingBottom: '0' }) }}>
      <span style={styles.infoLabel}>{label}</span>
      <span style={styles.infoValue}>{value}</span>
    </div>
  );

  return (
    <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl p-4 sm:p-6 max-w-lg w-full mx-4 shadow-2xl">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold text-gray-800">Digital ID Preview</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-2xl">&times;</button>
        </div>

        <div className="mb-6">
          <div ref={cardRef} style={styles.card}>
            <div style={styles.headerBackground}>
              <div style={styles.companyName}>S2 Integrators</div>
            </div>
            <div style={styles.profileImageContainer}>
              <img src={imageBase64 || "https://via.placeholder.com/150?text=No+Photo"} alt="Profile" style={styles.profileImage} />
            </div>
            <div style={styles.body}>
              <h3 style={styles.employeeName}>{employeeName}</h3>
              <p style={styles.jobTitle}>{jobTitle}</p>

              <div style={styles.infoGrid}>
                <InfoRow label="Employee ID" value={empId} />
                <InfoRow label="Department" value={department} />
                <InfoRow label="Phone" value={phone} />
                <InfoRow label="Email" value={email} />
                <InfoRow label="Location" value={location} />
                <InfoRow label="Blood Group" value={bloodGroup} isLast={true} />
              </div>
            </div>
            <div style={styles.footer}>
              <p style={styles.footerText}>Powered by Your App</p>
            </div>
          </div>
        </div>

        <div className="flex justify-center">
          <button onClick={handleDownloadPDF} className="bg-green-600 text-white px-8 py-3 rounded-lg hover:bg-green-700 transition-colors font-bold text-lg shadow-lg">Download ID</button>
        </div>
      </div>
    </div>
  );
};

export default IdCardModal;