"use client";

import { VoteResult, DelegationLevel, DELEGATION_LEVELS, VoteDistribution } from "@/types";
import { CardResult } from "./Card";

interface ResultsProps {
  results: VoteResult[];
  onReset: () => void;
}

export function Results({ results, onReset }: ResultsProps) {
  const distribution = calculateDistribution(results);
  const average = calculateAverage(results);

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">Results</h3>

      <div className="mb-6">
        <h4 className="text-md font-medium text-gray-700 mb-3">Individual Votes</h4>
        <div className="flex flex-wrap gap-4 justify-center">
          {results.map((result, index) => (
            <CardResult
              key={index}
              level={result.vote}
              participantName={result.participantName}
            />
          ))}
        </div>
      </div>

      <div className="mb-6">
        <h4 className="text-md font-medium text-gray-700 mb-3">Distribution</h4>
        <div className="space-y-2">
          {distribution.map((d) => (
            <div key={d.level} className="flex items-center gap-2">
              <span className="w-20 text-sm text-gray-600">
                {d.level} - {DELEGATION_LEVELS.find((l) => l.level === d.level)?.label}
              </span>
              <div className="flex-1 bg-gray-200 rounded-full h-4">
                <div
                  className="bg-blue-500 h-4 rounded-full transition-all duration-300"
                  style={{ width: `${d.percentage}%` }}
                />
              </div>
              <span className="w-16 text-sm text-gray-600 text-right">
                {d.count} ({d.percentage.toFixed(0)}%)
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="mb-6 text-center">
        <span className="text-lg text-gray-700">
          Average: <strong className="text-blue-600">{average.toFixed(1)}</strong>
        </span>
      </div>

      <div className="text-center">
        <button
          onClick={onReset}
          className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
        >
          New Round
        </button>
      </div>
    </div>
  );
}

function calculateDistribution(results: VoteResult[]): VoteDistribution[] {
  const counts = new Map<DelegationLevel, number>();
  for (let i = 1; i <= 7; i++) {
    counts.set(i as DelegationLevel, 0);
  }

  for (const result of results) {
    counts.set(result.vote, (counts.get(result.vote) || 0) + 1);
  }

  const total = results.length;
  return Array.from(counts.entries()).map(([level, count]) => ({
    level,
    count,
    percentage: total > 0 ? (count / total) * 100 : 0,
  }));
}

function calculateAverage(results: VoteResult[]): number {
  if (results.length === 0) return 0;
  const sum = results.reduce((acc, r) => acc + r.vote, 0);
  return sum / results.length;
}
