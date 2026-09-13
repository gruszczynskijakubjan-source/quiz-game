export type PlayerId = string;
export type HighResolutionTimestamp = number;

interface BuzzerEntry {
  readonly playerId: PlayerId;
  readonly playerDisplayName: string;
  readonly receivedAt: HighResolutionTimestamp;
  readonly arrivalRank: number;
}

type BuzzerRegistrationResult =
  | { readonly outcome: "accepted"; readonly arrivalRank: number }
  | { readonly outcome: "alreadyRegistered" };

const FIRST_ARRIVAL_RANK = 1;

/**
 * Domain model behind docs/c4/03-components-game-engine.md's Buzzer Queue.
 * Tracks the arrival order of player buzz-ins for a single question.
 */
export class BuzzerQueue {
  private readonly registeredPlayerIds = new Set<PlayerId>();
  private readonly entriesInArrivalOrder: BuzzerEntry[] = [];

  public register(
    playerId: PlayerId,
    playerDisplayName: string,
    receivedAt: HighResolutionTimestamp,
  ): BuzzerRegistrationResult {
    if (this.registeredPlayerIds.has(playerId)) {
      return { outcome: "alreadyRegistered" };
    }

    this.registeredPlayerIds.add(playerId);
    const arrivalRank = this.entriesInArrivalOrder.length + FIRST_ARRIVAL_RANK;
    this.entriesInArrivalOrder.push({ playerId, playerDisplayName, receivedAt, arrivalRank });

    return { outcome: "accepted", arrivalRank };
  }

  public get firstToArrive(): BuzzerEntry | undefined {
    return this.entriesInArrivalOrder[0];
  }

  public toSnapshot(): ReadonlyArray<BuzzerEntry> {
    return this.entriesInArrivalOrder;
  }
}
