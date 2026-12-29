"""Drop empty chart points that pptxgenjs writes for null scatter values. Usage: fix_charts.py deck.pptx"""
import re, shutil, sys, zipfile
src, tmp = sys.argv[1], sys.argv[1] + '.tmp'
with zipfile.ZipFile(src) as a, zipfile.ZipFile(tmp, 'w', zipfile.ZIP_DEFLATED) as b:
    for item in a.infolist():
        if item.is_dir():
            continue
        data = a.read(item)
        if re.match(r'ppt/charts/chart\d+\.xml$', item.filename):
            data = re.sub(rb'<c:pt idx="\d+"><c:v></c:v></c:pt>', b'', data)
        b.writestr(item, data)
shutil.move(tmp, src)
