const PollCard = ({ poll, onUpdate }) => {
    const [selectedOption, setSelectedOption] = useState(null);
    const hasVoted = poll.user_vote !== null;

    // 👈 **THIS IS THE FIX**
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
            // Refresh anyway to get the latest poll state (e.g., if another user just voted)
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