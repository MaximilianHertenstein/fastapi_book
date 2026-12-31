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
cp "$from"/code-editor.* java_book/java_book/src/book-theme/
cp "$from"/code-editor.* cpp_book/src/book_theme/
cp fastapi_book/diagramme/stil.typ http_book/diagramme/
cp fastapi_book/diagramme/stil.typ pyscript_book/diagramme/
for book in python_book jinja_book http_book java_book/java_book cpp_book html_css_book spreadsheet_book sql_book pyscript_book; do
  mkdir -p "$book/tests" "$book/.github/workflows"
  cp fastapi_book/tests/firefox.mjs "$book/tests/"
  cp fastapi_book/.github/workflows/test.yml "$book/.github/workflows/"
done
