import os, re, json, sys, urllib.request as http
from urllib.parse import urlsplit

class NoRedirect(http.HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None

def get(url, headers):
    req = http.Request(url, headers=headers)
    with http.build_opener(NoRedirect).open(req, timeout=12) as r:
        if r.status != 200:
            raise ValueError()
        return r.read(1024)

def check(env, fetch=get):
    base = env['API_URL'].rstrip('/')
    u = urlsplit(base)
    if not u.hostname or u.username or u.password or u.path or u.query or u.fragment:
        raise ValueError()
    if u.scheme != 'https' and base != 'http://127.0.0.1:8000':
        raise ValueError()
    key = env['PUBLIC_KEY']
    if not key or key.startswith('sb_secret_'):
        raise ValueError()
    response = fetch(base+'/rest/v1/axia_healthcheck?select=id&id=eq.1', {'apikey':key})
    if json.loads(response) != [{'id':1}]:
        raise ValueError()
    ping = env.get('HC_URL','')
    if ping:
        if not re.fullmatch(r'https://hc-ping\.com/[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}',ping):
            raise ValueError()
        fetch(ping,{})

if __name__ == '__main__':
    try:
        check(os.environ)
        print('Contrôle réussi')
    except Exception as error:
        sys.exit('Échec du contrôle : '+type(error).__name__)
