"""Dane wejściowe dla algorytmu sortowania"""
from __future__ import annotations

from dataclasses import dataclass, field


#dataclass automatycznie tworzy konstruktor klasy, skraca kod
@dataclass
class DaneSortowania:
    #limity do ustalenia
    MIN_ELEMENTOW = 2
    MAKS_ELEMENTOW = 50
    MIN_WARTOSC = 1
    MAKS_WARTOSC = 100

    elementy: list[int] = field(default_factory=list) #automatycznie tworzy pusta liste

    def waliduj(self) -> list[str]:
        """Zwraca listę komunikatów o błędach
        Pusta lista oznacza poprawne dane
        """
        bledy = []
        if len(self.elementy) < self.MIN_ELEMENTOW:
            bledy.append(f"Podaj co najmniej {self.MIN_ELEMENTOW} liczby.")
        if len(self.elementy) > self.MAKS_ELEMENTOW:
            bledy.append(f"Podaj najwyżej {self.MAKS_ELEMENTOW} liczb.")
        if any(type(x) is not int for x in self.elementy):
            bledy.append("Wszystkie elementy muszą być liczbami całkowitymi.")
        elif any(not self.MIN_WARTOSC <= x <= self.MAKS_WARTOSC for x in self.elementy):
            bledy.append(f"Liczby muszą mieścić się w zakresie {self.MIN_WARTOSC}–{self.MAKS_WARTOSC}.")
        return bledy