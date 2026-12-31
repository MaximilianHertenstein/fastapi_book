#import "stil.typ": *
#diagramm(ablauf(([*Browser*], [*FastAPI-App*]), (
  (0, 1, `POST /addGuest`),
  (1, [`add_guest` ergänzt den Namen in `guests`]),
  (1, 0, [`303`, `location: /guests`]),
  (0, 1, `GET /guests`),
  (1, [`show_guests` gibt `guests` zurück]),
  (1, 0, [`200`, `["Ada"]`]),
)))
