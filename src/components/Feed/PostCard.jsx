import React, { useState } from 'react';
import { Heart, MessageCircle, MoreHorizontal, Trash2 } from 'lucide-react';
import { deletePost, togglePostLike, addComment } from '../../services/api';

const PostCard = ({ post, onPostDeleted }) => {
  const [isLiked, setIsLiked] = useState(post.liked_by_user);
  const [likeCount, setLikeCount] = useState(post.like_count);
  const [showOptions, setShowOptions] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [newComment, setNewComment] = useState('');

  // A placeholder for the current user's ID, which you should get from your auth context
  const currentUserId = 1; // Replace with actual logged-in user ID

  const handleLike = async () => {
    try {
      await togglePostLike(post.id);
      setIsLiked(!isLiked);
      setLikeCount(isLiked ? likeCount - 1 : likeCount + 1);
    } catch (error) {
      console.error("Failed to like post", error);
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this post?')) {
      try {
        await deletePost(post.id);
        onPostDeleted(); // Callback to refresh the feed
      } catch (error) {
        console.error("Failed to delete post", error);
      }
    }
  };
  
  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    try {
        await addComment(post.id, { content: newComment });
        setNewComment('');
        // Ideally, you'd refetch comments here or add it to a local state
        alert('Comment added!');
    } catch(error) {
        console.error("Failed to add comment", error);
    }
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      <div className="p-4 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-purple-200 rounded-full flex items-center justify-center font-bold text-purple-700">
            {post.author_name.charAt(0)}
          </div>
          <div>
            <p className="font-semibold">{post.author_name}</p>
            <p className="text-xs text-gray-500">{new Date(post.created_at).toLocaleString()}</p>
          </div>
        </div>
        {post.author_id === currentUserId && (
          <div className="relative">
            <button onClick={() => setShowOptions(!showOptions)} className="p-2 rounded-full hover:bg-gray-100">
              <MoreHorizontal size={20} />
            </button>
            {showOptions && (
              <div className="absolute right-0 mt-2 w-40 bg-white rounded-md shadow-lg border z-10">
                <button
                  onClick={handleDelete}
                  className="flex items-center gap-2 w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                >
                  <Trash2 size={16} /> Delete Post
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {post.content && <p className="px-4 pb-4 text-gray-800 whitespace-pre-wrap">{post.content}</p>}
      
      {post.media_url && (
        <div className="bg-gray-100 max-h-[500px] overflow-hidden">
          {post.media_type === 'image' ? (
            <img src={`http://localhost:5550${post.media_url}`} alt="Post content" className="w-full h-full object-contain" />
          ) : (
            <video controls src={`http://localhost:5550${post.media_url}`} className="w-full h-full object-contain" />
          )}
        </div>
      )}

      <div className="px-4 py-2 flex justify-between items-center text-gray-500">
        <div>{likeCount} Likes</div>
        <button onClick={() => setShowComments(!showComments)}>{post.comment_count} Comments</button>
      </div>

      <div className="border-t">
        <div className="flex justify-around p-1">
          <button onClick={handleLike} className={`flex items-center justify-center gap-2 w-full py-2 rounded-lg hover:bg-gray-100 font-semibold ${isLiked ? 'text-red-500' : 'text-gray-600'}`}>
            <Heart size={20} fill={isLiked ? 'currentColor' : 'none'} /> Like
          </button>
          <button onClick={() => setShowComments(!showComments)} className="flex items-center justify-center gap-2 w-full py-2 rounded-lg hover:bg-gray-100 font-semibold text-gray-600">
            <MessageCircle size={20} /> Comment
          </button>
        </div>
      </div>
      
      {showComments && (
        <div className="p-4 border-t">
            <form onSubmit={handleAddComment} className="flex gap-2">
                <input 
                    type="text"
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    placeholder="Write a comment..."
                    className="flex-1 border rounded-full px-4 py-2 bg-gray-100 focus:outline-none focus:ring-2 focus:ring-purple-400"
                />
                <button type="submit" className="text-purple-600 font-semibold hover:text-purple-800">Post</button>
            </form>
            {/* Comment list would go here */}
        </div>
      )}
    </div>
  );
};

export default PostCard;