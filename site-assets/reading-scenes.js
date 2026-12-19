// Unseen contexts for the reading-linked senses. The first option is the key.
// The second is the specific misconception discussed in trap.
(() => {
  'use strict';
  const scene = (text, options, clue, hint, why, trap) => ({
    type:'transfer', text, options:options.split('|'), clue, hint, why, trap
  });
  window.PathlessReadingScenes = {
    'spare-extra': scene(
      'The animal hospital has one {spare} cage. The nurses keep it empty in case another injured fox arrives.',
      'free for use if needed|too small for an animal|waiting to be repaired|reserved for a fox already there',
      'in case another injured fox arrives',
      '笼子空着，是因为已经无法使用，还是为了应付未来的情况？',
      'in case 引出可能发生的事。护士特意留出一个空笼子，便于随时接收受伤的狐狸。',
      '空着的笼子未必尺寸不合适。护士打算把下一只受伤的狐狸安置在里面。'),

    'spare-give': scene(
      'Our kitchen is short of helpers. The café next door can {spare} one cook for the lunch rush, but she must be back there by two.',
      'let a cook work with us for a while|keep a cook free of all duties|hire another cook for the café|let a cook leave work for the day',
      'she must be back there by two',
      '想想厨师在午餐高峰时会在哪里，下午两点前又要回到哪里。',
      '隔壁咖啡馆能临时抽调一名厨师来帮忙。她两点前要回原岗位，说明这里的 spare 是匀出人手。',
      'spare someone the trouble 可以表示替人省去麻烦。这里要把厨师临时借给另一家厨房，她仍然要工作。'),

    'claim-statement': scene(
      'Eli made an unusual {claim}: he could solve the maze with his eyes closed. The judges asked him to try so they could see whether he was right.',
      'something Eli said he could do|a skill the judges had confirmed|a prize Eli thought he deserved|an instruction to close the eyes',
      'see whether he was right',
      '把 Eli 说过的话和裁判亲眼看到的事分开。',
      'Eli 自称能闭眼走出迷宫。claim 指他提出的说法，裁判接下来才要验证。',
      '裁判让他试一试，说明他们还在等证据。题中尚未交代他有没有做到。'),

    'order-request': scene(
      'I asked a potter to make six blue bowls for me. Before she touched the clay, she read my {order} back to me to check the colour and number.',
      'my request for particular goods|my list of steps for shaping clay|my payment for completed work|my opinion of the finished bowls',
      'check the colour and number',
      '陶艺师复述的是制作工艺，还是顾客想买的东西？',
      '六只、蓝色、碗是顾客提出的订货要求。read my order back 表示把订单内容复述给我核对。',
      '制作步骤也可以按顺序排列。这里核对的是碗的颜色和数量，顾客没有指定如何处理陶土。'),

    'order-sequence': scene(
      'Jo knew every dance move but did them in the wrong {order}. She jumped before she turned, although the turn should come first.',
      'the sequence of the moves|the speed of the dance|the instruction from the coach|the position of the dancers on stage',
      'the turn should come first',
      '动作本身都做对了，哪两个动作之间的关系出了错？',
      '本该先转身再跳，Jo 却先跳再转身。before 和 first 把问题定位在动作的先后顺序上。',
      '两个动作即使都做得很慢，也可能把先后颠倒。文中没有说动作过快或过慢。'),

    'fund-support': scene(
      'A local bank agreed to {fund} the free concert. It paid the hall rental fee and the musicians’ wages without asking for the money back.',
      'pay the costs of the event|lend money that must be repaid|decide which songs to play|collect money from the audience',
      'without asking for the money back',
      '银行付了哪些费用？主办方以后还需要偿还吗？',
      '银行承担了场租和乐手工资，资助了这场免费音乐会。fund 作动词可以接获得经费支持的活动。',
      '银行也可以提供贷款，但本次明确无须还钱。词义要结合这笔钱实际怎么用来判断。'),

    'offer-propose': scene(
      'I stopped to {offer} a cyclist a lift when I saw his broken bike. He thanked me but chose to wait for his sister.',
      'say I was willing to give him a ride|take him to his destination|ask him to drive me somewhere|agree to fix his bicycle',
      'chose to wait for his sister',
      '先分清谁想帮助谁，再看对方是否接受了帮助。',
      '我看到自行车坏了，便主动提出载他一程。offer someone a lift 表示愿意让对方搭车。',
      '骑车人最后决定等姐姐或妹妹。提出帮助与实际把人送到目的地是两件事。'),

    'responsible-cause': scene(
      'The town clock lost five minutes every night. A loose gear was {responsible} for the delay. Once it was tightened, the clock kept perfect time.',
      'the cause of the delay|in charge of measuring the delay|a warning that the clock was slow|damaged by the clock running slowly',
      'Once it was tightened, the clock kept perfect time',
      '比较修理前后的走时情况，留意哪一个部件发生了变化。',
      '松动的齿轮被拧紧后，时钟恢复准确。be responsible for 在这里指出了走时变慢的原因。',
      'be responsible for 也能引出职责。这里强调修好齿轮后问题随之消失，齿轮并没有承担测量误差的任务。'),

    'breakdown-details': scene(
      'The wildlife report counted 80 birds in the wetland. A {breakdown} by species showed 50 ducks, 20 geese and 10 herons.',
      'a summary of the numbers in each group|a fall in the total bird population|a failure of the counting equipment|a list of places where birds were seen',
      '50 ducks, 20 geese and 10 herons',
      '把三个数字加起来，看看它们和前面的 80 有什么关系。',
      '三组数字相加正好等于总数。a breakdown by species 表示把总数按物种拆开列出的明细。',
      '五十、二十和十对应不同物种，并非三个时间点的总数，所以不能据此说鸟的数量在下降。'),

    'issue-problem': scene(
      'The magazine was ready to print, but one {issue} remained. A photographer had refused permission to use the cover image, so we needed a new photo.',
      'a difficulty that needed solving|a single edition of the magazine|a picture ready to print|a suggestion for a future article',
      'refused permission to use the cover image',
      '注意 but 后面的转折。编辑们在印刷前还要处理什么？',
      '摄影师拒绝授权使用封面图片，编辑必须换图。issue 在这里指妨碍印刷的实际问题。',
      'magazine 容易让人联想到杂志的某一期。下一句却在解释必须换掉封面照片的原因。'),

    'necessary-essential': scene(
      'The ski club recommends warm gloves, but a helmet is {necessary}. Without one, you cannot join the race.',
      'required in order to take part|a good idea but optional|available to borrow on the day|the only thing a skier needs',
      'Without one, you cannot join the race',
      '对比忘带手套和忘带头盔可能产生的不同结果。',
      '没有头盔就无法参赛，说明头盔是参赛的必要条件。necessary 在这里表示必不可少的。',
      '文中用 recommends 来建议戴保暖手套。头盔的要求更严格，缺少它会直接失去参赛资格。'),

    'responsibility-duty': scene(
      'Before each show, it is my {responsibility} to test every microphone. If I am away, the stage manager must assign the job to someone else.',
      'a task I am expected to do|the blame I deserve for a fault|a skill I hope to learn|a choice I make for the audience',
      'assign the job to someone else',
      '如果说话的人不在场，舞台监督要把什么交给别人？',
      '每场演出前检查话筒是一项固定工作。原来负责的人缺席时，必须另派人接手。',
      'take responsibility for a mistake 可以指承担过错。这里的检查发生在演出前，文中没有说谁犯了错。')
  };
})();
