#!/bin/sh
# Kopiert die gemeinsamen Dateien aus fastapi_book in die anderen Bücher. Diese liegen im selben Ordner wie fastapi_book.
set -e
cd "$(dirname "$0")/../.."
from=fastapi_book/src/book_theme
for book in python_book jinja_book; do
  cp "$from"/runner.* "$from"/code-editor.* "$book/src/book_theme/"
done
cp "$from"/mini-browser.* jinja_book/src/book_theme/
cp "$from"/code-editor.* "$from"/mini-browser.* http_book/src/book_theme/
for book in javalin_book jte_book; do
  cp "$from"/code-editor.* "$from"/mini-browser.* "$from"/keyboard-guard.js "$book/src/book_theme/"
done
mkdir -p jte_book/src/book_theme/lib
cp javalin_book/src/book_theme/java-web-runner.* jte_book/src/book_theme/
cp javalin_book/src/book_theme/lib/* jte_book/src/book_theme/lib/
# Ein geändertes Blocks.java braucht im java_book ein neues jar (JDK 25). Klappt das nicht, versucht es der nächste Aufruf noch einmal.
blocks=java_book/java_book/java-runner/buch/Blocks.java
if ! cmp -s javalin_book/java-web-runner/buch/Blocks.java "$blocks"; then
  cp javalin_book/java-web-runner/buch/Blocks.java "$blocks"
  sh java_book/java_book/java-runner/build.sh || { rm "$blocks"; exit 1; }
fi
cp "$from"/code-editor.* "$from"/keyboard-guard.js js_book/src/book_theme/
cp "$from"/code-editor.* java_book/java_book/src/book-theme/
cp "$from"/code-editor.* cpp_book/src/book_theme/
mkdir -p datastructures_book/src/book-theme datastructures_book/diagramme
cp "$from"/code-editor.* "$from"/keyboard-guard.js java_book/java_book/src/book-theme/java-runner.* datastructures_book/src/book-theme/
cp fastapi_book/diagramme/stil.typ http_book/diagramme/
cp fastapi_book/diagramme/stil.typ pyscript_book/diagramme/
cp fastapi_book/diagramme/stil.typ javalin_book/diagramme/
cp fastapi_book/diagramme/stil.typ js_book/diagramme/
cp fastapi_book/diagramme/stil.typ datastructures_book/diagramme/
for book in python_book jinja_book http_book java_book/java_book cpp_book html_css_book spreadsheet_book sql_book pyscript_book javalin_book jte_book js_book datastructures_book; do
  mkdir -p "$book/tests" "$book/.github/workflows"
  cp fastapi_book/tests/firefox.mjs "$book/tests/"
  cp fastapi_book/.github/workflows/test.yml "$book/.github/workflows/"
done
