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
for book in python_book jinja_book http_book; do
  mkdir -p "$book/tests" "$book/.github/workflows"
  cp fastapi_book/tests/firefox.mjs "$book/tests/"
  cp fastapi_book/.github/workflows/test.yml "$book/.github/workflows/"
done
