#!/usr/bin/env python3
# نسخة أصناف المخزن الرئيسي لمحلات أبو سمرة (التطبيق المجمع)
# بيدخل على «نسخة المخزن» وينزّل ملف الأصناف (items/download_items.php)، ويشيل «أرشيف أصناف قديمة» والخدمة،
# ويكتب الأصناف متشفّرة في فولدر الخرج. الـ workflow بيرفعها على فرع wh-data (من غير تاريخ قديم).
#
# الأسرار (Settings > Secrets and variables > Actions):
#   WH_URL  = رابط نسخة المخزن زي ما هو في تاب «ربط برامج البيع» (مثلاً https://.../modern/)
#   WH_USER = اسم المستخدم   WH_PASS = كلمة السر   WH_KEY = مفتاح التشفير (نفس اللي في lib/wh_items.dart)
#
# شكل الملف: "MDQ1" + nonce (16) + (gzip(JSON) XOR keystream) ، بلوك i = SHA256(key || nonce || i بـ 4 بايت)

import gzip, hashlib, json, os, re, secrets, sys, datetime
import requests

SKIP_CATS = ['أرشيف أصناف قديمة']
MIN_ITEMS = int(os.environ.get('WH_MIN') or 1000)  # أقل من كده يبقى الملف ناقص: ما ننشرش


def fail(msg):
    print('::error::' + msg)
    sys.exit(1)


def norm_cat(s):
    s = re.sub(r'\s+', ' ', str(s or '')).strip()
    return s.replace('أ', 'ا').replace('إ', 'ا').replace('آ', 'ا').replace('ة', 'ه').replace('ى', 'ي').replace('ی', 'ي')


def clean(s):
    return re.sub(r'\s+', ' ', str(s or '')).strip()


def num(s):
    try:
        v = float(str(s).replace(',', ''))
        v = round(v, 4)
        return int(v) if v == int(v) else v
    except ValueError:
        return 0


def subs(v):
    # زي posSplit_: الباركود لازم يبقى فيه رقم ومش أصفار بس
    return [x for x in re.split(r'[,\s]+', str(v or '')) if x and re.search(r'\d', x) and not re.fullmatch(r'0+', x)]


def download(url, user, pw):
    s = requests.Session()
    s.headers['User-Agent'] = 'Mozilla/5.0 (Modaqqeq wh-items)'
    try:
        r = s.post(url + 'logincheck.php', data={'username': user, 'password': pw, 'lang': 'ar'},
                   headers={'X-Requested-With': 'XMLHttpRequest'}, allow_redirects=False, timeout=60)
    except requests.RequestException as e:
        fail('مش قادرين نوصل لسيستم المخزن: ' + type(e).__name__)
    try:
        ok = int(r.text.strip()) > 0
    except ValueError:
        ok = False
    if not ok:
        fail('الدخول على سيستم المخزن فشل - راجع WH_USER و WH_PASS (كود %d)' % r.status_code)
    r = s.get(url + 'items/download_items.php?s=true', allow_redirects=False, timeout=180)
    if r.status_code != 200:
        fail('تحميل ملف الأصناف من سيستم المخزن فشل (كود %d)' % r.status_code)
    return r.content.decode('cp1256', errors='replace')


def parse(text):
    lines = re.split(r'\r?\n', text)
    head = [h.strip() for h in (lines[0] if lines else '').split('\t')]

    def ix(n):
        return head.index(n) if n in head else -1
    iName, iSale, iBuy, iCat, iBar, iSub, iSrv = (ix('الصنف'), ix('سعر البيع'), ix('سعر الشراء'), ix('التصنيف'),
                                                  ix('الباركود'), ix('الباركود الفرعى'), ix('خدمة'))
    if min(iName, iSale, iBuy, iCat, iBar, iSub) < 0:
        fail('ملف الأصناف أعمدته اتغيرت أو مش كاملة: ' + ' | '.join(head[:20]))
    skip = {norm_cat(c) for c in SKIP_CATS}
    out, n_arch, n_srv = [], 0, 0
    for ln in lines[1:]:
        f = ln.split('\t')
        if len(f) <= max(iName, iBar):
            continue
        g = lambda i: f[i] if 0 <= i < len(f) else ''
        name = clean(g(iName))
        if not name:
            continue
        if norm_cat(g(iCat)) in skip:
            n_arch += 1
            continue
        if iSrv >= 0 and clean(g(iSrv)) == 'نعم':
            n_srv += 1
            continue
        bar = re.sub(r'\.+$', '', clean(g(iBar)))
        out.append([bar, name, num(g(iBuy)), ' , '.join(subs(g(iSub))), num(g(iSale))])
    print('أصناف: %d — أرشيف اتشال: %d — خدمة اتشالت: %d' % (len(out), n_arch, n_srv))
    return out


def encrypt(key, data):
    nonce = secrets.token_bytes(16)
    ks = bytearray()
    for i in range((len(data) + 31) // 32):
        ks += hashlib.sha256(key + nonce + i.to_bytes(4, 'big')).digest()
    return b'MDQ1' + nonce + bytes(a ^ b for a, b in zip(data, ks))


def main():
    # out_dir: فولدر النسخة الجديدة (فيه نسخة من القديم)، old_dir: النسخة اللي على wh-data، flag: ملف بيتعمل لو مفيش تغيير
    out_dir, old_dir, flag = sys.argv[1], sys.argv[2], sys.argv[3]
    url = os.environ.get('WH_URL', '').strip()
    user, pw = os.environ.get('WH_USER', '').strip(), os.environ.get('WH_PASS', '')
    key_hex = os.environ.get('WH_KEY', '').strip()
    if not url or not user or not pw or len(key_hex) != 64:
        fail('أسرار ناقصة: لازم WH_URL و WH_USER و WH_PASS و WH_KEY في إعدادات الريبو')
    return run(url, user, pw, key_hex, out_dir, old_dir, flag, MIN_ITEMS)


def run(url, user, pw, key_hex, out_dir, old_dir, flag, min_items):
    """بيرجع: 'new' (نسخة جديدة) أو 'same' (مفيش تغيير)، وبيعمل fail (SystemExit) لو حاجة غلط"""
    os.makedirs(out_dir, exist_ok=True)
    # الرابط ممكن يتحط زي ما بيتفتح من المتصفح (.../modern/login.php?lan=ar): ناخد الفولدر بس
    url = url.split('#')[0].split('?')[0]
    last = url.rstrip('/').rsplit('/', 1)[-1]
    if not url.endswith('/') and '.' in last and not url.rstrip('/').endswith('//' + last):
        url = url[:len(url) - len(last)]
    if not url.endswith('/'):
        url += '/'
    print('رابط السيستم: ' + url)
    key = bytes.fromhex(key_hex)

    items = parse(download(url, user, pw))
    if len(items) < min_items:
        fail('عدد الأصناف اللي نزلت (%d) قليل جداً - ما نشرناش للحماية' % len(items))
    items.sort(key=lambda x: (x[0], x[1]))
    h = hashlib.sha256(json.dumps(items, ensure_ascii=False, separators=(',', ':')).encode()).hexdigest()[:16]

    old = {}
    try:
        with open(os.path.join(old_dir, 'ver.json'), encoding='utf-8') as fh:
            old = json.load(fh)
    except Exception:
        pass
    if old.get('h') == h and os.path.exists(os.path.join(old_dir, old.get('file', '-'))):
        print('مفيش تغيير من آخر نسخة (%s) - مش هننشر' % old.get('v'))
        if flag:
            open(flag, 'w').close()
        return 'same'

    now = datetime.datetime.now(datetime.timezone.utc)
    v = now.strftime('%Y%m%d%H%M%S')
    body = json.dumps({'v': v, 'at': now.isoformat(timespec='seconds'), 'n': len(items), 'items': items},
                      ensure_ascii=False, separators=(',', ':')).encode()
    blob = encrypt(key, gzip.compress(body, 9, mtime=0))
    fname = 'items-%s.bin' % v
    with open(os.path.join(out_dir, fname), 'wb') as fh:
        fh.write(blob)
    # النسخة اللي فاتت بتفضل (موبايل ممكن يكون قرا ver.json القديم من الكاش)، والأقدم منها تتشال
    for f in os.listdir(out_dir):
        if re.fullmatch(r'items-\d+\.bin', f) and f not in (fname, old.get('file')):
            os.remove(os.path.join(out_dir, f))
    with open(os.path.join(out_dir, 'ver.json'), 'w', encoding='utf-8') as fh:
        json.dump({'v': v, 'h': h, 'at': now.isoformat(timespec='seconds'), 'n': len(items), 'file': fname,
                   'prev': old.get('file', '')}, fh, ensure_ascii=False)
    print('نسخة جديدة %s — %d صنف — %d كيلوبايت' % (v, len(items), len(blob) // 1024))
    return 'new'


if __name__ == '__main__':
    main()
