export type PlayerId = string;
export type HighResolutionTimestamp = number;

interface BuzzerEntry {
  readonly playerId: PlayerId;
  readonly playerDisplayName: string;
  readonly receivedAt: HighResolutionTimestamp;
  readonly arrivalRank: number;
}

/** Everything a BuzzerQueue holds, as plain data — for saving a session and restoring it after a restart. */
export interface BuzzerQueueState {
  readonly registeredPlayerIds: ReadonlyArray<PlayerId>;
  readonly entries: ReadonlyArray<BuzzerEntry>;
  readonly rejectedPlayerIds: ReadonlyArray<PlayerId>;
}

type BuzzerRegistrationResult =
  | { readonly outcome: "accepted"; readonly arrivalRank: number }
  | { readonly outcome: "alreadyRegistered" };

/**
 * Domain model behind docs/c4/03-components-game-engine.md's Buzzer Queue.
 * Tracks the arrival order of player buzz-ins for a single question.
 */
export class BuzzerQueue {
  private readonly registeredPlayerIds = new Set<PlayerId>();
  private readonly entriesInArrivalOrder: BuzzerEntry[] = [];
  private readonly rejectedIds = new Set<PlayerId>();

  public register(
    playerId: PlayerId,
    playerDisplayName: string,
    receivedAt: HighResolutionTimestamp,
  ): BuzzerRegistrationResult {
    if (this.registeredPlayerIds.has(playerId)) {
      return { outcome: "alreadyRegistered" };
    }

    this.registeredPlayerIds.add(playerId);
    // Ranks keep counting past rejected players, so "#3" still means the
    // third to buzz even after the first two were turned away.
    // registeredPlayerIds already includes this player and everyone who
    // buzzed before, rejected or not.
    const arrivalRank = this.registeredPlayerIds.size;
    this.entriesInArrivalOrder.push({ playerId, playerDisplayName, receivedAt, arrivalRank });

    return { outcome: "accepted", arrivalRank };
  }

  /**
   * Takes a player out of the queue after the moderator rejects their
   * answer. They stay registered, so register() keeps refusing them for
   * the rest of this question — a wrong answer costs that player the
   * question, not just their place in line.
   */
  public reject(playerId: PlayerId): void {
    const index = this.entriesInArrivalOrder.findIndex((entry) => entry.playerId === playerId);

    if (index !== -1) {
      this.entriesInArrivalOrder.splice(index, 1);
    }

    this.rejectedIds.add(playerId);
  }

  public get rejectedPlayerIds(): ReadonlyArray<PlayerId> {
    return [...this.rejectedIds];
  }

  public get isEmpty(): boolean {
    return this.entriesInArrivalOrder.length === 0;
  }

  public get firstToArrive(): BuzzerEntry | undefined {
    return this.entriesInArrivalOrder[0];
  }

  public toSnapshot(): ReadonlyArray<BuzzerEntry> {
    return this.entriesInArrivalOrder;
  }

  public toState(): BuzzerQueueState {
    return {
      registeredPlayerIds: [...this.registeredPlayerIds],
      entries: [...this.entriesInArrivalOrder],
      rejectedPlayerIds: [...this.rejectedIds],
    };
  }

  public static fromState(state: BuzzerQueueState): BuzzerQueue {
    const queue = new BuzzerQueue();
    state.registeredPlayerIds.forEach((playerId) => queue.registeredPlayerIds.add(playerId));
    queue.entriesInArrivalOrder.push(...state.entries);
    state.rejectedPlayerIds.forEach((playerId) => queue.rejectedIds.add(playerId));
    return queue;
  }
}
