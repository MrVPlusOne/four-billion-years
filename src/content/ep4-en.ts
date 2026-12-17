import type { Episode } from "./types";
import { markup } from "./markup";

const { bet, sim, story, t } = markup("en");
const codon = () => t("codon", "Three consecutive letters in messenger RNA that, in a particular reading frame, specify one amino acid or a stop.");
const ribosome = () => t("ribosome", "A two-part machine made of RNA and protein. Messenger RNA runs through it, and transfer RNAs carrying amino acids match their letters to the message here.");
const adaptor = () => t("transfer RNA", "A small RNA molecule. At one end it can pair with a triplet in the message. An enzyme loads its corresponding amino acid onto the other end.");

export const ep4En: Episode = {
  number: 4, title: "Information", subtitle: "From gene to protein, by lookup table", minutes: 50,
  opening: {
    title: "Turn out the lights on a tobacco plant",
    html: `
<p>We left a turbine turning in a membrane. Somewhere between a line of letters in DNA and an actual working part, something extraordinary must happen. A photograph taken in 1986 caught the result in the form of light.</p>
<p>The subject was a tobacco plant. A protein in the belly of a firefly helps a substance called luciferin react and give off light. Researchers gave tobacco the stretch of writing for that protein, with a signal a plant could recognise to start reading it. Now the plant has access to luciferin. The room is dark.</p>
${bet("firefly", "What will the camera pick up?", [
  { label: "Darkness. Tobacco can't read firefly", reply: "A plant and an insect can't even eat the same way. Their dictionaries are remarkably alike, though." },
  { label: "The faint glow of a tobacco plant", reply: "You called it. The plant's own cells produced the outline on the photograph." },
  { label: "Light, but only in little flashes", reply: "Timing a flash takes a working light organ. What travelled here was the writing for one part." },
], `<p>A faintly luminous tobacco plant. Using its own materials and machinery, the plant had read the firefly's words and made working firefly luciferase. Given luciferin, oxygen and ATP, the reaction that enzyme catalyses gives off light. The writing didn't come with a tiny blinking lantern attached.</p>
${sim("tobacco", "Reconstruction of the 1986 tobacco experiment. As the camera collected the faint light, the outlines of the leaves emerged.")}`)}
<p>Back in 1978, bacteria had made the two little chains of human insulin separately. Researchers recovered the chains and put them together. The bacteria didn't grow a pancreas any more than the tobacco sprouted wings. What still worked across such distant relatives was the correspondence between groups of letters and the ingredients of a protein.</p>
<p>All living things inherited the genetic code from a common ancestor, and nearly all still read these words the same way.</p>
<p>Two messages can go through the same reader. Two different readers can make the same part. But before a cell can read its long message, it has to do another unlikely thing. It has to give a copy to its children.</p>`,
  },
  acts: [
    {
      title: "Pull the page apart and you have two originals",
      html: `
<p>Suppose you had to make two copies of a string of coloured beads but could keep only one original to consult. How would you remember each colour? DNA carries a spare pattern along its length. Imagine straightening out a double helix. It looks like two strips of letters clipped face to face. A fits opposite T, and G fits opposite C. Read the letters facing any one row and you get its complement.</p>
<p>Cover the lower row with your finger. Start on the left and predict what you should find underneath. Uncover it. If the pairing rule is obeyed, one row already contains enough information to specify the other one from end to end. Now let the two rows part company.</p>
${sim("dnacopies", "A short, straightened piece of DNA. The dark strands separate and each serves as a template for a blue strand. The enzymes and the mechanics of a real replication fork are left out so you can follow the letters.")}
<p>Once the strands part, small molecules carrying the four letters can bump into the exposed surfaces. The ones that match sit more securely. A copying enzyme helps join the appropriate next letter to the new strand, with opportunities to remove mistakes. The self-copying creature from episode 1 now has a template you can put a finger on.</p>
${bet("heavycopy", "Imagine both original DNA strands are slightly heavy. Every new letter available from now on is light. After just one round of copying, what weights will you find among the complete double strands?", [
  { label: "Half heavy, half light", reply: "That's what you'd get if you kept the old book intact and wrote a completely new one beside it." },
  { label: "Every one of them in between", reply: "You called it. Each new pair inherits one whole old strand." },
  { label: "Almost all heavy, with a few light patches", reply: "Patching can repair something old. Making an entire extra copy requires a whole share of new material." },
], `<p>All intermediate. Each heavy strand templated a light one. Let them copy again and the prediction changes. Half the pairs should now be intermediate, half all light. Two slips of paper for the original strands are enough to work out both rounds for yourself.</p>`)}
${story("One band becomes two", `<p>In 1953 James Watson and Francis Crick published their double-helix model. X-ray diffraction work by Rosalind Franklin, Raymond Gosling and others had supplied crucial evidence for the structure. The model paper ended on a famously quiet note. “It has not escaped our notice,” the authors wrote, that the specific pairing immediately suggested a copying mechanism.</p><p>In 1958 Matthew Meselson and Franklin Stahl did the weighing experiment with DNA containing heavy and light nitrogen. DNA settled at different heights according to its density. One intermediate band after one generation, an intermediate band and a light band after two. The first generation ruled out keeping the old double strand intact. The second distinguished inheritance of whole strands from a fine mixture that would simply grow lighter everywhere.</p>`)}
<p><strong>A single pairing rule lets either strand specify what to write on its partner.</strong> But copy A, C, G and T as faithfully as you like and you still have letters. The enzyme that lit up the tobacco isn't built out of those four things.</p>`,
    },
    {
      title: "A strip with no spaces",
      html: `
<p>To make a protein part, a cell first copies a stretch of one DNA strand onto a working slip called messenger RNA. It, too, has four letters, with U in place of T. The slip goes into a ${ribosome()}. What gets joined together there is something else entirely: amino acids. There are twenty common kinds, and a chain of them makes a protein.</p>
${bet("wordwidth", "With four letters to write in, give each of twenty ingredients a different word. All the words have to be the same length. How short can you make them?", [
  { label: "Two letters apiece", reply: "Four choices for the first place and four for the second give only sixteen spellings." },
  { label: "Three letters apiece", reply: "You called it. Adding the third place takes you from sixteen spellings to sixty-four." },
  { label: "Five. Four times five is twenty", reply: "Each possible beginning can branch four ways when you add a place, so the numbers of choices multiply together." },
], `<p>Three will do. Four times four gives just 16 two-letter words, while three places give 64. In the standard code, 61 words each specify an amino acid and the other 3 mean “stop here”. Several spellings can now mean the same ingredient. A word of three letters is called a ${codon()}.</p>`)}
<p>Is there really a table tucked away inside the machine? Think of a set of carriers that recognise words. Each ${adaptor()} has letters at one end that can pair with a particular triplet, and an amino acid riding at the other end. Enzymes that load these carriers match the cargo to its carrier in advance. What the ribosome inspects on arrival is the match between the carrier's letters and the word.</p>
<p>When the first green bead arrives, look at what holds it. It’s still riding on its blue carrier. A second carrier is about to arrive. Which one will leave empty?</p>
${sim("ribosomereader", "Press “Read one” twice. Watch for the orange ring between the green beads. The full strip below shows the triplet being read in blue.")}
<p>Go back to the original strip. Substituting a letter at position four might change one delivery, leaving the following word boundaries where they were. Now try inserting a new U there. Start at the beginning and tap every third place. The letters that used to make GCU, UAU and GGA are still beside their old neighbours, but the window never encloses those words as it used to. Even the old stop signal has fallen to pieces.</p>
<p><strong>To turn writing into a part, a reader needs the meaning of each triplet and a place to start counting.</strong> One insertion can upset the rest of the message. How much damage does one substitution usually do if the boundaries stay put?</p>`,
    },
    {
      title: "A different word, sometimes the same delivery",
      html: `
<p>Stop the strip on GAA. Its delivery is glutamate. The part that sticks out to the side of this amino acid has a negative charge under ordinary conditions in a cell. Pick one of the three letters, then replace it with any of the other three. That gives nine immediate neighbours of GAA. Here's a small bet you can settle with a fingertip.</p>
${bet("wordneighbours", "Change only the last A in GAA. How many of the three possible substitutions keep that negative charge?", [
  { label: "None", reply: "If words were handed out at random, that wouldn't be surprising. See who got these three." },
  { label: "One, since there can't be many exact synonyms", reply: "One really is an exact synonym. Check what the other two deliveries have in common with the original." },
  { label: "All three", reply: "You called it. Even when the molecule changes, the charge can survive." },
], `<p>All three. GAG still specifies glutamate. GAC and GAU bring aspartate, with a slightly shorter side chain that also carries a negative charge. Try changing the first letter instead. See if you can find a branch that would release the whole protein chain early.</p>
${sim("codonneighbours", "The underline marks the place you chose. Follow the three branches, looking for the charge on the side chain or a stop signal. Charge is one property among many.")}`)}
<p>Across the standard table, a third-letter change often gives the very same amino acid. Some neighbouring words change the amino acid but leave its size or chemical character fairly similar. Either kind of neighbourhood can soften a misreading. Other changes flip a charge or bring the chain to an abrupt stop. Even a small difference in length can matter enormously at a tight spot in a protein.</p>
<p>How odd is this arrangement? Stephen Freeland and Laurence Hurst shuffled the assignments among groups of words while keeping parts of the table's layout. Each table faced the same set of single-letter mishaps. The score depended on how much the resulting amino acids differed in a chemical property, with some misreadings given more weight because they are more common. Under one set of rules, only about one random alternative in a million did better than the real code.</p>
<p><strong>The cost of a one-letter substitution depends on which neighbour's address it lands at.</strong> One in a million is a score in a particular contest. Change the scoring rule or the shuffling rule and the ranking changes. The contest can't replay the history that produced the code. And even with some forgiving neighbourhoods, the reader still has to get its words right. How do you make a jostling molecule take a second look?</p>`,
    },
    {
      title: "The second look costs something",
      html: `
<p>Remember the boiling soup of episode 2. Carriers don't queue politely. They collide and try their luck in the space facing the current word. A good match generally fits for longer. A near-match can sometimes hang on for a while too. If the ribosome welded on the cargo at first contact, chance visitors would get their loads welded on along with the rest.</p>
<p>A carrier that passes the first selection still has some distance to go. A step along the way spends GTP, a small energy-carrying molecule related to ATP. Only after that can the carrier settle fully into place and bring its amino acid to where the chain is joined. A poor fit can still fall away in between. The GTP already spent is gone.</p>
${bet("secondlook", "Try a little model. In come 100 matches and 100 near-matches. Each gate admits nine in ten matches and one in ten near-matches. If there's a fresh chance to sift at each gate, how many near-matches will get past both?", [
  { label: "Ten. Both gates see the same pair of letters", reply: "They do see the same pair. In this model, the ones that got lucky the first time have another chance to fall away." },
  { label: "One", reply: "You called it. Ten passed the first gate, and about one of those makes it through the next." },
  { label: "None. A second check guarantees accuracy", reply: "A lucky fit twice is less likely. The odds still don't fall to zero." },
], `<p>About one. Ten near-matches pass the first time, and one survives a second pass. On the other side, 81 of the 90 good matches make it. With one gate there was one wrong delivery for every nine right ones. With two, there is one for every eighty-one. Play the animation and find some of the dots that actually fall away at the second gate.</p>
${sim("trnaproof", "Two batches of a hundred carriers arrive in interleaved order. Each gate passes the counts in the example. Switch between one check and two, replay, and compare the errors and the total admitted. The numbers illustrate the principle.")}`)}
<p>Now look for the rejected green dots. That second gate costs some good deliveries as well. The reader has to wait for replacements. Simply letting molecules bind and unbind for longer would eventually settle them into the same binding equilibrium. The energy-consuming step separates the initial trial from settling into position. A failed trial can now cost a molecule of fuel and still be thrown away. This way of using the sequence of events to improve discrimination is called kinetic proofreading.</p>
<p><strong>A second chance to discard a poor fit can multiply away errors, at a real cost in energy and time.</strong> In episode 1 there was a limit to how much writing a sloppy replicator could preserve. Here the DNA can be word-perfect and accurate reading still has to be paid for. Who made the machine that does the joining?</p>`,
    },
    {
      title: "Inside a machine that makes protein",
      html: `
<p>Freeze a transfer RNA just as it settles into place. On one side is a carrier holding the entire length of unfinished protein. On the other is a carrier with the next amino acid. The ribosome brings the loaded ends close, and a new peptide bond can form. The chain is now attached to the new arrival, and its old carrier is empty. Zoom in on the sliver of space where those loaded ends meet.</p>
${bet("rnacentre", "At the spot where the new bond forms, what is the ribosome's working surface made of?", [
  { label: "A protein specially made for joining proteins", reply: "Most enzymes really are proteins. The place where this bond forms holds a surprise." },
  { label: "RNA", reply: "You called it. RNA forms the active centre that brings the ingredients together." },
  { label: "DNA that presses the bond into a template", reply: "The writing did determine the order. The DNA itself is a long way away when the actual joining happens." },
], `<p>Up close, it's RNA. There are plenty of proteins in a ribosome, and substantial pieces of intricately folded RNA. In its large subunit the active centre for making peptide bonds is formed by RNA, which positions the ingredients so the reaction can take place. From a distance it's a machine for making proteins. Move in close and its heart is made of a different sort of molecule.</p>
${sim("ribosomereader", "A closer look at the orange ring. A new peptide bond links the beads, leaving the carrier on the left empty. Ribosomal RNA wraps around the two tips in purple. This is a sketch of the structure, with individual atoms left out.", { view: "centre" })}`)}
${story("Two loaded ends in the frame", `<p>In 2000 Poul Nissen and colleagues published high-resolution structures of the large ribosomal subunit with molecules that mimicked its substrates. They had a map detailed enough to navigate by the positions of atoms. The immediate surroundings of the reacting ends belonged to ribosomal RNA. In that specimen, no protein side chain reached the reaction centre. RNA could carry a text, and it could fold into a work surface.</p>`)}
<p>Back in episode 1 there was a puzzle about the earliest replicators. How could there be both writing to preserve and molecules that did the work of preserving it? RNA can play both roles. Finding an RNA heart inside the old machinery that makes proteins lends weight to the idea of an earlier RNA world. What we have in hand is a structure from a living lineage today. We don't have a snapshot of the first machine four billion years ago.</p>
<p><strong>In the machine that reads a message and makes protein, the heart that joins the next link is RNA.</strong> A tobacco plant and a firefly do almost exactly the same thing there. What shape do you see the instant that heart lets go of the last link?</p>`,
    },
  ],
  ending: {
    title: "What's left when the chain comes free",
    html: `<p>Turn out the lights again. That faint glow took three transactions. A stretch of DNA was copied into RNA, triplets called for amino acids one after another, and a chain grew with its ingredients in order. A nearly universal code let cells separated by an enormous stretch of evolution read each other's parts.</p><p>Stop at the moment the chain leaves the ribosome. All you have specified is a line of beads. Last episode's turbine has a shaft and notches. Luciferase needs a pocket that fits the material it works on. How does a one-dimensional string turn itself into a three-dimensional machine? Next episode: <strong>Proteins</strong>.</p>`,
  },
  keep: "Pairing lets a cell copy its letters, and loaded transfer RNAs let the ribosome read them three at a time into a chain of amino acids.",
  caveats: [
    { kind: "mainstream", text: "The nearly universal standard code supports common ancestry. Mitochondria and some organisms reassign codons, and starting and stopping depend on context. The insulin work was announced in 1978 and published in 1979. The two chains were expressed separately and assembled later. The tobacco experiment needed plant-readable expression signals and added luciferin to record faint light." },
    { kind: "simplified", text: "The copying animation leaves out twisting, forks, primers, enzymes and the asymmetry in how the two new strands are synthesised. Triplets are the shortest fixed words for twenty ingredients in a four-letter alphabet. This arithmetic does not establish that the code had to evolve this way." },
    { kind: "debated", text: "The one-in-a-million result depends on Freeland and Hurst's error weights, amino-acid polar-requirement metric and choice of alternative tables. Error buffering is a feature of the code. The relative contributions of selection, chemical constraints and historical accident to the assignments are debated." },
    { kind: "simplified", text: "The proofreading animation gives two groups of one hundred fixed chances at each gate and shows the expected final counts. Real initial selection and proofreading have different kinetics and are not two identical independent gates. The model's error rate is illustrative." },
    { kind: "hypothesis", text: "The RNA active centre for peptide bond formation is a structural finding. Inferring an ancient RNA world is a hypothesis about origins. Many proteins participate in today's charging of carriers, ribosome assembly and translation." },
  ],
  sources: [
    "Ow DW et al. (1986). Transient and stable expression of the firefly luciferase gene in plant cells and transgenic plants. <i>Science</i> 234:856–859. (The luminous tobacco plant and the conditions for light.)",
    "Goeddel DV et al. (1979). Expression in Escherichia coli of chemically synthesized genes for human insulin. <i>PNAS</i> 76:106–110. (Producing the insulin chains separately.)",
    "Watson JD, Crick FHC (1953). Molecular structure of nucleic acids. <i>Nature</i> 171:737–738. Franklin RE, Gosling RG (1953). Molecular configuration in sodium thymonucleate. <i>Nature</i> 171:740–741. (The double helix and diffraction evidence.)",
    "Meselson M, Stahl FW (1958). The replication of DNA in Escherichia coli. <i>PNAS</i> 44:671–682. (Density bands and semiconservative copying.)",
    "Alberts B et al. (2015). <i>Molecular Biology of the Cell</i>, 6th ed., chs. 5–6. Crick FHC et al. (1961). General nature of the genetic code for proteins. <i>Nature</i> 192:1227–1232. (Reading frame, standard code and translation.)",
    "Freeland SJ, Hurst LD (1998). The genetic code is one in a million. <i>Journal of Molecular Evolution</i> 47:238–248. (Scoring the shuffled codes.)",
    "Hopfield JJ (1974). Kinetic proofreading: a new mechanism for reducing errors in biosynthetic processes requiring high specificity. <i>PNAS</i> 71:4135–4139. Pape T, Wintermeyer W, Rodnina MV (1999). Induced fit in initial selection and proofreading of aminoacyl-tRNA on the ribosome. <i>EMBO Journal</i> 18:3800–3807. (The principle and ribosomal evidence.)",
    "Nissen P et al. (2000). The structural basis of ribosome activity in peptide bond synthesis. <i>Science</i> 289:920–930. (The ribosome's catalytic RNA core.)",
  ],
};
