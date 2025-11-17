import React, { useState } from 'react';
import { Plus, Trash2, Send } from 'lucide-react';
import { createPoll } from '../../services/api';

const CreatePoll = ({ onPollCreated }) => {
  const [question, setQuestion] = useState('');
  const [options, setOptions] = useState(['', '']);
  const [expiresAt, setExpiresAt] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [notifyAll, setNotifyAll] = useState(false);

  const handleOptionChange = (index, value) => {
    const newOptions = [...options];
    newOptions[index] = value;
    setOptions(newOptions);
  };

  const addOption = () => {
    if (options.length < 10) { // Limit options
      setOptions([...options, '']);
    }
  };

  const removeOption = (index) => {
    if (options.length > 2) {
      const newOptions = options.filter((_, i) => i !== index);
      setOptions(newOptions);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validOptions = options.filter(opt => opt.trim() !== '');
    if (!question.trim() || validOptions.length < 2 || !expiresAt) {
      alert('Please fill in the question, at least two options, and an expiry date.');
      return;
    }

    try {
      await createPoll({
        question,
        options: validOptions,
        expires_at: expiresAt,
        is_anonymous: isAnonymous,
        notify_all: notifyAll,
      });
      alert('Poll created successfully!');
      onPollCreated(); // Refresh feed
      // Reset form
      setQuestion('');
      setOptions(['', '']);
      setExpiresAt('');
      setIsAnonymous(false);
      setNotifyAll(false);
    } catch (error) {
      console.error('Failed to create poll:', error);
      alert('Could not create poll.');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <input
        type="text"
        placeholder="Poll Question..."
        value={question}
        onChange={(e) => setQuestion(e.target.value)}
        className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-purple-300"
      />
      <div className="space-y-2">
        <label className="font-semibold text-gray-700">Options</label>
        {options.map((option, index) => (
          <div key={index} className="flex items-center gap-2">
            <input
              type="text"
              placeholder={`Option ${index + 1}`}
              value={option}
              onChange={(e) => handleOptionChange(index, e.target.value)}
              className="flex-1 p-2 border rounded-md"
            />
            {options.length > 2 && (
              <button type="button" onClick={() => removeOption(index)} className="text-red-500 p-2 hover:bg-red-50 rounded-full">
                <Trash2 size={18} />
              </button>
            )}
          </div>
        ))}
        <button type="button" onClick={addOption} className="flex items-center gap-2 text-sm text-purple-600 font-semibold mt-2">
          <Plus size={16} /> Add Option
        </button>
      </div>
      
       <div>
        <label htmlFor="expiresAt" className="block font-semibold text-gray-700 mb-1">Expiry Date</label>
        <input
          type="datetime-local"
          id="expiresAt"
          value={expiresAt}
          onChange={(e) => setExpiresAt(e.target.value)}
          className="w-full p-2 border rounded-md"
        />
      </div>

      <div className="flex items-center gap-4">
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={isAnonymous} onChange={(e) => setIsAnonymous(e.target.checked)} className="rounded" />
            Anonymous Poll
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={notifyAll} onChange={(e) => setNotifyAll(e.target.checked)} className="rounded" />
            Notify All Employees
          </label>
      </div>

      <div className="text-right">
        <button type="submit" className="flex items-center gap-2 bg-purple-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-purple-700 transition-colors ml-auto">
            <Send size={16} /> Create Poll
        </button>
      </div>
    </form>
  );
};

export default CreatePoll;