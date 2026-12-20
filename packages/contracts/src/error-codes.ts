/**
 * Central registry of error codes used across tRPC and WebSocket error
 * payloads. Exists so "PLAYER_ALREADY_REGISTERED"-style strings are defined
 * exactly once and imported everywhere, instead of being retyped as magic
 * string literals at each call site — see docs/00-assumptions.md §2.2.
 */
export const ERROR_CODES = {
  PLAYER_ALREADY_REGISTERED: "PLAYER_ALREADY_REGISTERED",
  SESSION_NOT_JOINABLE: "SESSION_NOT_JOINABLE",
  SERVER_AT_CAPACITY: "SERVER_AT_CAPACITY",
  RATE_LIMITED: "RATE_LIMITED",
  UNKNOWN_SESSION: "UNKNOWN_SESSION",
  UNAUTHORIZED_MODERATOR_ACTION: "UNAUTHORIZED_MODERATOR_ACTION",
  INVALID_QUESTION_TRANSITION: "INVALID_QUESTION_TRANSITION",
  SESSION_FULL: "SESSION_FULL",
  UNKNOWN_PLAYER: "UNKNOWN_PLAYER",
  UNKNOWN_TEAM: "UNKNOWN_TEAM",
  INVALID_PAYLOAD: "INVALID_PAYLOAD",
  ABCD_NOT_OPEN: "ABCD_NOT_OPEN",
  NO_ACTIVE_QUESTION: "NO_ACTIVE_QUESTION",
  ROUND_INDEX_OUT_OF_BOUNDS: "ROUND_INDEX_OUT_OF_BOUNDS",
  UNKNOWN_THEME: "UNKNOWN_THEME",
  /** An observer tried to do something only a player may do, such as buzzing in. */
  OBSERVER_CANNOT_PLAY: "OBSERVER_CANNOT_PLAY",
  /** A moderator code was given that does not match this session's. */
  WRONG_MODERATOR_SECRET: "WRONG_MODERATOR_SECRET",
  /** A player tried to give a second ABCD answer to the same question; the first one counts. */
  ALREADY_ANSWERED: "ALREADY_ANSWERED",
  /** Someone in the session already goes by that name (compared ignoring case and spaces). */
  DISPLAY_NAME_TAKEN: "DISPLAY_NAME_TAKEN",
  /** The moderator tried to remove themselves, which would leave the session without a host. */
  CANNOT_KICK_MODERATOR: "CANNOT_KICK_MODERATOR",
} as const;

export type ErrorCode = (typeof ERROR_CODES)[keyof typeof ERROR_CODES];
