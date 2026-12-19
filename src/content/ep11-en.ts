import type { Episode } from "./types";
import { markup } from "./markup";

const { bet, sim, story, t } = markup("en");

const ANTIGEN = (w = "antigen") => t(w, "Anything an antibody can grab: a piece of protein on a virus or a bacterium, or a small molecule.");
const ANTIBODY = (w = "antibody") => t(w, "A Y-shaped protein. The tips of its two arms grab one particular shape of molecule, and whatever they grab is marked for removal.");
const BCELL = (w = "B cell") => t(w, "A kind of white blood cell. Each B cell wears one antibody of its own on its surface; once chosen, it copies itself many times over, and some of the copies become factories pouring that antibody into the blood.");
const TCELL = (w = "T cell") => t(w, "Another kind of white blood cell, raised and trained in the thymus. Some kill infected cells; others give B cells the go-ahead.");
const LYMPH = (w = "lymph node") => t(w, "Bean-sized organs scattered around the body, like the ones you can feel at the sides of your neck. Immune cells meet and compete there.");
const THYMUS = (w = "thymus") => t(w, "A small organ behind the breastbone where T cells grow up and are trained. It slowly shrinks after puberty.");
const PROTEIN = (w = "protein") => t(w, "The large molecules that do the work in a cell, each a chain of amino acids folded up. Enzymes, motors, channels, receptors and antibodies are all proteins.");
const MUTATION = (w = "mutations") => t(w, "Copying mistakes. Most are harmless or harmful; a very few happen to help.");
const DIFFUSION = (w = "diffusion") => t(w, "Molecules wandering because random collisions knock them about. Episode 2 worked it out: quick within a millimetre, years over a metre.");
const ION = (w = "ions") => t(w, "Atoms carrying an electric charge. The stars of this episode are sodium (Na⁺) and potassium (K⁺).");
const CHANNEL = (w = "channels") => t(w, "Protein pores in the membrane that, when open, let one kind of ion through. Some are opened by voltage.");
const NEURON = (w = "neuron") => t(w, "A nerve cell. It collects signals at one end and sends them out along a long fibre, the axon.");
const SYNAPSE = (w = "synapse") => t(w, "Where two neurons meet. The first releases a chemical signal there and the second receives it; the connection can be strong or weak.");
const MYELIN = (w = "myelin") => t(w, "Insulation made by other cells wrapping their own membrane round and round a nerve fibre, with a small gap left about every millimetre.");

export const ep11En: Episode = {
  number: 11,
  title: "Two Learning Machines",
  subtitle: "How do nerves and immunity remember a virus or a bell?",
  minutes: 55,

  opening: {
    title: "Molecules no rabbit had ever met",
    html: `
<p>The last episode ended by saying there are two machines inside your body that learn. Let's start with something strange the first one did.</p>
<p>From the late 1910s onwards, Karl Landsteiner, the Austrian doctor who discovered the ABO blood groups, ran a long series of experiments, first in Vienna and later in New York. He took all sorts of small molecules off the chemists' shelves, many of them synthetic, things no rabbit, nor any of its ancestors, could ever have come across. He hooked them onto a ${PROTEIN()}, injected rabbits with them, and a few weeks later took blood to see whether it contained ${ANTIBODY("antibodies")} that grabbed them.</p>
${bet(
  "landsteiner",
  "Would the rabbits make antibodies against molecules they had never met?",
  [
    { label: "No: their ancestors never met them either", reply: "A very reasonable thought: surely an immune system has to know in advance what to defend against? And yet…" },
    { label: "Yes, but vague ones that grab anything similar", reply: "A net that catches anything similar sounds good enough. But the rabbits did something much finer…" },
    { label: "Yes, and they tell apart near-identical twins", reply: "You called it." },
  ],
  `<p>Yes, and they were remarkably picky. Take a ring of carbon atoms and hang the same acid group on it in three places: next door, one along, or directly opposite. Those are three different molecules. Antibodies raised against the "opposite" version grabbed it firmly and all but ignored the "next door" one.</p>
<p>Landsteiner later collected the results in a book, <i>The Specificity of Serological Reactions</i>. It left biology with a puzzle.</p>`,
)}
<p>${ANTIBODY("Antibodies")} are ${PROTEIN()}s, and as episode 4 showed, the shape of every ${PROTEIN()} is written in DNA. But a rabbit's DNA was handed down by its ancestors, written long before these molecules were invented. <strong>How can a genome keep a key ready for a lock that doesn't exist yet?</strong></p>
<p>In 1940 Linus Pauling, the most famous chemist of his day, offered a natural answer: an antibody is a floppy chain that, on meeting an intruder, folds itself around it, the way clay takes the shape of a mould. This was called the instructive theory. It is easy to picture, and it is wrong.</p>
<p>The other answer comes straight out of episode 1: the body has already made an enormous, random variety of antibodies, and an intruder simply <em>picks out</em> the ones that happen to fit.</p>
${bet(
  "repertoire",
  "Roughly how many different antibodies are worn by the B cells flowing through your blood right now?",
  [
    { label: "About 20,000, one per gene", reply: "If it's one gene, one protein, that would be the number. But…" },
    { label: "About a million", reply: "A million is already fifty times the number of genes. But antibodies aren't made straight from one gene each…" },
    { label: "Ten million to a billion", reply: "You called it." },
  ],
  `<p>Somewhere between ten million and a billion. A 2019 study sequenced the antibody genes in the blood of ten people on a huge scale and extrapolated from what it found. And that is only what is circulating at the moment: from the way antibodies are assembled, the number that could be made is several orders of magnitude larger, far more than the number of cells in your body.</p>`,
)}
<p>Yet the gene pieces your DNA uses to build antibodies number only a hundred and something.</p>
<p>How do a hundred-odd pieces make hundreds of millions of antibodies? And how does anything they make happen to fit a brand-new molecule?</p>
<p>This episode is about the two learning machines inside you. The first is the immune system, which reruns the evolution of episode 1 inside your body, in a matter of weeks. The second is the nervous system, which sends its messages on the membrane batteries of episode 3: the fastest nerves carry a signal a metre in about ten milliseconds. Both machines do the same job: they learn, <em>within one lifetime</em>, things the genome could never have written down in advance.</p>`,
  },

  acts: [
    {
      title: "Make them first, choose later",
      html: `
<p>The answer took shape in the 1950s. Niels Jerne in Denmark, David Talmage in the United States and Macfarlane Burnet in Australia argued, one after another, that the body doesn't wait for an intruder before making antibodies to fit it. It has made every sort of antibody already. Each ${BCELL()} makes just one kind and wears it on its surface. When an intruder comes in and happens to be grabbed by some cell's antibody, that cell gets a pass: it divides into two, then four, building a whole army of identical copies, and pours that antibody into the blood. All the other cells stay as they were.</p>
<p>Burnet called this clonal selection. Look at it with the eyes of episode 1 and all three ingredients are there: copying (the chosen cells divide again and again), variety (every cell's antibody is different), limited resources (there is only so much of the intruder, and only the cells that grab some get to divide). The rest is arithmetic.</p>
<p>One question is left: how are all these different antibodies built from a hundred-odd pieces?</p>
${story(
  "Cutting DNA and splicing it back",
  `<p>In 1976, in Basel, the Japanese molecular biologist Susumu Tonegawa and his colleague Nobumichi Hozumi made a blunt comparison. They took DNA from mouse embryos, and DNA from a tumour whose cells churn out one antibody, cut both with the same molecular scissors, and looked at which fragments the two parts of the antibody gene ended up on. In the embryo's DNA the two parts were far apart, on different fragments. In the antibody-making cells they sat side by side.</p>
<p>In other words, as a ${BCELL()} grows up it really does cut its own DNA, throw away the piece in the middle and splice the ends together. This broke the received wisdom that every cell in the body carries the same DNA. In 1987 Tonegawa received the Nobel Prize, alone.</p>`,
)}
<p>Here is how it works, as we now know. First, the shape of an antibody: four protein chains put together in a Y. Two identical long chains, the <strong>heavy chains</strong>, run from the foot of the Y right up to the tips of both arms. Two identical short chains, the <strong>light chains</strong>, each lie along the outside of one arm. The tip of each arm, the part that does the grabbing, is formed by the front ends of one heavy chain and one light chain together.</p>
<p>The front end of the heavy chain is assembled from three pieces called V, D and J, each picked from its own library: one V out of about 40, one D out of 23, one J out of 6. Once they are picked, the DNA between them is cut out and the three are joined, followed by a "base" that is the same in every B cell and makes up the lower half of the Y. The light chain is built the same way from two pieces (a V and a J).</p>
<p>Picking pieces alone gives 40 × 23 × 6, about 5,500 heavy chains, and some 300 light chains; paired up, about 1.8 million combinations. The real variety comes at the joints. As the ends are joined, a few letters are nibbled off either side at random and a few more are added at random, with no rule at all. And these joints fall exactly at the very tips of the antibody's arms, the part that does the grabbing. Think back to the rabbits. The tip grips a little molecule at several points at once, and moving the acid group can put one of them out of reach.</p>
${bet(
  "frame",
  "Letters are added and removed at random at the joints. Remember episode 4: DNA is read three letters at a time. What fraction of these sloppy joins read through properly and make a usable antibody?",
  [
    { label: "Nearly all: the cell must line them up", reply: "Surely something this important isn't left to luck? And yet…" },
    { label: "About a third", reply: "You called it." },
    { label: "About one in a hundred", reply: "Random additions and deletions do throw most joints off. But with words three letters long, there are only three ways to be in or out of step…" },
  ],
  `<p>About a third.</p>
<p>Recall episode 4: once DNA is copied into messenger RNA, the ribosome reads it from the start in groups of three letters, one amino acid per group, until it reaches a group that means "stop". V, J and the base are each laid out in groups of three like this. The finished gene is read from the start of V, so whether the groups after a joint line up depends only on how many letters come before them.</p>
<p>If the letters added and removed at the joints come to a net gain or loss of 3 or 6, or cancel out exactly, the protein just gains or loses an amino acid or two at the joint, and the groups after it still line up. But with a net change of 1, 2 or 4, every group after the joint is out of step. What gets read is a different string of amino acids, the gibberish of episode 4, and before long it usually hits a "stop", so the chain is cut short and no antibody is made. With random additions and removals, the net change lands on a multiple of three about one time in three.</p>
${sim("vdj", "Two joins built slowly, one that slips and one that stays in step, then a hundred at once. Small squares are letters added at the joints; the long notches under V, J and the base mark their own groups of three (schematic).")}
<p>A cell that fails gets another chance: the other copy of the chromosome carries a second set of pieces it can try. If everything fails, the cell dies. It is a very wasteful machine. But the waste buys variety, and with variety nobody needs to know in advance what the intruder will look like.</p>`,
)}`,
    },
    {
      title: "Week 2 and week 8",
      html: `
<p>The first ${BCELL()}s to be chosen usually wear antibodies that only just manage to hold on. But in the weeks after an infection or a vaccine, the antibodies in the blood grip tighter and tighter.</p>
<p>Anything an antibody can grab is called an ${ANTIGEN()}: a piece of protein on the surface of a virus or a bacterium, say, or one of the little molecules from the opening, hung on a protein and injected into the rabbits.</p>
${bet(
  "affinity",
  `In 1964 two American scientists injected rabbits with the same ${ANTIGEN()} and measured how tightly their antibodies gripped at week 2 and at week 8. How much tighter were the later ones?`,
  [
    { label: "About the same: antibodies are fixed once made", reply: "If the chosen ones are simply the chosen ones, that would make sense. But…" },
    { label: "Two or three times tighter", reply: "Sounds reasonable: the same cells, a few more weeks of practice, a little better. But it isn't the same cells practising; new ones take over round after round…" },
    { label: "Tens to a thousand times tighter", reply: "You called it." },
  ],
  `<p>Tens to a thousand times. The most interesting part was the dose: the less the rabbit was given, the more the grip improved, while rabbits given a lot barely improved at all. With little antigen to go round, the ${BCELL()}s compete harder for it; with plenty for everyone, there is nothing to choose between them. Limited resources are what give selection its teeth.</p>`,
)}
<p>A tighter grip means the antibodies themselves are changing. The chosen ${BCELL()}s move into a ${LYMPH()} and gather in small clusters called germinal centres. What happens there is very nearly the pond of episode 1:</p>
<ul>
<li><strong>Furious copying.</strong> At their fastest, these cells divide roughly every 6 to 12 hours.</li>
<li><strong>Deliberate mistakes.</strong> As they divide, a dedicated enzyme sprinkles ${MUTATION()} into the part of the gene that spells out the antibody's tips, about one per thousand letters, roughly a million times the cell's normal error rate. Most other genes are still copied with great care. We still don't quite know how the enzyme singles out that stretch of DNA.</li>
<li><strong>Competing for something scarce.</strong> Some cells in the germinal centre hold up fragments of the intruder. The ${BCELL()}s have to compete to grab them, then show what they grabbed to a ${TCELL()} in exchange for permission to go on living. Those that fail soon kill themselves, as programmed.</li>
</ul>
<p>The winners go back to divide, mutate and compete again, round after round. A B cell with a tighter grip can usually bring back more fragments to show a T cell, so it’s more likely to get the go-ahead. The winners’ descendants then supply a growing share of the antibodies in the blood.</p>
${sim("germinal", "B cells carry their founder’s colour and rings mark mutations. Each half-day round, cells divide and compete for 50 places, with dots beneath the lock and key showing where the best tip fits the invader (schematic).")}
<p>Press play and watch a few rounds. Little by little, key and lock close up and the curve climbs. Sometimes one colour suddenly fills the whole circle: one of its descendants happened to grip especially well and crowded the others out within a few rounds. In 2016 a team gave mouse B cells random colours, a dozen or so, and saw the same thing in real germinal centres: some were taken over by a single colour within weeks, others stayed multicoloured.</p>
<p>Now try the mutation rate. Episode 1 gave two rules: without copying mistakes, selection has nothing to work with; with too many, a good version is lost as soon as it is copied. The germinal centre walks between the two. The tip of the antibody gene is some three hundred letters long, and it picks up a new mistake every two or three divisions, much like the RNA viruses of episode 1 living on the edge of the error threshold. Set the rate to "off", then "too high", and watch each.</p>
<p>So when a ${LYMPH()} swells a little in the days after a vaccine, it is because evolution is running inside it: <strong>episode 1's three ingredients, copying, mistakes and limited room, make a new key inside your body in a few weeks.</strong></p>`,
    },
    {
      title: "Recognising yourself",
      html: `
<p>Make enough keys at random and a few are bound to fit your own front door. Take the ${TCELL()} that gives a B cell permission to go on living. Its own key is assembled at random too. What keeps it from turning on you?</p>
<p>In episode 10, the pancreas released insulin when your blood sugar rose after a meal. Yet a long way from the pancreas, tucked behind your breastbone, some cells make a tiny bit of insulin too. They’re in the ${THYMUS()}, where young T cells grow up.</p>
<details class="story">
<summary style="cursor:pointer;margin-bottom:10px">Why would the thymus make insulin? Who might need a look at that tiny sample?</summary>
<p>A T cell that’s never been outside the thymus. If it’s going to overreact to a scrap of insulin, you’d like to find out while it’s still there.</p>
</details>
<p>Some thymus cells make insulin and ${PROTEIN()}s peculiar to the eye, the thyroid and other organs. They display tiny fragments in holders on their surface, a catalogue of “self”. Remember the gene switches in episode 6? One called AIRE turns on many genes that would usually be silent here. When it fails, samples can go missing, and the immune system can attack several organs at once.</p>
<p>Young T cells face a test in the thymus. Many that react too strongly to the body’s own molecules are eliminated. So are those that can’t even recognise the holders with their samples. The body uses those same holders to show T cells pieces of an intruder. A cell that can’t recognise the holder will miss the warning. Only about 3 to 5% make it out. ${BCELL()}s face a similar test in the bone marrow.</p>
<p>Some still slip through. In type 1 diabetes the immune system attacks the insulin-making cells in the pancreas, breaking one link in the blood-sugar loop of episode 10.</p>
${sim("thymus", "Three young T cells try their keys against the body’s own samples. Set AIRE to “Faulty” and watch the middle cell (three examples, not proportions).<br>The AIRE setting shows how a missing self sample lets a self-reactive T cell escape. AIRE failure itself is rare and affects several organs; ordinary type 1 diabetes has other causes, although people whose thymus makes less insulin have a somewhat higher risk.")}
<p>Back at the contest in the lymph node, some winning B cells leave long-lived descendants called memory B cells. When the same intruder returns, they can raise an army within days.</p>
<p><strong>A vaccine is a rehearsal.</strong> Show the immune system part of the intruder in advance, and the contest can run and leave a memory behind. In episode 13 we’ll meet a vaccine that supplies just the instructions for making the sample.</p>
${bet(
  "flu1918",
  "The flu pandemic of 1918 killed tens of millions. In 2008, researchers found 32 people who had survived it, now aged 91 to 101. Could their blood still deal with the 1918 virus?",
  [
    { label: "No, ninety years is too long", reply: "Ninety years is longer than most memories last. And yet…" },
    { label: "A trace of antibody, but it no longer works", reply: "Like a faded photograph. In fact…" },
    { label: "Yes, and it can still make more", reply: "You called it." },
  ],
  `<p>Yes. The blood of all 32 neutralised the 1918 virus. The researchers also isolated memory B cells from several of them and got them making antibodies again; those antibodies protected mice infected with the virus. Ninety years on, the memory was still there.</p>`,
)}`,
    },
    {
      title: "Signals that run on batteries",
      html: `
<p>What do we mean when we say the body remembers? The second time it meets the same thing, what has physically changed in the body? Think of a colour still on the screen at the end of the contest. The intruder can be long gone and that family of B cells still has living descendants with a key that fits.</p>
<p>Now ring a bell. At first a dog pays little attention. Ring it every time you bring food and soon the sound alone makes the dog salivate. Same bell, same sound. What has changed in the dog?</p>
<p>First the news has to travel. The contest in a lymph node can run for weeks. A message from ear to brain takes a fraction of a second. Yet in episode 2 we found that by ${DIFFUSION()} a molecule takes years to cover a metre. How do nerves carry messages so fast?</p>
${bet(
  "helmholtz",
  "Before 1850 most people assumed nerve signals were as fast as light, too fast ever to measure. That year the German physicist Hermann von Helmholtz measured one using a frog's leg. How fast does a nerve signal travel?",
  [
    { label: "Close to the speed of light, truly unmeasurable", reply: "That is exactly what his teacher Müller thought. But…" },
    { label: "About the speed of sound, 300-odd metres a second", reply: "A bold guess, already a million times slower than light. In fact, slower still…" },
    { label: "About a car on a motorway, 20 or 30 metres a second", reply: "You called it." },
  ],
  `<p>About 27 metres a second, around 100 kilometres an hour. Helmholtz stimulated a frog's nerve at two points, one near the muscle and one farther away, found that the muscle twitched a tiny bit later from the farther point, and divided the distance by the delay. Before this, his teacher Johannes Müller, the most famous physiologist of the day, had written that the speed would probably never be measured.</p>
<p>It's a slightly alarming result: your thoughts and movements travel through your body at the speed of traffic. But that is more than a billion times faster than ${DIFFUSION()}, and it covers a metre in a few tens of milliseconds.</p>`,
)}
<p>How does it work? Not like a wire, with a current flowing all the way along the nerve. A nerve fibre is a row of charged batteries. As in episode 3, pumps in the membrane work without a break, only this time they move sodium and potassium instead of protons: sodium ${ION()} are pumped out, potassium ions in. Both carry positive charge. But in a resting nerve the open channels let potassium through much more readily than sodium, so some of the potassium crowded inside leaks out, taking positive charge with it. That sets up a difference across the membrane, the inside sitting about 70 millivolts below the outside.</p>
<p>When a signal comes, the sodium ${CHANNEL()} in one small patch of membrane open, sodium ions rush in down the slope, and the voltage of that patch flips to positive. There’s a short local current inside the fibre as the incoming positive charges push on their neighbours, raising the voltage at the next patch. The flipped voltage opens the sodium channels next door, and that patch flips in turn, and so on: a little wave of flipping runs along the nerve like a lit fuse. Behind it, potassium channels open and potassium flows out, pulling the voltage back; a patch that has just flipped needs a moment's rest before it can flip again, so the wave only runs forward, never back. The sodium gates briefly lock shut after opening and need the voltage to fall before they can open again.</p>
<p><strong>The ions only cross the membrane, a few nanometres; what runs along the nerve is the opening of doors.</strong></p>
${sim("spike", "Two equally thin fibres, the lower one wrapped in sections with gaps between them. The probes record voltage at the same distance. Watch in slow motion where sodium (dots) enters and potassium (squares) leaves during a pulse that lasts just a millisecond or two.")}
${story(
  "The squid's giant nerve",
  `<p>From 1939, Alan Hodgkin and Andrew Huxley in Britain studied nerves using squid. A squid has a nerve that fires its jet-propelled escape, half a millimetre to a millimetre thick, wide enough to slide a fine silver wire inside as an electrode. The war interrupted them; afterwards they took up the measurements again, split a nerve impulse into two currents, one of sodium and one of potassium, and wrote down a set of equations.</p>
<p>Could the equations produce, on their own, a signal that travels? There were no usable computers yet, so Huxley worked it through step by step on a hand-cranked calculator. It took him about three weeks. The shape and speed of the wave he computed came out close to those of a real squid nerve. In 1963 the two shared a Nobel Prize.</p>`,
)}
<p>The squid's trick is size: the thicker a nerve fibre, the faster the signal. A wider fibre puts up less resistance to the local current, so the voltage rises faster in the stretch ahead. But your nerves are packed with thousands of fibres; they can't all be that thick.</p>
${bet(
  "myelin",
  "In the squid's nerve, about half a millimetre thick, the signal travels at about 25 metres a second. Your fastest nerve fibres are about one twenty-fifth as thick. How fast do they go?",
  [
    { label: "Much slower, a metre or two a second", reply: "If thicker is faster, that's what you'd expect. But…" },
    { label: "About the same as the squid", reply: "Keeping up with the squid at a twentieth of the thickness would already need a trick. In fact the trick does more than that…" },
    { label: "Several times faster than the squid", reply: "You called it." },
  ],
  `<p>The fastest reach about a hundred metres a second. The secret is insulation. Other cells wrap their own membrane round and round the fibre, dozens of layers, forming ${MYELIN()}, with a small gap left about every millimetre. Ions can only cross at the gaps, so the signal jumps from one gap to the next. Watch the lower fibre in the animation above.</p>`,
)}
<p>Very little current leaks out through the insulation, so enough reaches the next gap to open the sodium gates there. That saves waiting for sodium gates to open patch by patch along the way.</p>
<p>${MYELIN("Myelin")} also saves power: the pumps only need to move ions back at the gaps. That matters, because firing is expensive. Your brain is 2% of your body weight but uses about 20% of your energy at rest, and much of that goes on the pumps: after every impulse, the ions that rushed in and out have to be moved back so the batteries are charged again.</p>
<p>Here the two machines meet. In multiple sclerosis the immune system mistakes ${MYELIN()} for an enemy. As the insulation is stripped away patch by patch, signals slow down and get lost, and patients have blurred vision and weak hands and feet.</p>`,
    },
    {
      title: "Writing experience into connections",
      html: `
<p>The bell falls silent. The electrical impulse is gone too. How can the dog remember anything the next time the bell rings? Look where the message changes hands. A ${NEURON()} passes it to the next through a ${SYNAPSE()}.</p>
<p>Your brain has about 86 billion neurons and roughly a hundred trillion synapses. In 2024 a team sliced a single cubic millimetre of human cortex into more than five thousand sections, imaged each one and put them back together; in that one tiny piece they counted 57,000 cells and 150 million synapses.</p>
${bet(
  "wiring",
  "Your genome is about 3 billion letters long. Is that enough to write down, for every synapse, which neuron connects to which?",
  [
    { label: "Plenty", reply: "Three billion is a big number. But…" },
    { label: "Just about", reply: "That would be a neat coincidence. Count the synapses, though: your brain has about a hundred trillion…" },
    { label: "Short by hundreds of thousands of times", reply: "You called it." },
  ],
  `<p>Short by hundreds of thousands of times. A rough sum: a hundred trillion synapses, each needing to say which of 86 billion neurons it connects to. Written in DNA's four letters, that takes about 18 letters per synapse, close to two million billion letters in all, six hundred thousand times the whole genome. And that's before saying how strong each connection is.</p>`,
)}
<p>So the genome doesn't write a wiring diagram. It writes rules: what kinds of cell to make, roughly where they should grow, and then let experience adjust the rest. In 1949 the Canadian psychologist Donald Hebb guessed at one such rule: if cell A repeatedly helps make cell B fire, the connection from A to B gets stronger. It was later turned into a slogan: cells that fire together wire together.</p>
<p>In 1973 Tim Bliss and Terje Lømo found it in the hippocampus of rabbits, a part of the brain involved in memory. A burst of rapid stimulation made the synapses on one pathway fire together, and afterwards that pathway passed on stronger signals, for hours. In later experiments the strengthening lasted days, even weeks.</p>
<p>At many synapses in the hippocampus, A fires and releases a chemical that opens receptors on B's membrane (the signal-catching proteins of episode 9); these ones are also gates, letting positive ions in. When B fires, the rise in voltage dislodges a magnesium ion blocking a second kind of gate, and calcium ions pour in if A's chemical is bound there too. That rush of calcium can bring more gates of the first kind to this very synapse, so the same puff from A now pushes B closer to firing.</p>
${sim("hebb", "Thicker lines mean stronger connections from the bell and food inputs. The salivation neuron fires when the signals arriving together add up to the threshold (schematic).")}
<p>Ring the bell once and notice the thin blue line. Try Bell + food a few times, letting the neuron on the right fire each time. Once the flashes have died away, look at the blue line again. When its strength reaches the threshold, the bell alone is enough. This little model offers a stripped-down explanation for the salivating dogs in Pavlov’s experiments.</p>
<p>Notice how local the rule is: each ${SYNAPSE()} only knows what the cells at its two ends have just done, not what the brain as a whole is learning. Like the molecules that paint stripes on an embryo in episode 9, there is no master plan, only one small rule carried out in countless places at once.</p>
<p>Children's brains do something even more like episode 1: they first grow far more ${SYNAPSE()}s than an adult has, then prune away the ones that are rarely used. Make too many, then choose by use.</p>
<p>So the second time round, what has physically changed? You can point to it in each picture.</p>
<ul>
<li>In the lymph node, a family of B cells that recognised the intruder has multiplied and left memory cells behind.</li>
<li>Even in silence, the blue line is thicker: that synapse now has more receptor gates, so the same signal crossing it has more effect on the next neuron.</li>
</ul>
<p>Episode 1 described two kinds of "why": how something works within one lifetime, and how it came about over many generations. These two machines slot a layer in between: <strong>where the genome can't write down the answer, it writes down a way of finding the answer within one lifetime.</strong></p>`,
    },
  ],

  ending: {
    title: "When the trouble is \"self\"",
    html: `
<p>Both learning machines work for the body as a whole. The immune system keeps out replicators from outside; the nervous system makes thirty trillion cells run, dodge and forage as one.</p>
<p>But remember what episode 2 said: whenever a new level appears, it has to keep its own members in line. Every cell in your body carries a complete genome, and every one of them can copy itself. They are part of you, and they are replicators too.</p>
<p>The immune system's skill is spotting what isn't you, and it goes to great lengths to learn to leave you alone. So what if the trouble is you?</p>
<p>What if the body's own cells stop cooperating? Next episode: <strong>Traitors Within</strong>.</p>`,
  },

  keep: "Your body has two learning machines: the immune system reruns episode 1's evolution in your lymph nodes and makes a new key in weeks; the nervous system sends a signal in milliseconds on membrane batteries and rewrites its connections by \"fire together, strengthen\". Where the genome can't write down the answer, it writes down a way to find it.",
  caveats: [
    { kind: "estimate", text: "Ten million to a billion kinds of antibody in the blood at once: a statistical extrapolation of heavy-chain clonotypes from sequenced samples (Briney et al. 2019), with the methods differing by tens of times; the number that could be made (10¹⁶ to 10¹⁸) is a theoretical figure assuming heavy and light chains pair at random." },
    { kind: "estimate", text: "The number of pieces varies between people: about 38 to 46 V, 23 D and 6 J for the heavy chain; for the two kinds of light chain, thirty-odd V and four or five J each. \"A hundred and something\" counts usable pieces only." },
    { kind: "simplified", text: "\"About a third read through\" refers to each join; joins can also create a stop signal, so the true share is a little different. A cell that fails can try again on its other chromosome and with the other kind of light chain." },
    { kind: "estimate", text: "How much the grip improves depends on the dose: in Eisen and Siskind's rabbits, a moderate dose improved by roughly 60 to 250 times between weeks 2 and 8, and the average went up about a thousandfold from the first week or two to the first month or two; at high doses there was almost no change." },
    { kind: "estimate", text: "Germinal-centre cells dividing every 6 to 12 hours describes the fastest phase of expansion; the mutation rate of the antibody gene, about one per thousand letters per division, varies between estimates." },
    { kind: "estimate", text: "About 3 to 5% of T cells leave the thymus: most of the rest die because they recognise nothing, and only about 5% are removed for reacting too strongly to self." },
    { kind: "debated", text: "The 1918 survivors' memory: in the decades since, these people may have met related flu viruses, so their memory was not necessarily left unrefreshed for ninety years." },
    { kind: "estimate", text: "Helmholtz's series of measurements ranged from about 26 to 35 metres a second; the squid's giant nerve conducts at about 25 m/s at 20°C, and the fastest human fibres at about 80 to 120 m/s. Conduction speed also depends on temperature." },
    { kind: "estimate", text: "The brain's 2% of body weight and 20% of resting energy are commonly quoted round numbers; that most of the cost of signalling goes on the pumps comes from a model of rodent grey matter (Attwell and Laughlin 2001)." },
    { kind: "estimate", text: "The sum showing the genome can't hold the wiring is rough: it only counts which neuron each synapse connects to, choosing one of 86 billion each time; real wiring follows many regularities and need not be listed one by one." },
    { kind: "simplified", text: "The two gates illustrate one way synapses strengthen. A large enough rise in voltage at the synapse can dislodge the magnesium ion even if the receiving cell never fires a full impulse." },
    { kind: "mainstream", text: "That synapses strengthen when they fire together is a mainstream view of an important basis of learning and memory; exactly how memories are stored is still being worked out. \"Cells that fire together wire together\" is a later slogan (Shatz 1992), not Hebb's own words." },
    { kind: "mainstream", text: "Multiple sclerosis is caused by the immune system attacking myelin; this is the mainstream view, though why it happens is not fully understood. Type 1 diabetes is likewise an autoimmune disease." },
    { kind: "simplified", text: "The animations and models are schematic: the number of pieces, the shapes of lock and key, the speed ratio of the two fibres and the strengths of the bell and food connections were chosen to make things easy to see." },
  ],
  sources: [
    "Landsteiner K, van der Scheer J (1927). On the influence of acid groups on the serological specificity of azoproteins. <i>Journal of Experimental Medicine</i> 45:1045–1056. (Rabbits telling apart molecules that differ only in position)",
    "Landsteiner K (1936). <i>The Specificity of Serological Reactions</i>. Charles C Thomas.",
    "Pauling L (1940). A theory of the structure and process of formation of antibodies. <i>Journal of the American Chemical Society</i> 62:2643–2657. (The instructive theory)",
    "Jerne NK (1955). The natural-selection theory of antibody formation. <i>PNAS</i> 41:849–857.",
    "Talmage DW (1957). Allergy and immunology. <i>Annual Review of Medicine</i> 8:239–256. (Selection acts on cells, not on antibody molecules)",
    "Burnet FM (1957). A modification of Jerne's theory of antibody production using the concept of clonal selection. <i>Australian Journal of Science</i> 20:67–69. (Clonal selection)",
    "Briney B, Inderbitzin A, Joyce C, Burton DR (2019). Commonality despite exceptional diversity in the baseline human antibody repertoire. <i>Nature</i> 566:393–397. (How many antibodies are in the blood)",
    "Hozumi N, Tonegawa S (1976). Evidence for somatic rearrangement of immunoglobulin genes coding for variable and constant regions. <i>PNAS</i> 73:3628–3632. (Cutting DNA and splicing it back)",
    "IMGT, the international ImMunoGeneTics information system. IG and TR number of genes: human. <a href=\"https://www.imgt.org\">imgt.org</a> (Numbers of gene pieces)",
    "Eisen HN, Siskind GW (1964). Variations in affinities of antibodies during the immune response. <i>Biochemistry</i> 3:996–1008. (Antibodies gripping tighter, most at low doses)",
    "Victora GD, Nussenzweig MC (2012). Germinal centers. <i>Annual Review of Immunology</i> 30:429–457.",
    "Odegard VH, Schatz DG (2006). Targeting of somatic hypermutation. <i>Nature Reviews Immunology</i> 6:573–583. (The rate of deliberate mistakes)",
    "Tas JMJ et al. (2016). Visualizing antibody affinity maturation in germinal centers. <i>Science</i> 351:1048–1054. (Multicoloured germinal centres)",
    "Anderson MS et al. (2002). Projection of an immunological self shadow within the thymus by the Aire protein. <i>Science</i> 298:1395–1401. (A catalogue of self in the thymus)",
    "Yu X et al. (2008). Neutralizing antibodies derived from the B cells of 1918 influenza pandemic survivors. <i>Nature</i> 455:532–536. (Memory ninety years on)",
    "Helmholtz H (1850). Messungen über den zeitlichen Verlauf der Zuckung animalischer Muskeln und die Fortpflanzungsgeschwindigkeit der Reizung in den Nerven. <i>Archiv für Anatomie, Physiologie und wissenschaftliche Medicin</i>, 276–364. (The speed of a nerve signal)",
    "Hodgkin AL, Huxley AF (1952). A quantitative description of membrane current and its application to conduction and excitation in nerve. <i>Journal of Physiology</i> 117:500–544. (The squid nerve and the equations)",
    "Huxley AF (1963). The quantitative analysis of excitation and conduction in nerve. Nobel lecture. (Weeks on a hand-cranked calculator)",
    "Hartline DK, Colman DR (2007). Rapid conduction and the evolution of giant axons and myelinated fibers. <i>Current Biology</i> 17:R29–R35. (Thick nerves and myelin, two routes to speed)",
    "Attwell D, Laughlin SB (2001). An energy budget for signaling in the grey matter of the brain. <i>Journal of Cerebral Blood Flow and Metabolism</i> 21:1133–1145. (The energy cost of firing)",
    "Shapson-Coe A et al. (2024). A petavoxel fragment of human cerebral cortex reconstructed at nanoscale resolution. <i>Science</i> 384:eadk4858. (Cells and synapses in a cubic millimetre of cortex)",
    "Azevedo FAC et al. (2009). Equal numbers of neuronal and nonneuronal cells make the human brain an isometrically scaled-up primate brain. <i>Journal of Comparative Neurology</i> 513:532–541. (86 billion neurons)",
    "Hebb DO (1949). <i>The Organization of Behavior</i>. Wiley. (Hebb's rule)",
    "Bliss TVP, Lømo T (1973). Long-lasting potentiation of synaptic transmission in the dentate area of the anaesthetized rabbit following stimulation of the perforant path. <i>Journal of Physiology</i> 232:331–356. (Synapses strengthened in the hippocampus)",
    "Huganir RL, Nicoll RA (2013). AMPARs and synaptic plasticity: the last 25 years. <i>Neuron</i> 80:704–717. (How a synapse gets stronger)",
    "Huttenlocher PR, Dabholkar AS (1997). Regional differences in synaptogenesis in human cerebral cortex. <i>Journal of Comparative Neurology</i> 387:167–178. (Too many synapses first, then pruning)",
  ],
};
