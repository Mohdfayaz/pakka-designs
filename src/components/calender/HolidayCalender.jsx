import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

//======================================================================
//  AddHolidayWizard Component
//======================================================================
const AddHolidayWizard = ({ onComplete, onCancel }) => {
  const [step, setStep] = useState(1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(0);
  const [selectedDays, setSelectedDays] = useState([]);
  const [holidayName, setHolidayName] = useState('');
  const [leaveType, setLeaveType] = useState('Non-Floating');
  const [error, setError] = useState('');

  // ✅ UPDATED: Generates years from the current year up to 2035
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 2035 - currentYear + 1 }, (_, i) => currentYear + i);
  
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  const handleYearSelect = (year) => { setSelectedYear(year); setStep(2); };
  const handleMonthSelect = (monthIndex) => { setSelectedMonth(monthIndex); setSelectedDays([]); setStep(3); };
  const handleDayToggle = (day) => { setSelectedDays(prev => prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day]); };

  const renderDaysInMonth = () => {
    const daysInMonth = new Date(selectedYear, selectedMonth + 1, 0).getDate();
    return Array.from({ length: daysInMonth }, (_, i) => {
      const day = i + 1;
      const isSelected = selectedDays.includes(day);
      return (<button key={day} onClick={() => handleDayToggle(day)} className={`w-12 h-12 flex items-center justify-center rounded-full transition-all text-sm font-semibold ${isSelected ? 'bg-indigo-600 text-white shadow-lg' : 'bg-slate-200 text-slate-700 hover:bg-slate-300'}`}>{day}</button>);
    });
  };
  
  const handleSubmit = async () => {
    if (!holidayName.trim() || selectedDays.length === 0) { setError('Holiday name and at least one date are required.'); return; }
    setError('');
    
    // ✅ This is the critical fix that builds the date string correctly without timezones
    const datesToSubmit = selectedDays.map(day => {
      const monthString = String(selectedMonth + 1).padStart(2, '0');
      const dayString = String(day).padStart(2, '0');
      return `${selectedYear}-${monthString}-${dayString}`;
    });

    try {
      const response = await fetch('http://localhost:5550/api/holidays/bulk-add', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ dates: datesToSubmit, name: holidayName, leaveType: leaveType }), });
      if (!response.ok) throw new Error('Failed to add holidays.');
      onComplete('Holidays added successfully! 🎉');
    } catch (err) { console.error("Error adding holidays:", err); setError('Could not save holidays. Please try again.'); }
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/60 z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-md animate-fadeIn">
        <h3 className="text-xl font-bold mb-4 text-slate-800">Add New Holiday(s)</h3>
        {step === 1 && (<div><h4 className="font-semibold mb-3 text-slate-600">Step 1: Select a Year</h4><div className="grid grid-cols-3 gap-3">{years.map(year => (<button key={year} onClick={() => handleYearSelect(year)} className="p-3 bg-slate-100 rounded-lg hover:bg-indigo-500 hover:text-white transition-all font-semibold">{year}</button>))}</div></div>)}
        {step === 2 && (<div><div className="flex items-center justify-between mb-3"><h4 className="font-semibold text-slate-600">Step 2: Select a Month for <span className="text-indigo-600">{selectedYear}</span></h4><button onClick={() => setStep(1)} className="text-sm font-medium text-indigo-500 hover:underline">Change Year</button></div><div className="grid grid-cols-3 gap-3">{months.map((month, index) => (<button key={month} onClick={() => handleMonthSelect(index)} className="p-3 bg-slate-100 rounded-lg hover:bg-indigo-500 hover:text-white transition-all font-semibold">{month}</button>))}</div></div>)}
        {step === 3 && (<div><div className="flex items-center justify-between mb-3"><h4 className="font-semibold text-slate-600">Step 3: Select Day(s) for <span className="text-indigo-600">{months[selectedMonth]} {selectedYear}</span></h4><button onClick={() => setStep(2)} className="text-sm font-medium text-indigo-500 hover:underline">Change Month</button></div><div className="grid grid-cols-7 gap-2 p-2 bg-slate-50 rounded-lg">{renderDaysInMonth()}</div><button onClick={() => setStep(4)} disabled={selectedDays.length === 0} className="w-full mt-4 px-4 py-2 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 disabled:bg-slate-300">Next</button></div>)}
        {step === 4 && (<div><div className="flex items-center justify-between mb-3"><h4 className="font-semibold text-slate-600">Step 4: Add Details</h4><button onClick={() => setStep(3)} className="text-sm font-medium text-indigo-500 hover:underline">Change Dates</button></div><div className="space-y-4"><div><label className="block text-sm font-medium text-slate-600 mb-1">Holiday Name</label><input type="text" value={holidayName} onChange={(e) => setHolidayName(e.target.value)} placeholder="e.g., New Year's Day" className="w-full p-2 border rounded-lg"/></div><div><label className="block text-sm font-medium text-slate-600 mb-1">Leave Type</label><div className="flex gap-4"><label className="flex items-center gap-2"><input type="radio" name="leaveType" value="Floating" checked={leaveType === 'Floating'} onChange={(e) => setLeaveType(e.target.value)} className="form-radio text-indigo-600" />Floating</label><label className="flex items-center gap-2"><input type="radio" name="leaveType" value="Non-Floating" checked={leaveType === 'Non-Floating'} onChange={(e) => setLeaveType(e.target.value)} className="form-radio text-indigo-600" />Non-Floating</label></div></div>{error && <p className="text-red-500 text-sm">{error}</p>}</div></div>)}
        <div className="flex justify-end space-x-3 mt-6 pt-4 border-t"><button onClick={onCancel} className="px-4 py-2 rounded-lg border font-semibold text-slate-700 hover:bg-slate-100">Cancel</button>{step === 4 && (<button onClick={handleSubmit} className="px-4 py-2 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700">Save Holidays</button>)}</div>
      </div>
    </div>
  );
};

//======================================================================
//  Main HolidayCalender Component
//======================================================================
const HolidayCalender = () => {
  const navigate = useNavigate();
  const [holidays, setHolidays] = useState([]);
  const [activeMenuIndex, setActiveMenuIndex] = useState(null);
  const [successMsg, setSuccessMsg] = useState("");
  const [showAddWizard, setShowAddWizard] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingHoliday, setEditingHoliday] = useState(null);

  const fetchHolidays = async () => {
    try {
      const res = await fetch("http://localhost:5550/api/holidays");
      const data = await res.json();
      setHolidays(data);
    } catch (err) { console.error("Error fetching holidays:", err); }
  };

  useEffect(() => { fetchHolidays(); }, []);
  const handleAddComplete = (message) => {
    setShowAddWizard(false);
    setSuccessMsg(message);
    fetchHolidays();
    setTimeout(() => setSuccessMsg(""), 4000);
  };
 const handleSelectLeaveType = async (id, isFloater) => {
  // 1. Find the full holiday object to get its existing name and date.
  const holidayToUpdate = holidays.find((h) => h.id === id);
  if (!holidayToUpdate) {
    console.error("Could not find holiday to update.");
    return;
  }

  // 2. Create a complete payload that matches the backend's requirements.
  const payload = {
    name: holidayToUpdate.name, // Keep the existing name
    date: holidayToUpdate.date, // Keep the existing date
    leaveType: isFloater ? "Floating" : "Non-Floating", // Set the new leaveType
  };

  try {
    const response = await fetch(`http://localhost:5550/api/holidays/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload), // 3. Send the complete payload.
    });
    if (!response.ok) throw new Error("Failed to update");
    fetchHolidays();
    setActiveMenuIndex(null);
    setSuccessMsg("Holiday type updated!");
    setTimeout(() => setSuccessMsg(""), 3000);
  } catch (err) {
    console.error("Error updating leave type:", err);
  }
};
  const handleDeleteHoliday = async (id) => {
    if (!window.confirm("Are you sure?")) return;
    try {
        const response = await fetch(`http://localhost:5550/api/holidays/${id}`, { method: 'DELETE' });
        if (!response.ok) throw new Error('Failed to delete');
        fetchHolidays();
        setSuccessMsg('Holiday deleted.');
        setTimeout(() => setSuccessMsg(''), 3000);
    } catch (err) { console.error('Error deleting holiday:', err); }
  };
  const openEditModal = (holiday) => {
    setEditingHoliday({ ...holiday });
    setShowEditModal(true);
    setActiveMenuIndex(null);
  };
  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditingHoliday((prev) => ({ ...prev, [name]: value }));
  };
const handleUpdateHoliday = async (e) => {
  e.preventDefault();
  if (!editingHoliday) return;

  // 1. Create a complete payload from the editing state.
  const payload = {
    name: editingHoliday.name,
    date: editingHoliday.date,
    // 2. Derive the 'leaveType' string from the 'floater' boolean.
    leaveType: editingHoliday.floater ? "Floating" : "Non-Floating",
  };

  try {
    const response = await fetch(
      `http://localhost:5550/api/holidays/${editingHoliday.id}`,
      {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload), // 3. Send the complete payload.
      }
    );
    if (!response.ok) throw new Error("Failed to update holiday");
    setShowEditModal(false);
    fetchHolidays();
    setSuccessMsg("Holiday updated successfully!");
    setTimeout(() => setSuccessMsg(""), 3000);
  } catch (err) {
    console.error("Error updating holiday:", err);
  }
};
 
 const formatDate = (dateStr) => {
  // Gracefully handle any invalid date strings
  if (!dateStr || !dateStr.includes('-')) {
    return { day: '??', month: '???', weekday: '???' };
  }

  // 1. Manually split the string to avoid timezone parsing issues.
  const [year, monthNum, dayNum] = dateStr.split('-');

  // 2. Safely get the month abbreviation.
  const monthAbbreviations = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
  // Ensure monthNum is a number before using it as an index
  const monthIndex = parseInt(monthNum, 10) - 1;
  const month = monthAbbreviations[monthIndex];

  // 3. Create a Date object for getting the weekday, but do it safely in UTC.
  // Using T12:00:00Z (Noon UTC) avoids any midnight-related edge cases.
  const dateForWeekday = new Date(`${year}-${monthNum}-${dayNum}T12:00:00Z`);
  
  // 4. Format the weekday, also specifying UTC as the timezone.
  const weekday = dateForWeekday.toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' });

  // Return the correct, manually parsed values.
  return { day: dayNum, month: month, weekday: weekday };
};;

  const sortedHolidays = [...holidays].sort((a, b) => new Date(a.date) - new Date(b.date));

  const monthColors = {
    JAN: "bg-gradient-to-br from-blue-100 to-blue-200 text-blue-800", FEB: "bg-gradient-to-br from-pink-100 to-pink-200 text-pink-800", MAR: "bg-gradient-to-br from-green-100 to-green-200 text-green-800", APR: "bg-gradient-to-br from-purple-100 to-purple-200 text-purple-800", MAY: "bg-gradient-to-br from-yellow-100 to-yellow-200 text-yellow-800", JUN: "bg-gradient-to-br from-indigo-100 to-indigo-200 text-indigo-800", JUL: "bg-gradient-to-br from-red-100 to-red-200 text-red-800", AUG: "bg-gradient-to-br from-orange-100 to-orange-200 text-orange-800", SEP: "bg-gradient-to-br from-teal-100 to-teal-200 text-teal-800", OCT: "bg-gradient-to-br from-gray-100 to-gray-200 text-gray-800", NOV: "bg-gradient-to-br from-amber-100 to-amber-200 text-amber-800", DEC: "bg-gradient-to-br from-cyan-100 to-cyan-200 text-cyan-800",
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center p-4 font-sans">
      <div className="bg-white/80 backdrop-blur-lg rounded-2xl shadow-xl w-full max-w-4xl mx-auto border border-white/30">
        <div className="flex justify-between items-center p-6 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-t-2xl">
          <h2 className="text-xl font-bold flex items-center gap-3"><span className="p-2 bg-white/20 rounded-lg">📅</span><span>Holiday Calendar</span></h2>
          <div className="flex items-center space-x-3">
            <div className="flex items-center space-x-3 bg-white/10 p-1 rounded-full"><button className="p-1 w-8 h-8 flex items-center justify-center rounded-full hover:bg-white/20 transition-all">{"<"}</button><span className="font-medium px-2">2025</span><button className="p-1 w-8 h-8 flex items-center justify-center rounded-full hover:bg-white/20 transition-all">{">"}</button></div>
            <button onClick={() => setShowAddWizard(true)} className="px-4 py-2 bg-white text-indigo-600 font-medium rounded-lg hover:bg-indigo-50 shadow-md transition">➕ Add Holiday</button>
            <button onClick={() => navigate(-1)} className="text-xl font-bold w-10 h-10 flex items-center justify-center rounded-full hover:bg-white/20 transition-all">&times;</button>
          </div>
        </div>
        {successMsg && ( <div className="m-4 p-4 bg-emerald-100 text-emerald-800 border border-emerald-300 rounded-xl text-sm shadow-lg animate-fadeIn"><div className="flex items-center"><span className="text-emerald-600 mr-2">✓</span>{successMsg}</div></div>)}
        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-5">
          {sortedHolidays.map((holiday, index) => {
            const { day, month, weekday } = formatDate(holiday.date);
            return (
              <div key={holiday.id} onClick={() => setActiveMenuIndex(activeMenuIndex === index ? null : index)} className={`relative flex items-center space-x-4 p-4 rounded-xl bg-white/70 backdrop-blur-sm shadow-md hover:shadow-lg transition-all duration-300 border border-white/50 hover:border-indigo-100 cursor-pointer`}>
                <div className={`flex flex-col items-center justify-center p-2 rounded-xl w-16 h-16 flex-shrink-0 shadow-inner ${monthColors[month] || "bg-gray-200 text-gray-700"}`}><span className="text-xs font-semibold uppercase tracking-wider">{month}</span><span className="text-xl font-bold mt-1">{day}</span></div>
                <div className="flex-grow">
                  <div className="flex items-center gap-3">
                    <p className="text-slate-800 font-semibold">{holiday.name}</p>
                    {holiday.floater ? (<span className="text-xs font-bold px-2 py-1 bg-amber-100 text-amber-800 rounded-full">Floating</span>) : (<span className="text-xs font-bold px-2 py-1 bg-sky-100 text-sky-800 rounded-full">Non-Floating</span>)}
                  </div>
                  <p className="text-sm text-slate-500 mt-1">{weekday}</p>
                </div>
                <div className="ml-auto relative">
                  {activeMenuIndex === index && (
                    <div className="absolute right-0 top-0 z-10 bg-white shadow-lg rounded-xl border border-slate-200 p-2 space-y-1 w-44 animate-popIn">
                      <button onClick={(e) => { e.stopPropagation(); handleSelectLeaveType(holiday.id, true); }} className="w-full text-left text-sm px-3 py-2 rounded-lg hover:bg-indigo-50 transition-colors flex items-center"><span className="w-2 h-2 bg-yellow-500 rounded-full mr-2"></span>Floating Leave</button>
                      <button onClick={(e) => { e.stopPropagation(); handleSelectLeaveType(holiday.id, false); }} className="w-full text-left text-sm px-3 py-2 rounded-lg hover:bg-indigo-50 transition-colors flex items-center"><span className="w-2 h-2 bg-blue-500 rounded-full mr-2"></span>Non-Floating</button>
                      <button onClick={(e) => { e.stopPropagation(); openEditModal(holiday); }} className="w-full text-left text-sm px-3 py-2 rounded-lg hover:bg-indigo-50 transition-colors flex items-center"><span className="mr-2">✏️</span>Edit</button>
                      <hr className="my-1 border-slate-100" />
                      <button onClick={(e) => { e.stopPropagation(); handleDeleteHoliday(holiday.id); }} className="w-full text-left text-sm px-3 py-2 rounded-lg text-red-600 hover:bg-red-50 transition-colors flex items-center"><span className="mr-2">🗑️</span>Delete</button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
      {showAddWizard && (<AddHolidayWizard onComplete={handleAddComplete} onCancel={() => setShowAddWizard(false)}/>)}
      {showEditModal && editingHoliday && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/50 z-50">
          <div className="bg-white rounded-xl shadow-xl p-6 w-96 animate-fadeIn">
            <h3 className="text-lg font-semibold mb-4">Edit Holiday</h3>
            <form onSubmit={handleUpdateHoliday}>
              <div className="space-y-4"><div><label className="block text-sm font-medium text-slate-600 mb-1">Holiday Name</label><input type="text" name="name" value={editingHoliday.name} onChange={handleEditChange} className="w-full p-2 border rounded-lg" required /></div><div><label className="block text-sm font-medium text-slate-600 mb-1">Date</label><input type="date" name="date" value={editingHoliday.date} onChange={handleEditChange} className="w-full p-2 border rounded-lg" required /></div></div>
              <div className="flex justify-end space-x-3 mt-6"><button type="button" onClick={() => setShowEditModal(false)} className="px-4 py-2 rounded-lg border">Cancel</button><button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">Save Changes</button></div>
            </form>
          </div>
        </div>
      )}
      <style>{`@keyframes fadeIn { from { opacity: 0; transform: translateY(-10px); } to { opacity: 1; transform: translateY(0); } } @keyframes popIn { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } } .animate-fadeIn { animation: fadeIn 0.3s ease-out; } .animate-popIn { animation: popIn 0.2s ease-out; }`}</style>
    </div>
  );
};

export default HolidayCalender;