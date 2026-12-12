#!/usr/bin/env python3
"""Optional local publisher for Kingsley Liu, using an existing GitHub CLI login."""
import base64
import io
import json
import mimetypes
import re
import secrets
import shutil
import subprocess
import threading
import webbrowser
import zipfile
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlsplit

REPO = 'Kings1ey17/kings1ey17.github.io'
PORT = 17617
DOCS = {'profile.json', 'work.json', 'experience.json', 'objects.json', 'resume.json', 'contact.json'}
MEDIA = re.compile(r'[a-zA-Z0-9_-]{1,45}-[a-f0-9]{8}-[a-f0-9]\.(?:png|jpe?g|webp|gif|avif|mp4|webm|pdf)')
MAX = 25 * 1024 * 1024


def github(path, payload=None):
    cmd = ['gh', 'api', '--hostname', 'github.com', path]
    data = None
    if payload is not None:
        cmd.extend(['--input', '-'])
        data = json.dumps(payload).encode()
    return subprocess.run(cmd, input=data, capture_output=True, check=True, timeout=120).stdout


def snapshot():
    # Read only this public portfolio. Never unpack remote paths onto the device.
    raw = github('repos/' + REPO + '/zipball/main')
    with zipfile.ZipFile(io.BytesIO(raw)) as archive:
        oid = archive.comment.decode()
        if not re.fullmatch('[a-f0-9]{40}', oid):
            raise ValueError('Missing branch version')
        files = {}
        for item in archive.infolist():
            path = item.filename.partition('/')[2]
            if item.is_dir() or not path:
                continue
            if path in {'.pages.yml', 'index.html', 'content.js', 'app.js', 'style.css', 'halftone.js', 'figures.js'} or path.startswith(('admin/', 'fonts/', 'assets/', 'data/')):
                files[path] = archive.read(item)
    if not all('data/' + name in files for name in DOCS) or 'admin/index.html' not in files:
        raise ValueError('Incomplete release')
    return oid, files


def updates(raw, current):
    changes = {}
    with zipfile.ZipFile(io.BytesIO(raw)) as package:
        entries = package.infolist()
        if not 1 <= len(entries) <= 100:
            raise ValueError()
        for item in entries:
            name = item.filename
            path = 'data/' + name
            doc = name in DOCS
            if path in changes or not 0 < item.file_size <= MAX or item.compress_type != zipfile.ZIP_STORED:
                raise ValueError()
            if not doc and (not MEDIA.fullmatch(name) or path in current):
                raise ValueError()
            data = package.read(item)
            if doc:
                value = json.loads(data)
                if not isinstance(value, dict):
                    raise ValueError()
            changes[path] = data
    documents = [changes['data/'+n] for n in DOCS if 'data/'+n in changes]
    if not documents or any(not any(('/'+p).encode() in d for d in documents)
                            for p in changes if not p.endswith('.json')):
        raise ValueError()
    return changes


def commit(oid, changes):
    # One commit with optimistic locking. GitHub rejects any intervening push.
    mutation = """mutation Studio($input: CreateCommitOnBranchInput!) {
      createCommitOnBranch(input:$input) { commit { oid } }
    }"""
    args = {
        'branch': {'repositoryNameWithOwner': REPO, 'branchName': 'main'},
        'expectedHeadOid': oid,
        'message': {'headline': 'Update portfolio content from KL Studio'},
        'fileChanges': {'additions': [
            {'path': path, 'contents': base64.b64encode(data).decode('ascii')}
            for path, data in changes.items()
        ]},
    }
    result = json.loads(github('graphql', {'query': mutation, 'variables': {'input': args}}))
    return result['data']['createCommitOnBranch']['commit']['oid']


class Studio(ThreadingHTTPServer):
    def __init__(self, oid, files, port=PORT):
        super().__init__(('127.0.0.1', port), Handler)
        self.host = '127.0.0.1:' + str(self.server_port)
        self.oid, self.files = oid, files
        self.ticket = secrets.token_hex(32)
        self.lock = threading.Lock()


class Handler(BaseHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def reply(self, status, data=b'', mime='text/plain'):
        self.send_response(status)
        self.send_header('Content-Type', mime)
        self.send_header('Content-Length', str(len(data)))
        self.send_header('Cache-Control', 'no-store')
        self.send_header('X-Content-Type-Options', 'nosniff')
        self.send_header('X-Frame-Options', 'SAMEORIGIN')
        self.send_header('Referrer-Policy', 'same-origin')
        self.end_headers()
        self.wfile.write(data)

    def do_GET(self):
        app = self.server
        if self.headers.get('Host') != app.host:
            return self.reply(403)
        path = urlsplit(self.path).path[1:]
        if not path or path == 'admin/':
            path += 'index.html'
        with app.lock:
            data = app.files.get(path)
            if data is None:
                return self.reply(404)
            if path == 'admin/index.html':
                tag = '<meta name="local-commit" content="' + app.oid + '">'
                data = data.replace(b'</head>', tag.encode() + b'</head>')
        mime = 'text/javascript' if path.endswith('.js') else mimetypes.guess_type(path)[0]
        self.reply(200, data, mime or 'application/octet-stream')

    def do_POST(self):
        app = self.server
        if (self.path != '/publish' or self.headers.get('Host') != app.host or
                self.headers.get('Origin') != 'http://' + app.host or
                not secrets.compare_digest(self.headers.get('X-Studio-Key', '').encode(), app.ticket.encode())):
            return self.reply(403)
        size = self.headers.get('Content-Length', '')
        if not size.isdigit() or not 0 < int(size) <= 32 * 1024 * 1024:
            return self.reply(413)
        raw = self.rfile.read(int(size))
        with app.lock:
            if self.headers.get('If-Match') != app.oid:
                return self.reply(409)
            try:
                changes = updates(raw, app.files)
            except (ValueError, RuntimeError, zipfile.BadZipFile, EOFError):
                return self.reply(400)
            try:
                app.oid = commit(app.oid, changes)
            except (OSError, KeyError, ValueError, TypeError, subprocess.SubprocessError):
                return self.reply(409)
            app.files.update(changes)
            self.reply(200, app.oid.encode())


def main():
    if not shutil.which('gh'):
        raise SystemExit('需要已登录的 GitHub CLI。也可直接使用 https://kings1ey17.github.io/admin/')
    print('正在读取 ' + REPO + ' 的最新版本…')
    try:
        version, files = snapshot()
        app = Studio(version, files)
    except (OSError, ValueError, subprocess.SubprocessError, zipfile.BadZipFile):
        raise SystemExit('启动失败，请检查网络、GitHub CLI 登录状态和本机端口 17617。')
    with app:
        url = 'http://' + app.host + '/admin/#session=' + app.ticket
        print('KL Studio 已启动。请勿分享本机链接。按 Ctrl+C 退出。')
        if not webbrowser.open(url):
            print(url)
        try:
            app.serve_forever()
        except KeyboardInterrupt:
            pass


if __name__ == '__main__':
    main()
