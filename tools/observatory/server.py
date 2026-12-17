from http.server import ThreadingHTTPServer,BaseHTTPRequestHandler
from pathlib import Path
import mimetypes, json, difflib, hashlib, os, sys, time, webbrowser
from urllib.parse import unquote,urlsplit,parse_qs
ROOT=Path(__file__).resolve().parent
DOC=(ROOT.parents[1]/'docs').resolve()
port=int(sys.argv[1]) if len(sys.argv)>1 else 17648
origin='http://127.0.0.1:'+str(port)
store=Path(os.getenv('LOCALAPPDATA') or Path.home()/'.local/share')/'Geomantia'/'Observatory'/hashlib.sha256(str(DOC).encode()).hexdigest()[:16]/str(port)
store.mkdir(parents=True,exist_ok=True)
import threading
lock=threading.Lock()
def locate(p,suffix=('.md',)):
    f=(DOC/p).resolve()
    if not f.is_relative_to(DOC) or f.suffix.lower() not in suffix or not f.is_file():raise ValueError()
    return f
def record(p):return store/(hashlib.sha256(p.encode()).hexdigest()+'.json')
def state(p):
    f=record(p)
    return json.loads(f.read_text(encoding='utf8')) if f.exists() else dict(rev=0,notes=[])
def content(p):return locate(p).read_text(encoding='utf-8-sig')
def save(data):
    p=data['path']
    with lock:
        src=content(p)
        if data['rev']!=state(p)['rev']:return None
        row={k:data[k] for k in ('path','base','draft','notes','rev')}
        row.update(rev=row['rev']+1,time=time.strftime('%Y-%m-%d %H:%M:%S'))
        f=record(p)
        temp=f.with_suffix('.tmp')
        temp.write_text(json.dumps(row,ensure_ascii=False,indent=2),encoding='utf8')
        os.replace(temp,f)
        return dict(rev=row['rev'],time=row['time'],stale=src!=row['base'])
class H(BaseHTTPRequestHandler):
    def log_message(self,*args):pass
    def output(self,obj,mime='application/json',status=200):
        b=obj if isinstance(obj,bytes) else json.dumps(obj,ensure_ascii=False).encode()
        self.send_response(status)
        self.send_header('Content-Type',mime)
        self.send_header('Content-Length',str(len(b)))
        self.send_header('Cache-Control','no-store')
        self.send_header('X-Content-Type-Options','nosniff')
        self.send_header('Content-Security-Policy',"default-src 'self'; img-src 'self' data: blob:; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; frame-ancestors 'self'; object-src 'none'; base-uri 'none'; form-action 'none'")
        self.end_headers()
        self.wfile.write(b)
    def do_GET(self):
        if self.headers.get('Host')!=origin[7:]:return self.send_error(403)
        url=urlsplit(self.path)
        name=url.path[1:] or 'index.html'
        p=parse_qs(url.query).get('p',[''])[0]
        try:
            if name=='index':
                tree,keys=json.loads((ROOT/'index.json').read_text(encoding='utf8'))
                files=sorted(x.relative_to(DOC).as_posix() for x in DOC.rglob('*.md') if x.resolve().is_relative_to(DOC))
                summary={}
                for f in store.glob('*.json'):
                    d=json.loads(f.read_text(encoding='utf8'))
                    summary[d['path']]=[d['draft']!=d['base'],[n['kind'] for n in d['notes'] if not n.get('done')]]
                return self.output([tree,keys,files,summary])
            if name=='read':return self.output(dict(**state(p),src=content(p)))
            if name=='asset':file=locate(p,('.jpg','.jpeg','.png','.gif','.webp'))
            elif name in ['index.html','main.js','style.css','marked.js','mermaid.min.js','diagrams.js','array.html','array.js','array-1.png','array-2.png','array-3.jpg','tree.png','field.png','map.png']:file=ROOT/name
            else:return self.send_error(404)
            self.output(file.read_bytes(),mimetypes.guess_type(file.name)[0])
        except (OSError,ValueError):self.send_error(404)
    def do_POST(self):
        if self.headers.get('Host')!=origin[7:] or self.headers.get('Origin')!=origin or self.headers.get('Content-Type')!='application/json':return self.send_error(403)
        try:
            n=int(self.headers['Content-Length'])
            if not 0<n<=8000000:return self.send_error(413)
            a=json.loads(self.rfile.read(n))
            if self.path=='/save':
                result=save(a)
                return self.output(result,status=200 if result else 409)
            if self.path=='/diff':
                lines=difflib.unified_diff(content(a['path']).splitlines(),a['draft'].splitlines(),'仓库当前版','我的草稿',lineterm='')
                return self.output(list(lines))
            self.send_error(404)
        except (ValueError,OSError,TypeError,KeyError):self.send_error(400)
if __name__=='__main__':
    if '--open' in sys.argv:
        from urllib.request import urlopen
        try:
            with urlopen(origin+'/index',timeout=1) as response:
                if 'c:乡野片区' in json.load(response)[1]:
                    webbrowser.open(origin)
                    sys.exit(0)
        except (OSError,ValueError,KeyError,IndexError):
            pass
    server=ThreadingHTTPServer(('127.0.0.1',port),H)
    print(origin,flush=True)
    if '--open' in sys.argv:webbrowser.open(origin)
    server.serve_forever()
