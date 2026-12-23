#!/usr/bin/env python3
# فحص «تجميع أصناف» — قراية بس على نسخة المخزن. مفيش أي طلب حفظ هنا.
# الخرج فولدر res/ وبيتشفّر في الـ workflow (المشروع مفتوح للعامة، فما بنطبعش أي بيانات).
import html, json, os, re, sys, time
from urllib.parse import urljoin, urlparse
import requests

URL, USER, PW = os.environ['WH_URL'].strip(), os.environ['WH_USER'].strip(), os.environ['WH_PASS']
# الرابط ممكن يكون متسجل بصفحة الدخول (.../modern/login.php?lan=ar): ناخد الفولدر بس (زي publish.py)
URL = URL.split('#')[0].split('?')[0]
last = URL.rstrip('/').rsplit('/', 1)[-1]
if not URL.endswith('/') and '.' in last and not URL.rstrip('/').endswith('//' + last):
    URL = URL[:len(URL) - len(last)]
if not URL.endswith('/'):
    URL += '/'
HOST = urlparse(URL).netloc
# المسموح بس: الدخول + القراية
ALLOW_POST = {'logincheck.php', 'items/show_items.php', 'items/new_item.php'}
S = requests.Session()
S.headers['User-Agent'] = 'Mozilla/5.0 (Modaqqeq merge-probe)'


def post(path, data):
    assert path in ALLOW_POST, 'not allowed'
    return S.post(URL + path, data=data, headers={'X-Requested-With': 'XMLHttpRequest'}, allow_redirects=False, timeout=90)


def key(s):
    s = re.sub(r'[ً-ْـ\s]', '', str(s or ''))
    return re.sub('[أإآٱ]', 'ا', s).replace('ى', 'ي').replace('ة', 'ه').lower()


def main():
    os.makedirs('res/pages', exist_ok=True)
    r = post('logincheck.php', {'username': USER, 'password': PW, 'lang': 'ar'})
    if not (r.text.strip().isdigit() and int(r.text.strip()) > 0):
        print('login failed'); sys.exit(1)
    r = S.get(URL + 'items/download_items.php?s=true', allow_redirects=False, timeout=180)
    if r.status_code != 200:
        print('items file failed', r.status_code); sys.exit(1)
    lines = re.split(r'\r?\n', r.content.decode('cp1256', errors='replace'))
    head = [h.strip() for h in lines[0].split('\t')]
    iname, ibc = head.index('الصنف'), head.index('الباركود')
    rows = {}
    for ln in lines[1:]:
        f = ln.split('\t')
        if len(f) > iname and f[iname].strip():
            rows.setdefault(key(f[iname]), []).append(f)
    groups = json.load(open('probe/groups.json', encoding='utf-8'))
    out = {'head': head, 'total': len(lines), 'items': {}}
    for n in [x for g in groups for x in [g['to']] + g['from']]:
        hits = rows.get(key(n), [])
        rec = {'rows': hits, 'ids': []}
        out['items'][n] = rec
        if len(hits) != 1:
            continue
        bc = hits[0][ibc].strip()
        t = post('items/show_items.php', {'current': '1', 'searchval': bc or n, 'store': '', 'select_cat': '', 'comp_id': '', 'barcode_only': '1' if bc else '', 'factory_id': ''}).text
        for tr in re.findall(r'<tr[^>]*id=["\']?row\d+[\s\S]*?</tr>', t, re.I):
            i = re.search(r'id=["\']?row(\d+)', tr, re.I).group(1)
            m = re.search(r'data-barcode=["\']([^"\']*)', tr)
            if m and html.unescape(m.group(1)).strip() == bc:
                rec['ids'].append(i)
        for i in rec['ids'][:1]:
            p = post('items/new_item.php', {'id': i, 'edit': 'item', 'store_id': ''}).text
            open(f'res/pages/{i}.html', 'w', encoding='utf-8').write(p)
        time.sleep(0.2)
    # ملفات الجافاسكريبت بتاعة صفحة الأصناف (من نفس السيرفر بس)
    seen = set()
    pages = [open('res/pages/' + f, encoding='utf-8').read() for f in os.listdir('res/pages')][:1]
    for path in ('items/', 'items.php'):
        r = S.get(URL + path, allow_redirects=False, timeout=60)
        if r.status_code == 200:
            pages.append(r.text)
    os.makedirs('res/js', exist_ok=True)
    for p in pages:
        for src in re.findall(r'<script\b[^>]*\ssrc=["\']([^"\']+)', p, re.I):
            for base in (URL, URL + 'items/'):
                u = urljoin(base, html.unescape(src))
                if u in seen or urlparse(u).netloc != HOST or re.search(r'jquery|bootstrap|select2|moment|\.min\.', u):
                    continue
                seen.add(u)
                r = S.get(u, allow_redirects=False, timeout=60)
                if r.status_code == 200 and len(r.content) < 2_000_000:
                    open('res/js/%02d_%s' % (len(seen), re.sub(r'\W+', '_', urlparse(u).path)[-60:]), 'wb').write(r.content)
    json.dump(out, open('res/out.json', 'w', encoding='utf-8'), ensure_ascii=False)
    print('ok')


try:
    main()
except SystemExit:
    raise
except BaseException as e:  # من غير تفاصيل علشان اللوج مفتوح
    print('failed:', type(e).__name__, 'line', e.__traceback__.tb_next.tb_lineno if e.__traceback__.tb_next else '')
    sys.exit(1)
