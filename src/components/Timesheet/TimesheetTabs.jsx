// import React from 'react';

// const TimesheetTabs = ({ activeTab, onTabChange }) => {
//     const tabs = [
//         { id: 'all', label: 'All Timesheets', icon: '📋' },
//         { id: 'past-due', label: 'Past Due', icon: '⚠️', badge: true }
//     ];

//     return (
//         <div className="bg-white rounded-lg shadow">
//             <div className="border-b border-gray-200">
//                 <nav className="-mb-px flex space-x-8" aria-label="Tabs">
//                     {tabs.map((tab) => (
//                         <button
//                             key={tab.id}
//                             onClick={() => onTabChange(tab.id)}
//                             className={`${
//                                 activeTab === tab.id
//                                     ? 'border-blue-500 text-blue-600'
//                                     : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
//                             } whitespace-nowrap py-4 px-6 border-b-2 font-medium text-sm flex items-center space-x-2`}
//                         >
//                             <span>{tab.icon}</span>
//                             <span>{tab.label}</span>
//                             {tab.badge && tab.id === 'past-due' && (
//                                 <span className="bg-red-100 text-red-800 text-xs font-medium px-2 py-1 rounded-full">
//                                     2
//                                 </span>
//                             )}
//                         </button>
//                     ))}
//                 </nav>
//             </div>
//         </div>
//     );
// };

// export default TimesheetTabs;




import React from 'react';

const TimesheetTabs = ({ activeTab, onTabChange, pastDueCount = 0, timesheetRequired = true  }) => {
    // const tabs = [
    //     { id: 'all', label: 'All Timesheets', icon: '📋' },
    //     { id: 'past-due', label: 'Past Due', icon: '⚠️', badge: true }
    // ];
    if (!timesheetRequired) {
        return (
            <div className="bg-white rounded-lg shadow">
                <div className="border-b border-gray-200 p-4">
                    <div className="text-gray-500 text-center">
                        Timesheet functionality is not enabled for your account.
                    </div>
                </div>
            </div>
        );
    }
    const tabs = [
        { id: 'all', label: 'All Timesheets', icon: '📋' },
        { id: 'past-due', label: 'Past Due', icon: '⚠️', badge: true }
    ];

    return (
        <div className="bg-white rounded-lg shadow">
            <div className="border-b border-gray-200">
                <nav className="-mb-px flex space-x-8" aria-label="Tabs">
                    {tabs.map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => onTabChange(tab.id)}
                            className={`${
                                activeTab === tab.id
                                    ? 'border-blue-500 text-blue-600'
                                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                            } whitespace-nowrap py-4 px-6 border-b-2 font-medium text-sm flex items-center space-x-2`}
                        >
                            <span>{tab.icon}</span>
                            <span>{tab.label}</span>
                            {tab.badge && tab.id === 'past-due' && pastDueCount > 0 && (
                                <span className="bg-red-100 text-red-800 text-xs font-medium px-2 py-1 rounded-full">
                                    {pastDueCount}
                                </span>
                            )}
                        </button>
                    ))}
                </nav>
            </div>
        </div>
    );
};

export default TimesheetTabs;






/////////***********       UI ENCHANCE             ************ */

// import React from 'react';

// const TimesheetTabs = ({ activeTab, onTabChange }) => {
//     const tabs = [
//         { id: 'all', label: 'All Timesheets', icon: '📋' },
//         { id: 'past-due', label: 'Past Due', icon: '⚠️', badge: true }
//     ];

//     return (
//         <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-slate-200/50 overflow-hidden">
//             <div className="border-b border-slate-200/50 bg-gradient-to-r from-slate-50/50 to-slate-100/50">
//                 <nav className="flex" aria-label="Tabs">
//                     {tabs.map((tab) => (
//                         <button
//                             key={tab.id}
//                             onClick={() => onTabChange(tab.id)}
//                             className={`${
//                                 activeTab === tab.id
//                                     ? 'border-b-2 border-blue-500 text-blue-600 bg-white/70'
//                                     : 'border-b-2 border-transparent text-slate-600 hover:text-slate-800 hover:bg-slate-50/50'
//                             } flex-1 whitespace-nowrap py-5 px-8 font-semibold text-sm flex items-center justify-center space-x-3 transition-all duration-200 relative overflow-hidden`}
//                         >
//                             {/* Active tab glow effect */}
//                             {activeTab === tab.id && (
//                                 <div className="absolute inset-0 bg-gradient-to-r from-blue-50 to-indigo-50 opacity-50"></div>
//                             )}
                            
//                             <div className="relative flex items-center space-x-3">
//                                 <span className="text-lg">{tab.icon}</span>
//                                 <span className="font-bold">{tab.label}</span>
//                                 {tab.badge && tab.id === 'past-due' && (
//                                     <span className="bg-gradient-to-r from-red-500 to-red-600 text-white text-xs font-bold px-2.5 py-1 rounded-full shadow-md animate-pulse">
//                                         2
//                                     </span>
//                                 )}
//                             </div>
//                         </button>
//                     ))}
//                 </nav>
//             </div>
//         </div>
//     );
// };

// export default TimesheetTabs;