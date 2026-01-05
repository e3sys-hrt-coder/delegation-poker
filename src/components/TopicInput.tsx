"use client";

import { useState } from "react";

interface TopicInputProps {
  topic: string;
  onSetTopic: (topic: string) => void;
  disabled?: boolean;
}

export function TopicInput({ topic, onSetTopic, disabled }: TopicInputProps) {
  const [inputValue, setInputValue] = useState(topic);
  const [isEditing, setIsEditing] = useState(false);

  const handleSubmit = () => {
    onSetTopic(inputValue);
    setIsEditing(false);
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-4">
      <h3 className="text-lg font-semibold text-gray-800 mb-2">Topic</h3>
      {isEditing ? (
        <div className="flex gap-2">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Enter the topic for voting..."
            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            disabled={disabled}
            onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
          />
          <button
            onClick={handleSubmit}
            disabled={disabled}
            className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-50"
          >
            Set
          </button>
          <button
            onClick={() => {
              setInputValue(topic);
              setIsEditing(false);
            }}
            className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition-colors"
          >
            Cancel
          </button>
        </div>
      ) : (
        <div className="flex items-center justify-between">
          <p className="text-gray-700">
            {topic || <span className="text-gray-400 italic">No topic set</span>}
          </p>
          <button
            onClick={() => setIsEditing(true)}
            disabled={disabled}
            className="px-3 py-1 text-sm bg-gray-100 text-gray-600 rounded hover:bg-gray-200 transition-colors disabled:opacity-50"
          >
            Edit
          </button>
        </div>
      )}
    </div>
  );
}
