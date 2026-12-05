const formularz = document.getElementById("sortowanie");
const wyborAlgorytmu = document.getElementById("algorytm");
const pole = document.getElementById("liczby");
const przycisk = document.getElementById("sortuj");
const blad = document.getElementById("blad");
const wynik = document.getElementById("wynik");
const posortowane = document.getElementById("posortowane");
const operacje = document.getElementById("operacje");

let aktywneZadanie = null;

function wyczyscWynik() {
    wynik.hidden = true;
    blad.textContent = "";
}

wyborAlgorytmu.addEventListener("change", () => {
    wyczyscWynik();
    //anulujemy żądanie po zmianie wyboru, żeby stary wynik nie wrócił
    aktywneZadanie?.abort();
});

//obsługujemy wysłanie formularza po kliknięciu przycisku
formularz.addEventListener("submit", async (zdarzenie) => {
    zdarzenie.preventDefault();
    if (przycisk.disabled) {
        return;
    }
    wyczyscWynik();

    //rozdzielamy tekst po przecinkach i białych znakach
    const fragmenty = pole.value.split(/[\s,]+/).filter(Boolean);
    //sprawdzamy, czy wszystkie fragmenty są liczbami całkowitymi
    if (fragmenty.some((fragment) => !/^[+-]?\d+$/.test(fragment))) {
        blad.textContent = "Wpisz liczby całkowite oddzielone przecinkami lub spacjami.";
        return;
    }
    const elementy = fragmenty.map(Number);

    przycisk.disabled = true;
    const kontroler = new AbortController();
    aktywneZadanie = kontroler;
    //wysyłamy liczby do Flaska
    try {
        const odpowiedz = await fetch(wyborAlgorytmu.value, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ elementy }),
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
        posortowane.textContent = ostatniKrok.stan.join(", ");
        operacje.textContent = dane.liczbaOperacji;
        wynik.hidden = false;
    } catch {
        if (!kontroler.signal.aborted) {
            blad.textContent = "Nie udało się pobrać wyniku. Spróbuj ponownie.";
        }
    } finally {
        aktywneZadanie = null;
        przycisk.disabled = false;
    }
});