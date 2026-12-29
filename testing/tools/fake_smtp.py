"""Fake mail server for local tests. It accepts every email, keeps it in memory and sends nothing.

  python testing/tools/fake_smtp.py          mail on port 2525, inbox on port 2580

Backend: set PLAYNCODE_SMTP_URL=smtp://127.0.0.1:2525 before starting PHP.
Inbox:   http://127.0.0.1:2580/<email>   the last email sent to that address (404 if none)
The inbox port is open to this PC only; an emulator reaches it as 10.0.2.2.
"""
import base64
import http.server
import re
import socketserver
import threading
import urllib.parse

inbox = {}


class Smtp(socketserver.StreamRequestHandler):
    def handle(self):
        def say(line):
            self.wfile.write(line.encode() + b"\r\n")

        say("220 fake")
        while line := self.rfile.readline():
            verb = line[:4].upper()
            if verb == b"DATA":
                say("354 go")
                data = b""
                while (part := self.rfile.readline()) not in (b".\r\n", b""):
                    data += part
                head, _, body = data.partition(b"\r\n\r\n")
                to = re.search(rb"^To: <(.+?)>", head, re.M)[1].decode().lower()
                inbox[to] = base64.b64decode(body)
                say("250 saved")
            elif verb == b"QUIT":
                say("221 bye")
                return
            else:
                say("250 ok")


class Inbox(http.server.BaseHTTPRequestHandler):
    def do_GET(self):
        mail = inbox.get(urllib.parse.unquote(self.path[1:]).lower())
        self.send_response(200 if mail else 404)
        self.send_header("Content-Type", "text/plain; charset=utf-8")
        self.end_headers()
        self.wfile.write(mail or b"no mail")


class SmtpServer(socketserver.ThreadingTCPServer):
    allow_reuse_address = True
    daemon_threads = True


if __name__ == "__main__":
    threading.Thread(target=SmtpServer(("127.0.0.1", 2525), Smtp).serve_forever, daemon=True).start()
    http.server.ThreadingHTTPServer(("127.0.0.1", 2580), Inbox).serve_forever()
