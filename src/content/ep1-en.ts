import type { Episode } from "./types";
import { markup } from "./markup";
import { retinaFigure } from "./retina";

const { bet, bridge, sim, story, t } = markup("en");

// Words with hover notes, reused at every occurrence.
const GENE = (w = "gene") => t(w, "A stretch of DNA that carries one piece of information, usually the recipe for one protein or RNA. It is the thing that gets copied down the generations through you.");

export const ep1En: Episode = {
  number: 1,
  title: "Replicators",
  subtitle: "With no designer, why is life both exquisite and patched?",
  minutes: 45,

  opening: {
    title: "There is a hole in your eye",
    html: `
<p>You can find it right now, with no equipment.</p>
<p>Close your left eye or cover it. Keep your right eye on the cross, away from the dot. Slowly move closer. When the red dot disappears, what takes its place? A little closer and it’s back.</p>
${sim("blindspot", "Missed it? Read on and you’ll see why it happens. Found it? Open your left eye. The dot was there all along.")}
<p>Where the dot was, you see the same white as all around it. For a moment the dot’s image fell on a patch of your right retina that can’t sense light. Each eye has a blind spot big enough to hide an egg at arm’s length. Your brain quietly fills in the gap from the surroundings, just as it filled in that patch of white.</p>
<p>Why the gap? Nerve fibres carry signals from the light-sensing cells to your brain. Where the fibres bundle up and pass through the retina, there’s no room for light-sensing cells.</p>
${bet(
  "octopus",
  "Octopuses also have excellent camera-like eyes. Do they have a blind spot?",
  [
    { label: "Yes, a good eye probably has to be built this way", reply: "A sensible thought: if this were the only way to build an eye, every eye would have to do it." },
    { label: "No", reply: "You called it." },
    { label: "Octopus eyes can't be that sophisticated", reply: "They are, actually: lens, iris, retina, the full kit." },
  ],
  `<p>Octopuses have no blind spot. Their nerve fibres have to reach the brain too. The difference is which side they leave from. Look at our eyes first.</p>
${retinaFigure("en", "ours", "A slice through your retina. Light comes from above. The light sensors ③ face away from it, behind the nerve fibres ① and nerve cells ②. Where the fibres pass through the sensors, you have a blind spot.")}
<p>We’re wired back to front. Light has to get past the wiring to reach the sensors. Imagine building a camera with the cables between the lens and the film, then punching a hole in the film to let them out.</p>
${retinaFigure("en", "octopus", "An octopus retina. The light sensors ① face the light. The nerve fibres ② run along the back, so there’s no need for a hole.")}
<p>An octopus eye has a lens, an iris and a retina, just like yours. Yet the two camera eyes evolved independently. Our ancestors happened to put the wiring in front, theirs behind.</p>
<p>So a camera eye can do without that hole.</p>`,
)}
<p>How could the same process that built something as precise as your eye leave a hole in it? And why is the hole still there?</p>
<p>To find out, let’s meet the process. It has no designer and no foresight. It needs so little that all the ingredients were there in the sea about four billion years ago.</p>`,
  },

  acts: [
    {
      title: "Something that copies itself",
      html: `
<p>Go back about four billion years. Earth has oceans, volcanoes and lightning, and the water is full of dissolved small molecules. There are no cells and no life.</p>
<p>Suppose that one day a molecule happens to form in the water that can line up the small parts around it, one by one, and assemble a copy of itself. We don't know what it was. A popular guess is something like RNA, because RNA can both store information and speed up reactions.</p>
<p>What happens once something can copy itself? Let's think about an example that exists today.</p>
${bet(
  "growth",
  "Under ideal conditions, a bacterium divides about once every 20 minutes. If nothing stopped it and it kept on dividing, how long before its descendants together weighed more than the whole Earth?",
  [
    { label: "Two days", reply: "You have a good feel for exponential growth." },
    { label: "A year", reply: "Plenty of people's intuition lands around here." },
    { label: "A thousand years", reply: "It feels reasonable: bacteria are tiny and the Earth is huge." },
    { label: "Never", reply: "One bacterium and a whole planet really do seem worlds apart." },
  ],
  `<p>Less than two days. Drag the time slider below:</p>
${sim("growth", "One bacterium weighs about a trillionth of a gram. The colony doubles every 20 minutes, and each small tick on the ruler means ten times the mass.")}
<p>After about 44 hours it outweighs the Earth, and by 48 hours it is thousands of times heavier. Doubling every 20 minutes for two days means 144 doublings, and 2 to the power 144 is a 44-digit number.</p>`,
)}
<p>Of course, this never happens, because the parts run out. Anything that copies itself eventually hits a wall: raw materials are limited, and so is space.</p>
<p>Once it hits the wall, things change. The pond only holds so many, so every extra copy of A means one fewer B. Nobody sets out to compete; it is just arithmetic. Whatever copies itself faster takes up a growing share of the pond.</p>
<p>Add one more thing: copying isn't perfect. Every so often a part gets copied wrong. This is a mutation. The new molecule is slightly different from the original and copies itself a little slower or a little faster. Usually slower. The parts already fit together well enough to make a copy. Change one at random and it’s easier to spoil the fit than to improve it.</p>
<p>So now we have three ingredients: <strong>things copy themselves, copies have mistakes, and space is limited.</strong> The pond below has those three things and nothing else. Each dot is a replicator; the redder it is, the faster it copies. Just watch.</p>
${sim("pool", "The pond always has 288 places. At each step a random replicator is copied, and faster copiers are more likely to be picked; the new copy pushes out a random old resident. Now and then a copy has a mistake and its speed changes a little.")}
<p>After a while the pond gets redder and redder, and the average copying speed keeps climbing. Nobody is choosing anything, nobody knows that fast is good, and there is no rule that says "get better". Yet the result looks as if someone were carefully picking the winners.</p>
<p>What if we started over and nobody ever made a mistake? Try “never wrong” in the figure.</p>
<p>The pond stays grey. Everyone starts out identical, and perfect copies leave no differences to choose from. <strong>Copying mistakes are the raw material of selection.</strong> Even if most changes slow things down, the pond can magnify a rare gain in speed.</p>
<p>This is natural selection. When Darwin wrote <i>On the Origin of Species</i> in 1859, he didn't even know which molecule carried heredity. He only needed three things: heritable differences, differences that affect how many offspring are left behind, and limited resources. The rest is arithmetic.</p>
<p>In the 1960s Sol Spiegelman and his colleagues made a pond like this in a test tube. It held RNA from a virus called Qβ, about 4,200 letters long, along with a copying enzyme and raw materials. Every so often a drop went into a fresh tube. As the time allowed grew shorter, speed paid off.</p>
${bet(
  "spiegelman",
  "By the 74th transfer, what had become of the RNA?",
  [
    { label: "It grew longer and picked up new skills", reply: "It’s easy to picture evolution adding ever more tricks. What would a new skill buy you in that tube?" },
    { label: "Much the same length, with a few letters changed", reply: "Viral RNA is pretty compact to begin with. But a few of its tricks were going to waste…" },
    { label: "It shrank to a fraction of its old length", reply: "You called it." },
  ],
  `<p>It lost 83% of its length and copied about 15 times as fast. Qβ infects bacteria. Its RNA carries instructions for making a coat and getting inside a bacterium. In a test tube those instructions were dead weight. Later experiments yielded a version just 218 letters long, known as Spiegelman’s monster.</p>
<p>Evolution needn’t make you more sophisticated. Fitness is how many copies you leave in the world you happen to live in. In this little glass world, simpler won.</p>`,
)}
<p>Back to your eyes. Suppose an animal sees a little more clearly than its neighbours. It finds more food, raises more young, and passes on its good eyesight. Eyes like that become more common. The next improvement can build on the first. Bit by bit, a patch of light-sensitive cells can become an eye.</p>
<p>If natural selection can do all that, why can’t it fix the hole?</p>`,
    },
    {
      title: "Two hills",
      html: `
<p>To see why, let’s draw a picture.</p>
<p>Line up all the possible designs. The more offspring a design leaves, the higher we draw it. That gives us a ${t("fitness landscape", "Each position represents a possible design. Its height shows how many offspring that design leaves on average.")}. Picture two hills with a deep valley between them. Pick two individuals at random. The higher one leaves an offspring a small random step from its parent. Repeat to fill the next generation. Picture the first hundred generations.</p>
${bet(
  "landscape",
  "The population starts on the left. There is a higher hill on the right. Will they get there?",
  [
    { label: "Yes, sooner or later they will find it", reply: "Given enough time, it seems they always would. Watch what they actually do." },
    { label: "No, they will stay on the small hill", reply: "You called it." },
  ],
  `<p>With small steps they almost always get stuck on the left. Press Play. Do the dots stop moving when they reach the top?</p>
${sim("landscape", "Each dot is one individual. Tap a slope to start the population somewhere else.")}
<p>Even at the summit, offspring still land on either side of their parents. But the further down into the valley they go, the more often they lose the next contest. A downhill streak is hard to sustain. <strong>Selection can only see the ground under its feet.</strong> Try “wild jumps” and an individual can sometimes leap across in one go.</p>`,
)}
<p>Here’s one possible route to an eye. Curve a patch of light sensors into a cup and you can tell which way the light is coming from. Narrow the opening and you get a dim image, like a pinhole camera. A nautilus sees that way today. Add a lens to focus the light and the picture gets sharper. Each step can pay off straight away.</p>
<p>How about rewiring the eye? On a flat patch it might hardly matter which side the wires ran along. In a working eye, if moving them to the back meant several generations of worse sight first, selection alone would have a hard time getting there. The hole remains. The brain fills it in. One patch on top of another.</p>
${bet(
  "giraffe",
  "Take another piece of wiring. In a giraffe, a nerve carries signals from the brain to the voice box, just below the head. In the tallest giraffes, how far does the signal travel?",
  [
    { label: "Ten or twenty centimetres, straight there", reply: "That’s the shortest route. Pity the nerve doesn’t take it." },
    { label: "About half a metre, with a slight detour", reply: "There is a detour, but it’s a good deal longer than half a metre." },
    { label: "Nearly five metres", reply: "You called it." },
  ],
  `<p>Nearly five metres. The signal travels down the neck into the chest, loops under a large blood vessel by the heart and comes all the way back up the recurrent laryngeal nerve to the throat. Yours takes the same turn on a shorter journey.</p>
<p>How did it get there? Go back to a fish-like ancestor we share with giraffes. Where does the blue nerve turn back?</p>
${sim("nerve", "Try “Short neck”, then “Giraffe”. Compare the detour with the direct route. Distances are schematic.")}`,
)}
<p>Notice that there are two kinds of "why" here. Why don't you notice your blind spot? Because your brain is filling it in right now: that is an answer about <em>how it works within one lifetime</em>. Why does the blind spot exist? Because of a fork in the road hundreds of millions of years ago: that is an answer about <em>how it came about over many generations</em>. Both answers are correct, but keep them apart. "The eye evolved a brain that fills in the blind spot so we could see clearly" twists the two together.</p>
<p>So many oddities in living things don't need to be memorized one by one. They are all examples of the same sentence: <strong>selection can only modify what already exists; it can never start from scratch.</strong></p>
${bridge(
  `<p>A body is like a patched-up old city. Why does this street run at an angle? Why does that alley take a sudden turn? Once you know a river ran here and the city wall stood there, the map makes sense. Each builder had to work around what was already there.</p>
<p>The comparison breaks down twice. You can close a street for repairs. An eye has to stay in use. And a city has planners. Selection has no plan. Even what counts as good changes with the surroundings and the competition. Whatever makes more copies becomes more common.</p>`,
)}
<p>But what if switching to “wild jumps” could take you across the valley in one go? Why doesn’t life make more copying mistakes and take bigger leaps every generation?</p>`,
    },
    {
      title: "The limit on mistakes",
      html: `
<p>Copying mistakes are the raw material of selection. So is sloppier copying always better?</p>
<p>The replicators in the pond below are strings of 20 letters, using RNA's four letters A, U, G and C. There is just one rule: a string that matches the original at the top letter for letter copies 5 times faster; one wrong letter and it loses the bonus. Each row below is a random sample from the pond, with wrong letters lit up.</p>
${sim("threshold", "The pond holds 300 replicators. Each generation is drawn from the last in proportion to copying speed, and every letter has some chance of being copied wrong.")}
${bet(
  "threshold",
  "Press Play, then slowly drag the error rate to the right. What happens to the original?",
  [
    { label: "It slowly dwindles", reply: "That seems natural. Watch the curve below as you drag." },
    { label: "At some point it suddenly collapses", reply: "You called it." },
    { label: "It stays in the majority; it is 5 times faster", reply: "Five times is a big advantage. But…" },
  ],
  `<p>At first the original just becomes a bit less common. But past a certain point (for 20 letters, roughly 8% per letter) it vanishes within a few dozen generations and never comes back. This is the error threshold, worked out by the German chemist Manfred Eigen in 1971.</p>
<p>The reason is simple: if every copy gets about one letter wrong on average, the copies of the original are no longer the original the moment they are made. However fast it is, it can't hold on.</p>`,
)}
${bet(
  "length",
  "Now drag the length from 20 up to 40. What happens to the error rate the original can survive?",
  [
    { label: "It stays the same", reply: "The rule hasn't changed, so it seems it shouldn't. Try it." },
    { label: "It roughly halves", reply: "You called it." },
    { label: "It roughly doubles", reply: "Longer messages are sturdier? Try it." },
  ],
  `<p>It roughly halves. Very loosely: each copy can't afford more than about one wrong letter, so the longer the message, the more accurately it has to be copied.</p>`,
)}
<p>This rule shows up everywhere in the real world.</p>
<p><strong>Viruses living on the edge.</strong> Many RNA viruses (flu and HIV, for example) copy themselves sloppily, getting roughly one letter in ten thousand to one in a hundred thousand wrong, and their whole message is about ten thousand letters long. Multiply those together, and each copy has about one mistake: they live right on the threshold. That is why they change so quickly and the flu vaccine has to be remade every year. It also makes them fragile. One family of antiviral drugs works by making their copying just a little sloppier, pushing them over the line.</p>
<p>Why a new flu vaccine? As we’ll see in episode 11, a vaccine teaches your body to recognise features on a virus’s surface, and with flu those features can change from one season to the next.</p>
<p><strong>You, an extremely careful copier.</strong> When your cells copy DNA, they go through several checks: first they try hard to pick the right letter, then they proofread what they just wrote, and finally a separate repair crew fixes any mismatches left over. Together these checks get it down to about one mistake in ten billion letters. Only that accuracy makes room for a long message: your DNA has about 3 billion letter pairs. Even so, every child carries about 70 new mutations that neither parent had. One in ten billion is the error rate for a single round of copying, measured in the bacterium <i>E. coli</i>. By the time your parents made the egg and sperm that became you, the DNA had been copied many times, and mistakes from earlier rounds could still be there.</p>
<p><strong>Accuracy has a price.</strong> Every extra check costs energy, slows things down and takes more ${GENE()}s to encode the checking machinery. Life is constantly trading off accurate copying against fast, cheap copying.</p>
${story(
  "A chicken-and-egg problem",
  `<p>Copying accurately takes complicated proofreading machinery, which takes a lot of information. But storing a lot of information requires copying accurately first. How the earliest replicators got past this is still an open question, known as Eigen's paradox. The next episode introduces a possible helper.</p>`,
)}`,
    },
    {
      title: "Luck",
      html: `
<p>At this point you might think: so whatever survives must be better? Not necessarily.</p>
<p>Below is the same pond replayed ten times. It starts out half blue and half grey, and the chart shows blue's share. First, give blue no advantage at all and make the pond hold just 20.</p>
${sim("drift", "Each new generation is drawn from the last, weighted by copying speed. Tap a pie or use the arrow keys to trace one pond.")}
<p>The two kinds are exactly alike, yet several of the ten lines shoot up to 100% or drop to 0 within a few dozen generations. That is pure luck: whoever happens to get copied a few more times is more common next time, and in a small pond these accidents quickly add up to a final outcome. This is called genetic drift.</p>
${bet(
  "drift",
  "Now give blue a +2% advantage, with the pond still at 20. Out of ten replays, how many will blue win?",
  [
    { label: "Almost every time", reply: "Selection is powerful. But the pond is small…" },
    { label: "Seven or eight", reply: "Sounds reasonable. Replay a few times and see." },
    { label: "About the same as with no advantage", reply: "You called it." },
  ],
  `<p>About the same as with no advantage: one or two more wins at most. In a pond of 20, a 2% edge is drowned out by luck. Now set the pond to 2,000: the same 2% is enough for blue to come out ahead every time. A rough rule: <strong>selection beats luck only when the advantage times the population size is well above 1.</strong></p>`,
)}
<p>The more draws you make in a generation, the more the lucky runs and unlucky runs tend to cancel out. What’s left is a smaller fraction of the pond, while that 2% edge favours blue every time.</p>
<p>This has an important consequence: not every feature of a living thing is "for" something. Much of the DNA difference between species is thought to be mostly neither good nor bad changes, drifting around by luck. This is the neutral theory, proposed by the Japanese geneticist Motoo Kimura.</p>
<p>So when you hear "X evolved in order to do Y", it is worth asking first: could it be for nothing at all? A good evolutionary explanation can tell you which observations would prove it wrong.</p>`,
    },
    {
      title: "Selfish replicators",
      html: `
<p>So far our protagonist has been "a replicator". So in your body, who is the replicator?</p>
<p>Not you. You don't get copied, and your children are not photocopies of you. What gets copied faithfully, generation after generation, are pieces of information in your DNA, called ${GENE()}s. Seen this way, your body is a machine built by ${GENE()}s to copy themselves, used for one generation and then replaced. The British biologist Richard Dawkins made this view famous in his 1976 book <i>The Selfish Gene</i>.</p>
<p>This view immediately predicts something strange: if a piece of DNA can get itself copied a few extra times, it will spread, even if it does the body no good at all. If the extra copies make it into eggs or sperm, you can pass on more copies without having a single extra child.</p>
<p>Such things really exist. They are called transposons, or jumping genes: they can copy themselves, or cut themselves out, and paste themselves somewhere else in the DNA.</p>
${bet(
  "genome",
  `How much of human DNA consists of sequences left behind by transposons?`,
  [
    { label: "Less than 1%", reply: "That sounds like a few bad apples. But…" },
    { label: "About 10%", reply: "A tenth is already a big chunk, and it sounds like a safe middle guess. But these copies have been piling up for hundreds of millions of years…" },
    { label: "Nearly half", reply: "You called it." },
  ],
  `<p>Nearly half, about 45%. The part that actually codes for proteins is only about 1.5%.</p>
<figure class="genome">
  <div class="genome-bar"><span style="flex:45" class="g-te">left by transposons · about 45%</span><span style="flex:53.5" class="g-other">everything else (switches, introns, parts of unclear function…)</span><span style="flex:1.5" class="g-cds"></span></div>
  <figcaption>What human DNA is made of, in rough proportions. The thin dark strip on the far right is the part that codes for proteins, about 1.5%.</figcaption>
</figure>
<p>The vast majority of these are dead: they have collected so many copying mistakes that they can no longer jump, and only their remains are left. But once, round after round, they copied themselves through our ancestors' DNA.</p>
<p>How did they pile up so much? Let a single transposon loose in a short stretch of DNA and watch.</p>
${sim("jumping", "A schematic stretch of DNA; each square is a short piece of sequence. Every transposon that can still jump now and then copies itself into a random spot. A copy that lands in a gene breaks it, and offspring carrying it don't survive, so it isn't kept. New copies are often broken from birth, and the cell silences them one by one.")}
<p>It starts with one, and then comes a burst: the more copies there are, the more sources there are to copy from. Once most have been silenced or broken, the burst burns out, leaving the ground littered with remains. Real genomes went through many rounds of bursts like this over hundreds of millions of years.</p>`,
)}
<p>How can a cell silence a transposon without changing a single letter? Episode 6 shows how a cell can pack that stretch of DNA out of reach.</p>
${story(
  "Spots on corn kernels",
  `<p>In the 1940s, the American geneticist Barbara McClintock was studying the mottled colours of corn kernels when she found that some hereditary factors could jump around between places on the chromosomes, and that they were what gave the kernels their spots. A jumping gene can interrupt a gene that makes pigment, leaving the kernel pale. If it jumps out again in one cell and the gene gets back to work, that cell and its descendants make a patch of colour. Hardly anyone believed her, and over time she stopped publishing on it. Decades later, jumping genes turned up in bacteria and other organisms too, and in 1983, at the age of 81, she was awarded the Nobel Prize.</p>`,
)}
<p>Here's one you may have met before: the wrinkled peas from Mendel's experiments. In 1990, researchers found what makes them wrinkled: a piece of transposon-like DNA had landed inside a ${GENE()} for making starch and broken it. The "round versus wrinkled" you memorized at school traces back to a parasite that jumped into a ${GENE()}. How a pea gets from a piece of DNA to a wrinkled skin is a story for the episode on heredity.</p>
<p>So the interests of a replicator and the interests of the "machine" carrying it don't always line up. Many of this course's later stories follow this thread of alliance and betrayal: bacteria moved into cells, cells joined up into bodies, and traitors appear inside bodies too.</p>`,
    },
  ],

  ending: {
    title: "Traitors in the soup",
    html: `
<p>To finish, let's go back to the soup of four billion years ago for the first story of betrayal.</p>
<p>Suppose the soup holds two kinds of replicator. One is a helper: as a side job it makes a catalyst that speeds up the copying of every replicator around it. The cost is that some of its effort goes into this, so it copies itself a bit more slowly. The other is a free rider: it makes nothing and just enjoys the catalyst that others make.</p>
${bet(
  "freerider",
  "At first the pond is all helpers, and everyone copies at top speed. Now and then a helper is miscopied into a free rider. What happens next?",
  [
    { label: "Helpers win out, since everyone benefits", reply: "A dignified ending. Press Play and see." },
    { label: "The two kinds live side by side", reply: "Sounds nicely balanced. Press Play and see." },
    { label: "The free riders take over", reply: "You know this soup well. Press Play and see." },
  ],
  `${sim("freerider", "Green dots: helpers. Red squares: free riders. The two small charts show the share of helpers and the average copying speed of everyone in the pond.", { membrane: "locked" })}
<p>A few dozen generations later, the helpers are gone. The irony is that this ending is bad for everyone: without the catalyst, everybody slows down, and the average speed falls from over 3 times back to 1. Yet at every single moment, a free rider copies a little faster than the helpers around it, because the catalyst is shared and the free rider pays nothing for it. So every step of selection favours it. <strong>Selection only sees what is in front of it, never the big picture.</strong></p>
<p>We know this ending in human affairs too. It’s the tragedy of the commons. In this well-stirred soup the helpers can’t last. The “Add a membrane” button is still locked.</p>`,
)}
<p>What if we divided the soup into little rooms and ran the contest again? Would it end the same way? And before there was a single cell on Earth, who could have built the walls?</p>
<p>Next episode: <strong>A Boiling Soup</strong>.</p>`,
  },

  keep: "Copying, copying mistakes and limited space are all it takes for selection to happen; and because selection only sees what is right in front of it, living things are covered in patches.",
  caveats: [
    { kind: "debated", text: "When life began. \"About four billion years ago\" is a round number; the earliest traces of life date from between 3.5 and 4 billion years ago, and the exact date is still argued over." },
    { kind: "hypothesis", text: "The first replicator was a molecule like RNA (the RNA world hypothesis). There is a lot of evidence for it, but nothing settled." },
    { kind: "debated", text: "Eigen's paradox: how the first replicators built up enough information while their copying was still sloppy has no agreed answer." },
    { kind: "mainstream", text: "The human retina's back-to-front wiring is a path an early ancestor took and could not undo; the giraffe's nerve got hooked under a blood vessel in its fish ancestors. Most researchers accept these explanations, and the details are still being studied." },
    { kind: "mainstream", text: "The neutral theory: most DNA differences between species come from drift. This is widely accepted at the molecular level, but how much weight selection carries is still debated." },
    { kind: "estimate", text: "The giraffe's recurrent laryngeal nerve at about 5 m, RNA virus error rates of one in ten thousand to one in a hundred thousand per letter, DNA copying errors of about one in ten billion (measured in E. coli), and bacteria outweighing the Earth in about 44 hours (counting a bacterium as a trillionth of a gram): these are orders of magnitude, not exact values." },
    { kind: "simplified", text: "The small simulations on this page are illustrations: their settings were chosen to make each effect visible within a few dozen seconds, not to match real rates." },
  ],
  sources: [
    "Serb JM, Eernisse DJ (2008). Charting evolution's trajectory: using molluscan eye diversity to understand parallel and convergent evolution. <i>Evolution: Education and Outreach</i> 1:439–447. (How octopus and human eyes are wired)",
    "Wedel MJ (2012). A monument of inefficiency: the presumed course of the recurrent laryngeal nerve in sauropod dinosaurs. <i>Acta Palaeontologica Polonica</i> 57:251–256. (The giraffe's recurrent laryngeal nerve)",
    "Mills DR, Peterson RL, Spiegelman S (1967). An extracellular Darwinian experiment with a self-duplicating nucleic acid molecule. <i>PNAS</i> 58:217–224. (Spiegelman's test tubes)",
    "Kacian DL, Mills DR, Kramer FR, Spiegelman S (1972). A replicating RNA molecule suitable for a detailed analysis of extracellular evolution and replication. <i>PNAS</i> 69:3038–3042. (The 218-letter version)",
    "Eigen M (1971). Selforganization of matter and the evolution of biological macromolecules. <i>Naturwissenschaften</i> 58:465–523. (The error threshold)",
    "Sanjuán R, Nebot MR, Chirico N, Mansky LM, Belshaw R (2010). Viral mutation rates. <i>Journal of Virology</i> 84:9733–9748. (Viral error rates)",
    "Kunkel TA (2004). DNA replication fidelity. <i>Journal of Biological Chemistry</i> 279:16895–16898. (The checks in DNA copying)",
    "Jónsson H et al. (2017). Parental influence on human germline de novo mutations in 1,548 trios from Iceland. <i>Nature</i> 549:519–522. (About 70 new mutations per child)",
    "Kimura M (1968). Evolutionary rate at the molecular level. <i>Nature</i> 217:624–626. (The neutral theory)",
    "Dawkins R (1976). <i>The Selfish Gene</i>. Oxford University Press.",
    "International Human Genome Sequencing Consortium (2001). Initial sequencing and analysis of the human genome. <i>Nature</i> 409:860–921. (Transposons about 45%, protein-coding about 1.5%)",
    "McClintock B (1950). The origin and behavior of mutable loci in maize. <i>PNAS</i> 36:344–355. (Jumping genes)",
    "Bhattacharyya MK, Smith AM, Ellis THN, Hedley C, Martin C (1990). The wrinkled-seed character of pea described by Mendel is caused by a transposon-like insertion in a gene encoding starch-branching enzyme. <i>Cell</i> 60:115–122. (The wrinkled pea)",
  ],
};
