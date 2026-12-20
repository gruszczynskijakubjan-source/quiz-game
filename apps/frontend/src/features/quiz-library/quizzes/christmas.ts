import { q, type LibraryQuizDefinition } from "../define-library-quiz.js";

/**
 * Christmas trivia, half biblical and half customs from around the world.
 * Ordered easy → medium → hard, as the comments below mark them.
 *
 * Where historians disagree (the pagan origin of the date, the month Jesus
 * was born in) the prompt says so, rather than stating a theory as fact.
 * Questions only, no picture rounds.
 */
export const christmasQuiz: LibraryQuizDefinition = {
  id: "library-christmas",
  title: "Boże Narodzenie",
  questions: [
    // Łatwe
    q("W jakim mieście, według Ewangelii, urodził się Jezus?", "W Betlejem", [
      "W Nazarecie",
      "W Jerozolimie",
      "W Jerychu",
    ]),
    q("Do jakiego kraju Święta Rodzina uciekła przed królem Herodem?", "Do Egiptu", [
      "Do Syrii",
      "Do Grecji",
      "Do Persji",
    ]),
    q(
      "Czym Święty Mikołaj tradycyjnie przypływa na plażę Waikiki na Hawajach?",
      "Tradycyjnym kanu",
      ["Deską surfingową", "Żaglowym katamaranem", "Łodzią ratowników"],
    ),
    q(
      "Co Japończycy tłumnie jedzą na Boże Narodzenie dzięki reklamie z lat 70.?",
      "Kurczaka z KFC",
      ["Burgery z McDonald’s", "Pizzę z Pizza Hut", "Karpia w galarecie"],
    ),
    q("Którą piosenkę jako pierwszą zagrano w kosmosie (grudzień 1965)?", "Jingle Bells", [
      "Cicha noc",
      "Let It Snow",
      "White Christmas",
    ]),
    q("Który święty urządził w 1223 roku w Greccio słynną żywą szopkę?", "Franciszek z Asyżu", [
      "Mikołaj z Miry",
      "Antoni z Padwy",
      "Ignacy Loyola",
    ]),
    q("W jakim dzisiejszym państwie leży Mira, miasto biskupa Mikołaja?", "W Turcji", [
      "W Finlandii",
      "We Włoszech",
      "W Grecji",
    ]),
    // Średnie
    q("Ilu mędrców ze Wschodu przybyło do Jezusa według Biblii?", "Biblia nie podaje liczby", [
      "Trzech",
      "Czterech",
      "Dwunastu",
    ]),
    q("Co znaczy imię Emmanuel, którym Ewangelia Mateusza nazywa Jezusa?", "Bóg z nami", [
      "Bóg zbawia",
      "Książę pokoju",
      "Pomazaniec",
    ]),
    q(
      "Które pogańskie święto, obchodzone dokładnie 25 grudnia, miało według popularnej teorii ustąpić miejsca Bożemu Narodzeniu?",
      "Narodziny Niezwyciężonego Słońca (Sol Invictus)",
      [
        "Uczty na cześć boga Saturna (Saturnalia)",
        "Germańskie święto przesilenia zimowego (Jul)",
        "Rzymskie powitanie Nowego Roku (Kalendy)",
      ],
    ),
    q(
      "Która Ewangelia zupełnie pomija narodziny i dzieciństwo Jezusa, a zaczyna od Jana Chrzciciela i chrztu w Jordanie?",
      "Ewangelia Marka",
      ["Ewangelia Mateusza", "Ewangelia Łukasza", "Żadna, wszystkie je opisują"],
    ),
    q("Na kiedy wielu badaczy wskazuje prawdziwy okres narodzin Jezusa?", "Kwiecień lub wrzesień", [
      "Styczeń lub luty",
      "Czerwiec lub lipiec",
      "Listopad lub grudzień",
    ]),
    q("Jakie zwierzęta przy żłobie wymieniają Ewangelie?", "Żadnych", [
      "Woła i osła",
      "Osła i owce",
      "Wielbłądy i owce",
    ]),
    q(
      "Na czym mieszkańcy Caracas w Wenezueli jeżdżą na poranne msze przed świętami?",
      "Na wrotkach",
      ["Na osłach", "Na hulajnogach", "Na deskorolkach"],
    ),
    q("Jak wielu Australijczyków tradycyjnie spędza Boże Narodzenie?", "Grilluje na plaży", [
      "Jedzie na narty w Alpy Australijskie",
      "Biwakuje na pustyni pod gwiazdami",
      "Ogląda wyścigi konne",
    ]),
    q("Czym na Ukrainie ozdabia się choinkę na szczęście?", "Sztuczną pajęczyną", [
      "Suszonymi rybami",
      "Kluczami",
      "Podkowami",
    ]),
    q("Na jakim instrumencie zagrano w 1818 roku premierę „Cichej nocy”?", "Na gitarze", [
      "Na organach",
      "Na skrzypcach",
      "Na harfie",
    ]),
    // Trudne
    q("Co według tradycji symbolizowała mirra wśród darów mędrców?", "Mękę i śmierć", [
      "Władzę królewską",
      "Boskość",
      "Mądrość",
    ]),
    q(
      "Co oznacza łaciński skrót C+M+B pisany kredą na drzwiach?",
      "Niech Chrystus błogosławi ten dom",
      ["Chrystus, Maryja, Betlejem", "Chrystus Mesjasz Boży", "Chwała Maryi i Bogu"],
    ),
    q(
      "Skąd wziął się renifer Rudolf z czerwonym nosem?",
      "Z książeczki reklamowej domu towarowego",
      ["Z lapońskiej legendy", "Z baśni Andersena", "Z filmu Disneya"],
    ),
  ],
  blurPictures: [],
  mosaicPictures: [],
};
