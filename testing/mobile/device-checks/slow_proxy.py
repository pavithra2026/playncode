"""Small HTTP proxy for the emulator: adds a delay and keeps what passed through it.

Used as the emulator's http_proxy to imitate a slow network (MOB-072/253/254) and to show what someone
on the same network could read (SEC-279). Plain HTTP only; HTTPS (CONNECT) is refused.
"""
import threading
import time
import urllib.error
import urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer


class SlowProxy:
    def __init__(self, port=2590, delay=0.0):
        self.delay, self.seen = delay, []
        self.api_port = None  # send the requests to a backend on another port
        outer = self

        class Handler(BaseHTTPRequestHandler):
            def _forward(self):
                body = self.rfile.read(int(self.headers.get("Content-Length") or 0))
                outer.seen.append((self.command, self.path, body.decode("utf-8", "replace")))
                time.sleep(outer.delay)
                url = self.path.replace("http://10.0.2.2", "http://127.0.0.1", 1)  # the emulator's name for this PC
                if outer.api_port:
                    url = url.replace(":8080/", f":{outer.api_port}/", 1)
                req = urllib.request.Request(url, data=body or None, method=self.command)
                if self.headers.get("Content-Type"):
                    req.add_header("Content-Type", self.headers["Content-Type"])
                try:
                    with urllib.request.build_opener(urllib.request.ProxyHandler({})).open(req, timeout=20) as r:
                        code, kind, data = r.status, r.headers.get("Content-Type", ""), r.read()
                except urllib.error.HTTPError as e:
                    code, kind, data = e.code, e.headers.get("Content-Type", ""), e.read()
                except OSError:
                    code, kind, data = 502, "text/plain", b""
                try:
                    self.send_response(code)
                    self.send_header("Content-Type", kind)
                    self.send_header("Content-Length", str(len(data)))
                    self.end_headers()
                    self.wfile.write(data)
                except OSError:
                    pass  # the phone went offline meanwhile

            do_GET = do_POST = _forward

            def do_CONNECT(self):
                self.send_error(403)

            def log_message(self, *args):
                pass

        self.server = ThreadingHTTPServer(("127.0.0.1", port), Handler)
        threading.Thread(target=self.server.serve_forever, daemon=True).start()

    def close(self):
        self.server.shutdown()
        self.server.server_close()
