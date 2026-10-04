export const SUPPORTED_LOCALES = ["en", "pl"] as const;
export type Locale = (typeof SUPPORTED_LOCALES)[number];

/**
 * Polish first: the game is played in Polish rooms, and a phone joining
 * from the QR code has never been here before, so it has no saved choice
 * and lands on this. Anyone who picks English keeps it (i18n-context.tsx
 * remembers the choice per browser).
 */
export const DEFAULT_LOCALE: Locale = "pl";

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
    "nav.scores": "Scores",
    "app.title": "QuizGame",

    "scoresScreen.showToEveryone": "Show scores to everyone",
    "scoresScreen.hideFromEveryone": "Hide scores from everyone",

    "createJoin.hostTab": "Host a game",
    "createJoin.joinTab": "Join a game",
    "createJoin.sessionCode": "Session code",
    "createJoin.yourName": "Your name",
    "createJoin.namePlaceholder": "Marta",
    "createJoin.quizFile": "Quiz file (optional)",
    "createJoin.quizFileLoaded": "Selected quiz: {title}",
    "createJoin.tryPictureDemoBlur": "Try guess-the-picture (blur)",
    "createJoin.tryPictureDemoMosaic": "Try guess-the-picture (mosaic)",
    "createJoin.tryFamiliadaDemo": "Familiada (TV show set)",
    "createJoin.tryThemedDemosHint":
      "Or try a theme with a matching demo quiz (Familiada has its own set, so no theme applies to it):",
    "createJoin.tryThemedDemo": "Try {theme}",
    "createJoin.pictureRevealSettingsHint":
      "Picture round reveal (applies to the demo buttons above)",
    "createJoin.errorNoName": "Enter your name first.",
    "createJoin.errorNotConnected": "Not connected to the server yet — try again in a moment.",
    "createJoin.createButton": "Create session",
    "createJoin.joinButton": "Join session",

    "waitingRoom.sessionCode": "Session code",
    "waitingRoom.shareHint": "Share this code — players open the app and enter it to join.",
    "waitingRoom.scanToJoin": "Or scan to join instantly",
    "waitingRoom.noTeam": "No team",
    "waitingRoom.nobodyHere": "Nobody here yet.",
    "waitingRoom.host": "host",
    "waitingRoom.waitingForHost": "Waiting for the host to start the game…",
    "waitingRoom.hostControls": "Host controls",
    "waitingRoom.newTeamPlaceholder": "New team name",
    "waitingRoom.addTeam": "Add team",
    "waitingRoom.startGame": "Start game",
    "waitingRoom.waitingForPlayers": "Waiting for players to join…",
    "waitingRoom.startNewGame": "Start a new game",

    "scoreboard.title": "Scoreboard",
    "scoreboard.noTeam": "No team",
    "scoreboard.manual": "manual",

    "manualScore.title": "Award points manually",
    "manualScore.award": "Award",

    "timerSettings.autoOpenAbcd": "Auto-open ABCD when nobody buzzes in",
    "timerSettings.autoCloseAbcd": "Auto-close ABCD after its timeout",
    "timerSettings.buzzInTimeout": "Buzz-in timeout (s)",
    "timerSettings.abcdTimeout": "ABCD timeout (s)",
    "timerSettings.apply": "Apply timer settings",
    "timerSettings.scopeCurrentQuestion": "Just this question",
    "timerSettings.scopeAllQuestions": "All questions from now on",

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

    "familiada.whichAnswer": "Which answer did they name?",
    "familiada.wrongGuess": "Wrong guess",
    "familiada.revealOrStrike": "Reveal the answer they gave, or record a strike",
    "familiada.strike": "Strike",
    "familiada.stealOpen": "Steal! One guess wins the whole pot.",
    "familiada.inControl": "{name}'s team is in control of the board",
    "createJoin.joinAsObserver": "Join as an observer",
    "createJoin.joinAsObserverHint": "Watch only — no buzzer, no turn, no score",
    "playerView.observing": "You are watching as an observer.",
    "lobby.observerTag": "observer",
    "game.questionCounter": "Question {current} / {total}",
    "game.isAnswering": "{name} is answering…",
    "familiada.teamAnswering": "Answering: team {team}",
    "familiada.sum": "Total",
    "familiada.faceoffOpen": "Face-off — whoever buzzed first answers",
    "familiada.faceoffPassedTo": "Passed to {team} — their next player answers",
    "familiada.faceoffExhausted": "Everyone has had their face-off attempt.",
    "familiada.answeringNow": "{name} is answering — confirm it or record a strike",
    "familiada.opponentConferring": "Two strikes — the other team may confer now",
    "familiada.revealRemaining": "Reveal the remaining answers",
    "familiada.yourTurn": "Your turn to answer",
    "familiada.waitingOn": "{name} is answering",

    "pictureHostView.revealMore": "Reveal more",
    "pictureHostView.fullscreenOn": "Fullscreen for players",
    "pictureHostView.fullscreenOff": "Exit fullscreen for players",

    "pictureRevealSettings.modeTimer": "Automatic (timer)",
    "pictureRevealSettings.modeModerator": "Step by moderator",
    "pictureRevealSettings.duration": "Full reveal takes (seconds)",
    "pictureRevealSettings.step": "Each click reveals (%)",
    "pictureRevealSettings.apply": "Apply reveal settings",

    "roundSwitcher.round": "Round",

    "loadQuizControl.label": "Load a different quiz",
    "createJoin.chooseQuiz": "Choose a quiz",
    "common.close": "Close",

    "audio.mute": "Mute",
    "audio.unmute": "Unmute",

    "theme.switcherLabel": "Theme",

    "language.label": "Language",

    "nav.testMode": "Test",
    "testMode.title": "Test mode",
    "testMode.description":
      "Every button starts a test session right away, which you can begin without players. A QR code and a player-view shortcut appear below.",
    "testMode.gameMode": "Game mode",
    "testMode.modeClassicQuiz": "Classic quiz",
    "testMode.modeGuessThePicture": "Guess the picture",
    "testMode.modeFamiliada": "Familiada",
    "testMode.theme": "Theme",
    "testMode.start": "Start test session",
    "testMode.starting": "Starting the test session…",
    "testMode.moderatorName": "Test Moderator",
    "testMode.sessionReady": "Session {code} ready",
    "testMode.openAsPlayer": "Open as player (new tab)",

    "creator.title": "Quiz creator",
    "creator.titlePlaceholder": "Quiz title",
    "creator.titleError": "Give the quiz a title first.",
    "creator.round1": "Round 1",
    "creator.roundMode": "Round mode",
    "creator.roundModeClassicQuiz": "Classic quiz",
    "creator.roundModeGuessThePicture": "Guess the picture",
    "creator.addQuestion": "Add question",
    "creator.theme": "Theme",
    "creator.exportFile": "Export quiz file",
    "creator.exportDownloaded": "Downloaded.",

    "roundSettings.legend": "Round timing",
    "roundSettings.autoOpenAbcd": "Open ABCD automatically if nobody buzzes in",
    "roundSettings.buzzInTimeout": "Buzz-in timeout (seconds)",
    "roundSettings.abcdDuration": "ABCD duration (seconds)",

    "questionEditor.promptPlaceholder": "Question prompt",
    "questionEditor.remove": "Remove",
    "questionEditor.markCorrect": "Mark option {number} correct",
    "questionEditor.optionPlaceholder": "Option {number}",
    "questionEditor.addOption": "Add option",

    "pictureRoundSettings.legend": "Reveal settings",
    "pictureRoundSettings.revealMode": "Who controls the reveal",
    "pictureRoundSettings.revealModeTimer": "Timer",
    "pictureRoundSettings.revealModeModerator": "Moderator clicks",
    "pictureRoundSettings.revealStyle": "Reveal style",
    "pictureRoundSettings.revealStyleBlur": "Blur",
    "pictureRoundSettings.revealStyleMosaic": "Mosaic (random tiles)",
    "pictureRoundSettings.revealDuration": "Full reveal takes (seconds)",
    "pictureRoundSettings.revealStep": "Each click reveals (%)",

    "pictureQuestionEditor.imageUrlPlaceholder": "Image URL",
    "pictureQuestionEditor.answerPlaceholder": "Correct answer (for the moderator)",

    "themeEditor.startFromPreset": "Start from a preset",
    "themeEditor.choosePreset": "Choose a built-in theme…",
    "themeEditor.themeName": "Theme name",
    "themeEditor.colors": "Colors",
    "themeEditor.colorBackground": "Background",
    "themeEditor.colorSurface": "Surface (cards)",
    "themeEditor.colorInk": "Text",
    "themeEditor.colorInkMuted": "Muted text",
    "themeEditor.colorAccent": "Accent",
    "themeEditor.colorAccentInk": "Text on accent",
    "themeEditor.fonts": "Fonts",
    "themeEditor.fontDisplay": "Display font (headings)",
    "themeEditor.fontBody": "Body font",
    "themeEditor.fontMono": "Monospace font (labels, timers)",
    "themeEditor.buzzInAnimation": "Buzz-in animation",
    "themeEditor.buttonPressAnimation": "Button press animation",
    "themeEditor.buttonPressSound": "Button press sound",
    "themeEditor.buttonPressSoundHint":
      "Plays on every button press. Leave empty to use a small built-in click.",
    "themeEditor.buttonPressSoundUpload": "Upload an MP3",
    "themeEditor.buttonPressSoundLoaded": "Button press sound loaded",
    "themeEditor.buttonPressSoundRemove": "Remove",
    "themeEditor.buttonPressSoundTooLarge":
      "That file is too large — please choose an MP3 under 1 MB.",
    "themeEditor.buttonPressSoundReadError": "Could not read that file. Please try again.",
    "themeEditor.backgroundMusic": "Background music",
    "themeEditor.backgroundMusicUpload": "Upload an MP3",
    "themeEditor.backgroundMusicLoaded": "Background track loaded",
    "themeEditor.backgroundMusicRemove": "Remove",
    "themeEditor.backgroundMusicTooLarge":
      "That file is too large — please choose an MP3 under 8 MB.",
    "themeEditor.backgroundMusicReadError": "Could not read that file. Please try again.",
  },
  pl: {
    "nav.lobby": "Lobby",
    "nav.game": "Gra",
    "nav.creator": "Kreator",
    "nav.scores": "Wyniki",

    "scoresScreen.showToEveryone": "Pokaż wyniki wszystkim",
    "scoresScreen.hideFromEveryone": "Ukryj wyniki przed wszystkimi",
    "app.title": "QuizGame",

    "createJoin.hostTab": "Stwórz grę",
    "createJoin.joinTab": "Dołącz do gry",
    "createJoin.sessionCode": "Kod sesji",
    "createJoin.yourName": "Twoje imię",
    "createJoin.namePlaceholder": "Marta",
    "createJoin.quizFile": "Plik z quizem (opcjonalnie)",
    "createJoin.quizFileLoaded": "Wybrany quiz: {title}",
    "createJoin.tryPictureDemoBlur": "Wypróbuj zgadywanie obrazka (rozmycie)",
    "createJoin.tryPictureDemoMosaic": "Wypróbuj zgadywanie obrazka (mozaika)",
    "createJoin.tryFamiliadaDemo": "Familiada (studio teleturnieju)",
    "createJoin.tryThemedDemosHint":
      "Albo wypróbuj motyw z dopasowanym quizem demo (Familiada ma własne studio, więc motyw jej nie dotyczy):",
    "createJoin.tryThemedDemo": "Wypróbuj {theme}",
    "createJoin.pictureRevealSettingsHint":
      "Odsłanianie w rundzie z obrazkiem (dotyczy przycisków demo powyżej)",
    "createJoin.errorNoName": "Najpierw wpisz swoje imię.",
    "createJoin.errorNotConnected": "Brak połączenia z serwerem — spróbuj ponownie za chwilę.",
    "createJoin.createButton": "Stwórz sesję",
    "createJoin.joinButton": "Dołącz do sesji",

    "waitingRoom.sessionCode": "Kod sesji",
    "waitingRoom.shareHint": "Udostępnij ten kod — gracze wpisują go, aby dołączyć.",
    "waitingRoom.scanToJoin": "Lub zeskanuj, aby dołączyć od razu",
    "waitingRoom.noTeam": "Bez drużyny",
    "waitingRoom.nobodyHere": "Jeszcze nikogo tu nie ma.",
    "waitingRoom.host": "prowadzący",
    "waitingRoom.waitingForHost": "Oczekiwanie na rozpoczęcie gry przez prowadzącego…",
    "waitingRoom.hostControls": "Panel prowadzącego",
    "waitingRoom.newTeamPlaceholder": "Nazwa nowej drużyny",
    "waitingRoom.addTeam": "Dodaj drużynę",
    "waitingRoom.startGame": "Rozpocznij grę",
    "waitingRoom.waitingForPlayers": "Oczekiwanie na graczy…",
    "waitingRoom.startNewGame": "Rozpocznij nową grę",

    "scoreboard.title": "Wyniki",
    "scoreboard.noTeam": "Bez drużyny",
    "scoreboard.manual": "ręcznie",

    "manualScore.title": "Przyznaj punkty ręcznie",
    "manualScore.award": "Przyznaj",

    "timerSettings.autoOpenAbcd": "Automatycznie otwórz ABCD, gdy nikt się nie zgłosi",
    "timerSettings.autoCloseAbcd": "Automatycznie zamknij ABCD po upływie czasu",
    "timerSettings.buzzInTimeout": "Czas na zgłoszenie (s)",
    "timerSettings.abcdTimeout": "Czas na ABCD (s)",
    "timerSettings.apply": "Zastosuj ustawienia czasu",
    "timerSettings.scopeCurrentQuestion": "Tylko to pytanie",
    "timerSettings.scopeAllQuestions": "Wszystkie pytania od teraz",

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

    "familiada.whichAnswer": "Jakiej odpowiedzi udzielili?",
    "familiada.wrongGuess": "Zła odpowiedź",
    "familiada.revealOrStrike": "Odsłoń podaną odpowiedź albo zapisz błąd",
    "familiada.strike": "Błąd",
    "familiada.stealOpen": "Przejęcie! Jedna odpowiedź wygrywa całą pulę.",
    "familiada.inControl": "Drużyna gracza {name} kontroluje tablicę",
    "createJoin.joinAsObserver": "Dołącz jako obserwator",
    "createJoin.joinAsObserverHint": "Tylko oglądanie — bez zgłaszania się i punktów",
    "playerView.observing": "Oglądasz jako obserwator.",
    "lobby.observerTag": "obserwator",
    "game.questionCounter": "Pytanie {current} / {total}",
    "game.isAnswering": "Odpowiada {name}…",
    "familiada.teamAnswering": "Odpowiada drużyna: {team}",
    "familiada.sum": "Suma",
    "familiada.faceoffOpen": "Pojedynek — odpowiada ten, kto zgłosił się pierwszy",
    "familiada.faceoffPassedTo":
      "Pytanie przechodzi na {team} — osoba, która jeszcze nie próbowała",
    "familiada.faceoffExhausted": "Każdy miał już swoją próbę w pojedynku.",
    "familiada.answeringNow": "Odpowiada {name} — zatwierdź albo zapisz błąd",
    "familiada.opponentConferring": "Dwa błędy — drużyna przeciwna ma teraz chwilę na naradę",
    "familiada.revealRemaining": "Odsłoń pozostałe odpowiedzi",
    "familiada.yourTurn": "Twoja kolej na odpowiedź",
    "familiada.waitingOn": "Odpowiada {name}",

    "pictureHostView.revealMore": "Odsłoń więcej",
    "pictureHostView.fullscreenOn": "Pełny ekran dla graczy",
    "pictureHostView.fullscreenOff": "Wyłącz pełny ekran dla graczy",

    "pictureRevealSettings.modeTimer": "Automatycznie (timer)",
    "pictureRevealSettings.modeModerator": "Krok po kroku (moderator)",
    "pictureRevealSettings.duration": "Pełne odsłonięcie trwa (sekundy)",
    "pictureRevealSettings.step": "Każde kliknięcie odsłania (%)",
    "pictureRevealSettings.apply": "Zastosuj ustawienia odsłaniania",

    "roundSwitcher.round": "Runda",

    "loadQuizControl.label": "Wczytaj inny quiz",
    "createJoin.chooseQuiz": "Wybierz quiz",
    "common.close": "Zamknij",

    "audio.mute": "Wycisz",
    "audio.unmute": "Włącz dźwięk",

    "theme.switcherLabel": "Motyw",

    "language.label": "Język",

    "nav.testMode": "Test",
    "testMode.title": "Tryb testowy",
    "testMode.description":
      "Każdy przycisk od razu uruchamia sesję testową, którą możesz zacząć bez graczy. Poniżej pojawi się kod QR i skrót do widoku gracza.",
    "testMode.gameMode": "Tryb gry",
    "testMode.modeClassicQuiz": "Klasyczny quiz",
    "testMode.modeGuessThePicture": "Zgadnij obrazek",
    "testMode.modeFamiliada": "Familiada",
    "testMode.theme": "Motyw",
    "testMode.start": "Uruchom sesję testową",
    "testMode.starting": "Uruchamiam sesję testową…",
    "testMode.moderatorName": "Tester (moderator)",
    "testMode.sessionReady": "Sesja {code} gotowa",
    "testMode.openAsPlayer": "Otwórz jako gracz (nowa karta)",

    "creator.title": "Kreator quizu",
    "creator.titlePlaceholder": "Tytuł quizu",
    "creator.titleError": "Najpierw nadaj quizowi tytuł.",
    "creator.round1": "Runda 1",
    "creator.roundMode": "Tryb rundy",
    "creator.roundModeClassicQuiz": "Classic quiz",
    "creator.roundModeGuessThePicture": "Zgadnij obrazek",
    "creator.addQuestion": "Dodaj pytanie",
    "creator.theme": "Motyw",
    "creator.exportFile": "Eksportuj plik quizu",
    "creator.exportDownloaded": "Pobrano.",

    "roundSettings.legend": "Czas trwania rundy",
    "roundSettings.autoOpenAbcd": "Automatycznie otwórz ABCD, gdy nikt się nie zgłosi",
    "roundSettings.buzzInTimeout": "Czas na zgłoszenie (sekundy)",
    "roundSettings.abcdDuration": "Czas trwania ABCD (sekundy)",

    "questionEditor.promptPlaceholder": "Treść pytania",
    "questionEditor.remove": "Usuń",
    "questionEditor.markCorrect": "Oznacz opcję {number} jako poprawną",
    "questionEditor.optionPlaceholder": "Opcja {number}",
    "questionEditor.addOption": "Dodaj opcję",

    "pictureRoundSettings.legend": "Ustawienia odsłaniania",
    "pictureRoundSettings.revealMode": "Kto kontroluje odsłanianie",
    "pictureRoundSettings.revealModeTimer": "Czas",
    "pictureRoundSettings.revealModeModerator": "Kliknięcia prowadzącego",
    "pictureRoundSettings.revealStyle": "Styl odsłaniania",
    "pictureRoundSettings.revealStyleBlur": "Rozmycie",
    "pictureRoundSettings.revealStyleMosaic": "Mozaika (losowe kafelki)",
    "pictureRoundSettings.revealDuration": "Pełne odsłonięcie zajmuje (sekundy)",
    "pictureRoundSettings.revealStep": "Każde kliknięcie odsłania (%)",

    "pictureQuestionEditor.imageUrlPlaceholder": "URL obrazka",
    "pictureQuestionEditor.answerPlaceholder": "Poprawna odpowiedź (dla prowadzącego)",

    "themeEditor.startFromPreset": "Zacznij od gotowego motywu",
    "themeEditor.choosePreset": "Wybierz wbudowany motyw…",
    "themeEditor.themeName": "Nazwa motywu",
    "themeEditor.colors": "Kolory",
    "themeEditor.colorBackground": "Tło",
    "themeEditor.colorSurface": "Powierzchnia (karty)",
    "themeEditor.colorInk": "Tekst",
    "themeEditor.colorInkMuted": "Tekst przygaszony",
    "themeEditor.colorAccent": "Akcent",
    "themeEditor.colorAccentInk": "Tekst na akcencie",
    "themeEditor.fonts": "Czcionki",
    "themeEditor.fontDisplay": "Czcionka nagłówków",
    "themeEditor.fontBody": "Czcionka tekstu",
    "themeEditor.fontMono": "Czcionka monospace (etykiety, timery)",
    "themeEditor.buzzInAnimation": "Animacja zgłoszenia",
    "themeEditor.buttonPressAnimation": "Animacja wciśnięcia przycisku",
    "themeEditor.buttonPressSound": "Dźwięk wciśnięcia przycisku",
    "themeEditor.buttonPressSoundHint":
      "Odtwarzany przy każdym wciśnięciu przycisku. Zostaw puste, aby użyć wbudowanego kliknięcia.",
    "themeEditor.buttonPressSoundUpload": "Wgraj plik MP3",
    "themeEditor.buttonPressSoundLoaded": "Wczytano dźwięk przycisku",
    "themeEditor.buttonPressSoundRemove": "Usuń",
    "themeEditor.buttonPressSoundTooLarge": "Ten plik jest za duży — wybierz MP3 poniżej 1 MB.",
    "themeEditor.buttonPressSoundReadError": "Nie udało się odczytać pliku. Spróbuj ponownie.",
    "themeEditor.backgroundMusic": "Muzyka w tle",
    "themeEditor.backgroundMusicUpload": "Wgraj plik MP3",
    "themeEditor.backgroundMusicLoaded": "Wczytano utwór w tle",
    "themeEditor.backgroundMusicRemove": "Usuń",
    "themeEditor.backgroundMusicTooLarge": "Ten plik jest za duży — wybierz MP3 poniżej 8 MB.",
    "themeEditor.backgroundMusicReadError": "Nie udało się odczytać pliku. Spróbuj ponownie.",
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
