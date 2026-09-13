const JOIN_CODE_LENGTH = 4;
const JOIN_CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

/**
 * Short, human-typeable codes players read off a screen and type on a phone
 * — see docs/06-data-model.md's GAME_SESSION.joinCode. The alphabet skips
 * visually ambiguous characters (I/O/0/1) on purpose.
 */
export function generateJoinCode(): string {
  let code = "";

  for (let index = 0; index < JOIN_CODE_LENGTH; index += 1) {
    const randomIndex = Math.floor(Math.random() * JOIN_CODE_ALPHABET.length);
    code += JOIN_CODE_ALPHABET[randomIndex];
  }

  return code;
}
