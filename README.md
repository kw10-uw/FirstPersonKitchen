# Line Cook — Mini Kitchen

**FirstPersonKitchen · prototyp 0.3**

Mobilny symulator pracy kucharza w pierwszej osobie. Gracz patrzy z góry na otaczający go blat i trzyma telefon płasko, ekranem do góry pod klatką piersiową. Ekran ma pionowy układ, a sterowanie odbywa się jedną ręką: wystarczy obracać się w miejscu. Grafika przedstawia oryginalną mini kuchnię inspirowaną estetyką kreskówek z lat 30., z tuszowymi konturami i fakturą papieru.

## Serwis

1. **Sałatka z pomidora i ogórka** — pokrój oba warzywa, przełóż na talerz i wydaj.
2. **Jajko sadzone** — wbij jajko na patelnię, usmaż i podaj.
3. **Zupa grzybowa** — pokrój pieczarkę, wrzuć do garnka z bulionem, gotuj i podaj w misce.
4. **Naleśnik z patelni** — wlej ciasto, usmaż pierwszą stronę, przewróć naleśnik, dosmaż i wydaj.

Zegar mierzy czas wszystkich czterech zamówień. Rekord zapisuje się lokalnie.

## Sterowanie

- Wybierz **Graj ruchem** i udziel zgody na czujniki. Obrót ciała i telefonu wokół osi pionowej zmienia kierunek patrzenia. Przycisk **◎** kalibruje bieżącą orientację.
- Wskazówka u dołu ekranu pokaże, w którą stronę obrócić się po kolejny przedmiot. Dotknij centralnego przycisku kciukiem lub dotknij przedmiotu na ekranie.
- Po podniesieniu noża wykonaj trzy krótkie ruchy góra–dół, jak przy krojeniu. Gra śledzi pionowe przyspieszenie telefonu, a przy braku danych z akcelerometru używa zmiany pochylenia.
- Gdy pierwsza strona naleśnika jest gotowa, podrzuć telefon krótkim ruchem do góry, aby przewrócić naleśnik.
- W trybie dotyku przesuwaj palcem po ekranie lub po centralnym przycisku. Krój trzema dotknięciami, a naleśnik przewróć przyciskiem. Na komputerze działają również strzałki, E (interakcja) oraz C (krojenie).

## Uruchomienie

Aplikacja jest statyczną PWA, bez serwera danych, logowania i zależności pobieranych z CDN. Lokalnie uruchom w katalogu projektu:

```sh
python3 -m http.server 8000
```

Otwórz http://localhost:8000. Na telefonie użyj wersji HTTPS na [GitHub Pages](https://kw10-uw.github.io/FirstPersonKitchen/).

Na iPhonie otwórz stronę w Safari i użyj **Udostępnij → Dodaj do ekranu początkowego**. W Chrome na Androidzie wybierz **Zainstaluj aplikację** lub **Dodaj do ekranu głównego**. Po pierwszym pełnym załadowaniu aplikacja może działać offline.

Grafika kuchni jest generowana proceduralnie w Three.js (MIT, licencja w vendor/THREE-LICENSE.txt).
