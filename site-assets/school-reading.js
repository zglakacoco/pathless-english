(()=>{
const lessons=[];
function unit(title,start,goal,body,syntax,quiz,shared){
lessons.push({title,start,goal,ps:body.split('\n').map(p=>p.split('|')),syntax,qs:quiz.split('\n').map((q,i)=>{let [key,prompt,options,why]=q.split('|');return {n:start+i,key,prompt,opts:(shared||options).split('/'),why}})})
}
unit('B · 当轮胎走进物理课堂',24,'读叙事时分开三个问题。老师想解决什么？采取什么办法？还有什么意外收获？',
`When you’re a teacher, a big part of your job is battling student misconceptions. Often students come to the classroom believing that learning can’t be fun and that what they learn isn’t relevant to the real world - much less to their personal interests. I’ve discovered that if I show students how what they learn is relevant to my hobbies, they’re much more willing to make connections to their personal interests and develop their own hobbies.|学生觉得学习无趣，与现实脱节，更别说与个人兴趣有关。作者先拿自己的爱好搭桥。battle 作动词，意为努力克服。misconception = a mistaken belief，错误观念。
No matter what subject I’m teaching, I find ways to bring my hobbies into the classroom. For example, I’m a car enthusiast, so when I teach physics, I contextualize concepts with my knowledge about cars. If we’re covering friction, for example, I bring different tires (轮胎) into my classroom so that my students can conduct lab experiments with them to see how friction works in real-life applications.|教到摩擦力时，老师带来不同轮胎，让学生用实验观察原理。cover 在课堂上指讲授。contextualize = put in a real setting，放到具体情境中。so that 引出目的。
When I first brought my hobbies to my classroom, I was focused on how doing so would build engagement and help my students understand concepts in science. But I quickly learned that the practice also helped me build stronger relationships with them. When I let them see an aspect of my life outside of school, some students who were also interested in cars connected with me more and became more engaged in my courses. Even those who didn’t share that interest with me seemed more engaged once I showed a different side of myself.|起初希望提高参与度、帮助理解。后来连不爱汽车的学生也更投入，师生关系更近了。圈出 first、But 和 also，标记预期与额外收获的分界。
What started as an experiment is now more of a philosophy. Even when I’m planning classes, I tend to think about how I can bring in my hobbies. I find that doing so energizes my instruction, engages my students, and demonstrates to them how abstract concepts play out in the real world. Best of all, my passion for my hobbies seems to inspire them to be passionate about finding their own.|一次尝试变成了教学理念。play out 指在现实中展开、体现。末尾 their own 省略了 hobbies。学生可以找到自己的兴趣。`,
'P1 找 believing 后并列的两个 that。第二个 that 内，what they learn 整体作主语，isn’t relevant to 是谓语部分。much less 承接否定，表示“更不用说”。这两条判断都是学生的想法。试译：He can’t explain the rule, much less apply it. → 他连规则都解释不清，更不用说运用了。',
`B|What poses a challenge to teachers according to the author?|Students’ misunderstandings about teachers./Students’ false assumptions about learning./The irrelevance of textbooks to students’ life./The gap between teachers’ and students’ hobbies.|P1 misconceptions 对应 false assumptions。误解的对象是学习。C 把学生的看法当成事实，还添了 textbooks。
D|Why does the author bring tires into the classroom?|To teach an engineering skill./To explain the structure of a car./To share a real-life experience./To illustrate a scientific concept.|P2 to see how friction works 指向摩擦力。轮胎是教具，汽车构造不是教学目标。
C|What was the unexpected outcome of the author’s teaching method?|A higher class attendance rate./Better examination results./A closer teacher-student bond./More spare time for students.|P3 But … also … stronger relationships 对应 closer bond。engagement 是参与度，不能换成出勤率。
A|Which of the following best describes the author as a teacher?|Innovative./Humorous./Decisive./Sympathetic.|P2 自创课堂实验，P4 又将尝试发展成理念，支持 innovative（有创新精神）。关系亲近不足以证明富有同情心。`)
unit('C · 为什么假差评更容易骗人？',28,'给每段标上研究问题、实验设计、结果或推论。注意区分“读者相信”与“评论真实”。',
`Human beings have always loved reviews: word of mouth has long been regarded as one of the most valuable marketing tools available to a company. Consumers enjoy reading and giving reviews. However, the problem is that a lot of the reviews are fake (假的). Shabnam Azimi and Alexander Krasnikov of Loyola University of Chicago and Kwong Chan of Northeastern University recently published a study on fake reviews.|word of mouth 指口碑传播。However 引出研究缘由：消费者爱看评论，其中却有不少是假的。
The study used a dataset of 1,600 reviews of Chicago hotels. Some of them were real; others were fake. The reviews were presented to 400 subjects. Each subject got eight reviews to read: a balanced set of two positive fake, two positive real, two negative fake and two negative real, presented in a random order. The reviews were written by real people who were given information about the hotel.|subject = a participant in a study，受试者。真假 × 好坏共四组，每组两条，随机排列。数字交代实验如何进行。
The results show that consumers generally trust negative reviews more than positive ones. Moreover, we humans tend to assume that positive reviews might be fake. “Overall, negative reviews are less common. So, we pay more attention to them. When a negative review is fake, we get tricked,” Azimi says.|差评少见，更能引起注意。generally 和 tend to 表示总体倾向，不能推成人人如此。
When it came to faking a review, length was important to believability, as was detail. A long, negative review of a hotel, complete with lots of information, tended to convince participants. A lengthy, positive review, on the other hand, was regarded as suspicious, and participants tended to trust writers that kept their glowing reviews short. Emotion was also important in convincing readers - or the lack of emotion, at least. Azimi says study participants tended not to trust reviews where writers expressed their feelings in a big way. The more dispassionate that negative write-up, the more likely it was to take the reader in.|细节多的长差评容易取信，长好评却让人起疑。dispassionate = free from strong emotion，冷静客观的。take someone in 在这里指蒙骗。
The fake reviews written for Azimi’s study were put together by humans, but increasingly, fake reviews are being written by AI, which makes them look more real. Though many companies use algorithms (算法) to weed out fake reviews, Azimi points out that machines are programmed by humans, and given our limited ability to spot fake reviews, this isn’t a good sign.|实验里的假评论由人写。结尾转向 AI。weed out 意为筛除，spot 意为识别，given 在这里表示考虑到。`,
'P4 The more dispassionate that negative write-up [was], the more likely it was to take the reader in. 前半句可补出 was，that 修饰 write-up，后半句 it 指同一篇差评。整句说“那篇差评写得越冷静，就越可能骗过读者”。可信感增加，不代表真实性增加。',
`A|Which aspect of the study does paragraph 2 mainly talk about?|Its design./Its findings./Its purposes./Its significance.|P2 样本、分组和随机顺序都属于 design。P3 的 The results show 才开始报告 findings。
D|What does the underlined word “glowing” in paragraph 4 mean?|Funny./Abusive./Insightful./Praising.|P4 前面提到 positive review，后面说这类评论宜短。glowing 在此指热情赞扬的，不是有洞见的。
B|What kind of review would readers most likely trust?|A long, positive one./An unemotional, negative one./A short, negative one./An enthusiastic, positive one.|P3 偏信差评，P4 dispassionate 对应 unemotional。宜短的描述针对好评，不能套到差评上。
D|What can be inferred from the last paragraph?|Many companies are producing fake reviews./Writing fake reviews will be declared illegal./Machines can detect fake reviews accurately./It will be harder to recognize fake reviews.|P5 look more real 加上 limited ability 支持识别更难。公司使用算法筛查，不能推出准确率高。`)
unit('D · 从动物运动到植物根系',32,'画两条线。时间线上标出工具原本做什么、现在做什么。目的线上区分技术手段与最终目标。',
`Carbon removal is crucial for fighting climate change. Scientists at Salk Institute are making use of the natural capacity of plants to absorb carbon dioxide by enhancing their root systems. This optimization (优化) aims to increase the amount of carbon stored and extend the duration of its storage.|改良根系是手段。目标有两个维度：储碳量和储存时间。capacity = ability，能力。duration = length of time，持续时间。
To design these climate-saving plants, the scientists are using a research tool called SLEAP - an AI software that tracks multiple features of root growth. Created by Salk Fellow Talmo Pereira, SLEAP was initially designed to track animal movement in the lab. Now, Pereira has teamed up with plant scientist Professor Wolfgang Busch to apply SLEAP to plants.|initially 与 Now 把两个用途隔开。team up with 指与人合作。apply A to B 指把 A 用于 B。
In a study published in Plant Phenomics, Busch and Pereira establish a new procedure for using SLEAP to analyze plant root phenotypes - how deep and wide they grow, how massive their root systems become, and other physical qualities. Prior to SLEAP, tracking the physical characteristics of both plants and animals required a lot of labor that slowed the scientific process. SLEAP uses computer vision (the ability for computers to understand images) and deep learning (an AI approach for training a computer to learn and work like the human brain) to help researchers process images much more quickly.|遇到 phenotypes，往后读深度、宽度、大小等例子，就能推知是可观察的性状。prior to 意为在……之前。process 在末句是动词“处理”。
The application of SLEAP to plants has already enabled researchers to establish the most extensive catalog (目录) of plant root phenotypes to date. What’s more, tracking these physical root system characteristics helps scientists find genes (基因) associated with those characteristics, as well as whether multiple root characteristics are determined by the same genes or independently. This allows the Salk team to determine what genes are most beneficial to their plant designs.|从整理性状目录到寻找相关基因。to date = so far，迄今。associated with 表示相关。beneficial 指有助于实现设计目标。
“Our cooperation is truly proof of what makes Salk science so special and impactful,” says Pereira. “We’re not just ‘borrowing’ from different disciplines - we’re really putting them on equal footing in order to create something greater than the sum of its parts.”|discipline 在此是学科。on equal footing 指平等参与。作者落脚于合作创造的额外价值。`,
'P1 This optimization aims to [increase the amount of carbon stored] and [extend the duration of its storage]. 两个动词共用 to。stored 修饰 carbon，相当于 that is stored。可压缩成 store more carbon for longer。P2 Created by … 修饰主语 SLEAP，注意被动关系。',
`A|What do the scientists at Salk Institute hope to achieve?|Keeping more carbon in plants./Optimizing the use of energy./Enhancing biological diversity./Reducing carbon absorption.|P1 increase the amount … stored 对应 keeping more。B 借用了 optimization，却换了优化对象。
B|Why did Pereira create SLEAP?|To generate plant images./To conduct research on animals./To study climate patterns./To track features of root growth.|P2 initially designed to track animal movement 回答创制目的。D 是现在的用途。
C|What will SLEAP help the scientists do?|Pick out diseased plants in the forest./Collect samples of plant root systems./Identify genes for desirable plant roots./preserve the genes of endangered plants.|P4 find genes 与 identify genes 对应。most beneficial 对应 desirable。处理图像不等于采集样本。
C|What can be inferred from Pereira’s words?|Academic disciplines are of equal importance./Computer programming is a must for scientists./Interdisciplinary approach promotes creativity./Cooperation outweighs competition in research.|P5 in order to create 点明跨学科合作的成果。equal footing 只描述此次合作，不能推广为所有学科同等重要。`)
unit('七选五 · 为什么读完一段却记不住？',36,'先找指代，再看前后句的因果、步骤和转折。七个选项各用至多一次。',
`During your initial reading of material, do you ever go back and reread sentences or paragraphs? Is it because the material is too difficult to comprehend on the first reading or because you are asleep? [36] You are napping (打盹) or daydreaming. Halfway down the page you realize that you have no idea what you have read. [37] Thus, you go back and reread, not because you did not understand, but because you were not paying attention. This type of rereading is called regression.|开头列出两个原因，后文用打盹和做白日梦展开其中一个。regression 在阅读中指回读。Thus 后是结果，往前找原因。
Napping and daydreaming are habits caused by lack of involvement with the material. Be demanding on yourself and expect 100 percent attention to the task. Engage your mind. Visualize the incoming ideas, and relate the new material to what you already know. [38] If your mind is truly occupied with the text, you will not be able to think about Friday night or where to go on Saturday.|一串祈使句建议主动思考。visualize 指在脑中形成画面。relate A to B 指把新材料与已知内容联系起来。
Regression is a crutch (拐杖) that allows you to make up for wasted time. First of all, become aware of when and why you are regressing. [39] Say, “OK, I missed that paragraph because I was thinking of something else, but I’m going to keep on going and start paying close attention.”|crutch 喻指依赖的手段。make up for 表示弥补。先察觉原因，再改变习惯，最后用自我提醒示范。
[40] Good readers who monitor their own comprehension use it in the reading process. However, regressing because your mind was asleep is a waste of time.|monitor = check as you go，边读边检查。先问 it 指什么，再找 However 前后两种回读的区别。`,
'P1 not because A, but because B。否定的是原因 A，回读这个动作确实发生了。P4 who monitor their own comprehension 修饰 readers，主干是 Good readers use it。把 it 换成候选句中的策略，检查是否连贯。',
`B|[36]||P1 the latter 指 or 后的第二个原因，下句 napping 呼应它。A 的 both 与后面排除理解困难矛盾。
E|[37]||P1 眼睛在读，思绪却没跟上。was not 后省略 engaged，解释了为何回读。
C|[38]||P2 words 与 ideas 的区分承接 Engage your mind。D 只提朗读，缺少思考内容这一层。
F|[39]||P3 First of all 接 Then。the right 指随意回读的机会，下句 keep on going 举例。
G|[40]||P4 it 指为解决理解困难而回读的策略。However 再转向因走神而回读。`,
'Both are to blame./Probably the latter is true./Don’t just read the words; think the ideas./Spend a few minutes rereading the material aloud./Your eyes were engaged, but your mind was not./Then, start denying yourself the right in order to break the habit./Rereading because you did not understand is a reasonable fix-up strategy.')
unit('完形 · 向日葵农场的诞生',41,'先串起求职受阻、提出计划、农场走红、游客受益四步。再用动词搭配和转折验证选词。',
`Ursula has always called the beautiful small town of Beaverton her home. Although she’d had childhood [41] of exploring the world and studied international business with a desire to pursue a [42] in Toronto, finding a job proved more [43] than she’d expected.|她曾向往外面的世界，也学了国际商务，求职却遇到阻力。prove 在此是系动词，表示结果是。
“I decided that if nobody was going to [44] me, I would just create a job for myself,” says Ursula. She was born and raised on a large family farm, so the [45] of an agriculture tourism business came naturally to her and began to [46].|家族农场的成长背景让她自然想到农业旅游。come naturally to someone 指某人很自然就能做到或想到。
“I [47] the plan to my family, and asked if they could rent me a small 10 acres (英亩). They [48] at first, unwilling to take a risk, but I finally [49] to get the green light,” she says.|at first 和 finally 分别提示家人的最初反应与最终结果。get the green light = get permission，获准行动。
Four years later, those beautiful 10 acres of fields had turned into 20 acres filled with over 400,000 sunflowers. “[50], I had little confidence in the beginning,” says Ursula, “but the Sunflower Farm rose to fame and has become one of the most sought-after [51] in the province.”|面积翻倍，农场声名鹊起。sought-after 指很受欢迎的。读到 but，回头看她先承认了什么。
While many visitors have never been to a farm at all, [52] a sunflower farm, the unique setting allows them to [53] the city for a while, breathe in the fresh air, gain a newfound [54] for agriculture, and maybe even [55] with their farming roots and what they may have taken for granted for too long.|游客暂离城市，重新认识农业与自身的联系。take something for granted 指把某事视为理所当然。`,
'P5 While 在这里表让步。主干是 the unique setting allows them to … 后接四个并列动词。最后的 with 同时连接 their farming roots 和 what they may have taken for granted。对照 B 篇的 much less，找出这里从一般农场递进到特殊农场的表达。',
`D|[41]|stories/needs/habits/dreams|P1 dreams of doing 指做某事的梦想。后文 desire 呼应儿时愿望。
A|[42]|career/degree/hobby/project|P1 pursue a career 指发展事业。finding a job 把语境锁定在就业。
C|[43]|practical/important/difficult/dangerous|P1 Although 引出落差。P2 要自己创造工作，说明求职比预期困难。
C|[44]|invite/notice/hire/cover|P2 hire me 指雇用我，与 create a job for myself 对照。
B|[45]|issue/idea/truth/founder|P2 萌生的是创业想法，P3 用 the plan 接续。
B|[46]|gain ground/take root/work wonders/raise concerns|P2 想法在心中扎根用 take root。gain ground 常指逐渐占优势或得到更多支持，此时还没向家人提议。
A|[47]|proposed/adapted/preferred/proved|P3 propose a plan to someone 指向某人提出计划。后面具体提出租地请求。
B|[48]|apologized/refused/panicked/regretted|P3 unwilling to take a risk 解释最初拒绝的原因。
D|[49]|pretended/returned/promised/managed|P3 manage to do 表示克服困难后做成。下一段农场已建成，说明确实获准。
B|[50]|Supposedly/Admittedly/Similarly/Consequently|P4 Admittedly … but … 先承认起初信心不足，再讲成功。Consequently 表因果。
D|[51]|occupations/solutions/institutions/destinations|P4 农场成为热门旅游目的地。P5 visitors 是线索。
A|[52]|let alone/except for/such as/regardless of|P5 连普通农场都没去过，更不用说向日葵农场。let alone 接更难成立的情况。
B|[53]|miss/leave/seize/tour|P5 到农场呼吸新鲜空气，意味着暂时离开城市。tour the city 方向相反。
C|[54]|demand/support/appreciation/excuse|P5 gain an appreciation for 指开始理解、珍惜其价值。末尾 taken for granted 提供反向线索。
D|[55]|deal/part/compete/reconnect|P5 reconnect with one’s roots 指重新与自己的根源建立联系。part with 指舍弃。`)
for(const u of lessons)for(const q of u.qs)if(!q.why||q.opts.length!==(u.start===36?7:4)||!q.opts['ABCDEFG'.indexOf(q.key)])throw Error(q.n);
if(typeof document==='undefined')return;
document.addEventListener('DOMContentLoaded',()=>{
if(window.PathlessEntry!=='student')return;
const store=window.PathlessStorage, letters='ABCDEFG';
function el(parent,tag,txt=''){const a=document.createElement(tag);a.textContent=txt;parent.append(a);return a}
const style=el(document.head,'style',`
#examRead{margin:auto;width:min(1140px,96vw);height:93dvh;border:1px solid #bad6d2;border-radius:18px;padding:0;color:#18383d;background:#f6faf9}
#examRead::backdrop{background:#0a2636aa}
#examRead .tools{position:sticky;top:0;background:#164751;color:white;padding:12px;display:flex;gap:8px;align-items:center;flex-wrap:wrap;z-index:2}
#examRead select{width:min(310px,100%);min-width:0}
#examRead button,#examRead select,#examLaunch{font:inherit;border-radius:10px;padding:10px;border:1px solid #accac5;background:white;color:#164751;cursor:pointer}
#examLaunch{background:#164751;color:white;width:100%;margin:10px auto;padding:16px;font-weight:bold}
#examRead .cols{display:grid;grid-template-columns:1.2fr 1fr}
#examRead .pane{padding:20px;overflow:auto;height:76dvh;line-height:1.8;min-width:0}
#examRead .para{font:19px/1.85 Georgia,serif;margin:1em 0}
#examRead summary{color:#086c65;cursor:pointer;font-weight:bold}
#examRead details,#examRead fieldset{background:white;border:1px solid #d3e4e2;border-radius:12px;padding:12px;margin:14px 0;min-width:0}
#examRead fieldset button{display:block;text-align:left;width:100%;margin:6px 0;white-space:normal}
#examRead button:disabled{opacity:1;cursor:default}
@media(max-width:760px){#examRead .cols{display:block}#examRead .pane{height:auto;padding:14px}#examRead .tools{font-size:14px}#examRead select{width:100%;font-size:16px}}
`);
const host=document.querySelector('#student'),launch=el(host,'button','校测精读 · 5 篇｜阅读、七选五与完形 24–55 →');launch.id='examLaunch';host.prepend(launch);
const d=el(document.body,'dialog');d.id='examRead';d.setAttribute('aria-label','校测精读');
const top=el(d,'div');top.className='tools';
const sel=el(top,'select');sel.setAttribute('aria-label','篇目');lessons.forEach(u=>el(sel,'option',u.title));
const cols=el(d,'div');cols.className='cols';
const left=el(cols,'div'),right=el(cols,'div');left.className=right.className='pane';
function jump(n){if(innerWidth<=760)d.scrollTop=n.getBoundingClientRect().top-d.getBoundingClientRect().top+d.scrollTop-top.offsetHeight;else n.scrollIntoView({block:'nearest'})}
el(top,'button','原文').onclick=()=>jump(left);
el(top,'button','去答题').onclick=()=>jump(right.querySelector('button:not(:disabled)')?.closest('fieldset')||right);
el(top,'button','关闭').onclick=()=>d.close();
const score=el(top,'span');
function render(){
const u=lessons[sel.selectedIndex],k='pathless-school-dec26-'+u.start;
const history=JSON.parse(store.getItem(k)||'[{}]'),ans=history.at(-1);
function save(){store.setItem(k,JSON.stringify(history))}
left.replaceChildren();right.replaceChildren();left.scrollTop=right.scrollTop=d.scrollTop=0;
el(left,'h2',u.title);el(left,'div',u.goal);
function detail(parent,title,txt){let b=el(parent,'details');el(b,'summary',title);el(b,'div',txt);return b}
u.ps.forEach(([p,g],i)=>{let line=el(left,'div','P'+(i+1)+'  '+p);line.className='para';if(p.includes('glowing'))line.innerHTML=line.innerHTML.replace('glowing','<u>glowing</u>');detail(left,'段意与词组',g)});
detail(left,'长句拆解',u.syntax);
const filled=detail(left,'核对填好答案的全文','');filled.hidden=true;
if(u.start>=36)u.ps.forEach(([p])=>el(filled,'div',p.replace(/\[(\d+)\]/g,(_,n)=>{const q=u.qs[n-u.start];return q.opts[letters.indexOf(q.key)]})).className='para');
const boot=window.__PATHLESS_BOOT__;
el(right,'strong',boot.signedIn?'当前账号 #'+boot.account.slice(-6):'访客 · 本机共用记录');
el(right,'div','先找证据，再点选项提交。解析为 Pathless 编写。'+(u.start===36?'逐空讲评，每题仍展示全部七项。':''));
const count=a=>u.qs.filter(q=>a[q.n]===q.key).length;
if(history.length>1)detail(right,'历次成绩',history.slice(0,-1).map((a,i)=>'第'+(i+1)+'轮 '+count(a)+'/'+u.qs.length).join(' · '));
const retry=document.createElement('button');retry.textContent='再练一轮（保留历史）';retry.onclick=()=>{history.push({});save();render()};
function update(){let n=Object.keys(ans).length;score.textContent=n+'/'+u.qs.length+' · 对 '+count(ans);retry.hidden=n<u.qs.length;filled.hidden=retry.hidden||u.start<36}
for(const q of u.qs){
const card=el(right,'fieldset');el(card,'strong',u.start<36?q.n+'. '+q.prompt:'第 '+q.n+' 空');
const buttons=q.opts.map((o,i)=>{let b=el(card,'button',letters[i]+'. '+o);b.onclick=()=>{if(ans[q.n])return;ans[q.n]=letters[i];save();show();update()};return b});
function show(){const pick=ans[q.n];if(!pick)return;buttons.forEach((b,i)=>{b.disabled=true;b.style.background=letters[i]===q.key?'#cdf1dd':letters[i]===pick?'#ffe0d6':'white'});el(card,'div','你选 '+pick+' · 参考答案 '+q.key+' ｜ '+q.why).setAttribute('role','status')}
show()
}
right.append(retry);update()
}
sel.onchange=render;launch.onclick=()=>{d.showModal();render()};
if(new URLSearchParams(location.search).has('reading'))launch.click()
})
})();
