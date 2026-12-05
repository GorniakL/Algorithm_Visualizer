const formularz = document.getElementById("sortowanie");
const pole = document.getElementById("liczby");
const przycisk = document.getElementById("sortuj");
const blad = document.getElementById("blad");
const wynik = document.getElementById("wynik");
const posortowane = document.getElementById("posortowane");
const operacje = document.getElementById("operacje");

//obsługujemy wysłanie formularza po kliknięciu przycisku
formularz.addEventListener("submit", async (zdarzenie) => {
    zdarzenie.preventDefault();
    wynik.hidden = true;
    blad.textContent = "";

    //rozdzielamy tekst po przecinkach 
    const fragmenty = pole.value.split(/[\s,]+/).filter(Boolean);
    //sprawdzamy, czy wszystkie fragmenty są liczbami całkowitymi
    if (fragmenty.some((fragment) => !/^[+-]?\d+$/.test(fragment))) {
        blad.textContent = "Wpisz liczby całkowite oddzielone przecinkami lub spacjami.";
        return;
    }
    const elementy = fragmenty.map(Number);

    przycisk.disabled = true;
    //wysyłamy liczby do Flaska
    try {
        const odpowiedz = await fetch("/api/sortowanie/babelkowe", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ elementy }),
        });
        const dane = await odpowiedz.json();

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
        blad.textContent = "Nie udało się pobrać wyniku. Spróbuj ponownie.";
    } finally {
        przycisk.disabled = false;
    }
});