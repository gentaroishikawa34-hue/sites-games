"""Package the built Kyososama 3 site for PLiCy. Usage: script GAME_DIRECTORY OUTPUT.zip"""
import re
import sys
import zipfile
from pathlib import Path

game, output = map(Path, sys.argv[1:])
imports = re.compile(r"^import (.+?) from ['\"]\./([^'\"?]+)(?:\?[^'\"]*)?['\"];", re.M)
modules = []
loaded = {}


def bundle(filename):
    if filename in loaded:
        return loaded[filename]
    name = 'game_' + Path(filename).stem.replace('-', '_')
    loaded[filename] = name
    code = (game / filename).read_text()
    exports = []

    def dependency(match):
        binding, target = match.groups()
        child = bundle(target)
        if binding.startswith('* as '):
            return f'const {binding[5:]} = {child};'
        if binding.startswith('{'):
            return f'const {binding} = {child};'
        return f'const {binding} = {child}.default;'

    def declaration(match):
        kind, symbol = match.groups()
        exports.append(symbol)
        return f'{kind} {symbol}'

    def export_list(match):
        exports.extend(s.strip() for s in match[1].split(','))
        return ''

    code = imports.sub(dependency, code)
    code = re.sub(r'^export (function|const) (\w+)', declaration, code, flags=re.M)
    code = re.sub(r'^export \{([^}]+)\};', export_list, code, flags=re.M)
    if code.startswith('export default '):
        code = code.replace('export default ', 'const defaultValue = ', 1)
        exports.append('default:defaultValue')
    if re.search(r'^(?:import|export)\s', code, re.M):
        raise ValueError(f'Unhandled module declaration in {filename}')
    if filename == 'visuals.mjs':
        code = code.replace('${src}?v=20260929', '${src}')
    modules.append(f'const {name} = (() => {{\n{code}\nreturn {{{",".join(exports)}}};\n}})();')
    return name


bundle('app.mjs')
storage = Path(__file__).with_name('kyososama3-plicy-storage.js').read_text()
js = "'use strict';\n" + storage + '\nopenPlicyStorage().then(function start(localStorage) {\n' + '\n'.join(modules) + '\n});\n'
css = (game / 'style.css').read_bytes()
js_name = 'game.js'
css_name = 'style.css'
html = (game / 'index.html').read_text().replace('<main id="app"></main>', '<main id="app">育成の記録を読み込んでいます…</main>')
html, scripts = re.subn(r'<script type="module" src="app[^"]*"></script>', f'<script src="{js_name}"></script>', html)
html, styles = re.subn(r'href="style\.css[^"]*"', f'href="{css_name}"', html)
assert scripts == styles == 1 and len(html.encode()) < 500_000

art = ['bodies-0', 'heads-0', 'sparkle'] + [f'actors-{n}' for n in (1, 3, 4, 5, 8)] + [f'facility-{n}' for n in range(10)]
assets = ['assets/evolution/' + stem + '.png' for stem in art] + ['media/keepsakes.webp', 'media/meeting-room.mp3']
with zipfile.ZipFile(output, 'w', compression=zipfile.ZIP_DEFLATED) as archive:
    archive.writestr('index.html', html)
    archive.writestr(js_name, js)
    archive.writestr(css_name, css)
    for relative in assets:
        archive.write(game / relative, relative)
print(output.name, output.stat().st_size, 'bytes')
