"""Render a compact, captioned feature walkthrough with illustrative UI."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import math, subprocess

ROOT=Path(__file__).resolve().parents[1]
W,H,FPS=1280,720,12
NAVY='#14293d'; TEAL='#087f75'; MINT='#dff5eb'; PAPER='#f4f8f9'; WHITE='#ffffff'; INK='#233c50'; MUTED='#607687'; LINE='#dce7e9'
FONT='/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc'
BOLD='/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc'
fonts={}
def f(size,bold=False):
    k=(size,bold)
    if k not in fonts: fonts[k]=ImageFont.truetype(BOLD if bold else FONT,size,index=2)
    return fonts[k]
def text(d,xy,s,size=24,fill=INK,bold=False,anchor=None):
    d.text(xy,s,font=f(size,bold),fill=fill,anchor=anchor)
def box(d,xy,fill=WHITE,outline=LINE,r=16,width=1):
    d.rounded_rectangle(xy,radius=r,fill=fill,outline=outline,width=width)
def bar(d,x,y,w,p,fill=TEAL):
    box(d,(x,y,x+w,y+9),'#e0e9ec',None,5)
    if p>0: box(d,(x,y,x+max(9,int(w*p)),y+9),fill,None,5)
def label(d,x,y,s):
    text(d,(x,y),s,18,TEAL,True)
def button(d,x,y,w,h,s,active=True):
    box(d,(x,y,x+w,y+h),TEAL if active else WHITE,TEAL if active else LINE,10,2)
    text(d,(x+w//2,y+h//2),s,21,WHITE if active else INK,True,'mm')
def cursor(d,x,y,p):
    radius=15+int(7*(1+math.sin(p*5)))
    d.ellipse((x-radius,y-radius,x+radius,y+radius),outline='#1dbd9b',width=3)
    d.polygon([(x,y),(x+9,y+34),(x+15,y+23),(x+29,y+26)],fill=NAVY,outline=WHITE)
def chrome(d,heading,tag):
    d.rectangle((0,0,W,H),fill=PAPER)
    d.rectangle((0,0,W,57),fill=WHITE)
    box(d,(24,10,57,43),TEAL,None,9)
    text(d,(40,27),'P',22,WHITE,True,'mm')
    text(d,(70,25),'Pathless English',21,NAVY,True,'lm')
    text(d,(1252,28),tag,17,TEAL,True,'rm')
    label(d,45,80,'PATHLESS  ·  功能导览')
    text(d,(45,107),heading,35,NAVY,True)
def screen_start(d,t):
    chrome(d,'选择你的学习身份','01 / 06')
    box(d,(45,174,1235,554),NAVY,None,22)
    text(d,(80,202),'让英语学习',50,WHITE,True)
    text(d,(80,266),'真正看见进步。',50,'#a6efd0',True)
    text(d,(80,346),'主题词汇 · 学科课程 · 精准复习',22,'#d0e0e7')
    text(d,(80,395),'学生学习，老师教学。',22,'#d0e0e7')
    for i,(role,subtitle) in enumerate([('我是学生 / 家长','个人练习与学习进度'),('我是老师','学生档案与精读备课')]):
        y=203+i*154
        box(d,(670,y,1202,y+132),MINT if i==0 else '#e8edf5',None,15)
        text(d,(697,y+17),role,28,NAVY,True)
        text(d,(697,y+60),subtitle,20,MUTED)
        text(d,(697,y+92),'进入学习空间' if i==0 else '进入教师工作台',18,TEAL,True)
    if t>2:cursor(d,1105,304,t)
def screen_topics(d,t):
    chrome(d,'学生：选择一个主题','02 / 06')
    box(d,(45,172,1235,242),WHITE,LINE,14)
    text(d,(70,205),'高中主题词汇',24,NAVY,True,'lm')
    text(d,(1204,205),'45 个主题  ·  2,730 个词条',20,TEAL,True,'rm')
    topics=[('GROUP 32','经济与金融','53 词 · 159 题'),('GROUP 37','语言学习','68 词 · 204 题'),('GROUP 39','科学与技术','66 词 · 198 题'),('GROUP 42','自然气候','41 词 · 123 题'),('GROUP 45','污染与环保','45 词 · 135 题'),('GROUP 46','宇宙探索','26 词 · 78 题')]
    for i,(g,n,m) in enumerate(topics):
        x=45+(i%3)*400;y=260+(i//3)*141
        active=i==4 and t>2.2
        box(d,(x,y,x+385,y+124),MINT if active else WHITE,TEAL if active else LINE,14,3 if active else 1)
        label(d,x+20,y+13,g);text(d,(x+20,y+39),n,27,NAVY,True);text(d,(x+20,y+81),m,17,MUTED)
    if t>2.2:cursor(d,795,493,t)
def screen_quiz(d,t):
    chrome(d,'通过上下文判断词义','03 / 06')
    box(d,(200,170,1080,565),WHITE,LINE,20)
    label(d,232,192,'语境填空  ·  1 / 10')
    bar(d,232,233,812,.10)
    text(d,(232,258),'Unlike coal, wind and sunlight are continually',24,NAVY,True)
    text(d,(232,295),'replenished by nature. They are _____ energy resources.',23,NAVY,True)
    for i,opt in enumerate(['finite','renewable','artificial','harmful']):
        x=232+(i%2)*410;y=352+(i//2)*76
        active=i==1 and t>4.1
        box(d,(x,y,x+390,y+61),MINT if active else WHITE,TEAL if active else LINE,12,2)
        text(d,(x+18,y+29),chr(65+i)+'    '+opt,23,TEAL if active else INK,True,'lm')
    if t>2:cursor(d,970,382,t)
def screen_review(d,t):
    chrome(d,'完成题目，形成复习计划','04 / 06')
    box(d,(45,174,785,554),WHITE,LINE,18)
    box(d,(70,197,758,273),MINT,None,11)
    text(d,(92,218),'✓  正确答案：renewable',30,TEAL,True)
    text(d,(74,299),'renewable  |  可再生的',31,NAVY,True)
    text(d,(74,354),'Able to be naturally replenished.',24,INK)
    text(d,(74,402),'独立答对后，系统逐步延长复习间隔。',21,MUTED)
    button(d,74,463,214,52,'下一题')
    box(d,(805,174,1235,554),WHITE,LINE,18)
    label(d,834,200,'SPACED REVIEW')
    text(d,(834,238),'记忆不是一次完成',25,NAVY,True)
    for i,(day,n) in enumerate([('第 1 天','复测'),('第 3 天','巩固'),('第 7 天','迁移'),('第 14 天','长期复习')]):
        y=296+i*55;box(d,(834,y,1206,y+42),MINT if t>i+1 else PAPER,None,8)
        text(d,(850,y+20),day,18,TEAL,True,'lm');text(d,(1188,y+20),n,18,MUTED,False,'rm')
def screen_teacher(d,t):
    chrome(d,'教师：管理档案与课堂反馈','05 / 06')
    box(d,(45,174,294,554),WHITE,LINE,16)
    label(d,65,196,'学生档案')
    for i,(n,sub) in enumerate([('示例学生 A','高一 · 词汇训练'),('示例学生 B','初二 · 阅读精讲'),('示例学生 C','高三 · 高考提分')]):
        y=240+i*86;box(d,(62,y,277,y+72),MINT if i==0 else PAPER,None,10)
        text(d,(76,y+10),n,21,NAVY,True);text(d,(76,y+43),sub,16,MUTED)
    box(d,(312,174,1235,554),WHITE,LINE,16)
    text(d,(337,195),'示例学生 A  ·  学习画像',29,NAVY,True)
    for i,(name,val) in enumerate([('词汇',.68),('语法',.52),('阅读',.76)]):
        x=340+i*288
        text(d,(x,261),name,20,MUTED);text(d,(x,287),str(round(val*100))+'%',34,NAVY,True);bar(d,x,338,250,val)
    box(d,(337,371,1211,478),MINT,None,12)
    label(d,354,386,'下一课重点')
    text(d,(354,421),'结合课堂记录和错题，巩固高频词汇与语境推断。',23,INK)
    button(d,339,492,208,44,'精读备课')
    button(d,561,492,208,44,'课堂记录',False)
    if t>3:cursor(d,492,513,t)
def screen_end(d,t):
    d.rectangle((0,0,W,H),fill=NAVY)
    box(d,(105,142,1175,548),'#203c50','#3c5666',25)
    text(d,(640,196),'Pathless English',38,'#a6efd0',True,'mm')
    text(d,(640,280),'从每一个词，到每一次进步。',47,WHITE,True,'mm')
    text(d,(640,355),'选择你的身份，开始属于自己的学习路径。',25,'#c9dce5',False,'mm')
    button(d,330,421,290,62,'进入学生空间')
    button(d,660,421,290,62,'进入教师工作台',False)

scenes=[(6,screen_start,'第一次访问，选择学生 / 家长或教师身份。'),
        (7,screen_topics,'在高中主题词库中，按话题选择自己的练习内容。'),
        (8,screen_quiz,'根据英文语境和线索，选择最恰当的词。'),
        (7,screen_review,'查看答案解析，错题复测与间隔复习帮助巩固记忆。'),
        (7,screen_teacher,'教师通过独立工作台整理档案、课堂记录和备课计划。'),
        (5,screen_end,'Pathless English · 立即开始探索。')]
out=ROOT/'site-assets'/'pathless-demo.mp4'
proc=subprocess.Popen(['ffmpeg','-hide_banner','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-an','-c:v','libx264','-preset','fast','-crf','25','-pix_fmt','yuv420p','-movflags','+faststart',str(out)],stdin=subprocess.PIPE)
elapsed=0
for sec,fn,caption in scenes:
    for frame in range(sec*FPS):
        t=frame/FPS
        im=Image.new('RGB',(W,H),PAPER);d=ImageDraw.Draw(im)
        fn(d,t)
        if fn!=screen_end:text(d,(1234,585),'示意界面 · 示例数据',15,MUTED,False,'ra')
        d.rectangle((0,618,W,H),fill=NAVY)
        text(d,(640,654),caption,24,WHITE,True,'mm')
        d.rectangle((0,710,W,720),fill='#365265')
        d.rectangle((0,710,int(W*(elapsed+t)/40),720),fill='#a6efd0')
        if elapsed==0 and frame==0: im.save(ROOT/'site-assets'/'demo-poster.jpg',quality=90)
        proc.stdin.write(im.tobytes())
    elapsed+=sec
proc.stdin.close()
if proc.wait()!=0: raise SystemExit('ffmpeg failed')
