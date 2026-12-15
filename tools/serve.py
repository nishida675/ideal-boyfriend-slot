# スマホ確認用のローカルサーバー（キャッシュさせない）。使い方: python tools/serve.py
import http.server, os, socketserver
os.chdir(os.path.join(os.path.dirname(__file__), ".."))
class H(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()
socketserver.ThreadingTCPServer.allow_reuse_address = True
with socketserver.ThreadingTCPServer(("0.0.0.0", 8080), H) as s:
    print("serving on :8080"); s.serve_forever()
