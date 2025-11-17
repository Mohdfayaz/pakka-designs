import React, { useState, useRef, useEffect } from 'react';
import { Send, Image as ImageIcon, AtSign, X } from 'lucide-react';
import { createPost, searchUsers } from '../../services/api';
import UserMentionList from './UserMentionList';

const CreatePost = ({ onPostCreated }) => {
  const [content, setContent] = useState('');
  const [media, setMedia] = useState(null);
  const [preview, setPreview] = useState(null);
  const [mentionQuery, setMentionQuery] = useState('');
  const [showMentions, setShowMentions] = useState(false);
  const fileInputRef = useRef(null);
  
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setMedia(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  const handleContentChange = (e) => {
    const text = e.target.value;
    setContent(text);

    const mentionMatch = text.match(/@(\w+)$/);
    if (mentionMatch) {
      setMentionQuery(mentionMatch[1]);
      setShowMentions(true);
    } else {
      setShowMentions(false);
    }
  };
  
  const handleMentionSelect = (username) => {
    setContent(content.replace(/@(\w+)$/, `@${username} `));
    setShowMentions(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!content.trim() && !media) return;

    const formData = new FormData();
    formData.append('content', content);
    if (media) {
      formData.append('media', media);
    }

    try {
      const response = await createPost(formData);
      onPostCreated(response.data); // Notify parent to refresh feed
      // Reset form
      setContent('');
      setMedia(null);
      setPreview(null);
      if(fileInputRef.current) fileInputRef.current.value = "";
    } catch (error) {
      console.error("Failed to create post", error);
      alert('Could not create post.');
    }
  };

  return (
    <div className="relative">
      <form onSubmit={handleSubmit}>
        <textarea
          className="w-full p-4 border rounded-lg focus:ring-2 focus:ring-purple-300 transition-shadow"
          rows="3"
          placeholder="Write your post here..."
          value={content}
          onChange={handleContentChange}
        ></textarea>
        {preview && (
          <div className="mt-4 relative w-48 h-48">
            <img src={preview} alt="Preview" className="rounded-lg object-cover w-full h-full" />
            <button
              type="button"
              onClick={() => { setPreview(null); setMedia(null); if(fileInputRef.current) fileInputRef.current.value = ""; }}
              className="absolute top-1 right-1 bg-black bg-opacity-50 text-white rounded-full p-1"
            >
              <X size={16} />
            </button>
          </div>
        )}
        <div className="flex justify-between items-center mt-2">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => fileInputRef.current.click()}
              className="p-2 text-gray-500 hover:bg-gray-100 rounded-full"
              title="Add Image/Video"
            >
              <ImageIcon size={20} />
            </button>
             <button
              type="button"
              onClick={() => { setContent(prev => prev + '@'); }}
              className="p-2 text-gray-500 hover:bg-gray-100 rounded-full"
              title="Mention someone"
            >
              <AtSign size={20} />
            </button>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              className="hidden"
              accept="image/*,video/*"
            />
          </div>
          <button
            type="submit"
            className="flex items-center gap-2 bg-purple-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-purple-700 transition-colors"
          >
            <Send size={16} />
            Post
          </button>
        </div>
      </form>
      {showMentions && (
        <UserMentionList 
          query={mentionQuery} 
          onSelect={handleMentionSelect} 
        />
      )}
    </div>
  );
};

export default CreatePost;