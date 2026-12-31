#import "stil.typ": *
#diagramm(ablauf(abstand: 6, ([*Browser*], [*`app`*], [Funktion\ `respond_hello_world`]), breite: 4.2, (
  (0, 1, `GET /pathToHelloWorld`),
  (1, [sucht die passende Route]),
  (1, 2, [Aufruf]),
  (2, 1, `"Hello World"`),
  (1, 0, [`200`, `"Hello World"`]),
)))
