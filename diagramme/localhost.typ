#import "stil.typ": *
#diagramm({
  rect((-2.2, -1.5), (11.2, 1.8), radius: .15, stroke: (paint: grau, dash: "dashed"))
  content((-2, 1.6), text(fill: grau)[dein Rechner (`localhost`)], anchor: "north-west")
  kasten((0, 0), "browser", [*Browser*\ Client])
  kasten((9, 0), "app", [*FastAPI-App*\ Port `8000`])
  pfeil((1.5, .25), (7.5, .25), `http://localhost:8000/`)
  pfeil((7.5, -.25), (1.5, -.25), [HTTP-Antwort], farbe: gruen, seite: "north")
})
