# QuizGame — Założenia projektu

> Dokument bazowy. Wszystkie kolejne decyzje architektoniczne i implementacyjne odwołują się do niego. Zmiany założeń biznesowych powinny być tu odzwierciedlane, zanim wpłyną na kod.

## 1. Cel projektu

Aplikacja webowa do prowadzenia quizów / gier towarzyskich na żywo, w stylu Kahoot / Jackbox, ale z dużo większym naciskiem na ręczną kontrolę moderatora, tryby drużynowe i rozbudowane, wymienne motywy graficzne (theme). Projekt pełni dwie role:

1. **Narzędzie użytkowe** — realna gra na imprezy / eventy, używana lokalnie (LAN) lub przez internet.
2. **Element portfolio** — kod ma być referencyjnym przykładem czystej architektury, wartym pokazania rekruterom.

## 2. Założenia niefunkcjonalne (jak to ma być zbudowane)

### 2.1 Wdrożenie / dostępność

- **Tryb LAN**: aplikacja musi dać się odpalić lokalnie (np. na laptopie prowadzącego) i być dostępna dla innych urządzeń w tej samej sieci (telefony graczy łączą się przez przeglądarkę, bez instalacji).
- **Tryb hostowany**: ta sama aplikacja (bez zmian w kodzie) musi dać się wystawić publicznie (globalny dostęp), żeby mogła działać jako pozycja portfolio i być grywalna zdalnie.
- Wymaganie to wymusza: brak twardych założeń o adresie/hoście w kodzie, konfigurację przez zmienne środowiskowe, działanie w oparciu o WebSockety/HTTP bez zależności specyficznych dla jednego dostawcy chmury.

### 2.2 Jakość kodu

- **Zakaz magic numbers / magic stringów** — wszystko jako nazwane stałe/konfiguracja z jasnym znaczeniem.
- **Zakaz nienazwanych/nieopisowych zmiennych** — nazewnictwo ma nieść znaczenie domenowe (np. `firstCorrectResponderId`, nie `x`).
- **Minimalna liczba komentarzy** — kod ma być samodokumentujący się dzięki nazwom i strukturze; komentarz tylko tam, gdzie wyjaśnia *dlaczego*, nie *co*.
- **SOLID i dobre praktyki** — jawny podział na warstwy (domena / aplikacja / infrastruktura / UI), wstrzykiwanie zależności, małe jednostki odpowiedzialności.
- **Czytelność > zwięzłość** — dłuższy, ale jednoznaczny kod jest preferowany nad "sprytnymi" skrótami.
- Konsekwencja: konieczne są zautomatyzowane narzędzia wymuszające te zasady (linter reguł typu `no-magic-numbers`, formatter, ewentualnie code review checklist / CI).

## 3. Założenia biznesowe (funkcjonalne)

### 3.1 Role użytkowników

- **Moderator / Prowadzący (Host)** — tworzy quiz lub wybiera istniejący, zarządza sesją, steruje przebiegiem pytań, ręcznie przyznaje/koryguje punkty.
- **Gracz (Player)** — dołącza do sesji/lobby (LAN lub globalnie), gra solo lub w drużynie, odpowiada z własnego urządzenia (telefon/laptop).
- **Twórca quizu (Author)** — tworzy treść quizu w kreatorze: pytania, rundy, konkurencje customowe, motyw graficzny. Może (ale nie musi) być tą samą osobą co moderator.

### 3.2 Sesja gry (Lobby → Gra)

- Moderator tworzy **sesję gry** na bazie wybranego quizu; generowany jest kod/link dołączenia.
- Gracze dołączają do **lobby** przed startem, wpisując nick (i ew. wybierając/będąc przydzielanym do drużyny).
- Moderator konfiguruje **drużyny**: dowolna liczba drużyn, konfigurowalne nazwy.
- **Punktacja** jest konfigurowalna per sesja/quiz: punkty mogą trafiać tylko do gracza, tylko do drużyny, albo do obu (z rozbiciem widocznym w profilu gracza — punkty "zwykłe" vs punkty przyznane ręcznie/poza standardowym trybem ABCD są odróżnialne, ale sumują się do wyniku drużyny).
- Gra toczy się rundami — sekwencją pytań/konkurencji różnych typów (patrz 3.4), zarządzaną przez moderatora.

### 3.3 Zasady punktacji (ogólne)

- Poprawna odpowiedź → punkt bazowy.
- Pierwszy gracz z poprawną odpowiedzią → premia (bonus) za szybkość.
- Punkty przyznane **ręcznie przez moderatora** (poza standardowym trybem ABCD) są oznaczone w profilu gracza jako odrębna kategoria od puli "systemowej", ale nadal wliczają się do wyniku drużyny.
- Błędna odpowiedź w trybie "kto pierwszy" **nie** przekazuje punktów drużynie przeciwnej.

### 3.4 Tryby gry / typów pytań

Wspólny rdzeń przepływu dla trybów "kto pierwszy" (buzzer-style):

1. **Faza zgłoszeń** — pytanie/materiał jest pokazywany, gracze mogą się "zgłosić" (buzz) ze swojego urządzenia. Aplikacja pokazuje kolejność zgłoszeń (kto pierwszy).
2. **Faza rozstrzygnięcia przez moderatora** — moderator widzi, kto się zgłosił jako pierwszy, i **ręcznie** akceptuje/odrzuca odpowiedź (odpowiedź mogła paść ustnie w pokoju), przyznając punkty.
3. **Faza ABCD (opcjonalna/następcza)** — jeśli nikt się nie zgłosił, albo moderator zdecyduje (albo automatycznie po konfigurowalnym timeoucie), pytanie przechodzi w tryb ABCD, gdzie odpowiadają wszyscy jednocześnie. Zamknięcie pytania: po konfigurowalnym czasie **lub** ręcznie przez moderatora.
4. Moderator zawsze może **nadpisać** dowolny wynik systemowy (bo gracze są w jednym pokoju i mogą odpowiadać ustnie).

Konkretne typy pytań/konkurencji budowane na tym rdzeniu:

- **Pytanie klasyczne (quiz)** — treść pytania + faza zgłoszeń + faza ABCD, jak opisano wyżej.
- **Zgadnij utwór / motyw (Guess the Song/Theme)** — odtwarzany jest fragment audio (piosenka/soundtrack z gry/filmu); gracz zgłasza się i podaje nazwę ustnie/moderator rozstrzyga; następczo dostępny tryb ABCD z podpowiedziami.
- **Zgadnij po fragmencie obrazu (Progressive Reveal)** — obraz (screenshot z filmu/gry) stopniowo się odsłania/rozmywa mniej z czasem. Zgłoszenie się gracza **zatrzymuje** odsłanianie i uruchamia jego indywidualny timer na odpowiedź. Jeśli moderator odrzuci odpowiedź:
  - gracz dostaje **konfigurowalny timeout** (karę: nie może zgłosić się ponownie przez X sekund),
  - cała jego **drużyna** dostaje także timeout, ale **krótszy** niż kara gracza (oba czasy konfigurowalne),
  - po odrzuceniu odsłanianie obrazu wznawia się.
- **Familiada (Feud-style)** — moderator wprowadza odpowiedzi graczy na bieżąco wg przygotowanego klucza punktowego (lista odpowiedzi z przypisaną wartością); punkty przyznawane zgodnie z trafieniem w klucz, w pełni nadzorowane przez moderatora.
- **Konkurencja customowa** — twórca quizu opisuje dowolne zadanie (także fizyczne, odbywające się poza aplikacją) i moderator ręcznie przyznaje punkty wedle własnego uznania — aplikacja daje tylko interfejs do wpisania punktów per gracz/drużyna.

### 3.5 Konfigurowalność trybu ABCD

- Możliwość ustawienia, czy tryb ABCD pojawia się automatycznie po timeoucie, czy tylko ręcznie z akcji moderatora.
- Czas trwania fazy ABCD konfigurowalny (timeout) lub bez limitu — do ręcznego zamknięcia przez moderatora.

### 3.6 Motywy (Themes)

- Quiz/sesja może mieć wgrany **motyw graficzny** zmieniający wygląd lobby i ekranów gry (np. Gra o Tron, Harry Potter, konkretna gra wideo).
- Motyw to coś więcej niż tło — obejmuje m.in. czcionki, kolorystykę, animacje przejść, dźwięki/efekty, elementy dekoracyjne charakterystyczne dla danego klimatu.
- Motywy są **wgrywane z zewnątrz** jako pakiet danych (np. paczka zasobów + plik konfiguracyjny), tworzony (opcjonalnie z pomocą AI) w kreatorze — **bez ingerencji w kod aplikacji**. Aplikacja musi być zaprojektowana z jasno zdefiniowanym "theme contract" (interfejsem), który silnik renderujący konsumuje niezależnie od zawartości konkretnego motywu.

### 3.7 Kreator quizów

- Tworzenie quizów: pytania, rundy, typy konkurencji, klucz punktacji (np. dla Familiady), ustawienia trybu ABCD i timeoutów.
- Zarządzanie motywami: przypisywanie/wgrywanie motywu do quizu.
- Podgląd/testowanie przebiegu quizu przed sesją na żywo.

## 4. Poza zakresem tej wersji (do rozważenia later / nie blokuje architektury)

- Trwałe konta użytkowników / logowanie (na start zakładamy sesje efemeryczne z kodem dołączenia; jeśli pojawi się potrzeba kont, powinno to wejść jako osobny, wymienny moduł uwierzytelniania).
- Płatności / monetyzacja.
- Aplikacja natywna mobilna — na start: responsywna strona webowa (mobile-first dla widoku gracza).

## 5. Otwarte pytania do doprecyzowania w kolejnych iteracjach

- Limit liczby graczy/drużyn na sesję (skalowalność w trybie hostowanym).
- Trwałość danych: czy wyniki/historia sesji mają być zapisywane trwale (baza danych) czy sesja jest efemeryczna po zakończeniu.
- Moderacja wielu jednoczesnych sesji na jednym wdrożeniu hostowanym (multi-tenancy) — istotne dla skalowania w chmurze.
