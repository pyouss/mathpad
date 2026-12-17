"""Serve public/ locally: python scripts/serve.py [port]  (default 8840)."""
import functools
import http.server
import pathlib
import sys

port = int(sys.argv[1]) if len(sys.argv) > 1 else 8840
root = pathlib.Path(__file__).resolve().parent.parent / "public"
handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(root))
print(f"Mathpad on http://127.0.0.1:{port}")
http.server.ThreadingHTTPServer(("127.0.0.1", port), handler).serve_forever()
