import type { Episode } from "./types";
import { markup } from "./markup";
import { retinaFigure } from "./retina";

const { bet, bridge, paper, sim, story, t } = markup("en");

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
<p>No equipment needed. Try it now.</p>
<p>Close your left eye (or cover it with your hand) and stare at the black cross with your right eye; don’t look at the red dot. Slowly lean in. At some distance the dot suddenly vanishes; a little closer, it comes back. When it vanishes, notice what takes its place.</p>
${sim("blindspot", "Missed it? Read on and you’ll see why it happens. Found it? Open your left eye. The dot was there all along.")}
<p>The spot where the dot vanished looks just as white as the rest of the page. For a moment the dot’s image fell on a patch of your right retina that can’t sense light. Each eye has a blind spot big enough to hide an egg at arm’s length. Your brain quietly fills in the gap from the surroundings, just as it filled in that patch of white.</p>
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
${retinaFigure("en", "ours", "A slice through your retina. Light comes from above. The light sensors ③ face away from it, behind the nerve fibres ① and nerve cells ②. The gap where the fibres leave is your blind spot.")}
<p>We’re wired back to front. Light has to get past the wiring to reach the sensors. Imagine building a camera with the cables between the lens and the film, then punching a hole in the film to let them out.</p>
${retinaFigure("en", "octopus", "An octopus retina. The light sensors ① face the light. The nerve fibres ② run along the back, so there’s no need for a hole.")}
<p>An octopus eye has a lens, an iris and a retina, just like yours. Yet the two camera eyes evolved independently. In our ancestors the wiring ran across the front. In theirs it ran behind.</p>`,
)}
<p>How could the same process that built something as precise as your eye leave a hole in it? And why is the hole still there?</p>
<p>To find out, let’s see how that process works. It has no designer and no foresight. It needs so little that the sea already held all the ingredients about four billion years ago.</p>`,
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
<p>Tried it? The pond stays grey. Everyone starts out identical, and perfect copies leave no differences to choose from. <strong>Copying mistakes are the raw material of selection.</strong> Even if most changes slow things down, the pond can magnify a rare gain in speed.</p>
<p>This is natural selection. When Darwin wrote <i>On the Origin of Species</i> in 1859, he didn't even know which molecule carried heredity. He only needed three things: heritable differences, differences that affect how many offspring are left behind, and limited resources. The rest is arithmetic.</p>
<p>In the 1960s Sol Spiegelman and his colleagues made a pond like this in a test tube. It held RNA from a virus called Qβ, about 4,200 letters long, along with a copying enzyme and raw materials. Every so often a drop went into a fresh tube. As the time allowed grew shorter, the quickest copiers gained ground.</p>
${bet(
  "spiegelman",
  "By the 74th transfer, what had become of the RNA?",
  [
    { label: "It grew longer and picked up new skills", reply: "It’s easy to picture evolution adding ever more tricks. What would a new skill buy you in that tube?" },
    { label: "Much the same length, with a few letters changed", reply: "Viral RNA is pretty compact to begin with. But a few of its tricks were going to waste…" },
    { label: "It shrank to a fraction of its old length", reply: "You called it." },
  ],
  `<p>It lost 83% of its length and copied about 15 times as fast. Qβ infects bacteria. Its RNA carries instructions for making a coat and getting inside a bacterium. In a test tube those instructions were dead weight. Later the team found an RNA just 218 letters long, taken from bacteria infected with Qβ, that the same enzyme copies at speed. It is often called Spiegelman’s monster.</p>
<p>Evolution needn’t make you more sophisticated. Fitness is how many copies you leave in the world you happen to live in. In this little glass world, simpler won.</p>`,
)}
<p>Back to your eyes. Suppose an animal sees a little more clearly than its neighbours. It finds more food, raises more young, and passes on its good eyesight. Eyes like that become more common. The next improvement can build on the first. Bit by bit, a patch of light-sensitive cells can become an eye.</p>
<p>If natural selection can do all that, why can’t it fix the hole?</p>`,
    },
    {
      title: "Two hills",
      html: `
<p>To see why, let’s draw a picture.</p>
<p>Line up all the possible designs. The more offspring a design leaves, the higher we draw it. That gives us a ${t("fitness landscape", "A map of how well different designs reproduce in the same surroundings.")}. Picture two hills with a deep valley between them. Pick two individuals at random. The higher one leaves an offspring a small random step from its parent. Repeat, generation after generation.</p>
${bet(
  "landscape",
  "The population starts on the left. There is a higher hill on the right. Will they get there?",
  [
    { label: "Yes, sooner or later they will find it", reply: "Given enough time, it seems they always would. Watch what they actually do." },
    { label: "No, they will stay on the small hill", reply: "You called it." },
  ],
  `<p>With small steps they almost always get stuck on the left. Press Play. Do the dots stop moving when they reach the top?</p>
${sim("landscape", "Each dot is one individual. Tap a slope to start the population somewhere else.")}
<p>Even at the summit, offspring still land on either side of their parents. But the further down into the valley they go, the more often they lose the next contest. A downhill streak is hard to sustain. <strong>Selection can only see the ground under its feet.</strong> Try “wild jumps” and an individual can sometimes leap across in one go.</p>
<p>Here’s one possible route to an eye. Curve a patch of light sensors into a cup. Now you can tell which way the light comes from by which side of the cup lights up. Narrow the opening and you get a dim image, like a pinhole camera. A nautilus sees that way today. Add a lens to focus the light and the picture gets sharper. Each step can pay off straight away.</p>
<p>Can you pick out both fish in the upside-down image on the retina, shown on the right?</p>
${sim("eye", "Exposure time is fixed and the wide-open cup sets the 100% light level. We use distant fish, a flat retina and an ideal thin lens, ignoring diffraction, aberrations and neural processing.")}
<p>How about rewiring the eye? On a flat patch it might hardly matter which side the wires ran along. In a working eye, if moving them to the back meant several generations of worse sight first, selection alone would have a hard time getting there. The hole remains. The brain fills it in. One patch on top of another.</p>`,
)}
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
<p>There are two catches. You can close a street for repairs. An eye has to stay in use. And a city has planners. Selection has no plan. Even what counts as good changes with the surroundings and the competition. Whatever makes more copies becomes more common.</p>`,
)}
<p>The figure also has a “wild jumps” setting: with big enough steps, an individual can sometimes leap the valley in one go, and more copying mistakes mean bigger steps. So would life do better copying more sloppily and leaping every generation?</p>`,
    },
    {
      title: "When a virus makes more mistakes",
      html: `
<p>In 2001 researchers put that idea to the test. In cells grown in a dish, poliovirus already made a mistake or two, on average, every time it copied its RNA. A certain molecule made it slip up a few more times.</p>
${bet(
  "mutagen",
  "With just over four times the usual number of mistakes, how did the virus fare?",
  [
    { label: "Harder to fight. More variety, more chances of a winner", reply: "A fair worry. Mistakes really are the raw material of selection. This time, though…" },
    { label: "About the same. It’s a sloppy copier anyway", reply: "What’s another slip or two if you’re used to making mistakes? Let’s add them up." },
    { label: "It lost most of its ability to infect cells", reply: "You called it." },
  ],
  `<p>The virus lost most of its punch. When the average rose from 1.5 to 6.9 mistakes per copy, the same amount of viral RNA was only about one eighteenth as infectious. At nearly ten times the usual number of mistakes, less than 1% of the original infectivity remained.</p>
<p>How can a few slips make such a difference? Each replicator in this pond is a string of 20 letters drawn from RNA’s alphabet, A, U, G and C. An exact match to the original at the top copies five times as fast as any other string. One wrong letter costs it the whole advantage. Press Play and slowly drag “Error per letter” to the right.</p>
${sim("threshold", "Each generation of 300 is drawn from the last, weighted by copying speed. Each row shows one sample. A box marks a difference from the original, including any inherited from earlier generations.")}
<p>At first you just see fewer exact matches. Around 8% per letter, you’ll often be down to almost none within a few dozen generations. What good is speed if hardly any of the new copies match the original? This is the error threshold the German chemist Manfred Eigen worked out in 1971.</p>
<p>Slide “Error per letter” back to zero, then raise “Letters” from 20 to 40. Try increasing the error rate again. The threshold roughly halves. As a rule of thumb, <strong>a copy can afford only about one wrong letter. The longer the message, the more accurately it has to be copied.</strong> Leap too often and you can lose the hill you’re standing on.</p>
<p><strong>Viruses living on the edge.</strong> Many RNA viruses, including flu and HIV, get roughly one letter wrong in ten thousand to a hundred thousand. With messages about ten thousand letters long, that can mean a whole mistake per copy. They change fast enough to keep flu vaccine makers busy every year. It also takes very little to tip them over the edge. The molecule in the dish was an antiviral drug. An ${paper("oral treatment for COVID-19", "10.1038/s41594-021-00651-0", "Kabinger et al., Nat Struct Mol Biol 2021")} approved in the UK in late 2021 works on the same principle.</p>
<p>Why a new flu vaccine? As we’ll see in episode 11, a vaccine teaches your body to recognise features on a virus’s surface, and with flu those features can change from one season to the next.</p>`,
)}
<p><strong>You, an extremely careful copier.</strong> When your cells copy DNA, they pick the right letter, proofread what they just wrote and send in a separate repair crew to fix any mismatches. How good are those three checks? In the bacterium <i>E. coli</i>, a single round of copying leaves about one mistake in ten billion letters.</p>
<p>Such care makes room for a long message. Your DNA runs to about 3 billion letter pairs. Even so, a child carries about 70 new mutations on average. Where did they come from if neither parent had them? Think how many times the DNA was copied between each parent’s first cell and the egg and sperm that made you. Some mistakes made early on came along for the ride.</p>
<p><strong>Accuracy has a price.</strong> Every extra check costs energy, slows things down and takes more ${t("genes", "Stretches of DNA that carry information, usually the recipe for a protein or RNA.")} to encode the checking machinery. Life is constantly trading off accurate copying against fast, cheap copying.</p>
${story(
  "A chicken-and-egg problem",
  `<p>Copying accurately takes complicated proofreading machinery, which takes a lot of information. But storing a lot of information requires copying accurately first. How the earliest replicators got past this is still an open question, known as Eigen's paradox. It is tied to a second puzzle: today the copying and checking are done by protein machines, and building proteins takes stored information. In the beginning, what stored the information and what did the work? Episode 4 comes back to this.</p>`,
)}
<p>Accurate copying lets a useful change stick around. The next story is on a tiny Pacific island, after a typhoon.</p>`,
    },
    {
      title: "After the typhoon",
      html: `
<p>Pingelap is a tiny ring of coral in the Pacific. According to one island account, a typhoon struck around 1775. The famine that followed left only about twenty people alive.</p>
<p>One survivor carried a change in a gene. With one copy you see colours as usual. Inherit a copy from each parent and the cells that detect colour don’t work. The world is all shades of grey, and bright light hurts. This is achromatopsia. Worldwide, about one person in 30,000 has it.</p>
${bet(
  "pingelap",
  "When researchers surveyed the survivors’ descendants, how common was complete colour blindness?",
  [
    { label: "Almost gone. Bright daylight would be such a handicap", reply: "Daylight can be hard on the eyes. But what about people who carry just one copy?" },
    { label: "About the same as elsewhere, one in tens of thousands", reply: "The world average is a natural starting point. But how many families were left after the storm?" },
    { label: "Roughly one in fifteen", reply: "You called it." },
  ],
  `<p>Roughly one in fifteen. Surveys put the figure between 4% and 10%. Another 30% or so carried one copy.</p>
<p>The variant did nobody any good. When the population crashed, a carrier just happened to be among the few survivors; island accounts say he was the ruler and had many children. Pingelap then spent generations in isolation, and every later generation descended from those twenty or so people. As everyone grew related to everyone else, the chance rose that a child got a copy from both parents.</p>
<p>How much can chance matter in a small group? Replay one pond ten times. Start with 20, half blue, half grey, neither with an advantage. Watch blue’s share.</p>
${sim("drift", "Each new generation is drawn from the last, weighted by copying speed. Tap a pie or use the arrow keys to trace one pond.")}
<p>Both colours copy equally fast. Yet within a few dozen generations several lines usually hit 100% or 0. Whichever colour happens to get copied more often has a head start next time. In a small pond a few such accidents can settle things for good. That’s genetic drift.</p>
<p>Give blue a +2% advantage. Keep the pond at 20 and hit Replay a few times. Sometimes blue wins more often, sometimes grey. It’s hard to spot that 2%. Now try 2,000. The same edge usually puts blue firmly ahead. A rough rule is that <strong>selection beats luck only when the advantage times the population size is well above 1.</strong></p>
<p>The more draws you make in a generation, the more the lucky runs and unlucky runs tend to cancel out. What’s left is a smaller fraction of the pond, while that 2% edge favours blue every time.</p>`,
)}
<p>Does every feature of a living thing have a purpose? Many DNA differences between species seem to have spread by chance, doing little good or harm. This is the neutral theory, proposed by the Japanese geneticist Motoo Kimura.</p>
<p>So when you hear "X evolved in order to do Y", it is worth asking first: could it be for nothing at all? A good evolutionary explanation can tell you which observations would prove it wrong.</p>
<p>Remember the valley between the hills? In a small population, luck can sometimes carry a lineage across a shallow valley to a place selection alone would struggle to reach.</p>
<p>Enough of viruses and islands. In your own body, who gets copied down the generations?</p>`,
    },
    {
      title: "Selfish replicators",
      html: `
<p>It isn’t you. You don’t get copied, and your children are not photocopies of you.</p>
<p>What gets copied faithfully, generation after generation, are pieces of information in your DNA, called ${GENE()}s. Seen this way, your body is a machine built by ${GENE()}s to copy themselves, used for one generation and then replaced. The British biologist Richard Dawkins made this view famous in his 1976 book <i>The Selfish Gene</i>.</p>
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
  <div class="genome-bar"><span style="width:45%;color:var(--ink)" class="g-te">About 45%</span><span style="width:53.5%" class="g-other">Other DNA</span><span style="width:1.5%;min-width:0" class="g-cds"></span></div>
  <figcaption>Gold marks DNA left by transposons. The thin strip on the right codes for proteins (about 1.5%). These shares are approximate. Transposons can also leave traces in switches and introns.</figcaption>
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
${sim("maize", "Here the transposon itself jumps out and the gene works again. We mark cells dark as soon as they can make pigment and let them divide in step. On real kernels, spot size gives only a rough clue to timing.")}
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
    { kind: "estimate", text: "The egg is a guide to the gap in one eye’s visual field. The blind spot is about 5.5 degrees wide and 7.5 high; at an arm’s length of about 60 cm it covers roughly 6 by 8 cm. Eyes vary." },
    { kind: "simplified", text: "Cup, pinhole and lens trace one possible route. The hills illustrate the problem of intermediate steps. We don’t know the sequence of changes in our ancestors’ eyes or whether rewiring is impossible." },
    { kind: "estimate", text: "Nearly five metres counts the whole trip from the giraffe’s brainstem down the vagus nerve and back up the left recurrent laryngeal nerve to the voice box." },
    { kind: "simplified", text: "One mistake per copy is a rough guide. The threshold depends on the original’s advantage and which errors matter. The experiment compared equal amounts of viral RNA from cells in a dish." },
    { kind: "mainstream", text: "The oral COVID-19 treatment has limited clinical benefits. In the UK PANORAMIC trial, mostly in vaccinated adults at increased risk, researchers saw no reduction in hospital admissions or deaths." },
    { kind: "estimate", text: "The date, survivor count and ruler’s family history on Pingelap come from oral accounts and genealogies. Some accounts put the survivors at about thirty. Carrier status was inferred. The island figures come from past surveys, and the global estimate includes incomplete forms." },
    { kind: "mainstream", text: "The neutral theory: most DNA differences between species come from drift. This is widely accepted at the molecular level, but how much weight selection carries is still debated." },
    { kind: "estimate", text: "RNA virus error rates of one in ten thousand to one in a hundred thousand per letter, DNA copying errors of about one in ten billion (measured in E. coli), and bacteria outweighing the Earth in about 44 hours (counting a bacterium as a trillionth of a gram): these are orders of magnitude, not exact values." },
    { kind: "simplified", text: "The small simulations on this page are illustrations: their settings were chosen to make each effect visible within a few dozen seconds, not to match real rates." },
  ],
  sources: [
    "Armaly MF (1969). The size and location of the normal blind spot. <i>Arch Ophthalmol</i> 81:192–201. (Blind spot size and location)",
    "Meermeier A et al. (2023). Fine-scale measurement of the blind spot borders. <i>Vision Research</i> 211:108208. (Mapping the edges of the blind spot)",
    "Nilsson DE, Pelger S (1994). A pessimistic estimate of the time required for an eye to evolve. <i>Proc R Soc B</i> 256:53–58. (A model of small steps towards a lens eye)",
    "Ogura A et al. (2013). Loss of the six3/6 controlling pathways might have resulted in pinhole-eye evolution in Nautilus. <i>Scientific Reports</i> 3:1432. (The pinhole eye of the nautilus)",
    "Serb JM, Eernisse DJ (2008). Charting evolution's trajectory: using molluscan eye diversity to understand parallel and convergent evolution. <i>Evolution: Education and Outreach</i> 1:439–447. (How octopus and human eyes are wired)",
    "Wedel MJ (2012). A monument of inefficiency: the presumed course of the recurrent laryngeal nerve in sauropod dinosaurs. <i>Acta Palaeontologica Polonica</i> 57:251–256. (The full path from brainstem to voice box in a giraffe)",
    "Bradwell K et al. (2013). Correlation between mutation rate and genome size in riboviruses: mutation rate of bacteriophage Qβ. <i>Genetics</i> 195:243–251. (Length of Qβ RNA)",
    "Mills DR, Peterson RL, Spiegelman S (1967). An extracellular Darwinian experiment with a self-duplicating nucleic acid molecule. <i>PNAS</i> 58:217–224. (Spiegelman's test tubes)",
    "Kacian DL, Mills DR, Kramer FR, Spiegelman S (1972). A replicating RNA molecule suitable for a detailed analysis of extracellular evolution and replication. <i>PNAS</i> 69:3038–3042. (The 218-letter version)",
    "Eigen M (1971). Selforganization of matter and the evolution of biological macromolecules. <i>Naturwissenschaften</i> 58:465–523. (The error threshold)",
    "Crotty S, Cameron CE, Andino R (2001). RNA virus error catastrophe: direct molecular test by using ribavirin. <i>PNAS</i> 98:6895–6900. (Poliovirus RNA infectivity, Fig. 2 and Tables 2–3)",
    `Kabinger F et al. (2021). ${paper("Mechanism of molnupiravir-induced SARS-CoV-2 mutagenesis", "10.1038/s41594-021-00651-0", "Kabinger et al., Nat Struct Mol Biol 2021")}. <i>Nature Structural & Molecular Biology</i> 28:740–746. (How the oral COVID-19 treatment works)`,
    "UK MHRA (4 November 2021). <a href='https://www.gov.uk/government/news/first-oral-antiviral-for-covid-19-lagevrio-molnupiravir-approved-by-mhra' target='_blank' rel='noopener'>First oral antiviral for COVID-19, Lagevrio (molnupiravir), approved by MHRA</a>. (UK authorisation date)",
    "Butler CC et al. (2023). Molnupiravir plus usual care versus usual care alone as early treatment for adults with COVID-19 at increased risk of adverse outcomes (PANORAMIC): an open-label, platform-adaptive randomised controlled trial. <i>Lancet</i> 401:281–293. (Clinical outcomes in a largely vaccinated population)",
    "Sanjuán R, Nebot MR, Chirico N, Mansky LM, Belshaw R (2010). Viral mutation rates. <i>Journal of Virology</i> 84:9733–9748. (Viral error rates)",
    "Kunkel TA (2004). DNA replication fidelity. <i>Journal of Biological Chemistry</i> 279:16895–16898. (The checks in DNA copying)",
    "Jónsson H et al. (2017). Parental influence on human germline de novo mutations in 1,548 trios from Iceland. <i>Nature</i> 549:519–522. (About 70 new mutations per child)",
    "Hussels IE, Morton NE (1972). Pingelap and Mokil Atolls: achromatopsia. <i>Am J Hum Genet</i> 24:304–309. (The typhoon and family histories)",
    "Morton NE et al. (1972). Pingelap and Mokil Atolls: historical genetics. <i>Am J Hum Genet</i> 24:277–289. (Famine, survivor estimates and the ruling family)",
    "Uyhazi KE, Bennett J (2019). Blinded by the light: a nonhuman primate model of achromatopsia. <i>J Clin Invest</i> 129:513–515. (The account of twenty survivors)",
    "Winick JD et al. (1999). Homozygosity mapping of the achromatopsia locus in the Pingelapese. <i>Am J Hum Genet</i> 64:1679–1685. (Prevalence, carriers and isolation on Pingelap)",
    "Sundin OH et al. (2000). Genetic basis of total colourblindness among the Pingelapese islanders. <i>Nature Genetics</i> 25:289–293. (Inheritance and cone function)",
    "MedlinePlus Genetics. <a href='https://medlineplus.gov/genetics/condition/achromatopsia/' target='_blank' rel='noopener'>Achromatopsia</a>. US National Library of Medicine. (Worldwide prevalence)",
    "Kimura M (1968). Evolutionary rate at the molecular level. <i>Nature</i> 217:624–626. (The neutral theory)",
    "Dawkins R (1976). <i>The Selfish Gene</i>. Oxford University Press.",
    "International Human Genome Sequencing Consortium (2001). Initial sequencing and analysis of the human genome. <i>Nature</i> 409:860–921. (Transposons about 45%, protein-coding about 1.5%)",
    "McClintock B (1950). The origin and behavior of mutable loci in maize. <i>PNAS</i> 36:344–355. (Jumping genes)",
    "Bhattacharyya MK, Smith AM, Ellis THN, Hedley C, Martin C (1990). The wrinkled-seed character of pea described by Mendel is caused by a transposon-like insertion in a gene encoding starch-branching enzyme. <i>Cell</i> 60:115–122. (The wrinkled pea)",
  ],
};
