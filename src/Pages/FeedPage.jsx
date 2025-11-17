import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { MessageSquare, BarChart2, Star, CheckCircle2 } from 'lucide-react';
import { voteOnPoll, fetchPosts, fetchPolls } from '../services/api';

// Component Imports (assuming these are in the correct relative path)
import CreatePost from '../components/Feed/CreatePost';
import CreatePoll from '../components/Feed/CreatePoll';
import CreatePraise from '../components/Feed/CreatePraise';
import PostCard from '../components/Feed/PostCard';

// ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// PollCard Component - Merged into this file to resolve import/export error
// ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
const PollCard = ({ poll, onUpdate }) => {
    const [selectedOption, setSelectedOption] = useState(null);
    const hasVoted = poll.user_vote !== null;

    const handleVote = async () => {
        if (!selectedOption) return;
        try {
            await voteOnPoll(poll.id, selectedOption);
            onUpdate(); // Refresh the poll data to show results
        } catch (error) {
            // Check if the error is a 403 Forbidden response
            if (error.response && error.response.status === 403) {
                // Show the specific message from the server (e.g., "You have already voted...")
                alert(error.response.data.error);
            } else {
                // Show a generic message for other errors
                console.error("Failed to cast vote:", error);
                alert('An unexpected error occurred. Could not cast vote.');
            }
            // Refresh anyway to get the latest poll state
            onUpdate();
        }
    };
    
    const totalVotes = poll.options.reduce((sum, opt) => sum + (opt.vote_count || 0), 0);

    return (
        <div className="bg-white rounded-xl shadow-md border border-gray-200 p-5 space-y-4">
            <h3 className="font-bold text-lg text-gray-800">{poll.question}</h3>
            <div className="space-y-3">
                {poll.options.map(option => {
                    const votePercentage = totalVotes > 0 ? ((option.vote_count || 0) / totalVotes) * 100 : 0;
                    const isUserVote = poll.user_vote === option.id;
                    return (
                        <div key={option.id}>
                            {hasVoted ? (
                                <div className="relative w-full bg-gray-100 rounded-lg h-10 overflow-hidden border">
                                    <motion.div 
                                        className={`absolute top-0 left-0 h-full rounded-lg ${isUserVote ? 'bg-indigo-400' : 'bg-indigo-200'}`} 
                                        initial={{ width: 0 }}
                                        animate={{ width: `${votePercentage}%` }}
                                        transition={{ duration: 0.5, ease: "easeInOut" }}
                                    />
                                    <div className="absolute inset-0 flex items-center justify-between px-3 text-sm font-medium z-10">
                                        <span className={`flex items-center gap-2 ${isUserVote ? 'text-white' : 'text-gray-800'}`}>
                                            {isUserVote && <CheckCircle2 size={16} />}
                                            {option.text}
                                        </span>
                                        <span className={`${isUserVote ? 'text-white' : 'text-gray-600'}`}>{votePercentage.toFixed(0)}%</span>
                                    </div>
                                </div>
                            ) : (
                                <button onClick={() => setSelectedOption(option.id)} className={`w-full text-left p-3 border-2 rounded-lg transition-all transform hover:scale-[1.02] ${selectedOption === option.id ? 'border-indigo-500 bg-indigo-50 ring-2 ring-indigo-200' : 'border-gray-300 bg-white hover:border-indigo-400'}`}>
                                    {option.text}
                                </button>
                            )}
                        </div>
                    );
                })}
            </div>
            {!hasVoted && (
                <div className="pt-2 flex justify-end">
                    <button onClick={handleVote} disabled={!selectedOption} className="bg-green-500 text-white px-6 py-2 rounded-lg font-semibold hover:bg-green-600 disabled:bg-gray-400 transition-colors">Vote</button>
                </div>
            )}
            <p className="text-xs text-gray-500 pt-2 border-t text-center">
                {totalVotes} vote{totalVotes !== 1 && 's'} · Poll ends: {new Date(poll.expires_at).toLocaleDateString()}
            </p>
        </div>
    );
};


// ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// Main FeedPage Component
// ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
const FeedPage = () => {
    const [activeTab, setActiveTab] = useState('post');
    const [posts, setPosts] = useState([]);
    const [polls, setPolls] = useState([]);
    const [loading, setLoading] = useState(true);

    const TABS = [
        { id: 'post', label: 'Post', icon: <MessageSquare size={20} /> },
        { id: 'poll', label: 'Poll', icon: <BarChart2 size={20} /> },
        { id: 'praise', label: 'Praise', icon: <Star size={20} /> },
    ];

    const fetchData = async () => {
        setLoading(true);
        try {
            const [postsResponse, pollsResponse] = await Promise.all([
                fetchPosts(),
                fetchPolls(),
            ]);
            setPosts(postsResponse.data);
            setPolls(pollsResponse.data);
        } catch (error) {
            console.error("Failed to fetch feed data", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const renderContent = () => {
        switch (activeTab) {
            case 'post':
                return <CreatePost onPostCreated={fetchData} />;
            case 'poll':
                return <CreatePoll onPollCreated={fetchData} />;
            case 'praise':
                return <CreatePraise onPraiseCreated={fetchData} />;
            default:
                return null;
        }
    };

    return (
        <div className="flex-1 p-6 bg-gray-50 overflow-y-auto">
            <div className="max-w-3xl mx-auto">
                {/* Tab Navigation */}
                <div className="bg-white p-2 rounded-lg shadow-sm mb-6">
                    <div className="flex border-b">
                        {TABS.map(tab => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`flex items-center gap-2 py-3 px-4 text-sm font-semibold transition-colors duration-200 w-full justify-center ${
                                    activeTab === tab.id
                                        ? 'text-purple-600 border-b-2 border-purple-600'
                                        : 'text-gray-500 hover:text-purple-500'
                                }`}
                            >
                                {tab.icon}
                                {tab.label}
                            </button>
                        ))}
                    </div>
                    <div className="p-4">{renderContent()}</div>
                </div>

                {/* Feed Content */}
                <div className="space-y-6">
                    {loading ? (
                        <p className="text-center text-gray-500">Loading feed...</p>
                    ) : (
                        <>
                            {posts.map(post => (
                                <PostCard key={post.id} post={post} onPostDeleted={fetchData} />
                            ))}
                            {polls.map(poll => (
                                // 👈 **FIX:** Changed prop from onVote to onUpdate to match PollCard
                                <PollCard key={poll.id} poll={poll} onUpdate={fetchData} />
                            ))}
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

export default FeedPage;