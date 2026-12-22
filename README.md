# Line Cook — Mini Kitchen

**FirstPersonKitchen · prototyp 0.2**

Mobilny symulator pracy kucharza w pierwszej osobie. Gracz trzyma telefon płasko, ekranem do góry pod klatką piersiową, z krótszymi krawędziami telefonu u góry i u dołu ekranu. Gra ma pionowy układ, a cały blat kuchni otacza gracza. Wszystkie przedmioty są w zasięgu ręki po obrocie w miejscu.

## Pierwszy serwis

- Sałatka z pomidora i ogórka — podnieś warzywo, połóż na desce, weź nóż, wykonaj trzy ruchy krojenia, odłóż nóż, przełóż warzywo na talerz. Powtórz z drugim składnikiem i wydaj sałatkę.
- Jajko sadzone — podnieś jajko, wbij na patelnię, poczekaj na usmażenie, przenieś na talerz i wydaj.

Zegar mierzy czas serwisu i gra zapisuje najlepszy wynik lokalnie.

## Sterowanie

- Wybierz **Graj ruchem** i udziel zgody na czujniki. Trzymaj telefon płasko w pionowej orientacji ekranu. Obrót ciała i telefonu wokół osi pionowej zmienia kierunek patrzenia. Przycisk **◎** kalibruje bieżącą orientację.
- Stań w jednym miejscu. Wskazówka u dołu ekranu pokaże, w którą stronę obrócić się po kolejny przedmiot.
- Dotknij centralnego przycisku kciukiem lub dotknij przedmiotu na ekranie. Interakcje wymagają, by przedmiot znalazł się przed graczem.
- Po podniesieniu noża wykonaj trzy krótkie ruchy góra–dół, jak przy krojeniu. Gra śledzi pionowe przyspieszenie telefonu, a przy braku danych z akcelerometru używa zmiany pochylenia. Licznik sygnalizuje postęp.
- W trybie dotyku przesuwaj palcem w lewo i w prawo po ekranie lub po centralnym przycisku. Krój przyciskiem trzy razy. Na komputerze działają również strzałki, E (interakcja) oraz C (krojenie).

## Uruchomienie

Aplikacja jest statyczną PWA, bez serwera danych, logowania i zależności pobieranych z CDN. Lokalnie uruchom w katalogu projektu:

```sh
python3 -m http.server 8000
```

Otwórz http://localhost:8000. Na telefonie najlepiej użyć wersji HTTPS na [GitHub Pages](https://kw10-uw.github.io/FirstPersonKitchen/).

Na iPhonie otwórz stronę w Safari i użyj **Udostępnij → Dodaj do ekranu początkowego**. W Chrome na Androidzie wybierz **Zainstaluj aplikację** lub **Dodaj do ekranu głównego**. Po pierwszym pełnym załadowaniu aplikacja może działać offline.

Grafika kuchni jest generowana proceduralnie w Three.js (MIT, licencja w vendor/THREE-LICENSE.txt).
