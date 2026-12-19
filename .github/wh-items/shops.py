#!/usr/bin/env python3
# نسخ أصناف المحلات اللي مش أبو سمرة (رابطها pos-assists) — من غير أسرار لكل محل.
# بياخد القايمة من سكريبت «قايمة المحلات» على جوجل (بيقرا تاب «ربط برامج البيع»)، متشفّرة بـ SHOPS_KEY،
# ويعمل لكل محل نسخة في out/s/<id>/ ، وفهرس out/shops.json (الاسم ← الفولدر) — من غير أي كلمات سر.
#
#   SHOPS_URL = رابط نشر سكريبت قايمة المحلات   SHOPS_KEY = مفتاحه (slkSetup)   WH_KEY = مفتاح تشفير النسخ

import base64, hashlib, json, os, re, shutil, sys
import requests
import publish

MIN_SHOP_ITEMS = 50


def fail(msg):
    print('::error::' + msg)
    sys.exit(1)


def norm(s):
    s = re.sub(r'\s+', ' ', str(s or '')).strip()
    return s.replace('أ', 'ا').replace('إ', 'ا').replace('آ', 'ا').replace('ة', 'ه').replace('ى', 'ي').replace('ی', 'ي')


def shop_id(name):
    return hashlib.sha1(norm(name).encode('utf-8')).hexdigest()[:12]


def decrypt(key, b):
    if b[:4] != b'MDQ1':
        fail('رد قايمة المحلات بايظ')
    nonce, d = b[4:20], b[20:]
    ks = bytearray()
    for i in range((len(d) + 31) // 32):
        ks += hashlib.sha256(key + nonce + i.to_bytes(4, 'big')).digest()
    return bytes(a ^ c for a, c in zip(d, ks)).decode('utf-8')


def main():
    out, old = sys.argv[1], sys.argv[2]
    url = os.environ.get('SHOPS_URL', '').strip()
    skey = os.environ.get('SHOPS_KEY', '').strip()
    wkey = os.environ.get('WH_KEY', '').strip()
    if not url or len(skey) != 64 or len(wkey) != 64:
        fail('ناقص SHOPS_URL أو SHOPS_KEY أو WH_KEY')
    try:
        r = requests.get(url, timeout=90, allow_redirects=True)
    except requests.RequestException as e:
        fail('مش قادرين نوصل لسكريبت قايمة المحلات: ' + type(e).__name__)
    txt = r.text.strip()
    if r.status_code != 200 or txt.startswith('<'):
        fail('سكريبت قايمة المحلات مش راجع صح (كود %d) - اتأكد إنه منشور «أي شخص»' % r.status_code)
    if txt.startswith('ERR:'):
        fail('سكريبت قايمة المحلات: ' + txt[4:])
    data = json.loads(decrypt(bytes.fromhex(skey), base64.b64decode(txt)))
    shops = data.get('shops') or []
    print('المحلات في التاب: %d' % len(shops))

    index, ok, bad = [], 0, []
    keep = set()
    for s in shops:
        sid = shop_id(s['name'])
        keep.add(sid)
        print('\n===== %s (%s) =====' % (s['name'], sid))
        entry = {'name': s['name'], 'dir': 's/%s/' % sid}
        try:
            st = publish.run(s['url'], s['user'], s['pass'], wkey,
                             os.path.join(out, 's', sid), os.path.join(old, 's', sid), '', MIN_SHOP_ITEMS)
            ok += 1
            entry['status'] = st
        except SystemExit:
            bad.append(s['name'])
            entry['status'] = 'error'
        except Exception as e:  # أي خطأ في محل ما يوقفش الباقي
            print('::error::%s: %s' % (s['name'], type(e).__name__))
            bad.append(s['name'])
            entry['status'] = 'error'
        # المحل اللي ليه نسخة قديمة بيفضل في الفهرس حتى لو التحديث فشل المرة دي
        if os.path.exists(os.path.join(out, 's', sid, 'ver.json')):
            index.append({'name': s['name'], 'dir': entry['dir']})

    # محل اتشال من التاب: نشيل نسخته
    sdir = os.path.join(out, 's')
    if os.path.isdir(sdir):
        for d in os.listdir(sdir):
            if d not in keep:
                shutil.rmtree(os.path.join(sdir, d), ignore_errors=True)
                print('اتشالت نسخة محل مش في التاب: ' + d)

    with open(os.path.join(out, 'shops.json'), 'w', encoding='utf-8') as fh:
        json.dump({'shops': index}, fh, ensure_ascii=False)
    print('\nخلص: %d محل تمام%s' % (ok, (' — فشل: ' + '، '.join(bad)) if bad else ''))
    if bad and not ok:
        sys.exit(1)


if __name__ == '__main__':
    main()
