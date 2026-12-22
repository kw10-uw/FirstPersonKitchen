# Line Cook

**FirstPersonKitchen · koncepcja i prototyp 0.1 · 22 grudnia 2026, 19:18**

Mobilny symulator pracy kucharza w pierwszej osobie. Gracz trzyma telefon poziomo pod klatką piersiową, rozgląda się po cyfrowej kuchni, zbiera potrzebne składniki, wykonuje czynności na stanowiskach i wydaje zamówienia.

## Pierwszy serwis

- Sałatka z pomidora i ogórka — podnieś warzywo, połóż na desce, podnieś nóż, pokrój, odłóż nóż, przenieś warzywo na talerz. Powtórz z drugim składnikiem i wydaj danie.
- Jajko sadzone — podnieś jajko, wbij na patelnię, poczekaj na usmażenie, przenieś na talerz i wydaj.

Stanowiska: składniki, deska, palnik i wydawka. Zegar mierzy czas serwisu i gra zapisuje najlepszy wynik lokalnie.

## Sterowanie

- Wybierz **Włącz ruch i rozpocznij** i udziel zgody na czujniki. Obrót oraz pochylenie telefonu zmieniają kierunek patrzenia. Przycisk **Wycentruj** kalibruje bieżącą orientację.
- Joystick pozwala chodzić w wirtualnej kuchni. Cztery przyciski na dole przenoszą do odpowiedniego stanowiska.
- Dotknij widocznego przedmiotu lub wyceluj w niego i naciśnij przycisk interakcji. Przytrzymany przedmiot pojawia się w ręku gracza.
- Krojenie wykonuje się trzema dotknięciami deski, przyciskiem **Krój** lub trzema kontrolowanymi ruchami telefonu w dół.
- W trybie dotyku przeciągaj palcem po ekranie, aby się rozglądać. Na komputerze działają również WASD, strzałki, E (interakcja) i C (krojenie).

Żyroskop i orientacja pozwalają śledzić obrót telefonu. Dokładne fizyczne przemieszczanie się gracza po pokoju wymagałoby śledzenia pozycji, np. w natywnej aplikacji AR. W prototypie chodzenie odbywa się za pomocą joysticka.

## Uruchomienie

Aplikacja jest statyczną PWA, bez serwera danych, logowania i zależności pobieranych z CDN. Lokalnie uruchom w katalogu projektu:

```sh
python3 -m http.server 8000
```

Otwórz http://localhost:8000. Na telefonie opublikuj aplikację pod HTTPS, np. na GitHub Pages.

W ustawieniach repozytorium wskazuj **Pages → Deploy from a branch → main → / (root)**. Na iPhonie otwórz stronę w Safari i użyj **Udostępnij → Dodaj do ekranu początkowego**. W Chrome na Androidzie wybierz **Zainstaluj aplikację** lub **Dodaj do ekranu głównego**. Po pierwszym pełnym załadowaniu aplikacja może działać offline.

## Dalszy rozwój

Docelowo różnorodne potrawy, więcej czynności (mycie, obieranie, mieszanie, przyprawianie), kolejne zamówienia w trakcie serwisu, dokładniejsze gesty i realistyczna fizyka przedmiotów. Sterowanie ruchem wymaga testów na fizycznych urządzeniach.

Grafika kuchni jest generowana proceduralnie w Three.js (MIT, licencja w vendor/THREE-LICENSE.txt).
