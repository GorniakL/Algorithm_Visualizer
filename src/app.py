from flask import Flask, jsonify, render_template, request

from dane import DaneSortowania
from sortowanie_babelkowe import SortowanieBabelkowe
from wizualizacja import Wizualizacja

app = Flask(__name__)


@app.route("/")
def strona_glowna():
    #return "Hello World! – Algorithm Visualizer"
    return render_template("index.html")


#obsługujemy żądanie sortowania wysłane z przeglądarki
#400 - kod HTTP, niepoprawne żądanie
@app.route("/api/sortowanie/babelkowe", methods=["POST"])
def sortuj_babelkowo():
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

    kroki = SortowanieBabelkowe().wykonaj(dane.elementy)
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