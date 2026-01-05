"use client";

import { DelegationLevel, DELEGATION_LEVELS } from "@/types";

interface CardProps {
  level: DelegationLevel;
  selected?: boolean;
  disabled?: boolean;
  onClick?: () => void;
  showDetails?: boolean;
}

export function Card({ level, selected, disabled, onClick, showDetails = false }: CardProps) {
  const levelInfo = DELEGATION_LEVELS.find((l) => l.level === level);
  if (!levelInfo) return null;

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`
        relative flex flex-col items-center justify-center
        w-20 h-28 rounded-lg border-2 transition-all duration-200
        ${selected
          ? "border-blue-500 bg-blue-50 shadow-lg scale-105"
          : "border-gray-300 bg-white hover:border-blue-300 hover:shadow-md"
        }
        ${disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}
      `}
    >
      <span className="text-3xl font-bold text-gray-800">{level}</span>
      <span className="text-xs font-medium text-gray-600 mt-1">{levelInfo.label}</span>
      {showDetails && (
        <span className="text-xs text-gray-500 text-center px-1 mt-1 leading-tight">
          {levelInfo.description}
        </span>
      )}
    </button>
  );
}

interface CardResultProps {
  level: DelegationLevel;
  participantName: string;
}

export function CardResult({ level, participantName }: CardResultProps) {
  const levelInfo = DELEGATION_LEVELS.find((l) => l.level === level);
  if (!levelInfo) return null;

  return (
    <div className="flex flex-col items-center">
      <div className="w-16 h-24 rounded-lg border-2 border-gray-300 bg-white flex flex-col items-center justify-center shadow-sm">
        <span className="text-2xl font-bold text-gray-800">{level}</span>
        <span className="text-xs font-medium text-gray-600">{levelInfo.label}</span>
      </div>
      <span className="text-sm text-gray-700 mt-2 font-medium truncate max-w-20">
        {participantName}
      </span>
    </div>
  );
}

export function CardBack() {
  return (
    <div className="w-16 h-24 rounded-lg border-2 border-gray-300 bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center shadow-sm">
      <span className="text-white text-2xl font-bold">?</span>
    </div>
  );
}
