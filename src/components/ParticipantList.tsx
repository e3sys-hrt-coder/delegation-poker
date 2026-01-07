"use client";

import { Participant } from "@/types";

interface ParticipantListProps {
  participants: Participant[];
  currentUserId?: string;
}

export function ParticipantList({ participants, currentUserId }: ParticipantListProps) {
  return (
    <div className="bg-white rounded-lg shadow-md p-4">
      <h3 className="text-lg font-semibold text-gray-800 mb-3">
        Participants ({participants.length})
      </h3>
      <ul className="space-y-2">
        {participants.map((participant) => (
          <li
            key={participant.id}
            className={`flex items-center justify-between p-2 rounded-md ${
              participant.id === currentUserId ? "bg-blue-50" : "bg-gray-50"
            }`}
          >
            <span className="font-medium text-gray-700">
              {participant.name}
              {participant.id === currentUserId && (
                <span className="text-xs text-blue-600 ml-2">(You)</span>
              )}
            </span>
            <span
              className={`w-3 h-3 rounded-full ${
                participant.hasVoted ? "bg-green-500" : "bg-gray-300"
              }`}
              title={participant.hasVoted ? "Voted" : "Not voted"}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}
