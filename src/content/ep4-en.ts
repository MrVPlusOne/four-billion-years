import type { Episode } from "./types";
import { markup } from "./markup";

const { bet, sim, story } = markup("en");

export const ep4En: Episode = {
  number: 4,
  title: "Four Letters",
  subtitle: "How does a cell read a gene into a protein?",
  minutes: 50,

  opening: {
    title: "Turn out the lights on a tobacco plant",
    html: `
<p>Every flash of a firefly’s lantern depends on a protein called luciferase. It sets off a reaction that gives off light, using a substance called luciferin, oxygen and ATP.</p>
<p>In 1986, researchers gave a tobacco plant the firefly gene for luciferase, along with a start signal the plant could recognise. They gave the plant luciferin, turned out the lights and opened the camera shutter.</p>
${bet(
  "firefly",
  "What will the camera capture?",
  [
    { label: "Pitch black: tobacco can't read firefly DNA", reply: "A plant and an insect don't even eat the same way, so it seems they shouldn't share a language. Yet their dictionaries are remarkably alike." },
    { label: "A faintly glowing tobacco plant", reply: "You called it. The glowing outline of the leaves was made by the plant's own cells." },
    { label: "Light, but only in little flashes", reply: "Flashing on a rhythm takes nerves and a whole light organ. What moved across was just the gene for one enzyme." },
  ],
  `<p>A faintly glowing tobacco plant. Using its own raw materials and its own machinery, the plant read the firefly's gene and built working luciferase. Fed luciferin, the leaves lit up in the dark. It didn't blink like a firefly, of course: all the researchers moved over was the recipe for one part, not the whole lantern.</p>
${sim("tobacco", "The tobacco plant gave off so little light that it took a long exposure to bring out the leaves and veins. Reconstruction of the 1986 experiment.")}
<p>Even earlier, in 1978, researchers had done something similar with bacteria: they put the genes for the two chains of human insulin into bacteria separately, and the bacteria built both chains. After joining the two chains, the researchers could detect human insulin. The bacteria didn't grow a pancreas, and the tobacco didn't grow wings, yet both could read another organism's genes.</p>
<p>Across billions of years of evolution, from bacteria to tobacco, fireflies and humans, almost every living thing uses the same rules to read DNA. The reason is simple: this genetic code was handed down from the common ancestor of all life on Earth. It’s a hard dictionary to revise. Change the meaning of one common word and you change how it’s read wherever it appears, which could spoil many proteins at once.</p>
<p>So why did the tobacco need a start signal it could recognise? The dictionary tells you what each word means, and the signal tells the plant where to start copying the message from DNA into RNA (episode 6).</p>`,
)}
<p>The parts of the turbine in episode 3 are written in DNA too. A cell has to read those letters, and before it divides, it has to copy them. How do you make a faithful copy of the three billion letters in one set of human chromosomes?</p>`,
  },

  acts: [
    {
      title: "A zipper",
      html: `
<p>DNA is written in just four letters: A, T, G and C. It is not a single thread, but two strands clipped face to face and twisted into a double helix. Straighten it out in your head and it looks like a zipper, with a row of letters along each side. One strict rule governs how the two sides pair up: A only pairs with T, and G only pairs with C.</p>
<p>Cover up the letters down one side and you can still tell what they say.</p>
${sim("dnacopies", "A short stretch of the double helix, straightened out. The letter across from the hidden one is your clue.")}
<p>But when the cell turns one zipper into two, where do the two original sides end up?</p>
${bet(
  "heavycopy",
  "In 1958, researchers labelled bacterial DNA so both original strands were heavy and all new letters were light. After one round of copying, how did the densities of the new double strands compare?",
  [
    { label: "Half all heavy, half all light", reply: "That is what you would get if the cell kept the old double strand intact and built a brand-new one beside it." },
    { label: "Every one of them in between", reply: "You called it. The catch is that two different ways of copying would give that result." },
    { label: "Almost all heavy, with a few light patches", reply: "Patching can repair an old copy, but making a whole extra DNA molecule takes a full share of new material." },
  ],
  `<p>Every one in between. Spin the DNA fast enough in a tube and molecules of the same density collect in a band, the light ones higher up, the heavy ones lower down. Matthew Meselson and Franklin Stahl saw just one band, in the middle.</p>
<p>Keeping the old zipper intact and making a new one beside it would have given two bands, one heavy and one light. That leaves two ideas. Each copy might get one whole old strand. Or each strand might get an even sprinkling of old fragments. How could you tell? Let the cells copy their DNA again.</p>
${story(
  "One band becomes two",
  `<p>In the second round of the 1958 experiment, one band stayed in the middle. A second appeared at the all-light position. If the old bits were always mixed in evenly, a single band would get lighter each time. Instead, half the DNA had inherited no old material at all.</p>
<p>Five years earlier, James Watson and Francis Crick had proposed the double helix, drawing on crucial X-ray diffraction data from Rosalind Franklin, Raymond Gosling and others. Near the end of their paper came a famous understatement. “It has not escaped our notice,” they wrote, that this pairing suggested a way to copy the molecule.</p>`,
)}
<p>Unzip the two strands and give each a new partner. In round two the original heavy strands each get another light partner. The two light strands made in round one also get light partners. There’s your all-light half.</p>
${sim("dnacopies", "The models omit enzymes and the replication fork and compare equal DNA samples after whole rounds. The 1958 results at right are a sketch. Band positions are approximate and darkness doesn’t measure quantity.", { mode: "experiment" })}
<p>Back in the jostling soup of episode 2, molecules carrying letters bump into an old strand. Matches tend to stick. A copying enzyme links each one into the growing chain and can even back up to fix a mistake. <strong>One simple pairing rule lets either strand specify the exact sequence of its partner.</strong></p>`,
)}
<p>But copy A, T, G and C as accurately as you like and you still have a string of letters. How do those letters become a protein?</p>`,
    },
    {
      title: "A puzzle on a strip of paper",
      html: `
<p>Proteins are built from amino acids. There are 20 common kinds, linked end to end like beads on a string into a long chain.</p>
<p>To make a protein, a cell first copies the instructions from a stretch of DNA onto a temporary slip of paper called messenger RNA. Its alphabet has four letters too, A, U, G and C, with U in place of DNA’s T. A machine called a ribosome reads the slip and joins the amino acids in the order it specifies.</p>
<p>Four letters have to name twenty amino acids. That takes a whole word for each, but there are no spaces on the strip. How long is a word?</p>
<p>In 1961 Francis Crick, Leslie Barnett, Sydney Brenner and Richard Watts-Tobin were studying a virus that infects bacteria. They couldn’t yet read its genes letter by letter. But they’d found two kinds of spelling mistake that could sometimes cancel each other out, as if one added a letter and the other took one away.</p>
<p>What if the mistakes all went the same way? In the cases they studied, one mistake put the gene out of action. With two, it still didn’t work.</p>
${bet(
  "frameshift",
  "What did they see with three mistakes of the same kind in one gene?",
  [
    { label: "The gene still didn’t work", reply: "An extra letter might make up for a missing one. Three slips in the same direction hardly seem likely to help." },
    { label: "In some cases the gene worked again", reply: "You called it. All three mistakes were still there, yet much of the function had returned." },
  ],
  `<p>Sometimes it worked again. Imagine circling the letters in groups of three. Slip in one extra letter and every group from there on is one place out. Add another and you’re two places out. After the third, the circles line up again. The stretch between the mistakes reads differently, but the whole long tail of the message is back in step.</p>
<p>That was the clue. A ribosome starts at a particular point on the unbroken strip and reads in groups of three. Each group is a word called a codon.</p>
<p>Three is just enough. Two slots give 4 × 4 = 16 spellings, too few for twenty amino acids. Three give 64. List the meanings of those words and you have the genetic code. In the standard code, 61 words call for amino acids, often with several spellings for the same one. The other three are full stops.</p>
<p>There’s no lookup table inside the ribosome. A fleet of carriers called transfer RNAs does the matching. At one end of each carrier are three letters that can pair with a codon on the messenger RNA. At the other end is the cargo, an amino acid loaded by a dedicated enzyme before the carrier sets out. To pick a carrier, the ribosome checks how its three letters pair with the ones on the strip.</p>
<p>About twenty kinds of enzyme do the loading, each with a pocket that grips one particular amino acid and a surface that recognises the right carriers by shape. If a lookalike gets loaded by mistake, many of these enzymes can catch it in a second pocket and snip it off the carrier. The lookup table is built into the way these molecules fit together.</p>
<p>Start with AUG on the strip below. A carrier bringing the amino acid methionine pairs its UAC with those letters.</p>
${sim("ribosomereader", "The orange ring marks a new peptide bond. Try inserting U at position four. Is the original stop signal still there?")}
<p>At a stop signal a special protein steps in to free the whole chain. <strong>To turn letters into a protein, a cell needs both the meaning of each triplet and the right place to start counting.</strong></p>`,
)}
<p>What if you swap just one letter without shifting the others?</p>`,
    },
    {
      title: "Change one letter",
      html: `
<p>Take a word you might find on such a strip, GAA. It calls for an amino acid called glutamate, which carries a negative charge in the cell. Change just that last A.</p>
${bet(
  "wordneighbours",
  "Replace it with G, C or U. How many of those three spellings keep the negative charge?",
  [
    { label: "None of them", reply: "If the table had been filled at random, that would be no surprise. Look at who actually got these three slots." },
    { label: "Only one, since exact synonyms are rare", reply: "Only one still gives glutamate. But look at what the other two amino acids have in common with it." },
    { label: "All three", reply: "You called it. Even when the amino acid changes, the negative charge survives." },
  ],
  `<p>All three. Amino acids share a backbone. The charge here comes from a little branch sticking out of it, the side chain. GAG still calls for glutamate. GAC and GAU call for aspartate, with a slightly shorter side chain that’s just as negative.</p>
<p>Allow a change in any of the three positions, with three choices at each, and GAA has nine one-letter neighbours. Try the other six.</p>
${sim("codonneighbours", "The small labels name the amino acids. You don't need to remember them. For now, compare just one property, the charge on each side chain (+, − or 0). A square means stop.")}
<p>Across the standard genetic code, this kind of cushion shows up again and again. Changing the third letter often gives the exact same amino acid; even when the amino acid changes, neighbouring codons tend to code for amino acids of similar size or chemical character. That often softens the blow of a single-letter slip. It is not foolproof, of course: changing the first or second letter can flip a charge from negative to positive or turn a codon into a stop signal that cuts the chain short, and even a tiny change in side-chain length can ruin a tight spot inside a protein.</p>
<p>How unusual is this layout? In 1998, the British biologists Stephen Freeland and Laurence Hurst shuffled the table at random into a million fake codes and compared the average damage each one suffered from a one-letter misreading. Under their scoring method, only about one fake table in a million buffered errors better than the real genetic code.</p>
<p><strong>How much a one-letter swap hurts depends on which neighbour the code table lands it on.</strong></p>`,
)}
<p>Even if the strip is word-perfect, can the ribosome misread it?</p>`,
    },
    {
      title: "A near miss at the reading slot",
      html: `
<p>Remember the boiling soup of episode 2. The carriers that deliver amino acids, the transfer RNAs, don’t queue up neatly at the ribosome. Water molecules batter them into the reading slot at random. A true match fits snugly and tends to stay; a near-match that is off by one letter fits loosely and usually gets knocked away quickly, though every so often it clings on for a moment.</p>
<p>A protein chain often runs to several hundred amino acids. One misreading can put the wrong part in the chain.</p>
${bet(
  "misreading",
  "Roughly how many amino acids does a ribosome in E. coli add for every one it gets wrong by misreading the message?",
  [
    { label: "About a hundred", reply: "A carrier just one letter off can slip in quite easily. But getting a foothold doesn’t guarantee a delivery." },
    { label: "A few thousand", reply: "You called it. Getting a foothold is only the first check." },
    { label: "Several billion", reply: "DNA copying can be that accurate. A reading mistake spoils only the chain in hand. The next ribosome gets a fresh chance." },
  ],
  `<p>A few thousand. Imagine an error every hundred instead. Most chains a few hundred amino acids long would have a mistake. The actual odds vary from word to word.</p>
<p>Sticking is just the first test. A protein escort spends an energy-carrying molecule called GTP, changes shape and lets go. The carrier can now swing into place. In the instant before its cargo joins the chain, a poor fit gets another chance to fall away. If it does, the GTP is gone for good.</p>
<p>To make errors easy to count, each batch starts with 100 matches and 100 near-matches. The first check lets through nine in ten matches and one in ten near-matches. Over many batches, that leaves an average of 90 matches and 10 near-matches per batch.</p>
<p>Why spend a GTP? Couldn’t the ribosome get a second look for free just by waiting a little longer for loose fits to fall away?</p>
${sim("trnaproof", "In the two paid versions, each carrier past the first check costs one GTP, even if it drops out. We count only selection costs, using illustrative rates and probabilities.")}
<p>Watch where a carrier can get back in. If the ribosome just waits, each vacancy fills again straight away. Once the escort has spent GTP, a carrier that falls away has to start over at the first check. This way of buying accuracy with energy is called kinetic proofreading.</p>
<p>Choose “Pay + check” and set the joining speed to Medium. The second check leaves an average of 81 right additions and one wrong one per batch. Each of the nine matches and nine near-matches turned away has already cost one GTP. Speed up the last step. How much GTP do you save per addition? What happens to the error rate?</p>
<p><strong>Adding a one-way gate and a second chance to reject a poor fit multiplies errors down, at a real cost in energy and time.</strong></p>`,
)}
<p>Once the cargo arrives, what actually joins one amino acid to the next?</p>`,
    },
    {
      title: "Inside a machine that makes protein",
      html: `
<p>Look inside the ribosome. Two transfer RNAs sit side by side. The one on the left holds the growing protein chain. The one on the right carries a fresh amino acid.</p>
${sim("ribosomereader", "A schematic cutaway of the ribosome. Follow the two blue carriers up from the messenger RNA to where the chain meets the new amino acid.", { mode: "interior" })}
<p>As the tips meet, a chemical link called a peptide bond joins the chain to the new amino acid. At the same time the chain comes free on the left. Now it hangs from the carrier on the right.</p>
<p>In a cell, almost every enzyme that speeds up a chemical reaction is a protein. Now look right at the tiny pocket where those two ends meet.</p>
${bet(
  "rnacentre",
  "Zoom right in on the spot where the new peptide bond forms. What is the ribosome's working surface made of?",
  [
    { label: "A protein built specifically for joining proteins", reply: "Almost all enzymes really are proteins. Right at the spot where proteins are joined, though, there is a surprise." },
    { label: "RNA", reply: "You called it. The active centre that positions the two ends and joins them is built of RNA." },
    { label: "A stretch of DNA that templates the bond", reply: "DNA set the order of the letters, but by the time the bond forms, DNA is far away." },
  ],
  `<p>It is RNA. A ribosome is built from two halves, one large and one small, and it does contain plenty of proteins. Yet deep inside the larger half (the large subunit), the active centre that forms the peptide bond is built from the ribosome's own intricately folded ribosomal RNA. That RNA holds the two ends in the exact position needed to react; the surrounding proteins mostly act as scaffolding to steady it. From afar it looks like a protein-making machine; up close, its heart is a different kind of molecule altogether.</p>
${sim("ribosomereader", "A closer look at the same two tips. The folded strand around them is ribosomal RNA, shown without individual atoms.", { mode: "centre" })}
${story(
  "Two loaded ends in the frame",
  `<p>In 2000, Poul Nissen and his colleagues published high-resolution structures of the large ribosomal subunit bound to molecules that mimicked its raw-material ends, giving researchers a map detailed enough to trace individual atoms. Right around the two reacting ends lay nothing but ribosomal RNA: in that structure, not a single protein side chain could reach the reaction centre. RNA could not only carry a message; it could fold into a workbench.</p>`,
)}
<p>That connects straight back to the chicken-and-egg puzzle from episode 1: before modern protein machines existed, how could the earliest replicators have both a text to store information and molecules to do chemical work? RNA can do both. Finding an RNA heart still beating inside the ancient machine that builds all proteins gives real weight to the idea of an early RNA world. Still, this is a snapshot of a modern cell's machine; nobody has seen the first one from four billion years ago.</p>
<p><strong>In the machine that reads a message and builds proteins, the heart that joins each new link is RNA.</strong></p>`,
)}
<p>When the ribosome lets go, what shape will the chain be?</p>`,
    },
  ],

  ending: {
    title: "What's left when the chain comes free",
    html: `<p>In the dark, the veins of a tobacco leaf glow faintly in a photograph. A message copied from DNA onto a slip of messenger RNA has guided a ribosome as it strung amino acids together. Leaf and firefly read the same dictionary.</p>
<p>Trace the chain and the amino acids follow one another like beads on a string. But luciferase needs a pocket shaped just right for luciferin, and the turbine in episode 3 needs a shaft. Stranger still, the first part of luciferase has already folded while the ribosome is still adding beads at the other end. How does the chain know where to bend?</p>
<p>Next episode: <strong>Protein Origami</strong>.</p>`,
  },

  keep: "Pairing lets a cell copy its letters, and loaded transfer RNAs let the ribosome read them three at a time into a chain of amino acids.",
  caveats: [
    { kind: "mainstream", text: "The nearly universal standard code supports common ancestry. Mitochondria and some organisms reassign codons, and starting and stopping depend on context. The insulin work was announced in 1978 and published in 1979. The two chains were expressed separately and assembled later. The tobacco experiment needed plant-readable expression signals and added luciferin to record faint light." },
    { kind: "simplified", text: "The copying animation leaves out twisting, forks, primers, enzymes and the asymmetry in how the two new strands are synthesised. Triplets are the shortest fixed words for twenty ingredients in a four-letter alphabet. The arithmetic alone cannot establish how cells read. In 1961 the two classes of changes were labelled plus and minus. The team could not tell which sign meant an addition and which a deletion. Some combinations restored near-normal function without undoing the changes." },
    { kind: "debated", text: "The one-in-a-million result depends on Freeland and Hurst's error weights, amino-acid polar-requirement metric and choice of alternative tables. Error buffering is a feature of the code. The relative contributions of selection, chemical constraints and historical accident to the assignments are debated." },
    { kind: "estimate", text: "Common estimates for misreading in E. coli range from one in a thousand to one in ten thousand codons. Kramer and Farabaugh compared 24 codons at a single site with one misreading transfer RNA. The median frequency was at most 3.4 in 10,000, not a mean across all errors." },
    { kind: "simplified", text: "The walkthrough picks two near-matches that passed the first check. Later trials are random. Waiting counts occupied slots. The paid trials count only the GTP spent on selection. Both cost per addition and the error rate use the total number of additions as their denominator. Selection and accommodation in cells involve several changes of shape. The rates and probabilities are illustrative." },
    { kind: "hypothesis", text: "The RNA active centre for peptide bond formation is a structural finding. Inferring an ancient RNA world is a hypothesis about origins. Many proteins participate in today's charging of carriers, ribosome assembly and translation." },
  ],
  sources: [
    "Ow DW et al. (1986). Transient and stable expression of the firefly luciferase gene in plant cells and transgenic plants. <i>Science</i> 234:856–859. (The luminous tobacco plant and the conditions for light.)",
    "Goeddel DV et al. (1979). Expression in Escherichia coli of chemically synthesized genes for human insulin. <i>PNAS</i> 76:106–110. (Producing the insulin chains separately.)",
    "Watson JD, Crick FHC (1953). Molecular structure of nucleic acids. <i>Nature</i> 171:737–738. Franklin RE, Gosling RG (1953). Molecular configuration in sodium thymonucleate. <i>Nature</i> 171:740–741. (The double helix and diffraction evidence.)",
    "Meselson M, Stahl FW (1958). The replication of DNA in Escherichia coli. <i>PNAS</i> 44:671–682. (Density bands and semiconservative copying.)",
    "Alberts B et al. (2015). <i>Molecular Biology of the Cell</i>, 6th ed., chs. 5–6. Crick FHC et al. (1961). General nature of the genetic code for proteins. <i>Nature</i> 192:1227–1232. (Reading frame, standard code and translation.)",
    "Kramer EB, Farabaugh PJ (2007). The frequency of translational misreading errors in E. coli is largely determined by tRNA competition. <i>RNA</i> 13:87–96. (The range of misreading frequencies.)",
    "Freeland SJ, Hurst LD (1998). The genetic code is one in a million. <i>Journal of Molecular Evolution</i> 47:238–248. (Scoring the shuffled codes.)",
    "Hopfield JJ (1974). Kinetic proofreading: a new mechanism for reducing errors in biosynthetic processes requiring high specificity. <i>PNAS</i> 71:4135–4139. Pape T, Wintermeyer W, Rodnina MV (1999). Induced fit in initial selection and proofreading of aminoacyl-tRNA on the ribosome. <i>EMBO Journal</i> 18:3800–3807. (The principle and ribosomal evidence.)",
    "Nissen P et al. (2000). The structural basis of ribosome activity in peptide bond synthesis. <i>Science</i> 289:920–930. (The ribosome's catalytic RNA core.)",
    "Frydman J et al. (1999). Co-translational domain folding as the structural basis for the rapid de novo folding of firefly luciferase. <i>Nature Structural Biology</i> 6:697–705. (Part of luciferase folds as it is made.)",
  ],
};
