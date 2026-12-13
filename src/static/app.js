const formularz = document.getElementById("sortowanie");
const wyborAlgorytmu = document.getElementById("algorytm");
const pole = document.getElementById("liczby");
const przycisk = document.getElementById("sortuj");
const przyciskGeneruj = document.getElementById("generuj-losowe");
const blad = document.getElementById("blad");
const wynik = document.getElementById("wynik");
const posortowane = document.getElementById("posortowane");
const operacje = document.getElementById("operacje");
const slupki = document.getElementById("slupki");
const opisKroku = document.getElementById("opis-kroku");
const poprzedniKrok = document.getElementById("poprzedni-krok");
const nastepnyKrok = document.getElementById("nastepny-krok");

let aktywneZadanie = null;
let przebiegSortowania = null;
let numerKroku = 0;

//czyścimy poprzedni wynik i resetujemy wizualizację
function wyczyscWynik() {
    wynik.hidden = true;
    blad.textContent = "";
    posortowane.textContent = "";
    operacje.textContent = "";
    przebiegSortowania = null;
    numerKroku = 0;
    slupki.replaceChildren();
    slupki.scrollLeft = 0;
    opisKroku.textContent = "";
    poprzedniKrok.disabled = true;
    nastepnyKrok.disabled = true;
}

//dostaje numer kroku i na jego podstawie aktualizuje słupki, ich kolory, opis oraz przyciski
function pokazKrok(numer) {
    if (przebiegSortowania === null || numer < 0 || numer > przebiegSortowania.kroki.length) {
        return;
    }
    numerKroku = numer;

    //krok 0 pokazuje stan początkowy, a tablica kroków zaczyna się od kroku 1
    let stan;
    let indeksyKroku;
    let rodzaj;
    if (numer === 0) {
        stan = przebiegSortowania.stanPoczatkowy;
        indeksyKroku = [];
        rodzaj = "Stan początkowy";
    } else {
        const krok = przebiegSortowania.kroki[numer - 1];
        stan = krok.stan;
        indeksyKroku = krok.elementy;
        rodzaj = krok.rodzaj;
    }

    //bierzemy maksymalną liczbę, żeby ustalić proporcje wysokości słupków
    //trzy kropki przekazują liczby z tablicy jako osobne argumenty Math.max
    const maksimum = Math.max(...przebiegSortowania.stanPoczatkowy);

    //przy wstawieniu drugi indeks wskazuje nową pozycję przeniesionej liczby
    let celWstawienia = -1;
    if (rodzaj === "WSTAWIENIE") {
        celWstawienia = indeksyKroku[1];
    }

    //rysujemy słupki i wyróżniamy pozycje objęte operacją
    slupki.replaceChildren();
    for (const [indeks, liczba] of stan.entries()) {
        //tworzymy elementy <li> i <span> w html dla każdego słupka
        const pozycja = document.createElement("li");
        const slupek = document.createElement("span");
        slupek.className = "slupek";
        slupek.style.height = `${liczba / maksimum * 120}px`;
        slupek.setAttribute("aria-hidden", "true");

        if (indeks === celWstawienia) {
            slupek.classList.add("docelowy");
        } else if (indeksyKroku.includes(indeks)) {
            slupek.classList.add("wyrozniony");
        }
        pozycja.append(slupek, liczba.toString());
        slupki.append(pozycja);
    }

    //aktualizujemy opis i blokujemy przyciski na granicach
    opisKroku.textContent = `Krok ${numer} z ${przebiegSortowania.kroki.length} · ${rodzaj}`;
    if (rodzaj === "WSTAWIENIE") {
        opisKroku.textContent += ` · z pozycji ${indeksyKroku[0] + 1} na ${indeksyKroku[1] + 1}`;
    }
    poprzedniKrok.disabled = numer === 0;
    nastepnyKrok.disabled = numer === przebiegSortowania.kroki.length;
}

poprzedniKrok.addEventListener("click", () => pokazKrok(numerKroku - 1));
nastepnyKrok.addEventListener("click", () => pokazKrok(numerKroku + 1));

//anulujemy sortowanie, żeby jego odpowiedź nie przywróciła starego wyniku
function anulujSortowanie() {
    if (aktywneZadanie !== null) {
        aktywneZadanie.abort();
        aktywneZadanie = null;
    }
}

//jeśli zmieni się algorytm, czyścimy wynik i anulujemy sortowanie
wyborAlgorytmu.addEventListener("change", () => {
    wyczyscWynik();
    anulujSortowanie();
    przycisk.disabled = przyciskGeneruj.disabled;
});

//generujemy losowe liczby po kliknięciu przycisku
przyciskGeneruj.addEventListener("click", async () => {
    wyczyscWynik();
    anulujSortowanie();

    przyciskGeneruj.disabled = true;
    przycisk.disabled = true;

    try {
        //pobieramy losowe liczby z Flaska
        const odpowiedz = await fetch("/api/dane/losowe", {
            cache: "no-store"
        });

        if (!odpowiedz.ok) {
            throw new Error("Błąd serwera");
        }

        //wpisujemy otrzymane liczby do pola tekstowego
        const dane = await odpowiedz.json();
        pole.value = dane.elementy.join(", ");

    } catch {
        blad.textContent = "Nie udało się wygenerować liczb.";
    } finally {
        przyciskGeneruj.disabled = false;
        przycisk.disabled = false;
    }
});

//obsługujemy sortowanie po wysłaniu formularza
formularz.addEventListener("submit", async (zdarzenie) => {
    zdarzenie.preventDefault();
    if (przycisk.disabled) {
        return;
    }
    wyczyscWynik();

    const tekst = pole.value;

    przycisk.disabled = true;
    //kontroler pozwala anulować fetch, jeśli użytkownik wyśle formularz ponownie
    const kontroler = new AbortController();
    aktywneZadanie = kontroler;
    //wysyłamy tekst do Flaska
    try {
        const odpowiedz = await fetch(wyborAlgorytmu.value, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({tekst}),
            signal: kontroler.signal,
        });
        const dane = await odpowiedz.json();

        if (kontroler.signal.aborted) {
            return;
        }
        if (!odpowiedz.ok) {
            blad.textContent = dane.bledy.join(" ");
            return;
        }

        //ostatni krok zawiera końcowy stan listy
        const ostatniKrok = dane.kroki[dane.kroki.length - 1];
        let stanKoncowy = dane.stanPoczatkowy;
        if (ostatniKrok && ostatniKrok.stan != null) {
            stanKoncowy = ostatniKrok.stan;
        }
        posortowane.textContent = stanKoncowy.join(", ");
        operacje.textContent = dane.liczbaOperacji;
        przebiegSortowania = dane;
        pokazKrok(0);
        wynik.hidden = false;
    } catch {
        if (!kontroler.signal.aborted) {
            blad.textContent = "Nie udało się pobrać wyniku. Spróbuj ponownie.";
        }
    } finally {
        //tylko bieżące sortowanie może odblokować przycisk
        if (aktywneZadanie === kontroler) {
            aktywneZadanie = null;
            przycisk.disabled = false;
        }
    }
});