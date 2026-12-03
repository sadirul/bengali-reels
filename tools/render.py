# python3 -I render.py <scenes.js> <out.mp4 | frames_dir> [--frames t1,t2] [--from a --to b]
import sys,subprocess,asyncio,os,pathlib as pl
from playwright.async_api import async_playwright
A=sys.argv[1:];sc=os.path.abspath(A[0]);out=A[1];o=lambda k,d=None:A[A.index(k)+1] if k in A else d
E=pl.Path(__file__).resolve().parent;F=E.parent/'fonts';ff=lambda p,f:f"url('file://{F}/fontsource-{p}-5.3.0/files/{f}')"
css=f"""@font-face{{font-family:'Baloo Da 2';font-weight:800;src:{ff('baloo-da-2','baloo-da-2-bengali-800-normal.woff2')}}}
@font-face{{font-family:'Baloo Da 2';font-weight:800;src:{ff('baloo-da-2','baloo-da-2-latin-800-normal.woff2')};unicode-range:U+0000-00FF,U+2000-206F}}
@font-face{{font-family:'Noto Sans Bengali';font-weight:800;src:{ff('noto-sans-bengali','noto-sans-bengali-bengali-800-normal.woff2')}}}
body{{margin:0;width:1080px;height:1920px;overflow:hidden;background:#000}}"""
fr=o('--frames');os.makedirs(out if fr else os.path.dirname(os.path.abspath(out)),exist_ok=True)
pg_=pl.Path(out)/'p.html' if fr else pl.Path(out+'.html')
pg_.write_text(f'<meta charset="utf-8"><style>{css}</style><div id="stage"></div><script src="file://{E}/cartoon.js"></script><script src="file://{sc}"></script>')
async def main():
  async with async_playwright() as p:
    exe='/usr/bin/google-chrome';b=await p.chromium.launch(**({'executable_path':exe} if os.path.exists(exe) else {}),args=['--allow-file-access-from-files'])
    pg=await b.new_page(viewport={'width':1080,'height':1920});await pg.goto('file://'+str(pg_.resolve()));await pg.evaluate('document.fonts.ready');await pg.evaluate('render(0)');await pg.wait_for_timeout(300)
    if fr:
      for t in fr.split(','):await pg.evaluate(f'render({t})');await pg.screenshot(path=f'{out}/f_{float(t):07.2f}.jpg',type='jpeg',quality=90)
    else:
      a=float(o('--from',0));z=float(o('--to',await pg.evaluate('DURATION')));n=round((z-a)*30)
      f=subprocess.Popen(['ffmpeg','-y','-v','error','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-c:v','libx264','-preset','veryfast','-crf','20','-pix_fmt','yuv420p',out+'.part.mp4'],stdin=subprocess.PIPE)
      for i in range(n):
        await pg.evaluate(f'render({a+i/30})');f.stdin.write(await pg.screenshot(type='jpeg',quality=92))
        if i%300==0:print('frame',i,'/',n,flush=True)
      f.stdin.close();assert f.wait()==0;os.replace(out+'.part.mp4',out)
    await b.close()
asyncio.run(main())
