"""
小原神 · 风起之地 — HTTP 服务器
用法: python server.py
端口: 9878
"""
import socket
import threading
import os
import sys

HOST = '127.0.0.1'
PORT = 9878
ROOT = os.path.dirname(os.path.abspath(__file__))

MIME = {
    '.html': 'text/html; charset=utf-8',
    '.js':   'application/javascript',
    '.css':  'text/css',
    '.png':  'image/png',
    '.jpg':  'image/jpeg',
}

def handle(conn, addr):
    try:
        data = conn.recv(8192)
        if not data:
            return
        req = data.decode('utf-8', errors='replace')
        line = req.split('\r\n')[0]
        parts = line.split()
        if len(parts) < 2:
            return
        path = parts[1]
        if path == '/':
            path = '/mini-genshin.html'

        file_path = os.path.normpath(os.path.join(ROOT, path.lstrip('/')))
        if not file_path.startswith(ROOT):
            conn.send(b'HTTP/1.1 403 Forbidden\r\n\r\n')
            return

        if os.path.isfile(file_path):
            ext = os.path.splitext(file_path)[1].lower()
            mime = MIME.get(ext, 'application/octet-stream')
            with open(file_path, 'rb') as f:
                body = f.read()
            header = (
                f'HTTP/1.1 200 OK\r\n'
                f'Content-Type: {mime}\r\n'
                f'Content-Length: {len(body)}\r\n'
                f'Connection: close\r\n'
                f'Access-Control-Allow-Origin: *\r\n'
                f'\r\n'
            ).encode('utf-8')
            conn.sendall(header + body)
        else:
            conn.send(b'HTTP/1.1 404 Not Found\r\n\r\nNot Found')
    except Exception as e:
        print(f'[ERROR] {e}', file=sys.stderr)
    finally:
        conn.close()

def main():
    server = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    server.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
    server.bind((HOST, PORT))
    server.listen(10)
    print(f'✅ 服务器已启动: http://{HOST}:{PORT}/')
    print(f'   在浏览器中打开上述地址即可游玩')
    print(f'   按 Ctrl+C 停止服务器')
    try:
        while True:
            conn, addr = server.accept()
            t = threading.Thread(target=handle, args=(conn, addr), daemon=True)
            t.start()
    except KeyboardInterrupt:
        print('\n服务器已停止')
        server.close()

if __name__ == '__main__':
    main()
