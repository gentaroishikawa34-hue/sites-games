"""Assemble checksummed public packages and standalone games/art."""
import hashlib,io,json,pathlib,shutil,zipfile
root=pathlib.Path(__file__).resolve().parents[1]
output=root/'_site';output.mkdir(exist_ok=True)
manifest=json.loads((root/'packages/manifest.json').read_text())
for item in manifest:
    names=[p['name'] for p in item.get('parts',[{'name':item['archive']}])]
    data=b''.join((root/'packages'/name).read_bytes() for name in names)
    assert hashlib.sha256(data).hexdigest()==item['sha256'],item['slug']
    with zipfile.ZipFile(io.BytesIO(data)) as archive:
        for entry in archive.infolist():
            path=pathlib.PurePosixPath(entry.filename)
            assert not path.is_absolute() and '..' not in path.parts
            assert path.parts[0]==item['slug']
        archive.extractall(output)
shutil.copytree(root/'momikeshi',output/'momikeshi',dirs_exist_ok=True,ignore=shutil.ignore_patterns('test-*.cjs','README.md'))
shutil.copytree(root/'god-hikoza',output/'god-hikoza',dirs_exist_ok=True,ignore=shutil.ignore_patterns('test-*.cjs','README.md'))
shutil.copytree(root/'fractal-mugen',output/'fractal-mugen',dirs_exist_ok=True,ignore=shutil.ignore_patterns('test*.cjs','README.md'))
shutil.copytree(root/'fractal2-life',output/'fractal2-life',dirs_exist_ok=True)
shutil.copytree(root/'void-drain',output/'void-drain',dirs_exist_ok=True,ignore=shutil.ignore_patterns('README.md'))
shutil.copytree(root/'one-yen-drop',output/'one-yen-drop',dirs_exist_ok=True)
shutil.copytree(root/'yuuku-living-art',output/'yuuku-living-art',dirs_exist_ok=True,ignore=shutil.ignore_patterns('README.md'))
shutil.copytree(root/'arcana22',output/'arcana22',dirs_exist_ok=True,ignore=shutil.ignore_patterns('tests','README.md','package.json'))
shutil.copytree(root/'juho-kessen',output/'juho-kessen',dirs_exist_ok=True,ignore=shutil.ignore_patterns('tests','README.md','package.json'))
# The sequel shares the original raster assets. Overlay its own runtime modules.
sequel = 'watashi-no-kyososama-3'
shutil.copytree(output/'watashi-no-kyososama-2', output/sequel)
shutil.copytree(root/sequel, output/sequel, dirs_exist_ok=True, ignore=shutil.ignore_patterns('tests'))
game=output/'battle-mahjong'
(game/'src/vendor').mkdir(parents=True,exist_ok=True)
for asset in ['index.html','style.css','battle.js','src/vendor/LICENSE']:
    shutil.copyfile(root/'battle-mahjong'/asset,game/asset)
shutil.copytree(root/'receipt-battler', output/'receipt-battler', dirs_exist_ok=True)
shutil.copytree(root/'fudekotoba',output/'fudekotoba',dirs_exist_ok=True,ignore=shutil.ignore_patterns('README.md','.nojekyll'))
# Override the archived edition with the current game and its audio and artwork.
shutil.copytree(root/'kotei-hado',output/'kotei-hado',dirs_exist_ok=True)
shutil.copytree(root/'gokudo-chinchiro',output/'gokudo-chinchiro',dirs_exist_ok=True,ignore=shutil.ignore_patterns('test.cjs'))
(output/'buddha-jan').mkdir(exist_ok=True)
shutil.copyfile(root/'buddha-jan/index.html',output/'buddha-jan/index.html')
shutil.copyfile(root/'index.html',output/'index.html')
(output/'.nojekyll').touch()
print(f'Prepared {len(manifest)+15} websites')

shutil.copytree(root/'where-is-the-ninja',output/'where-is-the-ninja',dirs_exist_ok=True)

(output/'sengoku-sumo').mkdir(exist_ok=True)
shutil.copyfile(root/'sengoku-sumo/index.html',output/'sengoku-sumo/index.html')

for clip in ['battle.mp3','cheer.mp3','go.mp3','title.mp3']:
    shutil.copyfile(root/'sengoku-sumo'/clip,output/'sengoku-sumo'/clip)
