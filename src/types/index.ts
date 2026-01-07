export type DelegationLevel = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export const DELEGATION_LEVELS: { level: DelegationLevel; label: string; description: string }[] = [
  { level: 1, label: "Tell", description: "I will tell them" },
  { level: 2, label: "Sell", description: "I will try and sell it to them" },
  { level: 3, label: "Consult", description: "I will consult and then decide" },
  { level: 4, label: "Agree", description: "We will agree together" },
  { level: 5, label: "Advise", description: "I will advise but they decide" },
  { level: 6, label: "Inquire", description: "I will inquire after they decide" },
  { level: 7, label: "Delegate", description: "I will fully delegate" },
];

export interface Participant {
  id: string;
  name: string;
  vote: DelegationLevel | null;
  hasVoted: boolean;
}

export interface Room {
  id: string;
  code: string;
  topic: string;
  participants: Map<string, Participant>;
  isRevealed: boolean;
  createdAt: number;
  ttl: number;
}

export interface RoomState {
  code: string;
  topic: string;
  participants: Participant[];
  isRevealed: boolean;
}

export interface VoteResult {
  participantName: string;
  vote: DelegationLevel;
}

export interface VoteDistribution {
  level: DelegationLevel;
  count: number;
  percentage: number;
}

export interface ServerToClientEvents {
  roomState: (state: RoomState) => void;
  participantJoined: (participant: Participant) => void;
  participantLeft: (participantId: string) => void;
  voteUpdated: (participantId: string, hasVoted: boolean) => void;
  revealed: (results: VoteResult[]) => void;
  topicChanged: (topic: string) => void;
  error: (message: string) => void;
  roomClosed: () => void;
}

export interface ClientToServerEvents {
  createRoom: (name: string, callback: (response: { success: boolean; roomCode?: string; error?: string }) => void) => void;
  joinRoom: (roomCode: string, name: string, callback: (response: { success: boolean; error?: string }) => void) => void;
  vote: (level: DelegationLevel) => void;
  reveal: () => void;
  setTopic: (topic: string) => void;
  resetVotes: () => void;
  leaveRoom: () => void;
}
