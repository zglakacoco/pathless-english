// Private teacher-prepared homework archive. Never included in public asset routes.
const word=(w,g,p,m,c,col,contrast,ex)=>[w,g,p,m,c,col,contrast,ex,'用 '+w+' 和一个新语境造句。'];
const q=(stem,options,answer,why)=>[stem,options,answer,why];
const sent=(s,structure,zh,rule)=>[s,structure,zh,rule];
const homework=(id,title,group,type,pages,paragraphs,overview,words,sentences,questions,practice)=>({id:'20261128-yize-'+id,title,group,date:'2026-11-28',studentName:'Yize',type,source:group+' · '+pages,level:'八年级上册',duration:20,paragraphs,overview,words,sentences,questions:questions.slice().sort((a,b)=>parseInt(a[0])-parseInt(b[0])),practice});
const MID='期中素养综合测试卷（一）· Unit 1–4', STAGE='阶段素养综合测试卷（一）· Unit 1–2';
const yizeLessons=[
homework('growth','Two Plants, Two Paths',MID,'语法选择','P18 · 31–40',[
 "One day, a little boy asked his father, “What does the word ‘great’ mean? How do people become great?”",
 "The father asked his son to bring two plants and then to plant one inside the house, and the other outside the house. The boy did as his father said. Then the father asked his son, “Which one do you think will be safer and bigger?”",
 "The boy replied, “The plant inside the house will grow safer and bigger, while the plant outside the house is not safe at all because no one will be there to look after it. As days go on, it may be eaten by animals.”",
 "The father smiled and said, “Let's wait patiently. We will know the answer to the question.” Then the boy left for school.",
 "After four years, he came back and said to his father, “Look, nothing bad happens to the plant inside the house.” However, when the boy went outside, he was surprised to see a big tree and couldn't believe his eyes. He couldn't understand how the plant outside was able to grow bigger than the plant inside the house.",
 "“The plant outside the house faced four seasons and met many difficulties,” the father explained. “The plant inside didn't face weather changes and didn't get enough sunlight, either.” Here is the secret of being great: To become a great person, one must experience many difficulties and overcome them. After that, he is able to become great."
], '原文为语法选择，已按语法还原空格（教师解析，非官方答案）。重点复核 33 the other、36 answer to、40 being。室内外植物对比，说明面对困难才能成长。',[
word('other','S','pron.','另一个','one … the other','one … the other','another 不限定两者；the other 指两个中的另一个','I have two pens. One is blue and the other is black.'),
word('overcome','A','v.','克服','overcome them','overcome difficulties','face = 面对；overcome = 克服','We can overcome difficulties together.'),
word('patiently','A','adv.','耐心地','wait patiently','wait patiently','patient 是形容词','He waited patiently.'),
word('surprised','S','adj.','感到惊讶的','was surprised to see','be surprised to do','surprising 修饰令人惊讶的事物','I was surprised to hear the news.'),
word('experience','S','v./n.','经历；经验','experience many difficulties','experience a change','experience 作经历可数，经验不可数','They experienced hard times.')
],[sent('The father asked his son to bring two plants.','ask + 宾语 + to do','父亲让儿子带来两株植物。','ask sb to do sth'),sent('Here is the secret of being great.','of + 动名词','这是成为伟大的人的秘诀。','介词后接名词或动名词。')],[
q('33. one inside … and ____ outside',['other','others','another','the other'],3,'两株植物，固定 one … the other。'),
q('31. ____ do people become great?',['How','Which','What','Where'],0,'询问方式。'),
q('32. asked his son ____ two plants',['bring','brings','to bring','bringing'],2,'ask sb to do。'),
q('34. ____ plant inside the house will grow…',['A','An','The','/'],2,'特指前文提到的那株植物。'),
q('35. not safe at all ____ no one will be there',['because','unless','until','although'],0,'解释原因。'),
q('36. the answer ____ the question',['in','to','with','at'],1,'answer to the question。'),
q('37. Then the boy ____ for school.',['leave','leaves','left','was leaving'],2,'一般过去时。'),
q('38. he was ____ to see a big tree',['surprising','surprised','surprise','surprisingly'],1,'人的感受用 -ed。'),
q('39. grow ____ than the plant inside',['big','bigger','the bigger','the biggest'],1,'than 提示比较级。'),
q('40. the secret of ____ great',['be','being','is','was'],1,'介词 of 后用动名词。')
],[q('I was ____ to see the result.',['surprise','surprised','surprising'],1,'人的感受用 -ed。')]),
homework('foodies','Hello from Nature’s Foodies',MID,'阅读 A','P18–19 · 41–43',[
 "As a proud grizzly bear, I say hello from Alaska. We eat anything we can get our paws on. One of my favourite meals is fresh salmon. There's nothing quite like the pleasure of a stomach full of fresh fish!",
 "I'm a blue whale. I may eat up to 3.6 million krill per day! You may wonder why such huge animals live on such tiny food. It's because our mouths only have rows of baleen. It lets water flow out while holding in tiny things.",
 "I'm a hummingbird. We eat flower nectar. We fly around a few thousand flowers each day to get as much food as possible. As we move our wings really fast, we burn through energy fast. So we need to keep feeding.",
 "Hello from a sloth in South America! Our favourite food? Low-energy leaves! Do we eat a lot? No. We slow-movers don't need a lot of energy. Even our stomachs work so slowly that after a meal, we're too tired to do anything but sleep!"
], '四种动物以第一人称介绍食物与身体、活动量的关系。第42题关注活动量，而非仅看体型。',[
word('pleasure','A','n.','快乐；乐趣','the pleasure of','take pleasure in','pleasant 是形容词','Reading is a pleasure.'),
word('tiny','S','adj.','极小的','tiny food','a tiny insect','tiny 比 small 更强调尺寸极小','A tiny bird landed nearby.'),
word('energy','S','n.','能量；精力','burn through energy','save energy','energetic 是形容词','Running uses energy.'),
word('feed','S','v.','进食；喂养','keep feeding','feed on; feed animals','eat 指吃；feed on 强调以某物为食','Whales feed on krill.'),
word('baleen','B','n.','鲸须','rows of baleen','rows of','阅读识别即可','Baleen helps whales filter food.')
],[sent('As we move our wings really fast, we burn through energy fast.','As 引导原因/时间状语从句；主句 we burn…','由于翅膀扇动得快，我们快速消耗能量。','as 在这里表达伴随原因。'),sent("We're too tired to do anything but sleep!",'too + adj. + to do; anything but','我们太累了，除了睡觉什么都做不了。','too … to 表示太……而不能。')],[
q('41. Why does a blue whale live on tiny living things?',['It is the largest sea animal.','It is too slow to catch large fish.','It only has baleen instead of teeth.','It likes a stomach full of tiny food.'],2,'第二段说明鲸须过滤微小食物。'),
q('42. What decide how much hummingbirds and sloths eat?',['Living places.','Diet lists.','Daily activities.','Body sizes.'],2,'蜂鸟活动快消耗多；树懒活动慢消耗少。'),
q('43. Which part of a magazine is the text probably from?',['Wildlife.','Landscapes.','Travelling.','Photography.'],0,'主题是野生动物饮食。')
],[q('She is too tired ____ further.',['walk','to walk','walking'],1,'too … to do。')]),
homework('home','What Is Home?',MID,'阅读 B','P18–19 · 44–47',[
 "In early human history, home was like a small fire and a circle of close people. People sat around the fire, sharing food and stories, and the dancing light of the fire held the earliest sense of safety. Over time, home becomes an important part of how we think and feel about the world. It is more than just a place and it helps us feel safe and connected.",
 "You can feel at home in other places, but it's different from being in your true home. For example, if you travel to another city or country, you might start to feel comfortable there, but you may feel very homesick when you are away for some days. That shows how strong the line between home and not-home can be.",
 "For animals, home is often the natural world that they live in. For example, a bird's true home is its habitat, like the forest. But for us, we can live almost anywhere—our habitat is more like a mental space.",
 "Sometimes, when you go back home after a trip, your house might look like any other house on the street. But that feeling quickly goes away. No place in the world can compare with your own home.",
 "People, memories, and feelings turn a space into a real home. It is a place full of love and dreams."
], '重点错题 45：habitat 指自然栖息地，而非食物或动物群体；根据 like the forest 定位。文章从家庭安全感、思乡、人和动物差异，到家的情感意义。',[
word('habitat','S','n.','栖息地','its habitat, like the forest','natural habitat','habit 是习惯；habitat 是栖息地','Wetlands are a habitat for many birds.'),
word('homesick','A','adj.','想家的','feel homesick','feel homesick','sick 单独使用指生病','I felt homesick during the trip.'),
word('compare','S','v.','比较','compare with your own home','compare A with B','compare to 也可表示比作','Compare the two answers.'),
word('mental','A','adj.','精神的','a mental space','mental health','mental 与 physical 相对','Exercise helps mental health.'),
word('connected','A','adj.','有联系的','feel safe and connected','be connected to/with','connect 是动词','We feel connected to our family.')
],[sent("For animals, home is often the natural world that they live in.",'主句 home is the natural world；that 从句修饰 world','对动物而言，家通常是它们生活的自然世界。','that 引导定语从句，in 的宾语为先行词。'),sent('People, memories, and feelings turn a space into a real home.','turn A into B','人、记忆与情感把空间变成真正的家。','turn into = 变成。')],[
q('44. Why does the writer talk about traveling to another city?',['To explain how people get used to new places quickly.','To show home has an important place in people’s hearts.','To compare cities and the countryside.','To talk about the importance of traveling for young people.'],1,'思乡说明家心中的地位。'),
q('45. What does habitat probably mean?',['The food an animal needs to live.','The way an animal communicates.','The place where an animal naturally lives.','The group an animal belongs to.'],2,'like the forest 是直接线索。'),
q('46. Which paragraph tells us the differences between human and animal homes?',['Paragraph 1.','Paragraph 2.','Paragraph 3.','Paragraph 4.'],2,'第三段用 But for us 对比。'),
q('47. What is the best title?',['How to Build a Home','What Is Home?','Animals’ Homes','Love and Dreams'],1,'覆盖全文对家的含义的阐释。')
],[q('A forest is a natural ____ for birds.',['habit','habitat','hobby'],1,'habitat 栖息地。')]),
homework('friends','How to Make New Friends',MID,'阅读 C','P19 · 48–51',[
 "Friends are important in our lives. We need to share happiness and sadness with our friends. Friends can learn from each other and help each other become better people. However, some people find it hard to make friends.",
 "Why? A new study shows that some people feel nervous when they meet people they aren't familiar with. They are afraid to talk to strange people.",
 "But don't worry. There are some ways to solve these problems. First, we should be brave enough to step outside our comfort zone. Second, we should accept some social invitations. Making friends online is not enough for most people to develop true friendships. Finally, we need to take action. As the old saying goes, “Actions speak louder than words.” We need to actively talk to others and try to meet people with similar interests. If you are shy, start by saying “hello” to others with a smile. You can also join some clubs you are interested in to make new friends.",
 "We should keep trying to make friends. It may be hard at first. But if we follow these steps and try to be brave, we can make good friends."
], '先提出交友困难，再解释原因，第三段用 First/Second/Finally 提供建议。训练段落主旨、谚语和写作目的。',[
word('familiar','S','adj.','熟悉的','aren’t familiar with','be familiar with','similar 是相似的','I am familiar with this place.'),
word('accept','S','v.','接受','accept social invitations','accept an invitation','receive 是收到，未必接受','She accepted the invitation.'),
word('invitation','A','n.','邀请','social invitations','an invitation to','invite 是动词','Thanks for your invitation.'),
word('actively','A','adv.','积极地','actively talk to others','actively participate','active 是形容词','She actively joined the discussion.'),
word('similar','S','adj.','相似的','similar interests','be similar to','same 表示完全相同','We have similar interests.')
],[sent('Some people find it hard to make friends.','find + it + adj. + to do','有些人发现交朋友很难。','it 是形式宾语。'),sent('We should be brave enough to step outside our comfort zone.','adj. + enough + to do','我们应足够勇敢，走出舒适区。','enough 放在形容词后。')],[
q('48. What can we do with the help of friends?',['①②③','①③④','②③④','①②④'],1,'①成为更好的人 ③分享喜怒 ④互相学习；②未提及。'),
q('49. What is the third paragraph mainly about?',['How to make new friends.','How to help our friends.','How to talk to our friends.','How to get along with others.'],0,'三个次序词后都是交友方法。'),
q('50. What does “Actions speak louder than words” mean?',['Words are more important than actions.','We need to talk less with others.','Taking practical action is more useful than just saying.','Words are as important as actions.'],2,'行动胜于空谈。'),
q('51. What is the writer’s purpose?',['Ask people to share everything.','Encourage people to make new friends bravely.','Let people take part in more activities.','Ask people to spend more time making friends online.'],1,'末段明确鼓励勇敢交友。')
],[q('I find it difficult ____ in public.',['speak','to speak','speaking'],1,'find it + adj. + to do。')]),
homework('chen','Connecting Cultures',MID,'阅读 D','P19 · 52–55',[
 "Chen Simo was born in Taiwan and grew up in Wuhan. Seeing both places as her home, she has joined in many activities that help with cross-Strait communication. She also tries her best to promote Chinese culture.",
 "From July 11 to 19, she took part in a summer camp. Eighteen college students went from Taiwan to Xinjiang for a trip. Chen was surprised by the colorful culture there.",
 "“I believe that the youth play an important role in connecting people on both sides of the Taiwan Strait,” said Chen.",
 "Chen studies at Shanghai International Studies University. She learns to tell Chinese stories to the world. She used Spanish to explore traditional Chinese festivals in a course. She also made a video introducing the Qixi Festival in Spanish. “It made me know how challenging it is to explain cultural things to people from other countries,” Chen said.",
 "In April, Chen had the chance to host the “Chinese Bridge” competition in Madrid, Spain. She saw the growing popularity of Chinese culture among Spanish people.",
 "“There was a 5-year-old Spanish kid who could say a Chinese tongue twister really well,” Chen said. She hopes to introduce Chinese culture to young people from around the world."
], '人物报道：背景、交流经历、大学学习、海外推广与愿望。关注第54题举例说明和第55题主旨，避免只选局部细节。',[
word('promote','S','v.','推广；促进','promote Chinese culture','promote culture','promotion 是名词','They promote local art.'),
word('communication','A','n.','交流','cross-Strait communication','communication between','communicate 是动词','Communication helps people understand each other.'),
word('role','S','n.','角色；作用','play an important role','play a role in doing','in 后接动名词','Teachers play a role in education.'),
word('challenging','A','adj.','有挑战性的','how challenging it is','a challenging task','challenge 是名词或动词','Learning Spanish is challenging.'),
word('popularity','A','n.','受欢迎程度','growing popularity','the popularity of','popular 是形容词','The sport is growing in popularity.')
],[sent('Seeing both places as her home, she has joined in many activities that help with cross-Strait communication.','Seeing… 分词状语；that 定语从句','她把两地都视作家，并参加了许多帮助两岸交流的活动。','现在完成时 has joined；see A as B。'),sent('It made me know how challenging it is to explain cultural things to people from other countries.','make + 宾语 + 动词原形；how 引导宾语从句','这让我知道向其他国家的人解释文化有多难。','make sb do；how + adj. + it is to do。')],[
q('52. How did Chen feel about the culture in Xinjiang?',['Bored.','Excited.','Surprised.','Disappointed.'],2,'第二段明确用 surprised。'),
q('53. What did Chen learn to do at university?',['Host international competitions.','Study Spanish language and cultures.','Make videos introducing Spanish festivals.','Use Spanish to tell Chinese stories to the world.'],3,'第四段原文定位。'),
q('54. How does Chen show growing popularity of Chinese culture in Spain?',['By asking questions.','By listing numbers.','By giving examples.','By comparing facts.'],2,'最后一段举西班牙儿童说绕口令的例子。'),
q('55. What is the passage mainly about?',['Introducing Chinese culture.','A young person who promotes Chinese culture.','How to develop cross-Strait communication.','Chinese culture’s growing popularity in Spain.'],1,'B 覆盖人物和全文活动。')
],[q('She plays an important role in ____ cultures.',['connect','connecting','to connect'],1,'介词 in 后接动名词。')]),
homework('popcorn','The Unforgettable Popcorn',MID,'阅读还原','P19–20 · 56–60',[
 "On cold winter nights when I was a boy, Mum would often let me help her make popcorn to eat while we watched television. Mum made it in a very traditional way. She would find an iron pot and light the fire under it. Then she would pour a little oil in and add some butter. Next she would put some corn in it. Together we would wait, listening to the sizzle of the oil until we heard the first popping. Finally, Mum would pour the popcorn into a big bowl and shake salt all over it. After this we would all sit down in the living room, Dad and Nan in the chairs by the stove and me, Mum and my brothers on the sofa. There was always enough popcorn for everyone.",
 "The fun thing is that I can't really remember a single one of the programs that we watched on TV on those nights. What I can remember clearly, however, is the smell of the popcorn, the warmth of the bowl on my leg, the delicious taste of it, and most of all the joy I felt with Mum cuddled up next to me. I felt so loved, so safe, and so happy. There with my family all seemed right about the world. We didn't have a huge home, a lot of money, or even fancy snacks from the store, but we had love and that was all we needed.",
 "In the end, I think it is those little, shared moments of love that give life meaning. Love everyone around you!"
], '还原顺序（教师推导）：56 D，57 B，58 F，59 E，60 C。学生卷面多处红叉，优先练习步骤衔接（Then/Next/Finally/After this）与情感线索。',[
word('unforgettable','A','adj.','难忘的','unforgettable popcorn','an unforgettable experience','forget → unforgettable','It was an unforgettable day.'),
word('pour','S','v.','倒入','pour oil in','pour A into B','put 更通用','Pour the milk into the cup.'),
word('warmth','A','n.','温暖','warmth of the bowl','feel the warmth','warm 是形容词','I felt the warmth of the sun.'),
word('single','S','adj.','单一的','a single one','not a single','single 强调一个也没有','I did not miss a single lesson.'),
word('moment','S','n.','时刻','shared moments','at the moment','moment 强调短暂时刻','We shared a happy moment.')
],[sent('What I can remember clearly, however, is the smell of the popcorn.','What 引导主语从句；however 插入语；is 表语','然而，我能清楚记得的是爆米花的香味。','what = the thing that。'),sent('It is those little, shared moments of love that give life meaning.','It is … that 强调句','正是这些共同度过的爱的片刻赋予生命意义。','去掉强调结构仍为完整句。')],[
q('56. Before the detailed steps, which sentence fits?',['The popcorn was always too salty.','Next she would put some corn in it.','Mum made it in a very traditional way.'],2,'概括制作方式，后文展开。'),
q('57. After adding butter, what comes next?',['Next she would put some corn in it.','There was always enough popcorn for everyone.','I felt so loved, so safe, and so happy.'],0,'下一个制作步骤。'),
q('58. After the first popping, what comes next?',['Mum made it in a very traditional way.','Finally, Mum would pour the popcorn into a big bowl and shake salt all over it.','The popcorn was always too salty.'],1,'Finally 对应制作完毕。'),
q('59. After everyone sat down, which sentence fits?',['There was always enough popcorn for everyone.','Next she would put some corn in it.','I felt so loved, so safe, and so happy.'],0,'everyone 呼应大家。'),
q('60. After describing joy, what comes next?',['The popcorn was always too salty.','Mum made it in a very traditional way.','I felt so loved, so safe, and so happy.'],2,'情感总结与下文 love 呼应。')
],[q('First wash the fruit. ____ cut it into pieces.',['However','Next','Although'],1,'步骤衔接。')]),
homework('medicine','Plants in Daily Life',MID,'短文填空','P20 · 61–70',[
 "Many people love putting plants in their homes. But plants don't just make their homes look beautiful. They are also closely connected with people's daily life.",
 "We all know the importance of plants in Chinese medicine. But the benefits of plants are far greater than we might expect. One of the most popular plants is ginseng. Doctors think that ginseng is good for health and use it to protect people from illnesses. Also, Chinese people use ginseng to cook different dishes. However, if you compare it with neem from India, you'll find how people use plants differently.",
 "In India, people are familiar with neem because they use it a lot. Neem is useful in solving some common health problems like sore throats and skin disorders. Actually, some supermarkets now still sell toothpaste made from it.",
 "Another popular plant is aloe vera. I believe this name reminds you of cosmetics. People often use aloe vera to make cosmetics and medicines. It can help to solve some skin problems like sunburn. And it is widely used in moisturizers to give people a wonderfully silky texture. It's so common and easy to grow that people are willing to spare some time to grow it at home.",
 "In a word, plants really play an amazing role in our life."
], '填空已按上下文还原。61 their；62 connected；63 importance；64 expect；65 to protect；66 compare；67 Actually；68 believe；69 spare；70 role。原文植物用途为阅读材料观点，并非健康建议。',[
word('importance','S','n.','重要性','importance of plants','the importance of','important 是形容词','We know the importance of sleep.'),
word('connect','S','v.','连接','connected with','be connected with','connected 是过去分词','The two ideas are connected.'),
word('protect','S','v.','保护','protect people from illnesses','protect A from B','protection 是名词','A coat protects us from cold.'),
word('expect','S','v.','预期；期待','we might expect','expect to do','hope 表示愿望','I expect to arrive early.'),
word('spare','A','v.','抽出；留出','spare some time','spare time','spare 作形容词表示空闲的','Can you spare a minute?')
],[sent('But the benefits of plants are far greater than we might expect.','far 修饰比较级 greater；than 比较从句','但植物的益处远超我们的预期。','much/far + 比较级。'),sent("It's so common and easy to grow that people are willing to spare some time to grow it at home.",'so + adj. + that；be willing to do','它如此常见且容易种植，人们愿意抽时间在家种。','so … that 引导结果状语从句。')],[
q('63. We all know the ____ of plants.',['important','importance','importantly'],1,'the + 名词 + of。'),
q('61. make ____ homes look beautiful',['they','their','them'],1,'形容词性物主代词。'),
q('62. are closely ____ with people’s daily life',['connect','connected','connecting'],1,'be connected with。'),
q('64. far greater than we might ____',['expects','expect','expected'],1,'情态动词后接原形。'),
q('65. use it ____ people from illnesses',['protect','protecting','to protect'],2,'use A to do B。'),
q('66. if you ____ it with neem',['compare','compares','comparison'],0,'compare A with B。'),
q('67. ____, some supermarkets now still sell toothpaste…',['Actual','Actually','Act'],1,'句首副词。'),
q('68. I ____ this name reminds you of cosmetics.',['belief','believe','believes'],1,'I 后动词原形。'),
q('69. willing to ____ some time',['spare','share','spared'],0,'spare time 抽出时间。'),
q('70. play an amazing ____ in our life',['role','expect','importance'],0,'play a role in 固定搭配。')
],[q('The new road is far ____ than the old one.',['wide','wider','widest'],1,'far 修饰比较级。')]),
homework('friendship','What Makes a Lasting Friendship?',MID,'任务型阅读','P20 · 71–75',[
 "Friends play an important part in our lives. The world is like a desert unless there's a friend. Many people want others to be their friends, but they don't give friendships back. That's one of the reasons why some friendships don't last very long. Teenager Centre did a survey on “What do you think the most important thing about friendship is?” 368 teenagers took part in the survey. The following is the result.",
 "Chart (transcribed): Honesty 120; Generosity 60; Understanding about 110; Similarity about 80. The photo gives the scale; read the bars for question 73.",
 "Dr Allen wrote a report to teenagers about it. Let's read it together. Honesty is where a good friendship starts. Friends must trust each other. If you don't tell the truth, you may lose your friend's trust.",
 "Generosity means sharing and sharing makes friendships grow. You don't have to give them your money or your clothes, of course. Instead, you share your ideas and feelings.",
 "Understanding can be valuable to a friend. Everyone needs understanding and help with a problem. Talking about the problem can make it easier to solve. You must try to put yourself in your friend's place so that you can understand the problem better.",
 "No two friendships are ever exactly alike. But friendships have some things in common. In fact, good friendships don't last easily. Therefore, to keep a lasting friendship, you should give as much as you take."
], '图表题和开放题；图中 Understanding 约110，合计可能受图像刻度影响，勿强行校准总人数。末段右侧被遮挡的少量连接文字按可见意思阅读，未作为判分依据。',[
word('honesty','S','n.','诚实','honesty is where friendship starts','tell the truth','honest 是形容词','Honesty builds trust.'),
word('generosity','A','n.','慷慨','generosity means sharing','show generosity','generous 是形容词','She showed great generosity.'),
word('trust','S','n./v.','信任','lose your friend’s trust','trust each other','truth 指事实、真相','Friends should trust each other.'),
word('valuable','A','adj.','有价值的','valuable to a friend','valuable advice','value 是名词或动词','Your advice is valuable.'),
word('lasting','A','adj.','持久的','lasting friendship','a lasting friendship','last 作动词表示持续','They built a lasting friendship.')
],[sent("The world is like a desert unless there's a friend.",'unless = if not','如果没有朋友，世界就像沙漠。','unless 引导条件状语从句。'),sent('Talking about the problem can make it easier to solve.','动名词短语作主语；make + 宾语 + adj.','讨论问题能够使它更容易解决。','make it easier to do。')],[
q('71. Who did the survey?',['Dr Allen','Teenager Centre','A group of teachers'],1,'第一段明确 Teenager Centre。'),
q('72. What is most important according to the chart?',['Honesty','Generosity','Similarity'],0,'Honesty 柱最长。'),
q('73. How many teenagers think understanding is most important?',['About 60','About 110','About 120'],1,'柱位于100与120之间。'),
q('74. How can we keep friendship longer?',['Give as much as you take.','Never share feelings.','Only find people just like you.'],0,'末句原文定位。')
],[q('75. 开放题练习：What matters most in friendship? Which is a complete supported answer?',['Honesty.','I think honesty matters most because friends must trust each other.','Friends.'],1,'开放题示范：观点 + because 理由；其他合理观点同样可。')]),
homework('slow-travel','Short Trips, Deeper Experiences',STAGE,'完形填空','P7–8 · 21–30',[
 "Instead of travelling long distances to somewhere faraway, more Chinese travelers choose shorter trips close to home now! This is because they want to experience the local life, not rush through sightseeing. It is becoming a trend for slower and deeper travel experiences.",
 "Lin Keya from Urumqi, Xinjiang, spent a few days in a countryside nearby for the National Day holiday this year. There, she woke up to the sounds of roosters and slept peacefully under the moonlight. “Being in nature saved my tired soul,” Lin told Xinhua News Agency. The village was just a two-hour drive from her home.",
 "Another traveler, Ms Peng, travelled with her family from Guiyang to Zunyi. They are two cities in southwest China. She said busy sightseeing tours only made you tired and bored. What truly attracts people now is the deep trip. “Spending less time on the road gave us more time to enjoy the place,” said Peng.",
 "This trend is growing because China is developing its high-speed rail network. It now covers about 48,000 km. The high-speed rail network joins 97 percent of cities with more than 500,000 people together, reported China Daily. High-speed trains give many travelers, especially elderly ones, easy and relaxing trips.",
 "Let's go and take a short trip close to your home now!"
], '完形还原：21 experience 22 slower 23 countryside 24 woke up 25 peacefully 26 Another 27 less 28 because 29 covers 30 especially。重点 25 副词、27 less time、29 covers。数字保留试卷原文，不作为当前统计。',[
word('experience','S','v.','体验','experience local life','travel experience','experience 也可作名词','We experienced local life.'),
word('trend','A','n.','趋势','becoming a trend','a growing trend','trend 指变化方向','Online learning is a trend.'),
word('peacefully','A','adv.','平静地','slept peacefully','sleep peacefully','peaceful 是形容词','The baby slept peacefully.'),
word('cover','S','v.','覆盖；涉及','covers 48,000 km','cover a distance','connect 强调连接','The network covers the city.'),
word('especially','S','adv.','尤其','especially elderly ones','especially + 名词','specially 强调专门地','I like fruit, especially apples.')
],[sent('Instead of travelling long distances, more Chinese travelers choose shorter trips close to home now.','Instead of + doing；主句 choose','越来越多的中国游客选择短途旅行而非远行。','instead of 是介词短语。'),sent('Spending less time on the road gave us more time to enjoy the place.','动名词短语作主语；less + 不可数名词','少花时间在路上，让我们有更多时间享受当地。','less time，fewer trips。')],[
q('25. slept ____ under the moonlight',['peacefully','excitedly','freshly'],0,'修饰 slept，语境平静睡眠。'),
q('21. want to ____ the local life',['expect','experience','notice'],1,'体验当地生活。'),
q('22. a trend for ____ and deeper travel experiences',['slower','quicker','busier'],0,'慢节奏与深度游。'),
q('23. spent a few days in a ____ nearby',['countryside','camp','town'],0,'后文 village 和 nature 呼应。'),
q('24. she ____ to the sounds of roosters',['hung up','woke up','packed up'],1,'清晨被鸡鸣唤醒。'),
q('26. ____ traveler, Ms Peng…',['Other','The other','Another'],2,'不限定两位旅行者。'),
q('27. Spending ____ time on the road gave us more time…',['less','more','fewer'],0,'time 不可数；对比 more。'),
q('28. This trend is growing ____ China is developing…',['although','because','so that'],1,'后句解释原因。'),
q('29. The network now ____ about 48,000 km.',['connects','covers','compares'],1,'cover 表示覆盖里程。')
 ,q('30. many travelers, ____ elderly ones',['especially','besides','except'],0,'特别是老年人。')
],[q('We have ____ homework this week.',['fewer','less','few'],1,'homework 不可数。')]),
homework('cycling','An Unforgettable Cycling Journey',STAGE,'阅读理解','P8 · 31–34',[
 "My best holiday experience was two years ago. That summer, I decided to do something cool: cycling from Wuhan to Beijing with some friends from college. My parents were surprised at my idea, but soon they gave me all their support. With their help, I packed everything I needed and started the trip.",
 "The cycling took almost a month to complete. It was tiring but worthwhile. The first few days were the hardest. One afternoon, I faced a big challenge—my bicycle had a burst tire on a quiet country road. I felt worried and helpless. Luckily, a friendly local farmer noticed my problem. He not only helped me repair the tire but also invited me to his home for some water and fruit. This kindness touched me deeply and gave me the strength to continue.",
 "It took my breath away when I saw the beautiful mountains, forests, and rivers along the way. I also met a lot of nice people, and some of them gave me a lot of help during the trip. The most unforgettable moment came at the end. We got up before sunrise on the final day and cycled into Tian'anmen Square just as the sun was rising. When I finally stood there, I was so proud of myself. This trip taught me more than any textbook could—about kindness, not giving up, and the amazing beauty of my country."
], '记叙文：起因、困难与帮助、抵达与感悟。原卷 31–34 可见选择 B/A/C/B，与推导答案一致；不把这一表现外推为全部阅读能力。',[
word('worthwhile','A','adj.','值得的','tiring but worthwhile','a worthwhile trip','worth doing；worthwhile 作形容词','The effort was worthwhile.'),
word('challenge','S','n./v.','挑战','faced a big challenge','face a challenge','difficulty 指困难','We faced a new challenge.'),
word('helpless','A','adj.','无助的','worried and helpless','feel helpless','helpful 有帮助的','He felt helpless when lost.'),
word('repair','S','v.','修理','repair the tire','repair a bike','fix 更口语','He repaired my bike.'),
word('strength','A','n.','力量','strength to continue','give sb strength','strong 是形容词','Her words gave me strength.')
],[sent('He not only helped me repair the tire but also invited me to his home.','not only … but also 连接并列谓语','他不仅帮我修轮胎，还邀请我去他家。','两部分保持平行结构。'),sent('It took my breath away when I saw the beautiful mountains, forests, and rivers along the way.','take one’s breath away；when 时间状语从句','沿途美景让我惊叹。','固定搭配 take sb’s breath away。')],[
q('31. How long did the cycling trip take?',['About two weeks.','About one month.','About two months.'],1,'almost a month。'),
q('32. Who helped the writer when his bicycle had a problem?',['A local farmer.','His friends.','His parents.'],0,'第二段。'),
q('33. What can we infer from the passage?',['The writer will never go cycling again.','The writer’s parents didn’t agree with his plan at first.','The writer enjoyed his body and mind during the journey.'],2,'艰辛但有体力与精神收获；surprised 不等于反对。'),
q('34. Which is the best title?',['The Beauty of China’s Countryside','An Unforgettable Cycling Journey','Planning a Perfect Holiday Trip'],1,'标题覆盖旅行全过程。')
],[q('The fireworks took my ____ away.',['wing','breath','dream'],1,'固定搭配，阶段卷第17题。')]),
homework('festival','Going Home for the Mid-Autumn Festival',STAGE,'短文填空','P8 · 35–44',[
 "The Mid-Autumn Festival is a special time for family reunions in China. This year, my parents and I took a train to my dad's hometown. We went back to celebrate the Mid-Autumn Festival with my big family. In the morning, I helped my parents clean the house and decorate it with colorful lanterns. At night, we had a big dinner together. The table was full of my favourite food, especially mooncakes. They were much more delicious than I expected. After dinner, we sat in the yard and enjoyed the bright full moon. The moonlight was so soft and beautiful. My grandparents told us some stories about the Mid-Autumn Festival, like the legend of Chang'e flying to the moon.",
 "It was a fantastic experience. I felt so happy and warm being with my family. “East or west, home is best.” The Mid-Autumn Festival is not just a festival, but a time to feel family love and learn traditional culture."
], '填空还原：35 took，36 to celebrate，37 clean，38 colorful/colourful，39 especially，40 delicious，41 After，42 us，43 fantastic，44 best。关注卷面 35–37、39–40、43 的词形/词性错题。',[
word('celebrate','S','v.','庆祝','to celebrate the festival','celebrate a festival','celebration 是名词；此处不定式表示目的','We went home to celebrate.'),
word('decorate','A','v.','装饰','decorate it with lanterns','decorate A with B','decoration 是名词','We decorated the room with flowers.'),
word('especially','S','adv.','尤其','especially mooncakes','especially + 名词','especial 为形容词','I love desserts, especially cakes.'),
word('delicious','S','adj.','美味的','more delicious','taste delicious','多音节用 more','The food was delicious.'),
word('fantastic','A','adj.','极好的','a fantastic experience','fantastic news','fantastically 是副词','It was a fantastic trip.')
],[sent('We went back to celebrate the Mid-Autumn Festival with my big family.','went back + to do 表目的','我们回家和大家庭一起庆祝中秋节。','目的不定式。'),sent('I helped my parents clean the house and decorate it with colorful lanterns.','help sb (to) do；clean 与 decorate 并列','我帮父母打扫房屋并用彩灯装饰。','help 后动词用原形或 to do。'),sent('They were much more delicious than I expected.','much + 比较级；than 从句','它们比我预期的美味多了。','much 修饰比较级。')],[
q('35. This year, my parents and I ____ a train.',['take','took','taking'],1,'上下文叙述过去。'),
q('36. We went back ____ the festival.',['celebrated','celebrating','to celebrate'],2,'回去的目的。'),
q('37. I helped my parents ____ the house.',['clean','cleaned','cleaning'],0,'help sb do。'),
q('38. decorate it with ____ lanterns',['colour','colourful','colourfully'],1,'形容词修饰名词。'),
q('39. my favourite food, ____ mooncakes',['delicious','especially','fantastic'],1,'尤其，副词。'),
q('40. much more ____ than I expected',['delicious','especially','best'],0,'much more + 多音节形容词。'),
q('41. ____ dinner, we sat in the yard.',['After','But','We'],0,'晚饭后。'),
q('42. My grandparents told ____ some stories',['we','our','us'],2,'动词后宾格。'),
q('43. It was a(n) ____ experience.',['especially','fantastic','best'],1,'形容词修饰 experience。')
 ,q('44. East or west, home is ____.',['good','better','best'],2,'固定谚语。')
],[q('He went to the shop ____ some milk.',['buy','to buy','bought'],1,'不定式表示目的。')])
];
