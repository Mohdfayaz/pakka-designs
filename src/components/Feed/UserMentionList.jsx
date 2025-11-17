// import React, { useState, useEffect } from 'react';
// import { searchUsers } from '../../services/api';

// const UserMentionList = ({ query, onSelect }) => {
//   const [users, setUsers] = useState([]);
//   const [loading, setLoading] = useState(false);

//   useEffect(() => {
//     if (query.length < 2) {
//       setUsers([]);
//       return;
//     }
//     const fetchUsers = async () => {
//       setLoading(true);
//       try {
//         const response = await searchUsers(query);
//         setUsers(response.data);
//       } catch (error) {
//         console.error('Failed to search users:', error);
//       } finally {
//         setLoading(false);
//       }
//     };
    
//     const debounce = setTimeout(() => {
//         fetchUsers();
//     }, 300); // Debounce to avoid too many API calls

//     return () => clearTimeout(debounce);
//   }, [query]);

//   return (
//     <div className="absolute z-10 w-full bg-white border rounded-lg shadow-lg mt-1 max-h-48 overflow-y-auto">
//       {loading && <div className="p-2 text-sm text-gray-500">Searching...</div>}
//       {!loading && users.length === 0 && query.length >=2 && <div className="p-2 text-sm text-gray-500">No users found.</div>}
//       {users.map(user => (
//         <div
//           key={user.user_id}
//           onClick={() => onSelect(user.First_Name)}
//           className="p-2 hover:bg-gray-100 cursor-pointer text-sm"
//         >
//           {user.First_Name} {user.Last_Name}
//         </div>
//       ))}
//     </div>
//   );
// };

// export default UserMentionList;/





import React, { useState, useEffect } from 'react';
import { searchUsers } from '../../services/api';

const UserMentionList = ({ query, onSelect }) => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (query.length < 2) {
      setUsers([]);
      return;
    }

    const fetchUsers = async () => {
      setLoading(true);
      try {
        const response = await searchUsers(query);
        console.log('✅ Mention search results:', response.data);
        
        // ✅ Backend returns array directly
        setUsers(Array.isArray(response.data) ? response.data : []);
      } catch (error) {
        console.error('❌ Failed to search users for mentions:', error);
        setUsers([]);
      } finally {
        setLoading(false);
      }
    };
    
    const debounce = setTimeout(() => {
      fetchUsers();
    }, 300); // Debounce to avoid too many API calls

    return () => clearTimeout(debounce);
  }, [query]);

  if (!query || query.length < 2) return null;

  return (
    <div className="absolute z-20 w-full bg-white border rounded-lg shadow-lg mt-1 max-h-48 overflow-y-auto">
      {loading && (
        <div className="p-2 text-sm text-gray-500 text-center">
          Searching...
        </div>
      )}
      {!loading && users.length === 0 && (
        <div className="p-2 text-sm text-gray-500 text-center">
          No employees found
        </div>
      )}
      {!loading && users.map(user => (
        <div
          key={user.Emp_id}
          onClick={() => onSelect(user)}
          className="p-2 hover:bg-purple-50 cursor-pointer text-sm flex items-center gap-2 transition-colors"
        >
          <div className="w-8 h-8 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center font-bold text-xs flex-shrink-0">
            {user.label.split(' ').map(n => n[0]).join('').toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <span className="font-medium text-gray-800">{user.label}</span>
            {user.email && (
              <span className="text-xs text-gray-500 ml-2">({user.email})</span>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};

export default UserMentionList;