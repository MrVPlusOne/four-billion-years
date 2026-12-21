import type { Episode } from "./types";
import { markup } from "./markup";

const { bet, sim, story, paper } = markup("zh");

// Hover notes.

export const ep7: Episode = {
  number: 7,
  title: "大合并",
  subtitle: "细胞里的发电站，怎么也有 DNA？",
  minutes: 45,

  opening: {
    title: "沙皇的骨头",
    html: `
<p>1918 年 7 月的一个夜里，俄国末代沙皇尼古拉二世一家七口，在叶卡捷琳堡一栋房子的地下室里被枪杀。尸体被拉到城外的树林里，毁坏后埋掉了。七十多年后，1991 年，人们从那片树林里挖出了九具残缺的骸骨。</p>
<p>英国和俄罗斯的研究者想拿骨头里的 DNA 跟在世的亲戚比一比。其中一位亲戚是英国女王的丈夫菲利普亲王。他的外祖母是沙皇皇后亚历山德拉的亲姐姐。</p>
<p>他们要比的这一小段 DNA，藏在细胞核外面的一种小颗粒里。</p>
${bet(
  "charles",
  "假如当时联系不上菲利普，换他儿子查尔斯来比这一段 DNA，行不行？",
  [
    { label: "能，儿子从父亲那里也能分到这一段", reply: "细胞核里的 DNA 确实有一半来自父亲。可这一段在核外面。" },
    { label: "不能，查尔斯的这一段来自母亲伊丽莎白二世", reply: "押中了。" },
    { label: "父子俩都不行，隔了几代早就对不上了", reply: "隔得越远，亲戚间共有的 DNA 通常越少。可这一小段能原样传好几代。" },
  ],
  `<p>不能。这些小颗粒叫线粒体。人身上的线粒体 DNA 通常只从母亲传给孩子。菲利普和皇后沿着母亲、外祖母一路往上找，能找到同一位祖先。查尔斯从母亲那边找，走的却是另一条路。</p>
${sim("motherline", "金线从母亲连到孩子。菲利普和阿列克谢都带着维多利亚女王的线粒体，却传不下去，查尔斯的来自母亲伊丽莎白二世。")}
<p>1994 年，研究者公布了结果。皇后和三个女儿遗骨里读出的这一段，和菲利普的完全吻合。许多细胞里有成百上千份线粒体 DNA，埋了七十多年，还有机会读到它。认出沙皇本人，靠的是他那边的母系亲属。同一座墓里还有四名随从，另两个孩子的遗骨后来才在附近找到。</p>
<p>父亲也带着线粒体，怎么没传下来？人的卵子里有几十万份线粒体 DNA。精子只有几十个线粒体，在精子成熟时，里面的 DNA 通常就丢了大半。牛身上还有一道关。受精后不久，卵细胞认出精子线粒体上的记号，把它们拆掉。</p>`,
)}
<p>拿一个肝细胞来说，细胞核外面有上千个线粒体，就是上一集那一座座小发电站。核里一套 DNA 有约 30 亿对字母，光是能造蛋白质的基因就有两万个左右。线粒体自带的那份 DNA 呢？只有 16569 对字母，37 个基因。</p>
<p>其中 24 个造的是帮着做蛋白质的 RNA。其余 13 个造的蛋白质全是第三集那块电池的零件，有的装在电子传递链的泵上，还有两个装在第二集那台小涡轮上。</p>
<p>一个细胞，怎么会在核外另存一份 DNA？再看它的形状，首尾相接，围成一个小圆环。</p>`,
  },

  acts: [
    {
      title: "不肯被消化的客人",
      html: `
<p>细菌靠核糖体造蛋白质。链霉素、庆大霉素这类抗生素能卡住这台机器。有些人只用过一个疗程，听力就再也没回来。一家人里，碰上这种事的还常常不止一个。</p>
<p>1991 年，研究者报告，在上海闸北区近五十万居民中，他们找到了 36 个这样的家族。</p>
${bet(
  "deaf",
  "为什么偏偏有些人对这类药格外敏感？",
  [
    { label: "他们对药物过敏", reply: "过敏确实会让人对药物反应剧烈。可为什么偏偏是母系的亲戚……" },
    { label: "他们的线粒体更像细菌", reply: "押中了。" },
    { label: "他们用的剂量太大", reply: "剂量太大确实伤耳朵。可这些人用的是普通剂量……" },
  ],
  `<p>线粒体也有自己的核糖体。有些人的这台机器，偏偏在药能卡住的地方更像细菌的。1993 年，研究者在几个家族里发现，线粒体 DNA 第 1555 位的一个字母变了，改的正是造核糖体那一小块的图纸，药也就更容易卡住它。</p>
<p>再看闸北那 36 张家谱。这种怕药的体质一代代传下来，走的正是开头那段 DNA 走的那条线。英国有一项调查，每五百个孩子里约有一个带着第 1555 位的变异，平时听力可以完全正常。</p>
<p>可药都停了，听力怎么还回不来？线粒体受损，内耳里感受声音的细胞也可能跟着死去，而人耳里这种细胞死了通常就不再长了。</p>`,
)}
<p>再看这桩怪事里的两条线索。线粒体带着自己的 DNA，造蛋白质的机器也和细胞里别处的不同。它究竟是从哪儿来的？</p>
<p>“线粒体原来是细菌”，这个想法早在二十世纪初就有人提过，一直被当作怪论。1967 年，美国生物学家马古利斯把它重新写成一篇长文。据她自己说，这篇文章被大约十五家期刊拒绝过，最后才登出来。</p>
<p>她摆出来的证据，今天读起来像一份侦探的清单：</p>
<ul>
<li><strong>它有自己的 DNA，</strong>一个小圆环，和细菌一样。</li>
<li><strong>它有自己的核糖体，</strong>就是造蛋白质的机器，而且长得更像细菌的，不像细胞其他地方的。</li>
<li><strong>它靠一分为二来繁殖，</strong>像细菌那样。细胞没法凭空造出一个线粒体，新的只能由旧的分裂出来。</li>
<li><strong>它有两层膜，</strong>和很多细菌一样。</li>
</ul>
<p><strong>你的肝细胞里，就住着一群细菌的后代。</strong></p>
<p>这些线索都是间接的。要查清线粒体的身世，得给它找亲戚。到了 1980 年代，人们开始逐个字母地比较不同生物核糖体 RNA 的序列，用它给生物排家谱。祖先那里变了一个字母，后代可能都带着这处改动。这样的改动一处处对下来，就能看出哪几家是近亲。线粒体的序列没有和动物、植物排在一起，而是落进了一支细菌中间，叫α-变形菌。今天这一支里有住在豆科植物根瘤里帮它固氮的细菌，也有引起斑疹伤寒、只能住在别的细胞里的立克次体。</p>
<p>二十亿年前，一家住进另一家的事，怎么会发生？海底的泥里藏着一条线索。</p>
${story(
  "养了十二年的微生物",
  `<p>2006 年，日本的一个研究小组从深海海底的泥里取样，想要培养里面一类叫古菌的微生物。它们长得极慢，不肯在实验室里单独生活。研究者一点点调整条件，前后花了十二年，才把它和一个伙伴一起稳定地养了出来，${paper("2020 年发表", "10.1038/s41586-019-1916-6", "Imachi et al., Nature 2020")}。它要两到三个多星期才分裂一次。</p>
<p>在显微镜下，这个古菌伸出许多又长又分叉的“触手”。它不是独自生活的：它分解食物时排出氢气，氢气积多了，它自己就干不下去；身边的伙伴正好靠吃氢气活着。氢气是反应的产物，积得越多，再分解同样多的食物能放出的能量就越少。伙伴把氢气吃掉，它就又有能量可赚了。它的基因组里，有一批以前以为只有真核细胞才有的基因。</p>
<p>研究者提出了一个猜想：二十亿年前那场合并，也许就是这样开始的。一个古菌和身边的细菌互相依赖，触手越缠越紧，最后把伙伴裹进了身体里。</p>`,
)}
${sim("merger", "今天的古菌和伙伴还可能传递甲酸，图里只算封闭水域中的氢气。远古细菌被裹进古菌体内的过程是一种猜想，距离、时间和速度都只作示意。")}
<p>这只是关于合并怎么发生的一种说法，细节还在争论。但有两件事已经很清楚：宿主是一个古菌，客人是一个α-变形菌。而且这件事大概只发生过一次。把各家的线粒体放到细菌的家谱上，它们都挤在同一根枝上。今天所有的动物、植物、真菌、变形虫，它们的线粒体都来自同一个祖先。少数几种没有线粒体的单细胞生物，身上也找得到它们曾经有过的痕迹。</p>
<p>细菌和古菌在地球上已经生活了十几亿年。合起伙来，怎么就有了肝细胞这样又大又复杂的细胞？</p>`,
    },
    {
      title: "一个基因能分到多少电",
      html: `
<p>想象一个细菌，外面裹着一层薄膜。第三集的泵和涡轮就嵌在这层膜上。现在让它长、宽、高都翻一倍，表面积变成四倍，体积却变成八倍。摊到每一小块体积上，电池只剩原来的一半。</p>
${bet(
  "giant",
  "2022 年，人们在加勒比海一片红树林的水里描述了已知最大的细菌，一个细胞长达两厘米，像一根睫毛，肉眼就看得见。这么大的一个细菌里，有多少份完整的基因组？",
  [
    { label: "一份，细菌都只有一份", reply: "普通的小细菌确实大多只有一份。可这个……" },
    { label: "一百份左右", reply: "一百份已经是普通细菌的一百倍了。可这个细胞比普通细菌长了上万倍……" },
    { label: "五十万份以上", reply: "押中了。" },
  ],
  `<p>超过五十万份。按${paper("测得的拷贝密度", "10.1126/science.abb3634", "Volland et al., Science 2022")}推算，一个两厘米长的细胞可有七十多万份基因组，分装在细胞边缘许许多多的小膜袋里。另一种大细菌，住在鱼肠子里，一个细胞里也有几万到十几万份。</p>
<p>它们都在做同一件事：沿着外皮，把整套“说明书”复制一遍又一遍，摆满全身。</p>
<p>为什么？一个流行的解释是，每一小块发电的膜附近，都得有几个基因随时调整零件的多少。离得太远，消息就来得太迟。第二集算过，蛋白质在细胞里乱走几十微米就要好几秒。偏偏这几个基因和几千个别的基因写在同一条长长的 DNA 上，抄起来通常就得整条抄。多一块电池，可能就得多养一整套基因。</p>
<p>真核细胞把电池搬进了身体里，分装在成百上千个线粒体上。整套“说明书”留在核里，每个线粒体只带一张写着几十个基因的“小抄”。</p>
${sim("powergene", "细菌每一块电池膜旁都有一整套基因组，线粒体只带 37 个基因的小环，大基因组留在核里。示意图只画部分拷贝，大小不按比例，粗略数字只看趋势。")}
<p>拖到 20 微米左右，右边就是你身体里一个普通的细胞，比如肝细胞，里面有一千多个线粒体。心肌细胞里，线粒体大约占了三分之一的体积。</p>
<p><strong>电池搬进了身体里，基因却不必跟着复制。</strong>2010 年，莱恩和马丁据此算过一笔粗账：按他们的模型，把发电的膜铺到细胞里头，细胞有余力读取的基因种类最多可能增至原来的二十万倍。这是对容量的推算。富余的能量，可以养活一个大得多的基因组、更多种蛋白质、会变形的骨架、能吞下别的细胞的嘴，也就是我们说的“复杂”。</p>
<p>这笔账有人不同意。换一种算法，差距就小得多。合并究竟给细胞添了多少余力，还在争论。</p>`,
)}
<p>细菌演化出了那么多种体形和活法。可所有已知的真核生物往回追，都能追到一个已经有了线粒体的共同祖先。这个祖先是先有了线粒体，还是先变得复杂起来的？现在还说不准。</p>
<p>当年搬进来的细菌大概有几千个基因。今天，线粒体的小圆环上只剩 37 个。其余的呢？</p>`,
    },
    {
      title: "驯服房客",
      html: `
<p>一个线粒体破了，漏出几截 DNA。细胞核里的染色体要是碰巧也断了，修补时就可能把这么一截缝进去。</p>
<p>当年房客带来的基因，有些随着用不上的本领一起丢了。还有一些，人们在房东的细胞核里找到了。</p>
${bet(
  "transfer",
  `植物的叶绿体也有自己的 DNA。2003 年，研究者在烟草里找过这样的痕迹。叶绿体的 DNA 跑进细胞核，又随花粉传给下一代，多久能碰上一次？`,
  [
    { label: "从来没观察到过", reply: "很合理的猜测：这种事听起来像是亿年一遇。可是……" },
    { label: "大约每一百万个花粉里一次", reply: "已经比亿年一遇频繁多了。实际上还要更频繁……" },
    { label: "大约每一万多个花粉里一次", reply: "押中了。" },
  ],
  `<p>大约每一万六千个花粉里就有一次。研究者数的是后代里有多少株带着从叶绿体搬进细胞核、又能在那里起作用的抗药基因。这还只是他们能检测到的部分。</p>
<p>你身上也能看到类似的痕迹。你的细胞核里散落着好几百段古老的线粒体 DNA 碎片；一项 2022 年的研究发现，大约每一万个新生儿里，就有一个的细胞核里多了一段父母都没有的新碎片。这场二十亿年前开始的搬家，今天还在进行。</p>`,
)}
<p>一截 DNA 缝进染色体，离线粒体用上它做的零件还差多远？</p>
${sim("genetransfer", "先看一次搬家，再看许多次。圆点是 DNA 片段，方块是蛋白质。快进时只画 60 个编码蛋白质的基因，次数和速度都是示意。")}
<p>今天在你的线粒体里干活的蛋白质大约有 1100 种，只有 13 种还在里面造。其余的都得从外面运进来。前面说线粒体还有 37 个基因，另外 24 个的产物是 RNA。</p>
<p>房客这下离不开房东了。可它还是个复制者。面包酵母里，有一种线粒体 DNA 缺了一大截，靠它发不好电。这样的酵母和普通酵母配成一对，两份线粒体 DNA 就进了同一个细胞。</p>
${bet(
  "yeast",
  "1980 年发表的一项研究追踪了这样的酵母。它们的后代里，哪一种线粒体 DNA 占得多？",
  [
    { label: "完整的多，靠它才发得好电", reply: "对酵母来说，发得好电确实有好处。可在同一个细胞里，两份 DNA 都能沾光。" },
    { label: "残缺的多，尽管它发不好电", reply: "押中了。" },
    { label: "差不多各占一半", reply: "两家都带来了线粒体，可往下传时，两份 DNA 未必一样容易被抄到。" },
  ],
  `<p>残缺的。这是酵母里最极端的一类，后代里几乎清一色是残缺的那一份。它只剩一小段，反反复复排了许多遍，每一遍都带着一个抄写的起点。起点挤得这么密，它可能就比完整的那份多了许多开抄的机会。</p>
<p>对细胞有用，和在细胞里能多抄几份，原来是两回事。假如有个搭便车的，抄得快，却会拖累细胞，换一种传给下一代的办法，会怎样？</p>
${sim("mitoline", "十家只从母亲传，先关掉新突变。再让同样的 36 家试两种传法，绿棒每次复制有 0.4% 的机会变红，数字都是示意。")}
<p>先看双亲各传一半的情形。哪怕母亲传来的五颗全是绿的，父亲传来的五颗里只要夹着一颗红的，红点就进了这一家。这样一代代混在一起，在这套模型里，往往只过几十代，红点就占了大半。</p>
<p>再看只从母亲传的情形。红点在一家越积越多，这家就病了，生得少，红点也可能跟着这一家断掉。<strong>只让线粒体从一方传下去，一个细胞里的线粒体就成了一家人，它们的命运和细胞绑在了一起。</strong>这就是第二集小泡的道理：把帮手和亲戚关在一起，别让搭便车的到处串门。</p>`,
)}
<details class="story">
<summary style="cursor:pointer;margin-bottom:10px">玉米不出花粉，怎么倒是好事？</summary>
<p>玉米的线粒体跟着卵细胞走，花粉这条路通常走不通。有些线粒体带着一个让花粉发育不起来的基因，植株却照样能结籽。风能把别株的花粉吹过来。可细胞核里的基因本来还能随花粉传到别株去，不出花粉，就断了一条路。细胞核里又演化出了能恢复花粉育性的基因。两套基因在同一株玉米里拔河。</p>
<p>种杂交玉米，得让母本只接收父本的花粉。过去，工人要一行行走过田里，挨棵拔掉母本的雄穗。母本自己不出花粉，这道工就省了。</p>
<p>到 1970 年，美国超过 85% 的杂交玉米都带着同一种能让花粉败育的线粒体。偏偏同一个蛋白质又让玉米对一种真菌的毒素格外敏感。那年夏天，玉米小斑病席卷美国，全美玉米减产约 15%。</p>
</details>
<p>看看一片玉米叶。细胞里除了线粒体，还有一颗颗绿色的叶绿体，也自带一圈 DNA。它们又是哪儿来的？</p>`,
    },
    {
      title: "第二次合并",
      html: `
<p>还记得第三集里那些把氧气灌满大气的蓝细菌吗？十几亿年前，一个已经带着线粒体的真核细胞，吞下了一个蓝细菌，同样没有消化它。它的后代就是叶绿体：有自己的环状 DNA、自己的细菌式核糖体、两层膜，一分为二地繁殖。你看到的每一片树叶的绿色，都是那个蓝细菌的后代。</p>
<p>这条路还不止走过一次。在一种叫保林虫的单细胞生物里，另一个蓝细菌在大约一亿年前才住进来，基因正在往细胞核里搬，进度比叶绿体落后十几亿年。</p>
<p>更多的时候，是合并套着合并：一个细胞吞下了一整个藻类，留下它的叶绿体，丢掉了其余的部分。海里的很多浮游藻类就是这样来的。它们的叶绿体外面裹着三层或四层膜，一层层数下去，就是一次次合并留下的年轮。</p>
${sim("nesting", "从里往外数一数叶绿体的膜。每多吞下一层，外面会留下什么？", { mode: "alga" })}
${bet(
  "apicoplast",
  `疟原虫是一种单细胞寄生虫，住在人的红细胞里，引起疟疾。它从来不见天日。它身上有没有叶绿体？`,
  [
    { label: "没有，它要叶绿体干什么", reply: "非常合理：一个住在血里的寄生虫，要光合作用毫无用处。可是……" },
    { label: "有，还能光合作用", reply: "如果有，它在血管里也照不到光。实际上……" },
    { label: "有一个，但不再是绿的", reply: "押中了。" },
  ],
  `<p>有，但不再是绿的。疟原虫身上有个小颗粒，带着自己的环状 DNA，外面裹着四层膜。它是叶绿体的遗迹，叫顶质体。疟原虫的祖先曾是会光合作用的藻类的亲戚，后来改行做了寄生虫，叶绿体不再进行光合作用，却还替它造着几种必需的原料，离了它疟原虫就活不成。</p>
${sim("nesting", "疟原虫的顶质体已经不绿了。和上面的叶绿体比一比，外面的四层膜还在。", { mode: "parasite" })}
<p>这段历史成了它的软肋。顶质体里也有细菌式的核糖体，所以一种治细菌的抗生素，多西环素，被用来预防疟疾：它卡住的，正是疟原虫身上那个细菌后代的机器。</p>`,
)}
<p>有一种合并，甚至被人撞见正在进行。2005 年，日本的研究者在海滩的沙子里发现了一种单细胞生物，给它起名叫 Hatena，日语“奇怪”的意思。它身体里住着一个绿色的藻类。它分裂时，只有一个女儿能分到这个藻；另一个女儿是无色的，长出一张“嘴”，得自己出去再抓一个。它还没有学会把客人一起传下去，像是停在了合并的半路上。</p>
<p>要是反过来，两个细胞合成一个，两家的客人又怎么办？</p>`,
    },
  ],

  ending: {
    title: "两家人",
    html: `
<p>一个古菌和一个会发电的细菌合了伙，在同一个细胞里留下两套来历不同的遗传信息。所有的动物、植物和真菌，都是这对伙伴的后代。</p>
<p>两个复制者住在一起，利益不会自动一致。客人的基因搬进房东的细胞核，客人就更离不开房东。要是每次只传下一家的线粒体，一家人的命运也就绑得更紧。</p>
<p>有人猜，雌雄的分化也许跟这有关。假如两种生殖细胞只能彼此配对，一种传线粒体，另一种不传，每一对就恰好留下一家的线粒体。几乎所有真核生物的大类里都找得到有性生殖的成员，那套分子机器很可能在它们的共同祖先身上就有了。</p>
<p>我们把父母两家的 DNA 拼到一起。可要生个孩子，非得凑齐两家吗？下一集：<strong>基因洗牌</strong>。</p>`,
  },

  keep: "今天在肝细胞里发电的线粒体是细菌的后代，它的大部分零件已经得靠细胞核里的基因来造。",
  caveats: [
    { kind: "mainstream", text: "线粒体来自一个α-变形菌、叶绿体来自一个蓝细菌，有大量序列证据，是公认的结论。马古利斯当年的另一些主张（比如鞭毛也来自共生的细菌）没有得到支持。" },
    { kind: "debated", text: "宿主是一个阿斯加德古菌（2020 年养出的那一种就属于这一大类），这一点证据越来越多；真核细胞在这一大类里的确切位置、合并发生在“复杂化”之前还是之后、客人是被“缠”进去还是被吞进去，都还在争论。动画里的过程是根据 2020 年那篇论文提出的猜想画的。" },
    { kind: "estimate", text: "合并发生在“大约二十亿年前”是粗略的说法：确定的真核细胞化石约有 16 亿到 17 亿多年，分子钟的估计更早，范围很宽。叶绿体的来历“十几亿年前”同样只是量级。" },
    { kind: "mainstream", text: "所有现存的线粒体来自同一次合并。少数单细胞生物（比如一种叫 Monocercomonoides 的鞭毛虫）完全没有线粒体，被认为是后来丢掉的。" },
    { kind: "hypothesis", text: "“每块电池附近都要有几个基因随时调整”（艾伦提出的共定位调控假说）解释了线粒体为什么留着少数基因，也是莱恩和马丁“每个基因的能量”论证的一环。另一种解释是有些蛋白质太疏水，难以从外面运进去。两者并不互斥。" },
    { kind: "debated", text: "莱恩和马丁“可供表达的基因种类最多可增至二十万倍”的估算受到林奇等人的质疑，他们按细胞体积换算后认为细菌和真核细胞之间没有这样的断层。这仍是一个开放的问题。" },
    { kind: "hypothesis", text: "线粒体基因搬进细胞核，是为了躲开无性复制里坏突变的积累（下一集的“棘轮”）；只从一方继承线粒体，是为了压住自私的线粒体；性别的分化和这件事有关。这些都是有理论和部分证据支持的假说，还有别的解释（比如为了避免两套线粒体混在一起不协调）。" },
    { kind: "debated", text: "两种酵母的线粒体 DNA 相遇后，抢先复制能起多大作用，还在争论。完整的那份 DNA 也可能在两家相遇时受损。" },
    { kind: "simplified", text: "人类有些成熟的精子里仍能找到线粒体 DNA。线粒体 DNA 随母亲遗传，靠的是哪几道关卡，各个物种有所不同。这里讲的标记和清除过程是在牛身上观察到的。" },
    { kind: "estimate", text: "一些组织的细胞里有几百到几千个线粒体、肝细胞约一千多个（大鼠的测量）、心肌细胞里线粒体约占三分之一体积、卵子里几十万份线粒体 DNA、约每五百人中一人带 1555 位的变异（英国一个出生队列）、约每一万个新生儿一次新的核内线粒体 DNA 插入：都是量级或特定人群的测量。" },
    { kind: "estimate", text: "保林虫的“叶绿体”住进来的时间，估计上限约 9000 万到 1.4 亿年前。" },
    { kind: "simplified", text: "页面里的图都是示意：合并的动画、两种细胞的比较、基因搬家（60 个基因代替几千个）、自私线粒体的模型，参数都是为了让现象在几十秒内看清楚而选的。" },
    { kind: "simplified", text: "线粒体图里，红点比绿棒更容易被复制，红点越多的细胞越难留下后代。36 个细胞各有 10 份拷贝。两种传法都先重放同一场开局，再从下一代各自抽签。这里的数字用来比较传法，不能当作酵母实验的读数。" },
  ],
  sources: [
    "Coble MD et al. (2009). Mystery solved: the identification of the two missing Romanov children using DNA analysis. <i>PLoS ONE</i> 4:e4838. doi:10.1371/journal.pone.0004838.（菲利普亲王与皇后的家谱、另一座墓里的两个孩子）",
    "Gill P et al. (1994). Identification of the remains of the Romanov family by DNA analysis. <i>Nature Genetics</i> 6:130–135.（沙皇一家的骨头和菲利普亲王）",
    "Anderson S et al. (1981). Sequence and organization of the human mitochondrial genome. <i>Nature</i> 290:457–465.（人的线粒体 DNA 全序列：37 个基因）",
    "Sagan L (1967). On the origin of mitosing cells. <i>Journal of Theoretical Biology</i> 14:225–274.（马古利斯的论文，当时署名萨根）",
    "Hu DN et al. (1991). Genetic aspects of antibiotic induced deafness: mitochondrial inheritance. <i>Journal of Medical Genetics</i> 28:79–83. doi:10.1136/jmg.28.2.79.（上海闸北的 36 个家族）",
    "Gray MW (2017). Lynn Margulis and the endosymbiont hypothesis: 50 years later. <i>Molecular Biology of the Cell</i> 28:1285–1287.（这篇论文的来龙去脉）",
    "Prezant TR et al. (1993). Mitochondrial ribosomal RNA mutation associated with both antibiotic-induced and non-syndromic deafness. <i>Nature Genetics</i> 4:289–294.（抗生素致聋）",
    "Bitner-Glindzicz M et al. (2009). Prevalence of mitochondrial 1555A→G mutation in European children. <i>New England Journal of Medicine</i> 360:640–642.（约每五百个孩子一个）",
    "Yang D, Oyaizu Y, Oyaizu H, Olsen GJ, Woese CR (1985). Mitochondrial origins. <i>PNAS</i> 82:4443–4447.（线粒体落在α-变形菌里）",
    "Imachi H et al. (2020). Isolation of an archaeon at the prokaryote–eukaryote interface. <i>Nature</i> 577:519–525. <a href=\"https://doi.org/10.1038/s41586-019-1916-6\">doi:10.1038/s41586-019-1916-6</a>（养了十二年的古菌和“缠住”的猜想）",
    "Eme L et al. (2023). Inference and reconstruction of the heimdallarchaeial ancestry of eukaryotes. <i>Nature</i> 618:992–999.（真核细胞在阿斯加德古菌里的位置）",
    "Volland JM et al. (2022). A centimeter-long bacterium with DNA contained in metabolically active, membrane-bound organelles. <i>Science</i> 376:1453–1458. <a href=\"https://doi.org/10.1126/science.abb3634\">doi:10.1126/science.abb3634</a>（两厘米长的细菌和它的基因组拷贝数）",
    "Mendell JE, Clements KD, Choat JH, Angert ER (2008). Extreme polyploidy in a large bacterium. <i>PNAS</i> 105:6730–6734.（鱼肠里的大细菌）",
    "Lane N, Martin W (2010). The energetics of genome complexity. <i>Nature</i> 467:929–934.（每个基因的能量）",
    "Lynch M, Marinov GK (2017). Membranes, energetics, and evolution across the prokaryote-eukaryote divide. <i>eLife</i> 6:e20437.（对上面论证的质疑）",
    "Allen JF (2003). The function of genomes in bioenergetic organelles. <i>Philosophical Transactions of the Royal Society B</i> 358:19–38.（为什么线粒体留着几个基因）",
    "Rath S et al. (2021). MitoCarta3.0: an updated mitochondrial proteome. <i>Nucleic Acids Research</i> 49:D1541–D1547.（线粒体里约 1100 种蛋白质）",
    "Huang CY, Ayliffe MA, Timmis JN (2003). Direct measurement of the transfer rate of chloroplast DNA into the nucleus. <i>Nature</i> 422:72–76.（烟草花粉中叶绿体 DNA 搬进细胞核的频率）",
    "Blanc H, Dujon B (1980). Replicator regions of the yeast mitochondrial DNA responsible for suppressiveness. <i>PNAS</i> 77:3942–3946. doi:10.1073/pnas.77.7.3942.（酵母后代的线粒体 DNA）",
    "MacAlpine DM et al. (2001). Replication and preferential inheritance of hypersuppressive petite mitochondrial DNA. <i>EMBO Journal</i> 20:1807–1817. doi:10.1093/emboj/20.7.1807.（重复片段和抢先复制的解释）",
    "Wei W et al. (2022). Nuclear-embedded mitochondrial DNA sequences in 66,083 human genomes. <i>Nature</i> 611:105–114.（新的核内线粒体 DNA 插入）",
    "Lee W et al. (2023). Molecular basis for maternal inheritance of human mitochondrial DNA. <i>Nature Genetics</i> 55:1632–1639. Mann JM et al. (2026). Human sperm mitochondrial DNA retention is associated with reduced fecundability. <i>PNAS</i> 123:e2628905123.（人的精子成熟时丢掉线粒体 DNA，有些仍有残留）",
    "Sutovsky P et al. (1999). Ubiquitin tag for sperm mitochondria. <i>Nature</i> 402:371–372.（精子的线粒体被标记、拆掉）",
    "Hurst LD, Hamilton WD (1992). Cytoplasmic fusion and the nature of sexes. <i>Proceedings of the Royal Society B</i> 247:189–194.（只从一方继承和两种性别）",
    "Levings CS (1990). The Texas cytoplasm of maize: cytoplasmic male sterility and disease susceptibility. <i>Science</i> 250:942–947.（让雄性不育的线粒体和 1970 年的玉米小斑病）",
    "Marin B, Nowack ECM, Melkonian M (2005). A plastid in the making: evidence for a second primary endosymbiosis. <i>Protist</i> 156:425–432.（保林虫）",
    "Wilson RJ et al. (1996). Complete gene map of the plastid-like DNA of the malaria parasite Plasmodium falciparum. <i>Journal of Molecular Biology</i> 261:155–172. Lemgruber L et al. (2013). Cryo-electron tomography reveals four-membrane architecture of the Plasmodium apicoplast. <i>Malaria Journal</i> 12:25. <a href=\"https://doi.org/10.1186/1475-2875-12-25\">doi:10.1186/1475-2875-12-25</a>（顶质体的环状 DNA 和四层膜）",
    "McFadden GI, Reith ME, Munholland J, Lang-Unnasch N (1996). Plastid in human parasites. <i>Nature</i> 381:482.（疟原虫细胞里的小颗粒）",
    "Dahl EL et al. (2006). Tetracyclines specifically target the apicoplast of the malaria parasite <i>Plasmodium falciparum</i>. <i>Antimicrobial Agents and Chemotherapy</i> 50:3124–3131.（多西环素在疟原虫里作用的地方）",
    "Okamoto N, Inouye I (2005). A secondary symbiosis in progress? <i>Science</i> 310:287.（Hatena）",
    "Ramesh MA, Malik SB, Logsdon JM (2005). A phylogenomic inventory of meiotic genes: evidence for sex in <i>Giardia</i> and an early eukaryotic origin of meiosis. <i>Current Biology</i> 15:185–191.（有性的机器在真核细胞的共同祖先身上就有）",
  ],
};
