// Original practice scenes. Each ID stands for one sense, even for words
// with identical spellings. Choice 0 is the key and choice 1 is the specific
// misconception explained by trap. Shuffle a copy at presentation time.
window.PathlessTransferBank = [];
(function (bank) {
  const add = (id, word, level, pos, def, zh, phrase, guide, ...items) => {
    const types = ['context', 'collocation', 'transfer'];
    const questions = items.map(([text, choices, clue, hint, why, trap], i) =>
      ({ type: types[i], text, options: choices.split('|'), hint, why, clue, trap }));
    bank.push({ id, word, level, pos, def, zh, phrase, guide, questions });
  };

  add('charge-fee', 'charge', 1, 'verb', 'ask someone to pay', '收费', 'charge someone for something',
    '把收费人、付款人和服务分别圈出来，再用 pay 从付款人的角度改写。',
    ['You can watch the game for free, but the club will {charge} you $3 if you want a seat.',
      'ask you for money|give you money back|save a place for you|let you in early', '$3 if you want a seat',
      '比较站着看球和要一个座位的条件。', 'but 后面的座位有标价，俱乐部要向你收三美元。', '退款通常要先付过钱。这里的三美元是取得座位的条件。'],
    ['The bakery will charge us extra ___ writing a name on the cake.',
      'for|to|of|onto', 'writing a name',
      '空格后面的动作是额外付费的项目。', 'charge someone extra for doing something 表示因提供某项服务而加收费用。', '用 to 表目的时后面应接动词原形，题里给的是 writing。'],
    ['When the bus company began to {charge} passengers a dollar per trip, some students started walking to school.',
      'make riders pay a fare|offer riders a discount|check tickets at the door|put power into a battery', 'a dollar per trip',
      '看每次乘车都发生了什么。', '每次乘车都要付一美元，学生改为步行可以省下车费。', '降价要有原价作比较。句中只交代了按次收取的金额。']);

  add('maintain-level', 'maintain', 2, 'verb', 'keep at the same level', '维持', 'maintain a steady pace',
    '画出一条保持水平的折线，再为它配一句含 maintain 的解说。',
    ['The DJ turned the music down whenever it got too loud. She wanted to {maintain} a comfortable volume all evening.',
      'keep the sound at a suitable level|make the sound softer each minute|check how far the music travels|make each song last longer', 'a comfortable volume all evening',
      '调低音量只是一次操作。想想整晚的目标。', '音量过大时才调低，目的是让声音一直处于舒适的水平。', '持续调低会越来越轻。whenever 表明只有音量过大时才调整。'],
    ['The ferry must maintain a steady ___ of 12 knots to reach the island on time.',
      'speed|distance|height|weight', '12 knots',
      'knots 表示船每小时航行多少海里。', '节是航速单位，所以用 maintain a steady speed 表示保持稳定速度。', 'distance 可以用海里表示，但 knots 指每小时航行的海里数。'],
    ['A bakery lost one oven. By adding a night shift it managed to {maintain} output at 800 loaves a day, exactly as before.',
      'keep production unchanged|raise daily production|calculate production costs|repair the remaining oven', 'exactly as before',
      '先看每天的面包数量和原来有什么不同。', '烤箱减少、工时增加，最终每天的产量依然是八百条。', '加夜班可能让人想到增产，但数字和过去完全相同。']);

  add('attention-focus', 'attention', 1, 'noun', 'careful listening or watching', '专注，注意力', 'pay attention to',
    '找出需要集中注意的对象，再练习把 to 后的名词换成一个动名词短语。',
    ['“I need your full {attention} for ten seconds,” said Mia. “Please put down your phones and watch my hands.”',
      'complete focus|warm approval|a quick answer|a helping hand', 'watch my hands',
      'Mia 希望大家把目光放在哪里？', '放下手机、看她的手，两个指令都在要求大家集中注意力。', 'approval 表示赞同。Mia 只要求大家看清动作。'],
    ['Please pay particular attention ___ the minus sign before the second number.',
      'to|at|for|with', 'the minus sign',
      'particular 用来加强语气，试着先把它拿掉。', 'pay particular attention to 的 to 引出要留意的对象，这里是负号。', 'look at 也能引出观察对象，但 pay attention 这个搭配使用 to。'],
    ['Two screens competed for my {attention}. Each time a new message appeared on my phone, I missed part of the film.',
      'what I was focusing on|how much I liked the film|how much time I had left|what I remembered from yesterday', 'I missed part of the film',
      '一来消息，看电影时会发生什么？', '新消息把注意力从电影上引开，导致漏看了情节。', '喜欢电影也可能会分心。句中描述的是注意力转移。']);

  add('charge-power', 'charge', 1, 'verb', 'put electrical energy into a battery', '给电池充电', 'charge a battery',
    '给 charge 后分别接上 a phone 和 a customer，比较宾语如何改变词义。',
    ['My watch is at 2%. I need to {charge} it before I can track the whole walk.',
      'put energy into its battery|check how much power is left|pay a fee to use it|reset the time on it', 'at 2%',
      '想想手表需要什么才能坚持走完全程。', '电量只剩百分之二，出发前需要给电池补充电能。', '电量已经显示出来了，单看数字无法让手表运行更久。'],
    ['How long does it take to charge this battery ___ 10% to 80%?',
      'from|between|above|by', '10% to 80%',
      '留意连接起点和终点的第二个介词。', 'charge a battery from 10% to 80% 表示把电池电量从百分之十充到百分之八十。', 'between 通常与 and 搭配。这里已有 to，表示电量从一个值升到另一个值。'],
    ['During the day, solar panels {charge} a battery. After sunset, that battery powers the streetlight.',
      'store energy in the battery|take energy out of the battery|count the hours of daylight|set a price for electricity', 'After sunset',
      '白天和夜晚，电能流动的方向是否一样？', '白天太阳能板给电池充电，入夜后电池再给路灯供电。', '取出电能发生在夜间路灯亮起时。题目问的是白天的动作。']);

  add('consider-choice', 'consider', 1, 'verb', 'think carefully about a possible choice', '考虑，权衡', 'consider doing something',
    '让学生说出两个可选方案，再用 consider 说明仍在权衡的决定。',
    ['“Would you join our band?” “I’ll {consider} it. Can I see the practice schedule before I give you an answer?”',
      'think it over|agree to it|turn it down|tell others about it', 'before I give you an answer',
      '说话的人已经答应加入了吗？', '还要先看排练时间，说明答复之前需要权衡。', '愿意看时间表说明有兴趣，还不能把它当作已经答应。'],
    ['If the rent rises again, we may consider ___ a flat with another student.',
      'sharing|to share|shared|share', 'a flat with another student',
      '空格表示正在考虑采取的行动。', 'consider 后面接动名词，consider sharing a flat 表示考虑合租。', 'decide to share 表示决定合租，换成 consider 后要用 sharing。'],
    ['The school board will {consider} a longer lunch break next week. Members will discuss the costs before voting.',
      'weigh a proposal|approve a change|announce a result|cancel a meeting', 'before voting',
      '讨论成本和投票，哪一步先发生？', '在投票前讨论费用，说明延长午休仍然只是一个待评估的方案。', '批准需要表决结果。题中投票尚未发生。']);

  add('require-condition', 'require', 2, 'verb', 'make something a condition that must be met', '要求，规定', 'require someone to do something',
    '比较 We recommend 和 We require 两则通知，让学生解释不照做会有什么后果。',
    ['Some pools {require} a swimming cap. If you forget yours, you cannot get into the water.',
      'insist that you wear one|suggest that you wear one|lend you one for free|sell you a new one', 'cannot get into the water',
      '没有泳帽的人还能不能下水？', '缺少泳帽就不能下水，泳帽是硬性条件。', '建议允许你自行决定，题里没有给这种选择。'],
    ['The league rules require every team ___ two goalkeepers on its official list.',
      'to name|naming|names|named', 'every team',
      '先找到规定对谁提出要求。', 'require someone to do something 表示要求某人做某事。这里每支队都必须列出两名门将。', 'require 后面已经有动作的执行者 every team，接下来的动作应写成 to name。'],
    ['These art grants {require} a public exhibition. Artists who keep their work private must return the money.',
      'make a public show compulsory|provide money for an optional show|give a prize for the best show|limit the size of the audience', 'must return the money',
      '哪种行为会让艺术家失去资助？', '不公开展出就要退钱，展出是保留资助的条件。', '资助确实涉及钱，但 optional 表示可自行选择，与必须退款冲突。']);

  add('scarce-supply', 'scarce', 2, 'adjective', 'available in smaller quantities than people need', '稀缺的，供应不足的', 'become scarce',
    '分别改变供给和需求的数字，让学生判断什么情况下资源会变得 scarce。',
    ['Pencils were {scarce} during the test. Six children had to share a single one.',
      'too few to go around|too expensive to buy|too short to hold|too hard to sharpen', 'share a single one',
      '把需要铅笔的人数和可用的铅笔数放在一起看。', '六个人共用一支，现有数量无法满足大家同时使用的需要。', '价格高可能造成短缺，但题中完全没有提到价格。'],
    ['As more people moved into town, housing became ___ scarce. Even the waiting list doubled in length.',
      'increasingly|increasing|increase|increases', 'doubled in length',
      'scarce 已经是形容词。哪个词能修饰它，表达程度的变化？', 'increasingly scarce 表示越来越紧缺，等候名单变长提供了线索。', 'increasing 可以修饰名词，如 increasing demand，这里要修饰形容词 scarce。'],
    ['At the island clinic, staff time is {scarce}. There are sixty hours of work to do today, but the two nurses can each work only eight hours.',
      'insufficient for the workload|valuable because of high wages|available whenever needed|divided equally between workers', 'sixty hours of work',
      '比较需要的总工时和两人能提供的工时。', '六十小时的工作只有十六个工时来做，时间也是可能短缺的资源。', '人手少可能使工资上升，但文中比较的是可用时间和工作量。']);

  add('allocate-resource', 'allocate', 3, 'verb', 'set aside part of a resource for a particular purpose', '分配，划拨', 'allocate resources to a project',
    '用十枚代币分给三个项目，要求学生说明每项分到了多少以及放弃了什么。',
    ['There are twelve slices of pizza. Let’s {allocate} two to each player before anyone takes more.',
      'reserve a share for each person|work out how many slices are left|ask who ordered the food|collect slices from each person', 'two to each player',
      '找出每名队员在分配中会得到什么。', '每人先留两块，比单纯数一数多了指定份额的步骤。', '算剩余量需要知道已经拿走多少。这里是在决定每人应得多少。'],
    ['The principal will allocate three classrooms ___ the music department and two to the drama department.',
      'to|between|onto|by', 'two to the drama department',
      '后半句的结构与前半句平行。', 'allocate something to someone 表示把资源分给某人或某个部门。后半句省略了 classrooms。', 'between 通常把多个接受者一起列出来，这里每个部门都单独对应一个数量。'],
    ['The computer can {allocate} more memory to the video editor when it runs slowly. Other programs then have less memory available.',
      'assign part of a shared supply|increase the total supply|measure the amount already used|erase the contents of a file', 'Other programs then have less',
      '视频软件获得更多以后，其他程序有什么变化？', '其他程序可用的内存减少，说明电脑重新分配了有限的内存。', '假如总容量直接增加，其他程序就未必会分得更少。这里说的是用途之间的调配。']);

  add('borrow-return', 'borrow', 1, 'verb', 'use something that belongs to someone else and give it back', '借入', 'borrow something from someone',
    '把同一次借用分别从主人和使用者的视角说一遍，练习 lend 和 borrow 的方向。',
    ['“Can I {borrow} your guitar for one song?” Leo asked. “You can have it back for the next one.”',
      'use it and then return it|let you use mine for a while|buy it from you today|teach you how to play it', 'You can have it back',
      '演奏结束后，吉他要回到谁手里？', 'your guitar 指吉他属于对方。Leo 要暂时借来弹一首歌，再归还。', '让别人用自己的东西是 lend，这里的 Leo 是想使用别人吉他的人。'],
    ['Our neighbours have two tents. We can borrow one ___ them for the weekend.',
      'from|to|onto|into', 'Our neighbours have two tents',
      '空格后面是帐篷的主人。', 'one 指前句的一顶帐篷，them 指邻居，borrow one from them 表示向他们借一顶。', 'lend a tent to someone 表示借出。这里是我们向邻居借入。'],
    ['The city plans to {borrow} money to build a bridge. It will pay the bank back over twenty years.',
      'take out a loan|receive a gift|offer a loan|set money aside', 'pay the bank back',
      '注意这笔钱在未来二十年里的去向。', '政府先拿到钱，之后要还给银行。take out a loan 就是取得贷款。', '收到赠款一般不用偿还。pay the bank back 说明这笔款项需要归还。']);

  add('avoid-steer-clear', 'avoid', 1, 'verb', 'take action to stay away from something', '避开，避免', 'avoid doing something',
    '用避开暴雨和阻止漏水两个场景，分别练习 avoid 和 prevent。',
    ['We left the beach early to {avoid} the storm. We were already home when the rain began.',
      'stay out of its path|stop it from happening|find out when it would end|watch it from the beach', 'already home',
      '人已经回家了，暴雨还会来吗？', '他们提前回家，成功躲开了暴雨。', '阻止风暴发生意味着它根本不会来，但下句说雨已经开始了。'],
    ['Keep a copy of each drawing to avoid ___ all your work if the tablet breaks.',
      'losing|to lose|lose|lost', 'all your work',
      '先找出想要避免的动作，再考虑 avoid 后用哪种形式。', 'avoid 后用动名词。备份能避免平板损坏时丢失全部作品。', 'to avoid 表目的，其中的 to 已经和 avoid 组成不定式。avoid 后另接 losing。'],
    ['The robot uses a map to {avoid} wet paint. Its wheels go around each fresh stripe without touching it.',
      'keep clear of a surface|remove a mark from a surface|put a fresh layer on a surface|test the colour of a surface', 'without touching it',
      '注意轮子和新油漆之间有没有接触。', '机器人的路线绕开了刚刷过的油漆，轮子始终没有接触它。', '机器人没有碰到油漆，所以这里讲的是绕开，油漆还留在原处。']);

  add('infer-clues', 'infer', 2, 'verb', 'reach a conclusion using clues', '根据线索推断', 'infer something from evidence',
    '请学生把直接读到的信息和由此推出来的结论分成两列，最后说出另一种可能。',
    ['The story never tells us that Jin is nervous. We can {infer} it because he checks the clock six times in a minute.',
      'work it out from his behaviour|find it stated in the story|make him feel that way|dismiss it as impossible', 'checks the clock six times',
      '找找作者写出的是情绪本身，还是能表现情绪的动作。', '反复看表是明写的动作，紧张是读者根据动作作出的判断。', '开头的 never tells us 明确表示故事没有直接说出他的感受。'],
    ['We can infer ___ the empty desks that several pupils were away when the photo was taken.',
      'from|of|towards|at', 'the empty desks',
      '照片里的空桌是推断所依据的线索。', 'infer something from evidence 中，from 后面给出推断的依据。', 'of 可以出现在 a photo of the class 这样的名词结构中，这里要用 from 连接 infer 和推断依据。'],
    ['The lake has no written history. Scientists {infer} that it was once much deeper by studying marks high on the surrounding rocks.',
      'draw a conclusion from physical traces|prove a claim with written records|measure the current depth directly|predict the depth of a future lake', 'marks high on the surrounding rocks',
      '研究人员能直接看到过去的湖面吗？', '岩石高处的痕迹是今天可观察的证据。科学家由此推测过去的水位。', '第一句已说明没有文字记载，推断的依据来自岩石。']);

  add('distinguish-difference', 'distinguish', 2, 'verb', 'recognize how two things differ', '辨别，区分', 'distinguish A from B',
    '让学生说出两个相似事物之间一处可观察的差异，再说明这条线索如何帮助判断。',
    ['Both soups are orange, but one tastes of ginger. Even with my eyes closed I can {distinguish} them.',
      'tell which is which|notice that both are orange|mix them into one dish|make them taste the same', 'one tastes of ginger',
      '闭上眼睛后，还有哪种感官能提供线索？', '只有一种汤有姜味，所以即便不看颜色也能分清两种汤。', '共同的颜色无法帮助区分，闭上眼睛也看不到它。'],
    ['A small blue stamp helps buyers distinguish an original print ___ a copy.',
      'from|between|for|into', 'an original print',
      '第一个要区分的对象已经紧跟在动词后面了。', 'distinguish A from B 可以直接接第一个对象，再用 from 引出第二个。', '另一种结构是 distinguish between A and B，between 会放在两个对象之前。'],
    ['In a debate, readers must {distinguish} facts from opinions. One can be checked against records, while the other expresses a personal view.',
      'recognize the difference between them|decide which opinion is popular|collect arguments on both sides|turn personal views into facts', 'while the other expresses a personal view',
      'while 前后给出了两类信息各自的特点。', '能否用记录核实、是否表达个人看法，是区分事实与意见的依据。', '流行程度与内容属于事实还是个人判断无关。']);

  add('reluctant-hesitant', 'reluctant', 2, 'adjective', 'hesitant because you would prefer not to do something', '不情愿的', 'be reluctant to do something',
    '比较不愿意做和做不到的差别，再让学生写一个人犹豫后仍然同意的场景。',
    ['I knew every line of the play, but I was {reluctant} to take the lead. I preferred a smaller part.',
      'not keen to do it|unable to learn the lines|not allowed to do it|determined to win the role', 'I preferred a smaller part',
      '说话人对自己想演的角色有什么偏好？', '更喜欢小角色说明不太想演主角。即使熟悉全部台词，也可能有这种偏好。', '开头说每句台词都会，困难出在意愿上。'],
    ['After losing her favourite pen, Hana was reluctant ___ anyone else use her new one.',
      'to let|letting|to letting|let', 'anyone else use',
      '空格后的 use 是原形。先想一想 let 在这里如何接到 reluctant 后面。', 'be reluctant to let someone do something 表示不太愿意让别人做某事。', '指明不情愿做的事时，reluctant 后接 to 加动词原形。'],
    ['The factory could afford new machines, yet its owners were {reluctant} to buy them. They worried that orders might fall.',
      'hesitant about the purchase|short of money for the purchase|certain the order had arrived|eager to expand production', 'They worried that orders might fall',
      '比较资金条件和老板对未来的判断。', '资金够用，但对订单减少的担心让老板犹豫要不要买设备。', 'could afford 说明买得起。影响意愿的是对未来订单的担忧。']);

  add('preserve-protect', 'preserve', 2, 'verb', 'keep something from being lost or damaged', '保存，保护', 'preserve something for the future',
    '比较保存实物和保留文化两种情境，让学生分别找出可能造成损失的因素。',
    ['Grandpa taught us to {preserve} strawberries by turning them into jam. We could still enjoy them months later.',
      'keep them from spoiling|keep them in their original shape|pick them before they ripen|sell them at a higher price', 'months later',
      '做成果酱后，草莓可以保存多久？', '能在几个月后继续食用，说明加工延长了草莓的保存时间。', '草莓已经做成果酱，外形发生了变化。保留下来的是可供食用的果实。'],
    ['The new park will preserve this stretch of forest ___ future generations to enjoy.',
      'for|to|by|of', 'future generations to enjoy',
      '想想后面的人是受益者，还是动作发生的方向。', 'for future generations to enjoy 表示为了让后人也能欣赏这片森林。', '这里的 future generations 是 enjoy 的逻辑主语，引出它要用 for。'],
    ['Only four people still speak the island language. They record conversations to {preserve} it even after the last speaker is gone.',
      'keep the language from disappearing|prevent the language from ever changing|replace local words with foreign ones|count how many people live there', 'after the last speaker is gone',
      '想想当没有人再说这种语言时，录音还可以留下什么。', '录音能把发音和对话方式传下去，减少语言彻底失传的风险。', '留存今天的说法无法阻止语言改变。录音的作用是避免完全遗失。']);

  add('attribute-cause', 'attribute', 3, 'verb', 'identify something as a cause of a result', '把某结果归因于某原因', 'attribute a result to a cause',
    '请学生给结果和原因画框，再把 attribute A to B 改写成 B led to A，讨论还可能有什么解释。',
    ['The gardeners {attribute} this year’s larger apples to the extra rain. In their view, the extra water helped the fruit grow.',
      'see the rain as the reason|see the rain as the result|deny that the fruit grew larger|measure how much rain fell', 'the extra water helped the fruit grow',
      '下句说，哪件事情带来了另一件事情？', '园丁认为额外的雨水促使苹果长得更大，雨量增加是他们提出的原因。', '把雨量增加看作结果会颠倒因果关系。苹果长大是待解释的现象。'],
    ['Many readers attribute the novel’s success ___ its unusually honest narrator.',
      'to|for|with|as', 'the novel’s success',
      '先找出结果，再看哪部分给出原因。', 'attribute success to something 表示把成功归功于某个原因，这里是叙述者异乎寻常的坦诚。', 'credit someone for something 也能谈功劳，但 attribute 后面先说结果，再用 to 引出原因。'],
    ['Shops on the old street lost customers just as a new mall opened. Can we {attribute} the decline to the mall, or did road repairs also play a part?',
      'explain the fall as an effect of the mall|show the two events happened together|calculate the size of the decline|predict when the mall will close', 'did road repairs also play a part',
      '留意说话人为什么还要提到道路施工。', '商场开业与客流下降时间相近。说话人追问商场是否造成下降，并考虑其他可能原因。', '事件同时发生已经在首句说明。后面的追问进一步讨论因果关系。']);

  add('verify-accuracy', 'verify', 2, 'verb', 'check whether a claim or detail is accurate', '核实，验证', 'verify a claim',
    '给学生一条未经核实的消息，让他分别提出一个能核实消息的行动和一个只会传播消息的行动。',
    ['A classmate said the concert had moved to Friday. I called the theatre to {verify} the date before buying a ticket.',
      'check that the date was right|ask for the date to be changed|tell others about the date|guess which date would be popular', 'called the theatre',
      '收到同学的消息以后，为什么还要联系剧院？', '剧院能确认演出日期。购票前打电话是为了检查消息是否准确。', '同学说日期已经变动。打电话的人想核实这条消息，没有提出改期。'],
    ['You can verify the ticket number ___ comparing it with the number in your email.',
      'by|to|of|onto', 'comparing it',
      '空格后面用动名词写出了具体的核实方法。', 'by comparing 表示通过比较来核实。把票号与邮件里的号码对照即可。', 'to 若用来引出目的，后面应接 compare 原形。这里的 comparing 描述方法。'],
    ['The research team asked another lab to {verify} its results. The second lab repeated the experiment with fresh samples.',
      'test whether the findings hold up|copy the figures into a new report|replace the old results with a theory|explain why the samples were chosen', 'repeated the experiment',
      '第二家实验室用了新样本，想知道什么？', '用新样本重复实验，可以独立检查原来的研究结果能否再次得到。', '抄录已有数字用不着做第二次实验，也无法独立检验结果。']);

  add('eligible-qualified', 'eligible', 3, 'adjective', 'meeting the conditions for participation', '符合条件的，有资格的', 'be eligible for something',
    '分别列出申请资格和最终录取条件，再描述一个符合资格但没有入选的人。',
    ['All local bands are {eligible} to enter the festival contest. The judges will pick just three to play on stage.',
      'allowed to compete|assured a place on stage|required to perform|paid to attend', 'pick just three',
      '留意参加评选和登台演出之间还有哪一步。', '本地乐队都具备参赛资格，真正登台的只有评委选出的三支。', '有机会参加比赛和保证登台是两件事，后者还要经过评选。'],
    ['Students who live more than five kilometres away are eligible ___ a free bus pass.',
      'for|to|of|from', 'a free bus pass',
      '看空格后面接的是名词短语还是动词。', 'be eligible for 后接可申请的物品或待遇。这里是免费公交卡。', 'to 后接动词可以说 eligible to receive a pass，这里直接接名词要用 for。'],
    ['A town lets residents vote on library hours after six months of residence. I moved here in January, so I was {eligible} to vote in August even though I chose not to.',
      'entitled to take part|recorded as having voted|expected to run the library|obliged to attend in person', 'even though I chose not to',
      '满足居住时长的条件后，是否一定要实际参与？', '到八月已经住满六个月，有权参加投票，即使本人选择放弃。', '满足资格并不能说明已经投票。结尾还特意提到本人放弃了投票。']);

  add('plausible-believable', 'plausible', 3, 'adjective', 'reasonable enough to be believed', '看似合理的，可信的', 'a plausible explanation',
    '给一个现象写两种合理解释，再指出需要什么额外证据才能分辨它们。',
    ['A loose cable seemed a {plausible} reason for the blank screen. We still needed to check behind the desk.',
      'reasonable enough to accept for now|confirmed beyond any doubt|too strange to take seriously|deliberately misleading', 'still needed to check',
      '留意书桌后面的检查已经做了没有。', '接线松动说得通，但还需要检查，暂时只能把它当作可信的解释。', 'confirmed 需要核实结果，题中那一步还没完成。'],
    ['The witness gave a plausible ___ for the missing hour, but the detective still had questions.',
      'explanation|explain|explained|explains', 'a plausible',
      '看冠词和形容词后还缺哪种词性。', 'a plausible explanation 表示一个说得通的解释。冠词 a 和形容词 plausible 后需要单数名词。', 'explain 是动词。这里要说证人给出了什么，应该用它的名词形式。'],
    ['A warmer spring is one {plausible} explanation for the birds arriving earlier. A change in their food supply could also explain the shift.',
      'consistent with what we know so far|the only possible cause|unrelated to the observed change|already ruled out by the evidence', 'could also explain the shift',
      '第二种解释对第一种解释的确定程度有什么影响？', '暖春可以解释鸟类早到，食物变化也可能解释。第一种说法合理，仍有待检验。', 'one 和 also 都表明还存在其他可能原因。']);

  add('contradict-conflict', 'contradict', 3, 'verb', 'state or show something incompatible with another claim', '与某说法相矛盾', 'contradict a claim',
    '请学生先找出两条信息里完全相同的时间和对象，再判断两种说法能不能同时成立。',
    ['“No one wore red in the final,” said Max. Yet three photos of that match {contradict} him. They all show the captain in a red shirt.',
      'show his statement is wrong|supply an extra detail that fits his claim|repeat his exact words|explain why he missed the match', 'the captain in a red shirt',
      '只要有一位球员穿红衣，Max 的话还能成立吗？', 'Max 说没有人穿红衣，照片里的队长就是一个反例。', '新细节若与原说法相容，可以补充它。红衣队长直接推翻了 no one。'],
    ['The two reports contradict ___ other on one point. One says the door was blue while the other says it was green.',
      'each|one|themselves|their', 'other on one point',
      '要表达两个报告彼此冲突，空格后已有 other。', 'contradict each other 表示相互矛盾，两份报告对同一扇门的颜色说法不同。', '另一种表达是 one another。空格后写的是 other，前面应配 each。'],
    ['The model predicts that every sample will sink. Two samples float. These observations {contradict} the prediction.',
      'are incompatible with it|leave it entirely untested|make it more precise|provide further support for it', 'Two samples float',
      '看预测中表示范围的 every。需要多少个反例才能推翻它？', '预测称所有样本都会下沉。只要有一个浮起，就与这个全称判断冲突。', '样本已经放进水里并观察到结果，所以预测已经受到了检验。']);

  add('maintain-claim', 'maintain', 3, 'verb', 'continue to say that something is true despite disagreement', '坚持认为，坚称', 'maintain that',
    '给出 maintain a steady pace 和 maintain that the pace was steady，观察名词和完整从句如何提示不同义项。',
    ['The referee awarded a goal, but both defenders still {maintain} that the ball never crossed the line.',
      'insist that their account is true|keep the score unchanged|admit that they were mistaken|ask for the game to restart', 'still',
      '读一读 that 后面的内容。防守队员表达的是谁的看法？', '裁判判进球后，两名后卫仍坚持球没有过线。maintain 后接的是他们坚持的说法。', '裁判已判进球，后卫只能表达意见。这里没有说他们能让比分保持不变。'],
    ['Despite the criticism, the writers maintain ___ the ending was a deliberate choice.',
      'that|whether|about|for', 'the ending was a deliberate choice',
      '看空格后的句子是在陈述一个观点，还是在提出疑问。', 'maintain that 加完整从句，说明作者坚持的观点，即结局是有意安排的。', 'whether 引出尚有疑问的两种可能。这里作者对自己的创作意图有明确主张。'],
    ['Some historians date the wall to the 1700s. Others {maintain} that it is a century older, citing a map that shows the wall in 1650.',
      'argue firmly for an earlier date|keep the ancient wall in good condition|agree on a single year of construction|claim the old map has been lost', 'a century older',
      '把两组历史学家的年代判断放在一起比较。', '另一组学者引用旧地图支持更早的年代。这里 maintain 表示坚持一种解释。', '修缮城墙可以说 maintain the wall。这里后面是 that 引出的观点，谈论的是年代。']);

  add('consider-judge', 'consider', 2, 'verb', 'regard someone or something in a particular way', '认为，把……视为', 'consider someone a friend',
    '比较 consider joining a club 和 consider the club a second home。请学生分别找出待决定的行动和已经形成的看法。',
    ['The neighbours have eaten dinner with us every Sunday for ten years. We {consider} them part of our family.',
      'see them as members of the family|think about inviting them for the first time|ask them to leave the neighbourhood|choose them to plan the next dinner', 'part of our family',
      'them 后面的名词短语说明我们如何看待邻居。', '相处多年后，我们把邻居当作家人。consider 后面既有对象，也有对对象的评价。', '已经共进晚餐十年，首次邀请早就发生了。这里的 consider 表示看法。'],
    ['Although she has no official title, all the players consider Lina ___ leader.',
      'their|them|theirs|they', 'leader',
      '空格后面紧跟一个表示身份的名词。', 'consider Lina their leader 表示把 Lina 视为他们的领袖。their 放在名词前表示所属关系。', 'them 可作宾语，但这里 consider 已有宾语 Lina，leader 前需要限定词。'],
    ['Many economists {consider} a baker’s oven a form of capital because it is equipment used to make other goods.',
      'classify it as a productive asset|debate whether to buy it|calculate its original price|recommend replacing it soon', 'a form of capital',
      '找出 oven 后面表示分类的名词短语。', '烤箱用于生产其他商品，所以经济学家把它归入资本这一类生产要素。', '考虑购买会说 consider buying an oven。句中的 a form of capital 表示分类。']);

  add('attribute-feature', 'attribute', 3, 'noun', 'a quality or feature of someone or something', '特征，属性', 'a key attribute of something',
    '让学生用同一个词说出耐心这个优点，再把成功归因于耐心。观察冠词和介词怎样提示词性。',
    ['Good coaches have many skills. For me, patience is their most valuable {attribute}.',
      'personal quality|public achievement|regular duty|professional award', 'patience',
      '想想耐心属于一个人的哪一类信息。', 'patience 是教练身上的一种品质，most valuable 后面的 attribute 在这里是名词。', 'achievement 指已经完成的成就。耐心描述一个人平时的特质。'],
    ['A useful attribute ___ this map is its ability to show hills in three dimensions.',
      'of|to|from|by', 'A useful attribute',
      '冠词 A 提示这里的 attribute 是名词。空格后指明谁拥有这个特点。', 'an attribute of something 表示某物的一项特征，立体展示山丘是这张地图的功能。', 'attribute A to B 是动词搭配，表示把 A 归因于 B。这里有冠词，使用名词结构。'],
    ['In our spreadsheet, each row represents a tree. Each column records one {attribute}, such as height or age.',
      'a characteristic of the tree|a reason why the tree grew|a row containing several trees|a name for the entire spreadsheet', 'height or age',
      '把每列中的内容和每行代表的对象联系起来。', '树高和树龄都是对一棵树的描述。在数据表里，一列可以记录一种属性。', '树高记录了树的状态，并没有解释它为什么长成这样。']);

  add('match-contest', 'match', 1, 'noun', 'a contest between players or teams', '比赛', 'play a match against a team',
    '先说出参赛双方和比分，再用 match 表示下一场比赛。对比 a good match for 的合适之意。',
    ['Our football {match} ended 2–2. Both teams scored in the final minute.',
      'a game between teams|a pair of similar things|a practice before a game|a meeting with a coach', 'ended 2–2',
      '留意数字表示什么，以及数字属于谁。', '两队有各自的进球数，2 比 2 是比赛结束时的比分。', '比分相同容易让人想到相配。但这里有比赛结束和进球两个动作。'],
    ['Our school will play a match ___ last year’s champions on Friday.',
      'against|opposite|among|across', 'last year’s champions',
      '后面提到的冠军是我们将要面对的对手。', 'play a match against a team 表示与某队进行比赛。', 'opposite 常说明空间上位于对面。表示比赛对手时用 against。'],
    ['In the chess tournament, one {match} lasted five hours. Neither player gave up, and the game finally ended in a draw.',
      'a contest between two players|a search for a suitable partner|an explanation of the rules|a break between rounds', 'ended in a draw',
      '从结局能否看出两个人之前在做什么？', 'draw 在棋赛中表示和棋。双方坚持了五小时，说明这里指一场对局。', '寻找合适对手属于赛前配对。下文已经交代了两人对弈的结果。']);

  add('match-correspond', 'match', 2, 'verb', 'be the same as something in a particular respect', '与……相符', 'match a description',
    '拿一份失物描述和两件相似物品，请学生逐项说明哪些细节相符，哪些不符。',
    ['The stripes on these two socks {match}. Both socks have one thick red line above two thin blue ones.',
      'follow the same pattern|compete for a prize|hide a small hole|fade in the wash', 'Both socks have one thick red line',
      '比较两只袜子上线条的颜色、粗细和顺序。', '线条排列一致，说明两只袜子的条纹相配。这里的 match 是动词。', '比赛这个意思常出现在 a match 中。此处的主语是两只袜子的条纹。'],
    ['These keys match the ___ of the lost set. Both have red tags and the number 17.',
      'description|direction|decision|delivery', 'red tags and the number 17',
      '红色标签和编号属于记录失物时的哪类信息？', 'match the description of 表示符合某物的描述。标签颜色和编号是可核对的特征。', 'direction 可以表示方向或指示。物品的可见特征属于 description。'],
    ['Our computer model predicted a rise of 3°C. The lab readings {match} that prediction exactly. The temperature went up by 3°C.',
      'agree with the forecast|cause the temperature to rise|replace the earlier forecast|challenge the result of the test', 'went up by 3°C',
      '把模型给出的数字与实验测出的数字逐一核对。', '预计升高三度，实际也升高三度。match 表示观测与预测一致。', '读数记录了温度变化，它本身并不会让温度升高。']);

})(window.PathlessTransferBank);
