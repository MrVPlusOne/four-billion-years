import type { Episode } from "./types";
import { markup } from "./markup";

const { bet, sim, story, bridge, t, paper } = markup("en");

const CHANNEL = (w = "channels") => t(w, "Protein pores in the membrane that, when open, let one kind of ion through. Some are opened by voltage.");
const REFRACTORY = (w = "refractory period") => t(w, "The brief recovery period after a patch fires. At first it cannot fire again. As some sodium channels recover, a stronger push can make it fire.");

export const ep11En: Episode = {
  number: 11,
  title: "Two Learning Machines",
  subtitle: "How do nerves and immunity remember a virus or a bell?",
  minutes: 55,

  opening: {
    title: "Molecules no rabbit had ever met",
    html: `
<p>From the late 1910s onwards, Karl Landsteiner, the Austrian doctor who discovered the ABO blood groups, ran a long series of experiments, first in Vienna and later in New York. He took all sorts of small molecules off the chemists' shelves, many of them synthetic, things no rabbit, nor any of its ancestors, could ever have come across. He hooked them onto a protein, injected rabbits with them, and a few weeks later took blood to see whether it contained antibodies that grabbed them.</p>
${bet(
  "landsteiner",
  "Would the rabbits make antibodies against molecules they had never met?",
  [
    { label: "No: their ancestors never met them either", reply: "A very reasonable thought: surely an immune system has to know in advance what to defend against? And yet…" },
    { label: "Yes, but vague ones that grab anything similar", reply: "A net that catches anything similar sounds good enough. But the rabbits did something much finer…" },
    { label: "Yes, and they tell apart near-identical twins", reply: "You called it." },
  ],
  `<p>Yes, and they were remarkably picky. Take a ring of carbon atoms joined to the protein at one point, and hang the same acid group on it in three places relative to that point: next door, one along, or directly opposite. Those are three different molecules. Antibodies raised against the "opposite" version grabbed it firmly and all but ignored the "next door" one.</p>
<p>The tip of an antibody grips a small molecule at several points at once. Move the acid group and one of those points may slip out of reach. Landsteiner collected his findings in a book, <i>The Specificity of Serological Reactions</i>.</p>
<p>But an antibody is a protein. Its recipe has to be written in DNA, and the rabbit inherited its DNA from ancestors that lived long before anyone made these molecules. <strong>How can a genome keep a key ready for a lock that doesn't exist yet?</strong></p>
<p>In 1940 the chemist Linus Pauling suggested that a floppy chain folded itself around the intruder, the way clay takes the shape of a mould. This was the instructive theory. Another idea turned the story round. The keys are ready first. When the lock arrives, it picks out a key that fits.</p>`,
)}
<p>White blood cells called B cells make antibodies. Each B cell wears the kind it makes on its surface.</p>
${bet(
  "repertoire",
  "Roughly how many different antibodies are worn by the B cells flowing through your blood right now?",
  [
    { label: "About 20,000, one per gene", reply: "If it's one gene, one protein, that would be the number. But…" },
    { label: "About a million", reply: "A million is already fifty times the number of genes. But antibodies aren't made straight from one gene each…" },
    { label: "Ten million to a billion", reply: "You called it." },
  ],
  `<p>Somewhere between ten million and a billion. ${paper("A 2019 study", "10.1038/s41586-019-0879-y", "Briney et al., Nature 2019")} sequenced the antibody genes in the blood of ten people on a huge scale and extrapolated from what it found. And that is only what is circulating at the moment: from the way antibodies are assembled, the number that could be made is several orders of magnitude larger, far more than the number of cells in your body.</p>
<p>With that many keys to choose from, even a brand-new lock stands a chance of finding a fit. That’s the trick the immune system uses. Make the keys first, then choose.</p>`,
)}
<p>Yet each B cell starts with the same hundred-odd pieces of DNA to make antibodies from. How do the cells come up with different answers?</p>`,
  },

  acts: [
    {
      title: "Make them first, choose later",
      html: `
<p>An intruder bumps into a B cell and an antibody on the surface catches it. That cell now has a chance to divide into two, then four. Some of its descendants pour that particular antibody into the blood. Niels Jerne, David Talmage and Macfarlane Burnet pieced the idea together in the 1950s. Burnet called it clonal selection. It’s the arithmetic of episode 1 again. The cells differ, there’s only so much to go round, and the family that gets a grip multiplies.</p>
<p>In Basel in 1976, Nobumichi Hozumi and Susumu Tonegawa compared two samples of mouse DNA. One came from embryos, the other from a tumour whose cells churned out an antibody. In the embryos, two stretches of DNA needed to make the antibody lay far apart.</p>
${bet(
  "antibody-dna",
  "Where were those two stretches in the antibody-making cells?",
  [
    { label: "Just as far apart, but now switched on", reply: "In episode 6, a cell could change jobs just by turning a page. This time the pages themselves had changed." },
    { label: "Closer together, with the DNA rejoined", reply: "You called it." },
    { label: "Just as far apart, with many extra copies of the whole region", reply: "Extra copies of the plans might help a busy factory. What caught the researchers’ eye was where the words lay on the page." },
  ],
  `<p>Closer together. In the embryos the two stretches turned up on separate fragments of DNA. In the antibody-making cells they turned up together on a single fragment shorter than either of the first two.</p>
${story(
  "Rearranging the pages",
  `<p>The gut cell in episode 6 had closed the pages for making a tail, but the pages were still there. A developing B cell really does cut its DNA, throw away a stretch in the middle and join the ends. In 1987 Tonegawa won the Nobel Prize outright.</p>`,
)}
<p>Look at an antibody. Four protein chains make up a Y. Two identical long chains, the heavy chains, run from the foot of the Y right up to the tips of both arms. Two identical short chains, the light chains, each lie along the outside of one arm. The tip of each arm, the part that does the grabbing, is formed by the front ends of one heavy chain and one light chain together.</p>
<p>The tip of a heavy chain is built from three pieces, V, D and J, each picked from its own library. A fairly standard base follows, forming the lower part of the Y. A light chain needs just two pieces, V and J, for its tip.</p>
<p>Pair a heavy chain with a light chain and you have a key. The real variety comes at the joints, right at the tip where the antibody takes hold. A few letters can go missing or turn up at random where the pieces meet. Will the words beyond the join still make sense?</p>
${sim("vdj", "Two joins built slowly, one that slips and one that stays in step, then a hundred at once. Small squares are letters added at the joints; the long notches under V, J and the base mark their own groups of three (schematic).")}
<p>Remember the ribosome in episode 4? It reads messenger RNA in groups of three letters, one amino acid per group, until it hits a stop. Here it starts at the beginning of V. If the letters added and lost at the joints cancel out, or there’s a net gain or loss of three or six letters, the groups farther down still line up.</p>
<p>A difference of one, two or four puts every word that follows out of step. The ribosome reads out a different string of amino acids and usually hits a stop before it gets far. A random join can line up, slip one place or slip two. Roughly one in three lines up. Whether the key will work is another question.</p>
<p>A cell that fails gets another chance: the other copy of the chromosome carries a second set of pieces it can try. If everything fails, the cell dies. It is a very wasteful machine. But the waste buys variety, and with variety nobody needs to know in advance what the intruder will look like.</p>`,
)}
<p>One of the keys has found a lock it fits. What happens to the family carrying that key over the next few weeks?</p>`,
    },
    {
      title: "Week 2 and week 8",
      html: `
<p>In 1964 Herman Eisen and Gregory Siskind gave rabbits different amounts of the same antigen. An antigen is anything an antibody can grab, perhaps a bit of protein on the surface of a virus, or a small molecule attached to a protein.</p>
${bet(
  "affinity-weeks",
  "Take the group that got the lowest dose. How tightly did the antibodies in their blood grip the same antigen at week 8 compared with week 2?",
  [
    { label: "About the same: antibodies are fixed once made", reply: "If the chosen ones are simply the chosen ones, that would make sense. But…" },
    { label: "Two or three times tighter", reply: "Sounds reasonable: the same cells, a few more weeks of practice, a little better. But it isn't the same cells practising; new ones take over round after round…" },
    { label: "Tens to hundreds of times tighter", reply: "You called it." },
  ],
  `<p>Tens to hundreds of times tighter. You can follow ${paper("the same rabbits over time", "10.1371/journal.pone.0139222", "Kang et al., PLoS ONE 2015")} in the published tables. In the highest-dose group the grip barely changed. When antigen is scarce, B cells compete harder for it. With enough for everyone, there’s little to choose between them.</p>
<p>A key doesn’t wear itself into a better fit. A few weeks later, a different batch of antibodies is circulating in the blood. To see where they came from, look inside a lymph node. The selected B cells gather there in little clusters called germinal centres.</p>
${sim("germinal", "Families have their own symbols and bands here, though colours can repeat in real images. Positions are schematic and the lottery is a control. The model counts matches and errors per key tooth, with no conversion to binding strength or errors per DNA letter.")}
<p>The winners divide, mutate and compete again. Which family has the most descendants in the coloured bands? Check the plot below. Do their keys fit any better? Turn errors off and even a lottery can leave just one family. In 2016 researchers marked mouse B cells at random with a dozen or so colours. Within weeks some germinal centres were almost all one colour while others stayed multicoloured. Testing the antibodies showed that several families could improve side by side.</p>
<p>Remember the pond in episode 1? Without copying mistakes you’re stuck choosing among the same keys. Make too many and a good version is lost as soon as it’s copied. The germinal centre steers between the two.</p>
<p>A dedicated enzyme puts about one mistake per thousand letters into the stretch of gene for the antibody's tip, roughly a million times the cell's normal error rate, while most other genes are still copied with great care; we still don't quite know how it singles out that stretch. The tip of the antibody gene is some three hundred letters long, and it picks up a new mistake every two or three divisions.</p>
<p>So when a lymph node swells a little after a vaccine, it is partly because evolution is running inside it: <strong>episode 1's three ingredients, copying, mistakes and limited room, make a new key inside your body in a few weeks.</strong></p>`,
)}
<p>What if one of the keys happens to fit your own front door?</p>`,
    },
    {
      title: "Recognising yourself",
      html: `
<p>In a lymph node a B cell has caught something. Before it can go on, it has to show a scrap of its catch to another white blood cell and get the go-ahead. The one standing guard is a T cell. But chance had a hand in making its key too. Who checks the guard?</p>
<p>In episode 10, the pancreas released insulin when your blood sugar rose after a meal. Yet a long way from the pancreas, tucked behind your breastbone, some cells make a tiny bit of insulin too. They’re in the thymus, where young T cells grow up.</p>
<p>That tiny sample of insulin is for T cells that have never been outside the thymus. If one is going to overreact to a scrap of insulin, you’d like to find out while it’s still there.</p>
<p>Some thymus cells make insulin and proteins peculiar to the eye, the thyroid and other organs. They display tiny fragments in holders on their surface, a catalogue of “self”. Remember the gene switches in episode 6? One called AIRE turns on many genes that would usually be silent here. When it fails, samples can go missing, and the immune system can attack several organs at once.</p>
<p>Young T cells in the thymus have their keys tested against the body’s own samples. B cells face a similar test in the bone marrow.</p>
${sim("thymus", "Three young T cells are tested one at a time, then the test runs again with AIRE faulty (three examples, not proportions).")}
<p>Some still slip through. In type 1 diabetes the immune system attacks the insulin-making cells in the pancreas, breaking one link in the blood-sugar loop of episode 10.</p>
<p>Back in the lymph node, some B cells leave long-lived descendants called memory B cells. When the same intruder returns, they can raise an army within days.</p>
<p><strong>A vaccine is a rehearsal.</strong> Give the immune system a glimpse of part of an intruder in advance. When the real thing arrives, it’s a familiar face.</p>
${bet(
  "flu1918",
  "The flu pandemic of 1918 killed tens of millions. A study published in 2008 looked at 32 people who had lived through it, now aged 91 to 101. Could their blood still deal with the 1918 virus?",
  [
    { label: "No, ninety years is too long", reply: "Ninety years is longer than most memories last. And yet…" },
    { label: "A trace of antibody, but it no longer works", reply: "Like a faded photograph. In fact…" },
    { label: "Yes, and it can still make more", reply: "You called it." },
  ],
  `<p>Yes. All 32 had antibodies that recognised the 1918 virus. The researchers looked more closely at eight of them. Seven still had B cells that could make antibodies against it. Antibodies from three donors even protected mice infected with the virus.</p>
<p>If a memory can last nearly ninety years, why have a flu jab every year? The face those people recognised was still the one from 1918. As we saw in episode 1, flu viruses are sloppy copiers. By next season the proteins on the surface may have changed enough that last year’s keys no longer fit so well. Protection from vaccination also fades with time.</p>`,
)}
<p>And where does the body keep the memory of a sound, say the ringing of a bell?</p>`,
    },
    {
      title: "Signals that run on batteries",
      html: `
<p>Ring a bell and a dog barely reacts. Ring it every time before you feed the dog, and soon the sound alone makes it salivate. The bell hasn’t changed. The dog has.</p>
<p>First follow the sound into the brain. A message from the ear gets there in a fraction of a second. Yet in episode 2 we found that by diffusion a molecule takes years to cover a metre.</p>
${bet(
  "helmholtz",
  "Before 1850 most people assumed nerve signals were as fast as light, too fast ever to measure. That year the German physicist Hermann von Helmholtz measured one using a frog's leg. How fast does a nerve signal travel?",
  [
    { label: "Close to the speed of light, truly unmeasurable", reply: "That is exactly what his teacher Müller thought. But…" },
    { label: "About the speed of sound, 300-odd metres a second", reply: "A bold guess, already a million times slower than light. In fact, slower still…" },
    { label: "About a car on a motorway, 20 or 30 metres a second", reply: "You called it." },
  ],
  `<p>About 27 metres a second, around 100 kilometres an hour. Helmholtz stimulated a frog's nerve at two points, one near the muscle and one farther away, found that the muscle twitched a tiny bit later from the farther point, and divided the distance by the delay. Before this, his teacher Johannes Müller, the most famous physiologist of the day, had written that the speed would probably never be measured.</p>
<p>It's a slightly alarming result: your thoughts and movements travel through your body at the speed of traffic. But that is more than a billion times faster than diffusion, and it covers a metre in a few tens of milliseconds.</p>`,
)}
<p>A nerve doesn’t carry a single current all the way along its length like a wire. A nerve is really a bundle of long, thin fibres, each one an outgrowth of a single nerve cell, and each fibre is more like a row of charged batteries. As in episode 3, pumps in the membrane work without a break, only this time they move sodium and potassium instead of protons: sodium ions are pumped out, potassium ions in. Both carry positive charge. But in a resting nerve the open channels let potassium through much more readily than sodium, so some of the potassium crowded inside leaks out, taking positive charge with it. That sets up a difference across the membrane, the inside sitting about 70 millivolts below the outside.</p>
<p>When a signal comes, the membrane opens its doors one small patch after another. The top half is a short stretch of membrane seen side on: outside above, the inside of the fibre below, and in each patch one sodium ${CHANNEL("channel")} and one potassium channel. The bottom half shows the voltage inside the fibre at every point, lined up with the patches above.</p>
${sim("impulse", "Start with the first four slow-motion sketch steps (−70 and −55 mV are approximate). Once you place the bet below, you can also stimulate any of the seven patches on a squid-channel model; deeper orange means higher voltage.")}
<p><strong>No single ion has to travel the length of the nerve; what runs from end to end is one patch after another opening its doors.</strong></p>
<p>What if we put an electrode halfway along a resting nerve fibre?</p>
${bet(
  "midfibre",
  "Touch an electrode to the middle of a resting, uniform nerve fibre and give a brief electrical pulse strong enough to make that patch fire. Which way does the signal go?",
  [
    { label: "Only towards the usual sending end: the fibre is a one-way street", reply: "In the body, signals usually do travel that way. Ask yourself, though: at rest, do those membrane batteries make one end of the fibre higher than the other?" },
    { label: "Out towards both ends at once, stopping there without bouncing back", reply: "You called it." },
    { label: "Out towards both ends, then bouncing back from the ends", reply: "Waves on a rope really do bounce back from the end. For this wave to turn back, though, what would the membrane right behind it have to do?" },
  ],
  `<p>Out towards both ends at once, stopping there without bouncing back.</p>
<p>When a torch is lit, the battery holds a voltage difference across the two sides of the bulb, driving current through it one way. Now look at our resting nerve fibre: at every spot the 70-millivolt drop sits between outside and inside the membrane, while along the fibre from end to end the line is flat. Trigger patch 4 in the middle and it flips positive while both neighbours still sit low, creating a downhill slope on either side; neither neighbour has fired yet, so two waves set off in opposite directions. Press “Next step” to follow the waves, then “Try both ends” to make them meet. After “Try it” you can tap any numbered patch.</p>
${sim("impulse", "Squid-channel model: start from patch 4 in the middle, then see what happens when two waves meet. Deeper orange means higher voltage; black dots mark when each site crosses 0 mV.", { start: "middle" })}
<p>In a living body, many neurons open the first doors on their long fibre near its start, close to the cell body. Ahead of the wave, every patch is rested and ready; right behind it, the sodium channels that just opened have shut and locked themselves in their ${REFRACTORY()}, temporarily unable to reopen, so the signal cannot travel back and runs down the fibre towards its tips instead.</p>
${bridge(
  `<p>A nerve fibre is often compared to a wire, yet it behaves much more like a gunpowder fuse: neither end is higher than the other, so light one end and it burns to the other, light the middle and two flames run out both ways, and neither flame turns back because the stretch behind it has just burned.</p>
<p>A fuse burns once and is gone. A nerve fibre can fire again as its sodium channels recover. Pumps keep the ion gradients topped up in the background. Some neurons in the hearing pathway can fire hundreds of times a second.</p>`,
)}`,
)}
${story(
  "The squid's giant nerve",
  `<p>From 1939, Alan Hodgkin and Andrew Huxley in Britain studied nerves using squid. A squid has a nerve that fires its jet-propelled escape, half a millimetre to a millimetre thick, wide enough to slide a fine silver wire inside as an electrode. The war interrupted them; afterwards they took up the measurements again, split a nerve impulse into two currents, one of sodium and one of potassium, and wrote down a set of equations.</p>
<p>Could the equations produce, on their own, a signal that travels? There were no usable computers yet, so Huxley worked it through step by step on a hand-cranked calculator. It took him about three weeks. The shape and speed of the wave he computed came out close to those of a real squid nerve. In 1963 the two shared the Nobel Prize with John Eccles.</p>`,
)}
<p>The squid's trick is size: the thicker a nerve fibre, the faster the signal. A wider fibre puts up less resistance to the local current, so the voltage rises faster in the stretch ahead. But your nerves are packed with thousands of fibres; they can't all be that thick.</p>
${bet(
  "myelin",
  "Your fastest nerve fibres are only about a twenty-fifth as thick as the squid’s giant fibre. How does the speed of the signal compare?",
  [
    { label: "Much slower, a metre or two a second", reply: "If thicker is faster, that's what you'd expect. But…" },
    { label: "About the same as the squid", reply: "Keeping up with the squid at a twenty-fifth of the thickness would already need a trick. In fact the trick does more than that…" },
    { label: "Several times faster than the squid", reply: "You called it." },
  ],
  `<p>Your fastest fibres carry a signal at about a hundred metres a second, against about 25 in the squid. The secret is insulation. Other cells wrap their own membrane round and round the fibre, dozens of layers, forming myelin, with a small gap left about every millimetre. Ions can only cross at the gaps, so the signal jumps from one gap to the next.</p>
<p>Why is jumping faster? Think back to the bare fibre: each patch has to wait for its own sodium channels to open and flip before it passes the current on, and the current leaks out through the membrane as it goes, so it can only push the next short stretch. Myelin wraps the membrane so the current can barely leak out. The positive charge rushing in at one gap pushes all the way to the next gap and lifts the voltage there past the threshold. The long stretch in between never has to open patch by patch, and that waiting is what is saved.</p>
${sim("spike", "Time runs down the charts. Darker orange means higher voltage. Black dots mark the first crossing of 0 mV at each site. After the race, tap a number to inspect a gap or a wrap to remove or replace it. This model uses squid channels. Removing myelin changes only the leak and the charge needed to raise voltage. It can’t predict human nerve speeds, disease severity or recovery time.")}
<p>Myelin also saves power: the pumps only need to move ions back at the gaps. That matters, because firing is expensive. Your brain is 2% of your body weight but uses about 20% of your energy at rest, and much of that goes on the pumps: after every impulse, the ions that rushed in and out have to be moved back so the batteries are charged again.</p>
<p>Here the two machines meet. In multiple sclerosis the immune system mistakes myelin for an enemy. As the insulation is stripped away patch by patch, signals slow down and get lost, and patients have blurred vision and weak hands and feet.</p>`,
)}
<p>The bell has fallen silent and the wave of electricity is long gone. What’s still different inside the dog?</p>`,
    },
    {
      title: "Writing experience into connections",
      html: `
<p>Ring the bell again. This time watch where the message changes hands. One neuron passes it to the next through a synapse.</p>
${bet(
  "wiring",
  "Your genome is about 3 billion letters long. Is that enough to write down, for every synapse, which neuron connects to which?",
  [
    { label: "Plenty", reply: "Three billion is a big number. But…" },
    { label: "Just about", reply: "That would be a neat coincidence. Count the synapses, though: your brain has about a hundred trillion…" },
    { label: "Short by hundreds of thousands of times", reply: "You called it." },
  ],
  `<p>Short by hundreds of thousands of times. In 2024 a team sliced ${paper("a single cubic millimetre of human cortex", "10.1126/science.adk4858", "Shapson-Coe et al., Science 2024")} into more than five thousand sections, imaged each one and put them back together; in that one tiny piece they counted 57,000 cells and 150 million synapses.</p>
<p>The whole brain has roughly a hundred trillion synapses, each needing to say which of 86 billion neurons it connects to. Written in DNA's four letters, that takes about 18 letters per synapse, close to two million billion letters in all, six hundred thousand times the whole genome. And that's before saying how strong each connection is.</p>
<p>So the genome doesn't write a wiring diagram. It writes rules: what kinds of cell to make, roughly where they should grow, and then let experience adjust the rest.</p>`,
)}
<p>In 1949 the Canadian psychologist Donald Hebb guessed at a rule for how experience could adjust connections: if cell A repeatedly helps make cell B fire, the connection from A to B gets stronger. It was later turned into a slogan: cells that fire together wire together.</p>
<p>In 1973 Tim Bliss and Terje Lømo found something very like it in the hippocampus of rabbits, a part of the brain involved in memory. A burst of rapid stimulation made the fibres of one pathway fire together and drove the receiving cells to fire too, and afterwards that pathway passed on stronger signals, for hours. In later experiments the strengthening lasted days, even weeks.</p>
<p>How does a synapse get stronger? At many synapses in the hippocampus it comes down to two kinds of door in the membrane of the receiving cell, both receptors (the signal-catching proteins of episode 9). The first kind opens as soon as a signal arrives; the second is normally plugged by a magnesium ion and opens only when two conditions are met at once. What does the bell supply, and what does the food supply?</p>
${sim("hebb", "Can four meals teach a response to just one of two new bells? This model borrows a rule from hippocampal synapses. A dog’s actual wiring is more complex. The numbers are illustrative and a beat is one encounter of no fixed length.")}
<p>In the picture, firing raises the voltage in the receiving cell. What matters at this kind of synapse is a coincidence. The sender delivers a signal <em>and</em> the voltage at the receiving end rises high enough. The connection can keep a trace of that moment.</p>
<p>Notice how local the rule is: each synapse only knows what the cells at its two ends have just done, not what the brain as a whole is learning. Think of the molecules that paint stripes on an embryo in episode 9. The same small rule plays out in countless places at once.</p>
<p>Children's brains do something even more like episode 1: they first grow far more synapses than an adult has, then prune away the ones that are rarely used. Make too many, then choose by use.</p>
<p>Put the two learning machines side by side. Once you’ve learnt something, what’s left behind?</p>
<ul>
<li><strong>The immune system:</strong> in the lymph node, the family of B cells that recognised the intruder has multiplied and left memory B cells behind. If the same intruder returns, they can raise an army within days.</li>
<li><strong>The nervous system:</strong> the bell has stopped, but its line in the figure is still thicker than before. That synapse now has more doors of the first kind, so the same signal has more effect on the next neuron.</li>
</ul>
<p>Episode 1 described two kinds of "why": how something works within one lifetime, and how it came about over many generations. These two machines slot a layer in between: <strong>where the genome can't write down the answer, it writes down a way of finding the answer within one lifetime.</strong></p>`,
    },
  ],

  ending: {
    title: "When the trouble is \"self\"",
    html: `
<p>Both learning machines work for the body as a whole. But remember episode 2. Each new level of life has to keep its own members in line.</p>
<p>Cut your finger and cells at the edge of the wound divide to fill the gap. Once the cut has healed, what if one family of cells keeps going?</p>
<p>Next episode: <strong>Traitors Within</strong>.</p>`,
  },

  keep: "The memory of a virus can live on in a family of B cells, and the memory of a bell in stronger connections between nerve cells.",
  caveats: [
    { kind: "estimate", text: "Ten million to a billion kinds of antibody in the blood at once: a statistical extrapolation of heavy-chain clonotypes from sequenced samples (Briney et al. 2019), with estimates varying by a factor of about fifty across people and about two between methods; the number that could be made (10¹⁶ to 10¹⁸) is a theoretical figure assuming heavy and light chains pair at random." },
    { kind: "estimate", text: "The number of pieces varies between people: about 38 to 46 V, 23 D and 6 J for the heavy chain; for the two kinds of light chain, thirty-odd V and four or five J each. \"A hundred and something\" counts usable pieces only. Taking the pieces alone gives about 40 × 23 × 6, or 5,500 heavy chains. Paired with 300-odd light chains, that makes roughly 1.8 million combinations." },
    { kind: "simplified", text: "\"About a third line up\" refers to the reading frame of a newly assembled chain; joins can also create a stop signal, so the true share is a little different. A cell that fails can try again on its other chromosome and with the other kind of light chain." },
    { kind: "estimate", text: "In the reanalysis by Kang and colleagues, three rabbits in the lowest-dose group had measurements at both weeks 2 and 8. The average binding affinity of the antibodies in each animal’s blood rose to about 60, 250 and 100 times its earlier value, respectively. At the highest dose there was little change." },
    { kind: "estimate", text: "Germinal-centre cells dividing every 6 to 12 hours describes the fastest phase of expansion; the mutation rate of the antibody gene, about one per thousand letters per division, varies between estimates." },
    { kind: "estimate", text: "About 3 to 5% of T cells leave the thymus: most of the rest die because they recognise nothing, and only about 5% are removed for reacting too strongly to self." },
    { kind: "debated", text: "The 1918 survivors' memory: in the decades since, these people may have met related flu viruses, so their memory was not necessarily left unrefreshed for ninety years." },
    { kind: "estimate", text: "Helmholtz's series of measurements ranged from about 26 to 35 metres a second; the squid's giant nerve conducts at about 25 m/s at 20°C, and the fastest human fibres at about 80 to 120 m/s. Conduction speed also depends on temperature." },
    { kind: "simplified", text: "Drawing sodium-channel inactivation as a bar latching across the inner side is schematic. In a real channel it is a change of shape within the protein itself (an intracellular loop tucks into a side pocket and holds the inner gate shut, though an older textbook model pictured a ball on a tether plugging the pore). Right after a patch fires, most of its sodium channels stay locked like this and cannot reopen at all (the absolute refractory period); as they reset and potassium channels finish closing, a stronger push than usual is needed for a short while (the relative refractory period). Pumps do not recharge the whole fibre between one impulse and the next; they work steadily in the background to maintain the ion gradients." },
    { kind: "simplified", text: "A uniform nerve fibre can conduct either way; many neurons open the first doors near the start of the long fibre close to the cell body, and in some neurons an impulse also spreads back into the cell body and receiving branches (dendrites). Typical chemical synapses between two neurons pass signals one way, releasing signal molecules from the sending side to activate receptors on the receiving side." },
    { kind: "estimate", text: "The brain's 2% of body weight and 20% of resting energy are commonly quoted round numbers; that most of the cost of signalling goes on the pumps comes from a model of rodent grey matter (Attwell and Laughlin 2001)." },
    { kind: "estimate", text: "The sum showing the genome can't hold the wiring is rough: it only counts which neuron each synapse connects to, choosing one of 86 billion each time; real wiring follows many regularities and need not be listed one by one." },
    { kind: "simplified", text: "The two kinds of door illustrate one way synapses strengthen. A large enough rise in voltage at the synapse can dislodge the magnesium ion even if the receiving cell never fires a full impulse." },
    { kind: "simplified", text: "In real conditioning, ringing the bell again and again without food makes the response fade; this one rule doesn't explain that." },
    { kind: "simplified", text: "In the bell-and-food figure the food connection is drawn as born at its ceiling, so it never grows. Real synapses can be strengthened too, but only up to a limit, and a connection that starts strong has little room left." },
    { kind: "mainstream", text: "That synapses strengthen when they fire together is a mainstream view of an important basis of learning and memory; exactly how memories are stored is still being worked out. \"Cells that fire together wire together\" is a later slogan (Shatz 1992), not Hebb's own words." },
    { kind: "mainstream", text: "Multiple sclerosis is caused by the immune system attacking myelin; this is the mainstream view, though why it happens is not fully understood. Type 1 diabetes is likewise an autoimmune disease." },
    { kind: "mainstream", text: "The last step in the thymus figure shows how a missing self sample lets a self-reactive T cell escape. AIRE failure itself is rare and affects several organs; ordinary type 1 diabetes has other causes, although people whose thymus makes less insulin have a somewhat higher risk." },
    { kind: "simplified", text: "We simplified the number of pieces, the lock and key shapes and the strengths of the bell and food connections for clarity. In the nerve model we chose the length and insulation of each segment. The model calculates when the signal arrives." },
  ],
  sources: [
    "Landsteiner K, van der Scheer J (1927). On the influence of acid groups on the serological specificity of azoproteins. <i>Journal of Experimental Medicine</i> 45:1045–1056. (Rabbits telling apart molecules that differ only in position)",
    "Landsteiner K (1936). <i>The Specificity of Serological Reactions</i>. Charles C Thomas.",
    "Pauling L (1940). A theory of the structure and process of formation of antibodies. <i>Journal of the American Chemical Society</i> 62:2643–2657. (The instructive theory)",
    "Jerne NK (1955). The natural-selection theory of antibody formation. <i>PNAS</i> 41:849–857.",
    "Talmage DW (1957). Allergy and immunology. <i>Annual Review of Medicine</i> 8:239–256. (Selection acts on cells, not on antibody molecules)",
    "Burnet FM (1957). A modification of Jerne's theory of antibody production using the concept of clonal selection. <i>Australian Journal of Science</i> 20:67–69. (Clonal selection)",
    "Briney B, Inderbitzin A, Joyce C, Burton DR (2019). Commonality despite exceptional diversity in the baseline human antibody repertoire. <i>Nature</i> 566:393–397. <a href=\"https://doi.org/10.1038/s41586-019-0879-y\">doi:10.1038/s41586-019-0879-y</a> (How many antibodies are in the blood)",
    "Hozumi N, Tonegawa S (1976). Evidence for somatic rearrangement of immunoglobulin genes coding for variable and constant regions. <i>PNAS</i> 73:3628–3632. <a href=\"https://doi.org/10.1073/pnas.73.10.3628\">doi:10.1073/pnas.73.10.3628</a> (Cutting DNA and splicing it back)",
    "IMGT, the international ImMunoGeneTics information system. IG and TR number of genes: human. <a href=\"https://www.imgt.org\">imgt.org</a> (Numbers of gene pieces)",
    "Eisen HN, Siskind GW (1964). Variations in affinities of antibodies during the immune response. <i>Biochemistry</i> 3:996–1008. <a href=\"https://doi.org/10.1021/bi00895a027\">doi:10.1021/bi00895a027</a> (Antibody affinity over time at different doses)",
    "Kang M, Eisen TJ, Eisen EA, Chakraborty AK, Eisen HN (2015). Affinity inequality among serum antibodies that originate in lymphoid germinal centers. <i>PLoS ONE</i> 10:e0139222. <a href=\"https://doi.org/10.1371/journal.pone.0139222\">doi:10.1371/journal.pone.0139222</a> (Tables 1 and 2, comparing the same rabbits over time.)",
    "Victora GD, Nussenzweig MC (2012). Germinal centers. <i>Annual Review of Immunology</i> 30:429–457.",
    "Odegard VH, Schatz DG (2006). Targeting of somatic hypermutation. <i>Nature Reviews Immunology</i> 6:573–583. (The rate of deliberate mistakes)",
    "Tas JMJ et al. (2016). Visualizing antibody affinity maturation in germinal centers. <i>Science</i> 351:1048–1054. (Multicoloured germinal centres)",
    "Anderson MS et al. (2002). Projection of an immunological self shadow within the thymus by the Aire protein. <i>Science</i> 298:1395–1401. (A catalogue of self in the thymus)",
    "Yu X et al. (2008). Neutralizing antibodies derived from the B cells of 1918 influenza pandemic survivors. <i>Nature</i> 455:532–536. <a href=\"https://doi.org/10.1038/nature07231\">doi:10.1038/nature07231</a> (Memory ninety years on)",
    "Centers for Disease Control and Prevention. <a href=\"https://www.cdc.gov/flu/vaccines/keyfacts.html\">Key Facts About Seasonal Flu Vaccine</a>. (Changes in flu viruses and waning protection after vaccination)",
    "Helmholtz H (1850). Messungen über den zeitlichen Verlauf der Zuckung animalischer Muskeln und die Fortpflanzungsgeschwindigkeit der Reizung in den Nerven. <i>Archiv für Anatomie, Physiologie und wissenschaftliche Medicin</i>, 276–364. (The speed of a nerve signal)",
    "Hodgkin AL, Huxley AF (1952). A quantitative description of membrane current and its application to conduction and excitation in nerve. <i>Journal of Physiology</i> 117:500–544. (The squid nerve and the equations)",
    "Huxley AF (1963). The quantitative analysis of excitation and conduction in nerve. Nobel lecture. (Weeks on a hand-cranked calculator)",
    "Armstrong CM, Bezanilla F (1977). Inactivation of the sodium channel. II. Gating current experiments. <i>Journal of General Physiology</i> 70:567–590. <a href=\"https://doi.org/10.1085/jgp.70.5.567\">doi:10.1085/jgp.70.5.567</a> (Classic evidence for rapid sodium-channel inactivation)",
    "Pan X et al. (2018). Structure of the human voltage-gated sodium channel Nav1.4 in complex with β1. <i>Science</i> 362:eaau2486. <a href=\"https://doi.org/10.1126/science.aau2486\">doi:10.1126/science.aau2486</a> (Structure of a human sodium channel and its allosteric inactivation latch)",
    "Stuart GJ, Sakmann B (1994). Active propagation of somatic action potentials into neocortical pyramidal cell dendrites. <i>Nature</i> 367:69–72. <a href=\"https://doi.org/10.1038/367069a0\">doi:10.1038/367069a0</a> (Impulses can also spread into dendrites)",
    "Kim DO et al. (1991). Spatial response profiles of posteroventral cochlear nucleus neurons and auditory-nerve fibers in unanesthetized decerebrate cats: response to pure tones. <i>Journal of the Acoustical Society of America</i> 89:2804–2817. <a href=\"https://doi.org/10.1121/1.400687\">doi:10.1121/1.400687</a> (Some neurons in the hearing pathway fire hundreds of times a second)",
    "Hartline DK, Colman DR (2007). Rapid conduction and the evolution of giant axons and myelinated fibers. <i>Current Biology</i> 17:R29–R35. (Thick nerves and myelin, two routes to speed)",
    "Attwell D, Laughlin SB (2001). An energy budget for signaling in the grey matter of the brain. <i>Journal of Cerebral Blood Flow and Metabolism</i> 21:1133–1145. (The energy cost of firing)",
    "Shapson-Coe A et al. (2024). A petavoxel fragment of human cerebral cortex reconstructed at nanoscale resolution. <i>Science</i> 384:eadk4858. <a href=\"https://doi.org/10.1126/science.adk4858\">doi:10.1126/science.adk4858</a> (Cells and synapses in a cubic millimetre of cortex)",
    "Azevedo FAC et al. (2009). Equal numbers of neuronal and nonneuronal cells make the human brain an isometrically scaled-up primate brain. <i>Journal of Comparative Neurology</i> 513:532–541. (86 billion neurons)",
    "Hebb DO (1949). <i>The Organization of Behavior</i>. Wiley. (Hebb's rule)",
    "Bliss TVP, Lømo T (1973). Long-lasting potentiation of synaptic transmission in the dentate area of the anaesthetized rabbit following stimulation of the perforant path. <i>Journal of Physiology</i> 232:331–356. (Synapses strengthened in the hippocampus)",
    "Huganir RL, Nicoll RA (2013). AMPARs and synaptic plasticity: the last 25 years. <i>Neuron</i> 80:704–717. (How a synapse gets stronger)",
    "Huttenlocher PR, Dabholkar AS (1997). Regional differences in synaptogenesis in human cerebral cortex. <i>Journal of Comparative Neurology</i> 387:167–178. (Too many synapses first, then pruning)",
  ],
};
