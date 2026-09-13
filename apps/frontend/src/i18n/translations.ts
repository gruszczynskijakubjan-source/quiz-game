export const SUPPORTED_LOCALES = ["en", "pl"] as const;
export type Locale = (typeof SUPPORTED_LOCALES)[number];

export const DEFAULT_LOCALE: Locale = "en";

/**
 * Flat, per-locale dictionary — every user-facing string is one key, looked
 * up via useTranslation()'s t(). Adding a language is additive: add one
 * entry to SUPPORTED_LOCALES and one dictionary here, same registry shape
 * used elsewhere in the app (animation-presets.ts, themes/index.ts).
 */
export type TranslationKey = keyof typeof translations.en;

const translations = {
  en: {
    "nav.lobby": "Lobby",
    "nav.game": "Game",
    "nav.creator": "Creator",
    "app.title": "QuizGame",

    "createJoin.hostTab": "Host a game",
    "createJoin.joinTab": "Join a game",
    "createJoin.sessionCode": "Session code",
    "createJoin.yourName": "Your name",
    "createJoin.namePlaceholder": "Marta",
    "createJoin.quizFile": "Quiz file (optional)",
    "createJoin.quizFileLoaded": 'Loaded "{title}" — leave blank to play the demo round instead.',
    "createJoin.errorNoName": "Enter your name first.",
    "createJoin.errorNotConnected": "Not connected to the server yet — try again in a moment.",
    "createJoin.createButton": "Create session",
    "createJoin.joinButton": "Join session",

    "waitingRoom.sessionCode": "Session code",
    "waitingRoom.shareHint": "Share this code — players open the app and enter it to join.",
    "waitingRoom.noTeam": "No team",
    "waitingRoom.nobodyHere": "Nobody here yet.",
    "waitingRoom.host": "host",
    "waitingRoom.waitingForHost": "Waiting for the host to start the game…",
    "waitingRoom.hostControls": "Host controls",
    "waitingRoom.newTeamPlaceholder": "New team name",
    "waitingRoom.addTeam": "Add team",
    "waitingRoom.startGame": "Start game",
    "waitingRoom.waitingForPlayers": "Waiting for players to join…",

    "scoreboard.title": "Scoreboard",
    "scoreboard.noTeam": "No team",
    "scoreboard.manual": "manual",

    "manualScore.title": "Award points manually",
    "manualScore.award": "Award",

    "timerSettings.autoOpenAbcd": "Auto-open ABCD when nobody buzzes in",
    "timerSettings.buzzInTimeout": "Buzz-in timeout (s)",
    "timerSettings.abcdTimeout": "ABCD timeout (s)",
    "timerSettings.apply": "Apply timer settings",

    "hostView.presenting": "Presenting the first question…",
    "hostView.phaseBuzzIn": "Buzz-in phase",
    "hostView.phaseReviewing": "Reviewing",
    "hostView.phaseAbcdOpen": "ABCD open",
    "hostView.phaseClosed": "Closed",
    "hostView.phasePresenting": "Presenting",
    "hostView.nobodyBuzzed": "Nobody has buzzed in yet.",
    "hostView.acceptAnswer": "Accept answer",
    "hostView.reject": "Reject",
    "hostView.openAbcd": "Open ABCD",
    "hostView.closeQuestion": "Close question",
    "hostView.nextQuestion": "Next question",
    "hostView.roundComplete": "Round complete — no more questions.",

    "playerView.waitingForQuestion": "Waiting for the host to present a question…",
    "playerView.buzzedIn": "Buzzed in",
    "playerView.buzzIn": "Buzz in",
    "playerView.checkingBuzz": "The host is checking who buzzed in…",
    "playerView.correct": "Correct!",
    "playerView.notQuite": "Not quite.",
    "playerView.questionClosed": "Question closed — waiting for the next one.",

    "language.label": "Language",
  },
  pl: {
    "nav.lobby": "Lobby",
    "nav.game": "Gra",
    "nav.creator": "Kreator",
    "app.title": "QuizGame",

    "createJoin.hostTab": "Stwórz grę",
    "createJoin.joinTab": "Dołącz do gry",
    "createJoin.sessionCode": "Kod sesji",
    "createJoin.yourName": "Twoje imię",
    "createJoin.namePlaceholder": "Marta",
    "createJoin.quizFile": "Plik z quizem (opcjonalnie)",
    "createJoin.quizFileLoaded":
      'Wczytano "{title}" — zostaw puste, aby zagrać rundę demonstracyjną.',
    "createJoin.errorNoName": "Najpierw wpisz swoje imię.",
    "createJoin.errorNotConnected": "Brak połączenia z serwerem — spróbuj ponownie za chwilę.",
    "createJoin.createButton": "Stwórz sesję",
    "createJoin.joinButton": "Dołącz do sesji",

    "waitingRoom.sessionCode": "Kod sesji",
    "waitingRoom.shareHint": "Udostępnij ten kod — gracze wpisują go, aby dołączyć.",
    "waitingRoom.noTeam": "Bez drużyny",
    "waitingRoom.nobodyHere": "Jeszcze nikogo tu nie ma.",
    "waitingRoom.host": "prowadzący",
    "waitingRoom.waitingForHost": "Oczekiwanie na rozpoczęcie gry przez prowadzącego…",
    "waitingRoom.hostControls": "Panel prowadzącego",
    "waitingRoom.newTeamPlaceholder": "Nazwa nowej drużyny",
    "waitingRoom.addTeam": "Dodaj drużynę",
    "waitingRoom.startGame": "Rozpocznij grę",
    "waitingRoom.waitingForPlayers": "Oczekiwanie na graczy…",

    "scoreboard.title": "Wyniki",
    "scoreboard.noTeam": "Bez drużyny",
    "scoreboard.manual": "ręcznie",

    "manualScore.title": "Przyznaj punkty ręcznie",
    "manualScore.award": "Przyznaj",

    "timerSettings.autoOpenAbcd": "Automatycznie otwórz ABCD, gdy nikt się nie zgłosi",
    "timerSettings.buzzInTimeout": "Czas na zgłoszenie (s)",
    "timerSettings.abcdTimeout": "Czas na ABCD (s)",
    "timerSettings.apply": "Zastosuj ustawienia czasu",

    "hostView.presenting": "Prezentowanie pierwszego pytania…",
    "hostView.phaseBuzzIn": "Faza zgłoszeń",
    "hostView.phaseReviewing": "Weryfikacja",
    "hostView.phaseAbcdOpen": "ABCD otwarte",
    "hostView.phaseClosed": "Zamknięte",
    "hostView.phasePresenting": "Prezentowanie",
    "hostView.nobodyBuzzed": "Nikt jeszcze się nie zgłosił.",
    "hostView.acceptAnswer": "Zaakceptuj odpowiedź",
    "hostView.reject": "Odrzuć",
    "hostView.openAbcd": "Otwórz ABCD",
    "hostView.closeQuestion": "Zamknij pytanie",
    "hostView.nextQuestion": "Następne pytanie",
    "hostView.roundComplete": "Runda zakończona — brak kolejnych pytań.",

    "playerView.waitingForQuestion": "Oczekiwanie na pytanie od prowadzącego…",
    "playerView.buzzedIn": "Zgłoszono",
    "playerView.buzzIn": "Zgłoś się",
    "playerView.checkingBuzz": "Prowadzący sprawdza, kto się zgłosił…",
    "playerView.correct": "Poprawnie!",
    "playerView.notQuite": "Niestety, źle.",
    "playerView.questionClosed": "Pytanie zamknięte — czekaj na kolejne.",

    "language.label": "Język",
  },
} as const satisfies Record<Locale, Record<string, string>>;

export function translate(
  locale: Locale,
  key: TranslationKey,
  params?: Record<string, string>,
): string {
  const template: string = translations[locale][key];

  if (params === undefined) {
    return template;
  }

  return Object.entries(params).reduce<string>(
    (text, [paramName, paramValue]) => text.replaceAll(`{${paramName}}`, paramValue),
    template,
  );
}
