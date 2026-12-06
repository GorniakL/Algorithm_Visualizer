from flask import Flask, jsonify, render_template, request

from algorytmy import AlgorytmSortowania
from dane import DaneSortowania
from sortowanie_babelkowe import SortowanieBabelkowe
from sortowanie_przez_wstawianie import SortowaniePrzezWstawianie
from tworzenie_danych_sortowania import TworzenieDanychSortowania
from wizualizacja import Wizualizacja

app = Flask(__name__)


@app.route("/")
def strona_glowna():
    return render_template("index.html")


@app.route("/api/dane/losowe", methods=["GET"])
def generuj_losowe_dane():
    dane = TworzenieDanychSortowania.wygenerujLosowe(10)
    return jsonify(elementy=dane.elementy)


#obsługujemy żądanie sortowania wysłane z przeglądarki
@app.route("/api/sortowanie/babelkowe", methods=["POST"])
def sortuj_babelkowo():
    return _sortuj(SortowanieBabelkowe())

@app.route("/api/sortowanie/wstawianie", methods=["POST"])
def sortuj_przez_wstawianie():
    return _sortuj(SortowaniePrzezWstawianie())


#oba endpointy korzystają z tej samej walidacji i formatu odpowiedzi
#400 - kod HTTP, niepoprawne żądanie
def _sortuj(algorytm: AlgorytmSortowania):
    tresc = request.get_json(silent=True)
    if not isinstance(tresc, dict):
        return jsonify(bledy=["Podaj poprawny obiekt JSON z polem „elementy”."]), 400

    elementy = tresc.get("elementy")
    if not isinstance(elementy, list):
        return jsonify(bledy=["Pole „elementy” musi być listą."]), 400

    dane = DaneSortowania(elementy)
    bledy = dane.waliduj()
    if bledy:
        return jsonify(bledy=bledy), 400

    kroki = algorytm.wykonaj(dane.elementy)
    wizualizacja = Wizualizacja(kroki, dane.elementy)

    #zamieniamy kroki na slowniki, a rodzaj kroku na tekst
    kroki_json = []
    for krok in wizualizacja.kroki:
        kroki_json.append({
            "rodzaj": krok.rodzaj.value,
            "elementy": krok.elementy,
            "stan": krok.stan,
        })

    return jsonify(
        stanPoczatkowy=wizualizacja.stanPoczatkowy,
        kroki=kroki_json,
        liczbaOperacji=wizualizacja.policzOperacje(),
    )


if __name__ == "__main__":
    app.run()