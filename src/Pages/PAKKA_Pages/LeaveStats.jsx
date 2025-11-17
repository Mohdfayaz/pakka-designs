
// import React from 'react';
// import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
// import { FiInfo } from 'react-icons/fi';

// const weeklyPatternData = [{ name: 'Mon', hours: 2 }, { name: 'Tue', hours: 3 }, { name: 'Wed', hours: 2 }, { name: 'Thu', hours: 5 }, { name: 'Fri', hours: 4 }, { name: 'Sat', hours: 1 }, { name: 'Sun', hours: 0 }];
// const consumedLeaveData = [{ name: 'Unpaid Leave', value: 100 }];
// const monthlyStatsData = [{ name: 'Nov', days: 2 }, { name: 'Dec', days: 4 }, { name: 'Jan', days: 5 }, { name: 'Feb', days: 1 }, { name: 'Mar', days: 3 }, { name: 'Apr', days: 1.5 }, { name: 'May', days: 2 }, { name: 'Jun', days: 4 }];
// const COLORS = ['#8884d8'];

// const ChartCard = ({ title, children }) => (
//     <div className="bg-white p-6 rounded-lg shadow-sm w-full">
//         <div className="flex justify-between items-center mb-4">
//             <h3 className="font-semibold text-gray-700">{title}</h3>
//             <FiInfo className="text-gray-400" />
//         </div>
//         <div style={{ width: '100%', height: 200 }}>
//             {children}
//         </div>
//     </div>
// );

// export default function LeaveStats() {
//     return (
//         <div>
//             <h2 className="text-xl font-semibold text-gray-800 mb-4">My Leave Stats</h2>
//             <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
//                 <ChartCard title="Weekly Pattern">
//                     <ResponsiveContainer><BarChart data={weeklyPatternData}><XAxis dataKey="name" /><Tooltip /><Bar dataKey="hours" fill="#8884d8" /></BarChart></ResponsiveContainer>
//                 </ChartCard>
//                 <ChartCard title="Consumed Leave Types">
//                     <ResponsiveContainer><PieChart><Pie data={consumedLeaveData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={60} outerRadius={80}><Cell fill={COLORS[0]} /></Pie><text x="50%" y="50%" textAnchor="middle" dominantBaseline="middle">Leave Types</text></PieChart></ResponsiveContainer>
//                 </ChartCard>
//                 <ChartCard title="Monthly Stats">
//                     <ResponsiveContainer><BarChart data={monthlyStatsData}><XAxis dataKey="name" /><Tooltip /><Bar dataKey="days" fill="#8884d8" /></BarChart></ResponsiveContainer>
//                 </ChartCard>
//             </div>
//         </div>
//     );
// }






import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { FiInfo } from 'react-icons/fi';

const weeklyPatternData = [{ name: 'Mon', hours: 2 }, { name: 'Tue', hours: 3 }, { name: 'Wed', hours: 2 }, { name: 'Thu', hours: 5 }, { name: 'Fri', hours: 4 }, { name: 'Sat', hours: 1 }, { name: 'Sun', hours: 0 }];
const consumedLeaveData = [{ name: 'Unpaid Leave', value: 100 }];
const monthlyStatsData = [{ name: 'Nov', days: 2 }, { name: 'Dec', days: 4 }, { name: 'Jan', days: 5 }, { name: 'Feb', days: 1 }, { name: 'Mar', days: 3 }, { name: 'Apr', days: 1.5 }, { name: 'May', days: 2 }, { name: 'Jun', days: 4 }];
const COLORS = ['#8884d8'];

const ChartCard = ({ title, children }) => (
    <div className="bg-white p-6 rounded-lg shadow-sm w-full">
        <div className="flex justify-between items-center mb-4">
            <h3 className="font-semibold text-gray-700">{title}</h3>
            <FiInfo className="text-gray-400" />
        </div>
        <div style={{ width: '100%', height: 200 }}>
            {children}
        </div>
    </div>
);

export default function LeaveStats() {
    return (
        <div>
            <h2 className="text-xl font-semibold text-gray-800 mb-4">My Leave Stats</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <ChartCard title="Weekly Pattern">
                    <ResponsiveContainer><BarChart data={weeklyPatternData}><XAxis dataKey="name" /><Tooltip /><Bar dataKey="hours" fill="#8884d8" /></BarChart></ResponsiveContainer>
                </ChartCard>
                <ChartCard title="Consumed Leave Types">
                    <ResponsiveContainer><PieChart><Pie data={consumedLeaveData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={60} outerRadius={80}><Cell fill={COLORS[0]} /></Pie><text x="50%" y="50%" textAnchor="middle" dominantBaseline="middle">Leave Types</text></PieChart></ResponsiveContainer>
                </ChartCard>
                <ChartCard title="Monthly Stats">
                    <ResponsiveContainer><BarChart data={monthlyStatsData}><XAxis dataKey="name" /><Tooltip /><Bar dataKey="days" fill="#8884d8" /></BarChart></ResponsiveContainer>
                </ChartCard>
            </div>
        </div>
    );
}