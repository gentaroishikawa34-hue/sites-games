from pathlib import Path
import base64, hashlib, io, json, re, zipfile
root=Path(__file__).resolve().parent
pkg=root.parent/'packages'
item=next(i for i in json.loads((pkg/'manifest.json').read_text()) if i['slug']=='kaijin-kessen')
data=b''.join((pkg/p['name']).read_bytes() for p in item['parts'])
assert hashlib.sha256(data).hexdigest()==item['sha256']
def save(path,url):
    target=root/'dist'/path
    assert target.resolve().is_relative_to(root/'dist')
    target.parent.mkdir(exist_ok=True,parents=True)
    target.write_bytes(base64.b64decode(url.split(',')[1]))
with zipfile.ZipFile(io.BytesIO(data)) as z:
    media=json.loads(z.read('kaijin-kessen/media.js').decode().split('=',1)[1].rstrip(';'))
    for path,url in media.items():save(path,url)
    css=(root/'dist/type.css').read_text()
    paths=re.findall(r'url\(([^)]+)\)',css)
    urls=re.findall(r'url\(([^)]+)\)',z.read('kaijin-kessen/type.css').decode())
    for path,url in zip(paths,urls,strict=True):save(path,url)
    (root/'dist/fonts/Dela-LICENSE.txt').write_bytes(z.read('kaijin-kessen/font-license.txt'))
