import React from 'react';
import { Trophy, BarChart2, Star, Rocket, Users, Award, Frown } from 'lucide-react';

const BADGES = [
    { value: 'top_performer', label: 'Top Performer', icon: <Trophy />, from: 'from-yellow-400', to: 'to-amber-500' },
    { value: 'leadership_impact', label: 'Leadership Impact', icon: <BarChart2 />, from: 'from-blue-400', to: 'to-sky-500' },
    { value: 'customer_hero', label: 'Customer Hero', icon: <Star />, from: 'from-red-400', to: 'to-rose-500' },
    { value: 'above_and_beyond', label: 'Above & Beyond', icon: <Rocket />, from: 'from-indigo-400', to: 'to-violet-500' },
    { value: 'team_player', label: 'Team Player', icon: <Users />, from: 'from-green-400', to: 'to-emerald-500' },
    { value: 'rockstar_rookie', label: 'Rockstar Rookie', icon: <Award />, from: 'from-teal-400', to: 'to-cyan-500' },
];

const PraiseCard = ({ praise }) => {
    const badge = BADGES.find(b => b.value === praise.badge);

    if (!badge) {
        return (
            <div className="bg-white shadow-md rounded-xl border-gray-200 p-5 flex items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center text-gray-400">
                    <Frown size={32}/>
                </div>
                <div>
                    <p className="font-semibold">{praise.praiser_name} praised {praise.praised_name}</p>
                    <p className="text-sm text-gray-500">Unknown badge: {praise.badge}</p>
                </div>
            </div>
        );
    }

    return (
        <div className={`rounded-xl p-6 text-white bg-gradient-to-br ${badge.from} ${badge.to} shadow-lg relative overflow-hidden`}>
             <div className="absolute -right-8 -top-8 text-white opacity-10 text-9xl">
                {React.cloneElement(badge.icon, { size: 128 })}
             </div>
             <div className="relative z-10">
                <div className="flex items-center gap-4">
                     <div className="bg-white/30 p-3 rounded-full">
                        {React.cloneElement(badge.icon, { size: 32 })}
                     </div>
                     <div>
                         <h3 className="text-2xl font-bold">{badge.label}</h3>
                         <p className="font-light opacity-90">
                            Awarded to <span className="font-semibold">{praise.praised_name}</span>
                         </p>
                     </div>
                </div>
                {praise.message && (
                    <blockquote className="mt-4 p-3 bg-white/20 border-l-4 border-white/50 rounded-r-lg italic text-sm">
                        "{praise.message}"
                    </blockquote>
                )}
                <p className="text-xs opacity-80 mt-4 pt-2 border-t border-white/30">
                    Praised by {praise.praiser_name} on {new Date(praise.created_at).toLocaleDateString()}
                </p>
             </div>
        </div>
    );
};

export default PraiseCard;