import type { Episode } from "./types";
import { markup } from "./markup";

const { bet, bridge, paper, sim, story } = markup("en");


export const ep9En: Episode = {
  number: 9,
  title: "Body Without a Blueprint",
  subtitle: "How does a cell know where it is in an embryo?",
  minutes: 45,

  opening: {
    title: "A small piece of a newt embryo",
    html: `
<p>On the paws of Hemingway’s cats, an extra patch of cells sending out a signal gave rise to an extra toe. Hilde Mangold moved a patch of cells from one newt embryo to another.</p>
<p>Picture two tiny beads about two millimetres across, one pale and one dark. On each, cells are starting to roll inwards along the lip of a curved groove. Mangold took a piece of the pale lip and moved it to the belly side of the dark embryo, far from its own groove. Days later the colour would still tell her which cells had moved.</p>
${bet(
  "graft",
  "What becomes of the transplanted piece?",
  [
    { label: "It gets absorbed and nothing happens", reply: "That is what happens to a piece taken from most places: it settles in as ordinary skin. But the lip is different…" },
    { label: "It grows into a small lump of extra tissue", reply: "It did grow something, and something much bigger than a lump…" },
    { label: "A second body grows on the belly side", reply: "You called it. Stranger still is whose cells it was built from." },
  ],
  `<p>A second body grew on the belly side: a second spinal cord, a second row of muscle blocks, sometimes a second head. The two bodies were joined belly to belly, like conjoined twins.</p>
<p>That little ridge of tissue is called the dorsal lip. Mangold’s supervisor, Hans Spemann, gave it another name, the “organizer”. Whose cells actually build the second body?</p>
${sim("organizer", "Follow the pale graft onto the dark embryo’s belly, then look closely at the cells nearby. Switch grafts at any step to compare them (schematic).")}
<p>Most of the second body is dark. The pale cells mainly form the rod down the middle, the notochord. <strong>The graft tells the cells around it what to become.</strong> Blocking a signal called BMP is one way it does that.</p>
<p>BMP can't cross the cell membrane, but its receptors span it, just like the ones on the brown fat cells in episode 3. When BMP brings several receptors together outside, their inner ends meet and tag other proteins with phosphate. Those proteins carry the message into the nucleus, where they help switch particular genes on or off.</p>
${story(
  "Mangold’s glass needles",
  `<p>In 1921 Mangold was a 22-year-old graduate student in Spemann’s lab in Freiburg, Germany. She had moved the tiny lip with glass needles and a fine hair. She had chosen two different species of newt for the contrast in colour.</p>
<p>She carried out 259 transplants. Of the 73 embryos that survived, 28 showed signs of a second body axis, in some cases only the beginnings of one. The paper described six in detail.</p>
<p>In 1924, the year the paper came out, the stove caught fire while she was warming food for her son. She was badly burned and died the next morning, aged 25. Eleven years later Spemann won the Nobel Prize for the organizer.</p>`,
)}`,
)}
<p>In a kitten’s paw as in a newt embryo, <strong>there is no master designer, only cells talking to each other.</strong> A signal arrives, a cell switches some genes on and others off, and it can send out signals of its own.</p>
<p>But a cell can’t see the whole body. How does it know where it is?</p>`,
  },

  acts: [
    {
      title: "Where am I?",
      html: `
<p>A fruit fly egg is half a millimetre long. As the mother makes the egg, she tucks messenger RNA from a gene called <i>bicoid</i> into the front end. After fertilisation the protein made there spreads towards the back, thinning out as it goes. The head will form at the front, the thorax and abdomen further back.</p>
${bet(
  "dose",
  "Give the mother fly extra copies of the <i>bicoid</i> gene, so there is twice as much of the protein at the front of the egg. What happens to the boundary between head and body?",
  [
    { label: "Two heads form", reply: "There is still only one source and one slope, so no second head. But…" },
    { label: "The boundary moves back and the head region gets longer", reply: "You called it." },
    { label: "Nothing: the embryo corrects for it", reply: "Embryos can correct some errors, but not this one…" },
  ],
  `<p>The boundary moved back. In 1988 Wolfgang Driever and Christiane Nüsslein-Volhard saw the slope in fly eggs. The fold marking the edge of the head normally appears about a third of the way from the front. In eggs from mothers with four copies of <i>bicoid</i>, it appeared nearly halfway along.</p>
<p>A cell doesn’t have to know how long a head should be. It can just check whether the local concentration clears a threshold. Release more at the source and even cells further away clear it. In the egg the fold moved a little less far than this simple rule predicts.</p>
<p>Back in 1969 Lewis Wolpert used a French flag to explain the idea. How could a row of cells with identical instructions sort themselves into blue, white and red bands? Give them two thresholds for the same molecule, a morphogen. Try turning up the source.</p>
${sim("flag", "The dots sample molecules released from the left. Each bar shows one cell’s average reading. The logarithmic scale spreads out the low readings so you can see the differences.", { mode: "gradient" })}
${sim("flag", "Each row is independent, and both panels use the same counts. Only the model switches the source midstream. The fly study varied gene copy number in the mother.", { mode: "readings" })}`,
)}
<p>How good is that slope as a ruler? In ${paper("a 2007 study", "10.1016/j.cell.2007.05.025", "Gregor et al., Cell 2007")}, a Princeton team found that near the middle of the embryo, the protein level could pinpoint a position to within 1–2% of the egg’s length. That’s nearly enough to tell neighbouring nuclei apart.</p>
<p>With molecules jostling at random, a single nucleus might have to average its readings for longer than it has. Neighbouring nuclei may help by pooling their readings.</p>
${bet(
  "size",
  "The most basic directions of your body, head and tail, back and belly, were set two or three weeks after conception. How big were you then?",
  [
    { label: "Under half a millimetre, a grain of fine sand", reply: "You called it." },
    { label: "About the size of a grain of rice", reply: "Already tiny, but you were about ten times smaller still…" },
    { label: "About the size of a grape", reply: "That's roughly the size at two months, much later…" },
  ],
  `<p>About the size of a grain of fine sand. You were a little disc just 0.2 to 0.5 millimetres across.</p>
<p>Remember diffusion from episode 2. Twice the distance takes four times as long. If the molecules are being broken down as they spread, a slope starting at one end can only reach so far. Take a row of cells coloured blue, white and red by one such slope. Triple the length of the row and the slope stays the same length. Blue and white crowd up at one end, with a long stretch of red beyond.</p>
<p><strong>The body's basic layout is always drawn while it is tiny, and only then does it grow.</strong> A fly’s head and body are marked out in an egg half a millimetre long. Your fingers were laid out when your hand was a little paddle a few millimetres across.</p>`,
)}
<p>A signal from one end can mark a boundary. What if you need stripe after stripe, all the way down the body?</p>`,
    },
    {
      title: "Patterns from nothing",
      html: `
<p>Look at a zebra, striped from neck to rump. Does each stripe need its own source? Who spaced out the sources?</p>
<p>In 1952 the British mathematician Alan Turing showed how a pattern could emerge from a seemingly even sheet. Here’s one way to do it with two diffusing molecules, an activator and the material it consumes.</p>
${sim("turing", "At 16× the supply has 16 times the diffusion coefficient of the activator. On the sheet, darker blue means more activator.")}
<p>How far apart are the dark bands? A local boost makes it harder for another peak to grow nearby. The reach of that inhibition depends on how fast both molecules spread and react. In an embryo the spacing can be a fraction of a millimetre.</p>
<p>How can that cover a whole sheet? The slope in a fly egg starts at one end. With a Turing pattern, every patch can start at once, each affecting only its neighbours. No molecule has to cross the sheet.</p>
${bridge(`<p>Stand in line with your hand on the next person's shoulder. The line can cross a field. Nobody needs an arm that long.</p>
<p>Molecules don't measure distances. Here the arm spans the reach of that inhibition.</p>`)}
${bet(
  "angelfish",
  "A young marine angelfish has just three stripes. By the time its body is twice as long, what has happened to the stripes?",
  [
    { label: "They've stretched to twice the width with the body", reply: "That's what would happen if the pattern were a drawing. But…" },
    { label: "No change: still the same three", reply: "Then they'd look more and more sparse, but in fact…" },
    { label: "New stripes appear between them, keeping the spacing", reply: "You called it." },
  ],
  `<p>New stripes appeared between the old ones, keeping the spacing roughly constant. In 1995 Shigeru Kondo and Rihito Asai watched angelfish grow. Sometimes a stripe forked and the two branches slowly drew apart.</p>
${sim("angelfish", "Freeze a copy and let it stretch. The two signals in this model spread more slowly along the back, but what carries signals in real angelfish is still unknown.")}
<p>At first the white stripes on the fish do get pulled apart. But the skin is still drawing. Once the gap is wide enough, neither stripe can suppress a new one in the middle.</p>
<p>The rule needn't rely on two diffusing molecules. In another species, the zebrafish, pigment cells signal by touching, sometimes reaching further with long, thin arms. That is probably how fish manage wider spacing: angelfish stripes sit about half a centimetre apart, far wider than molecules wandering through tissue could set on their own, but cells passing the message on can reach further. It is still short next to the fish: each stripe only has to reach the next.</p>
<p>A Turing pattern may have spaced out your fingers too. As your hand grows, why doesn't a new finger appear between your index and middle fingers? <strong>The difference is when the drawing stops.</strong></p>
<p>When a mouse paw is a tiny paddle a millimetre or two across, interacting molecules make cells cluster in rows a fraction of a millimetre apart. Once the rows start turning to cartilage, the job of marking out digits is over. As bone replaces cartilage and the paw widens, the same digits move further apart.</p>
<p>In a developing mouse paw, even the spacing between digits can change. In 2012–14, teams in Spain found that a front-to-back gradient helps tune the pattern. In mice that already had extra digits, reducing the dose of some developmental switch genes packed a dozen or more thinner digits onto one paw.</p>
<p>And zebras? One proposal is that several species first mark out their stripes just 0.4 millimetres apart. Start later, on a bigger embryo, and more stripes would fit.</p>`,
)}
<p>Diffusion has the same short reach as in episode 2. That's what gives the brush its fine tip. To cover a whole body, paint in many places at once, or paint while the body is tiny and let the picture grow with it.</p>
<p>Once a body has a row of segments, what decides which ones grow legs and which grow wings?</p>`,
    },
    {
      title: "One set of switches",
      html: `
<p>The American geneticist Ed Lewis spent decades at Caltech studying flies with strange bodies. A normal fly has only one pair of wings. On the third segment of its thorax, it has a pair of tiny drumstick-shaped halteres that help it balance in flight.</p>
${bet(
  "fourwing",
  "The third segment uses a gene called <i>Ubx</i>. If it is broken in that segment, what grows where the halteres should be?",
  [
    { label: "Nothing", reply: "A broken gene usually does mean something missing. This time something was added…" },
    { label: "An extra pair of legs", reply: "Very much the right kind of strangeness, but this segment turns into…" },
    { label: "A second pair of wings", reply: "You called it." },
  ],
  `<p>A second pair of complete wings grew there. In 1978 Lewis published a fly with four wings. With <i>Ubx</i> broken, the third segment "thinks" it is the segment in front, and grows the way that one does.</p>
<p>Another fly has a gene called <i>Antennapedia</i> switched on in its head as well as its thorax. What happens to its antennae?</p>
${sim("hox", "Find the halteres, then try changing a switch in the thorax or head.", { mode: "fly" })}
<p>These genes don't build legs or wings themselves. They are switch genes that tell a part of the body one thing: "you are segment number such-and-such". The rest is done by the whole set of tools that part already has. That's why a broken switch doesn't produce a jumbled mess, but a complete organ in the wrong place. This group of switches is called the Hox genes.</p>`,
)}
<p>A fly’s thorax has three segments. Which switches come on in each? Think back to the slope in the egg, high at the front and low at the back. Several such gradients overlap, and the mix at each spot sets off a chain of switches that determines which Hox genes come on there.</p>
<p>Two stranger things turned up. First, Hox genes line up along the chromosome in roughly the order of the body parts they control, from head to tail. Second, mice and humans have a similar set of switches (humans have 39 in four clusters). In a mouse one group, <i>Hox10</i>, helps specify the lower back. What if you switch off the whole group?</p>
${sim("hox", "Compare the order of colours on the fly and its chromosome. Then find where the mouse’s ribs stop. On the mouse the colours simply distinguish regions.", { mode: "spine" })}
<p>The last common ancestor of flies and humans lived over five hundred million years ago and already had Hox switches.</p>
${bet(
  "pax6",
  "Mice have a switch gene called <i>Pax6</i>; when it's broken, they can't grow proper eyes. In 1995 Walter Gehring's lab in Switzerland put the mouse <i>Pax6</i> into fly cells destined to become a leg, and switched it on there. What grew on the leg?",
  [
    { label: "Nothing: a mouse gene won't work in a fly", reply: "They split more than half a billion years ago. A fly can read the mouse gene because the two share a genetic code. But will the protein recognise a fly’s switches?" },
    { label: "A mouse eye", reply: "The switch did flip, but the tools for building the eye were the fly's own…" },
    { label: "A fly eye", reply: "You called it." },
  ],
  `<p>A fly's compound eye grew on the leg, made of little facets, with light-sensing cells inside. The mouse switch only said "build an eye here", and what got built was the only kind the fly knows how to make. With the fly's own version of the gene, they grew eyes on wings and antennae too.</p>
<p>How can the mouse switch still work after five hundred million years apart? The parts of the two <i>Pax6</i> proteins that grip DNA are still so alike that the mouse protein can recognise switches on fly DNA and set the fly's own eye genes to work.</p>
<p>Remember the octopus in episode 1? Its eyes look like ours but are wired the other way round: they evolved independently. Yet squid <i>Pax6</i> also grows fly eyes when put into a fly, and squid and octopus eyes switch this gene on as they develop. Eyes themselves may have been invented several times, but the switch that says "build a light-sensing organ here" may be older than all of them.</p>`,
)}
<p><strong>The endless variety of animal bodies mostly comes not from inventing new parts, but from changing where and when old switches turn on.</strong> It’s the other side of the patches in episode 1. Given a good set of tools, changing how you use them is easier than starting from scratch.</p>
<p>Spread out your fingers. How did you grow the four gaps between them?</p>`,
    },
    {
      title: "A little paddle",
      html: `
<p>At about six weeks your hand was a little paddle. The beginnings of five finger bones lay inside it like spokes, with tissue all the way across. At the surface of a newt embryo, a signal called BMP can steer cells towards becoming skin. Watch what happens over the next two weeks when the cells between your fingers get the same signal.</p>
${sim("digits", "The same five-finger diagram compares what happens to web cells in humans and chicks with what happens in ducks. It doesn’t show the number of toes on a bird.")}
<p>A cell can respond to a signal by setting its own death in motion. It’s called apoptosis. Why does BMP help make skin in one place and kill cells in another? The proteins carrying its message into the nucleus work with different partners there, so they can switch on different genes. In 1996 researchers blocked this signal in chick embryos. The chicks grew webbed feet like a duck’s.</p>
${bet(
  "worm",
  `A tiny roundworm called <i>C. elegans</i> grows to about a millimetre long, with almost exactly the same sequence of cell divisions each time. A worm with both male and female reproductive organs makes 1,090 body cells as it develops. How many are programmed to die?`,
  [
    { label: "None: that would be wasteful", reply: "It does feel wasteful. But…" },
    { label: "About one in eight", reply: "You called it." },
    { label: "About half", reply: "In some of your own nervous tissue, close to half do die. But in this worm…" },
  ],
  `<p>Exactly 131, usually the very same 131 each time. In Britain, John Sulston followed every single division of this worm under the microscope and drew its complete family tree, from one cell to a whole worm; in the United States, Robert Horvitz found the genes that make those cells kill themselves. It later turned out that humans have the same suicide machinery. Together with Sydney Brenner, they won the 2002 Nobel Prize.</p>
<p>A tadpole uses the same trick to lose its tail. In parts of your developing brain and spinal cord, nerve cells are first made in large numbers, and those that fail to connect to the right places then die. Some growing nerve cells depend on signals sent back by the cells they connect to. Without enough of that signal, the nerve cell's own suicide programme kicks in. Making a few too many and deleting what isn't needed is easier than getting the number exactly right from the start.</p>`,
)}
<p>But why should a cell die for the body? Episode 1 said selection only counts who copies more. A cell willing to kill itself looks like the worst possible replicator.</p>
<p>The answer lies in the "levels" of episode 2. The cells in your body descend from one fertilised egg. Your genes reach your children through sperm or eggs. When a cell between your fingers dies, its genes live on in your reproductive cells and in your children. <strong>Every animal starts as a single cell, giving the cells of its body a common interest.</strong> A cell that cheats inside the body and copies itself a little more can at most win until that body dies; it usually has no way to pass its advantage on to the next generation.</p>
<p>Of course, the safeguard isn't perfect. Cells in the body keep dividing and keep making copying mistakes, and now and then one turns up that refuses to die and only copies itself. It's called a cancer cell. Episode 12 comes back to it.</p>
<p>How do all these cells, each looking no further than its neighbours, add up to a whole person?</p>`,
    },
  ],

  ending: {
    title: "From one to thirty trillion",
    html: `
<p>No ant carries a plan of the anthill in its head. Much the same goes for your body. Cells read local signals to find their place, space out a pattern, switch on the genes for their patch of the body and sometimes bow out on cue.</p>
${bet(
  "doublings",
  "Your body has about thirty trillion cells. Starting from one fertilized egg, one becoming two, two becoming four, how many rounds of doubling does it take to reach thirty trillion?",
  [
    { label: "About 45", reply: "You called it." },
    { label: "About 1,000", reply: "Thirty trillion sounds like a job for thousands of rounds. But the first ten alone get you past a thousand cells." },
    { label: "About a million", reply: "Even a million might seem low if you add a fixed batch each time. But the newcomers divide next time too." },
  ],
  `<p>About 45 rounds are enough: 2 to the power 45 is about 35 trillion. A real body, of course, loses and replaces cells as it divides, and most of the doubling happens before you're born. Doubling is the same arithmetic that, in episode 1, let bacteria outweigh the Earth in two days.</p>`,
)}
<p>That brings back the problem of distance from episode 2. You’re over a metre tall. In tissues that use a lot of oxygen, diffusion can cover only the last fraction of a millimetre. Almost every cell there has to live close to a capillary, or the tissue will run short of oxygen from the inside out, like that lump of cells without blood vessels.</p>
<p>How does a body this big keep every one of its cells breathing? Next episode: <strong>Mice and Elephants</strong>.</p>`,
  },

  keep: "With no blueprint for the whole body, cells use local signals to find their places, form patterns, switch on the right genes and sometimes bow out on cue.",
  caveats: [
    { kind: "simplified", text: "In Spemann and Mangold’s study some grafted cells also contributed to muscle blocks and the neural tube. Where the grafted cells ended up varied considerably between embryos. The organizer was later found to work by releasing molecules that block signals such as BMP." },
    { kind: "mainstream", text: "The French flag model (a gradient plus thresholds) is the backbone of the mainstream explanation, but in real embryos cells also compare readings and correct each other, and the shape of a gradient depends on more than diffusion and breakdown." },
    { kind: "estimate", text: "The size given for the embryonic disc is for Carnegie stages 6 and 7, roughly two to three weeks after conception. Charts differ a little on the timing. The fingers separate at about weeks 6 to 8." },
    { kind: "simplified", text: "An arm's length stands for the approximate reach of inhibition. There is no sharp boundary, and the spacing also depends on local reaction rates. In the mouse paw, spacing is measured from the centre of one developing digit to the next and varies with stage and position." },
    { kind: "mainstream", text: "Changes in angelfish stripes matched a Turing model. The study didn't establish what carries the signals in angelfish skin. In a different fish, the zebrafish, adjacent black and yellow pigment cells exclude each other, but yellow cells further away help black cells survive. Researchers also filmed long projections from black cells reaching towards yellow ones. The network as a whole can generate a Turing pattern. The two cell types don't map directly onto the two molecules in the toy model." },
    { kind: "hypothesis", text: "Bard estimated a spacing of about 0.4 mm by working backwards from adult zebra stripes using growth data from horse embryos. It wasn't a direct measurement of stripes in embryos that young." },
    { kind: "simplified", text: "The \"dozen or more thinner digits\" appeared in mice already missing another gene (Gli3), which on its own gives seven to nine digits; lowering the dose of Hox genes raised that to twelve to fourteen." },
    { kind: "hypothesis", text: "That \"the switch for a light-sensing organ is older than all eyes\" is inferred from Pax6 playing a part in eye development across many animals. Others argue that different animals each recruited the same old switch for their eyes." },
    { kind: "simplified", text: "\"The common ancestor of flies and humans already had Hox genes\" is a simplification: that ancestor probably had a smaller set, which was then duplicated, gained and lost separately in different lineages." },
    { kind: "estimate", text: "The human body has about 3.0×10¹³ cells (not counting the bacteria living in it), most of them red blood cells. The doubling calculation is just arithmetic, ignoring cell death and replacement." },
    { kind: "simplified", text: "The flag, Hox and finger diagrams are simplified. We use the Schnakenberg model for tiny ripples, Gray–Scott for large seeds and a FitzHugh–Nagumo type model for growing skin. The settings make the changes easy to see." },
  ],
  sources: [
    "Spemann H, Mangold H (1924). Über Induktion von Embryonalanlagen durch Implantation artfremder Organisatoren. <i>Archiv für mikroskopische Anatomie und Entwicklungsmechanik</i> 100:599–638. (The organizer experiment)",
    "Piccolo S, Sasai Y, Lu B, De Robertis EM (1996). Dorsoventral patterning in Xenopus: inhibition of ventral signals by direct binding of chordin to BMP-4. <i>Cell</i> 86:589–598. (How an organizer protein blocks BMP.)",
    "Fäßler PE, Sander K (1996). Hilde Mangold (1898–1924) and Spemann's organizer: achievement and tragedy. <i>Roux's Archives of Developmental Biology</i> 205:323–332. (Mangold's life and the transplant counts)",
    "Driever W, Nüsslein-Volhard C (1988). A gradient of bicoid protein in Drosophila embryos. <i>Cell</i> 54:83–93. doi:10.1016/0092-8674(88)90182-1. (The protein gradient in the fly egg)",
    "Wolpert L (1969). Positional information and the spatial pattern of cellular differentiation. <i>Journal of Theoretical Biology</i> 25:1–47. (The French flag and positional information)",
    "Driever W, Nüsslein-Volhard C (1988). The bicoid protein determines position in the Drosophila embryo in a concentration-dependent manner. <i>Cell</i> 54:95–104. (Bicoid dose and the position of the head fold)",
    "Gregor T, Tank DW, Wieschaus EF, Bialek W (2007). Probing the limits to positional information. <i>Cell</i> 130:153–164. <a href=\"https://doi.org/10.1016/j.cell.2007.05.025\">doi:10.1016/j.cell.2007.05.025</a> (Positional precision of about 1–2% of egg length)",
    "O'Rahilly R, Müller F (1987). <i>Developmental Stages in Human Embryos</i>. Carnegie Institution of Washington. (The size of early human embryos)",
    "Turing AM (1952). The chemical basis of morphogenesis. <i>Philosophical Transactions of the Royal Society B</i> 237:37–72. (Reaction–diffusion)",
    "Gierer A, Meinhardt H (1972). A theory of biological pattern formation. <i>Kybernetik</i> 12:30–39. (Local activation, long-range inhibition)",
    "Kondo S, Asai R (1995). A reaction–diffusion wave on the skin of the marine angelfish <i>Pomacanthus</i>. <i>Nature</i> 376:765–768. (Stripes on a growing angelfish)",
    "Nakamasu A, Takahashi G, Kanbe A, Kondo S (2009). Interactions between zebrafish pigment cells responsible for the generation of Turing patterns. <i>PNAS</i> 106:8429–8434. (Near and distant interactions between zebrafish pigment cells)",
    "Hamada H et al. (2014). Involvement of Delta/Notch signaling in zebrafish adult pigment stripe patterning. <i>Development</i> 141:318–324. (Long projections between pigment cells)",
    "Bard JBL (1977). A unity underlying the different zebra striping patterns. <i>Journal of Zoology</i> 183:527–539. (A proposed early spacing for zebra stripes)",
    "Sheth R et al. (2012). Hox genes regulate digit patterning by controlling the wavelength of a Turing-type mechanism. <i>Science</i> 338:1476–1480.",
    "Raspopovic J, Marcon L, Russo L, Sharpe J (2014). Digit patterning is controlled by a Bmp-Sox9-Wnt Turing network modulated by morphogen gradients. <i>Science</i> 345:566–570.",
    "Lewis EB (1978). A gene complex controlling segmentation in <i>Drosophila</i>. <i>Nature</i> 276:565–570. (Fly halteres and the order of Hox genes)",
    "Wellik DM, Capecchi MR (2003). <i>Hox10</i> and <i>Hox11</i> genes are required to globally pattern the mammalian skeleton. <i>Science</i> 301:363–367. (Ribs on the lower back)",
    "Halder G, Callaerts P, Gehring WJ (1995). Induction of ectopic eyes by targeted expression of the <i>eyeless</i> gene in <i>Drosophila</i>. <i>Science</i> 267:1788–1792. (Mouse Pax6 in the leg of a fly)",
    "Tomarev SI et al. (1997). Squid Pax-6 and eye development. <i>PNAS</i> 94:2421–2426. (Squid Pax6)",
    "Zou H, Niswander L (1996). Requirement for BMP signaling in interdigital apoptosis and scale formation. <i>Science</i> 272:738–741. (Blocking the signal gives chicks webbed feet)",
    "Merino R et al. (1999). The BMP antagonist Gremlin regulates outgrowth, chondrogenesis and programmed cell death in the developing limb. <i>Development</i> 126:5515–5522. (Gremlin in duck webbing)",
    "Sulston JE, Horvitz HR (1977). Post-embryonic cell lineages of the nematode, <i>Caenorhabditis elegans</i>. <i>Developmental Biology</i> 56:110–156; Sulston JE, Schierenberg E, White JG, Thomson JN (1983). The embryonic cell lineage of the nematode <i>Caenorhabditis elegans</i>. <i>Developmental Biology</i> 100:64–119. (The worm's complete family tree)",
    "Conradt B, Wu YC, Xue D (2016). Programmed cell death during <i>Caenorhabditis elegans</i> development. <i>Genetics</i> 203:1533–1562. (Cell lineages and programmed death in the hermaphrodite)",
    "Sender R, Fuchs S, Milo R (2016). Revised estimates for the number of human and bacteria cells in the body. <i>PLoS Biology</i> 14:e1002533. (Thirty trillion cells)",
    "Grosberg RK, Strathmann RR (2007). The evolution of multicellularity: a minor major transition? <i>Annual Review of Ecology, Evolution, and Systematics</i> 38:621–654. (Starting from one cell aligns the cells' interests)",
  ],
};
