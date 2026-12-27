#!/bin/sh
# Kopiert die gemeinsamen Dateien aus fastapi_book in die anderen Bücher. Diese liegen im selben Ordner wie fastapi_book.
set -e
cd "$(dirname "$0")/../.."
from=fastapi_book/src/book_theme
for book in python_book jinja_book; do
  cp "$from"/runner.* "$from"/code-editor.* "$book/src/book_theme/"
done
cp "$from"/code-editor.* "$from"/mini-browser.* http_book/src/book_theme/
