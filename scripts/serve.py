"""Serve a built checkout locally with its Vercel cache headers for performance tests."""
import json
import re
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlsplit

rules = json.loads(Path("vercel.json").read_text(encoding="utf-8"))["headers"]


class SiteHandler(SimpleHTTPRequestHandler):
    protocol_version = "HTTP/1.1"
    # SimpleHTTPRequestHandler writes headers and body separately on a reused socket.
    # Don't hold a small response body while the peer delays its header ACK.
    disable_nagle_algorithm = True

    def end_headers(self):
        url = urlsplit(self.path)
        query = parse_qs(url.query)
        headers = {}
        for rule in rules:
            if not re.fullmatch(rule["source"], url.path):
                continue
            if any(c["type"] != "query" or c["key"] not in query for c in rule.get("has", [])):
                continue
            for header in rule["headers"]:
                headers[header["key"]] = header["value"]
        for name, value in headers.items():
            self.send_header(name, value)
        super().end_headers()


if __name__ == "__main__":
    import sys
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 4173
    ThreadingHTTPServer(("127.0.0.1", port), SiteHandler).serve_forever()
