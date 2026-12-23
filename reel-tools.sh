set -e
mkdir -p "${REEL_DIR:-/tmp/firenze-v2}"
cd "${REEL_DIR:-/tmp/firenze-v2}"
python -m pip -q install --disable-pip-version-check imageio-ffmpeg==0.6.0
python - <<'PY'
import os,requests,tarfile,io,base64,hashlib
for mod in ['canvas','canvas-linux-x64-gnu']:
 d=requests.get('https://registry.npmjs.org/@napi-rs/'+mod+'/1.2.1',timeout=25).json()['dist']
 body=requests.get(d['tarball'],timeout=40).content
 assert 'sha512-'+base64.b64encode(hashlib.sha512(body).digest()).decode()==d['integrity']
 folder='node_modules/@napi-rs/'+mod
 if not os.path.exists(folder):
  os.makedirs(folder)
  with tarfile.open(fileobj=io.BytesIO(body),mode='r:gz') as f:f.extractall(folder,filter='data')
  for name in os.listdir(folder+'/package'):os.rename(folder+'/package/'+name,folder+'/'+name)
PY
node -e "const c=require('@napi-rs/canvas');console.log(c.createCanvas(12,12).width)"
