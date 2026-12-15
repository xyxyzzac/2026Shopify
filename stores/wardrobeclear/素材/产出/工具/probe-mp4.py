import struct
import sys

P = r'C:\Users\zachary.liu\Desktop\飞书20261130-011905.mp4'
data = open(P, 'rb').read()


def boxes(buf, start, end, depth=0):
    out = []
    i = start
    while i + 8 <= end:
        size = struct.unpack('>I', buf[i:i + 4])[0]
        typ = buf[i + 4:i + 8].decode('latin1')
        if size == 1:
            size = struct.unpack('>Q', buf[i + 8:i + 16])[0]
        if size < 8:
            break
        out.append((typ, i, size))
        i += size
    return out


def find(buf, start, end, path):
    for typ, off, size in boxes(buf, start, end):
        if typ in path:
            yield typ, off, size
            yield from find(buf, off + 8, off + size, path)


want = {'mvhd', 'tkhd', 'mdhd', 'stsd', 'avc1', 'hvc1', 'hvcC', 'avcC', 'mp4a', 'ftyp', 'hdlr'}
found = {}
for typ, off, size in find(data, 0, len(data), want):
    found.setdefault(typ, []).append((off, size))

print('file bytes', len(data))
print('ftyp', data[8:16].decode('latin1', 'ignore'), 'brand', data[8:12])

for off, size in found.get('mvhd', [])[:1]:
    ver = data[off + 8]
    if ver == 0:
        ts, dur = struct.unpack('>II', data[off + 20:off + 28])
    else:
        ts = struct.unpack('>I', data[off + 28:off + 32])[0]
        dur = struct.unpack('>Q', data[off + 32:off + 40])[0]
    print('duration %.3f s  (ts=%d dur=%d)' % (dur / ts if ts else 0, ts, dur))

for off, size in found.get('tkhd', []):
    ver = data[off + 8]
    base = off + 8 + (32 if ver == 0 else 44)
    w = struct.unpack('>I', data[base:base + 4])[0] / 65536.0
    h = struct.unpack('>I', data[base + 4:base + 8])[0] / 65536.0
    print('track %.0fx%.0f' % (w, h))

for off, size in found.get('mdhd', []):
    ver = data[off + 8]
    if ver == 0:
        ts = struct.unpack('>I', data[off + 20:off + 24])[0]
        dur = struct.unpack('>I', data[off + 24:off + 28])[0]
    else:
        ts = struct.unpack('>I', data[off + 28:off + 32])[0]
        dur = struct.unpack('>Q', data[off + 32:off + 40])[0]
    print('media timescale %d dur %d = %.3f s' % (ts, dur, dur / ts if ts else 0))

for codec in ('avc1', 'hvc1', 'avcC', 'hvcC', 'mp4a'):
    print(codec, 'count', len(found.get(codec, [])))

# stsd 里第一段视频编码信息（宽高）
for off, size in found.get('stsd', [])[:2]:
    print('stsd@%d size=%d' % (off, size))
