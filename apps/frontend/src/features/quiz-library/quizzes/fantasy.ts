import { p, q, type LibraryQuizDefinition } from "../define-library-quiz.js";

/** Books, films and series. Ordered easy → medium → hard: 1–7 easy, 8–14 medium, 15–20 hard. */
export const fantasyQuiz: LibraryQuizDefinition = {
  id: "library-fantasy",
  title: "Fantasy",
  questions: [
    // Łatwe
    q("Jak nazywa się smok z „Hobbita”?", "Smaug", ["Glaurung", "Ancalagon", "Drogon"]),
    q("Jak nazywa się bard, najlepszy przyjaciel Geralta?", "Jaskier", [
      "Zoltan",
      "Regis",
      "Milva",
    ]),
    q("Jak nazywa się lew, władca Narnii?", "Aslan", ["Mufasa", "Simba", "Reepicheep"]),
    q("Kto jest autorem cyklu „Świat Dysku”?", "Terry Pratchett", [
      "Neil Gaiman",
      "Douglas Adams",
      "Brandon Sanderson",
    ]),
    q("Na podstawie jakiego cyklu książek powstał serial „Gra o tron”?", "Pieśń Lodu i Ognia", [
      "Koło Czasu",
      "Archiwum Burzowego Światła",
      "Malazańska Księga Poległych",
    ]),
    q("Którego boga synem jest Percy Jackson?", "Posejdona", ["Zeusa", "Hadesa", "Apollina"]),
    q("Jak ma na imię smoczyca Eragona?", "Saphira", ["Glaedr", "Thorn", "Firnen"]),
    // Średnie
    q("Jak miał na imię Gollum, zanim został Gollumem?", "Sméagol", ["Déagol", "Beorn", "Bard"]),
    q("Jak Bilbo nazwał swój elficki sztylet, który później dostał Frodo?", "Żądło", [
      "Orkrist",
      "Glamdring",
      "Narsil",
    ]),
    q("Na grzbiecie jakiego stworzenia stoją cztery słonie dźwigające Świat Dysku?", "Żółwia", [
      "Wieloryba",
      "Smoka",
      "Węża",
    ]),
    q("Jak nazywa się największe miasto Świata Dysku?", "Ankh-Morpork", [
      "Lankhmar",
      "Quirm",
      "Pseudopolis",
    ]),
    q("Kto napisał „Amerykańskich bogów” i „Gwiezdny pył”?", "Neil Gaiman", [
      "Stephen King",
      "China Miéville",
      "Terry Pratchett",
    ]),
    q("Kto napisał cykl „Ziemiomorze”?", "Ursula K. Le Guin", [
      "Marion Zimmer Bradley",
      "Anne McCaffrey",
      "Robin Hobb",
    ]),
    q("Z jakiej krainy pochodzi Conan Barbarzyńca?", "Z Cymmerii", [
      "Z Aquilonii",
      "Ze Stygii",
      "Z Hyrkanii",
    ]),
    q("Jak nazywa się dajmon Lyry w „Mrocznych materiach”?", "Pantalaimon", [
      "Stelmaria",
      "Hester",
      "Kirjava",
    ]),
    // Trudne
    q(
      "Jak nazywa się cykl Patricka Rothfussa, którego pierwszy tom to „Imię wiatru”?",
      "Kroniki Królobójcy",
      ["Archiwum Burzowego Światła", "Koło Czasu", "Malazańska Księga Poległych"],
    ),
    q("Skąd bierze się moc allomantów w „Z mgły zrodzonym”?", "Ze spalania połkniętych metali", [
      "Z run wyrytych na skórze",
      "Z krwi smoków",
      "Z pieśni",
    ]),
    q("Kto dokończył „Koło Czasu” po śmierci Roberta Jordana?", "Brandon Sanderson", [
      "Steven Erikson",
      "Joe Abercrombie",
      "Patrick Rothfuss",
    ]),
    q("Jak brzmi prawdziwe imię maga Krogulca z „Ziemiomorza”?", "Ged", [
      "Ogion",
      "Vetch",
      "Arren",
    ]),
    q(
      "Jak nazywa się bimbrownik i egzorcysta-amator z opowiadań Andrzeja Pilipiuka?",
      "Jakub Wędrowycz",
      ["Semen Korczaszko", "Pan Samochodzik", "Szymon Szczupak"],
    ),
    q("Jak nazywa się bohater „Pana Lodowego Ogrodu” Jarosława Grzędowicza?", "Vuko Drakkainen", [
      "Jakub Wędrowycz",
      "Mordimer Madderdin",
      "Hieronim Kluczewski",
    ]),
    q(
      "Losy którego oddziału śledzimy w „Ogrodach Księżyca”, pierwszym tomie Malazańskiej Księgi Poległych?",
      "Podpalaczy Mostów",
      ["Czarnej Kompanii", "Szarych Mieczy", "Karmazynowej Gwardii"],
    ),
  ],
  blurPictures: [
    p("/pictures/fantasy/f-gandalf.webp", "Gandalf („Władca Pierścieni”)"),
    p("/pictures/fantasy/f-frodo.webp", "Frodo Baggins („Władca Pierścieni”)"),
    p("/pictures/fantasy/f-gollum.webp", "Gollum („Władca Pierścieni”)"),
    p("/pictures/fantasy/f-aragorn.webp", "Aragorn („Władca Pierścieni”)"),
    p("/pictures/fantasy/f-legolas.webp", "Legolas („Władca Pierścieni”)"),
    p("/pictures/fantasy/f-galadriela.webp", "Galadriela („Władca Pierścieni”)"),
    p("/pictures/fantasy/f-oko-saurona.webp", "Oko Saurona („Władca Pierścieni”)"),
    p("/pictures/fantasy/f-balrog.webp", "Balrog („Władca Pierścieni”)"),
    p("/pictures/fantasy/f-smaug.webp", "Smaug („Hobbit”)"),
    p("/pictures/fantasy/f-hobbiton.webp", "Hobbiton („Władca Pierścieni”)"),
    p("/pictures/fantasy/f-minas-tirith.webp", "Minas Tirith („Władca Pierścieni”)"),
    p("/pictures/fantasy/f-daenerys.webp", "Daenerys Targaryen („Gra o tron”)"),
    p("/pictures/fantasy/f-jon-snow.webp", "Jon Snow („Gra o tron”)"),
    p("/pictures/fantasy/f-tyrion.webp", "Tyrion Lannister („Gra o tron”)"),
    p("/pictures/fantasy/f-tron.webp", "Żelazny Tron („Gra o tron”)"),
  ],
  mosaicPictures: [
    p("/pictures/fantasy/f-nocny-krol.webp", "Nocny Król („Gra o tron”)"),
    p("/pictures/fantasy/f-drogon.webp", "Drogon („Gra o tron”)"),
    p("/pictures/fantasy/f-geralt-netflix.webp", "Geralt („Wiedźmin”, Netflix)"),
    p("/pictures/fantasy/f-yennefer.webp", "Yennefer („Wiedźmin”, Netflix)"),
    p("/pictures/fantasy/f-jaskier.webp", "Jaskier („Wiedźmin”, Netflix)"),
    p("/pictures/fantasy/f-aslan.webp", "Aslan („Opowieści z Narnii”)"),
    p("/pictures/fantasy/f-biala-czarownica.webp", "Biała Czarownica („Opowieści z Narnii”)"),
    p("/pictures/fantasy/f-shrek.webp", "Shrek"),
    p("/pictures/fantasy/f-jack-sparrow.webp", "Jack Sparrow („Piraci z Karaibów”)"),
    p("/pictures/fantasy/f-kapelusznik.webp", "Szalony Kapelusznik („Alicja w Krainie Czarów”)"),
    p("/pictures/fantasy/f-diabolina.webp", "Czarownica („Czarownica”/Maleficent)"),
    p("/pictures/fantasy/f-faun.webp", "Faun („Labirynt Fauna”)"),
    p("/pictures/fantasy/f-newt.webp", "Newt Skamander („Fantastyczne zwierzęta”)"),
    p("/pictures/fantasy/f-conan.webp", "Conan Barbarzyńca"),
  ],
};
