#!/usr/bin/env python3
"""Regenerate AcroStudio figures from complete source sheets (teacher-provided references)."""
from PIL import Image,ImageFilter
from io import BytesIO
from pathlib import Path
import base64,json,re,urllib.request,time,sys

SOURCES={
 "DUO":"https://i.pinimg.com/originals/65/e6/39/65e639e35bcff4c9e80ad947916d95d8.jpg",
 "TRIO":"https://i.pinimg.com/originals/4c/25/16/4c2516d78e613a371e6f8ff8231e7f00.jpg"
}
BOXES={
"DUO":{"A1":(45,109,187,226),"A2":(220,109,375,227),"A3":(399,74,524,228),
"B1":(63,277,286,353),"B2":(322,273,542,355),"B3":(568,185,714,355),
"C1":(47,381,187,555),"C2":(205,395,368,555),"C3":(395,387,524,558),"C4":(536,415,718,555),
"D1":(87,618,164,776),"D2":(225,587,354,772),"D3":(380,586,498,775),"D4":(539,640,719,753)},
"TRIO":{"A1":(46,102,171,224),"A2":(323,97,440,226),"A3":(580,98,687,229),
"B1":(88,260,147,385),"B2":(301,274,458,385),"B3":(533,282,717,384),
"C1":(56,435,184,545),"C2":(310,461,482,548),"C3":(587,423,704,548),
"D1":(46,599,224,721),"D2":(319,596,459,717),"D3":(555,590,714,718)}
}
def sheet(kind):
  url=SOURCES[kind]; err=None
  for attempt in range(3):
    try:
      req=urllib.request.Request(url,headers={"User-Agent":"Mozilla/5.0 (compatible; AcroStudio-EPS/1.5)"})
      with urllib.request.urlopen(req,timeout=20) as response:
        payload=response.read()
      im=Image.open(BytesIO(payload)).convert("RGB")
      # Coordinates measured on the supplied 736x1041 sheets
      if im.size!=(736,1041): im=im.resize((736,1041),Image.Resampling.LANCZOS)
      return im
    except Exception as e:
      err=e;time.sleep(2)
  raise RuntimeError(f"Unable to download {kind} original figure sheet: {err}")

def crop(im,rect):
  tile=im.crop(rect)
  scale=min(505/tile.width,356/tile.height)
  tile=tile.resize((round(tile.width*scale),round(tile.height*scale)),Image.Resampling.LANCZOS)
  tile=tile.filter(ImageFilter.UnsharpMask(radius=1,percent=115,threshold=3))
  page=Image.new("RGB",(560,420),"white")
  page.paste(tile,((560-tile.width)//2,(420-tile.height)//2))
  out=BytesIO();page.save(out,"JPEG",quality=88,optimize=True,subsampling=0)
  return "data:image/jpeg;base64,"+base64.b64encode(out.getvalue()).decode("ascii")

source=Path("figures-reelles.js")
content=source.read_text(encoding="utf-8")
match=re.search(r"const builtInFigures=(\[.*?\]);",content,re.S)
if not match: raise RuntimeError("Cannot locate builtInFigures")
figures=json.loads(match.group(1))
sheets={k:sheet(k) for k in SOURCES}
updated=0
for figure in figures:
  kind,code=figure["id"].split("-")
  if kind in BOXES and code in BOXES[kind]:
    figure["imageData"]=crop(sheets[kind],BOXES[kind][code])
    updated+=1
if updated!=26: raise RuntimeError(f"Expected 26 illustrations, got {updated}")
source.write_text("/* 26 figures complètes recadrées depuis les planches de référence. Validation enseignant obligatoire. */\nconst builtInFigures="+json.dumps(figures,ensure_ascii=False,separators=(",",":"))+";\n",encoding="utf-8")
print("Updated",updated,"figures; total",source.stat().st_size,"bytes")
