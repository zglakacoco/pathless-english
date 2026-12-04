import asyncio,os,sys
from playwright.async_api import async_playwright
FPS=30;DUR=float(sys.argv[1]) if len(sys.argv)>1 else 48.0
OUT="/home/claude/work/motion/frames";os.makedirs(OUT,exist_ok=True)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
        pg=await b.new_page(viewport={"width":1280,"height":720},device_scale_factor=1.5)
        await pg.goto("file:///home/claude/work/motion/film.html");await pg.wait_for_timeout(800)
        n=int(DUR*FPS)
        for i in range(n):
            await pg.evaluate(f"seek({i/FPS})")
            await pg.screenshot(path=f"{OUT}/f{i:05d}.jpg",type="jpeg",quality=94)
            if i%300==0:print(i,flush=True)
        await b.close()
asyncio.run(main())
