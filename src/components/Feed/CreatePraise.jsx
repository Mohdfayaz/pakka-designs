import React, { useState, useEffect } from "react";
import Select from "react-select"; // You need to install this: npm install react-select
import { createPraise, searchUsers } from "../../services/api";
import { Award, ThumbsUp, Heart, Send } from "lucide-react";

const BADGES = [
  {
    value: "team_player",
    label: "Team Player",
    icon: <ThumbsUp size={24} className="text-blue-500" />,
  },
  {
    value: "excellence",
    label: "Excellence",
    icon: <Award size={24} className="text-yellow-500" />,
  },
  {
    value: "gratitude",
    label: "Gratitude",
    icon: <Heart size={24} className="text-red-500" />,
  },
];

const CreatePraise = ({ onPraiseCreated }) => {
  const [selectedUser, setSelectedUser] = useState(null);
  const [selectedBadge, setSelectedBadge] = useState(null);
  const [message, setMessage] = useState("");
  const [userOptions, setUserOptions] = useState([]);

  // const handleUserSearch = async (inputValue) => {
  //   if (inputValue.length < 2) return [];
  //   const response = await searchUsers(inputValue);
  //   return response.data.map(user => ({
  //     value: user.Emp_id,
  //     label: `${user.First_Name} ${user.Last_Name}`,
  //   }));
  // };

  // ✅ FIXED: Async function that returns promise for react-select
  const loadUserOptions = async (inputValue) => {
    if (inputValue.length < 2) {
      return [];
    }

    try {
      const response = await searchUsers(inputValue);
      console.log("✅ Praise search results:", response.data);

      // ✅ Backend already returns correct format
      return response.data;
    } catch (error) {
      console.error("❌ Error searching users for praise:", error);
      return [];
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedUser || !selectedBadge) {
      alert("Please select an employee and a badge.");
      return;
    }
    try {
      await createPraise({
        praised_emp_id: selectedUser.value,
        badge: selectedBadge.value,
        message: message,
      });
      alert("Praise sent successfully!");
      onPraiseCreated();
      setSelectedUser(null);
      setSelectedBadge(null);
      setMessage("");
    } catch (error) {
      alert("Failed to send praise.");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label className="font-semibold text-gray-700 mb-2 block">
          Select Employee
        </label>
        {/* <Select
          value={selectedUser}
          onChange={setSelectedUser}
          loadOptions={handleUserSearch}
          isAsync
          cacheOptions
          defaultOptions
          placeholder="Search for an employee..."
        /> */}

        <Select
          value={selectedUser}
          onChange={setSelectedUser}
          loadOptions={loadUserOptions}
          isAsync
          cacheOptions
          defaultOptions={false}
          placeholder="Search for an employee..."
          noOptionsMessage={({ inputValue }) =>
            inputValue.length < 2
              ? "Type at least 2 characters to search"
              : "No employees found"
          }
          styles={{
            control: (base) => ({
              ...base,
              padding: "0.25rem",
              borderWidth: "2px",
              borderColor: "#e5e7eb",
              "&:hover": {
                borderColor: "#a855f7",
              },
            }),
          }}
        />
      </div>

      <div>
        <label className="font-semibold text-gray-700 mb-2 block">
          Select Badge
        </label>
        <div className="flex gap-4 justify-center">
          {BADGES.map((badge) => (
            <button
              type="button"
              key={badge.value}
              onClick={() => setSelectedBadge(badge)}
              className={`flex flex-col items-center gap-2 p-4 border-2 rounded-lg transition-all w-32 ${
                selectedBadge?.value === badge.value
                  ? "border-purple-500 bg-purple-50"
                  : "border-gray-300"
              }`}
            >
              {badge.icon}
              <span className="font-medium text-sm">{badge.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="font-semibold text-gray-700 mb-2 block">
          Message (Optional)
        </label>
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Add a personal message..."
          className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-purple-300"
          rows="4"
        />
      </div>

      <div className="text-right">
        <button
          type="submit"
          className="flex items-center gap-2 bg-purple-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-purple-700 transition-colors ml-auto"
        >
          <Send size={16} /> Send Praise
        </button>
      </div>
    </form>
  );
};

export default CreatePraise;
