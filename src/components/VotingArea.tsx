"use client";

import { DelegationLevel, DELEGATION_LEVELS } from "@/types";
import { Card } from "./Card";

interface VotingAreaProps {
  selectedLevel: DelegationLevel | null;
  onVote: (level: DelegationLevel) => void;
  disabled?: boolean;
}

export function VotingArea({ selectedLevel, onVote, disabled }: VotingAreaProps) {
  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">Select Your Card</h3>
      <div className="flex flex-wrap gap-4 justify-center">
        {DELEGATION_LEVELS.map(({ level }) => (
          <Card
            key={level}
            level={level}
            selected={selectedLevel === level}
            disabled={disabled}
            onClick={() => onVote(level)}
            showDetails
          />
        ))}
      </div>
      <div className="mt-4 text-center text-sm text-gray-500">
        {selectedLevel ? (
          <span>
            You selected: <strong>{selectedLevel}</strong> -{" "}
            {DELEGATION_LEVELS.find((l) => l.level === selectedLevel)?.label}
          </span>
        ) : (
          <span>Click a card to vote</span>
        )}
      </div>
    </div>
  );
}
