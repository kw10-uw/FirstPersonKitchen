# Line Cook — Mini Kitchen

**FirstPersonKitchen · prototyp 0.5**

Mobilny symulator pracy kucharza w pierwszej osobie. Gracz trzyma telefon płasko, ekranem do góry pod klatką piersiową. Kamera jest pochylona niemal pionowo w dół i znajduje się blisko blatu. Obracając się w miejscu, gracz widzi następny przedmiot wycentrowany pod sobą. Nachylenie telefonu nie jest potrzebne do zmiany widoku. Gra ma pionowy układ i oryginalną grafikę z tuszowymi ilustracjami inspirowanymi kreskówkami z lat 30.

## Serwis

1. **Tost z serem** — ułóż chleb i ser na patelni, przypiecz pierwszą stronę, przewróć i dosmaż.
2. **Makaron pomidorowy** — ugotuj makaron, pokrój pomidora, zredukuj sos na patelni i połącz z makaronem.
3. **Pieczarki na maśle** — pokrój pieczarkę, przełóż na patelnię, dodaj masło i podsmaż.
4. **Omlet z papryką** — wbij jajko, pokrój i dodaj paprykę, usmaż i przewróć omlet.

Każde zamówienie uzupełnia tackę o potrzebne składniki. Zegar mierzy czas wszystkich czterech zamówień. Rekord zapisuje się lokalnie.

## Sterowanie

- Wybierz **Graj ruchem** i udziel zgody na czujniki. Obrót ciała i telefonu wokół osi pionowej zmienia kierunek patrzenia. Przycisk **◎** kalibruje bieżącą orientację.
- Wskazówka u dołu ekranu pokaże, w którą stronę obrócić się po kolejny przedmiot. Gdy skierujesz się w jego stronę, znajdzie się bezpośrednio pod kamerą. Dotknij centralnego przycisku kciukiem lub dotknij przedmiotu na ekranie.
- Po podniesieniu noża wykonaj trzy krótkie ruchy góra–dół, jak przy krojeniu. Gra śledzi pionowe przyspieszenie telefonu, a przy braku danych z akcelerometru używa zmiany pochylenia.
- Gdy pierwsza strona tostu lub omletu jest gotowa, wykonaj krótki ruch telefonem do góry, aby przewrócić potrawę.
- W trybie dotyku przesuwaj palcem po ekranie lub po centralnym przycisku. Krój trzema dotknięciami, a potrawę przewróć przyciskiem. Na komputerze działają również strzałki, E (interakcja) oraz C (krojenie).

## Uruchomienie

Aplikacja jest statyczną PWA, bez serwera danych, logowania i zależności pobieranych z CDN. Lokalnie uruchom w katalogu projektu:

```sh
python3 -m http.server 8000
```

Otwórz http://localhost:8000. Na telefonie użyj wersji HTTPS na [GitHub Pages](https://kw10-uw.github.io/FirstPersonKitchen/).

Na iPhonie otwórz stronę w Safari i użyj **Udostępnij → Dodaj do ekranu początkowego**. W Chrome na Androidzie wybierz **Zainstaluj aplikację** lub **Dodaj do ekranu głównego**. Po pierwszym pełnym załadowaniu aplikacja może działać offline.

Grafika składa się z oryginalnych ilustracji Canvas 2D osadzonych w kuchni 3D w Three.js (MIT, licencja w vendor/THREE-LICENSE.txt).
