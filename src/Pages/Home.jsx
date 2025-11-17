

// // File: src/Pages/Home.jsx
// import React, { useState, useEffect, useRef } from "react";
// import Header from "../components/Header";
// import Sidebar from "../components/Siderbar";
// import { useAuth } from "../context/AuthContext";
// import { useNavigate } from "react-router-dom";
// import { motion, AnimatePresence } from "framer-motion";
// import axios from "axios";
// import EmployeeHoverCard from "../components/EmployeeHovercard/EmployeeHovercard";
// import Select from "react-select/async";
// import {
//   MessageSquare,
//   BarChart2,
//   Star,
//   Send,
//   Image as ImageIcon,
//   AtSign,
//   X,
//   MoreHorizontal,
//   Trash2,
//   Plus,
//   Award,
//   ThumbsUp as LikeIcon,
//   MessageCircle as CommentIcon,
//   Smile,
//   Rocket,
//   Trophy,
//   Users,
//   CheckCircle2,
//   HelpCircle,
//   Bell,
//   CornerUpLeft,
// } from "lucide-react";
// import PraiseCard from "../components/PraiseCard";

// // API Service Imports
// import {
//   fetchPosts,
//   createPost,
//   deletePost,
//   togglePostLike,
//   fetchPolls,
//   createPoll,
//   voteOnPoll,
//   createPraise,
//   searchUsers,
//   fetchPraises,
//   fetchCommentsForPost,
//   addCommentToPost,
// } from "../services/api";

// // #region Global Constants
// const BADGES = [
//   {
//     value: "top_performer",
//     label: "Top Performer",
//     icon: <Trophy />,
//     from: "from-yellow-400",
//     to: "to-amber-500",
//   },
//   {
//     value: "leadership_impact",
//     label: "Leadership Impact",
//     icon: <BarChart2 />,
//     from: "from-blue-400",
//     to: "to-sky-500",
//   },
//   {
//     value: "customer_hero",
//     label: "Customer Hero",
//     icon: <Star />,
//     from: "from-red-400",
//     to: "to-rose-500",
//   },
//   {
//     value: "above_and_beyond",
//     label: "Above & Beyond",
//     icon: <Rocket />,
//     from: "from-indigo-400",
//     to: "to-violet-500",
//   },
//   {
//     value: "team_player",
//     label: "Team Player",
//     icon: <Users />,
//     from: "from-green-400",
//     to: "to-emerald-500",
//   },
//   {
//     value: "rockstar_rookie",
//     label: "Rockstar Rookie",
//     icon: <Award />,
//     from: "from-teal-400",
//     to: "to-cyan-500",
//   },
// ];
// const EMOJIS = ["😊", "😂", "❤️", "👍", "🎉", "🔥", "👏", "🤔", "💡", "🙌"];
// // #endregion

// // #region NEW COMPONENTS FROM NEW FILE

// const UserMentionList = ({ query, onSelect }) => {
//   const [users, setUsers] = useState([]);
//   const [loading, setLoading] = useState(false);
//   useEffect(() => {
//     if (query.length < 1) {
//       setUsers([]);
//       return;
//     }
//     const fetchUsers = async () => {
//       setLoading(true);
//       try {
//         const response = await searchUsers(query);
//         setUsers(Array.isArray(response.data) ? response.data : []);
//       } catch (error) {
//         console.error("Failed to search users:", error);
//         setUsers([]);
//       } finally {
//         setLoading(false);
//       }
//     };
//     const debounce = setTimeout(() => fetchUsers(), 300);
//     return () => clearTimeout(debounce);
//   }, [query]);

//   if (!query) return null;
//   return (
//     <div className="absolute z-20 w-full bg-white border rounded-lg shadow-lg mt-1 max-h-48 overflow-y-auto">
//       {loading && <div className="p-2 text-sm text-gray-500">Searching...</div>}
//       {!loading && users.length === 0 && query.length >= 1 && (
//         <div className="p-2 text-sm text-gray-500">No users found.</div>
//       )}
//       {users.map((user) => (
//         <div
//           key={user.value}
//           onClick={() => onSelect(user)}
//           className="p-2 hover:bg-gray-100 cursor-pointer text-sm"
//         >
//           {user.label}
//         </div>
//       ))}
//     </div>
//   );
// };

// const CreatePost = ({ onUpdate }) => {
//   const [content, setContent] = useState("");
//   const [media, setMedia] = useState(null);
//   const [preview, setPreview] = useState(null);
//   const [mentionQuery, setMentionQuery] = useState("");
//   const [showMentions, setShowMentions] = useState(false);
//   const [showEmojis, setShowEmojis] = useState(false);
//   const fileInputRef = useRef(null);
//   const textareaRef = useRef(null);
//   const { user } = useAuth();

//   const handleFileChange = (e) => {
//     const file = e.target.files[0];
//     if (file) {
//       setMedia(file);
//       setPreview(URL.createObjectURL(file));
//     }
//   };

//   const handleContentChange = (e) => {
//     const text = e.target.value;
//     setContent(text);
//     const mentionMatch = text
//       .slice(0, e.target.selectionStart)
//       .match(/@(\w*)$/);
//     if (mentionMatch) {
//       setMentionQuery(mentionMatch[1]);
//       setShowMentions(true);
//     } else {
//       setShowMentions(false);
//     }
//   };


//   const handleMentionSelect = (selectedUser) => {
//     if (!selectedUser || !selectedUser.label) return;

//     console.log("✅ Selected user for mention:", selectedUser);

//     // Use first name only for cleaner mentions
//     const username =
//       selectedUser.First_Name || selectedUser.label.split(" ")[0];
//     const currentContent = content;
//     const cursorPos = textareaRef.current.selectionStart;

//     // Find the position of the last @ before cursor
//     const beforeCursor = currentContent.substring(0, cursorPos);
//     const lastAtIndex = beforeCursor.lastIndexOf("@");

//     if (lastAtIndex !== -1) {
//       // Replace from @ to cursor with @username
//       const newText =
//         currentContent.substring(0, lastAtIndex) +
//         `@${username} ` +
//         currentContent.substring(cursorPos);

//       setContent(newText);
//       setShowMentions(false);

//       // Set cursor after the mention
//       setTimeout(() => {
//         const newCursorPos = lastAtIndex + username.length + 2; // +2 for @ and space
//         textareaRef.current.setSelectionRange(newCursorPos, newCursorPos);
//         textareaRef.current.focus();
//       }, 0);
//     } else {
//       setShowMentions(false);
//       textareaRef.current.focus();
//     }
//   };

//   const addEmoji = (emoji) => {
//     setContent(content + emoji);
//     setShowEmojis(false);
//     textareaRef.current.focus();
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     if (!content.trim() && !media) return;
//     const formData = new FormData();
//     formData.append("content", content);
//     if (media) formData.append("media", media);
//     try {
//       await createPost(formData);
//       onUpdate();
//       setContent("");
//       setMedia(null);
//       setPreview(null);
//       if (fileInputRef.current) fileInputRef.current.value = "";
//     } catch (error) {
//       alert("Could not create post.");
//     }
//   };

//   return (
//     <div className="relative">
//       <form onSubmit={handleSubmit}>
//         <textarea
//           ref={textareaRef}
//           className="w-full p-4 border-2 border-gray-200 bg-gray-50 rounded-lg focus:ring-2 focus:ring-green-300 focus:border-green-400 transition-shadow"
//           rows="3"
//           placeholder={`What's on your mind, ${user?.name || ""}?`}
//           value={content}
//           onChange={handleContentChange}
//         ></textarea>
//         {preview && (
//           <div className="mt-4 relative w-40 h-40">
//             <img
//               src={preview}
//               alt="Preview"
//               className="rounded-lg object-cover w-full h-full"
//             />
//             <button
//               type="button"
//               onClick={() => {
//                 setPreview(null);
//                 setMedia(null);
//                 if (fileInputRef.current) fileInputRef.current.value = "";
//               }}
//               className="absolute top-1 right-1 bg-black bg-opacity-60 text-white rounded-full p-1 hover:bg-opacity-80 transition-opacity"
//             >
//               <X size={16} />
//             </button>
//           </div>
//         )}
//         <div className="flex justify-between items-center mt-3">
//           <div className="flex gap-1 relative">
//             <button
//               type="button"
//               onClick={() => fileInputRef.current.click()}
//               className="p-2 text-gray-500 hover:bg-gray-200 rounded-full transition-colors"
//               title="Add Image/Video"
//             >
//               <ImageIcon size={20} />
//             </button>
//             <button
//               type="button"
//               onClick={() => {
//                 setContent((prev) => prev + "@");
//                 textareaRef.current.focus();
//               }}
//               className="p-2 text-gray-500 hover:bg-gray-200 rounded-full transition-colors"
//               title="Mention someone"
//             >
//               <AtSign size={20} />
//             </button>
//             <button
//               type="button"
//               onClick={() => setShowEmojis(!showEmojis)}
//               className="p-2 text-gray-500 hover:bg-gray-200 rounded-full transition-colors"
//               title="Add Emoji"
//             >
//               <Smile size={20} />
//             </button>
//             <input
//               type="file"
//               ref={fileInputRef}
//               onChange={handleFileChange}
//               className="hidden"
//               accept="image/*,video/*"
//             />
//             {showEmojis && (
//               <div className="absolute bottom-12 bg-white shadow-lg rounded-lg p-2 flex flex-wrap gap-1 border z-10 w-48">
//                 {EMOJIS.map((emoji) => (
//                   <span
//                     key={emoji}
//                     onClick={() => addEmoji(emoji)}
//                     className="cursor-pointer p-1 text-2xl hover:bg-gray-200 rounded-md transition-colors"
//                   >
//                     {emoji}
//                   </span>
//                 ))}
//               </div>
//             )}
//           </div>
//           <button
//             type="submit"
//             className="flex items-center gap-2 bg-green-600 text-white px-5 py-2 rounded-lg font-semibold hover:bg-green-700 transition-colors shadow-sm disabled:bg-gray-400"
//             disabled={!content.trim() && !media}
//           >
//             <Send size={16} /> Post
//           </button>
//         </div>
//       </form>
//       {showMentions && (
//         <UserMentionList query={mentionQuery} onSelect={handleMentionSelect} />
//       )}
//     </div>
//   );
// };

// const CommentInput = ({
//   postId,
//   onCommentAdded,
//   parentCommentId = null,
//   onCancel,
//   placeholder = "Write a comment...",
// }) => {
//   const { user } = useAuth();
//   const [comment, setComment] = useState("");
//   const [isSubmitting, setIsSubmitting] = useState(false);
//   const textareaRef = useRef(null);

//   useEffect(() => {
//     textareaRef.current?.focus();
//   }, []);

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     if (!comment.trim()) return;
//     setIsSubmitting(true);
//     try {
//       await addCommentToPost(postId, {
//         content: comment,
//         parent_comment_id: parentCommentId,
//       });
//       setComment("");
//       onCommentAdded();
//       if (onCancel) onCancel();
//     } catch (error) {
//       console.error("Failed to add comment:", error);
//       alert("Could not post comment.");
//     } finally {
//       setIsSubmitting(false);
//     }
//   };

//   return (
//     <form onSubmit={handleSubmit} className="flex items-start gap-3 pt-4">
//       <div className="w-9 h-9 bg-gray-200 text-gray-600 rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0">
//         {user?.name?.charAt(0) || "U"}
//       </div>
//       <div className="flex-1">
//         <textarea
//           ref={textareaRef}
//           value={comment}
//           onChange={(e) => setComment(e.target.value)}
//           placeholder={placeholder}
//           className="w-full p-2 border bg-gray-50 rounded-lg focus:ring-2 focus:ring-green-300 focus:border-green-400 transition-colors text-sm"
//           rows="2"
//         />
//         <div className="flex items-center gap-2 mt-2">
//           <button
//             type="submit"
//             disabled={isSubmitting || !comment.trim()}
//             className="bg-green-600 text-white px-4 py-1.5 rounded-md text-sm font-semibold hover:bg-green-700 disabled:bg-gray-400"
//           >
//             {isSubmitting ? "Posting..." : "Post"}
//           </button>
//           {onCancel && (
//             <button
//               type="button"
//               onClick={onCancel}
//               className="bg-gray-200 text-gray-700 px-4 py-1.5 rounded-md text-sm font-semibold hover:bg-gray-300"
//             >
//               Cancel
//             </button>
//           )}
//         </div>
//       </div>
//     </form>
//   );
// };

// const Comment = ({ comment, postId, onCommentAdded, replies }) => {
//   const [isReplying, setIsReplying] = useState(false);

//   return (
//     <div className="flex items-start gap-3 text-sm">
//       <div className="w-9 h-9 bg-green-100 text-green-700 rounded-full flex items-center justify-center font-bold flex-shrink-0">
//         {comment.author_name.charAt(0)}
//       </div>
//       <div className="flex-1">
//         <div className="bg-gray-100 p-3 rounded-lg">
//           <p className="font-semibold text-gray-800">{comment.author_name}</p>
//           <p className="text-gray-700 whitespace-pre-wrap">{comment.content}</p>
//         </div>
//         <button
//           onClick={() => setIsReplying(!isReplying)}
//           className="mt-1 px-2 py-1 text-xs font-semibold text-gray-500 hover:text-green-600 flex items-center gap-1"
//         >
//           <CornerUpLeft size={12} /> Reply
//         </button>

//         {isReplying && (
//           <CommentInput
//             postId={postId}
//             parentCommentId={comment.id}
//             onCommentAdded={onCommentAdded}
//             onCancel={() => setIsReplying(false)}
//             placeholder={`Replying to ${comment.author_name}...`}
//           />
//         )}

//         {replies && replies.length > 0 && (
//           <div className="mt-4 space-y-4 pl-5 border-l-2 border-gray-200">
//             {replies.map((reply) => (
//               <Comment
//                 key={reply.id}
//                 comment={reply}
//                 postId={postId}
//                 onCommentAdded={onCommentAdded}
//                 replies={reply.replies}
//               />
//             ))}
//           </div>
//         )}
//       </div>
//     </div>
//   );
// };

// const CommentSection = ({ postId }) => {
//   const [comments, setComments] = useState([]);
//   const [isLoading, setIsLoading] = useState(true);

//   const nestComments = (commentList) => {
//     const commentMap = {};
//     const nestedComments = [];
//     commentList.forEach((comment) => {
//       commentMap[comment.id] = { ...comment, replies: [] };
//     });
//     commentList.forEach((comment) => {
//       if (comment.parent_comment_id) {
//         const parent = commentMap[comment.parent_comment_id];
//         if (parent) {
//           parent.replies.push(commentMap[comment.id]);
//         }
//       } else {
//         nestedComments.push(commentMap[comment.id]);
//       }
//     });
//     return nestedComments;
//   };

//   const loadComments = async () => {
//     setIsLoading(true);
//     try {
//       const response = await fetchCommentsForPost(postId);
//       const nested = nestComments(response.data || []);
//       setComments(nested);
//     } catch (error) {
//       console.error("Failed to fetch comments", error);
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   useEffect(() => {
//     loadComments();
//   }, [postId]);

//   return (
//     <div className="mt-4 pt-4 border-t border-gray-200">
//       <CommentInput postId={postId} onCommentAdded={loadComments} />
//       <div className="mt-4 space-y-4">
//         {isLoading && (
//           <p className="text-sm text-gray-500">Loading comments...</p>
//         )}
//         {!isLoading && comments.length === 0 && (
//           <p className="text-sm text-gray-500">No comments yet.</p>
//         )}
//         {comments.map((comment) => (
//           <Comment
//             key={comment.id}
//             comment={comment}
//             postId={postId}
//             onCommentAdded={loadComments}
//             replies={comment.replies}
//           />
//         ))}
//       </div>
//     </div>
//   );
// };

// const PostCard = ({ post, currentUserId, onUpdate }) => {
//   const [isLiked, setIsLiked] = useState(post.liked_by_user);
//   const [likeCount, setLikeCount] = useState(post.like_count);
//   const [showOptions, setShowOptions] = useState(false);
//   const [showComments, setShowComments] = useState(false);

//   const handleLike = async () => {
//     try {
//       await togglePostLike(post.id);
//       setIsLiked(!isLiked);
//       setLikeCount((prev) => (isLiked ? prev - 1 : prev + 1));
//     } catch (error) {
//       console.error("Failed to like post", error);
//     }
//   };

//   const handleDelete = async () => {
//     if (window.confirm("Are you sure you want to delete this post?")) {
//       try {
//         await deletePost(post.id);
//         onUpdate();
//       } catch (error) {
//         console.error("Failed to delete post", error);
//       }
//     }
//   };

//   return (
//     <div className="bg-white shadow-md rounded-xl border border-gray-200 p-5 transition-shadow hover:shadow-lg">
//       <div className="flex justify-between items-start">
//         <div className="flex items-center gap-3">
//           <div className="w-11 h-11 bg-green-100 text-green-700 rounded-full flex items-center justify-center font-bold text-lg">
//             {post.author_name.charAt(0)}
//           </div>
//           <div>
//             <p className="font-semibold text-gray-800">{post.author_name}</p>
//             <p className="text-xs text-gray-500">
//               {new Date(post.created_at).toLocaleString()}
//             </p>
//           </div>
//         </div>
//         {post.author_id === currentUserId && (
//           <div className="relative">
//             <button
//               onClick={() => setShowOptions(!showOptions)}
//               className="p-2 rounded-full text-gray-500 hover:bg-gray-100 hover:text-gray-800 transition-colors"
//             >
//               <MoreHorizontal size={20} />
//             </button>
//             {showOptions && (
//               <div className="absolute right-0 mt-2 w-40 bg-white rounded-md shadow-lg border z-10">
//                 <button
//                   onClick={handleDelete}
//                   className="flex items-center gap-2 w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
//                 >
//                   <Trash2 size={16} /> Delete Post
//                 </button>
//               </div>
//             )}
//           </div>
//         )}
//       </div>
//       <div className="mt-4 space-y-4">
//         {post.content && (
//           <p className="text-gray-700 whitespace-pre-wrap">{post.content}</p>
//         )}
//         {post.media_url && (
//           <div className="mt-4 bg-gray-100 overflow-hidden flex justify-center border rounded-lg">
//             {post.media_type === "image" ? (
//               <img
//                 src={`http://localhost:5550${post.media_url}`}
//                 alt="Post media"
//                 className="max-h-[500px] w-auto"
//               />
//             ) : (
//               <video
//                 controls
//                 src={`http://localhost:5550${post.media_url}`}
//                 className="w-full max-h-[500px]"
//               />
//             )}
//           </div>
//         )}
//       </div>
//       <div className="mt-4 pt-3 border-t flex justify-between items-center text-sm text-gray-500">
//         <div className="flex gap-2">
//           <button
//             onClick={handleLike}
//             className={`flex items-center gap-2 py-2 px-3 rounded-md transition-colors ${
//               isLiked
//                 ? "text-green-600 bg-green-50 font-semibold"
//                 : "hover:bg-gray-100"
//             }`}
//           >
//             <LikeIcon size={18} /> Like
//           </button>
//           <button
//             onClick={() => setShowComments(!showComments)}
//             className={`flex items-center gap-2 py-2 px-3 rounded-md transition-colors ${
//               showComments
//                 ? "text-green-600 bg-green-50 font-semibold"
//                 : "hover:bg-gray-100"
//             }`}
//           >
//             <CommentIcon size={18} /> Comment
//           </button>
//         </div>
//         <div className="flex items-center gap-3 text-xs">
//           {likeCount > 0 && (
//             <span>
//               {likeCount} reaction{likeCount > 1 && "s"}
//             </span>
//           )}
//           {post.comment_count > 0 && (
//             <span>
//               {post.comment_count} comment{post.comment_count > 1 && "s"}
//             </span>
//           )}
//         </div>
//       </div>
//       <AnimatePresence>
//         {showComments && (
//           <motion.div
//             initial={{ height: 0, opacity: 0 }}
//             animate={{ height: "auto", opacity: 1 }}
//             exit={{ height: 0, opacity: 0 }}
//             transition={{ duration: 0.3, ease: "easeInOut" }}
//             className="overflow-hidden"
//           >
//             <CommentSection postId={post.id} />
//           </motion.div>
//         )}
//       </AnimatePresence>
//     </div>
//   );
// };

// const CreatePoll = ({ onUpdate }) => {
//   const [question, setQuestion] = useState("");
//   const [options, setOptions] = useState(["", ""]);
//   const [expiresAt, setExpiresAt] = useState("");
//   const [isAnonymous, setIsAnonymous] = useState(false);
//   const [notifyAll, setNotifyAll] = useState(false);

//   const handleOptionChange = (index, value) => {
//     const newOptions = [...options];
//     newOptions[index] = value;
//     setOptions(newOptions);
//   };
//   const addOption = () => {
//     if (options.length < 10) setOptions([...options, ""]);
//   };
//   const removeOption = (index) => {
//     if (options.length > 2) {
//       const newOptions = options.filter((_, i) => i !== index);
//       setOptions(newOptions);
//     }
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     const validOptions = options.filter((opt) => opt.trim() !== "");
//     if (!question.trim() || validOptions.length < 2 || !expiresAt) {
//       alert(
//         "Please fill in the question, at least two options, and an expiry date."
//       );
//       return;
//     }
//     try {
//       await createPoll({
//         question,
//         options: validOptions,
//         expires_at: expiresAt,
//         is_anonymous: isAnonymous,
//         notify_all: notifyAll,
//       });
//       alert("Poll created successfully!");
//       onUpdate();
//       setQuestion("");
//       setOptions(["", ""]);
//       setExpiresAt("");
//       setIsAnonymous(false);
//       setNotifyAll(false);
//     } catch (error) {
//       console.error("Failed to create poll:", error);
//       alert("Could not create poll.");
//     }
//   };

//   const isFormValid =
//     question.trim() !== "" &&
//     options.filter((opt) => opt.trim() !== "").length >= 2 &&
//     expiresAt !== "";

//   return (
//     <form onSubmit={handleSubmit} className="space-y-6">
//       <div>
//         <label
//           htmlFor="poll-question"
//           className="block text-sm font-semibold text-gray-700 mb-1"
//         >
//           Poll Question
//         </label>
//         <input
//           id="poll-question"
//           type="text"
//           placeholder="What would you like to ask the team?"
//           value={question}
//           onChange={(e) => setQuestion(e.target.value)}
//           className="w-full p-3 border-2 border-gray-200 bg-gray-50 rounded-lg focus:ring-2 focus:ring-green-300 focus:border-green-400 transition"
//         />
//       </div>
//       <div className="space-y-3">
//         <label className="block text-sm font-semibold text-gray-700">
//           Options
//         </label>
//         {options.map((option, index) => (
//           <div key={index} className="flex items-center gap-2">
//             <input
//               type="text"
//               placeholder={`Option ${index + 1}`}
//               value={option}
//               onChange={(e) => handleOptionChange(index, e.target.value)}
//               className="flex-1 p-2 border-2 rounded-md bg-white focus:ring-1 focus:ring-green-300 focus:border-green-400"
//             />
//             {options.length > 2 && (
//               <button
//                 type="button"
//                 onClick={() => removeOption(index)}
//                 className="text-red-500 p-2 hover:bg-red-100 rounded-full transition-colors"
//               >
//                 <Trash2 size={18} />
//               </button>
//             )}
//           </div>
//         ))}
//         <button
//           type="button"
//           onClick={addOption}
//           className="flex items-center gap-2 text-sm text-green-600 font-semibold mt-2 px-3 py-1.5 rounded-md hover:bg-green-50 transition-colors"
//         >
//           <Plus size={16} /> Add Option
//         </button>
//       </div>
//       <div>
//         <label
//           htmlFor="expiresAt"
//           className="block text-sm font-semibold text-gray-700 mb-1"
//         >
//           Expiry Date & Time
//         </label>
//         <input
//           type="datetime-local"
//           id="expiresAt"
//           value={expiresAt}
//           onChange={(e) => setExpiresAt(e.target.value)}
//           className="w-full p-2 border-2 rounded-md bg-white focus:ring-1 focus:ring-green-300 focus:border-green-400"
//         />
//       </div>
//       <div className="space-y-4 pt-2">
//         <label className="block text-sm font-semibold text-gray-700">
//           Poll Settings
//         </label>
//         <label
//           htmlFor="anonymous-toggle"
//           className="flex items-center justify-between cursor-pointer"
//         >
//           <span className="flex items-center gap-2">
//             <HelpCircle size={18} className="text-gray-500" />
//             <span className="font-medium text-gray-800">Anonymous Poll</span>
//           </span>
//           <div className="relative">
//             <input
//               id="anonymous-toggle"
//               type="checkbox"
//               className="sr-only"
//               checked={isAnonymous}
//               onChange={() => setIsAnonymous(!isAnonymous)}
//             />
//             <div
//               className={`block w-14 h-8 rounded-full transition ${
//                 isAnonymous ? "bg-green-600" : "bg-gray-200"
//               }`}
//             ></div>
//             <div
//               className={`dot absolute left-1 top-1 bg-white w-6 h-6 rounded-full transition transform ${
//                 isAnonymous ? "translate-x-6" : ""
//               }`}
//             ></div>
//           </div>
//         </label>
//         <label
//           htmlFor="notify-toggle"
//           className="flex items-center justify-between cursor-pointer"
//         >
//           <span className="flex items-center gap-2">
//             <Bell size={18} className="text-gray-500" />
//             <span className="font-medium text-gray-800">
//               Notify All Employees
//             </span>
//           </span>
//           <div className="relative">
//             <input
//               id="notify-toggle"
//               type="checkbox"
//               className="sr-only"
//               checked={notifyAll}
//               onChange={() => setNotifyAll(!notifyAll)}
//             />
//             <div
//               className={`block w-14 h-8 rounded-full transition ${
//                 notifyAll ? "bg-green-600" : "bg-gray-200"
//               }`}
//             ></div>
//             <div
//               className={`dot absolute left-1 top-1 bg-white w-6 h-6 rounded-full transition transform ${
//                 notifyAll ? "translate-x-6" : ""
//               }`}
//             ></div>
//           </div>
//         </label>
//       </div>
//       <div className="flex justify-end pt-2">
//         <button
//           type="submit"
//           disabled={!isFormValid}
//           className="flex items-center gap-2 bg-green-600 text-white px-5 py-2.5 rounded-lg font-semibold hover:bg-green-700 transition-colors shadow-sm disabled:bg-gray-400 disabled:cursor-not-allowed"
//         >
//           <Send size={16} /> Create Poll
//         </button>
//       </div>
//     </form>
//   );
// };

// const PollCard = ({ poll, onUpdate }) => {
//   const [selectedOption, setSelectedOption] = useState(null);
//   const hasVoted = poll.user_vote !== null;

//   const handleVote = async () => {
//     if (!selectedOption) return;
//     try {
//       await voteOnPoll(poll.id, selectedOption);
//       onUpdate();
//     } catch (error) {
//       alert(error.response?.data?.error || "Could not cast vote.");
//     }
//   };

//   const totalVotes =
//     poll.options.reduce((sum, opt) => sum + opt.vote_count, 0) || 0;

//   return (
//     <div className="bg-white rounded-xl shadow-md border border-gray-200 p-5 space-y-4">
//       <h3 className="font-bold text-lg text-gray-800">{poll.question}</h3>
//       <div className="space-y-3">
//         {poll.options.map((option) => {
//           const votePercentage =
//             totalVotes > 0 ? (option.vote_count / totalVotes) * 100 : 0;
//           const isUserVote = poll.user_vote === option.id;
//           return (
//             <div key={option.id}>
//               {hasVoted ? (
//                 <div className="relative w-full bg-gray-100 rounded-lg h-10 overflow-hidden border">
//                   <motion.div
//                     className={`absolute top-0 left-0 h-full rounded-lg ${
//                       isUserVote ? "bg-green-400" : "bg-green-200"
//                     }`}
//                     initial={{ width: 0 }}
//                     animate={{ width: `${votePercentage}%` }}
//                     transition={{ duration: 0.5, ease: "easeInOut" }}
//                   />
//                   <div className="absolute inset-0 flex items-center justify-between px-3 text-sm font-medium z-10">
//                     <span
//                       className={`flex items-center gap-2 ${
//                         isUserVote ? "text-white" : "text-gray-800"
//                       }`}
//                     >
//                       {isUserVote && <CheckCircle2 size={16} />} {option.text}
//                     </span>
//                     <span
//                       className={`${
//                         isUserVote ? "text-white" : "text-gray-600"
//                       }`}
//                     >
//                       {votePercentage.toFixed(0)}%
//                     </span>
//                   </div>
//                 </div>
//               ) : (
//                 <button
//                   onClick={() => setSelectedOption(option.id)}
//                   className={`w-full text-left p-3 border-2 rounded-lg transition-all transform hover:scale-[1.02] ${
//                     selectedOption === option.id
//                       ? "border-green-500 bg-green-50 ring-2 ring-green-200"
//                       : "border-gray-300 bg-white hover:border-green-400"
//                   }`}
//                 >
//                   {option.text}
//                 </button>
//               )}
//             </div>
//           );
//         })}
//       </div>
//       {!hasVoted && (
//         <div className="pt-2 flex justify-end">
//           <button
//             onClick={handleVote}
//             disabled={!selectedOption}
//             className="bg-green-500 text-white px-6 py-2 rounded-lg font-semibold hover:bg-green-600 disabled:bg-gray-400 transition-colors"
//           >
//             Vote
//           </button>
//         </div>
//       )}
//       <p className="text-xs text-gray-500 pt-2 border-t text-center">
//         {totalVotes} vote{totalVotes !== 1 && "s"} · Poll ends:{" "}
//         {new Date(poll.expires_at).toLocaleDateString()}
//       </p>
//     </div>
//   );
// };

// const CreatePraise = ({ onUpdate }) => {
//   const [selectedUser, setSelectedUser] = useState(null);
//   const [selectedBadge, setSelectedBadge] = useState(null);
//   const [message, setMessage] = useState("");

//   const loadUserOptions = async (inputValue) => {
//     if (inputValue.length < 2) return [];
//     const response = await searchUsers(inputValue);
//     return response.data.map((user) => ({
//       value: user.Emp_id,
//       label: user.label,
//     }));
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     if (!selectedUser || !selectedBadge)
//       return alert("Please select an employee and a badge.");
//     try {
//       await createPraise({
//         praised_emp_id: selectedUser.value,
//         badge: selectedBadge.value,
//         message,
//       });
//       alert("Praise sent successfully!");
//       onUpdate();
//       setSelectedUser(null);
//       setSelectedBadge(null);
//       setMessage("");
//     } catch (error) {
//       alert("Failed to send praise.");
//     }
//   };

//   const formatOptionLabel = ({ label }) => (
//     <div className="flex items-center">
//       <div className="w-8 h-8 rounded-full bg-gray-200 mr-3 flex items-center justify-center font-bold text-sm text-gray-600">
//         {label
//           .split(" ")
//           .map((n) => n[0])
//           .join("")}
//       </div>
//       <div>
//         <div className="font-semibold">{label}</div>
//       </div>
//     </div>
//   );

//   const isFormValid = selectedUser && selectedBadge;

//   return (
//     <form onSubmit={handleSubmit} className="space-y-8">
//       <div>
//         <label className="font-semibold text-gray-800 mb-2 block">
//           <span className="text-green-600 font-bold">1.</span> Who do you want
//           to praise?
//         </label>
//         <Select
//           value={selectedUser}
//           onChange={setSelectedUser}
//           loadOptions={loadUserOptions}
//           isAsync
//           cacheOptions
//           defaultOptions
//           placeholder="Search for an employee by name..."
//           formatOptionLabel={formatOptionLabel}
//           styles={{
//             control: (base) => ({
//               ...base,
//               padding: "0.3rem",
//               borderWidth: "2px",
//               borderColor: "#e5e7eb",
//               backgroundColor: "#f9fafb",
//               "&:hover": { borderColor: "#86efac" },
//             }),
//           }}
//         />
//       </div>
//       <div>
//         <label className="font-semibold text-gray-800 mb-2 block">
//           <span className="text-green-600 font-bold">2.</span> Choose a badge
//         </label>
//         <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
//           {BADGES.map((badge) => (
//             <button
//               type="button"
//               key={badge.value}
//               onClick={() => setSelectedBadge(badge)}
//               className={`flex flex-col items-center justify-center gap-2 p-4 rounded-xl border-2 transition-all transform hover:-translate-y-1 hover:shadow-lg ${
//                 selectedBadge?.value === badge.value
//                   ? `border-green-500 ring-4 ring-green-100 bg-white`
//                   : "border-gray-200 bg-gray-50 hover:border-green-300"
//               }`}
//             >
//               <div
//                 className={`w-14 h-14 rounded-full flex items-center justify-center bg-gradient-to-br ${badge.from} ${badge.to} text-white shadow-md`}
//               >
//                 {React.cloneElement(badge.icon, { size: 28 })}
//               </div>
//               <span className="text-sm text-center font-semibold text-gray-700">
//                 {badge.label}
//               </span>
//             </button>
//           ))}
//         </div>
//       </div>
//       <div>
//         <label className="font-semibold text-gray-800 mb-2 block">
//           <span className="text-green-600 font-bold">3.</span> Add a message
//           (Optional)
//         </label>
//         <textarea
//           value={message}
//           onChange={(e) => setMessage(e.target.value)}
//           placeholder="Why are they getting this praise? Share the details!"
//           className="w-full p-3 border-2 border-gray-200 bg-gray-50 rounded-lg focus:ring-2 focus:ring-green-300 focus:border-green-400 transition"
//           rows="3"
//         />
//       </div>
//       <div className="flex justify-end pt-2">
//         <button
//           type="submit"
//           disabled={!isFormValid}
//           className="flex items-center gap-2 bg-green-600 text-white px-6 py-2.5 rounded-lg font-semibold hover:bg-green-700 transition-colors shadow-sm disabled:bg-gray-400 disabled:cursor-not-allowed"
//         >
//           <Send size={16} /> Send Praise
//         </button>
//       </div>
//     </form>
//   );
// };

// // #endregion

// const HomePage = () => {
//   const [activeTab, setActiveTab] = useState("post");
//   const [postText, setPostText] = useState("");
//   const [posts, setPosts] = useState([]);
//   const [polls, setPolls] = useState([]);
//   const [praises, setPraises] = useState([]);
//   const [announcements, setAnnouncements] = useState([]);
//   const [loadingFeed, setLoadingFeed] = useState(true);

//   const { user, isAdmin, isHR, isEmployee } = useAuth();
//   const navigate = useNavigate();

//   // Celebrations
//   const [celebrationTab, setCelebrationTab] = useState("birthdays");
//   const [todayBirthdays, setTodayBirthdays] = useState([]);
//   const [upcomingBirthdays, setUpcomingBirthdays] = useState([]);
//   const [todayAnniversaries, setTodayAnniversaries] = useState([]);
//   const [upcomingAnniversaries, setUpcomingAnniversaries] = useState([]);
//   const [newJoinees, setNewJoinees] = useState([]);
//   const [recentJoinees, setRecentJoinees] = useState([]);

//   // On Leave Today
//   const [onLeaveToday, setOnLeaveToday] = useState([]);
//   const [leaveLoading, setLeaveLoading] = useState(true);
//   const [currentLeaveIndex, setCurrentLeaveIndex] = useState(0);

//   // Hover card
//   const [hoveredEmployee, setHoveredEmployee] = useState(null);
//   const [hoverPosition, setHoverPosition] = useState({ x: 0, y: 0 });

//  const handleEmployeeClick = (person, wishType, event) => {
//    // Extract ID from multiple possible field names
//    const empId =
//      person.emp_id ||
//      person.id ||
//      person.Emp_id ||
//      person.empId ||
//      person.Emp_id;

//    console.log("👆 Employee clicked:", {
//      empId,
//      wishType,
//      personObject: person,
//      availableFields: Object.keys(person),
//    });

//    const rect = event.currentTarget.getBoundingClientRect();
//    setHoverPosition({ x: rect.right + 10, y: rect.top });

//    // Pass the employee ID ensuring it's a string for consistent comparison
//    setHoveredEmployee({ empId: String(empId).trim(), wishType });
//  };

//   // Fetch employees on leave today (poll 5 min)
//   useEffect(() => {
//     const fetchOnLeaveToday = async () => {
//       try {
//         setLeaveLoading(true);
//         const res = await axios.get(
//           "http://localhost:5550/api/leave/on-leave-today"
//         );
//         if (res.data?.success) {
//           setOnLeaveToday(res.data.data || []);
//           setCurrentLeaveIndex(0);
//         } else {
//           setOnLeaveToday([]);
//         }
//       } catch (e) {
//         console.error("Error fetching employees on leave:", e);
//         setOnLeaveToday([]);
//       } finally {
//         setLeaveLoading(false);
//       }
//     };
//     fetchOnLeaveToday();
//     const interval = setInterval(fetchOnLeaveToday, 5 * 60 * 1000);
//     return () => clearInterval(interval);
//   }, []);

//   // Fetch celebrations data
//   useEffect(() => {
//     const fetchCelebrations = async () => {
//       try {
//         const [
//           todayBirthdaysRes,
//           upcomingBirthdaysRes,
//           todayAnniversariesRes,
//           upcomingAnniversariesRes,
//           newJoineesRes,
//           recentJoineesRes,
//         ] = await Promise.all([
//           axios.get(
//             "http://localhost:5550/api/Add_Employee/celebrations/today-birthdays"
//           ),
//           axios.get(
//             "http://localhost:5550/api/Add_Employee/celebrations/upcoming-birthdays"
//           ),
//           axios.get(
//             "http://localhost:5550/api/Add_Employee/job-details/today-anniversaries"
//           ),
//           axios.get(
//             "http://localhost:5550/api/Add_Employee/job-details/upcoming-anniversaries"
//           ),
//           axios.get(
//             "http://localhost:5550/api/Add_Employee/job-details/new-joinees"
//           ),
//           axios.get(
//             "http://localhost:5550/api/Add_Employee/job-details/recent-joinees"
//           ),
//         ]);

//         setTodayBirthdays(todayBirthdaysRes.data.data || []);
//         setUpcomingBirthdays(upcomingBirthdaysRes.data.data || []);
//         setTodayAnniversaries(todayAnniversariesRes.data.data || []);
//         setUpcomingAnniversaries(upcomingAnniversariesRes.data.data || []);
//         setNewJoinees(newJoineesRes.data.data || []);
//         setRecentJoinees(recentJoineesRes.data.data || []);
//       } catch (error) {
//         console.error("Error fetching celebrations:", error);
//       }
//     };
//     fetchCelebrations();
//   }, []);

//   // Fetch posts, polls, praises
//   const fetchData = async () => {
//     setLoadingFeed(true);
//     try {
//       const [postsRes, pollsRes, praisesRes] = await Promise.all([
//         fetchPosts(),
//         fetchPolls(),
//         fetchPraises().catch((err) => ({ data: [] })),
//       ]);
//       setPosts(postsRes.data || []);
//       setPolls(pollsRes.data || []);
//       setPraises(praisesRes.data || []);
//     } catch (error) {
//       console.error("Failed to fetch feed data", error);
//     } finally {
//       setLoadingFeed(false);
//     }
//   };

//   useEffect(() => {
//     if (user) fetchData();
//   }, [user]);

//   // Posts & announcements
//   const handleAddPost = () => {
//     if (postText.trim() === "") return;
//     setPosts([
//       { type: activeTab, content: postText, time: new Date().toLocaleString() },
//       ...posts,
//     ]);
//     setPostText("");
//   };

//   const handleAddAnnouncement = () => {
//     const newAnnouncement = window.prompt("Enter new announcement:");
//     if (newAnnouncement) {
//       setAnnouncements([
//         { text: newAnnouncement, time: new Date().toLocaleString() },
//         ...announcements,
//       ]);
//     }
//   };

//   // Empty celebration state
//   const EmptyCelebration = ({ message, type }) => {
//     const iconMap = { cake: "🎂", gift: "🎁", joinee: "🎉", leave: "🏖️" };
//     return (
//       <motion.div
//         initial={{ opacity: 0, y: 12 }}
//         animate={{ opacity: 1, y: 0 }}
//         className="text-center py-8"
//       >
//         <div className="text-4xl opacity-50">{iconMap[type]}</div>
//         <p className="mt-4 text-sm text-gray-500">{message}</p>
//       </motion.div>
//     );
//   };

//   const renderActiveTabContent = () => (
//     <AnimatePresence mode="wait">
//       <motion.div
//         key={activeTab}
//         initial={{ y: 10, opacity: 0 }}
//         animate={{ y: 0, opacity: 1 }}
//         exit={{ y: -10, opacity: 0 }}
//         transition={{ duration: 0.2 }}
//       >
//         {activeTab === "post" && <CreatePost onUpdate={fetchData} />}
//         {activeTab === "poll" && <CreatePoll onUpdate={fetchData} />}
//         {activeTab === "praise" && <CreatePraise onUpdate={fetchData} />}
//       </motion.div>
//     </AnimatePresence>
//   );

//   const renderFeed = () => {
//     if (loadingFeed) {
//       return <p className="text-center text-gray-500 py-8">Loading feed...</p>;
//     }
//     switch (activeTab) {
//       case "post":
//         const sortedPosts = [...posts].sort(
//           (a, b) => new Date(b.created_at) - new Date(a.created_at)
//         );
//         return sortedPosts.length > 0 ? (
//           sortedPosts.map((post) => (
//             <PostCard
//               key={`post-${post.id}`}
//               post={post}
//               currentUserId={user.id}
//               onUpdate={fetchData}
//             />
//           ))
//         ) : (
//           <p className="text-gray-500 text-center py-8">
//             No posts to show yet. Be the first!
//           </p>
//         );
//       case "poll":
//         const sortedPolls = [...polls].sort(
//           (a, b) => new Date(b.created_at) - new Date(a.created_at)
//         );
//         return sortedPolls.length > 0 ? (
//           sortedPolls.map((poll) => (
//             <PollCard
//               key={`poll-${poll.id}`}
//               poll={poll}
//               onUpdate={fetchData}
//             />
//           ))
//         ) : (
//           <p className="text-gray-500 text-center py-8">
//             No active polls right now.
//           </p>
//         );
//       case "praise":
//         const sortedPraises = [...praises].sort(
//           (a, b) => new Date(b.created_at) - new Date(a.created_at)
//         );
//         return sortedPraises.length > 0 ? (
//           sortedPraises.map((praise) => (
//             <PraiseCard key={`praise-${praise.id}`} praise={praise} />
//           ))
//         ) : (
//           <p className="text-gray-500 text-center py-8">
//             No praises have been given yet.
//           </p>
//         );
//       default:
//         return null;
//     }
//   };

//   if (!user) {
//     return (
//       <div className="flex h-screen bg-gray-100">
//         <Sidebar />
//         <main className="flex-1">
//           <Header />
//           <div className="flex justify-center items-center h-full">
//             <div className="text-xl">Loading user data...</div>
//           </div>
//         </main>
//       </div>
//     );
//   }

//   const currentEmployeeOnLeave =
//     onLeaveToday.length > 0 ? onLeaveToday[currentLeaveIndex] : null;

//   return (
//     <div className="flex h-screen bg-gray-100">
//       <Sidebar />
//       <main className="flex-1 overflow-y-auto">
//         <Header />

//         {/* Welcome */}
//         <motion.div
//           initial={{ opacity: 0, y: -12 }}
//           animate={{ opacity: 1, y: 0 }}
//           transition={{ duration: 0.5 }}
//           className="bg-white shadow rounded-lg p-6 m-6"
//         >
//           <h1 className="text-2xl font-bold text-gray-800">
//             Welcome back, {user.name}!
//           </h1>
//           <p className="text-gray-600 mt-1">
//             {isAdmin() &&
//               "Admin Dashboard - Manage HRs, employees, and system settings"}
//             {isHR() && "HR Dashboard - Manage employees and view reports"}
//           </p>
//         </motion.div>

//         <div className="grid grid-cols-3 gap-6 mt-4 ml-8 mr-8 pb-8">
//           {/* LEFT */}
//           <div className="col-span-1 space-y-6">
//             {/* Quick Actions */}
//             <motion.div
//               initial={{ opacity: 0, x: -10 }}
//               animate={{ opacity: 1, x: 0 }}
//               className="bg-white shadow rounded-lg p-4"
//             >
//               <h3 className="font-semibold mb-3">Quick Actions</h3>
//               {isAdmin() && (
//                 <div className="space-y-2">
//                   <button
//                     onClick={() => navigate("/register")}
//                     className="w-full bg-blue-500 text-white px-3 py-2 rounded text-sm hover:bg-blue-600 transition transform hover:scale-105"
//                   >
//                     Register HR
//                   </button>
//                   <button
//                     onClick={() => navigate("/basic-details")}
//                     className="w-full bg-green-500 text-white px-3 py-2 rounded text-sm hover:bg-green-600 transition transform hover:scale-105"
//                   >
//                     Add Employee
//                   </button>
//                   <button
//                     onClick={() => navigate("/profile")}
//                     className="w-full bg-purple-500 text-white px-3 py-2 rounded text-sm hover:bg-purple-600 transition transform hover:scale-105"
//                   >
//                     View All Profiles
//                   </button>
//                 </div>
//               )}
//               {isHR() && (
//                 <div className="space-y-2">
//                   <button
//                     onClick={() => navigate("/basic-details")}
//                     className="w-full bg-green-500 text-white px-3 py-2 rounded text-sm hover:bg-green-600 transition transform hover:scale-105"
//                   >
//                     Add Employee
//                   </button>
//                   <button
//                     onClick={() => navigate("/profile")}
//                     className="w-full bg-purple-500 text-white px-3 py-2 rounded text-sm hover:bg-purple-600 transition transform hover:scale-105"
//                   >
//                     View Employee Profiles
//                   </button>
//                 </div>
//               )}
//             </motion.div>

//             {/* System Overview */}
//             <motion.div
//               initial={{ opacity: 0, x: -10 }}
//               animate={{ opacity: 1, x: 0 }}
//               className="bg-white shadow rounded-lg p-4"
//             >
//               <h3 className="font-semibold mb-3">System Overview</h3>
//               <div className="space-y-2 text-sm">
//                 <div className="flex justify-between">
//                   <span>Your Role:</span>
//                   <span
//                     className={`px-2 py-1 rounded text-xs ${
//                       isAdmin()
//                         ? "bg-red-100 text-red-800"
//                         : "bg-blue-100 text-blue-800"
//                     }`}
//                   >
//                     {user.role?.toUpperCase()}
//                   </span>
//                 </div>
//                 <div className="flex justify-between">
//                   <span>User ID:</span>
//                   <span className="font-mono">{user.id}</span>
//                 </div>
//               </div>
//             </motion.div>

//             {/* Holidays */}
//             <motion.div
//               initial={{ opacity: 0, x: -10 }}
//               animate={{ opacity: 1, x: 0 }}
//               className="bg-white shadow rounded-lg p-4 space-y-3"
//             >
//               <h3 className="font-semibold mb-2">Holidays</h3>

//               <div className="bg-blue-500 text-white rounded-lg p-4">
//                 <p className="text-lg font-bold">Independence Day</p>
//                 <p className="text-sm">Fri, 15 August, 2025</p>
//               </div>

//               <div className="bg-red-500 text-white rounded-lg p-4 shadow-md">
//                 <p className="text-lg font-bold">Dussehra Optional</p>
//                 <p className="text-sm">Wed, 01 October, 2025</p>
//               </div>

//               <button
//                 onClick={() => navigate("/holidays")}
//                 className="mt-1 w-full bg-gray-100 text-gray-700 px-3 py-2 rounded text-sm hover:bg-gray-200"
//               >
//                 View All Holidays
//               </button>
//             </motion.div>

//             {/* On Leave Today */}
//             <motion.div
//               initial={{ opacity: 0, x: -10 }}
//               animate={{ opacity: 1, x: 0 }}
//               className="bg-white shadow rounded-lg p-4"
//             >
//               <div className="flex items-center justify-between mb-3">
//                 <h3 className="font-semibold">On Leave Today</h3>
//                 {onLeaveToday.length > 0 && (
//                   <span className="bg-orange-100 text-orange-800 text-xs font-medium px-2 py-1 rounded-full">
//                     {onLeaveToday.length}
//                   </span>
//                 )}
//               </div>

//               {leaveLoading ? (
//                 <div className="text-center py-4">
//                   <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-500 mx-auto" />
//                   <p className="text-sm text-gray-500 mt-2">Loading...</p>
//                 </div>
//               ) : onLeaveToday.length === 0 ? (
//                 <EmptyCelebration
//                   message="Everyone is working today! No one is on leave."
//                   type="leave"
//                 />
//               ) : (
//                 <div>
//                   <AnimatePresence mode="wait">
//                     <motion.div
//                       key={currentEmployeeOnLeave.id}
//                       initial={{ opacity: 0, x: 20 }}
//                       animate={{ opacity: 1, x: 0 }}
//                       exit={{ opacity: 0, x: -20 }}
//                       transition={{ duration: 0.2 }}
//                       className="flex items-center space-x-3 p-3 bg-orange-50 rounded-lg border border-orange-200"
//                     >
//                       {currentEmployeeOnLeave.imageUrl ? (
//                         <img
//                           src={currentEmployeeOnLeave.imageUrl}
//                           alt={currentEmployeeOnLeave.name}
//                           className="w-12 h-12 rounded-full object-cover"
//                         />
//                       ) : (
//                         <div
//                           className={`w-12 h-12 rounded-full flex items-center justify-center text-white font-bold ${
//                             currentEmployeeOnLeave.colorClass || "bg-gray-400"
//                           }`}
//                         >
//                           {currentEmployeeOnLeave.initials}
//                         </div>
//                       )}
//                       <div className="flex-1 min-w-0">
//                         <p className="text-sm font-medium text-gray-900 truncate">
//                           {currentEmployeeOnLeave.name}
//                         </p>
//                         <p className="text-xs text-gray-500">
//                           {currentEmployeeOnLeave.Department || "N/A"}
//                         </p>
//                         <div className="flex items-center space-x-1 mt-1">
//                           <span className="text-xs font-semibold text-red-700 px-2 py-0.5 rounded bg-red-100">
//                             Absent Today
//                           </span>
//                         </div>
//                       </div>
//                       <div className="text-right text-xs text-gray-500">
//                         <p>{currentEmployeeOnLeave.fromDate}</p>
//                         <p className="text-gray-400">to</p>
//                         <p>{currentEmployeeOnLeave.toDate}</p>
//                       </div>
//                     </motion.div>
//                   </AnimatePresence>

//                   {onLeaveToday.length > 1 && (
//                     <div className="flex justify-between items-center mt-4">
//                       <button
//                         onClick={() =>
//                           setCurrentLeaveIndex((prev) => Math.max(0, prev - 1))
//                         }
//                         disabled={currentLeaveIndex === 0}
//                         className="px-3 py-1 bg-gray-200 text-gray-700 rounded text-sm hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed transition"
//                       >
//                         &larr; Prev
//                       </button>
//                       <span className="text-sm font-mono text-gray-600">
//                         {currentLeaveIndex + 1} / {onLeaveToday.length}
//                       </span>
//                       <button
//                         onClick={() =>
//                           setCurrentLeaveIndex((prev) =>
//                             Math.min(onLeaveToday.length - 1, prev + 1)
//                           )
//                         }
//                         disabled={currentLeaveIndex === onLeaveToday.length - 1}
//                         className="px-3 py-1 bg-gray-200 text-gray-700 rounded text-sm hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed transition"
//                       >
//                         Next &rarr;
//                       </button>
//                     </div>
//                   )}
//                 </div>
//               )}
//             </motion.div>
//           </div>

//           {/* RIGHT */}
//           <div className="col-span-2 space-y-6">
//             {/* Company Switch */}
//             <motion.div
//               initial={{ opacity: 0, y: 8 }}
//               animate={{ opacity: 1, y: 0 }}
//               className="flex space-x-2"
//             >
//               <button className="px-4 py-2 bg-green-100 text-green-800 rounded border border-green-600">
//                 S2Integrators Private Limited
//               </button>
//               <button className="px-4 py-2 bg-gray-100 text-gray-700 rounded border">
//                 SAP
//               </button>
//             </motion.div>

//             {/* Post / Poll / Praise */}
//             <motion.div
//               initial={{ opacity: 0, y: 8 }}
//               animate={{ opacity: 1, y: 0 }}
//               className="bg-white shadow rounded-lg p-4"
//             >
//               <div className="flex space-x-6 border-b pb-2">
//                 {[
//                   {
//                     id: "post",
//                     label: "Post",
//                     icon: <MessageSquare size={18} />,
//                   },
//                   { id: "poll", label: "Poll", icon: <BarChart2 size={18} /> },
//                   { id: "praise", label: "Praise", icon: <Star size={18} /> },
//                 ].map((tab) => (
//                   <button
//                     key={tab.id}
//                     onClick={() => setActiveTab(tab.id)}
//                     className={`flex items-center gap-2 cursor-pointer ${
//                       activeTab === tab.id
//                         ? "text-green-700 font-medium"
//                         : "text-gray-600"
//                     }`}
//                   >
//                     {tab.icon}
//                     {tab.label}
//                   </button>
//                 ))}
//               </div>
//               <div className="mt-4">{renderActiveTabContent()}</div>
//             </motion.div>

//             {/* Announcements */}
//             <motion.div
//               initial={{ opacity: 0, y: 8 }}
//               animate={{ opacity: 1, y: 0 }}
//               className="bg-white shadow rounded-lg p-4"
//             >
//               <div className="flex justify-between items-center border-b pb-2">
//                 <h3 className="font-semibold">Announcements</h3>
//                 <motion.button
//                   whileHover={{ rotate: 90, scale: 1.1 }}
//                   onClick={handleAddAnnouncement}
//                   className="bg-green-500 text-white px-3 py-1 rounded-full"
//                 >
//                   +
//                 </motion.button>
//               </div>
//               <AnimatePresence>
//                 {announcements.length === 0 ? (
//                   <p className="text-gray-500 mt-3">No announcements</p>
//                 ) : (
//                   <ul className="mt-3 space-y-2">
//                     {announcements.map((a, index) => (
//                       <motion.li
//                         key={index}
//                         initial={{ opacity: 0, x: -20 }}
//                         animate={{ opacity: 1, x: 0 }}
//                         exit={{ opacity: 0, x: 20 }}
//                         className="p-2 border rounded"
//                       >
//                         <p>{a.text}</p>
//                         <span className="text-xs text-gray-500">{a.time}</span>
//                       </motion.li>
//                     ))}
//                   </ul>
//                 )}
//               </AnimatePresence>
//             </motion.div>

//             {/* Celebrations */}
//             <motion.div
//               initial={{ opacity: 0, y: 8 }}
//               animate={{ opacity: 1, y: 0 }}
//               className="bg-white shadow rounded-lg"
//             >
//               <div className="px-4 pt-2">
//                 <div className="flex space-x-8 border-b text-sm">
//                   <button
//                     onClick={() => setCelebrationTab("birthdays")}
//                     className={`flex items-center space-x-2 py-2 border-b-2 ${
//                       celebrationTab === "birthdays"
//                         ? "border-green-600 text-gray-800"
//                         : "border-transparent text-gray-500"
//                     }`}
//                   >
//                     <span>🎂</span>
//                     <span>{todayBirthdays.length} Birthdays</span>
//                   </button>
//                   <button
//                     onClick={() => setCelebrationTab("anniversaries")}
//                     className={`flex items-center space-x-2 py-2 border-b-2 ${
//                       celebrationTab === "anniversaries"
//                         ? "border-green-600 text-gray-800"
//                         : "border-transparent text-gray-500"
//                     }`}
//                   >
//                     <span>🎉</span>
//                     <span>{todayAnniversaries.length} Work Anniversaries</span>
//                   </button>
//                   <button
//                     onClick={() => setCelebrationTab("joinees")}
//                     className={`flex items-center space-x-2 py-2 border-b-2 ${
//                       celebrationTab === "joinees"
//                         ? "border-green-600 text-gray-800"
//                         : "border-transparent text-gray-500"
//                     }`}
//                   >
//                     <span>👥</span>
//                     <span>{newJoinees.length} New joinees</span>
//                   </button>
//                 </div>
//               </div>

//               <div className="p-4">
//                 <AnimatePresence mode="wait">
//                   {/* Birthdays */}
//                   {celebrationTab === "birthdays" && (
//                     <motion.div
//                       key="birthdays"
//                       initial={{ opacity: 0, y: 8 }}
//                       animate={{ opacity: 1, y: 0 }}
//                       exit={{ opacity: 0, y: -8 }}
//                     >
//                       <h4 className="text-md font-semibold text-gray-700">
//                         Birthdays today
//                       </h4>
//                       {todayBirthdays.length === 0 ? (
//                         <EmptyCelebration
//                           message="No birthdays today."
//                           type="cake"
//                         />
//                       ) : (
//                         <div className="flex space-x-6 overflow-x-auto p-2 mt-2">
//                           {todayBirthdays.map((person, index) => (
//                             <motion.div
//                               key={index}
//                               whileHover={{ scale: 1.07 }}
//                               onClick={(e) =>
//                                 handleEmployeeClick(
//                                   person, // Changed from: person.emp_id || person.id
//                                   "birthday",
//                                   e
//                                 )
//                               }
//                               onKeyDown={(e) => {
//                                 if (e.key === "Enter")
//                                   handleEmployeeClick(
//                                     person,
//                                     "birthday",
//                                     e
//                                   );
//                               }}
//                               role="button"
//                               tabIndex={0}
//                               className="flex-shrink-0 flex flex-col items-center text-center w-20 cursor-pointer"
//                             >
//                               {person.imageUrl ? (
//                                 <img
//                                   src={person.imageUrl}
//                                   alt={person.name}
//                                   className="w-14 h-14 rounded-full object-cover"
//                                 />
//                               ) : (
//                                 <div
//                                   className={`w-14 h-14 rounded-full flex items-center justify-center text-white font-bold text-xl ${person.colorClass}`}
//                                 >
//                                   {person.initials || person.name[0]}
//                                 </div>
//                               )}
//                               <p className="mt-2 text-sm text-gray-800 truncate w-full">
//                                 {person.name}
//                               </p>
//                               <p className="text-xs text-gray-500">
//                                 {person.date}
//                               </p>
//                             </motion.div>
//                           ))}
//                         </div>
//                       )}

//                       <h4 className="text-md font-semibold text-gray-700 mt-4">
//                         Upcoming Birthdays
//                       </h4>
//                       {upcomingBirthdays.length === 0 ? (
//                         <EmptyCelebration
//                           message="No upcoming birthdays."
//                           type="cake"
//                         />
//                       ) : (
//                         <div className="flex space-x-6 overflow-x-auto p-2 mt-2">
//                           {upcomingBirthdays.map((person, index) => (
//                             <motion.div
//                               key={index}
//                               whileHover={{ scale: 1.07 }}
//                               className="flex-shrink-0 flex flex-col items-center text-center w-20 cursor-pointer"
//                             >
//                               {person.imageUrl ? (
//                                 <img
//                                   src={person.imageUrl}
//                                   alt={person.name}
//                                   className="w-14 h-14 rounded-full object-cover"
//                                 />
//                               ) : (
//                                 <div
//                                   className={`w-14 h-14 rounded-full flex items-center justify-center text-white font-bold text-xl ${person.colorClass}`}
//                                 >
//                                   {person.initials || person.name[0]}
//                                 </div>
//                               )}
//                               <p className="mt-2 text-sm text-gray-800 truncate w-full">
//                                 {person.name}
//                               </p>
//                               <p className="text-xs text-gray-500">
//                                 {person.date}
//                               </p>
//                             </motion.div>
//                           ))}
//                         </div>
//                       )}
//                     </motion.div>
//                   )}

//                   {/* Anniversaries */}
//                   {celebrationTab === "anniversaries" && (
//                     <motion.div
//                       key="anniversaries"
//                       initial={{ opacity: 0, y: 8 }}
//                       animate={{ opacity: 1, y: 0 }}
//                       exit={{ opacity: 0, y: -8 }}
//                     >
//                       <h4 className="text-md font-semibold text-gray-700">
//                         Work Anniversaries today
//                       </h4>
//                       {todayAnniversaries.length === 0 ? (
//                         <EmptyCelebration
//                           message="No Work Anniversaries today."
//                           type="gift"
//                         />
//                       ) : (
//                         <div className="flex space-x-6 overflow-x-auto p-2 mt-2">
//                           {todayAnniversaries.map((person, index) => (
//                             <motion.div
//                               key={index}
//                               whileHover={{ scale: 1.07 }}
//                               onClick={(e) =>
//                                 handleEmployeeClick(
//                                   person, // Changed from: person.emp_id || person.id
//                                   "anniversary",
//                                   e
//                                 )
//                               }
//                               onKeyDown={(e) => {
//                                 if (e.key === "Enter")
//                                   handleEmployeeClick(
//                                     person,
//                                     "anniversary",
//                                     e
//                                   );
//                               }}
//                               role="button"
//                               tabIndex={0}
//                               className="flex-shrink-0 flex flex-col items-center text-center w-20 cursor-pointer"
//                             >
//                               {person.imageUrl ? (
//                                 <img
//                                   src={person.imageUrl}
//                                   alt={person.name}
//                                   className="w-14 h-14 rounded-full object-cover"
//                                 />
//                               ) : (
//                                 <div
//                                   className={`w-14 h-14 rounded-full flex items-center justify-center text-white font-bold text-xl ${person.colorClass}`}
//                                 >
//                                   {person.initials || person.name[0]}
//                                 </div>
//                               )}
//                               <p className="mt-2 text-sm text-gray-800 truncate w-full">
//                                 {person.name}
//                               </p>
//                               <p className="text-xs text-gray-500">
//                                 {person.date}
//                               </p>
//                             </motion.div>
//                           ))}
//                         </div>
//                       )}

//                       <h4 className="text-md font-semibold text-gray-700 mt-4">
//                         Upcoming Work Anniversaries
//                       </h4>
//                       {upcomingAnniversaries.length === 0 ? (
//                         <EmptyCelebration
//                           message="No upcoming Work Anniversaries."
//                           type="gift"
//                         />
//                       ) : (
//                         <div className="flex space-x-6 overflow-x-auto p-2 mt-2">
//                           {upcomingAnniversaries.map((person, index) => (
//                             <motion.div
//                               key={index}
//                               whileHover={{ scale: 1.07 }}
//                               className="flex-shrink-0 flex flex-col items-center text-center w-20 cursor-pointer"
//                             >
//                               {person.imageUrl ? (
//                                 <img
//                                   src={person.imageUrl}
//                                   alt={person.name}
//                                   className="w-14 h-14 rounded-full object-cover"
//                                 />
//                               ) : (
//                                 <div
//                                   className={`w-14 h-14 rounded-full flex items-center justify-center text-white font-bold text-xl ${person.colorClass}`}
//                                 >
//                                   {person.initials || person.name[0]}
//                                 </div>
//                               )}
//                               <p className="mt-2 text-sm text-gray-800 truncate w-full">
//                                 {person.name}
//                               </p>
//                               <p className="text-xs text-gray-500">
//                                 {person.date}
//                               </p>
//                             </motion.div>
//                           ))}
//                         </div>
//                       )}
//                     </motion.div>
//                   )}

//                   {/* Joinees */}
//                   {celebrationTab === "joinees" && (
//                     <motion.div
//                       key="joinees"
//                       initial={{ opacity: 0, y: 8 }}
//                       animate={{ opacity: 1, y: 0 }}
//                       exit={{ opacity: 0, y: -8 }}
//                     >
//                       <h4 className="text-md font-semibold text-gray-700">
//                         New joinees today
//                       </h4>
//                       {newJoinees.length === 0 ? (
//                         <EmptyCelebration
//                           message="No new joinees today."
//                           type="joinee"
//                         />
//                       ) : (
//                         <div className="flex space-x-6 overflow-x-auto p-2 mt-2">
//                           {newJoinees.map((person, index) => (
//                             <motion.div
//                               key={index}
//                               whileHover={{ scale: 1.07 }}
//                               onClick={(e) =>
//                                 handleEmployeeClick(
//                                   person, // Changed from: person.emp_id || person.id
//                                   "joinee",
//                                   e
//                                 )
//                               }
//                               onKeyDown={(e) => {
//                                 if (e.key === "Enter")
//                                   handleEmployeeClick(
//                                     person,
//                                     "joinee",
//                                     e
//                                   );
//                               }}
//                               role="button"
//                               tabIndex={0}
//                               className="flex-shrink-0 flex flex-col items-center text-center w-20 cursor-pointer"
//                             >
//                               {person.imageUrl ? (
//                                 <img
//                                   src={person.imageUrl}
//                                   alt={person.name}
//                                   className="w-14 h-14 rounded-full object-cover"
//                                 />
//                               ) : (
//                                 <div
//                                   className={`w-14 h-14 rounded-full flex items-center justify-center text-white font-bold text-xl ${person.colorClass}`}
//                                 >
//                                   {person.initials || person.name[0]}
//                                 </div>
//                               )}
//                               <p className="mt-2 text-sm text-gray-800 truncate w-full">
//                                 {person.name}
//                               </p>
//                               <p className="text-xs text-gray-500">
//                                 {person.date}
//                               </p>
//                             </motion.div>
//                           ))}
//                         </div>
//                       )}

//                       <h4 className="text-md font-semibold text-gray-700 mt-4">
//                         Recent joinees
//                       </h4>
//                       {recentJoinees.length === 0 ? (
//                         <EmptyCelebration
//                           message="No recent joinees."
//                           type="joinee"
//                         />
//                       ) : (
//                         <div className="flex space-x-6 overflow-x-auto p-2 mt-2">
//                           {recentJoinees.map((person, index) => (
//                             <motion.div
//                               key={index}
//                               whileHover={{ scale: 1.07 }}
//                               className="flex-shrink-0 flex flex-col items-center text-center w-20 cursor-pointer"
//                             >
//                               {person.imageUrl ? (
//                                 <img
//                                   src={person.imageUrl}
//                                   alt={person.name}
//                                   className="w-14 h-14 rounded-full object-cover"
//                                 />
//                               ) : (
//                                 <div
//                                   className={`w-14 h-14 rounded-full flex items-center justify-center text-white font-bold text-xl ${person.colorClass}`}
//                                 >
//                                   {person.initials || person.name[0]}
//                                 </div>
//                               )}
//                               <p className="mt-2 text-sm text-gray-800 truncate w-full">
//                                 {person.name}
//                               </p>
//                               <p className="text-xs text-gray-500">
//                                 {person.date}
//                               </p>
//                             </motion.div>
//                           ))}
//                         </div>
//                       )}
//                     </motion.div>
//                   )}
//                 </AnimatePresence>
//               </div>
//             </motion.div>

//             {/* Posts/Polls/Praises feed */}
//             <motion.div
//               initial={{ opacity: 0, y: 8 }}
//               animate={{ opacity: 1, y: 0 }}
//               className="space-y-6"
//             >
//               <h3 className="font-semibold text-lg text-gray-800">
//                 {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)} Feed
//               </h3>
//               {renderFeed()}
//             </motion.div>
//           </div>
//         </div>
//       </main>

//       {/* Hover card */}
//       {hoveredEmployee && (
//         <EmployeeHoverCard
//           empId={hoveredEmployee.empId}
//           wishType={hoveredEmployee.wishType}
//           onClose={() => setHoveredEmployee(null)}
//           position={hoverPosition}
//         />
//       )}
//     </div>
//   );
// };

// export default HomePage;


// ///////new dwsign 


// // // File: src/Pages/Home.jsx
// // import React, { useState, useEffect, useRef } from "react";
// // import Header from "../components/Header";
// // import Sidebar from "../components/Siderbar";
// // import { useAuth } from "../context/AuthContext";
// // import { useNavigate } from "react-router-dom";
// // import { motion, AnimatePresence } from "framer-motion";
// // import axios from "axios";
// // import EmployeeHoverCard from "../components/EmployeeHovercard/EmployeeHovercard";
// // import Select from "react-select/async";
// // import {
// //   MessageSquare,
// //   BarChart2,
// //   Star,
// //   Send,
// //   Image as ImageIcon,
// //   AtSign,
// //   X,
// //   MoreHorizontal,
// //   Trash2,
// //   Plus,
// //   Award,
// //   ThumbsUp as LikeIcon,
// //   MessageCircle as CommentIcon,
// //   Smile,
// //   Rocket,
// //   Trophy,
// //   Users,
// //   CheckCircle2,
// //   HelpCircle,
// //   Bell,
// //   CornerUpLeft,
// // } from "lucide-react";
// // import PraiseCard from "../components/PraiseCard";

// // // API Service Imports
// // import {
// //   fetchPosts,
// //   createPost,
// //   deletePost,
// //   togglePostLike,
// //   fetchPolls,
// //   createPoll,
// //   voteOnPoll,
// //   createPraise,
// //   searchUsers,
// //   fetchPraises,
// //   fetchCommentsForPost,
// //   addCommentToPost,
// // } from "../services/api";

// // // #region Global Constants
// // const BADGES = [
// //   {
// //     value: "top_performer",
// //     label: "Top Performer",
// //     icon: <Trophy />,
// //     from: "from-yellow-400",
// //     to: "to-amber-500",
// //   },
// //   {
// //     value: "leadership_impact",
// //     label: "Leadership Impact",
// //     icon: <BarChart2 />,
// //     from: "from-blue-400",
// //     to: "to-sky-500",
// //   },
// //   {
// //     value: "customer_hero",
// //     label: "Customer Hero",
// //     icon: <Star />,
// //     from: "from-red-400",
// //     to: "to-rose-500",
// //   },
// //   {
// //     value: "above_and_beyond",
// //     label: "Above & Beyond",
// //     icon: <Rocket />,
// //     from: "from-indigo-400",
// //     to: "to-violet-500",
// //   },
// //   {
// //     value: "team_player",
// //     label: "Team Player",
// //     icon: <Users />,
// //     from: "from-green-400",
// //     to: "to-emerald-500",
// //   },
// //   {
// //     value: "rockstar_rookie",
// //     label: "Rockstar Rookie",
// //     icon: <Award />,
// //     from: "from-teal-400",
// //     to: "to-cyan-500",
// //   },
// // ];
// // const EMOJIS = ["😊", "😂", "❤️", "👍", "🎉", "🔥", "👏", "🤔", "💡", "🙌"];
// // // #endregion

// // // #region STYLED COMPONENTS

// // const UserMentionList = ({ query, onSelect }) => {
// //   const [users, setUsers] = useState([]);
// //   const [loading, setLoading] = useState(false);
// //   useEffect(() => {
// //     if (query.length < 1) {
// //       setUsers([]);
// //       return;
// //     }
// //     const fetchUsers = async () => {
// //       setLoading(true);
// //       try {
// //         const response = await searchUsers(query);
// //         setUsers(Array.isArray(response.data) ? response.data : []);
// //       } catch (error) {
// //         console.error("Failed to search users:", error);
// //         setUsers([]);
// //       } finally {
// //         setLoading(false);
// //       }
// //     };
// //     const debounce = setTimeout(() => fetchUsers(), 300);
// //     return () => clearTimeout(debounce);
// //   }, [query]);

// //   if (!query) return null;
// //   return (
// //     <div className="absolute z-20 w-full bg-white/95 backdrop-blur-md border border-gray-200 rounded-lg shadow-lg mt-1 max-h-48 overflow-y-auto">
// //       {loading && <div className="p-2 text-sm text-gray-500">Searching...</div>}
// //       {!loading && users.length === 0 && query.length >= 1 && (
// //         <div className="p-2 text-sm text-gray-500">No users found.</div>
// //       )}
// //       {users.map((user) => (
// //         <div
// //           key={user.value}
// //           onClick={() => onSelect(user)}
// //           className="p-2 hover:bg-gray-100 cursor-pointer text-sm"
// //         >
// //           {user.label}
// //         </div>
// //       ))}
// //     </div>
// //   );
// // };

// // const CreatePost = ({ onUpdate }) => {
// //   const [content, setContent] = useState("");
// //   const [media, setMedia] = useState(null);
// //   const [preview, setPreview] = useState(null);
// //   const [mentionQuery, setMentionQuery] = useState("");
// //   const [showMentions, setShowMentions] = useState(false);
// //   const [showEmojis, setShowEmojis] = useState(false);
// //   const fileInputRef = useRef(null);
// //   const textareaRef = useRef(null);
// //   const { user } = useAuth();

// //   const handleFileChange = (e) => {
// //     const file = e.target.files[0];
// //     if (file) {
// //       setMedia(file);
// //       setPreview(URL.createObjectURL(file));
// //     }
// //   };

// //   const handleContentChange = (e) => {
// //     const text = e.target.value;
// //     setContent(text);
// //     const mentionMatch = text
// //       .slice(0, e.target.selectionStart)
// //       .match(/@(\w*)$/);
// //     if (mentionMatch) {
// //       setMentionQuery(mentionMatch[1]);
// //       setShowMentions(true);
// //     } else {
// //       setShowMentions(false);
// //     }
// //   };

// //   const handleMentionSelect = (selectedUser) => {
// //     if (!selectedUser || !selectedUser.label) return;
// //     const username =
// //       selectedUser.First_Name || selectedUser.label.split(" ")[0];
// //     const currentContent = content;
// //     const cursorPos = textareaRef.current.selectionStart;
// //     const beforeCursor = currentContent.substring(0, cursorPos);
// //     const lastAtIndex = beforeCursor.lastIndexOf("@");

// //     if (lastAtIndex !== -1) {
// //       const newText =
// //         currentContent.substring(0, lastAtIndex) +
// //         `@${username} ` +
// //         currentContent.substring(cursorPos);

// //       setContent(newText);
// //       setShowMentions(false);
// //       setTimeout(() => {
// //         const newCursorPos = lastAtIndex + username.length + 2;
// //         textareaRef.current.setSelectionRange(newCursorPos, newCursorPos);
// //         textareaRef.current.focus();
// //       }, 0);
// //     } else {
// //       setShowMentions(false);
// //       textareaRef.current.focus();
// //     }
// //   };

// //   const addEmoji = (emoji) => {
// //     setContent(content + emoji);
// //     setShowEmojis(false);
// //     textareaRef.current.focus();
// //   };

// //   const handleSubmit = async (e) => {
// //     e.preventDefault();
// //     if (!content.trim() && !media) return;
// //     const formData = new FormData();
// //     formData.append("content", content);
// //     if (media) formData.append("media", media);
// //     try {
// //       await createPost(formData);
// //       onUpdate();
// //       setContent("");
// //       setMedia(null);
// //       setPreview(null);
// //       if (fileInputRef.current) fileInputRef.current.value = "";
// //     } catch (error) {
// //       alert("Could not create post.");
// //     }
// //   };

// //   return (
// //     <div className="relative">
// //       <form onSubmit={handleSubmit}>
// //         <textarea
// //           ref={textareaRef}
// //           className="w-full p-4 border-2 border-gray-200 bg-white/50 backdrop-blur-sm rounded-lg focus:ring-2 focus:ring-[#E5B888] focus:border-[#D4A574] transition-all"
// //           rows="3"
// //           placeholder={`What's on your mind, ${user?.name || ""}?`}
// //           value={content}
// //           onChange={handleContentChange}
// //         ></textarea>
// //         {preview && (
// //           <div className="mt-4 relative w-40 h-40">
// //             <img
// //               src={preview}
// //               alt="Preview"
// //               className="rounded-lg object-cover w-full h-full"
// //             />
// //             <button
// //               type="button"
// //               onClick={() => {
// //                 setPreview(null);
// //                 setMedia(null);
// //                 if (fileInputRef.current) fileInputRef.current.value = "";
// //               }}
// //               className="absolute top-1 right-1 bg-black bg-opacity-60 text-white rounded-full p-1 hover:bg-opacity-80 transition-opacity"
// //             >
// //               <X size={16} />
// //             </button>
// //           </div>
// //         )}
// //         <div className="flex justify-between items-center mt-3">
// //           <div className="flex gap-1 relative">
// //             <button
// //               type="button"
// //               onClick={() => fileInputRef.current.click()}
// //               className="p-2 text-gray-600 hover:bg-white/30 rounded-full transition-colors"
// //               title="Add Image/Video"
// //             >
// //               <ImageIcon size={20} />
// //             </button>
// //             <button
// //               type="button"
// //               onClick={() => {
// //                 setContent((prev) => prev + "@");
// //                 textareaRef.current.focus();
// //               }}
// //               className="p-2 text-gray-600 hover:bg-white/30 rounded-full transition-colors"
// //               title="Mention someone"
// //             >
// //               <AtSign size={20} />
// //             </button>
// //             <button
// //               type="button"
// //               onClick={() => setShowEmojis(!showEmojis)}
// //               className="p-2 text-gray-600 hover:bg-white/30 rounded-full transition-colors"
// //               title="Add Emoji"
// //             >
// //               <Smile size={20} />
// //             </button>
// //             <input
// //               type="file"
// //               ref={fileInputRef}
// //               onChange={handleFileChange}
// //               className="hidden"
// //               accept="image/*,video/*"
// //             />
// //             {showEmojis && (
// //               <div className="absolute bottom-12 bg-white/95 backdrop-blur-md shadow-lg rounded-lg p-2 flex flex-wrap gap-1 border z-10 w-48">
// //                 {EMOJIS.map((emoji) => (
// //                   <span
// //                     key={emoji}
// //                     onClick={() => addEmoji(emoji)}
// //                     className="cursor-pointer p-1 text-2xl hover:bg-gray-200 rounded-md transition-colors"
// //                   >
// //                     {emoji}
// //                   </span>
// //                 ))}
// //               </div>
// //             )}
// //           </div>
// //           <button
// //             type="submit"
// //             className="flex items-center gap-2 bg-gradient-to-r from-[#D4A574] to-[#E5B888] text-white px-5 py-2 rounded-lg font-semibold hover:from-[#C49564] hover:to-[#D5A878] transition-all shadow-sm disabled:opacity-50 transform hover:scale-105"
// //             disabled={!content.trim() && !media}
// //           >
// //             <Send size={16} /> Post
// //           </button>
// //         </div>
// //       </form>
// //       {showMentions && (
// //         <UserMentionList query={mentionQuery} onSelect={handleMentionSelect} />
// //       )}
// //     </div>
// //   );
// // };

// // const CommentInput = ({
// //   postId,
// //   onCommentAdded,
// //   parentCommentId = null,
// //   onCancel,
// //   placeholder = "Write a comment...",
// // }) => {
// //   const { user } = useAuth();
// //   const [comment, setComment] = useState("");
// //   const [isSubmitting, setIsSubmitting] = useState(false);
// //   const textareaRef = useRef(null);

// //   useEffect(() => {
// //     textareaRef.current?.focus();
// //   }, []);

// //   const handleSubmit = async (e) => {
// //     e.preventDefault();
// //     if (!comment.trim()) return;
// //     setIsSubmitting(true);
// //     try {
// //       await addCommentToPost(postId, {
// //         content: comment,
// //         parent_comment_id: parentCommentId,
// //       });
// //       setComment("");
// //       onCommentAdded();
// //       if (onCancel) onCancel();
// //     } catch (error) {
// //       console.error("Failed to add comment:", error);
// //       alert("Could not post comment.");
// //     } finally {
// //       setIsSubmitting(false);
// //     }
// //   };

// //   return (
// //     <form onSubmit={handleSubmit} className="flex items-start gap-3 pt-4">
// //       <div className="w-9 h-9 bg-gradient-to-br from-[#A8B5BE] to-[#8B9DA8] text-white rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0">
// //         {user?.name?.charAt(0) || "U"}
// //       </div>
// //       <div className="flex-1">
// //         <textarea
// //           ref={textareaRef}
// //           value={comment}
// //           onChange={(e) => setComment(e.target.value)}
// //           placeholder={placeholder}
// //           className="w-full p-2 border border-gray-200 bg-white/70 backdrop-blur-sm rounded-lg focus:ring-2 focus:ring-[#E5B888] focus:border-[#D4A574] transition-colors text-sm"
// //           rows="2"
// //         />
// //         <div className="flex items-center gap-2 mt-2">
// //           <button
// //             type="submit"
// //             disabled={isSubmitting || !comment.trim()}
// //             className="bg-gradient-to-r from-[#D4A574] to-[#E5B888] text-white px-4 py-1.5 rounded-md text-sm font-semibold hover:from-[#C49564] hover:to-[#D5A878] disabled:opacity-50"
// //           >
// //             {isSubmitting ? "Posting..." : "Post"}
// //           </button>
// //           {onCancel && (
// //             <button
// //               type="button"
// //               onClick={onCancel}
// //               className="bg-white/70 backdrop-blur-sm text-gray-700 px-4 py-1.5 rounded-md text-sm font-semibold hover:bg-white/90"
// //             >
// //               Cancel
// //             </button>
// //           )}
// //         </div>
// //       </div>
// //     </form>
// //   );
// // };

// // const Comment = ({ comment, postId, onCommentAdded, replies }) => {
// //   const [isReplying, setIsReplying] = useState(false);

// //   return (
// //     <div className="flex items-start gap-3 text-sm">
// //       <div className="w-9 h-9 bg-gradient-to-br from-[#D4A574] to-[#E5B888] text-white rounded-full flex items-center justify-center font-bold flex-shrink-0">
// //         {comment.author_name.charAt(0)}
// //       </div>
// //       <div className="flex-1">
// //         <div className="bg-white/60 backdrop-blur-sm p-3 rounded-lg border border-gray-100">
// //           <p className="font-semibold text-gray-800">{comment.author_name}</p>
// //           <p className="text-gray-700 whitespace-pre-wrap">{comment.content}</p>
// //         </div>
// //         <button
// //           onClick={() => setIsReplying(!isReplying)}
// //           className="mt-1 px-2 py-1 text-xs font-semibold text-gray-500 hover:text-[#D4A574] flex items-center gap-1"
// //         >
// //           <CornerUpLeft size={12} /> Reply
// //         </button>

// //         {isReplying && (
// //           <CommentInput
// //             postId={postId}
// //             parentCommentId={comment.id}
// //             onCommentAdded={onCommentAdded}
// //             onCancel={() => setIsReplying(false)}
// //             placeholder={`Replying to ${comment.author_name}...`}
// //           />
// //         )}

// //         {replies && replies.length > 0 && (
// //           <div className="mt-4 space-y-4 pl-5 border-l-2 border-gray-200">
// //             {replies.map((reply) => (
// //               <Comment
// //                 key={reply.id}
// //                 comment={reply}
// //                 postId={postId}
// //                 onCommentAdded={onCommentAdded}
// //                 replies={reply.replies}
// //               />
// //             ))}
// //           </div>
// //         )}
// //       </div>
// //     </div>
// //   );
// // };

// // const CommentSection = ({ postId }) => {
// //   const [comments, setComments] = useState([]);
// //   const [isLoading, setIsLoading] = useState(true);

// //   const nestComments = (commentList) => {
// //     const commentMap = {};
// //     const nestedComments = [];
// //     commentList.forEach((comment) => {
// //       commentMap[comment.id] = { ...comment, replies: [] };
// //     });
// //     commentList.forEach((comment) => {
// //       if (comment.parent_comment_id) {
// //         const parent = commentMap[comment.parent_comment_id];
// //         if (parent) {
// //           parent.replies.push(commentMap[comment.id]);
// //         }
// //       } else {
// //         nestedComments.push(commentMap[comment.id]);
// //       }
// //     });
// //     return nestedComments;
// //   };

// //   const loadComments = async () => {
// //     setIsLoading(true);
// //     try {
// //       const response = await fetchCommentsForPost(postId);
// //       const nested = nestComments(response.data || []);
// //       setComments(nested);
// //     } catch (error) {
// //       console.error("Failed to fetch comments", error);
// //     } finally {
// //       setIsLoading(false);
// //     }
// //   };

// //   useEffect(() => {
// //     loadComments();
// //   }, [postId]);

// //   return (
// //     <div className="mt-4 pt-4 border-t border-gray-200">
// //       <CommentInput postId={postId} onCommentAdded={loadComments} />
// //       <div className="mt-4 space-y-4">
// //         {isLoading && (
// //           <p className="text-sm text-gray-500">Loading comments...</p>
// //         )}
// //         {!isLoading && comments.length === 0 && (
// //           <p className="text-sm text-gray-500">No comments yet.</p>
// //         )}
// //         {comments.map((comment) => (
// //           <Comment
// //             key={comment.id}
// //             comment={comment}
// //             postId={postId}
// //             onCommentAdded={loadComments}
// //             replies={comment.replies}
// //           />
// //         ))}
// //       </div>
// //     </div>
// //   );
// // };

// // const PostCard = ({ post, currentUserId, onUpdate }) => {
// //   const [isLiked, setIsLiked] = useState(post.liked_by_user);
// //   const [likeCount, setLikeCount] = useState(post.like_count);
// //   const [showOptions, setShowOptions] = useState(false);
// //   const [showComments, setShowComments] = useState(false);

// //   const handleLike = async () => {
// //     try {
// //       await togglePostLike(post.id);
// //       setIsLiked(!isLiked);
// //       setLikeCount((prev) => (isLiked ? prev - 1 : prev + 1));
// //     } catch (error) {
// //       console.error("Failed to like post", error);
// //     }
// //   };

// //   const handleDelete = async () => {
// //     if (window.confirm("Are you sure you want to delete this post?")) {
// //       try {
// //         await deletePost(post.id);
// //         onUpdate();
// //       } catch (error) {
// //         console.error("Failed to delete post", error);
// //       }
// //     }
// //   };

// //   return (
// //     <div className="bg-white/90 backdrop-blur-md shadow-lg rounded-xl border border-white/30 p-5 transition-all hover:shadow-xl">
// //       <div className="flex justify-between items-start">
// //         <div className="flex items-center gap-3">
// //           <div className="w-11 h-11 bg-gradient-to-br from-[#D4A574] to-[#E5B888] text-white rounded-full flex items-center justify-center font-bold text-lg">
// //             {post.author_name.charAt(0)}
// //           </div>
// //           <div>
// //             <p className="font-semibold text-gray-800">{post.author_name}</p>
// //             <p className="text-xs text-gray-500">
// //               {new Date(post.created_at).toLocaleString()}
// //             </p>
// //           </div>
// //         </div>
// //         {post.author_id === currentUserId && (
// //           <div className="relative">
// //             <button
// //               onClick={() => setShowOptions(!showOptions)}
// //               className="p-2 rounded-full text-gray-500 hover:bg-white/50 hover:text-gray-800 transition-colors"
// //             >
// //               <MoreHorizontal size={20} />
// //             </button>
// //             {showOptions && (
// //               <div className="absolute right-0 mt-2 w-40 bg-white/95 backdrop-blur-md rounded-md shadow-lg border z-10">
// //                 <button
// //                   onClick={handleDelete}
// //                   className="flex items-center gap-2 w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
// //                 >
// //                   <Trash2 size={16} /> Delete Post
// //                 </button>
// //               </div>
// //             )}
// //           </div>
// //         )}
// //       </div>
// //       <div className="mt-4 space-y-4">
// //         {post.content && (
// //           <p className="text-gray-700 whitespace-pre-wrap">{post.content}</p>
// //         )}
// //         {post.media_url && (
// //           <div className="mt-4 bg-gray-100/50 backdrop-blur-sm overflow-hidden flex justify-center border border-gray-200 rounded-lg">
// //             {post.media_type === "image" ? (
// //               <img
// //                 src={`http://localhost:5550${post.media_url}`}
// //                 alt="Post media"
// //                 className="max-h-[500px] w-auto"
// //               />
// //             ) : (
// //               <video
// //                 controls
// //                 src={`http://localhost:5550${post.media_url}`}
// //                 className="w-full max-h-[500px]"
// //               />
// //             )}
// //           </div>
// //         )}
// //       </div>
// //       <div className="mt-4 pt-3 border-t border-gray-200 flex justify-between items-center text-sm text-gray-500">
// //         <div className="flex gap-2">
// //           <button
// //             onClick={handleLike}
// //             className={`flex items-center gap-2 py-2 px-3 rounded-md transition-colors ${
// //               isLiked
// //                 ? "text-[#D4A574] bg-[#E5B888]/20 font-semibold"
// //                 : "hover:bg-white/50"
// //             }`}
// //           >
// //             <LikeIcon size={18} /> Like
// //           </button>
// //           <button
// //             onClick={() => setShowComments(!showComments)}
// //             className={`flex items-center gap-2 py-2 px-3 rounded-md transition-colors ${
// //               showComments
// //                 ? "text-[#D4A574] bg-[#E5B888]/20 font-semibold"
// //                 : "hover:bg-white/50"
// //             }`}
// //           >
// //             <CommentIcon size={18} /> Comment
// //           </button>
// //         </div>
// //         <div className="flex items-center gap-3 text-xs">
// //           {likeCount > 0 && (
// //             <span>
// //               {likeCount} reaction{likeCount > 1 && "s"}
// //             </span>
// //           )}
// //           {post.comment_count > 0 && (
// //             <span>
// //               {post.comment_count} comment{post.comment_count > 1 && "s"}
// //             </span>
// //           )}
// //         </div>
// //       </div>
// //       <AnimatePresence>
// //         {showComments && (
// //           <motion.div
// //             initial={{ height: 0, opacity: 0 }}
// //             animate={{ height: "auto", opacity: 1 }}
// //             exit={{ height: 0, opacity: 0 }}
// //             transition={{ duration: 0.3, ease: "easeInOut" }}
// //             className="overflow-hidden"
// //           >
// //             <CommentSection postId={post.id} />
// //           </motion.div>
// //         )}
// //       </AnimatePresence>
// //     </div>
// //   );
// // };

// // const CreatePoll = ({ onUpdate }) => {
// //   const [question, setQuestion] = useState("");
// //   const [options, setOptions] = useState(["", ""]);
// //   const [expiresAt, setExpiresAt] = useState("");
// //   const [isAnonymous, setIsAnonymous] = useState(false);
// //   const [notifyAll, setNotifyAll] = useState(false);

// //   const handleOptionChange = (index, value) => {
// //     const newOptions = [...options];
// //     newOptions[index] = value;
// //     setOptions(newOptions);
// //   };
// //   const addOption = () => {
// //     if (options.length < 10) setOptions([...options, ""]);
// //   };
// //   const removeOption = (index) => {
// //     if (options.length > 2) {
// //       const newOptions = options.filter((_, i) => i !== index);
// //       setOptions(newOptions);
// //     }
// //   };

// //   const handleSubmit = async (e) => {
// //     e.preventDefault();
// //     const validOptions = options.filter((opt) => opt.trim() !== "");
// //     if (!question.trim() || validOptions.length < 2 || !expiresAt) {
// //       alert(
// //         "Please fill in the question, at least two options, and an expiry date."
// //       );
// //       return;
// //     }
// //     try {
// //       await createPoll({
// //         question,
// //         options: validOptions,
// //         expires_at: expiresAt,
// //         is_anonymous: isAnonymous,
// //         notify_all: notifyAll,
// //       });
// //       alert("Poll created successfully!");
// //       onUpdate();
// //       setQuestion("");
// //       setOptions(["", ""]);
// //       setExpiresAt("");
// //       setIsAnonymous(false);
// //       setNotifyAll(false);
// //     } catch (error) {
// //       console.error("Failed to create poll:", error);
// //       alert("Could not create poll.");
// //     }
// //   };

// //   const isFormValid =
// //     question.trim() !== "" &&
// //     options.filter((opt) => opt.trim() !== "").length >= 2 &&
// //     expiresAt !== "";

// //   return (
// //     <form onSubmit={handleSubmit} className="space-y-6">
// //       <div>
// //         <label
// //           htmlFor="poll-question"
// //           className="block text-sm font-semibold text-gray-700 mb-1"
// //         >
// //           Poll Question
// //         </label>
// //         <input
// //           id="poll-question"
// //           type="text"
// //           placeholder="What would you like to ask the team?"
// //           value={question}
// //           onChange={(e) => setQuestion(e.target.value)}
// //           className="w-full p-3 border-2 border-gray-200 bg-white/70 backdrop-blur-sm rounded-lg focus:ring-2 focus:ring-[#E5B888] focus:border-[#D4A574] transition"
// //         />
// //       </div>
// //       <div className="space-y-3">
// //         <label className="block text-sm font-semibold text-gray-700">
// //           Options
// //         </label>
// //         {options.map((option, index) => (
// //           <div key={index} className="flex items-center gap-2">
// //             <input
// //               type="text"
// //               placeholder={`Option ${index + 1}`}
// //               value={option}
// //               onChange={(e) => handleOptionChange(index, e.target.value)}
// //               className="flex-1 p-2 border-2 rounded-md bg-white/70 backdrop-blur-sm focus:ring-1 focus:ring-[#E5B888] focus:border-[#D4A574]"
// //             />
// //             {options.length > 2 && (
// //               <button
// //                 type="button"
// //                 onClick={() => removeOption(index)}
// //                 className="text-red-500 p-2 hover:bg-red-100/50 rounded-full transition-colors"
// //               >
// //                 <Trash2 size={18} />
// //               </button>
// //             )}
// //           </div>
// //         ))}
// //         <button
// //           type="button"
// //           onClick={addOption}
// //           className="flex items-center gap-2 text-sm text-[#D4A574] font-semibold mt-2 px-3 py-1.5 rounded-md hover:bg-[#E5B888]/20 transition-colors"
// //         >
// //           <Plus size={16} /> Add Option
// //         </button>
// //       </div>
// //       <div>
// //         <label
// //           htmlFor="expiresAt"
// //           className="block text-sm font-semibold text-gray-700 mb-1"
// //         >
// //           Expiry Date & Time
// //         </label>
// //         <input
// //           type="datetime-local"
// //           id="expiresAt"
// //           value={expiresAt}
// //           onChange={(e) => setExpiresAt(e.target.value)}
// //           className="w-full p-2 border-2 rounded-md bg-white/70 backdrop-blur-sm focus:ring-1 focus:ring-[#E5B888] focus:border-[#D4A574]"
// //         />
// //       </div>
// //       <div className="space-y-4 pt-2">
// //         <label className="block text-sm font-semibold text-gray-700">
// //           Poll Settings
// //         </label>
// //         <label
// //           htmlFor="anonymous-toggle"
// //           className="flex items-center justify-between cursor-pointer"
// //         >
// //           <span className="flex items-center gap-2">
// //             <HelpCircle size={18} className="text-gray-500" />
// //             <span className="font-medium text-gray-800">Anonymous Poll</span>
// //           </span>
// //           <div className="relative">
// //             <input
// //               id="anonymous-toggle"
// //               type="checkbox"
// //               className="sr-only"
// //               checked={isAnonymous}
// //               onChange={() => setIsAnonymous(!isAnonymous)}
// //             />
// //             <div
// //               className={`block w-14 h-8 rounded-full transition ${
// //                 isAnonymous ? "bg-gradient-to-r from-[#D4A574] to-[#E5B888]" : "bg-gray-200"
// //               }`}
// //             ></div>
// //             <div
// //               className={`dot absolute left-1 top-1 bg-white w-6 h-6 rounded-full transition transform ${
// //                 isAnonymous ? "translate-x-6" : ""
// //               }`}
// //             ></div>
// //           </div>
// //         </label>
// //         <label
// //           htmlFor="notify-toggle"
// //           className="flex items-center justify-between cursor-pointer"
// //         >
// //           <span className="flex items-center gap-2">
// //             <Bell size={18} className="text-gray-500" />
// //             <span className="font-medium text-gray-800">
// //               Notify All Employees
// //             </span>
// //           </span>
// //           <div className="relative">
// //             <input
// //               id="notify-toggle"
// //               type="checkbox"
// //               className="sr-only"
// //               checked={notifyAll}
// //               onChange={() => setNotifyAll(!notifyAll)}
// //             />
// //             <div
// //               className={`block w-14 h-8 rounded-full transition ${
// //                 notifyAll ? "bg-gradient-to-r from-[#D4A574] to-[#E5B888]" : "bg-gray-200"
// //               }`}
// //             ></div>
// //             <div
// //               className={`dot absolute left-1 top-1 bg-white w-6 h-6 rounded-full transition transform ${
// //                 notifyAll ? "translate-x-6" : ""
// //               }`}
// //             ></div>
// //           </div>
// //         </label>
// //       </div>
// //       <div className="flex justify-end pt-2">
// //         <button
// //           type="submit"
// //           disabled={!isFormValid}
// //           className="flex items-center gap-2 bg-gradient-to-r from-[#D4A574] to-[#E5B888] text-white px-5 py-2.5 rounded-lg font-semibold hover:from-[#C49564] hover:to-[#D5A878] transition-all shadow-sm disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-105"
// //         >
// //           <Send size={16} /> Create Poll
// //         </button>
// //       </div>
// //     </form>
// //   );
// // };

// // const PollCard = ({ poll, onUpdate }) => {
// //   const [selectedOption, setSelectedOption] = useState(null);
// //   const hasVoted = poll.user_vote !== null;

// //   const handleVote = async () => {
// //     if (!selectedOption) return;
// //     try {
// //       await voteOnPoll(poll.id, selectedOption);
// //       onUpdate();
// //     } catch (error) {
// //       alert(error.response?.data?.error || "Could not cast vote.");
// //     }
// //   };

// //   const totalVotes =
// //     poll.options.reduce((sum, opt) => sum + opt.vote_count, 0) || 0;

// //   return (
// //     <div className="bg-white/90 backdrop-blur-md rounded-xl shadow-lg border border-white/30 p-5 space-y-4">
// //       <h3 className="font-bold text-lg text-gray-800">{poll.question}</h3>
// //       <div className="space-y-3">
// //         {poll.options.map((option) => {
// //           const votePercentage =
// //             totalVotes > 0 ? (option.vote_count / totalVotes) * 100 : 0;
// //           const isUserVote = poll.user_vote === option.id;
// //           return (
// //             <div key={option.id}>
// //               {hasVoted ? (
// //                 <div className="relative w-full bg-gray-100/50 backdrop-blur-sm rounded-lg h-10 overflow-hidden border border-gray-200">
// //                   <motion.div
// //                     className={`absolute top-0 left-0 h-full rounded-lg ${
// //                       isUserVote ? "bg-gradient-to-r from-[#D4A574] to-[#E5B888]" : "bg-gradient-to-r from-[#A8B5BE] to-[#C4B8A6]"
// //                     }`}
// //                     initial={{ width: 0 }}
// //                     animate={{ width: `${votePercentage}%` }}
// //                     transition={{ duration: 0.5, ease: "easeInOut" }}
// //                   />
// //                   <div className="absolute inset-0 flex items-center justify-between px-3 text-sm font-medium z-10">
// //                     <span
// //                       className={`flex items-center gap-2 ${
// //                         isUserVote ? "text-white" : "text-gray-800"
// //                       }`}
// //                     >
// //                       {isUserVote && <CheckCircle2 size={16} />} {option.text}
// //                     </span>
// //                     <span
// //                       className={`${
// //                         isUserVote ? "text-white" : "text-gray-600"
// //                       }`}
// //                     >
// //                       {votePercentage.toFixed(0)}%
// //                     </span>
// //                   </div>
// //                 </div>
// //               ) : (
// //                 <button
// //                   onClick={() => setSelectedOption(option.id)}
// //                   className={`w-full text-left p-3 border-2 rounded-lg transition-all transform hover:scale-[1.02] ${
// //                     selectedOption === option.id
// //                       ? "border-[#D4A574] bg-[#E5B888]/10 ring-2 ring-[#E5B888]/50"
// //                       : "border-gray-300 bg-white/70 hover:border-[#D4A574]"
// //                   }`}
// //                 >
// //                   {option.text}
// //                 </button>
// //               )}
// //             </div>
// //           );
// //         })}
// //       </div>
// //       {!hasVoted && (
// //         <div className="pt-2 flex justify-end">
// //           <button
// //             onClick={handleVote}
// //             disabled={!selectedOption}
// //             className="bg-gradient-to-r from-[#D4A574] to-[#E5B888] text-white px-6 py-2 rounded-lg font-semibold hover:from-[#C49564] hover:to-[#D5A878] disabled:opacity-50 transition-all transform hover:scale-105"
// //           >
// //             Vote
// //           </button>
// //         </div>
// //       )}
// //       <p className="text-xs text-gray-500 pt-2 border-t text-center">
// //         {totalVotes} vote{totalVotes !== 1 && "s"} · Poll ends:{" "}
// //         {new Date(poll.expires_at).toLocaleDateString()}
// //       </p>
// //     </div>
// //   );
// // };

// // const CreatePraise = ({ onUpdate }) => {
// //   const [selectedUser, setSelectedUser] = useState(null);
// //   const [selectedBadge, setSelectedBadge] = useState(null);
// //   const [message, setMessage] = useState("");

// //   const loadUserOptions = async (inputValue) => {
// //     if (inputValue.length < 2) return [];
// //     const response = await searchUsers(inputValue);
// //     return response.data.map((user) => ({
// //       value: user.Emp_id,
// //       label: user.label,
// //     }));
// //   };

// //   const handleSubmit = async (e) => {
// //     e.preventDefault();
// //     if (!selectedUser || !selectedBadge)
// //       return alert("Please select an employee and a badge.");
// //     try {
// //       await createPraise({
// //         praised_emp_id: selectedUser.value,
// //         badge: selectedBadge.value,
// //         message,
// //       });
// //       alert("Praise sent successfully!");
// //       onUpdate();
// //       setSelectedUser(null);
// //       setSelectedBadge(null);
// //       setMessage("");
// //     } catch (error) {
// //       alert("Failed to send praise.");
// //     }
// //   };

// //   const formatOptionLabel = ({ label }) => (
// //     <div className="flex items-center">
// //       <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#A8B5BE] to-[#8B9DA8] mr-3 flex items-center justify-center font-bold text-sm text-white">
// //         {label
// //           .split(" ")
// //           .map((n) => n[0])
// //           .join("")}
// //       </div>
// //       <div>
// //         <div className="font-semibold">{label}</div>
// //       </div>
// //     </div>
// //   );

// //   const isFormValid = selectedUser && selectedBadge;

// //   return (
// //     <form onSubmit={handleSubmit} className="space-y-8">
// //       <div>
// //         <label className="font-semibold text-gray-800 mb-2 block">
// //           <span className="text-[#D4A574] font-bold">1.</span> Who do you want
// //           to praise?
// //         </label>
// //         <Select
// //           value={selectedUser}
// //           onChange={setSelectedUser}
// //           loadOptions={loadUserOptions}
// //           isAsync
// //           cacheOptions
// //           defaultOptions
// //           placeholder="Search for an employee by name..."
// //           formatOptionLabel={formatOptionLabel}
// //           styles={{
// //             control: (base) => ({
// //               ...base,
// //               padding: "0.3rem",
// //               borderWidth: "2px",
// //               borderColor: "#e5e7eb",
// //               backgroundColor: "rgba(255, 255, 255, 0.7)",
// //               backdropFilter: "blur(10px)",
// //               "&:hover": { borderColor: "#D4A574" },
// //             }),
// //           }}
// //         />
// //       </div>
// //       <div>
// //         <label className="font-semibold text-gray-800 mb-2 block">
// //           <span className="text-[#D4A574] font-bold">2.</span> Choose a badge
// //         </label>
// //         <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
// //           {BADGES.map((badge) => (
// //             <button
// //               type="button"
// //               key={badge.value}
// //               onClick={() => setSelectedBadge(badge)}
// //               className={`flex flex-col items-center justify-center gap-2 p-4 rounded-xl border-2 transition-all transform hover:-translate-y-1 hover:shadow-lg ${
// //                 selectedBadge?.value === badge.value
// //                   ? `border-[#D4A574] ring-4 ring-[#E5B888]/30 bg-white/90`
// //                   : "border-gray-200 bg-white/70 hover:border-[#D4A574]"
// //               }`}
// //             >
// //               <div
// //                 className={`w-14 h-14 rounded-full flex items-center justify-center bg-gradient-to-br ${badge.from} ${badge.to} text-white shadow-md`}
// //               >
// //                 {React.cloneElement(badge.icon, { size: 28 })}
// //               </div>
// //               <span className="text-sm text-center font-semibold text-gray-700">
// //                 {badge.label}
// //               </span>
// //             </button>
// //           ))}
// //         </div>
// //       </div>
// //       <div>
// //         <label className="font-semibold text-gray-800 mb-2 block">
// //           <span className="text-[#D4A574] font-bold">3.</span> Add a message
// //           (Optional)
// //         </label>
// //         <textarea
// //           value={message}
// //           onChange={(e) => setMessage(e.target.value)}
// //           placeholder="Why are they getting this praise? Share the details!"
// //           className="w-full p-3 border-2 border-gray-200 bg-white/70 backdrop-blur-sm rounded-lg focus:ring-2 focus:ring-[#E5B888] focus:border-[#D4A574] transition"
// //           rows="3"
// //         />
// //       </div>
// //       <div className="flex justify-end pt-2">
// //         <button
// //           type="submit"
// //           disabled={!isFormValid}
// //           className="flex items-center gap-2 bg-gradient-to-r from-[#D4A574] to-[#E5B888] text-white px-6 py-2.5 rounded-lg font-semibold hover:from-[#C49564] hover:to-[#D5A878] transition-all shadow-sm disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-105"
// //         >
// //           <Send size={16} /> Send Praise
// //         </button>
// //       </div>
// //     </form>
// //   );
// // };

// // // #endregion

// // const HomePage = () => {
// //   const [activeTab, setActiveTab] = useState("post");
// //   const [postText, setPostText] = useState("");
// //   const [posts, setPosts] = useState([]);
// //   const [polls, setPolls] = useState([]);
// //   const [praises, setPraises] = useState([]);
// //   const [announcements, setAnnouncements] = useState([]);
// //   const [loadingFeed, setLoadingFeed] = useState(true);

// //   const { user, isAdmin, isHR, isEmployee } = useAuth();
// //   const navigate = useNavigate();

// //   // Celebrations
// //   const [celebrationTab, setCelebrationTab] = useState("birthdays");
// //   const [todayBirthdays, setTodayBirthdays] = useState([]);
// //   const [upcomingBirthdays, setUpcomingBirthdays] = useState([]);
// //   const [todayAnniversaries, setTodayAnniversaries] = useState([]);
// //   const [upcomingAnniversaries, setUpcomingAnniversaries] = useState([]);
// //   const [newJoinees, setNewJoinees] = useState([]);
// //   const [recentJoinees, setRecentJoinees] = useState([]);

// //   // On Leave Today
// //   const [onLeaveToday, setOnLeaveToday] = useState([]);
// //   const [leaveLoading, setLeaveLoading] = useState(true);
// //   const [currentLeaveIndex, setCurrentLeaveIndex] = useState(0);

// //   // Hover card
// //   const [hoveredEmployee, setHoveredEmployee] = useState(null);
// //   const [hoverPosition, setHoverPosition] = useState({ x: 0, y: 0 });

// //   const handleEmployeeClick = (empId, wishType, event) => {
// //     const rect = event.currentTarget.getBoundingClientRect();
// //     setHoverPosition({ x: rect.right + 10, y: rect.top });
// //     setHoveredEmployee({ empId, wishType });
// //   };

// //   // Fetch employees on leave today (poll 5 min)
// //   useEffect(() => {
// //     const fetchOnLeaveToday = async () => {
// //       try {
// //         setLeaveLoading(true);
// //         const res = await axios.get(
// //           "http://localhost:5550/api/leave/on-leave-today"
// //         );
// //         if (res.data?.success) {
// //           setOnLeaveToday(res.data.data || []);
// //           setCurrentLeaveIndex(0);
// //         } else {
// //           setOnLeaveToday([]);
// //         }
// //       } catch (e) {
// //         console.error("Error fetching employees on leave:", e);
// //         setOnLeaveToday([]);
// //       } finally {
// //         setLeaveLoading(false);
// //       }
// //     };
// //     fetchOnLeaveToday();
// //     const interval = setInterval(fetchOnLeaveToday, 5 * 60 * 1000);
// //     return () => clearInterval(interval);
// //   }, []);

// //   // Fetch celebrations data
// //   useEffect(() => {
// //     const fetchCelebrations = async () => {
// //       try {
// //         const [
// //           todayBirthdaysRes,
// //           upcomingBirthdaysRes,
// //           todayAnniversariesRes,
// //           upcomingAnniversariesRes,
// //           newJoineesRes,
// //           recentJoineesRes,
// //         ] = await Promise.all([
// //           axios.get(
// //             "http://localhost:5550/api/Add_Employee/celebrations/today-birthdays"
// //           ),
// //           axios.get(
// //             "http://localhost:5550/api/Add_Employee/celebrations/upcoming-birthdays"
// //           ),
// //           axios.get(
// //             "http://localhost:5550/api/Add_Employee/job-details/today-anniversaries"
// //           ),
// //           axios.get(
// //             "http://localhost:5550/api/Add_Employee/job-details/upcoming-anniversaries"
// //           ),
// //           axios.get(
// //             "http://localhost:5550/api/Add_Employee/job-details/new-joinees"
// //           ),
// //           axios.get(
// //             "http://localhost:5550/api/Add_Employee/job-details/recent-joinees"
// //           ),
// //         ]);

// //         setTodayBirthdays(todayBirthdaysRes.data.data || []);
// //         setUpcomingBirthdays(upcomingBirthdaysRes.data.data || []);
// //         setTodayAnniversaries(todayAnniversariesRes.data.data || []);
// //         setUpcomingAnniversaries(upcomingAnniversariesRes.data.data || []);
// //         setNewJoinees(newJoineesRes.data.data || []);
// //         setRecentJoinees(recentJoineesRes.data.data || []);
// //       } catch (error) {
// //         console.error("Error fetching celebrations:", error);
// //       }
// //     };
// //     fetchCelebrations();
// //   }, []);

// //   // Fetch posts, polls, praises
// //   const fetchData = async () => {
// //     setLoadingFeed(true);
// //     try {
// //       const [postsRes, pollsRes, praisesRes] = await Promise.all([
// //         fetchPosts(),
// //         fetchPolls(),
// //         fetchPraises().catch((err) => ({ data: [] })),
// //       ]);
// //       setPosts(postsRes.data || []);
// //       setPolls(pollsRes.data || []);
// //       setPraises(praisesRes.data || []);
// //     } catch (error) {
// //       console.error("Failed to fetch feed data", error);
// //     } finally {
// //       setLoadingFeed(false);
// //     }
// //   };

// //   useEffect(() => {
// //     if (user) fetchData();
// //   }, [user]);

// //   // Posts & announcements
// //   const handleAddPost = () => {
// //     if (postText.trim() === "") return;
// //     setPosts([
// //       { type: activeTab, content: postText, time: new Date().toLocaleString() },
// //       ...posts,
// //     ]);
// //     setPostText("");
// //   };

// //   const handleAddAnnouncement = () => {
// //     const newAnnouncement = window.prompt("Enter new announcement:");
// //     if (newAnnouncement) {
// //       setAnnouncements([
// //         { text: newAnnouncement, time: new Date().toLocaleString() },
// //         ...announcements,
// //       ]);
// //     }
// //   };

// //   // Empty celebration state
// //   const EmptyCelebration = ({ message, type }) => {
// //     const iconMap = { cake: "🎂", gift: "🎁", joinee: "🎉", leave: "🏖️" };
// //     return (
// //       <motion.div
// //         initial={{ opacity: 0, y: 12 }}
// //         animate={{ opacity: 1, y: 0 }}
// //         className="text-center py-8"
// //       >
// //         <div className="text-4xl opacity-50">{iconMap[type]}</div>
// //         <p className="mt-4 text-sm text-gray-500">{message}</p>
// //       </motion.div>
// //     );
// //   };

// //   const renderActiveTabContent = () => (
// //     <AnimatePresence mode="wait">
// //       <motion.div
// //         key={activeTab}
// //         initial={{ y: 10, opacity: 0 }}
// //         animate={{ y: 0, opacity: 1 }}
// //         exit={{ y: -10, opacity: 0 }}
// //         transition={{ duration: 0.2 }}
// //       >
// //         {activeTab === "post" && <CreatePost onUpdate={fetchData} />}
// //         {activeTab === "poll" && <CreatePoll onUpdate={fetchData} />}
// //         {activeTab === "praise" && <CreatePraise onUpdate={fetchData} />}
// //       </motion.div>
// //     </AnimatePresence>
// //   );

// //   const renderFeed = () => {
// //     if (loadingFeed) {
// //       return <p className="text-center text-gray-600 py-8">Loading feed...</p>;
// //     }
// //     switch (activeTab) {
// //       case "post":
// //         const sortedPosts = [...posts].sort(
// //           (a, b) => new Date(b.created_at) - new Date(a.created_at)
// //         );
// //         return sortedPosts.length > 0 ? (
// //           sortedPosts.map((post) => (
// //             <PostCard
// //               key={`post-${post.id}`}
// //               post={post}
// //               currentUserId={user.id}
// //               onUpdate={fetchData}
// //             />
// //           ))
// //         ) : (
// //           <p className="text-gray-600 text-center py-8">
// //             No posts to show yet. Be the first!
// //           </p>
// //         );
// //       case "poll":
// //         const sortedPolls = [...polls].sort(
// //           (a, b) => new Date(b.created_at) - new Date(a.created_at)
// //         );
// //         return sortedPolls.length > 0 ? (
// //           sortedPolls.map((poll) => (
// //             <PollCard
// //               key={`poll-${poll.id}`}
// //               poll={poll}
// //               onUpdate={fetchData}
// //             />
// //           ))
// //         ) : (
// //           <p className="text-gray-600 text-center py-8">
// //             No active polls right now.
// //           </p>
// //         );
// //       case "praise":
// //         const sortedPraises = [...praises].sort(
// //           (a, b) => new Date(b.created_at) - new Date(a.created_at)
// //         );
// //         return sortedPraises.length > 0 ? (
// //           sortedPraises.map((praise) => (
// //             <PraiseCard key={`praise-${praise.id}`} praise={praise} />
// //           ))
// //         ) : (
// //           <p className="text-gray-600 text-center py-8">
// //             No praises have been given yet.
// //           </p>
// //         );
// //       default:
// //         return null;
// //     }
// //   };

// //   if (!user) {
// //     return (
// //       <div className="flex h-screen" style={{
// //         background: "linear-gradient(135deg, #8B9DA8 0%, #A8B5BE 15%, #C4B8A6 40%, #D4A574 60%, #E5B888 80%, #C9A876 100%)"
// //       }}>
// //         <Sidebar />
// //         <main className="flex-1">
// //           <Header />
// //           <div className="flex justify-center items-center h-full">
// //             <div className="text-xl text-white">Loading user data...</div>
// //           </div>
// //         </main>
// //       </div>
// //     );
// //   }

// //   const currentEmployeeOnLeave =
// //     onLeaveToday.length > 0 ? onLeaveToday[currentLeaveIndex] : null;

// //   return (
// //     <div className="flex h-screen" style={{
// //       background: "linear-gradient(135deg, #8B9DA8 0%, #A8B5BE 15%, #C4B8A6 40%, #D4A574 60%, #E5B888 80%, #C9A876 100%)",
// //       minHeight: "100vh"
// //     }}>
// //       <Sidebar />
// //       <main className="flex-1 overflow-y-auto">
// //         <Header />

// //         {/* Welcome */}
// //         <motion.div
// //           initial={{ opacity: 0, y: -12 }}
// //           animate={{ opacity: 1, y: 0 }}
// //           transition={{ duration: 0.5 }}
// //           className="bg-white/90 backdrop-blur-md shadow-lg rounded-lg p-6 m-6 border border-white/30"
// //         >
// //           <h1 className="text-2xl font-bold text-gray-800">
// //             Welcome back, {user.name}!
// //           </h1>
// //           <p className="text-gray-600 mt-1">
// //             {isAdmin() &&
// //               "Admin Dashboard - Manage HRs, employees, and system settings"}
// //             {isHR() && "HR Dashboard - Manage employees and view reports"}
// //           </p>
// //         </motion.div>

// //         <div className="grid grid-cols-3 gap-6 mt-4 ml-8 mr-8 pb-8">
// //           {/* LEFT */}
// //           <div className="col-span-1 space-y-6">
// //             {/* Quick Actions */}
// //             <motion.div
// //               initial={{ opacity: 0, x: -10 }}
// //               animate={{ opacity: 1, x: 0 }}
// //               className="bg-white/90 backdrop-blur-md shadow-lg rounded-lg p-4 border border-white/30"
// //             >
// //               <h3 className="font-semibold mb-3 text-gray-800">Quick Actions</h3>
// //               {isAdmin() && (
// //                 <div className="space-y-2">
// //                   <button
// //                     onClick={() => navigate("/register")}
// //                     className="w-full bg-gradient-to-r from-blue-500 to-blue-600 text-white px-3 py-2 rounded text-sm hover:from-blue-600 hover:to-blue-700 transition transform hover:scale-105"
// //                   >
// //                     Register HR
// //                   </button>
// //                   <button
// //                     onClick={() => navigate("/basic-details")}
// //                     className="w-full bg-gradient-to-r from-[#D4A574] to-[#E5B888] text-white px-3 py-2 rounded text-sm hover:from-[#C49564] hover:to-[#D5A878] transition transform hover:scale-105"
// //                   >
// //                     Add Employee
// //                   </button>
// //                   <button
// //                     onClick={() => navigate("/profile")}
// //                     className="w-full bg-gradient-to-r from-purple-500 to-purple-600 text-white px-3 py-2 rounded text-sm hover:from-purple-600 hover:to-purple-700 transition transform hover:scale-105"
// //                   >
// //                     View All Profiles
// //                   </button>
// //                 </div>
// //               )}
// //               {isHR() && (
// //                 <div className="space-y-2">
// //                   <button
// //                     onClick={() => navigate("/basic-details")}
// //                     className="w-full bg-gradient-to-r from-[#D4A574] to-[#E5B888] text-white px-3 py-2 rounded text-sm hover:from-[#C49564] hover:to-[#D5A878] transition transform hover:scale-105"
// //                   >
// //                     Add Employee
// //                   </button>
// //                   <button
// //                     onClick={() => navigate("/profile")}
// //                     className="w-full bg-gradient-to-r from-purple-500 to-purple-600 text-white px-3 py-2 rounded text-sm hover:from-purple-600 hover:to-purple-700 transition transform hover:scale-105"
// //                   >
// //                     View Employee Profiles
// //                   </button>
// //                 </div>
// //               )}
// //             </motion.div>

// //             {/* System Overview */}
// //             <motion.div
// //               initial={{ opacity: 0, x: -10 }}
// //               animate={{ opacity: 1, x: 0 }}
// //               className="bg-white/90 backdrop-blur-md shadow-lg rounded-lg p-4 border border-white/30"
// //             >
// //               <h3 className="font-semibold mb-3 text-gray-800">System Overview</h3>
// //               <div className="space-y-2 text-sm">
// //                 <div className="flex justify-between">
// //                   <span>Your Role:</span>
// //                   <span
// //                     className={`px-2 py-1 rounded text-xs ${
// //                       isAdmin()
// //                         ? "bg-red-100 text-red-800"
// //                         : "bg-blue-100 text-blue-800"
// //                     }`}
// //                   >
// //                     {user.role?.toUpperCase()}
// //                   </span>
// //                 </div>
// //                 <div className="flex justify-between">
// //                   <span>User ID:</span>
// //                   <span className="font-mono">{user.id}</span>
// //                 </div>
// //               </div>
// //             </motion.div>

// //             {/* Holidays */}
// //             <motion.div
// //               initial={{ opacity: 0, x: -10 }}
// //               animate={{ opacity: 1, x: 0 }}
// //               className="bg-white/90 backdrop-blur-md shadow-lg rounded-lg p-4 space-y-3 border border-white/30"
// //             >
// //               <h3 className="font-semibold mb-2 text-gray-800">Holidays</h3>

// //               <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg p-4 shadow-md">
// //                 <p className="text-lg font-bold">Independence Day</p>
// //                 <p className="text-sm">Fri, 15 August, 2025</p>
// //               </div>

// //               <div className="bg-gradient-to-r from-red-500 to-red-600 text-white rounded-lg p-4 shadow-md">
// //                 <p className="text-lg font-bold">Dussehra Optional</p>
// //                 <p className="text-sm">Wed, 01 October, 2025</p>
// //               </div>

// //               <button
// //                 onClick={() => navigate("/holidays")}
// //                 className="mt-1 w-full bg-white/70 backdrop-blur-sm text-gray-700 px-3 py-2 rounded text-sm hover:bg-white/90 transition"
// //               >
// //                 View All Holidays
// //               </button>
// //             </motion.div>

// //             {/* On Leave Today */}
// //             <motion.div
// //               initial={{ opacity: 0, x: -10 }}
// //               animate={{ opacity: 1, x: 0 }}
// //               className="bg-white/90 backdrop-blur-md shadow-lg rounded-lg p-4 border border-white/30"
// //             >
// //               <div className="flex items-center justify-between mb-3">
// //                 <h3 className="font-semibold text-gray-800">On Leave Today</h3>
// //                 {onLeaveToday.length > 0 && (
// //                   <span className="bg-orange-100 text-orange-800 text-xs font-medium px-2 py-1 rounded-full">
// //                     {onLeaveToday.length}
// //                   </span>
// //                 )}
// //               </div>

// //               {leaveLoading ? (
// //                 <div className="text-center py-4">
// //                   <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#D4A574] mx-auto" />
// //                   <p className="text-sm text-gray-500 mt-2">Loading...</p>
// //                 </div>
// //               ) : onLeaveToday.length === 0 ? (
// //                 <EmptyCelebration
// //                   message="Everyone is working today! No one is on leave."
// //                   type="leave"
// //                 />
// //               ) : (
// //                 <div>
// //                   <AnimatePresence mode="wait">
// //                     <motion.div
// //                       key={currentEmployeeOnLeave.id}
// //                       initial={{ opacity: 0, x: 20 }}
// //                       animate={{ opacity: 1, x: 0 }}
// //                       exit={{ opacity: 0, x: -20 }}
// //                       transition={{ duration: 0.2 }}
// //                       className="flex items-center space-x-3 p-3 bg-orange-50 rounded-lg border border-orange-200"
// //                     >
// //                       {currentEmployeeOnLeave.imageUrl ? (
// //                         <img
// //                           src={currentEmployeeOnLeave.imageUrl}
// //                           alt={currentEmployeeOnLeave.name}
// //                           className="w-12 h-12 rounded-full object-cover"
// //                         />
// //                       ) : (
// //                         <div
// //                           className={`w-12 h-12 rounded-full flex items-center justify-center text-white font-bold ${
// //                             currentEmployeeOnLeave.colorClass || "bg-gray-400"
// //                           }`}
// //                         >
// //                           {currentEmployeeOnLeave.initials}
// //                         </div>
// //                       )}
// //                       <div className="flex-1 min-w-0">
// //                         <p className="text-sm font-medium text-gray-900 truncate">
// //                           {currentEmployeeOnLeave.name}
// //                         </p>
// //                         <p className="text-xs text-gray-500">
// //                           {currentEmployeeOnLeave.Department || "N/A"}
// //                         </p>
// //                         <div className="flex items-center space-x-1 mt-1">
// //                           <span className="text-xs font-semibold text-red-700 px-2 py-0.5 rounded bg-red-100">
// //                             Absent Today
// //                           </span>
// //                         </div>
// //                       </div>
// //                       <div className="text-right text-xs text-gray-500">
// //                         <p>{currentEmployeeOnLeave.fromDate}</p>
// //                         <p className="text-gray-400">to</p>
// //                         <p>{currentEmployeeOnLeave.toDate}</p>
// //                       </div>
// //                     </motion.div>
// //                   </AnimatePresence>

// //                   {onLeaveToday.length > 1 && (
// //                     <div className="flex justify-between items-center mt-4">
// //                       <button
// //                         onClick={() =>
// //                           setCurrentLeaveIndex((prev) => Math.max(0, prev - 1))
// //                         }
// //                         disabled={currentLeaveIndex === 0}
// //                         className="px-3 py-1 bg-white/70 backdrop-blur-sm text-gray-700 rounded text-sm hover:bg-white/90 disabled:opacity-50 disabled:cursor-not-allowed transition"
// //                       >
// //                         &larr; Prev
// //                       </button>
// //                       <span className="text-sm font-mono text-gray-600">
// //                         {currentLeaveIndex + 1} / {onLeaveToday.length}
// //                       </span>
// //                       <button
// //                         onClick={() =>
// //                           setCurrentLeaveIndex((prev) =>
// //                             Math.min(onLeaveToday.length - 1, prev + 1)
// //                           )
// //                         }
// //                         disabled={currentLeaveIndex === onLeaveToday.length - 1}
// //                         className="px-3 py-1 bg-white/70 backdrop-blur-sm text-gray-700 rounded text-sm hover:bg-white/90 disabled:opacity-50 disabled:cursor-not-allowed transition"
// //                       >
// //                         Next &rarr;
// //                       </button>
// //                     </div>
// //                   )}
// //                 </div>
// //               )}
// //             </motion.div>
// //           </div>

// //           {/* RIGHT */}
// //           <div className="col-span-2 space-y-6">
// //             {/* Company Switch */}
// //             <motion.div
// //               initial={{ opacity: 0, y: 8 }}
// //               animate={{ opacity: 1, y: 0 }}
// //               className="flex space-x-2"
// //             >
// //               <button className="px-4 py-2 bg-gradient-to-r from-[#D4A574] to-[#E5B888] text-white rounded border border-[#D4A574] shadow-md">
// //                 S2Integrators Private Limited
// //               </button>
// //               <button className="px-4 py-2 bg-white/70 backdrop-blur-sm text-gray-700 rounded border border-gray-300 hover:bg-white/90 transition">
// //                 SAP
// //               </button>
// //             </motion.div>

// //             {/* Post / Poll / Praise */}
// //             <motion.div
// //               initial={{ opacity: 0, y: 8 }}
// //               animate={{ opacity: 1, y: 0 }}
// //               className="bg-white/90 backdrop-blur-md shadow-lg rounded-lg p-4 border border-white/30"
// //             >
// //               <div className="flex space-x-6 border-b pb-2">
// //                 {[
// //                   {
// //                     id: "post",
// //                     label: "Post",
// //                     icon: <MessageSquare size={18} />,
// //                   },
// //                   { id: "poll", label: "Poll", icon: <BarChart2 size={18} /> },
// //                   { id: "praise", label: "Praise", icon: <Star size={18} /> },
// //                 ].map((tab) => (
// //                   <button
// //                     key={tab.id}
// //                     onClick={() => setActiveTab(tab.id)}
// //                     className={`flex items-center gap-2 cursor-pointer transition-colors ${
// //                       activeTab === tab.id
// //                         ? "text-[#D4A574] font-medium"
// //                         : "text-gray-600 hover:text-[#D4A574]"
// //                     }`}
// //                   >
// //                     {tab.icon}
// //                     {tab.label}
// //                   </button>
// //                 ))}
// //               </div>
// //               <div className="mt-4">{renderActiveTabContent()}</div>
// //             </motion.div>

// //             {/* Announcements */}
// //             <motion.div
// //               initial={{ opacity: 0, y: 8 }}
// //               animate={{ opacity: 1, y: 0 }}
// //               className="bg-white/90 backdrop-blur-md shadow-lg rounded-lg p-4 border border-white/30"
// //             >
// //               <div className="flex justify-between items-center border-b pb-2">
// //                 <h3 className="font-semibold text-gray-800">Announcements</h3>
// //                 <motion.button
// //                   whileHover={{ rotate: 90, scale: 1.1 }}
// //                   onClick={handleAddAnnouncement}
// //                   className="bg-gradient-to-r from-[#D4A574] to-[#E5B888] text-white px-3 py-1 rounded-full shadow-md"
// //                 >
// //                   +
// //                 </motion.button>
// //               </div>
// //               <AnimatePresence>
// //                 {announcements.length === 0 ? (
// //                   <p className="text-gray-500 mt-3">No announcements</p>
// //                 ) : (
// //                   <ul className="mt-3 space-y-2">
// //                     {announcements.map((a, index) => (
// //                       <motion.li
// //                         key={index}
// //                         initial={{ opacity: 0, x: -20 }}
// //                         animate={{ opacity: 1, x: 0 }}
// //                         exit={{ opacity: 0, x: 20 }}
// //                         className="p-2 border border-gray-200 rounded bg-white/50"
// //                       >
// //                         <p>{a.text}</p>
// //                         <span className="text-xs text-gray-500">{a.time}</span>
// //                       </motion.li>
// //                     ))}
// //                   </ul>
// //                 )}
// //               </AnimatePresence>
// //             </motion.div>

// //             {/* Celebrations */}
// //             <motion.div
// //               initial={{ opacity: 0, y: 8 }}
// //               animate={{ opacity: 1, y: 0 }}
// //               className="bg-white/90 backdrop-blur-md shadow-lg rounded-lg border border-white/30"
// //             >
// //               <div className="px-4 pt-2">
// //                 <div className="flex space-x-8 border-b text-sm">
// //                   <button
// //                     onClick={() => setCelebrationTab("birthdays")}
// //                     className={`flex items-center space-x-2 py-2 border-b-2 transition-colors ${
// //                       celebrationTab === "birthdays"
// //                         ? "border-[#D4A574] text-gray-800"
// //                         : "border-transparent text-gray-500 hover:text-[#D4A574]"
// //                     }`}
// //                   >
// //                     <span>🎂</span>
// //                     <span>{todayBirthdays.length} Birthdays</span>
// //                   </button>
// //                   <button
// //                     onClick={() => setCelebrationTab("anniversaries")}
// //                     className={`flex items-center space-x-2 py-2 border-b-2 transition-colors ${
// //                       celebrationTab === "anniversaries"
// //                         ? "border-[#D4A574] text-gray-800"
// //                         : "border-transparent text-gray-500 hover:text-[#D4A574]"
// //                     }`}
// //                   >
// //                     <span>🎉</span>
// //                     <span>{todayAnniversaries.length} Work Anniversaries</span>
// //                   </button>
// //                   <button
// //                     onClick={() => setCelebrationTab("joinees")}
// //                     className={`flex items-center space-x-2 py-2 border-b-2 transition-colors ${
// //                       celebrationTab === "joinees"
// //                         ? "border-[#D4A574] text-gray-800"
// //                         : "border-transparent text-gray-500 hover:text-[#D4A574]"
// //                     }`}
// //                   >
// //                     <span>👥</span>
// //                     <span>{newJoinees.length} New joinees</span>
// //                   </button>
// //                 </div>
// //               </div>

// //               <div className="p-4">
// //                 <AnimatePresence mode="wait">
// //                   {/* Birthdays */}
// //                   {celebrationTab === "birthdays" && (
// //                     <motion.div
// //                       key="birthdays"
// //                       initial={{ opacity: 0, y: 8 }}
// //                       animate={{ opacity: 1, y: 0 }}
// //                       exit={{ opacity: 0, y: -8 }}
// //                     >
// //                       <h4 className="text-md font-semibold text-gray-700">
// //                         Birthdays today
// //                       </h4>
// //                       {todayBirthdays.length === 0 ? (
// //                         <EmptyCelebration
// //                           message="No birthdays today."
// //                           type="cake"
// //                         />
// //                       ) : (
// //                         <div className="flex space-x-6 overflow-x-auto p-2 mt-2">
// //                           {todayBirthdays.map((person, index) => (
// //                             <motion.div
// //                               key={index}
// //                               whileHover={{ scale: 1.07 }}
// //                               onClick={(e) =>
// //                                 handleEmployeeClick(
// //                                   person.emp_id || person.id,
// //                                   "birthday",
// //                                   e
// //                                 )
// //                               }
// //                               onKeyDown={(e) => {
// //                                 if (e.key === "Enter")
// //                                   handleEmployeeClick(
// //                                     person.emp_id || person.id,
// //                                     "birthday",
// //                                     e
// //                                   );
// //                               }}
// //                               role="button"
// //                               tabIndex={0}
// //                               className="flex-shrink-0 flex flex-col items-center text-center w-20 cursor-pointer"
// //                             >
// //                               {person.imageUrl ? (
// //                                 <img
// //                                   src={person.imageUrl}
// //                                   alt={person.name}
// //                                   className="w-14 h-14 rounded-full object-cover"
// //                                 />
// //                               ) : (
// //                                 <div
// //                                   className={`w-14 h-14 rounded-full flex items-center justify-center text-white font-bold text-xl ${person.colorClass}`}
// //                                 >
// //                                   {person.initials || person.name[0]}
// //                                 </div>
// //                               )}
// //                               <p className="mt-2 text-sm text-gray-800 truncate w-full">
// //                                 {person.name}
// //                               </p>
// //                               <p className="text-xs text-gray-500">
// //                                 {person.date}
// //                               </p>
// //                             </motion.div>
// //                           ))}
// //                         </div>
// //                       )}

// //                       <h4 className="text-md font-semibold text-gray-700 mt-4">
// //                         Upcoming Birthdays
// //                       </h4>
// //                       {upcomingBirthdays.length === 0 ? (
// //                         <EmptyCelebration
// //                           message="No upcoming birthdays."
// //                           type="cake"
// //                         />
// //                       ) : (
// //                         <div className="flex space-x-6 overflow-x-auto p-2 mt-2">
// //                           {upcomingBirthdays.map((person, index) => (
// //                             <motion.div
// //                               key={index}
// //                               whileHover={{ scale: 1.07 }}
// //                               className="flex-shrink-0 flex flex-col items-center text-center w-20 cursor-pointer"
// //                             >
// //                               {person.imageUrl ? (
// //                                 <img
// //                                   src={person.imageUrl}
// //                                   alt={person.name}
// //                                   className="w-14 h-14 rounded-full object-cover"
// //                                 />
// //                               ) : (
// //                                 <div
// //                                   className={`w-14 h-14 rounded-full flex items-center justify-center text-white font-bold text-xl ${person.colorClass}`}
// //                                 >
// //                                   {person.initials || person.name[0]}
// //                                 </div>
// //                               )}
// //                               <p className="mt-2 text-sm text-gray-800 truncate w-full">
// //                                 {person.name}
// //                               </p>
// //                               <p className="text-xs text-gray-500">
// //                                 {person.date}
// //                               </p>
// //                             </motion.div>
// //                           ))}
// //                         </div>
// //                       )}
// //                     </motion.div>
// //                   )}

// //                   {/* Anniversaries */}
// //                   {celebrationTab === "anniversaries" && (
// //                     <motion.div
// //                       key="anniversaries"
// //                       initial={{ opacity: 0, y: 8 }}
// //                       animate={{ opacity: 1, y: 0 }}
// //                       exit={{ opacity: 0, y: -8 }}
// //                     >
// //                       <h4 className="text-md font-semibold text-gray-700">
// //                         Work Anniversaries today
// //                       </h4>
// //                       {todayAnniversaries.length === 0 ? (
// //                         <EmptyCelebration
// //                           message="No Work Anniversaries today."
// //                           type="gift"
// //                         />
// //                       ) : (
// //                         <div className="flex space-x-6 overflow-x-auto p-2 mt-2">
// //                           {todayAnniversaries.map((person, index) => (
// //                             <motion.div
// //                               key={index}
// //                               whileHover={{ scale: 1.07 }}
// //                               onClick={(e) =>
// //                                 handleEmployeeClick(
// //                                   person.emp_id || person.id,
// //                                   "anniversary",
// //                                   e
// //                                 )
// //                               }
// //                               onKeyDown={(e) => {
// //                                 if (e.key === "Enter")
// //                                   handleEmployeeClick(
// //                                     person.emp_id || person.id,
// //                                     "anniversary",
// //                                     e
// //                                   );
// //                               }}
// //                               role="button"
// //                               tabIndex={0}
// //                               className="flex-shrink-0 flex flex-col items-center text-center w-20 cursor-pointer"
// //                             >
// //                               {person.imageUrl ? (
// //                                 <img
// //                                   src={person.imageUrl}
// //                                   alt={person.name}
// //                                   className="w-14 h-14 rounded-full object-cover"
// //                                 />
// //                               ) : (
// //                                 <div
// //                                   className={`w-14 h-14 rounded-full flex items-center justify-center text-white font-bold text-xl ${person.colorClass}`}
// //                                 >
// //                                   {person.initials || person.name[0]}
// //                                 </div>
// //                               )}
// //                               <p className="mt-2 text-sm text-gray-800 truncate w-full">
// //                                 {person.name}
// //                               </p>
// //                               <p className="text-xs text-gray-500">
// //                                 {person.date}
// //                               </p>
// //                             </motion.div>
// //                           ))}
// //                         </div>
// //                       )}

// //                       <h4 className="text-md font-semibold text-gray-700 mt-4">
// //                         Upcoming Work Anniversaries
// //                       </h4>
// //                       {upcomingAnniversaries.length === 0 ? (
// //                         <EmptyCelebration
// //                           message="No upcoming Work Anniversaries."
// //                           type="gift"
// //                         />
// //                       ) : (
// //                         <div className="flex space-x-6 overflow-x-auto p-2 mt-2">
// //                           {upcomingAnniversaries.map((person, index) => (
// //                             <motion.div
// //                               key={index}
// //                               whileHover={{ scale: 1.07 }}
// //                               className="flex-shrink-0 flex flex-col items-center text-center w-20 cursor-pointer"
// //                             >
// //                               {person.imageUrl ? (
// //                                 <img
// //                                   src={person.imageUrl}
// //                                   alt={person.name}
// //                                   className="w-14 h-14 rounded-full object-cover"
// //                                 />
// //                               ) : (
// //                                 <div
// //                                   className={`w-14 h-14 rounded-full flex items-center justify-center text-white font-bold text-xl ${person.colorClass}`}
// //                                 >
// //                                   {person.initials || person.name[0]}
// //                                 </div>
// //                               )}
// //                               <p className="mt-2 text-sm text-gray-800 truncate w-full">
// //                                 {person.name}
// //                               </p>
// //                               <p className="text-xs text-gray-500">
// //                                 {person.date}
// //                               </p>
// //                             </motion.div>
// //                           ))}
// //                         </div>
// //                       )}
// //                     </motion.div>
// //                   )}

// //                   {/* Joinees */}
// //                   {celebrationTab === "joinees" && (
// //                     <motion.div
// //                       key="joinees"
// //                       initial={{ opacity: 0, y: 8 }}
// //                       animate={{ opacity: 1, y: 0 }}
// //                       exit={{ opacity: 0, y: -8 }}
// //                     >
// //                       <h4 className="text-md font-semibold text-gray-700">
// //                         New joinees today
// //                       </h4>
// //                       {newJoinees.length === 0 ? (
// //                         <EmptyCelebration
// //                           message="No new joinees today."
// //                           type="joinee"
// //                         />
// //                       ) : (
// //                         <div className="flex space-x-6 overflow-x-auto p-2 mt-2">
// //                           {newJoinees.map((person, index) => (
// //                             <motion.div
// //                               key={index}
// //                               whileHover={{ scale: 1.07 }}
// //                               onClick={(e) =>
// //                                 handleEmployeeClick(
// //                                   person.emp_id || person.id,
// //                                   "joinee",
// //                                   e
// //                                 )
// //                               }
// //                               onKeyDown={(e) => {
// //                                 if (e.key === "Enter")
// //                                   handleEmployeeClick(
// //                                     person.emp_id || person.id,
// //                                     "joinee",
// //                                     e
// //                                   );
// //                               }}
// //                               role="button"
// //                               tabIndex={0}
// //                               className="flex-shrink-0 flex flex-col items-center text-center w-20 cursor-pointer"
// //                             >
// //                               {person.imageUrl ? (
// //                                 <img
// //                                   src={person.imageUrl}
// //                                   alt={person.name}
// //                                   className="w-14 h-14 rounded-full object-cover"
// //                                 />
// //                               ) : (
// //                                 <div
// //                                   className={`w-14 h-14 rounded-full flex items-center justify-center text-white font-bold text-xl ${person.colorClass}`}
// //                                 >
// //                                   {person.initials || person.name[0]}
// //                                 </div>
// //                               )}
// //                               <p className="mt-2 text-sm text-gray-800 truncate w-full">
// //                                 {person.name}
// //                               </p>
// //                               <p className="text-xs text-gray-500">
// //                                 {person.date}
// //                               </p>
// //                             </motion.div>
// //                           ))}
// //                         </div>
// //                       )}

// //                       <h4 className="text-md font-semibold text-gray-700 mt-4">
// //                         Recent joinees
// //                       </h4>
// //                       {recentJoinees.length === 0 ? (
// //                         <EmptyCelebration
// //                           message="No recent joinees."
// //                           type="joinee"
// //                         />
// //                       ) : (
// //                         <div className="flex space-x-6 overflow-x-auto p-2 mt-2">
// //                           {recentJoinees.map((person, index) => (
// //                             <motion.div
// //                               key={index}
// //                               whileHover={{ scale: 1.07 }}
// //                               className="flex-shrink-0 flex flex-col items-center text-center w-20 cursor-pointer"
// //                             >
// //                               {person.imageUrl ? (
// //                                 <img
// //                                   src={person.imageUrl}
// //                                   alt={person.name}
// //                                   className="w-14 h-14 rounded-full object-cover"
// //                                 />
// //                               ) : (
// //                                 <div
// //                                   className={`w-14 h-14 rounded-full flex items-center justify-center text-white font-bold text-xl ${person.colorClass}`}
// //                                 >
// //                                   {person.initials || person.name[0]}
// //                                 </div>
// //                               )}
// //                               <p className="mt-2 text-sm text-gray-800 truncate w-full">
// //                                 {person.name}
// //                               </p>
// //                               <p className="text-xs text-gray-500">
// //                                 {person.date}
// //                               </p>
// //                             </motion.div>
// //                           ))}
// //                         </div>
// //                       )}
// //                     </motion.div>
// //                   )}
// //                 </AnimatePresence>
// //               </div>
// //             </motion.div>

// //             {/* Posts/Polls/Praises feed */}
// //             <motion.div
// //               initial={{ opacity: 0, y: 8 }}
// //               animate={{ opacity: 1, y: 0 }}
// //               className="space-y-6"
// //             >
// //               <h3 className="font-semibold text-lg text-gray-800">
// //                 {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)} Feed
// //               </h3>
// //               {renderFeed()}
// //             </motion.div>
// //           </div>
// //         </div>
// //       </main>

// //       {/* Hover card */}
// //       {hoveredEmployee && (
// //         <EmployeeHoverCard
// //           empId={hoveredEmployee.empId}
// //           wishType={hoveredEmployee.wishType}
// //           onClose={() => setHoveredEmployee(null)}
// //           position={hoverPosition}
// //         />
// //       )}
// //     </div>
// //   );
// // };

// // export default HomePage;


// File: src/Pages/Home.jsx
import React, { useState, useEffect, useRef, useMemo } from "react";
import Header from "../components/Header";
import Sidebar from "../components/Siderbar";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";
import EmployeeHoverCard from "../components/EmployeeHovercard/EmployeeHovercard";
import Select from "react-select/async";
import {
  MessageSquare,
  BarChart2,
  Star,
  Send,
  Image as ImageIcon,
  AtSign,
  X,
  MoreHorizontal,
  Trash2,
  Plus,
  Award,
  ThumbsUp as LikeIcon,
  MessageCircle as CommentIcon,
  Smile,
  Rocket,
  Trophy,
  Users,
  CheckCircle2,
  HelpCircle,
  Bell,
  CornerUpLeft,
  ChevronLeft,
  ChevronRight,
  Calendar, // Added icon
} from "lucide-react";
import PraiseCard from "../components/PraiseCard";

// API Service Imports (UNCHANGED)
import {
  fetchPosts,
  createPost,
  deletePost,
  togglePostLike,
  fetchPolls,
  createPoll,
  voteOnPoll,
  createPraise,
  searchUsers,
  fetchPraises,
  fetchCommentsForPost,
  addCommentToPost,
} from "../services/api";

// Helper function to safely format date (UNCHANGED)
const formatDateForDisplay = (dateString) => {
  if (!dateString) return 'N/A';
  const date = new Date(dateString + 'T00:00:00'); 
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
};

// ==========================================================
// ✅ NEW: HOLIDAY VISUALS AND STYLING CONSTANT
// This maps common holiday keywords to themed visuals.
// ==========================================================
const HOLIDAY_VISUALS = [
  {
    keywords: ["christmas", "xmas"],
    emoji: "🎄",
    bg: "from-red-500 via-green-500 to-red-600",
    img: "https://images.unsplash.com/photo-1512389142860-9c449e58a543?w=400",
  },
  {
    keywords: ["new year"],
    emoji: "🎆",
    bg: "from-purple-600 via-pink-500 to-blue-500",
    img: "https://images.unsplash.com/photo-1467810563316-b5476525c0f9?w=400",
  },
  {
    keywords: ["independence", "republic"],
    emoji: "🇮🇳",
    bg: "from-orange-500 via-white to-green-600",
    img: "https://images.unsplash.com/photo-1604262725913-1c415cd27564?w=400",
  },
  {
    keywords: ["diwali", "dussehra", "holi", "festival"],
    emoji: "🪔",
    bg: "from-yellow-500 via-orange-500 to-red-600",
    img: "https://images.unsplash.com/photo-1605379399642-870262d3d051?w=400",
  },
  {
    keywords: ["easter", "good friday", "christmas eve"],
    emoji: "✝️",
    bg: "from-purple-500 via-pink-400 to-indigo-500",
    img: "https://images.unsplash.com/photo-1490750967868-88aa4486c946?w=400",
  },
  {
    keywords: ["eid", "ramadan", "muharram"],
    emoji: "🌙",
    bg: "from-teal-500 via-emerald-500 to-green-600",
    img: "https://images.unsplash.com/photo-1542816417-0983c9c9ad53?w=400",
  },
  {
    keywords: ["default", "holiday", "leave", "day off"],
    emoji: "🗓️",
    bg: "from-blue-400 via-cyan-500 to-teal-500",
    img: "https://images.unsplash.com/photo-1506784983877-45594efa4cbe?w=400",
  },
];

const getHolidayVisuals = (name) => {
  const normalizedName = name.toLowerCase();
  for (const visual of HOLIDAY_VISUALS) {
    if (visual.keywords.some(keyword => normalizedName.includes(keyword))) {
      return visual;
    }
  }
  // Default fallback for any unlisted holiday
  return { emoji: '🗓️', bg: 'from-gray-300 to-gray-400', img: 'https://cdn.pixabay.com/photo/2017/01/17/23/06/calendar-1987541_960_720.png' };
};

// #region Global Constants (UNCHANGED)
const BADGES = [
  {
    value: "top_performer",
    label: "Top Performer",
    icon: <Trophy />,
    from: "from-yellow-400",
    to: "to-amber-500",
  },
  {
    value: "leadership_impact",
    label: "Leadership Impact",
    icon: <BarChart2 />,
    from: "from-blue-400",
    to: "to-sky-500",
  },
  {
    value: "customer_hero",
    label: "Customer Hero",
    icon: <Star />,
    from: "from-red-400",
    to: "to-rose-500",
  },
  {
    value: "above_and_beyond",
    label: "Above & Beyond",
    icon: <Rocket />,
    from: "from-indigo-400",
    to: "to-violet-500",
  },
  {
    value: "team_player",
    label: "Team Player",
    icon: <Users />,
    from: "from-green-400",
    to: "to-emerald-500",
  },
  {
    value: "rockstar_rookie",
    label: "Rockstar Rookie",
    icon: <Award />,
    from: "from-teal-400",
    to: "to-cyan-500",
  },
];
const EMOJIS = ["😊", "😂", "❤️", "👍", "🎉", "🔥", "👏", "🤔", "💡", "🙌"];
// #endregion

// #region NEW COMPONENTS FROM NEW FILE (UNCHANGED)

const UserMentionList = ({ query, onSelect }) => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    if (query.length < 1) {
      setUsers([]);
      return;
    }
    const fetchUsers = async () => {
      setLoading(true);
      try {
        const response = await searchUsers(query);
        setUsers(Array.isArray(response.data) ? response.data : []);
      } catch (error) {
        console.error("Failed to search users:", error);
        setUsers([]);
      } finally {
        setLoading(false);
      }
    };
    const debounce = setTimeout(() => fetchUsers(), 300);
    return () => clearTimeout(debounce);
  }, [query]);

  if (!query) return null;
  return (
    <div className="absolute z-20 w-full bg-white border rounded-lg shadow-lg mt-1 max-h-48 overflow-y-auto">
      {loading && <div className="p-2 text-sm text-gray-500">Searching...</div>}
      {!loading && users.length === 0 && query.length >= 1 && (
        <div className="p-2 text-sm text-gray-500">No users found.</div>
      )}
      {users.map((user) => (
        <div
          key={user.value}
          onClick={() => onSelect(user)}
          className="p-2 hover:bg-gray-100 cursor-pointer text-sm"
        >
          {user.label}
        </div>
      ))}
    </div>
  );
};

const CreatePost = ({ onUpdate }) => {
  const [content, setContent] = useState("");
  const [media, setMedia] = useState(null);
  const [preview, setPreview] = useState(null);
  const [mentionQuery, setMentionQuery] = useState("");
  const [showMentions, setShowMentions] = useState(false);
  const [showEmojis, setShowEmojis] = useState(false);
  const fileInputRef = useRef(null);
  const textareaRef = useRef(null);
  const { user } = useAuth();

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
    const mentionMatch = text
      .slice(0, e.target.selectionStart)
      .match(/@(\w*)$/);
    if (mentionMatch) {
      setMentionQuery(mentionMatch[1]);
      setShowMentions(true);
    } else {
      setShowMentions(false);
    }
  };
const handleMentionSelect = (selectedUser) => {
  if (!selectedUser || !selectedUser.label) {
    console.warn("Invalid user selected for mention");
    return;
  }

  console.log("✅ Selected user for mention:", selectedUser);

  // Use first name only for cleaner mentions
  const username =
    selectedUser.First_Name || selectedUser.label.split(" ")[0] || "User"; // ✅ Added fallback
  const currentContent = content;
  const cursorPos = textareaRef.current.selectionStart;

  // Find the position of the last @ before cursor
  const beforeCursor = currentContent.substring(0, cursorPos);
  const lastAtIndex = beforeCursor.lastIndexOf("@");

  if (lastAtIndex !== -1) {
    // Replace from @ to cursor with @username
    const newText =
      currentContent.substring(0, lastAtIndex) +
      `@${username} ` +
      currentContent.substring(cursorPos);

    setContent(newText);
    setShowMentions(false);

    // Set cursor after the mention
    setTimeout(() => {
      const newCursorPos = lastAtIndex + username.length + 2; // +2 for @ and space
      textareaRef.current.setSelectionRange(newCursorPos, newCursorPos);
      textareaRef.current.focus();
    }, 0);
  } else {
    setShowMentions(false);
    textareaRef.current.focus();
  }
};

  const addEmoji = (emoji) => {
    setContent(content + emoji);
    setShowEmojis(false);
    textareaRef.current.focus();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!content.trim() && !media) return;
    const formData = new FormData();
    formData.append("content", content);
    if (media) formData.append("media", media);
    try {
      await createPost(formData);
      onUpdate();
      setContent("");
      setMedia(null);
      setPreview(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
    } catch (error) {
      alert("Could not create post.");
    }
  };

  return (
    <div className="relative">
      <form onSubmit={handleSubmit}>
        <textarea
          ref={textareaRef}
          className="w-full p-4 border-2 border-gray-200 bg-gray-50 rounded-lg focus:ring-2 focus:ring-green-300 focus:border-green-400 transition-shadow"
          rows="3"
          placeholder={`What's on your mind, ${user?.name || ""}?`}
          value={content}
          onChange={handleContentChange}
        ></textarea>
        {preview && (
          <div className="mt-4 relative w-40 h-40">
            <img
              src={preview}
              alt="Preview"
              className="rounded-lg object-cover w-full h-full"
            />
            <button
              type="button"
              onClick={() => {
                setPreview(null);
                setMedia(null);
                if (fileInputRef.current) fileInputRef.current.value = "";
              }}
              className="absolute top-1 right-1 bg-black bg-opacity-60 text-white rounded-full p-1 hover:bg-opacity-80 transition-opacity"
            >
              <X size={16} />
            </button>
          </div>
        )}
        <div className="flex justify-between items-center mt-3">
          <div className="flex gap-1 relative">
            <button
              type="button"
              onClick={() => fileInputRef.current.click()}
              className="p-2 text-gray-500 hover:bg-gray-200 rounded-full transition-colors"
              title="Add Image/Video"
            >
              <ImageIcon size={20} />
            </button>
            <button
              type="button"
              onClick={() => {
                setContent((prev) => prev + "@");
                textareaRef.current.focus();
              }}
              className="p-2 text-gray-500 hover:bg-gray-200 rounded-full transition-colors"
              title="Mention someone"
            >
              <AtSign size={20} />
            </button>
            <button
              type="button"
              onClick={() => setShowEmojis(!showEmojis)}
              className="p-2 text-gray-500 hover:bg-gray-200 rounded-full transition-colors"
              title="Add Emoji"
            >
              <Smile size={20} />
            </button>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              className="hidden"
              accept="image/*,video/*"
            />
            {showEmojis && (
              <div className="absolute bottom-12 bg-white shadow-lg rounded-lg p-2 flex flex-wrap gap-1 border z-10 w-48">
                {EMOJIS.map((emoji) => (
                  <span
                    key={emoji}
                    onClick={() => addEmoji(emoji)}
                    className="cursor-pointer p-1 text-2xl hover:bg-gray-200 rounded-md transition-colors"
                  >
                    {emoji}
                  </span>
                ))}
              </div>
            )}
          </div>
          <button
            type="submit"
            className="flex items-center gap-2 bg-green-600 text-white px-5 py-2 rounded-lg font-semibold hover:bg-green-700 transition-colors shadow-sm disabled:bg-gray-400"
            disabled={!content.trim() && !media}
          >
            <Send size={16} /> Post
          </button>
        </div>
      </form>
      {showMentions && (
        <UserMentionList query={mentionQuery} onSelect={handleMentionSelect} />
      )}
    </div>
  );
};

const CommentInput = ({
  postId,
  onCommentAdded,
  parentCommentId = null,
  onCancel,
  placeholder = "Write a comment...",
}) => {
  const { user } = useAuth();
  const [comment, setComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const textareaRef = useRef(null);

  useEffect(() => {
    textareaRef.current?.focus();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!comment.trim()) return;
    setIsSubmitting(true);
    try {
      await addCommentToPost(postId, {
        content: comment,
        parent_comment_id: parentCommentId,
      });
      setComment("");
      onCommentAdded();
      if (onCancel) onCancel();
    } catch (error) {
      console.error("Failed to add comment:", error);
      alert("Could not post comment.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex items-start gap-3 pt-4">
      <div className="w-9 h-9 bg-gray-200 text-gray-600 rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0">
        {user?.name?.charAt(0) || "U"}
      </div>
      <div className="flex-1">
        <textarea
          ref={textareaRef}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder={placeholder}
          className="w-full p-2 border bg-gray-50 rounded-lg focus:ring-2 focus:ring-green-300 focus:border-green-400 transition-colors text-sm"
          rows="2"
        />
        <div className="flex items-center gap-2 mt-2">
          <button
            type="submit"
            disabled={isSubmitting || !comment.trim()}
            className="bg-green-600 text-white px-4 py-1.5 rounded-md text-sm font-semibold hover:bg-green-700 disabled:bg-gray-400"
          >
            {isSubmitting ? "Posting..." : "Post"}
          </button>
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="bg-gray-200 text-gray-700 px-4 py-1.5 rounded-md text-sm font-semibold hover:bg-gray-300"
            >
              Cancel
            </button>
          )}
        </div>
      </div>
    </form>
  );
};

const Comment = ({ comment, postId, onCommentAdded, replies }) => {
  const [isReplying, setIsReplying] = useState(false);

  return (
    <div className="flex items-start gap-3 text-sm">
      <div className="w-9 h-9 bg-green-100 text-green-700 rounded-full flex items-center justify-center font-bold flex-shrink-0">
        {comment.author_name.charAt(0)}
      </div>
      <div className="flex-1">
        <div className="bg-gray-100 p-3 rounded-lg">
          <p className="font-semibold text-gray-800">{comment.author_name}</p>
          <p className="text-gray-700 whitespace-pre-wrap">{comment.content}</p>
        </div>
        <button
          onClick={() => setIsReplying(!isReplying)}
          className="mt-1 px-2 py-1 text-xs font-semibold text-gray-500 hover:text-green-600 flex items-center gap-1"
        >
          <CornerUpLeft size={12} /> Reply
        </button>

        {isReplying && (
          <CommentInput
            postId={postId}
            parentCommentId={comment.id}
            onCommentAdded={onCommentAdded}
            onCancel={() => setIsReplying(false)}
            placeholder={`Replying to ${comment.author_name}...`}
          />
        )}

        {replies && replies.length > 0 && (
          <div className="mt-4 space-y-4 pl-5 border-l-2 border-gray-200">
            {replies.map((reply) => (
              <Comment
                key={reply.id}
                comment={reply}
                postId={postId}
                onCommentAdded={onCommentAdded}
                replies={reply.replies}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const CommentSection = ({ postId }) => {
  const [comments, setComments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const nestComments = (commentList) => {
    const commentMap = {};
    const nestedComments = [];
    commentList.forEach((comment) => {
      commentMap[comment.id] = { ...comment, replies: [] };
    });
    commentList.forEach((comment) => {
      if (comment.parent_comment_id) {
        const parent = commentMap[comment.parent_comment_id];
        if (parent) {
          parent.replies.push(commentMap[comment.id]);
        }
      } else {
        nestedComments.push(commentMap[comment.id]);
      }
    });
    return nestedComments;
  };

  const loadComments = async () => {
    setIsLoading(true);
    try {
      const response = await fetchCommentsForPost(postId);
      const nested = nestComments(response.data || []);
      setComments(nested);
    } catch (error) {
      console.error("Failed to fetch comments", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadComments();
  }, [postId]);

  return (
    <div className="mt-4 pt-4 border-t border-gray-200">
      <CommentInput postId={postId} onCommentAdded={loadComments} />
      <div className="mt-4 space-y-4">
        {isLoading && (
          <p className="text-sm text-gray-500">Loading comments...</p>
        )}
        {!isLoading && comments.length === 0 && (
          <p className="text-sm text-gray-500">No comments yet.</p>
        )}
        {comments.map((comment) => (
          <Comment
            key={comment.id}
            comment={comment}
            postId={postId}
            onCommentAdded={loadComments}
            replies={comment.replies}
          />
        ))}
      </div>
    </div>
  );
};

const PostCard = ({ post, currentUserId, onUpdate }) => {
  const [isLiked, setIsLiked] = useState(post.liked_by_user);
  const [likeCount, setLikeCount] = useState(post.like_count);
  const [showOptions, setShowOptions] = useState(false);
  const [showComments, setShowComments] = useState(false);

  const handleLike = async () => {
    try {
      await togglePostLike(post.id);
      setIsLiked(!isLiked);
      setLikeCount((prev) => (isLiked ? prev - 1 : prev + 1));
    } catch (error) {
      console.error("Failed to like post", error);
    }
  };

  const handleDelete = async () => {
    if (window.confirm("Are you sure you want to delete this post?")) {
      try {
        await deletePost(post.id);
        onUpdate();
      } catch (error) {
        console.error("Failed to delete post", error);
      }
    }
  };

  return (
    <div className="bg-white shadow-md rounded-xl border border-gray-200 p-5 transition-shadow hover:shadow-lg">
      <div className="flex justify-between items-start">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 bg-green-100 text-green-700 rounded-full flex items-center justify-center font-bold text-lg">
            {post.author_name.charAt(0)}
          </div>
          <div>
            <p className="font-semibold text-gray-800">{post.author_name}</p>
            <p className="text-xs text-gray-500">
              {new Date(post.created_at).toLocaleString()}
            </p>
          </div>
        </div>
        {post.author_id === currentUserId && (
          <div className="relative">
            <button
              onClick={() => setShowOptions(!showOptions)}
              className="p-2 rounded-full text-gray-500 hover:bg-gray-100 hover:text-gray-800 transition-colors"
            >
              <MoreHorizontal size={20} />
            </button>
            {showOptions && (
              <div className="absolute right-0 mt-2 w-40 bg-white rounded-md shadow-lg border z-10">
                <button
                  onClick={handleDelete}
                  className="flex items-center gap-2 w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                >
                  <Trash2 size={16} /> Delete Post
                </button>
              </div>
            )}
          </div>
        )}
      </div>
      <div className="mt-4 space-y-4">
        {post.content && (
          <p className="text-gray-700 whitespace-pre-wrap">{post.content}</p>
        )}
        {post.media_url && (
          <div className="mt-4 bg-gray-100 overflow-hidden flex justify-center border rounded-lg">
            {post.media_type === "image" ? (
              <img
                src={`http://localhost:5550${post.media_url}`}
                alt="Post media"
                className="max-h-[500px] w-auto"
              />
            ) : (
              <video
                controls
                src={`http://localhost:5550${post.media_url}`}
                className="w-full max-h-[500px]"
              />
            )}
          </div>
        )}
      </div>
      <div className="mt-4 pt-3 border-t flex justify-between items-center text-sm text-gray-500">
        <div className="flex gap-2">
          <button
            onClick={handleLike}
            className={`flex items-center gap-2 py-2 px-3 rounded-md transition-colors ${
              isLiked
                ? "text-green-600 bg-green-50 font-semibold"
                : "hover:bg-gray-100"
            }`}
          >
            <LikeIcon size={18} /> Like
          </button>
          <button
            onClick={() => setShowComments(!showComments)}
            className={`flex items-center gap-2 py-2 px-3 rounded-md transition-colors ${
              showComments
                ? "text-green-600 bg-green-50 font-semibold"
                : "hover:bg-gray-100"
            }`}
          >
            <CommentIcon size={18} /> Comment
          </button>
        </div>
        <div className="flex items-center gap-3 text-xs">
          {likeCount > 0 && (
            <span>
              {likeCount} reaction{likeCount > 1 && "s"}
            </span>
          )}
          {post.comment_count > 0 && (
            <span>
              {post.comment_count} comment{post.comment_count > 1 && "s"}
            </span>
          )}
        </div>
      </div>
      <AnimatePresence>
        {showComments && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <CommentSection postId={post.id} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const CreatePoll = ({ onUpdate }) => {
  const [question, setQuestion] = useState("");
  const [options, setOptions] = useState(["", ""]);
  const [expiresAt, setExpiresAt] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [notifyAll, setNotifyAll] = useState(false);

  const handleOptionChange = (index, value) => {
    const newOptions = [...options];
    newOptions[index] = value;
    setOptions(newOptions);
  };
  const addOption = () => {
    if (options.length < 10) setOptions([...options, ""]);
  };
  const removeOption = (index) => {
    if (options.length > 2) {
      const newOptions = options.filter((_, i) => i !== index);
      setOptions(newOptions);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validOptions = options.filter((opt) => opt.trim() !== "");
    if (!question.trim() || validOptions.length < 2 || !expiresAt) {
      alert(
        "Please fill in the question, at least two options, and an expiry date."
      );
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
      alert("Poll created successfully!");
      onUpdate();
      setQuestion("");
      setOptions(["", ""]);
      setExpiresAt("");
      setIsAnonymous(false);
      setNotifyAll(false);
    } catch (error) {
      console.error("Failed to create poll:", error);
      alert("Could not create poll.");
    }
  };

  const isFormValid =
    question.trim() !== "" &&
    options.filter((opt) => opt.trim() !== "").length >= 2 &&
    expiresAt !== "";

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label
          htmlFor="poll-question"
          className="block text-sm font-semibold text-gray-700 mb-1"
        >
          Poll Question
        </label>
        <input
          id="poll-question"
          type="text"
          placeholder="What would you like to ask the team?"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          className="w-full p-3 border-2 border-gray-200 bg-gray-50 rounded-lg focus:ring-2 focus:ring-green-300 focus:border-green-400 transition"
        />
      </div>
      <div className="space-y-3">
        <label className="block text-sm font-semibold text-gray-700">
          Options
        </label>
        {options.map((option, index) => (
          <div key={index} className="flex items-center gap-2">
            <input
              type="text"
              placeholder={`Option ${index + 1}`}
              value={option}
              onChange={(e) => handleOptionChange(index, e.target.value)}
              className="flex-1 p-2 border-2 rounded-md bg-white focus:ring-1 focus:ring-green-300 focus:border-green-400"
            />
            {options.length > 2 && (
              <button
                type="button"
                onClick={() => removeOption(index)}
                className="text-red-500 p-2 hover:bg-red-100 rounded-full transition-colors"
              >
                <Trash2 size={18} />
              </button>
            )}
          </div>
        ))}
        <button
          type="button"
          onClick={addOption}
          className="flex items-center gap-2 text-sm text-green-600 font-semibold mt-2 px-3 py-1.5 rounded-md hover:bg-green-50 transition-colors"
        >
          <Plus size={16} /> Add Option
        </button>
      </div>
      <div>
        <label
          htmlFor="expiresAt"
          className="block text-sm font-semibold text-gray-700 mb-1"
        >
          Expiry Date & Time
        </label>
        <input
          type="datetime-local"
          id="expiresAt"
          value={expiresAt}
          onChange={(e) => setExpiresAt(e.target.value)}
          className="w-full p-2 border-2 rounded-md bg-white focus:ring-1 focus:ring-green-300 focus:border-green-400"
        />
      </div>
      <div className="space-y-4 pt-2">
        <label className="block text-sm font-semibold text-gray-700">
          Poll Settings
        </label>
        <label
          htmlFor="anonymous-toggle"
          className="flex items-center justify-between cursor-pointer"
        >
          <span className="flex items-center gap-2">
            <HelpCircle size={18} className="text-gray-500" />
            <span className="font-medium text-gray-800">Anonymous Poll</span>
          </span>
          <div className="relative">
            <input
              id="anonymous-toggle"
              type="checkbox"
              className="sr-only"
              checked={isAnonymous}
              onChange={() => setIsAnonymous(!isAnonymous)}
            />
            <div
              className={`block w-14 h-8 rounded-full transition ${
                isAnonymous ? "bg-green-600" : "bg-gray-200"
              }`}
            ></div>
            <div
              className={`dot absolute left-1 top-1 bg-white w-6 h-6 rounded-full transition transform ${
                isAnonymous ? "translate-x-6" : ""
              }`}
            ></div>
          </div>
        </label>
        <label
          htmlFor="notify-toggle"
          className="flex items-center justify-between cursor-pointer"
        >
          <span className="flex items-center gap-2">
            <Bell size={18} className="text-gray-500" />
            <span className="font-medium text-gray-800">
              Notify All Employees
            </span>
          </span>
          <div className="relative">
            <input
              id="notify-toggle"
              type="checkbox"
              className="sr-only"
              checked={notifyAll}
              onChange={() => setNotifyAll(!notifyAll)}
            />
            <div
              className={`block w-14 h-8 rounded-full transition ${
                notifyAll ? "bg-green-600" : "bg-gray-200"
              }`}
            ></div>
            <div
              className={`dot absolute left-1 top-1 bg-white w-6 h-6 rounded-full transition transform ${
                notifyAll ? "translate-x-6" : ""
              }`}
            ></div>
          </div>
        </label>
      </div>
      <div className="flex justify-end pt-2">
        <button
          type="submit"
          disabled={!isFormValid}
          className="flex items-center gap-2 bg-green-600 text-white px-5 py-2.5 rounded-lg font-semibold hover:bg-green-700 transition-colors shadow-sm disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
          <Send size={16} /> Create Poll
        </button>
      </div>
    </form>
  );
};

const PollCard = ({ poll, onUpdate }) => {
  const [selectedOption, setSelectedOption] = useState(null);
  const hasVoted = poll.user_vote !== null;

  const handleVote = async () => {
    if (!selectedOption) return;
    try {
      await voteOnPoll(poll.id, selectedOption);
      onUpdate();
    } catch (error) {
      alert(error.response?.data?.error || "Could not cast vote.");
    }
  };

  const totalVotes =
    poll.options.reduce((sum, opt) => sum + opt.vote_count, 0) || 0;

  return (
    <div className="bg-white rounded-xl shadow-md border border-gray-200 p-5 space-y-4">
      <h3 className="font-bold text-lg text-gray-800">{poll.question}</h3>
      <div className="space-y-3">
        {poll.options.map((option) => {
          const votePercentage =
            totalVotes > 0 ? (option.vote_count / totalVotes) * 100 : 0;
          const isUserVote = poll.user_vote === option.id;
          return (
            <div key={option.id}>
              {hasVoted ? (
                <div className="relative w-full bg-gray-100 rounded-lg h-10 overflow-hidden border">
                  <motion.div
                    className={`absolute top-0 left-0 h-full rounded-lg ${
                      isUserVote ? "bg-green-400" : "bg-green-200"
                    }`}
                    initial={{ width: 0 }}
                    animate={{ width: `${votePercentage}%` }}
                    transition={{ duration: 0.5, ease: "easeInOut" }}
                  />
                  <div className="absolute inset-0 flex items-center justify-between px-3 text-sm font-medium z-10">
                    <span
                      className={`flex items-center gap-2 ${
                        isUserVote ? "text-white" : "text-gray-800"
                      }`}
                    >
                      {isUserVote && <CheckCircle2 size={16} />} {option.text}
                    </span>
                    <span
                      className={`${
                        isUserVote ? "text-white" : "text-gray-600"
                      }`}
                    >
                      {votePercentage.toFixed(0)}%
                    </span>
                  </div>
                </div>
              ) : (
                <button
                  onClick={() => setSelectedOption(option.id)}
                  className={`w-full text-left p-3 border-2 rounded-lg transition-all transform hover:scale-[1.02] ${
                    selectedOption === option.id
                      ? "border-green-500 bg-green-50 ring-2 ring-green-200"
                      : "border-gray-300 bg-white hover:border-green-400"
                  }`}
                >
                  {option.text}
                </button>
              )}
            </div>
          );
        })}
      </div>
      {!hasVoted && (
        <div className="pt-2 flex justify-end">
          <button
            onClick={handleVote}
            disabled={!selectedOption}
            className="bg-green-500 text-white px-6 py-2 rounded-lg font-semibold hover:bg-green-600 disabled:bg-gray-400 transition-colors"
          >
            Vote
          </button>
        </div>
      )}
      <p className="text-xs text-gray-500 pt-2 border-t text-center">
        {totalVotes} vote{totalVotes !== 1 && "s"} · Poll ends:{" "}
        {new Date(poll.expires_at).toLocaleDateString()}
      </p>
    </div>
  );
};

const CreatePraise = ({ onUpdate }) => {
  const [selectedUser, setSelectedUser] = useState(null);
  const [selectedBadge, setSelectedBadge] = useState(null);
  const [message, setMessage] = useState("");

  const loadUserOptions = async (inputValue) => {
    if (inputValue.length < 2) return [];
    const response = await searchUsers(inputValue);
    return response.data.map((user) => ({
      value: user.Emp_id,
      label: user.label,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedUser || !selectedBadge)
      return alert("Please select an employee and a badge.");
    try {
      await createPraise({
        praised_emp_id: selectedUser.value,
        badge: selectedBadge.value,
        message,
      });
      alert("Praise sent successfully!");
      onUpdate();
      setSelectedUser(null);
      setSelectedBadge(null);
      setMessage("");
    } catch (error) {
      alert("Failed to send praise.");
    }
  };

  const formatOptionLabel = ({ label }) => (
    <div className="flex items-center">
      <div className="w-8 h-8 rounded-full bg-gray-200 mr-3 flex items-center justify-center font-bold text-sm text-gray-600">
        {label
          .split(" ")
          .map((n) => n[0])
          .join("")}
      </div>
      <div>
        <div className="font-semibold">{label}</div>
      </div>
    </div>
  );

  const isFormValid = selectedUser && selectedBadge;

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <div>
        <label className="font-semibold text-gray-800 mb-2 block">
          <span className="text-green-600 font-bold">1.</span> Who do you want
          to praise?
        </label>
        <Select
          value={selectedUser}
          onChange={setSelectedUser}
          loadOptions={loadUserOptions}
          isAsync
          cacheOptions
          defaultOptions
          placeholder="Search for an employee by name..."
          formatOptionLabel={formatOptionLabel}
          styles={{
            control: (base) => ({
              ...base,
              padding: "0.3rem",
              borderWidth: "2px",
              borderColor: "#e5e7eb",
              backgroundColor: "#f9fafb",
              "&:hover": { borderColor: "#86efac" },
            }),
          }}
        />
      </div>
      <div>
        <label className="font-semibold text-gray-800 mb-2 block">
          <span className="text-green-600 font-bold">2.</span> Choose a badge
        </label>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {BADGES.map((badge) => (
            <button
              type="button"
              key={badge.value}
              onClick={() => setSelectedBadge(badge)}
              className={`flex flex-col items-center justify-center gap-2 p-4 rounded-xl border-2 transition-all transform hover:-translate-y-1 hover:shadow-lg ${
                selectedBadge?.value === badge.value
                  ? `border-green-500 ring-4 ring-green-100 bg-white`
                  : "border-gray-200 bg-gray-50 hover:border-green-300"
              }`}
            >
              <div
                className={`w-14 h-14 rounded-full flex items-center justify-center bg-gradient-to-br ${badge.from} ${badge.to} text-white shadow-md`}
              >
                {React.cloneElement(badge.icon, { size: 28 })}
              </div>
              <span className="text-sm text-center font-semibold text-gray-700">
                {badge.label}
              </span>
            </button>
          ))}
        </div>
      </div>
      <div>
        <label className="font-semibold text-gray-800 mb-2 block">
          <span className="text-green-600 font-bold">3.</span> Add a message
          (Optional)
        </label>
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Why are they getting this praise? Share the details!"
          className="w-full p-3 border-2 border-gray-200 bg-gray-50 rounded-lg focus:ring-2 focus:ring-green-300 focus:border-green-400 transition"
          rows="3"
        />
      </div>
      <div className="flex justify-end pt-2">
        <button
          type="submit"
          disabled={!isFormValid}
          className="flex items-center gap-2 bg-green-600 text-white px-6 py-2.5 rounded-lg font-semibold hover:bg-green-700 transition-colors shadow-sm disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
          <Send size={16} /> Send Praise
        </button>
      </div>
    </form>
  );
};

// #endregion

const HomePage = () => {
  const [activeTab, setActiveTab] = useState("post");
  const [postText, setPostText] = useState("");
  const [posts, setPosts] = useState([]);
  const [polls, setPolls] = useState([]);
  const [praises, setPraises] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [loadingFeed, setLoadingFeed] = useState(true);

  // Holiday State (UNCHANGED)
  const [holidays, setHolidays] = useState([]);
  const [holidayLoading, setHolidayLoading] = useState(true);
  const [currentHolidayIndex, setCurrentHolidayIndex] = useState(0);

  const { user, isAdmin, isHR, isEmployee } = useAuth();
  const navigate = useNavigate();

  // Celebrations (UNCHANGED)
  const [celebrationTab, setCelebrationTab] = useState("birthdays");
  const [todayBirthdays, setTodayBirthdays] = useState([]);
  const [upcomingBirthdays, setUpcomingBirthdays] = useState([]);
  const [todayAnniversaries, setTodayAnniversaries] = useState([]);
  const [upcomingAnniversaries, setUpcomingAnniversaries] = useState([]);
  const [newJoinees, setNewJoinees] = useState([]);
  const [recentJoinees, setRecentJoinees] = useState([]);

  // On Leave Today (UNCHANGED)
  const [onLeaveToday, setOnLeaveToday] = useState([]);
  const [leaveLoading, setLeaveLoading] = useState(true);
  const [currentLeaveIndex, setCurrentLeaveIndex] = useState(0);

  // Hover card (UNCHANGED)
  const [hoveredEmployee, setHoveredEmployee] = useState(null);
  const [hoverPosition, setHoverPosition] = useState({ x: 0, y: 0 });

 const handleEmployeeClick = (person, wishType, event) => {
   // Extract ID from multiple possible field names
   const empId = person.emp_id || person.id || person.Emp_id || person.empId;

   console.log("👆 Employee clicked:", {
     empId,
     wishType,
     personObject: person,
     availableFields: Object.keys(person),
   });

   const rect = event.currentTarget.getBoundingClientRect();
   setHoverPosition({ x: rect.right + 10, y: rect.top });

   // Pass the employee ID ensuring it's a string for consistent comparison
   setHoveredEmployee({ empId: String(empId).trim(), wishType });
 };
  // HOLIDAY FETCH FUNCTION (UNCHANGED)
  const fetchHolidays = async () => {
    try {
      setHolidayLoading(true);
      const res = await axios.get("http://localhost:5550/api/holidays");
      
      const sortedHolidays = (res.data || []).sort(
        (a, b) => new Date(a.date) - new Date(b.date)
      );

      setHolidays(sortedHolidays);

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const nextHolidayIndex = sortedHolidays.findIndex(
        (h) => new Date(h.date + 'T00:00:00') >= today
      );
      
      if (nextHolidayIndex !== -1) {
        setCurrentHolidayIndex(nextHolidayIndex);
      } else if (sortedHolidays.length > 0) {
        setCurrentHolidayIndex(sortedHolidays.length - 1);
      } else {
        setCurrentHolidayIndex(0);
      }
    } catch (err) {
      console.error("Error fetching holidays:", err);
      setHolidays([]);
    } finally {
      setHolidayLoading(false);
    }
  };

  // Filter Holidays for the prominent display (UNCHANGED LOGIC)
  const today = useMemo(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }, []);

  const todayHolidays = useMemo(() => {
    return holidays.filter(h => {
      const holidayDate = new Date(h.date + 'T00:00:00');
      holidayDate.setHours(0, 0, 0, 0);
      return holidayDate.getTime() === today.getTime();
    });
  }, [holidays, today]);

  const upcomingHolidays = useMemo(() => {
    return holidays.filter(h => {
      const holidayDate = new Date(h.date + 'T00:00:00');
      holidayDate.setHours(0, 0, 0, 0);
      return holidayDate.getTime() > today.getTime();
    }).slice(0, 2); 
  }, [holidays, today]);


  // Navigation Handlers (UNCHANGED)
  const handlePrevHoliday = () => {
    setCurrentHolidayIndex((prev) => Math.max(0, prev - 1));
  };

  const handleNextHoliday = () => {
    setCurrentHolidayIndex((prev) => Math.min(holidays.length - 1, prev + 1));
  };
  
  const currentHoliday = holidays.length > 0 ? holidays[currentHolidayIndex] : null;

  // Function to determine holiday status (NEW HELPER)
  const getHolidayStatus = (dateString) => {
    if (!dateString) return 'upcoming';
    const holidayDate = new Date(dateString + 'T00:00:00');
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    holidayDate.setHours(0, 0, 0, 0);

    if (holidayDate.getTime() === now.getTime()) return 'today';
    if (holidayDate.getTime() > now.getTime()) return 'upcoming';
    return 'past';
  };

  // Fetch all data functions (UNCHANGED)
  useEffect(() => {
    const fetchOnLeaveToday = async () => {
      try {
        setLeaveLoading(true);
        const res = await axios.get(
          "http://localhost:5550/api/leave/on-leave-today"
        );
        if (res.data?.success) {
          setOnLeaveToday(res.data.data || []);
          setCurrentLeaveIndex(0);
        } else {
          setOnLeaveToday([]);
        }
      } catch (e) {
        console.error("Error fetching employees on leave:", e);
        setOnLeaveToday([]);
      } finally {
        setLeaveLoading(false);
      }
    };
    fetchOnLeaveToday();
    const interval = setInterval(fetchOnLeaveToday, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const fetchCelebrations = async () => {
      try {
        const [
          todayBirthdaysRes,
          upcomingBirthdaysRes,
          todayAnniversariesRes,
          upcomingAnniversariesRes,
          newJoineesRes,
          recentJoineesRes,
        ] = await Promise.all([
          axios.get(
            "http://localhost:5550/api/Add_Employee/celebrations/today-birthdays"
          ),
          axios.get(
            "http://localhost:5550/api/Add_Employee/celebrations/upcoming-birthdays"
          ),
          axios.get(
            "http://localhost:5550/api/Add_Employee/job-details/today-anniversaries"
          ),
          axios.get(
            "http://localhost:5550/api/Add_Employee/job-details/upcoming-anniversaries"
          ),
          axios.get(
            "http://localhost:5550/api/Add_Employee/job-details/new-joinees"
          ),
          axios.get(
            "http://localhost:5550/api/Add_Employee/job-details/recent-joinees"
          ),
        ]);

        setTodayBirthdays(todayBirthdaysRes.data.data || []);
        setUpcomingBirthdays(upcomingBirthdaysRes.data.data || []);
        setTodayAnniversaries(todayAnniversariesRes.data.data || []);
        setUpcomingAnniversaries(upcomingAnniversariesRes.data.data || []);
        setNewJoinees(newJoineesRes.data.data || []);
        setRecentJoinees(recentJoineesRes.data.data || []);
      } catch (error) {
        console.error("Error fetching celebrations:", error);
      }
    };
    fetchCelebrations();
  }, []);

  const fetchData = async () => {
    setLoadingFeed(true);
    try {
      const [postsRes, pollsRes, praisesRes] = await Promise.all([
        fetchPosts(),
        fetchPolls(),
        fetchPraises().catch((err) => ({ data: [] })),
      ]);
      setPosts(postsRes.data || []);
      setPolls(pollsRes.data || []);
      setPraises(praisesRes.data || []);
    } catch (error) {
      console.error("Failed to fetch feed data", error);
    } finally {
      setLoadingFeed(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchData();
      fetchHolidays();
    }
  }, [user]);

  // Posts & announcements (UNCHANGED)
  const handleAddPost = () => {
    if (postText.trim() === "") return;
    setPosts([
      { type: activeTab, content: postText, time: new Date().toLocaleString() },
      ...posts,
    ]);
    setPostText("");
  };

  const handleAddAnnouncement = () => {
    const newAnnouncement = window.prompt("Enter new announcement:");
    if (newAnnouncement) {
      setAnnouncements([
        { text: newAnnouncement, time: new Date().toLocaleString() },
        ...announcements,
      ]);
    }
  };

  // Empty celebration state (UNCHANGED)
  const EmptyCelebration = ({ message, type }) => {
    const iconMap = { cake: "🎂", gift: "🎁", joinee: "🎉", leave: "🏖️", holiday: "🗓️" };
    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center py-8"
      >
        <div className="text-4xl opacity-50">{iconMap[type]}</div>
        <p className="mt-4 text-sm text-gray-500">{message}</p>
      </motion.div>
    );
  };

  const renderActiveTabContent = () => (
    <AnimatePresence mode="wait">
      <motion.div
        key={activeTab}
        initial={{ y: 10, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: -10, opacity: 0 }}
        transition={{ duration: 0.2 }}
      >
        {activeTab === "post" && <CreatePost onUpdate={fetchData} />}
        {activeTab === "poll" && <CreatePoll onUpdate={fetchData} />}
        {activeTab === "praise" && <CreatePraise onUpdate={fetchData} />}
      </motion.div>
    </AnimatePresence>
  );

  const renderFeed = () => {
    if (loadingFeed) {
      return <p className="text-center text-gray-500 py-8">Loading feed...</p>;
    }
    switch (activeTab) {
      case "post":
        const sortedPosts = [...posts].sort(
          (a, b) => new Date(b.created_at) - new Date(a.created_at)
        );
        return sortedPosts.length > 0 ? (
          sortedPosts.map((post) => (
            <PostCard
              key={`post-${post.id}`}
              post={post}
              currentUserId={user.id}
              onUpdate={fetchData}
            />
          ))
        ) : (
          <p className="text-gray-500 text-center py-8">
            No posts to show yet. Be the first!
          </p>
        );
      case "poll":
        const sortedPolls = [...polls].sort(
          (a, b) => new Date(b.created_at) - new Date(a.created_at)
        );
        return sortedPolls.length > 0 ? (
          sortedPolls.map((poll) => (
            <PollCard
              key={`poll-${poll.id}`}
              poll={poll}
              onUpdate={fetchData}
            />
          ))
        ) : (
          <p className="text-gray-500 text-center py-8">
            No active polls right now.
          </p>
        );
      case "praise":
        const sortedPraises = [...praises].sort(
          (a, b) => new Date(b.created_at) - new Date(a.created_at)
        );
        return sortedPraises.length > 0 ? (
          sortedPraises.map((praise) => (
            <PraiseCard key={`praise-${praise.id}`} praise={praise} />
          ))
        ) : (
          <p className="text-gray-500 text-center py-8">
            No praises have been given yet.
          </p>
        );
      default:
        return null;
    }
  };


  if (!user) {
    return (
      <div className="flex h-screen bg-gray-100">
        <Sidebar />
        <main className="flex-1">
          <Header />
          <div className="flex justify-center items-center h-full">
            <div className="text-xl">Loading user data...</div>
          </div>
        </main>
      </div>
    );
  }

  const currentEmployeeOnLeave =
    onLeaveToday.length > 0 ? onLeaveToday[currentLeaveIndex] : null;

  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar />
      <main className="flex-1 overflow-y-auto">
        <Header />

        {/* Welcome */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: -20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{
            duration: 0.6,

            ease: "easeOut",
          }}
          whileHover={{ scale: 1.02 }}
          className="relative overflow-hidden bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-600 shadow-lg rounded-2xl p-8 m-6 text-white"
        >
          {/* Background Animation Glow */}
          <motion.div
            className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.2),transparent)]"
            animate={{
              backgroundPosition: ["0% 0%", "100% 100%", "0% 0%"],
            }}
            transition={{
              repeat: Infinity,

              duration: 8,

              ease: "linear",
            }}
          />

          {/* Content */}
          <div className="relative z-10">
            <h1 className="text-3xl font-extrabold drop-shadow-md">
              👋 Welcome back,{" "}
              <span className="text-yellow-300">{user.name}</span>!
            </h1>
            <p className="text-lg mt-2 text-gray-100 font-medium">
              {isAdmin() && (
                <span>
                  Admin Dashboard — Manage HRs, employees & system settings
                </span>
              )}

              {isHR() && (
                <span>HR Dashboard — Manage employees & view reports</span>
              )}

              {!isAdmin() && !isHR() && (
                <span>
                  Employee Dashboard — View your tasks and announcements
                </span>
              )}
            </p>
          </div>
        </motion.div>

        <div className="grid grid-cols-3 gap-6 mt-4 ml-8 mr-8 pb-8">
          {/* LEFT */}
          <div className="col-span-1 space-y-6">
            {/* Quick Actions */}
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white shadow rounded-lg p-4"
            >
              <h3 className="font-semibold mb-3">Quick Actions</h3>
              {isAdmin() && (
                <div className="space-y-2">
                  <button
                    onClick={() => navigate("/register")}
                    className="w-full bg-blue-500 text-white px-3 py-2 rounded text-sm hover:bg-blue-600 transition transform hover:scale-105"
                  >
                    Register HR
                  </button>
                  <button
                    onClick={() => navigate("/basic-details")}
                    className="w-full bg-green-500 text-white px-3 py-2 rounded text-sm hover:bg-green-600 transition transform hover:scale-105"
                  >
                    Add Employee
                  </button>
                  <button
                    onClick={() => navigate("/profile")}
                    className="w-full bg-purple-500 text-white px-3 py-2 rounded text-sm hover:bg-purple-600 transition transform hover:scale-105"
                  >
                    View All Profiles
                  </button>
                </div>
              )}
              {isHR() && (
                <div className="space-y-2">
                  <button
                    onClick={() => navigate("/basic-details")}
                    className="w-full bg-green-500 text-white px-3 py-2 rounded text-sm hover:bg-green-600 transition transform hover:scale-105"
                  >
                    Add Employee
                  </button>
                  <button
                    onClick={() => navigate("/profile")}
                    className="w-full bg-purple-500 text-white px-3 py-2 rounded text-sm hover:bg-purple-600 transition transform hover:scale-105"
                  >
                    View Employee Profiles
                  </button>
                </div>
              )}
            </motion.div>

            {/* System Overview */}
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white shadow rounded-lg p-4"
            >
              <h3 className="font-semibold mb-3">System Overview</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>Your Role:</span>
                  <span
                    className={`px-2 py-1 rounded text-xs ${
                      isAdmin()
                        ? "bg-red-100 text-red-800"
                        : "bg-blue-100 text-blue-800"
                    }`}
                  >
                    {user.role?.toUpperCase()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>User ID:</span>
                  <span className="font-mono">{user.id}</span>
                </div>
              </div>
            </motion.div>

            {/* ✅ REVAMPED: Holidays Section */}
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white shadow-2xl rounded-lg p-4 space-y-3 overflow-hidden"
            >
              <h3 className="font-bold text-lg flex items-center gap-2 text-gray-800">
                <Calendar className="text-indigo-600" size={20} /> Company
                Holidays
              </h3>

              {holidayLoading ? (
                <div className="text-center py-4">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-500 mx-auto" />
                  <p className="text-sm text-gray-500 mt-2">
                    Loading Holidays...
                  </p>
                </div>
              ) : holidays.length === 0 ? (
                <EmptyCelebration message="No holidays found." type="holiday" />
              ) : (
                <div className="space-y-4">
                  {/* Today's Holidays Callout */}
                  {todayHolidays.length > 0 && (
                    <motion.div
                      initial={{ scale: 0.9, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ type: "spring", stiffness: 100 }}
                      className="p-3 bg-red-50 border border-red-300 rounded-xl shadow-md"
                    >
                      <p className="text-sm font-extrabold text-red-800 mb-1 flex items-center gap-1">
                        <span className="text-lg">🥳</span> Holiday Today!
                      </p>
                      {todayHolidays.map((h, index) => (
                        <p
                          key={index}
                          className="text-xs font-medium text-red-700"
                        >
                          {h.name} ({h.floater ? "Floating" : "Non-Floating"})
                        </p>
                      ))}
                    </motion.div>
                  )}

                  {/* Next Upcoming Holidays Callout */}
                  {upcomingHolidays.length > 0 && (
                    <motion.div
                      initial={{ x: -20, opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                      transition={{ duration: 0.5 }}
                      className="p-3 bg-indigo-50 border border-indigo-200 rounded-xl shadow-inner"
                    >
                      <p className="text-sm font-bold text-indigo-800 mb-1 flex items-center gap-1">
                        <span className="text-lg">🗓️</span> Next Holiday
                      </p>
                      <p className="text-xs text-indigo-700 font-semibold">
                        {upcomingHolidays[0].name}:{" "}
                        {formatDateForDisplay(upcomingHolidays[0].date)}
                      </p>
                    </motion.div>
                  )}

                  {/* Paginated Holiday View - Impressive Design */}
                  {currentHoliday &&
                    (() => {
                      const visuals = getHolidayVisuals(currentHoliday.name);
                      const status = getHolidayStatus(currentHoliday.date);

                      let statusText, statusBadgeColor, statusIndicatorColor;
                      if (status === "today") {
                        statusText = "TODAY!";
                        statusBadgeColor = "bg-red-500";
                        statusIndicatorColor = "text-red-500";
                      } else if (status === "upcoming") {
                        statusText = "UPCOMING";
                        statusBadgeColor = "bg-green-500";
                        statusIndicatorColor = "text-green-500";
                      } else {
                        statusText = "PAST";
                        statusBadgeColor = "bg-gray-500";
                        statusIndicatorColor = "text-gray-500";
                      }

                      return (
                        <motion.div
                          key={currentHoliday.id}
                          initial={{ opacity: 0, scale: 0.95 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.95 }}
                          transition={{ duration: 0.3 }}
                          className={`relative p-5 rounded-xl text-white shadow-xl overflow-hidden bg-gradient-to-br ${visuals.bg} border-2 border-white`}
                          style={{ minHeight: "150px" }}
                        >
                          {/* Background Image/GIF */}
                          <div
                            className="absolute inset-0 opacity-20 bg-cover bg-center"
                            style={{ backgroundImage: `url(${visuals.img})` }}
                          />

                          {/* Content */}
                          <div className="relative z-10">
                            <div className="flex justify-between items-start">
                              <motion.p
                                className="text-3xl font-extrabold"
                                initial={{ x: -10, opacity: 0 }}
                                animate={{ x: 0, opacity: 1 }}
                                transition={{ delay: 0.1 }}
                              >
                                {visuals.emoji}
                              </motion.p>
                              <span
                                className={`px-3 py-1 text-xs font-bold rounded-full text-white shadow-lg ${statusBadgeColor}`}
                              >
                                {statusText}
                              </span>
                            </div>

                            <motion.p
                              className="text-xl font-bold mt-2 truncate"
                              initial={{ y: 10, opacity: 0 }}
                              animate={{ y: 0, opacity: 1 }}
                              transition={{ delay: 0.2 }}
                            >
                              {currentHoliday.name}
                            </motion.p>

                            <motion.p
                              className="text-sm font-light mt-1"
                              initial={{ y: 10, opacity: 0 }}
                              animate={{ y: 0, opacity: 1 }}
                              transition={{ delay: 0.3 }}
                            >
                              {formatDateForDisplay(currentHoliday.date)}
                            </motion.p>

                            <motion.p
                              className="text-xs font-semibold mt-3 p-1 bg-white/20 rounded inline-block"
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              transition={{ delay: 0.4 }}
                            >
                              {currentHoliday.floater
                                ? "Floating Leave"
                                : "Non-Floating Leave"}
                            </motion.p>
                          </div>
                        </motion.div>
                      );
                    })()}

                  {/* Navigation Bar */}
                  <div className="flex justify-between items-center px-2">
                    <button
                      onClick={handlePrevHoliday}
                      disabled={currentHolidayIndex === 0}
                      className="p-2 text-gray-700 hover:bg-gray-200 rounded-full disabled:opacity-50 disabled:cursor-not-allowed transition"
                      title="Previous Holiday"
                    >
                      <ChevronLeft size={20} />
                    </button>

                    <span className="text-sm font-mono text-gray-600">
                      {holidays.length > 0
                        ? `${currentHolidayIndex + 1} / ${holidays.length}`
                        : "No Data"}
                    </span>

                    <button
                      onClick={handleNextHoliday}
                      disabled={currentHolidayIndex === holidays.length - 1}
                      className="p-2 text-gray-700 hover:bg-gray-200 rounded-full disabled:opacity-50 disabled:cursor-not-allowed transition"
                      title="Next Holiday"
                    >
                      <ChevronRight size={20} />
                    </button>
                  </div>
                </div>
              )}

              <button
                onClick={() => navigate("/holidays")}
                className="mt-1 w-full bg-indigo-500 text-white font-semibold px-3 py-2 rounded-lg text-sm hover:bg-indigo-600 transition"
              >
                View Full Calendar
              </button>
            </motion.div>
            {/* End REVAMPED Holidays Section */}

            {/* On Leave Today */}
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white shadow rounded-lg p-4"
            >
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold">On Leave Today</h3>
                {onLeaveToday.length > 0 && (
                  <span className="bg-orange-100 text-orange-800 text-xs font-medium px-2 py-1 rounded-full">
                    {onLeaveToday.length}
                  </span>
                )}
              </div>

              {leaveLoading ? (
                <div className="text-center py-4">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-500 mx-auto" />
                  <p className="text-sm text-gray-500 mt-2">Loading...</p>
                </div>
              ) : onLeaveToday.length === 0 ? (
                <EmptyCelebration
                  message="Everyone is working today! No one is on leave."
                  type="leave"
                />
              ) : (
                <div>
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={currentEmployeeOnLeave.id}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      transition={{ duration: 0.2 }}
                      className="flex items-center space-x-3 p-3 bg-orange-50 rounded-lg border border-orange-200"
                    >
                      {currentEmployeeOnLeave.imageUrl ? (
                        <img
                          src={currentEmployeeOnLeave.imageUrl}
                          alt={currentEmployeeOnLeave.name}
                          className="w-12 h-12 rounded-full object-cover"
                        />
                      ) : (
                        <div
                          className={`w-12 h-12 rounded-full flex items-center justify-center text-white font-bold ${
                            currentEmployeeOnLeave.colorClass || "bg-gray-400"
                          }`}
                        >
                          {currentEmployeeOnLeave.initials}
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">
                          {currentEmployeeOnLeave.name}
                        </p>
                        <p className="text-xs text-gray-500">
                          {currentEmployeeOnLeave.Department || "N/A"}
                        </p>
                        <div className="flex items-center space-x-1 mt-1">
                          <span className="text-xs font-semibold text-red-700 px-2 py-0.5 rounded bg-red-100">
                            Absent Today
                          </span>
                        </div>
                      </div>
                      <div className="text-right text-xs text-gray-500">
                        <p>{currentEmployeeOnLeave.fromDate}</p>
                        <p className="text-gray-400">to</p>
                        <p>{currentEmployeeOnLeave.toDate}</p>
                      </div>
                    </motion.div>
                  </AnimatePresence>

                  {onLeaveToday.length > 1 && (
                    <div className="flex justify-between items-center mt-4">
                      <button
                        onClick={() =>
                          setCurrentLeaveIndex((prev) => Math.max(0, prev - 1))
                        }
                        disabled={currentLeaveIndex === 0}
                        className="px-3 py-1 bg-gray-200 text-gray-700 rounded text-sm hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed transition"
                      >
                        &larr; Prev
                      </button>
                      <span className="text-sm font-mono text-gray-600">
                        {currentLeaveIndex + 1} / {onLeaveToday.length}
                      </span>
                      <button
                        onClick={() =>
                          setCurrentLeaveIndex((prev) =>
                            Math.min(onLeaveToday.length - 1, prev + 1)
                          )
                        }
                        disabled={currentLeaveIndex === onLeaveToday.length - 1}
                        className="px-3 py-1 bg-gray-200 text-gray-700 rounded text-sm hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed transition"
                      >
                        Next &rarr;
                      </button>
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          </div>

          {/* RIGHT */}
          <div className="col-span-2 space-y-6">
            {/* Company Switch */}
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex space-x-2"
            >
              <button className="px-4 py-2 bg-green-100 text-green-800 rounded border border-green-600">
                S2Integrators Private Limited
              </button>
              <button className="px-4 py-2 bg-gray-100 text-gray-700 rounded border">
                SAP
              </button>
            </motion.div>

            {/* Post / Poll / Praise */}
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white shadow rounded-lg p-4"
            >
              <div className="flex space-x-6 border-b pb-2">
                {[
                  {
                    id: "post",
                    label: "Post",
                    icon: <MessageSquare size={18} />,
                  },
                  { id: "poll", label: "Poll", icon: <BarChart2 size={18} /> },
                  { id: "praise", label: "Praise", icon: <Star size={18} /> },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-2 cursor-pointer ${
                      activeTab === tab.id
                        ? "text-green-700 font-medium"
                        : "text-gray-600"
                    }`}
                  >
                    {tab.icon}
                    {tab.label}
                  </button>
                ))}
              </div>
              <div className="mt-4">{renderActiveTabContent()}</div>
            </motion.div>

            {/* Announcements */}
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white shadow rounded-lg p-4"
            >
              <div className="flex justify-between items-center border-b pb-2">
                <h3 className="font-semibold">Announcements</h3>
                <motion.button
                  whileHover={{ rotate: 90, scale: 1.1 }}
                  onClick={handleAddAnnouncement}
                  className="bg-green-500 text-white px-3 py-1 rounded-full"
                >
                  +
                </motion.button>
              </div>
              <AnimatePresence>
                {announcements.length === 0 ? (
                  <p className="text-gray-500 mt-3">No announcements</p>
                ) : (
                  <ul className="mt-3 space-y-2">
                    {announcements.map((a, index) => (
                      <motion.li
                        key={index}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 20 }}
                        className="p-2 border rounded"
                      >
                        <p>{a.text}</p>
                        <span className="text-xs text-gray-500">{a.time}</span>
                      </motion.li>
                    ))}
                  </ul>
                )}
              </AnimatePresence>
            </motion.div>

            {/* Celebrations */}
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white shadow rounded-lg"
            >
              <div className="px-4 pt-2">
                <div className="flex space-x-8 border-b text-sm">
                  <button
                    onClick={() => setCelebrationTab("birthdays")}
                    className={`flex items-center space-x-2 py-2 border-b-2 ${
                      celebrationTab === "birthdays"
                        ? "border-green-600 text-gray-800"
                        : "border-transparent text-gray-500"
                    }`}
                  >
                    <span>🎂</span>
                    <span>{todayBirthdays.length} Birthdays</span>
                  </button>
                  <button
                    onClick={() => setCelebrationTab("anniversaries")}
                    className={`flex items-center space-x-2 py-2 border-b-2 ${
                      celebrationTab === "anniversaries"
                        ? "border-green-600 text-gray-800"
                        : "border-transparent text-gray-500"
                    }`}
                  >
                    <span>🎉</span>
                    <span>{todayAnniversaries.length} Work Anniversaries</span>
                  </button>
                  <button
                    onClick={() => setCelebrationTab("joinees")}
                    className={`flex items-center space-x-2 py-2 border-b-2 ${
                      celebrationTab === "joinees"
                        ? "border-green-600 text-gray-800"
                        : "border-transparent text-gray-500"
                    }`}
                  >
                    <span>👥</span>
                    <span>{newJoinees.length} New joinees</span>
                  </button>
                </div>
              </div>

              <div className="p-4">
                <AnimatePresence mode="wait">
                  {/* Birthdays */}
                  {celebrationTab === "birthdays" && (
                    <motion.div
                      key="birthdays"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                    >
                      <h4 className="text-md font-semibold text-gray-700">
                        Birthdays today
                      </h4>
                      {todayBirthdays.length === 0 ? (
                        <EmptyCelebration
                          message="No birthdays today."
                          type="cake"
                        />
                      ) : (
                        <div className="flex space-x-6 overflow-x-auto p-2 mt-2">
                          {todayBirthdays.map((person, index) => (
                            <motion.div
                              key={index}
                              whileHover={{ scale: 1.07 }}
                              onClick={(e) =>
                                handleEmployeeClick(
                                  person, // ✅ Pass entire person object
                                  "birthday",
                                  e
                                )
                              }
                              onKeyDown={(e) => {
                                if (e.key === "Enter")
                                  handleEmployeeClick(
                                    person.emp_id || person.id,
                                    "birthday",
                                    e
                                  );
                              }}
                              role="button"
                              tabIndex={0}
                              className="flex-shrink-0 flex flex-col items-center text-center w-20 cursor-pointer"
                            >
                              {person.imageUrl ? (
                                <img
                                  src={person.imageUrl}
                                  alt={person.name}
                                  className="w-14 h-14 rounded-full object-cover"
                                />
                              ) : (
                                <div
                                  className={`w-14 h-14 rounded-full flex items-center justify-center text-white font-bold text-xl ${person.colorClass}`}
                                >
                                  {person.initials || person.name[0]}
                                </div>
                              )}
                              <p className="mt-2 text-sm text-gray-800 truncate w-full">
                                {person.name}
                              </p>
                              <p className="text-xs text-gray-500">
                                {person.date}
                              </p>
                            </motion.div>
                          ))}
                        </div>
                      )}

                      <h4 className="text-md font-semibold text-gray-700 mt-4">
                        Upcoming Birthdays
                      </h4>
                      {upcomingBirthdays.length === 0 ? (
                        <EmptyCelebration
                          message="No upcoming birthdays."
                          type="cake"
                        />
                      ) : (
                        <div className="flex space-x-6 overflow-x-auto p-2 mt-2">
                          {upcomingBirthdays.map((person, index) => (
                            <motion.div
                              key={index}
                              whileHover={{ scale: 1.07 }}
                              className="flex-shrink-0 flex flex-col items-center text-center w-20 cursor-pointer"
                            >
                              {person.imageUrl ? (
                                <img
                                  src={person.imageUrl}
                                  alt={person.name}
                                  className="w-14 h-14 rounded-full object-cover"
                                />
                              ) : (
                                <div
                                  className={`w-14 h-14 rounded-full flex items-center justify-center text-white font-bold text-xl ${person.colorClass}`}
                                >
                                  {person.initials || person.name[0]}
                                </div>
                              )}
                              <p className="mt-2 text-sm text-gray-800 truncate w-full">
                                {person.name}
                              </p>
                              <p className="text-xs text-gray-500">
                                {person.date}
                              </p>
                            </motion.div>
                          ))}
                        </div>
                      )}
                    </motion.div>
                  )}

                  {/* Anniversaries */}
                  {celebrationTab === "anniversaries" && (
                    <motion.div
                      key="anniversaries"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                    >
                      <h4 className="text-md font-semibold text-gray-700">
                        Work Anniversaries today
                      </h4>
                      {todayAnniversaries.length === 0 ? (
                        <EmptyCelebration
                          message="No Work Anniversaries today."
                          type="gift"
                        />
                      ) : (
                        <div className="flex space-x-6 overflow-x-auto p-2 mt-2">
                          {todayAnniversaries.map((person, index) => (
                            <motion.div
                              key={index}
                              whileHover={{ scale: 1.07 }}
                              onClick={(e) =>
                                handleEmployeeClick(
                                  person, // ✅ Pass entire person object
                                  "anniversary",
                                  e
                                )
                              }
                              onKeyDown={(e) => {
                                if (e.key === "Enter")
                                  handleEmployeeClick(
                                    person.emp_id || person.id,
                                    "anniversary",
                                    e
                                  );
                              }}
                              role="button"
                              tabIndex={0}
                              className="flex-shrink-0 flex flex-col items-center text-center w-20 cursor-pointer"
                            >
                              {person.imageUrl ? (
                                <img
                                  src={person.imageUrl}
                                  alt={person.name}
                                  className="w-14 h-14 rounded-full object-cover"
                                />
                              ) : (
                                <div
                                  className={`w-14 h-14 rounded-full flex items-center justify-center text-white font-bold text-xl ${person.colorClass}`}
                                >
                                  {person.initials || person.name[0]}
                                </div>
                              )}
                              <p className="mt-2 text-sm text-gray-800 truncate w-full">
                                {person.name}
                              </p>
                              <p className="text-xs text-gray-500">
                                {person.date}
                              </p>
                            </motion.div>
                          ))}
                        </div>
                      )}

                      <h4 className="text-md font-semibold text-gray-700 mt-4">
                        Upcoming Work Anniversaries
                      </h4>
                      {upcomingAnniversaries.length === 0 ? (
                        <EmptyCelebration
                          message="No upcoming Work Anniversaries."
                          type="gift"
                        />
                      ) : (
                        <div className="flex space-x-6 overflow-x-auto p-2 mt-2">
                          {upcomingAnniversaries.map((person, index) => (
                            <motion.div
                              key={index}
                              whileHover={{ scale: 1.07 }}
                              className="flex-shrink-0 flex flex-col items-center text-center w-20 cursor-pointer"
                            >
                              {person.imageUrl ? (
                                <img
                                  src={person.imageUrl}
                                  alt={person.name}
                                  className="w-14 h-14 rounded-full object-cover"
                                />
                              ) : (
                                <div
                                  className={`w-14 h-14 rounded-full flex items-center justify-center text-white font-bold text-xl ${person.colorClass}`}
                                >
                                  {person.initials || person.name[0]}
                                </div>
                              )}
                              <p className="mt-2 text-sm text-gray-800 truncate w-full">
                                {person.name}
                              </p>
                              <p className="text-xs text-gray-500">
                                {person.date}
                              </p>
                            </motion.div>
                          ))}
                        </div>
                      )}
                    </motion.div>
                  )}

                  {/* Joinees */}
                  {celebrationTab === "joinees" && (
                    <motion.div
                      key="joinees"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                    >
                      <h4 className="text-md font-semibold text-gray-700">
                        New joinees today
                      </h4>
                      {newJoinees.length === 0 ? (
                        <EmptyCelebration
                          message="No new joinees today."
                          type="joinee"
                        />
                      ) : (
                        <div className="flex space-x-6 overflow-x-auto p-2 mt-2">
                          {newJoinees.map((person, index) => (
                            <motion.div
                              key={index}
                              whileHover={{ scale: 1.07 }}
                              onClick={(e) =>
                                handleEmployeeClick(
                                  person, // ✅ Pass entire person object
                                  "joinee",
                                  e
                                )
                              }
                              onKeyDown={(e) => {
                                if (e.key === "Enter")
                                  handleEmployeeClick(
                                    person.emp_id || person.id,
                                    "joinee",
                                    e
                                  );
                              }}
                              role="button"
                              tabIndex={0}
                              className="flex-shrink-0 flex flex-col items-center text-center w-20 cursor-pointer"
                            >
                              {person.imageUrl ? (
                                <img
                                  src={person.imageUrl}
                                  alt={person.name}
                                  className="w-14 h-14 rounded-full object-cover"
                                />
                              ) : (
                                <div
                                  className={`w-14 h-14 rounded-full flex items-center justify-center text-white font-bold text-xl ${person.colorClass}`}
                                >
                                  {person.initials || person.name[0]}
                                </div>
                              )}
                              <p className="mt-2 text-sm text-gray-800 truncate w-full">
                                {person.name}
                              </p>
                              <p className="text-xs text-gray-500">
                                {person.date}
                              </p>
                            </motion.div>
                          ))}
                        </div>
                      )}

                      <h4 className="text-md font-semibold text-gray-700 mt-4">
                        Recent joinees
                      </h4>
                      {recentJoinees.length === 0 ? (
                        <EmptyCelebration
                          message="No recent joinees."
                          type="joinee"
                        />
                      ) : (
                        <div className="flex space-x-6 overflow-x-auto p-2 mt-2">
                          {recentJoinees.map((person, index) => (
                            <motion.div
                              key={index}
                              whileHover={{ scale: 1.07 }}
                              className="flex-shrink-0 flex flex-col items-center text-center w-20 cursor-pointer"
                            >
                              {person.imageUrl ? (
                                <img
                                  src={person.imageUrl}
                                  alt={person.name}
                                  className="w-14 h-14 rounded-full object-cover"
                                />
                              ) : (
                                <div
                                  className={`w-14 h-14 rounded-full flex items-center justify-center text-white font-bold text-xl ${person.colorClass}`}
                                >
                                  {person.initials || person.name[0]}
                                </div>
                              )}
                              <p className="mt-2 text-sm text-gray-800 truncate w-full">
                                {person.name}
                              </p>
                              <p className="text-xs text-gray-500">
                                {person.date}
                              </p>
                            </motion.div>
                          ))}
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>

            {/* Posts/Polls/Praises feed */}
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              <h3 className="font-semibold text-lg text-gray-800">
                {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)} Feed
              </h3>
              {renderFeed()}
            </motion.div>
          </div>
        </div>
      </main>

      {/* Hover card */}
      {hoveredEmployee && (
        <EmployeeHoverCard
          empId={hoveredEmployee.empId}
          wishType={hoveredEmployee.wishType}
          onClose={() => setHoveredEmployee(null)}
          position={hoverPosition}
        />
      )}
    </div>
  );
};

export default HomePage;