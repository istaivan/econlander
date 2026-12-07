"""Create a standards-compliant ZIP with forward-slash entry names.

Usage: python tools/zipdir.py <source-dir> <output.zip>

Python's zipfile is deliberate: the previous 7za lookup missed the cached
binary and fell back to `tar`, producing tar files named .zip that itch.io
correctly rejected. This writer has no silent fallback and always emits PKZIP.
"""
import os
import sys
import zipfile

require_index = "--require-index" in sys.argv
args = [a for a in sys.argv[1:] if not a.startswith("--")]
if len(args) != 2:
    raise SystemExit("usage: zipdir.py <source-dir> <output.zip> [--require-index]")

source, target = args
if not os.path.isdir(source):
    raise SystemExit(f"not a directory: {source}")
if os.path.exists(target):
    os.remove(target)

with zipfile.ZipFile(target, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=6, allowZip64=True) as z:
    for root, dirs, files in os.walk(source):
        dirs.sort()
        for name in sorted(files):
            path = os.path.join(root, name)
            arc = os.path.relpath(path, source).replace(os.sep, "/")
            z.write(path, arc)

with zipfile.ZipFile(target) as z:
    bad = z.testzip()
    if bad:
        raise SystemExit(f"CRC failure: {bad}")
    names = z.namelist()
    if require_index and "index.html" not in names:
        raise SystemExit("index.html missing at archive root")
    if any("\\" in n for n in names):
        raise SystemExit("backslash entry found")
    print(f"zip ok: {len(names)} files, {'index.html at root, ' if require_index else ''}forward slashes")
