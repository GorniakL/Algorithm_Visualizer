"""Tworzenie danych wejściowych dla algorytmów sortowania"""

from __future__ import annotations

import random

from dane import DaneSortowania


class TworzenieDanychSortowania:
    #metoda statyczna nie wymaga utworzenia obiektu tej klasy do jej wywołania
    @staticmethod
    def utworzZTekstu(tekst: str) -> DaneSortowania:
        """Tworzy dane z tekstu, w którym liczby oddzielono przecinkami lub spacjami
        Zgłasza ValueError, jeśli któryś fragment nie jest liczbą całkowitą
        """
        fragmenty = tekst.replace(",", " ").split()
        elementy = []
        for fragment in fragmenty:
            try:
                elementy.append(int(fragment))
            except ValueError:
                raise ValueError(f"„{fragment}” nie jest liczbą całkowitą.") from None
        return DaneSortowania(elementy)

    @staticmethod
    def wygenerujLosowe(
        liczba: int,
        minWartosc: int = DaneSortowania.MIN_WARTOSC,
        maxWartosc: int = DaneSortowania.MAKS_WARTOSC,
    ) -> DaneSortowania:
        """Losuje liczby całkowite z podanego przedziału, łącznie z jego granicami.
        Zgłasza ValueError dla błędnej liczby elementów lub granic przedziału.
        """
        if not DaneSortowania.MIN_ELEMENTOW <= liczba <= DaneSortowania.MAKS_ELEMENTOW:
            raise ValueError(
                f"Liczba elementów musi mieścić się w zakresie "
                f"{DaneSortowania.MIN_ELEMENTOW}–{DaneSortowania.MAKS_ELEMENTOW}."
            )
        if not DaneSortowania.MIN_WARTOSC <= minWartosc <= maxWartosc <= DaneSortowania.MAKS_WARTOSC:
            raise ValueError(
                f"Podaj granice od {DaneSortowania.MIN_WARTOSC} do {DaneSortowania.MAKS_WARTOSC}. "
                "Dolna granica nie może być większa od górnej."
            )
        return DaneSortowania(
            [random.randint(minWartosc, maxWartosc) for _ in range(liczba)]
        )