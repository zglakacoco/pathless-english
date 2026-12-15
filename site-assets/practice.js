(()=>{
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));const read=(k,d)=>{try{return JSON.parse(window.PathlessStorage.getItem(k))??d}catch{return d}},write=(k,v)=>window.PathlessStorage.setItem(k,JSON.stringify(v));
// Keep creation separate from actions that affect an existing student.
const workspace=$('#teacher .workspace'),management=document.createElement('div');management.className='teacher-management';management.innerHTML='<div><div class="eyebrow">Student management</div><h3>在读学生管理</h3><p class="workbench-meta">选择左侧学生查看档案，编辑与删除仅影响所选学生。</p></div>';management.append($('#newStudent'));workspace.before(management);const profile=$('#studentName').closest('.card');profile.classList.add('teacher-profile-head');const profileActions=document.createElement('div');profileActions.className='profile-actions';profileActions.append($('#editStudent'),$('#archiveStudent'),$('#deleteStudent'));profile.querySelector('.row').append(profileActions);$('#editStudent').textContent='编辑当前档案';$('#archiveStudent').textContent='归档当前学生';$('#deleteStudent').textContent='删除当前学生';$('#newStudent').textContent='＋ 新建学生';$('#teacher .side h3').textContent='学生名单';$('#teacher .section-head .pill').textContent='教师管理';
const teacherActions=()=>{const active=!!window.PathlessStudents.selected();profileActions.hidden=!active};document.addEventListener('pathless-students-change',teacherActions);teacherActions();
// Original question content; each word has several distinct ways to test understanding.
const WORDS=[
['close','接近的；亲密的','My house is [close] to the station, so I walk there every day.','near','The shop will ___ at six.','close',1],
['notice','注意到','Did you [notice] the new sign on the door?','observe','I did not ___ the mistake until I read the letter again.','notice',1],
['improve','改善；提高','Reading every day can [improve] your vocabulary.','develop','Practice helps us ___ our spoken English.','improve',1],
['avoid','避免','He left early to [avoid] the heavy traffic.','stay clear of','You should ___ using your phone while driving.','avoid',1],
['provide','提供','The library will [provide] books for every student.','supply','The hotel will ___ towels for guests.','provide',1],
['decide','决定','They need to [decide] which course to take.','choose','We must ___ whether to travel by train or bus.','decide',1],
['expect','预期；期待','We [expect] the bus to arrive soon.','anticipate','I ___ to finish the homework before dinner.','expect',1],
['support','支持','Her friends [support] her decision to study abroad.','back','The fans will ___ their team even after a defeat.','support',1],
['experience','经历','Living abroad was an unforgettable [experience].','event','Working in the cafe gave me valuable ___.','experience',1],
['purpose','目的','The [purpose] of the meeting is to plan the trip.','aim','The main ___ of this exercise is to practise grammar.','purpose',1],
['result','结果','The final [result] showed that the plan worked.','outcome','The test ___ was better than I expected.','result',1],
['available','可获得的；有空的','There are still tickets [available] for Friday.','accessible','Is there a room ___ tonight?','available',1],
['earn','赢得；赚取','Her hard work helped her [earn] the trust of her teammates.','gain','He works at weekends to ___ extra money.','earn',2],
['career','职业生涯','She began her teaching [career] after university.','profession','He wants a ___ in medicine.','career',2],
['achieve','实现；取得','The team worked hard to [achieve] its goal.','accomplish','With patience, you can ___ great results.','achieve',2],
['remain','仍然是；保持','Despite the noise, please [remain] calm.','stay','The door should ___ closed during the exam.','remain',2],
['consider','考虑','We should [consider] all the options before choosing.','weigh','Would you ___ joining the school club?','consider',2],
['require','需要；要求','These tasks [require] careful planning.','need','Some courses ___ students to write a report.','require',2],
['maintain','维持；保养','Exercise helps [maintain] good health.','preserve','It is important to ___ a healthy balance.','maintain',2],
['influence','影响','Friends can [influence] the choices we make.','affect','Music can ___ your mood.','influence',2],
['release','发行；发布','The band will [release] its new album next month.','issue','The company plans to ___ a new product.','release',2],
['responsibility','责任','Taking care of the dog is my [responsibility].','duty','We all have a ___ to protect the environment.','responsibility',2],
['award','奖项','She received an [award] for her science project.','prize','The actor won an ___ for his performance.','award',2],
['significant','显著的；重要的','There was a [significant] improvement in her grades.','substantial','The research made a ___ contribution to medicine.','significant',3],
['proof','证明','The receipt is [proof] that you paid.','evidence','The police asked him for ___ of his identity.','proof',3],
['reputation','声誉','The restaurant has a [reputation] for excellent service.','standing','Reliable work helps a company build a good ___.','reputation',3],
['dominate','主导；占优势','The home team continued to [dominate] the match.','control','A few large companies ___ the market.','dominate',3],
['distinctive','有辨识度的','The singer has a [distinctive] voice that is easy to recognize.','recognizable','The building has a ___ shape unlike nearby houses.','distinctive',3],
['controversy','争议','The new rule caused public [controversy].','dispute','The decision led to a heated ___.','controversy',3],
['phenomenal','非凡的；惊人的','Her [phenomenal] performance impressed everyone.','extraordinary','The team achieved ___ success in its first season.','phenomenal',3],
['legend','传奇人物；传说','The player became a football [legend].','icon','People still talk about him as a sporting ___.','legend',3],
['adapt','适应；调整','Animals must [adapt] to changes in their environment.','adjust','New students need time to ___ to school life.','adapt',3],
['predict','预测','Scientists try to [predict] future weather patterns.','forecast','It is hard to ___ the result of the match.','predict',2],
['compare','比较','We [compare] the two products before buying.','look for similarities and differences between','Please ___ your answer with your partner’s.','compare',1],
['benefit','益处；受益','Regular exercise has a [benefit] for your health.','advantage','One major ___ of reading is learning new words.','benefit',2],
['challenge','挑战','Learning a new language is a [challenge] for many people.','difficulty','The mountain climb was a real ___.','challenge',2],
['independent','独立的','She became more [independent] after moving away from home.','self-reliant','Students should learn to be ___ thinkers.','independent',3],
['efficient','高效的','The new system is more [efficient] and saves time.','less wasteful','An ___ machine uses less energy.','efficient',3],
['identify','识别；确定','Can you [identify] the bird in this picture?','recognize','The teacher helped us ___ the main problem.','identify',2],
['essential','必要的；必不可少的','Water is [essential] for life.','necessary','Clear communication is ___ for teamwork.','essential',2]
];
const FIXED=[
['close','语境多义','The two friends have a [close] relationship.','在此处 close 最准确的含义是？',['亲密的','关闭的','距离遥远的','结束'],'close 表示关系亲密，而非物理距离或关闭。',1],
['close','语境多义','Please [close] the window before you leave.','close 在句中是什么意思？',['关闭','靠近','亲密','比较'],'close 在此处作动词，表示关闭。',1],
['release','语境多义','The volunteers [release] the injured bird after it recovers.','release 在这句话中是什么意思？',['放归；释放','发行专辑','提高','保留'],'这里是把鸟放回自然。',2],
['support','语境多义','These columns [support] the roof.','support 的语境义是？',['支撑','赞同','供应书籍','预测'],'柱子承托屋顶，support 表示物理支撑。',1],
['award','语境多义','The judges [award] her first prize.','award 在句中的词性和意思是？',['动词：授予','名词：奖项','动词：要求','形容词：重要的'],'award sb sth 表示授予某人某物。',2],
['proof','知识迁移','A student says she completed a project. Which thing would be [proof] of her claim?','以下哪个能作为证据？',['A dated copy of the finished project','A plan to start next week','A friend’s guess','An unrelated song'],'完成的项目及明确日期比猜测更能证明她的说法。',3],
['consider','知识迁移','If you [consider] an offer, what are you doing?','哪项行动最符合 consider 的意思？',['Thinking carefully before deciding','Accepting immediately without thought','Forgetting the offer','Writing a song'],'consider 表示仔细考虑，未必已经做出决定。',2],
['maintain','知识迁移','Which action helps [maintain] a bicycle?','哪个行为符合 maintain 的含义？',['Cleaning and oiling its chain regularly','Throwing it away','Painting a picture of it','Ignoring a broken tire'],'定期维护自行车可以保持其正常运转。',2],
['significant','知识迁移','Which change would be [significant] for a school?','哪个变化最显著？',['Graduation rates rising from 60% to 90%','Moving one pencil on a desk','Changing a single letter in a private note','Opening a door for a second'],'30个百分点的提高是明显变化。',3],
['remain','语境多义','Two questions [remain] unanswered.','remain 最接近哪一个表达？',['are still','become','are never','are suddenly removed'],'remain + 形容词或过去分词表示持续状态。',2],
['experience','语境多义','Many students [experience] stress before exams.','experience 在这里表示什么？',['经历；感受到','实验','解释','期待'],'experience 在此作动词，表示经历或体验。',1],
['result','搭配辨析','The heavy rain resulted ___ a delay.','选择正确介词。',['in','on','to','with'],'result in = 导致；result from = 源于。',1],
['responsibility','搭配辨析','She takes responsibility ___ the team’s work.','选择正确介词。',['for','at','by','of'],'take responsibility for = 对……负责。',2],
['influence','搭配辨析','His teacher had a strong influence ___ him.','选择正确介词。',['on','at','to','by'],'have an influence on = 对……有影响。',2],
['reputation','搭配辨析','The school has a reputation ___ excellent teaching.','选择正确介词。',['for','with','by','at'],'have a reputation for = 因……而有声誉。',3],
['adapt','搭配辨析','It is hard to adapt ___ a different climate.','选择正确介词。',['to','of','at','by'],'adapt to = 适应。',3]
];
const shuffle=a=>{const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b};const TYPES=['词义识别','语境理解','近义替换','语境填空','语境多义','知识迁移','搭配辨析','拼写','听音辨词'];const corpus=[];for(const [w,meaning,sentence,syn,blank,answer,band] of WORDS){const others=WORDS.filter(x=>x[0]!==w&&x[1]!==meaning);const pool=others.filter(x=>x[6]===band);const choices=(correct,col)=>[correct,...shuffle([...new Set((pool.length>=4?pool:others).map(x=>x[col]).filter(x=>x!==correct))]).slice(0,3)];corpus.push({id:w+'-d',word:w,type:'词义识别',stem:`[${w}]`,question:'请选择最准确的基本词义。',options:choices(meaning,1),answer:meaning,explanation:`${w}：${meaning}。例句：${sentence.replace(/[\[\]]/g,'')}`,band},{id:w+'-c',word:w,type:'语境理解',stem:sentence,question:'结合上下文，高亮单词是什么意思？',options:choices(meaning,1),answer:meaning,explanation:`在该语境中，${w} 表示「${meaning}」。可用上下文判断，而不只是记住孤立词义。`,band},{id:w+'-s',word:w,type:'近义替换',stem:sentence,question:'哪个词最接近高亮单词在当前句中的含义？',options:choices(syn,3),answer:syn,explanation:`在这个语境中，${syn} 与 ${w} 的意思相近。替换时还需留意词形与语法。`,band},{id:w+'-f',word:w,type:'语境理解',stem:blank,question:'结合语境，哪个单词最适合填入空白处？',options:choices(answer,0),answer,explanation:`正确答案是 ${answer}。${blank.replace('___',answer)} ｜ ${meaning}`,band})}FIXED.forEach(([w,type,stem,question,options,explanation,band],i)=>corpus.push({id:'extra-'+i,word:w,type:type==='语境多义'?'语境理解':type,stem,question,options,answer:options[0],explanation,band}));
// Context-specific senses and curated fill-in distractors prevent another valid answer.
const senses={close:'距离近的',available:'可获得的',earn:'赢得',experience:'经历',remain:'保持某种状态',release:'发行',purpose:'目的',award:'奖项',benefit:'益处',result:'结果',support:'支持某个决定'};
const distractors={close:['arrive','begin','travel'],notice:['invent','carry','repeat'],improve:['hide','damage','forget'],avoid:['celebrate','enjoy','recommend'],provide:['borrow','destroy','refuse'],decide:['describe','repair','collect'],expect:['refuse','recommend','avoid'],support:['abandon','ignore','oppose'],experience:['weather','equipment','distance'],purpose:['price','shape','color'],result:['window','ticket','journey'],available:['broken','absent','silent'],earn:['lose','throw','paint'],career:['meal','ticket','secret'],achieve:['destroy','ignore','deny'],remain:['escape','arrive','travel'],consider:['avoid','regret','forget'],require:['prevent','forbid','avoid'],maintain:['destroy','lose','abandon'],influence:['measure','store','fold'],release:['hide','cancel','damage'],responsibility:['temperature','distance','height'],award:['object','address','argument'],significant:['invisible','unrelated','empty'],proof:['excuse','rumor','guess'],reputation:['temperature','shape','distance'],dominate:['visit','leave','clean'],distinctive:['identical','ordinary','invisible'],controversy:['celebration','agreement','harmony'],phenomenal:['mediocre','ordinary','minor'],legend:['stranger','beginner','visitor'],adapt:['refuse','ignore','forget'],predict:['repair','clean','carry'],compare:['erase','hide','lose'],benefit:['mistake','problem','risk'],challenge:['reward','routine','holiday'],independent:['dependent','careless','silent'],efficient:['wasteful','broken','slow'],identify:['forget','hide','remove'],essential:['optional','useless','irrelevant']};
for(const q of corpus){if(q.id.endsWith('-c')&&senses[q.word]){const old=q.answer;q.answer=senses[q.word];q.options=q.options.map(o=>o===old?q.answer:o);q.explanation=`在这个句子中，${q.word} 表示「${q.answer}」。请结合句子里的语境线索理解。`}if(q.id.endsWith('-f')&&distractors[q.word]){q.options=[q.answer,...distractors[q.word]]}}
// Seven-ability expansion, modelled on Vocabulary.com: every core word is also tested on
// collocation, spelling (typed), listening discrimination and transfer to a new context.
const COLLOC={
close:['My house is [close] ___ the station, so I walk there every day.','to',['with','from','at'],'close to 表示「靠近」，是固定搭配。'],
notice:['Please take [notice] ___ the safety instructions before the trip.','of',['to','with','at'],'take notice of 表示「注意到、留意」。'],
improve:['He hopes to [improve] ___ his last exam score.','on',['at','with','to'],'improve on 表示「超过、比……做得更好」。'],
avoid:['You should [avoid] ___ late for the interview.','being',['be','to be','been'],'avoid 后接动名词：avoid doing sth。'],
provide:['The hotel will [provide] guests ___ fresh towels.','with',['for','to','at'],'provide sb with sth 表示「为某人提供某物」。'],
decide:['They need to [decide] ___ a date for the school trip.','on',['for','at','with'],'decide on 表示「就……作出决定」。'],
expect:['I [expect] him ___ call back before dinner.','to',['for','that','will'],'expect sb to do sth 表示「预计某人会做某事」。'],
support:['Many fans spoke in [support] ___ the team.','of',['for','to','with'],'in support of 表示「支持……」。'],
experience:['She has ten years of [experience] ___ teaching young children.','in',['on','at','with'],'experience in (doing) sth 表示「在……方面的经验」。'],
purpose:['I think he broke it ___ [purpose], not by accident.','on',['in','by','with'],'on purpose 表示「故意地」。'],
result:['As a [result] ___ the heavy rain, the match was cancelled.','of',['from','with','by'],'as a result of 表示「由于……的结果」。'],
available:['Extra chairs are [available] ___ request at the front desk.','on',['by','at','in'],'available on request 表示「索取即可提供」。'],
earn:['He works hard to [earn] money ___ his family.','for',['to','with','by'],'earn money for his family 表示「挣钱养家」。'],
career:['She is planning a [career] ___ medicine.','in',['on','at','for'],'a career in + 行业，表示「从事……的职业」。'],
achieve:['Nothing great is [achieved] ___ hard work.','without',['except','unless','despite'],'without hard work 表示「没有付出努力」，与句意一致。'],
remain:['Let us [remain] ___ touch after the course ends.','in',['on','with','at'],'remain in touch 表示「保持联系」。'],
consider:['Would you [consider] ___ our English club?','joining',['join','to join','joined'],'consider 后接动名词：consider doing sth。'],
require:['The course [requires] students ___ write a report.','to',['for','that','will'],'require sb to do sth 表示「要求某人做某事」。'],
maintain:['They still [maintain] contact ___ each other by email.','with',['to','between','among'],'maintain contact with sb 表示「与某人保持联系」。'],
influence:['A good advertisement can [influence] people ___ buying things they do not need.','into',['for','at','with'],'influence sb into doing sth 表示「影响某人去做某事」。'],
release:['The tiger was [released] ___ the wild after it recovered.','into',['onto','for','as'],'release into the wild 表示「放归野外」。'],
responsibility:['It is now your [responsibility] ___ lock the door at night.','to',['for','that','of'],'responsibility to do sth 表示「做某事的责任」。'],
award:['They [awarded] her a gold medal ___ her brave action.','for',['with','by','as'],'award sb sth for sth 表示「因某事授予某人某物」。'],
significant:['Regular exercise plays a [significant] role ___ keeping healthy.','in',['on','at','with'],'play a role in 表示「在……中起作用」。'],
proof:['Do you have any [proof] ___ your age?','of',['for','about','on'],'proof of 表示「……的证据」。'],
reputation:['She has a [reputation] ___ a strict but fair teacher.','as',['for','like','of'],'a reputation as 表示「以某种身份闻名」；reputation for 后接品质或行为。'],
dominate:['The team [dominated] the game from start ___ finish.','to',['at','by','with'],'from start to finish 表示「从头到尾」。'],
distinctive:['A [distinctive] feature ___ this bird is its long red tail.','of',['from','with','in'],'a feature of 表示「……的一个特征」。'],
controversy:['The article stirred ___ a lot of [controversy].','up',['on','out','off'],'stir up controversy 表示「激起争议」。'],
phenomenal:['Sales grew at a [phenomenal] ___.','rate',['price','height','weight'],'at a phenomenal rate 表示「以惊人的速度」。'],
legend:['He will go down ___ a football [legend].','as',['like','for','in'],'go down as 表示「以……身份被铭记」。'],
adapt:['The famous novel was [adapted] ___ a film in 2020.','into',['onto','for','as'],'adapt A into B 表示「把 A 改编成 B」。'],
predict:['It is hard to [predict] ___ the weather will be like tomorrow.','what',['that','which','it'],'predict what ... will be like 表示「预测……会是什么样」。'],
compare:['After the exam, the students [compared] notes ___ each other.','with',['to','from','by'],'compare notes with sb 表示「与某人交流看法、对答案」。'],
benefit:['You can [benefit] ___ reading the passage twice.','from',['with','of','at'],'benefit from 表示「从……中受益」。'],
challenge:['She rose ___ the [challenge] and finished the race.','to',['for','at','with'],'rise to the challenge 表示「迎接挑战」。'],
independent:['The country became [independent] ___ Britain in 1947.','of',['with','against','by'],'independent of 表示「独立于……」。'],
efficient:['This washing machine is [efficient] ___ using water and power.','in',['on','for','with'],'efficient in (doing) sth 表示「在……方面效率高」。'],
identify:['The witness [identified] the man ___ the robber.','as',['for','like','with'],'identify sb as 表示「确认某人是……」。'],
essential:['Fresh water is [essential] ___ life on the island.','for',['in','with','at'],'essential for 表示「对……必不可少」。']
};
const TRANSFER={
close:'The final was a ___ game, and either team could have won in the last minute.',
notice:'If you look closely, you can ___ tiny insects moving under the leaf.',
improve:'He trained every morning to ___ his best swimming time.',
avoid:'To keep your teeth healthy, ___ sweet drinks before bed.',
provide:'Tall trees ___ cool shade for the animals below.',
decide:'After checking the map, we had to ___ which road to take.',
expect:'After the long dry season, farmers ___ rain every day.',
support:'Her parents always ___ her while she prepared for the dance competition.',
experience:'Her summer job at the zoo was an unforgettable ___.',
purpose:'The ___ of this red button is to restart the machine.',
result:'The ___ of the science experiment surprised the whole class.',
available:'Clean drinking water is not ___ in every mountain village.',
earn:'He hopes to ___ a place on the school basketball team.',
career:'His football ___ lasted twenty years before he became a coach.',
achieve:'You can ___ a lot if you practise a little every day.',
remain:'After the storm, only two old trees ___ standing by the river.',
consider:'After the game, we ___ him the best player on the team.',
require:'This job will ___ you to travel to other cities every month.',
maintain:'It costs a lot of money to ___ an old house.',
influence:'The weather can ___ the result of an outdoor match.',
release:'At dawn, they will ___ the baby sea turtles back into the ocean.',
responsibility:'Checking the tickets at the door is the guide’s ___.',
award:'The judges will ___ the first prize to the youngest singer.',
significant:'The new bridge made a ___ difference to travel time in the town.',
proof:'The footprints in the snow were ___ that someone had passed this way.',
reputation:'The little hotel has a ___ for being clean and quiet.',
dominate:'One tall office building seems to ___ the whole skyline.',
distinctive:'This butterfly has a ___ pattern of orange and black on its wings.',
controversy:'The plan to cut down the old trees caused ___ in the town.',
phenomenal:'The young chess player showed ___ memory for hundreds of past games.',
legend:'According to an old ___, a dragon once lived inside this mountain.',
adapt:'It took the new students a few weeks to ___ to life at the school.',
predict:'No one could ___ that the small bookshop would become so popular.',
compare:'In your essay, ___ the lives of children in the city and in the countryside.',
benefit:'One ___ of living near the sea is the fresh air every morning.',
challenge:'For a young dancer, the hardest ___ is keeping balance during turns.',
independent:'After many years, the small country finally became ___.',
efficient:'This new bus route is more ___ because it stops less often.',
identify:'The police used the camera record to ___ the driver of the car.',
essential:'A good map is ___ for hiking alone in the mountains.'
};
const CAN_SPEAK=typeof window!=='undefined'&&'speechSynthesis' in window;
for(const [w,meaning,sentence,syn,blank,answer,band] of WORDS){
const col=COLLOC[w];if(col)corpus.push({id:w+'-col',word:w,type:'搭配辨析',stem:col[0],question:'选择与句中词最常搭配的选项。',options:[col[1],...col[2]],answer:col[1],explanation:col[3],band});
const ts=TRANSFER[w];if(ts){const pool=WORDS.filter(x=>x[0]!==w&&x[6]===band);const src=pool.length>=3?pool:WORDS.filter(x=>x[0]!==w);const opts=[w,...shuffle(src.map(x=>x[0])).filter((v,i,a)=>a.indexOf(v)===i).slice(0,3)];corpus.push({id:w+'-t',word:w,type:'知识迁移',stem:ts,question:'这是一个新场景。哪个单词最适合填入空白处？',options:opts,answer:w,explanation:`新语境中仍然用 ${w}（${meaning}）：${ts.replace('___',w)} 把学过的词义迁移到没见过的句子里，才算真正会用。`,band})}
corpus.push({id:w+'-sp',word:w,type:'拼写',mode:'spell',options:[w],stem:`${meaning} · ${syn}`,question:`根据释义拼写这个单词。提示句：${blank}`,hint:`首字母 ${w[0]} · 共 ${w.length} 个字母`,answer:w,explanation:`${w}：${meaning}。例句：${sentence.replace(/[\[\]]/g,'')}`,band});
if(CAN_SPEAK){corpus.push({id:w+'-li',word:w,type:'听音辨词',mode:'listen',stem:'Listen carefully',question:'听发音，把你听到的单词拼写出来。',options:[w],answer:w,explanation:`你听到的是 ${w}：${meaning}。把发音和词形对上，是听力辨词的关键。`,band})}
}
const skillItems = [
  ['credit','语境多义','The poster gave [credit] to Mei for drawing the map.','What did Mei receive?',['recognition','a loan','permission','a refund'],'for drawing the map 交代了贡献。give someone credit for something 表示肯定某人的功劳。',2,'先看谁做了什么，再判断 credit 指金钱还是评价。'],
  ['close','语境多义','The final score was 51 to 50. It was a [close] game.','Which meaning fits?',['decided by a small margin','played nearby','kept private','ended early'],'比分只差一分，close 描述双方实力或结果很接近。',1,'看数字描述的是距离、时间，还是比赛结果。'],
  ['require','近义替换','All visitors are [required] to sign in before entering.','Which phrase keeps the rule equally strong?',['must sign in','may sign in','prefer to sign in','usually sign in'],'required 表示强制要求。may 表示许可，usually 只描述频率。',2,'替换后，访客能否自己决定？检查规则的强弱。'],
  ['maintain','知识迁移','A museum must [maintain] a constant temperature.','Which action shows the same idea?',['A runner keeps the same pace for three laps.','A runner sets a target before the race.','A runner doubles her speed at the finish.','A runner measures her speed once.'],'两种情境共同点是让一个状态持续。设目标或测一次都不足以体现持续。',2,'找出原句中随时间保持的东西，再把这个关系换到运动场景。'],
  ['consider','搭配辨析','We considered ___ the trip until Friday.','Which form fits?',['delaying','to delay','delay','delayed'],'consider doing something 表示考虑做某事。句中考虑的是推迟行程这个行动。',1,'看空格前的动词，判断后续行动需要什么形式。'],
  ['responsibility','搭配辨析','It is my ___ to lock the classroom after school.','Which member of the word family fits?',['responsibility','responsible','responsibly','responsibilities'],'my 后需要名词，it is my responsibility to do something 表示做某事是我的职责。',2,'先看 my 和 is，再检查词性和单复数。'],
  ['prescribe','语境理解','The handbook tells coaches exactly how long each break must last. It [prescribes] a ten-minute break.','What does the handbook do?',['sets a rule for breaks','forbids all breaks','records past breaks','questions the value of breaks'],'must last 表明手册规定休息时长。形近词 proscribe 表示禁止。',3,'先读第一句，再检查容易混淆的词是否会让规则意思相反。'],
  ['allegorical','知识迁移','An [allegorical] story uses its characters or events to express a deeper idea.','Which story uses this device?',['Birds trade their wings for full bowls, illustrating the cost of giving up freedom.','A guide lists the birds found beside a lake.','A diary records when migrating birds return.','A report compares the sizes of birds’ wings.'],'第一则故事用翅膀代表自由，用满碗食物代表安逸。这个选择承载了第二层含义。',3,'看故事里的具体事物是否还代表另一层意思。'],
  ['tutelage','近义替换','Under her aunt’s [tutelage], Lia learned to repair clocks.','Which expression preserves the relationship?',['instruction','permission','protection from danger','financial support'],'learned to repair 指向技能学习，under someone’s tutelage 表示接受某人的指导。',3,'区分长辈可能提供的几种帮助，找出句中实际发生的那一种。'],
  ['verge','语境填空','The club needed one more vote to win. It was on the ___ of victory.','Which noun fits?',['verge','cause','height','cost'],'还差一票说明胜利即将到来。on the verge of 表示处在某事即将发生的关头。',2,'留意事件已经发生，还是即将发生，再读完整短语。']
];
for (const [word,type,stem,question,options,explanation,band,focus] of skillItems) {
  corpus.push({id:'skill-'+word,word,type,stem,question,options,answer:options[0],explanation,band,focus});
}
corpus.push(...window.PathlessBuildSkillBank(window.PATHLESS_VOCAB));
corpus.push(...window.PathlessReadingCases);
if(window.PathlessCollocBank){const have=new Set(corpus.map(q=>q.id));corpus.push(...window.PathlessCollocBank.items().filter(q=>!have.has(q.id)))}
// Alternatives for the original sentence-level synonym questions.
const synonymAlternatives = {
 close:'connected by train|inside|far from', notice:'install|design|point out', improve:'test|display|maintain',
 avoid:'cause|clear away|wait for', provide:'recommend|reserve for sale|collect from', decide:'describe|postpone|announce',
 expect:'require|invite|allow', support:'announce|question|reverse', experience:'habit|skill|ambition',
 purpose:'result|date|cost',result:'prediction|method|target',available:'sold out|reserved for staff|free of charge',
 earn:'request|repay|risk',career:'qualification|retirement|application',achieve:'set|revise|measure',
 remain:'appear|become|pretend to be',consider:'accept|list without examining|dismiss',require:'permit|reward|prevent',
 maintain:'measure|regain|risk',influence:'describe|record|predict',release:'record secretly|withdraw|rename',
 responsibility:'permission|preference|achievement',award:'entry|nomination|invitation',significant:'gradual|temporary|unexpected',
 proof:'estimate|excuse|request',reputation:'policy|plan|qualification',dominate:'host|interrupt|finish',
 distinctive:'powerful|pleasant|trained',controversy:'decision|agreement|announcement',phenomenal:'unusual in length|well attended|carefully planned',
 legend:'captain|coach|recruit',adapt:'object|return|contribute',predict:'measure after the event|explain the cause of|control',
 compare:'choose between|describe only one of|list the prices of',benefit:'drawback|requirement|measure',challenge:'routine|privilege|reward',
 independent:'isolated|confident of success|far from home',efficient:'more expensive|more complicated|more popular',identify:'count|photograph|locate nearby',
 essential:'convenient|plentiful|optional'
};
for(const q of corpus){
 if(q.id===q.word+'-s' && synonymAlternatives[q.word])q.options=[q.answer,...synonymAlternatives[q.word].split('|')];
}
window.PathlessAssessmentCorpus=corpus;
// Gap-word bank: fetched after load and appended, so sessions started afterwards can draw on it.
window.PathlessBackfill?.load().then(()=>{const have=new Set(corpus.map(q=>q.id));corpus.push(...window.PathlessBackfill.practiceItems().filter(q=>!have.has(q.id)))});
window.PathlessZhongkao?.load().then(ok=>{if(!ok)return;const have=new Set(corpus.map(q=>q.id));corpus.push(...window.PathlessZhongkao.practiceItems().filter(q=>!have.has(q.id)));window.dispatchEvent(new Event('pathless-levels-ready'))});
// Replace the old demo portal with a purpose-built assessment surface; keep existing bank and history.
const root=$('#student'),bankSelect=$('#bankLearner'),bankCard=$('#bankList').closest('.card'),oldHead=root.querySelector('.section-head'),oldGrid=root.querySelector('.grid.three');$('nav [data-page="student"]').textContent='词汇自测';oldHead.style.display='none';oldGrid.style.display='none';[...root.children].filter(x=>x!==oldHead&&x!==oldGrid&&x!==bankCard).forEach(x=>x.style.display='none');const area=document.createElement('div');area.innerHTML=`<div class="practice-banner"><div><div class="eyebrow">Vocabulary Lab · 自适应自测</div><h2 class="practice-title" style="color:white;margin:6px 0">真正掌握一个词，而不只是认识它</h2><p>从词义到新语境，逐步验证理解、搭配和迁移。</p></div><label>当前学生 <span id="testPicker"></span></label></div><div class="practice-kpis"><div class="card"><div class="statlabel">累计作答</div><div class="stat" id="testTotal">0</div><div class="mini muted">真实测评记录</div></div><div class="card"><div class="statlabel">首次作答正确率</div><div class="stat" id="testAccuracy">—</div><div class="mini muted">不包含同轮复测</div></div><div class="card"><div class="statlabel">待复测词汇</div><div class="stat" id="testWeak">0</div><div class="mini muted">优先复习错误单词</div></div></div><div id="levelChips" style="display:flex;gap:8px;flex-wrap:wrap;margin:14px 0"></div><div class="practice-shell"><div class="card" id="testStage"><div class="eyebrow">Start your practice</div><h2>选择一个自测模式</h2><p class="muted">每轮最多 12 题。错题会安排不同题型复测；下一步根据答题表现调整。</p><div class="question-types">${TYPES.map(t=>`<span>${t}</span>`).join('')}</div><h3 style="margin-top:20px">${new Set(corpus.map(q=>q.word)).size} 个词汇 · ${corpus.length} 道题</h3><p class="mini">题目为原创示例，适合初中基础及进阶训练，不代表官方词汇量测评。</p></div><aside class="card practice-config"><div class="eyebrow">Practice setup</div><h3>自测设置</h3><label>内容范围<select id="testMode"><option value="reading">语境精读 · 原创辨析</option><option value="adaptive">智能混合 · 按学生基础</option><option value="1">基础词汇</option><option value="2">核心进阶</option><option value="3">拓展词汇</option><option value="weak">错词专项</option><option value="zk-basic">初中基础 · 中考全部词汇</option><option value="zk-advanced">初中提高 · 中考+高中衔接</option><option value="gaokao">高中 · 高考词汇</option></select></label><label>题型<select id="testType"><option value="all">混合题型（推荐）</option>${TYPES.map(t=>`<option>${t}</option>`).join('')}</select></label><button class="btn" id="testStart">开始自测</button><div class="practice-rule"><h4>学习规则</h4><p class="practice-small">答错后先看解析，再用另一种题型复测。记录保存在当前学生档案；不会仅凭一道题就认定已掌握。</p></div><div id="testRecent" class="practice-history"></div></aside></div>`;root.prepend(area);const oldLabel=bankSelect.parentElement;$('#testPicker').append(bankSelect);oldLabel.remove();const outer=document.createElement('details');outer.className='practice-bank';outer.innerHTML='<summary>个人词汇库与课堂复习记录</summary>';bankCard.before(outer);outer.append(bankCard);
const currentId=()=>bankSelect.value;const key=id=>'pathless-assessment-'+id;let session=null;const data=()=>read(key(currentId()),{total:0,right:0,words:{},runs:[]});const status=()=>{const d=data();$('#testTotal').textContent=d.total;$('#testAccuracy').textContent=d.total?Math.round(d.right/d.total*100)+'%':'—';$('#testWeak').textContent=Object.values(d.words).filter(x=>x.weak).length;$('#testStart').disabled=!currentId();$('#testRecent').innerHTML=d.runs.length?`<h4>最近自测</h4>${d.runs.slice(0,3).map(r=>`<div class="row" style="font-size:14px"><span>${esc(r.date)}</span><b>${r.correct}/${r.total}</b></div>`).join('')}`:'<p class="mini muted">尚无自测记录。</p>'};
function questionPool(){const mode=$('#testMode').value,type=$('#testType').value,d=data(),p=window.PathlessStudents.byId(currentId()),nums=(String(p?.words||'').replace(/,/g,'').match(/\d+/g)||[]).map(Number),v=nums.length?nums.reduce((a,b)=>a+b,0)/nums.length:1500;const ZK=window.PathlessZhongkao;let choices=corpus.filter(q=>mode==='reading'?!!q.choiceFeedback:mode==='weak'?d.words[q.word]?.weak:mode==='zk-basic'?!!ZK?.sets.basic.has(q.word.toLowerCase()):mode==='zk-advanced'?!!ZK?.sets.advanced.has(q.word.toLowerCase()):mode==='gaokao'?!!ZK?.sets.gaokao.has(q.word.toLowerCase()):mode==='adaptive'?q.band<=(v<1800?2:3):q.band===+mode);if(!window.speechSynthesis)choices=choices.filter(q=>q.mode!=='listen');if(type!=='all')choices=choices.filter(q=>q.type===type);if(mode==='adaptive'){choices=shuffle(choices).sort((a,b)=>+(!!d.words[b.word]?.weak)-+(!!d.words[a.word]?.weak))}else choices=shuffle(choices);const dates=d.questionDates||{};
choices.sort((a,b)=>(dates[a.id]||0)-(dates[b.id]||0));
const out=mode==="adaptive"&&window.PathlessPaper?window.PathlessPaper.recommend(corpus.filter(q=>window.speechSynthesis||q.mode!=="listen"),type,dates):[],seen=new Set(out.map(q=>q.word));
for(const fresh of [true,false]){
  const tier=choices.filter(q=>!dates[q.id]===fresh);
  for(const diverse of [true,false])for(const q of tier){
    if(out.length===12)return out;
    if(out.includes(q)||(diverse&&seen.has(q.word)))continue;
    out.push(q);seen.add(q.word);
  }
}
return out}
function begin(){if(!LEVELS.some(([x])=>x===read(levelKey(),null))){stage.innerHTML='<h3>先选你的学段</h3><p class="muted">点上方「初中基础 / 初中提高 / 高中」卡片选好学段，再点「开始自测」。</p>';$('#levelChips').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'center'});return}const m=$('#testMode').value;if((m.startsWith('zk-')||m==='gaokao')&&!window.PathlessZhongkao?.ready){$('#testStage').innerHTML=window.PathlessZhongkao?.failed?'<h3>分层词表加载失败</h3><p>请检查网络后刷新页面再试；其他内容范围不受影响。</p>':'<h3>分层词表加载中…</h3><p>中考/高考词表正在加载，稍等几秒再点开始。</p>';return}const pool=questionPool();if(!pool.length){$('#testStage').innerHTML='<h3>当前没有符合条件的题目</h3><p>切换题型或内容范围后再试。错词专项需要先完成一轮自测。</p>';return}session={student:currentId(),queue:pool,index:0,initial:pool.length,correct:0,wrong:[],retests:0,answered:false};show()}
const stage=$('#testStage');function show(){if(!session||session.student!==currentId())return;const q=session.queue[session.index];if(!q){finish();return}stage.classList.remove('reviewing');session.answered=false;const retry=session.index>=session.initial;const options=shuffle(q.options);stage.innerHTML=`<div class="row"><span class="pill">${retry?'错题复测':q.type}</span><span class="mini muted">${retry?'复测 '+(session.index-session.initial+1):'第 '+(session.index+1)+' / '+session.initial+' 题'}</span></div><div class="practice-progress"><i style="width:${Math.min(100,session.index/session.initial*100)}%"></i></div><div class="practice-question">${esc(q.stem).replace(/\[([^\]]+)\]/g,'<mark>$1</mark>')}</div><div class="practice-prompt">${esc(q.question)}</div>${window.PathlessVocabEngine.reminder(window.PathlessVocabEngine.registerPractice(q).dimension,q.focus)}${q.mode==='listen'?'<button class="btn secondary" data-pronounce="'+esc(q.word)+'">播放发音</button>':''}<div class="practice-options">${(q.mode==='spell'||q.mode==='listen')?'<form id="typedAnswer"><label>'+(q.mode==='listen'?'听写单词':'英文拼写')+' <input required spellcheck="false" autocomplete="off" autocapitalize="none"></label> <button class="btn">提交</button></form>':options.map((o,i)=>`<button class="option" data-test-choice="${i}"><span class="letter">${String.fromCharCode(65+i)}</span><span>${esc(o)}</span></button>`).join('')}</div><button class="btn secondary" id="testSkip">我不确定</button><div id="testExplain" aria-live="polite"></div><div class="practice-controls"><button class="btn" id="testNext" hidden>下一题</button></div>`;if((q.mode==='spell'||q.mode==='listen'))$('#typedAnswer').onsubmit=e=>{e.preventDefault();answer(q,e.target.querySelector('input').value.trim().toLowerCase(),options,retry)};all('[data-test-choice]').forEach(b=>b.onclick=()=>answer(q,options[+b.dataset.testChoice],options,retry));$('#testSkip').onclick=()=>answer(q,null,options,retry);$('#testNext').onclick=()=>{session.index++;show()}}
function answer(q,value,options,retry){if(!session||session.answered)return;session.answered=true;const correct=value===q.answer||((q.mode==='spell'||q.mode==='listen')&&typeof value==='string'&&String(q.answer).toLowerCase()===value),d=data(),r=d.words[q.word]||{correct:0,wrong:0,types:[],weak:false};if(correct){r.correct++;if(!r.types.includes(q.type))r.types.push(q.type);if(r.weak&&r.types.length>=2)r.weak=false}else{r.wrong++;r.weak=true;r.types=[]}d.questionDates ||= {};d.questionDates[q.id]=Date.now();r.last=new Date().toISOString();d.words[q.word]=r;if(!retry){d.total++;if(correct){d.right++;session.correct++}else{session.wrong.push(q.word);const alt=shuffle(corpus.filter(x=>(x.mode!=='listen'||window.speechSynthesis)&&x.word===q.word&&x.id!==q.id&&x.type!==q.type&&!session.queue.some(y=>y.id===x.id)))[0];if(alt)session.queue.push(alt)}}else if(correct)session.retests++;write(key(currentId()),d);window.dispatchEvent(new Event("pathless-answer"));window.PathlessVocabEngine.record(currentId(),window.PathlessVocabEngine.registerPractice(q),{correct,retry,unknown:value===null});all('[data-test-choice]').forEach(b=>{b.disabled=true;const o=options[+b.dataset.testChoice];if(o===q.answer)b.classList.add('correct');else if(o===value)b.classList.add('wrong')});if((q.mode==='spell'||q.mode==='listen'))$('#typedAnswer').querySelectorAll('input,button').forEach(el=>el.disabled=true);stage.classList.add('reviewing');stage.insertAdjacentHTML('beforeend',window.PathlessWordReview.panel(q.word,q.explanation,'本词累计答对 '+r.correct+' 次 · 答错 '+r.wrong+' 次'));$('#testSkip').hidden=true;$('#testExplain').className='practice-explainer'+(correct?'':' bad');$('#testExplain').textContent=(correct?'正确！':'正确答案：'+q.answer+'。')+'\n'+q.explanation+(value && !correct && q.choiceFeedback?'\n你的选项：'+q.choiceFeedback[value]:'');$('#testNext').hidden=false;$('#testNext').textContent=session.index===session.queue.length-1?'查看本轮结果':'下一题';status()}
function finish(){stage.classList.remove('reviewing');const d=data();d.runs.unshift({date:new Date().toLocaleDateString('zh-CN',{timeZone:'Asia/Shanghai'}),correct:session.correct,total:session.initial});d.runs=d.runs.slice(0,30);write(key(currentId()),d);const wrong=[...new Set(session.wrong)];stage.innerHTML=`<div class="eyebrow">Assessment complete</div><h2>本轮完成 · ${session.correct} / ${session.initial}</h2><p class="muted">首次正确率 ${Math.round(session.correct/session.initial*100)}% · 复测答对 ${session.retests} 题</p><div class="practice-summary"><div class="card"><h3>本轮值得巩固的词</h3><p>${wrong.length?wrong.map(esc).join(' · '):'本轮没有错词，继续挑战进阶题型。'}</p></div><div class="card"><h3>下一步</h3><p>系统将在错词专项和智能混合中优先安排仍未通过多种题型验证的单词。</p></div></div><div class="practice-controls"><button class="btn" id="anotherTest">再测一轮</button><button class="btn secondary" id="weakTest">专项巩固</button></div>`;$('#anotherTest').onclick=begin;$('#weakTest').onclick=()=>{$('#testMode').value='weak';$('#testType').value='all';begin()};session=null;status()}

// 学段分层 chips （初中基础/初中提高/高中）: first entry asks for a level, stored
// per learner like other pathless-manual- keys; chips stay switchable at the top.
const LEVELS=[['zk-basic','初中基础','中考全部词汇 · 约1600词'],['zk-advanced','初中提高','中考+高中衔接 · 约1900词'],['gaokao','高中','高考词汇 · 约2200词']];
const levelKey=()=>'pathless-manual-'+currentId()+'-level-v1';
function renderChips(){
  const cur=$('#testMode').value,ready=!!window.PathlessZhongkao?.ready,failed=!!window.PathlessZhongkao?.failed;
  $('#levelChips').innerHTML=LEVELS.map(([m,label,sub])=>`<button type="button" class="btn ${cur===m?'':'secondary'}" data-level="${m}" aria-pressed="${cur===m}" ${ready?'':'disabled'} style="flex:1;min-width:150px;text-align:left"><b>${label}</b><br><span class="mini">${failed?'词表加载失败':ready?sub:'分层词表加载中…'}</span></button>`).join('');
  all('[data-level]').forEach(b=>b.onclick=()=>{const m=b.dataset.level,label=LEVELS.find(([x])=>x===m)[1];$('#testMode').value=m;write(levelKey(),m);renderChips();if(!session){stage.innerHTML='<h3>已选：'+label+'</h3><p class="muted">点「开始自测」开始这一轮；想换学段随时点上方卡片。</p>';$('#testStart').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'center'})}});
}
function applyStoredLevel(){
  const saved=read(levelKey(),null);
  if(LEVELS.some(([m])=>m===saved)){$('#testMode').value=saved}
  else if(!session){stage.innerHTML='<h3>先选你的学段</h3><p class="muted">初中基础是中考全部词汇（约1600词），初中提高在中考全部词汇之上再加高中衔接词（约1900词），高中是高考词汇（约2200词）。点上方对应卡片选好学段，再点「开始自测」；之后随时可切换。</p>'}
  renderChips();
}
$('#testMode').addEventListener('change',renderChips);
window.addEventListener('pathless-levels-ready',renderChips);
const discovery=document.createElement('div');area.prepend(discovery);window.PathlessWordReview.mount(discovery);const initialStage=stage.innerHTML;function studentChanged(){session=null;stage.classList.remove('reviewing');stage.innerHTML=initialStage;status();applyStoredLevel()}bankSelect.addEventListener('change',studentChanged);document.addEventListener('pathless-students-change',studentChanged);$('#testStart').onclick=begin;status();applyStoredLevel();
})();
