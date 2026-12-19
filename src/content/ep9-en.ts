import type { Episode } from "./types";
import { markup } from "./markup";

const { bet, bridge, sim, story, t } = markup("en");

const EMBRYO = (w = "embryo") => t(w, "The young organism growing from a fertilized egg, before it looks like anything much. Newt and frog embryos develop in water, large and see-through, which makes them ideal for experiments.");
const GENOME = (w = "genome") => t(w, "All the DNA in a cell. Almost every cell in your body carries the same copy.");
const SWITCH = (w = "switch genes") => t(w, "Genes that build no parts themselves; they turn other genes on or off. Episode 6 showed how they wire up into circuits.");
const MORPHOGEN = (w = "morphogen") => t(w, "A molecule released from one place that thins out with distance. Cells decide what to become by how much of it they sense. Turing coined the word.");
const DIFFUSION = (w = "diffusion") => t(w, "Molecules knocked about at random, spreading from where there are many to where there are few. The star of episode 2: fast within a millimetre, hopelessly slow beyond.");
const HOX = (w = "Hox genes") => t(w, "A set of switch genes that tell each part of the body which part it is. Flies have them, and so do you, lined up in the same order.");
const APOPTOSIS = (w = "apoptosis") => t(w, "A cell ending its own life on a programme: it shrinks, breaks into tidy packets and is eaten by its neighbours, with no inflammation. Also called programmed cell death.");
const WORM = (w = "nematode worm") => t(w, "Caenorhabditis elegans, a see-through worm about a millimetre long. Every individual builds its body by exactly the same sequence of cell divisions.");

export const ep9En: Episode = {
  number: 9,
  title: "Body Without a Blueprint",
  subtitle: "How does a cell know where it is in an embryo?",
  minutes: 45,

  opening: {
    title: "A small piece of a newt embryo",
    html: `
<p>The last episode ended on a puzzle: a fertilized egg carries a full ${GENOME()}, but no drawing of a body. No stretch of DNA shows where the nose goes or how many fingers there are. So how do a head, fingers and toes come about?</p>
<p>In 1921, in Freiburg in Germany, a 22-year-old graduate student called Hilde Mangold was doing something that took enormous patience in the lab of her supervisor, Hans Spemann. She was working with newt ${EMBRYO()}s, each about two millimetres across, like tiny beads. On the surface of each bead was a freshly formed curved groove where cells were starting to roll inwards, called the lip. With glass needles and a loop made from a fine hair, she cut a small piece from the lip of one embryo and pushed it into the belly side of another, the side furthest from that embryo's own lip.</p>
<p>She deliberately used two species of newt: the embryo she cut from was very pale, and the one receiving the piece was a little darker. That way, days later, she could tell which cells had been there all along and which had been moved.</p>
${bet(
  "graft",
  "What becomes of the transplanted piece?",
  [
    { label: "It gets absorbed and nothing happens", reply: "That is what happens to a piece taken from most places: it settles in as ordinary skin. But the lip is different…" },
    { label: "It grows into a small lump of extra tissue", reply: "It did grow something, and something much bigger than a lump…" },
    { label: "A second body grows on the belly side", reply: "You called it. Stranger still is whose cells it was built from." },
  ],
  `<p>A second body grew on the belly side: a second spinal cord, a second row of muscle blocks, sometimes a second head. The two bodies were joined belly to belly, like conjoined twins.</p>
<p>The colours are the key. Most of the second body was <em>dark</em>: built from the receiving embryo's own cells. The pale transplanted cells mostly became a thin rod down the middle of the body and a little tissue beside it. The piece hadn't built a body itself. <strong>It was telling the cells around it what to become.</strong></p>
<p>Spemann called this little piece of the lip the "organizer". Graft a piece cut from the belly instead, and nothing special happens.</p>
<p>How can a few cells give an order? One way is to silence a signal. On the belly, a signal called BMP nudges cells at the surface towards becoming skin. The organizer releases BMP blockers, proteins that catch the signal nearby. With less of that signal, the neighbouring cells can form nerve tissue instead.</p>
${sim("organizer", "Follow the pale graft onto the dark embryo’s belly, then look closely at the cells nearby. Switch grafts at any step to compare them (schematic).")}`,
)}
<p>BMP can't cross the cell membrane, but its receptors span it, just like the ones on the brown fat cells in episode 3. When BMP brings several receptors together outside, their inner ends meet and tag other proteins with phosphate. Those proteins carry the message into the nucleus, where they help switch particular genes on or off.</p>
${story(
  "A result she never saw celebrated",
  `<p>Mangold carried out 259 transplants. Only 73 embryos survived, 28 of them grew a second body axis, and the paper described six in detail. In 1924, the year the paper came out, she was heating food for her newborn baby in the kitchen when petrol spilled while she was refilling the stove and caught fire. She was badly burned and died the next morning, aged 25. Eleven years later Spemann won the Nobel Prize for the organizer. The Nobel Prize is not given to people who have died.</p>`,
)}
<p>The experiment shows the core of development: <strong>there is no master designer, only cells talking to each other.</strong> Every cell carries the same ${GENOME()}. It can't see the body as a whole; it can only sense a few kinds of molecule around it. Depending on those signals it turns some ${SWITCH()} on and others off, and then sends out new signals of its own to its neighbours.</p>
<p>This episode looks at a few of these local rules: how a cell knows where it is, how a pattern appears out of an even sheet, how a part of the body knows which part it is, and which cells should die on cue. You'll find that none of them work without the boiling soup of episode 2.</p>`,
  },

  acts: [
    {
      title: "Where am I?",
      html: `
<p>Start with the simplest version. A row of cells has to split into three: the front third turns blue, the middle white, the back third red, like a French flag. Every cell is identical and carries the same instructions. How does each one know which colour to become?</p>
<p>The British biologist Lewis Wolpert gave a clean answer in 1969. Put a source at one end that keeps releasing a molecule. The molecule spreads towards the other end by ${DIFFUSION()} and keeps getting broken down along the way, so the further from the source, the lower its level. Each cell only has to read the level around it: above one threshold, turn blue; between the two thresholds, white; below the lower one, red. The molecule is called a ${MORPHOGEN()}, and what it provides is called positional information.</p>
${sim("flag", "Dots sample molecules spreading from the left. Each bar shows one cell’s average reading, and the two dashed thresholds set its colour in the strip below.")}
<p>Watch the first few seconds: when the source has just opened, every cell is red; blue and white grow in from the left as the molecules spread. Once the levels settle, so does the flag.</p>
<p>This isn't just a thought experiment. In 1988 Christiane Nüsslein-Volhard and Wolfgang Driever in Germany saw a gradient like this for the first time, in a fruit fly egg. While making the egg, the mother fly tucks the message of a gene called <i>bicoid</i> into its front end. After fertilization, the protein made there spreads backwards, forming a slope from high at the front to low at the back. Cells near the front, reading a high level, become head; those further back become thorax and abdomen.</p>
${bet(
  "dose",
  "Give the mother fly extra copies of the <i>bicoid</i> gene, so there is twice as much of the protein at the front of the egg. What happens to the boundary between head and body?",
  [
    { label: "Two heads form", reply: "There is still only one source and one slope, so no second head. But…" },
    { label: "The boundary moves back and the head region gets longer", reply: "You called it." },
    { label: "Nothing: the embryo corrects for it", reply: "Embryos can correct some errors, but not this one…" },
  ],
  `<p>The boundary moves back. In a normal egg it sits about a third of the way from the front; in an egg with four copies of <i>bicoid</i>, it moves to nearly halfway. Turn up "amount released at the source" in the figure above and you'll see the same thing.</p>
<p>The cells don't know how long the head "should" be. They only check whether the level is above the threshold. Release more, and the threshold is crossed further from the source.</p>`,
)}
<p>And they read it precisely. In 2007 a group at Princeton measured that this boundary lands in the same place from one egg to the next to within about one per cent of the egg's length, roughly the width of one cell nucleus. Randomly wandering molecules, plus each cell averaging what it senses over a little time, are enough to draw a line that sharp.</p>
<p>But the method has a hard limit, one you met in episode 2: ${DIFFUSION()} only works within a millimetre or so. A slope that is laid down by spreading and keeps being broken down is typically a fraction of a millimetre long. In the figure, stretch the embryo to three times its length and see what happens: the slope stays the same length, the flag is drawn over only the front part, and everything behind is red.</p>
${bet(
  "size",
  "The most basic directions of your body, head and tail, back and belly, were set two or three weeks after conception. How big were you then?",
  [
    { label: "Under half a millimetre, a grain of fine sand", reply: "You called it." },
    { label: "About the size of a grain of rice", reply: "Already tiny, but you were about ten times smaller still…" },
    { label: "About the size of a grape", reply: "That's roughly the size at two months, much later…" },
  ],
  `<p>A fraction of a millimetre: a little disc smaller than a grain of fine sand.</p>
<p>That's no coincidence. <strong>The body's basic layout is always drawn while it is tiny, and only then does it grow.</strong> A fly's head and body are marked out in an egg half a millimetre long; your fingers were laid out when your hand was a little paddle a few millimetres across. Signals carried by diffusion can only paint over a space that small.</p>`,
)}`,
    },
    {
      title: "Patterns from nothing",
      html: `
<p>Stretch the French flag and its far end is out of reach. Yet a zebra has stripes from neck to rump. Does each stripe need its own source? Who spaced out the sources?</p>
<p>In 1952 the British mathematician Alan Turing showed how a pattern could emerge from an even sheet. In one version, two kinds of molecule spread by ${DIFFUSION()}. One, the activator, boosts its own production and that of the other, the inhibitor. The inhibitor travels faster and slows production of the activator.</p>
<p>A little extra activator turns up by chance. Right there, the boost wins and a peak builds up. Why doesn't the inhibitor made right there squash the peak? It thins out faster as it spreads, while the activator is still concentrated in that one spot. A little further off, the inhibitor arrives first and keeps another peak from forming. Beyond that, inhibition is weak enough for another peak to grow.</p>
${sim("turing", "Darker areas have more activator. Tap or drag to add some, then compare what happens when inhibition spreads just as fast (1×) or twice as fast (2×).")}
<p>Switch to “stripes”. How far apart are the dark bands? The further the inhibitor spreads before it breaks down, the wider the gap where no new peak can form. So the spacing depends on how fast both molecules spread and react. In an embryo it can be a fraction of a millimetre.</p>
<p>How can that cover a whole sheet? The flag had one source at one end. With a Turing pattern, every patch can start at once, each affecting only its neighbours. No molecule has to cross the sheet.</p>
${bridge(`<p>Stand in line with your hand on the next person's shoulder. The line can cross a field. Nobody needs an arm that long.</p>
<p>Molecules don't measure distances. Here the inhibitor sets the reach.</p>`)}
${bet(
  "angelfish",
  "A young marine angelfish has just three stripes. By the time its body is twice as long, what has happened to the stripes?",
  [
    { label: "They've stretched to twice the width with the body", reply: "That's what would happen if the pattern were a drawing. But…" },
    { label: "No change: still the same three", reply: "Then they'd look more and more sparse, but in fact…" },
    { label: "New stripes appear between them, keeping the spacing", reply: "You called it." },
  ],
  `<p>New stripes appeared between the old ones, keeping the spacing roughly constant. In 1995 Shigeru Kondo and Rihito Asai watched angelfish grow. Sometimes a stripe forked and the two branches slowly drew apart.</p>
${sim("angelfish", "Schematic. Press Play and watch one gap. Above, the original drawing stretches. Below, a local boost and wider suppression keep shaping the stripes as the fish grows.")}
<p>Even on the bottom fish the stripes get pulled apart at first. But the skin is still drawing. Once the gap is wide enough, neither stripe can suppress a new one in the middle.</p>
<p>The rule needn't rely on two diffusing molecules. In another species, the zebrafish, pigment cells signal by touching, sometimes reaching further with long, thin arms. That is probably how fish manage wider spacing: angelfish stripes sit about half a centimetre apart, far wider than molecules wandering through tissue could set on their own, but cells passing the message on can reach further. It is still short next to the fish: each stripe only has to reach the next.</p>`,
)}
<p>A Turing pattern may have spaced out your fingers too. As your hand grows, why doesn't a new finger appear between your index and middle fingers? <strong>The difference is when the drawing stops.</strong></p>
<p>Fingers grow like the stripes on the top fish. When a mouse paw is a tiny paddle a millimetre or two across, interacting molecules make cells cluster in rows a fraction of a millimetre apart. Once the rows start turning to cartilage, the job of marking out digits is over. As bone replaces cartilage and the paw widens, the same digits move further apart.</p>
<p>Change the spacing early enough and more digits fit. In 2012–14, teams in Spain found that a front-to-back gradient helps tune the pattern. In mice that already had extra digits, reducing the dose of some ${HOX()} packed a dozen or more thinner digits onto one paw.</p>
<p>And zebras? One proposal is that several species first mark out their stripes just 0.4 millimetres apart. Start later, on a bigger embryo, and more stripes would fit.</p>
<p>${DIFFUSION("Diffusion")} has the same short reach as in episode 2. That's what gives the brush its fine tip. To cover a whole body, paint in many places at once, or paint while the body is tiny and let the picture grow with it.</p>`,
    },
    {
      title: "One set of switches",
      html: `
<p>Gradients tell cells where they are, and Turing patterns give them spacing. But a fruit fly's body is made of many segments: some grow antennae, some legs, some wings. How does a segment know which segment it is?</p>
<p>The American geneticist Ed Lewis spent decades at Caltech studying flies with strange bodies. A normal fly has only one pair of wings. On the third segment of its thorax, where a second pair of wings might be, it has a pair of tiny drumstick-shaped halteres that help it balance in flight.</p>
${bet(
  "fourwing",
  "The third segment uses a gene called <i>Ubx</i>. If it is broken in that segment, what grows where the halteres should be?",
  [
    { label: "Nothing", reply: "A broken gene usually does mean something missing. This time something was added…" },
    { label: "An extra pair of legs", reply: "Very much the right kind of strangeness, but this segment turns into…" },
    { label: "A second pair of wings", reply: "You called it." },
  ],
  `<p>A second pair of complete wings grew there. In 1978 Lewis published a fly with four wings. With <i>Ubx</i> broken, the third segment "thinks" it is the segment in front, and grows the way that one does.</p>
<p>In another fly, a gene called <i>Antennapedia</i> switches on in the head as well as the thorax. A pair of legs grows where the antennae should be.</p>
${sim("hox", "The colours match the parts of the fly to the genes lined up along its chromosome. Try flipping a switch in the fly’s head or in the lower back of the mouse below (schematic).")}`,
)}
<p>These genes don't build legs or wings themselves. They are ${SWITCH()} that tell a part of the body one thing: "you are segment number such-and-such". The rest is done by the whole set of tools that part already has. That's why a broken switch doesn't produce a jumbled mess, but a complete organ in the wrong place. This group of switches is called the ${HOX()}.</p>
<p>So how does the third segment of a fly's thorax know to switch on <i>Ubx</i>? Think back to the gradient in the fly egg, high at the front and low at the back. Several such gradients overlap, and the mix at each spot sets off a chain of switches that determines which ${HOX()} come on there.</p>
<p>Two stranger things turned up later. First, along the chromosome, the ${HOX()} are lined up in the same order as the body parts they control, from head to tail. Second, mice and humans have them too: the same set, in the same order (humans have 39, in four clusters). Switch off the whole <i>Hox10</i> group in a mouse and every vertebra in its lower back grows ribs, like the vertebrae of the chest. The last common ancestor of flies and humans lived more than five hundred million years ago, and it already had this set of switches.</p>
${bet(
  "pax6",
  "Mice have a switch gene called <i>Pax6</i>; when it's broken, they can't grow proper eyes. In 1995 Walter Gehring's lab in Switzerland put the mouse <i>Pax6</i> into fly cells destined to become a leg, and switched it on there. What grew on the leg?",
  [
    { label: "Nothing: a mouse gene won't work in a fly", reply: "A very reasonable guess, given they parted ways more than five hundred million years ago. But episode 4 says every living thing reads the same code…" },
    { label: "A mouse eye", reply: "The switch did flip, but the tools for building the eye were the fly's own…" },
    { label: "A fly eye", reply: "You called it." },
  ],
  `<p>A fly's compound eye grew on the leg, made of little facets, with light-sensing cells inside. The mouse switch only said "build an eye here", and what got built was the only kind the fly knows how to make. With the fly's own version of the gene, they grew eyes on wings and antennae too.</p>`,
)}
<p>How can the mouse switch still work after five hundred million years apart? The parts of the two <i>Pax6</i> proteins that grip DNA are still so alike that the mouse protein can recognise switches on fly DNA and set the fly's own eye genes to work.</p>
<p>Remember the octopus in episode 1? Its eyes look like ours but are wired the other way round: they evolved independently. Yet squid <i>Pax6</i> also grows fly eyes when put into a fly, and squid and octopus eyes switch this gene on as they develop. Eyes themselves may have been invented several times, but the switch that says "build a light-sensing organ here" may be older than all of them.</p>
<p>This changes how we see evolution. <strong>The endless variety of animal bodies mostly comes not from inventing new parts, but from changing where and when old switches turn on.</strong> A longer neck, an extra pair of legs, a wing turned into a balancing knob: often it's just a switch whose position has shifted a little. It's the other side of the "patches" of episode 1: with a good set of old tools to hand, changing how they're used is much easier than building a new set from scratch.</p>`,
    },
    {
      title: "Sculpted by death",
      html: `
<p>About six weeks into your mother's pregnancy, your hand was a little paddle, with the beginnings of the finger bones buried inside it like five spokes, joined by a sheet of tissue. Over the next two weeks, the cells between the spokes killed themselves, one after another. That's how your fingers were carved out.</p>
<p>This kind of suicide is called ${APOPTOSIS()}. It's remarkably tidy: the cell shrinks, cuts itself into little packets, and is swallowed by its neighbours, with no inflammation and no scar. Remember BMP, the signal that nudged cells towards skin in the newt? Here it helps tell the cells between your fingers when to die. The proteins that carry BMP's message into the nucleus work with other proteins they find there. With different partners in the two tissues, the same message can switch on different genes. In 1996, researchers blocked this signal in the feet of chick embryos, and the chicks grew webbed feet like a duck's. And the duck itself? In its webbing, another gene stays switched on, making a molecule called Gremlin that blocks much of the BMP signal, so the web survives. Switch to "duck" below and see.</p>
${sim("digits", "The same five-finger diagram compares what happens to web cells in humans and chicks with what happens in ducks. It doesn’t show the number of toes on a bird.")}
${bet(
  "worm",
  `A ${WORM()} about a millimetre long builds its body by exactly the same sequence of divisions every time. It makes 1,090 body cells in all. How many of them are made only to die?`,
  [
    { label: "None: that would be wasteful", reply: "It does feel wasteful. But…" },
    { label: "131, about one in eight", reply: "You called it." },
    { label: "About half", reply: "In some of your own nervous tissue, close to half do die. But in this worm…" },
  ],
  `<p>Exactly 131, and in every worm it's the same 131 cells. In Britain, John Sulston followed every single division of this worm under the microscope and drew its complete family tree, from one cell to a whole worm; in the United States, Robert Horvitz found the genes that make those cells kill themselves. It later turned out that humans have the same suicide machinery. Together with Sydney Brenner, they won the 2002 Nobel Prize.</p>`,
)}
<p>Death is everywhere in development. It's how a tadpole's tail is taken back. In parts of your developing brain and spinal cord, nerve cells are first made in large numbers, and those that fail to connect to the right places then die. Some growing nerve cells depend on signals sent back by the cells they connect to. Without enough of that signal, the nerve cell's own suicide programme kicks in. Making a few too many and deleting what isn't needed is easier than getting the number exactly right from the start.</p>
<p>But why should a cell die for the body? Episode 1 said selection only counts who copies more. A cell willing to kill itself looks like the worst possible ${t("replicator", "Anything that gets itself copied. The protagonist of episode 1.")}.</p>
<p>The answer lies in the "levels" of episode 2. All the cells in your body come from the same fertilized egg and carry the same ${GENOME()}, and only sperm and eggs can pass that ${GENOME()} on. When a cell between your fingers dies, its genes live on in your reproductive cells and in your children. <strong>Every animal starts as a single cell, and that makes all the cells in a body clones whose interests coincide.</strong> A cell that cheats inside the body and copies itself a little more can at most win until that body dies; it has no way to pass its advantage on to the next generation.</p>
<p>Of course, the safeguard isn't perfect. Cells in the body keep dividing and keep making copying mistakes, and now and then one turns up that refuses to die and only copies itself. It's called a cancer cell. Episode 12 comes back to it.</p>`,
    },
  ],

  ending: {
    title: "From one to thirty trillion",
    html: `
<p>Back to the opening question: how does a single cell, with no blueprint, grow a head, fingers and toes?</p>
<p>With a few local rules used over and over: put down a source, and let the level tell cells where they are; let a local boost and wider suppression space out a pattern; use an ancient set of switches to tell each segment which segment it is; and finally, have the cells that should go die on cue. No cell sees the whole body; each one reads only the signals around it and does its own job, and a body comes out. Like ants building an anthill: the plan isn't in any one ant's head.</p>
${bet(
  "doublings",
  "Your body has about thirty trillion cells. Starting from one fertilized egg, one becoming two, two becoming four, how many rounds of doubling does it take to reach thirty trillion?",
  [
    { label: "About 45", reply: "You called it." },
    { label: "About 1,000", reply: "Doubling is much faster than intuition says. In fact…" },
    { label: "About a million", reply: "Doubling is much faster than intuition says. In fact…" },
  ],
  `<p>About 45 rounds are enough: 2 to the power 45 is about 35 trillion. A real body, of course, loses and replaces cells as it divides, and most of the doubling happens before you're born. Doubling is the same arithmetic that, in episode 1, let bacteria outweigh the Earth in two days.</p>`,
)}
<p>But those forty-five doublings bring a problem that episode 2 warned about. When the layout was drawn, you were a fraction of a millimetre across, and ${DIFFUSION()} could deliver anything. Now you're well over a metre tall. In tissues that use a lot of oxygen, oxygen only gets the last fraction of a millimetre, so nearly every cell there has to live right next to a capillary, or it will starve from the inside out, like the lump of cells with no blood vessels in episode 2.</p>
<p>How does a body this big keep every one of its cells breathing? Next episode: <strong>Mice and Elephants</strong>.</p>`,
  },

  keep: "A body has no blueprint: each cell reads only the signals around it; gradients tell it where it is, self-made patterns give it spacing, an ancient set of switches tells it which part it is, and cells that should go die on cue. Short-range signals can draw patterns in many places at once, or lay out a tiny plan that grows with the body.",
  caveats: [
    { kind: "simplified", text: "\"The second body was built almost entirely from host cells, with the grafted cells mainly forming the notochord down the middle\" simplifies Spemann and Mangold's results: grafted cells also contributed to some muscle blocks and neural tube, and embryos varied a lot. The organizer was later found to work by releasing molecules that block signals such as BMP." },
    { kind: "mainstream", text: "The French flag model (a gradient plus thresholds) is the backbone of the mainstream explanation, but in real embryos cells also compare readings and correct each other, and the shape of a gradient depends on more than diffusion and breakdown. The boundary moves less when bicoid is doubled than the simplest model predicts." },
    { kind: "estimate", text: "The human embryonic disc two to three weeks after conception (Carnegie stages 6 to 7) is about 0.2 to 0.5 mm across, and charts don't fully agree on the ages. The fingers separate at about weeks 6 to 8." },
    { kind: "simplified", text: "An arm's length stands for the approximate reach of inhibition. There is no sharp boundary, and the spacing also depends on local reaction rates. In the mouse paw, spacing is measured from the centre of one developing digit to the next and varies with stage and position." },
    { kind: "mainstream", text: "Changes in angelfish stripes matched a Turing model. The study didn't establish what carries the signals in angelfish skin. In a different fish, the zebrafish, adjacent black and yellow pigment cells exclude each other, but yellow cells further away help black cells survive. Researchers also filmed long projections from black cells reaching towards yellow ones. The network as a whole can generate a Turing pattern. The two cell types don't map directly onto the two molecules in the toy model." },
    { kind: "hypothesis", text: "Bard estimated a spacing of about 0.4 mm by working backwards from adult zebra stripes using growth data from horse embryos. It wasn't a direct measurement of stripes in embryos that young." },
    { kind: "simplified", text: "The \"dozen or more thinner digits\" appeared in mice already missing another gene (Gli3), which on its own gives seven to nine digits; lowering the dose of Hox genes raised that to twelve to fourteen." },
    { kind: "hypothesis", text: "That \"the switch for a light-sensing organ is older than all eyes\" is inferred from Pax6 playing a part in eye development across many animals. Others argue that different animals each recruited the same old switch for their eyes." },
    { kind: "simplified", text: "\"The common ancestor of flies and humans already had Hox genes\" is a simplification: that ancestor probably had a smaller set, which was then duplicated, gained and lost separately in different lineages." },
    { kind: "estimate", text: "The human body has about 3.0×10¹³ cells (not counting the bacteria living in it), most of them red blood cells. The 45 doublings are just arithmetic, ignoring cell death and replacement." },
    { kind: "simplified", text: "All the models on this page are illustrations: the flag model, the two- and one-dimensional Turing models (using the classic Gray–Scott and Gierer–Meinhardt equations), the Hox diagram and the finger animation, with settings chosen to make the effects easy to see." },
  ],
  sources: [
    "Spemann H, Mangold H (1924). Über Induktion von Embryonalanlagen durch Implantation artfremder Organisatoren. <i>Archiv für mikroskopische Anatomie und Entwicklungsmechanik</i> 100:599–638. (The organizer experiment)",
    "Piccolo S, Sasai Y, Lu B, De Robertis EM (1996). Dorsoventral patterning in Xenopus: inhibition of ventral signals by direct binding of chordin to BMP-4. <i>Cell</i> 86:589–598. (How an organizer protein blocks BMP.)",
    "Fäßler PE, Sander K (1996). Hilde Mangold (1898–1924) and Spemann's organizer: achievement and tragedy. <i>Roux's Archives of Developmental Biology</i> 205:323–332. (Mangold's life and the transplant counts)",
    "Wolpert L (1969). Positional information and the spatial pattern of cellular differentiation. <i>Journal of Theoretical Biology</i> 25:1–47. (The French flag and positional information)",
    "Driever W, Nüsslein-Volhard C (1988). The bicoid protein determines position in the Drosophila embryo in a concentration-dependent manner. <i>Cell</i> 54:95–104. (More bicoid moves the boundary back: the head fold moves from about 35% to about 45% of egg length from the front)",
    "Gregor T, Tank DW, Wieschaus EF, Bialek W (2007). Probing the limits to positional information. <i>Cell</i> 130:153–164. (A boundary precise to about 1%)",
    "O'Rahilly R, Müller F (1987). <i>Developmental Stages in Human Embryos</i>. Carnegie Institution of Washington. (The size of early human embryos)",
    "Turing AM (1952). The chemical basis of morphogenesis. <i>Philosophical Transactions of the Royal Society B</i> 237:37–72. (Reaction–diffusion)",
    "Gierer A, Meinhardt H (1972). A theory of biological pattern formation. <i>Kybernetik</i> 12:30–39. (Local activation, long-range inhibition)",
    "Kondo S, Asai R (1995). A reaction–diffusion wave on the skin of the marine angelfish <i>Pomacanthus</i>. <i>Nature</i> 376:765–768. (New stripes as the fish grows)",
    "Nakamasu A, Takahashi G, Kanbe A, Kondo S (2009). Interactions between zebrafish pigment cells responsible for the generation of Turing patterns. <i>PNAS</i> 106:8429–8434. (Near and distant interactions between zebrafish pigment cells)",
    "Hamada H et al. (2014). Involvement of Delta/Notch signaling in zebrafish adult pigment stripe patterning. <i>Development</i> 141:318–324. (Long projections between pigment cells)",
    "Bard JBL (1977). A unity underlying the different zebra striping patterns. <i>Journal of Zoology</i> 183:527–539. (A proposed early spacing for zebra stripes)",
    "Sheth R et al. (2012). Hox genes regulate digit patterning by controlling the wavelength of a Turing-type mechanism. <i>Science</i> 338:1476–1480.",
    "Raspopovic J, Marcon L, Russo L, Sharpe J (2014). Digit patterning is controlled by a Bmp-Sox9-Wnt Turing network modulated by morphogen gradients. <i>Science</i> 345:566–570.",
    "Lewis EB (1978). A gene complex controlling segmentation in <i>Drosophila</i>. <i>Nature</i> 276:565–570. (The four-winged fly and the order of Hox genes)",
    "Wellik DM, Capecchi MR (2003). <i>Hox10</i> and <i>Hox11</i> genes are required to globally pattern the mammalian skeleton. <i>Science</i> 301:363–367. (Ribs on the lower back)",
    "Halder G, Callaerts P, Gehring WJ (1995). Induction of ectopic eyes by targeted expression of the <i>eyeless</i> gene in <i>Drosophila</i>. <i>Science</i> 267:1788–1792. (Mouse Pax6 grows a fly eye on a leg)",
    "Tomarev SI et al. (1997). Squid Pax-6 and eye development. <i>PNAS</i> 94:2421–2426. (Squid Pax6)",
    "Zou H, Niswander L (1996). Requirement for BMP signaling in interdigital apoptosis and scale formation. <i>Science</i> 272:738–741. (Blocking the signal gives chicks webbed feet)",
    "Merino R et al. (1999). The BMP antagonist Gremlin regulates outgrowth, chondrogenesis and programmed cell death in the developing limb. <i>Development</i> 126:5515–5522. (Gremlin in duck webbing)",
    "Sulston JE, Horvitz HR (1977). Post-embryonic cell lineages of the nematode, <i>Caenorhabditis elegans</i>. <i>Developmental Biology</i> 56:110–156; Sulston JE, Schierenberg E, White JG, Thomson JN (1983). The embryonic cell lineage of the nematode <i>Caenorhabditis elegans</i>. <i>Developmental Biology</i> 100:64–119. (The worm's complete family tree)",
    "Conradt B, Wu YC, Xue D (2016). Programmed cell death during <i>Caenorhabditis elegans</i> development. <i>Genetics</i> 203:1533–1562. (131 of 1,090 cells die)",
    "Sender R, Fuchs S, Milo R (2016). Revised estimates for the number of human and bacteria cells in the body. <i>PLoS Biology</i> 14:e1002533. (Thirty trillion cells)",
    "Grosberg RK, Strathmann RR (2007). The evolution of multicellularity: a minor major transition? <i>Annual Review of Ecology, Evolution, and Systematics</i> 38:621–654. (Starting from one cell aligns the cells' interests)",
  ],
};
