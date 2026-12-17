import type { Episode } from "./types";
import { markup } from "./markup";

const { bet, sim, story, t } = markup("en");
const codon = () => t("codon", "Three consecutive letters in messenger RNA. Starting from the right place, each triplet specifies one amino acid or a stop signal.");
const ribosome = () => t("ribosome", "A two-part machine made of RNA and protein. Messenger RNA runs through it, and transfer RNAs carrying amino acids match their letters here to join them into a chain.");
const gtp = () => t("GTP", "An energy-carrying small molecule much like ATP. The cell spends it as a toll at a one-way gate: once spent, a step can only go forward, not back.");
const peptide = (w = "peptide bond") => t(w, "The chemical bond that joins two amino acids. A protein chain is a long string of amino acids linked by peptide bonds.");
const adaptor = () => t("transfer RNA", "A small RNA molecule. One end carries three letters that pair with a codon on messenger RNA; the other end carries the matching amino acid.");

export const ep4En: Episode = {
  number: 4,
  title: "Information",
  subtitle: "From gene to protein, by lookup table",
  minutes: 50,

  opening: {
    title: "Turn out the lights on a tobacco plant",
    html: `
<p>At the end of the last episode, we stopped on the turbine spinning in a membrane. It is built from dozens of protein parts, and the shape of every part is written in DNA. DNA is just a string of letters. How does a string of letters become a working machine?</p>
<p>In 1986, scientists took a strange photograph. A firefly's belly glows thanks to a protein called luciferase: given a substance called luciferin, oxygen and ATP, it speeds up a reaction that gives off light. Researchers took the stretch of DNA that encodes this protein, added a start signal that plants recognise, and put it into a tobacco plant. Then they fed the plant luciferin, turned out the lights, and opened the camera shutter.</p>
${bet(
  "firefly",
  "What will the camera capture?",
  [
    { label: "Pitch black: tobacco can't read firefly DNA", reply: "A plant and an insect don't even eat the same way, so it seems they shouldn't share a language. Yet their dictionaries are remarkably alike." },
    { label: "A faintly glowing tobacco plant", reply: "You called it. The glowing outline of the leaves was made by the plant's own cells." },
    { label: "Light, but only in little flashes", reply: "Flashing on a rhythm takes nerves and a whole light organ. What moved across was just the gene for one enzyme." },
  ],
  `<p>A faintly glowing tobacco plant. Using its own raw materials and its own machinery, the plant read the firefly's gene and built working luciferase. Fed luciferin, the leaves lit up in the dark. It didn't blink like a firefly, of course: all the researchers moved over was the recipe for one part, not the whole lantern.</p>
${sim("tobacco", "Reconstruction of the 1986 glowing tobacco experiment. The light was faint, so a long camera exposure was needed to bring out the leaves and veins.")}`,
)}
<p>Even earlier, in 1978, researchers had done something similar with bacteria: they put the genes for the two chains of human insulin into bacteria separately, and the bacteria built both chains. Researchers then collected them and joined them into working human insulin. The bacteria didn't grow a pancreas, and the tobacco didn't grow wings, yet both could read another organism's genes.</p>
<p>Across billions of years of evolution, from bacteria to tobacco, fireflies and humans, almost every living thing uses the same rules to read DNA. The reason is simple: this genetic code was handed down from the common ancestor of all life on Earth.</p>
<p>Give almost any cell the same gene, with a start signal it recognises, and it builds the same part. This episode is about how that information system works. It has to solve two problems: first, how does a cell copy such a long string of letters faithfully for its children? Second, how does it read those letters into a protein?</p>`,
  },

  acts: [
    {
      title: "Pull the page apart and you have two originals",
      html: `
<p>Start with the first problem: how do you make an exact copy?</p>
<p>DNA is written in just four letters: A, T, G and C. It is not a single thread, but two strands clipped face to face and twisted into a double helix. Straighten it out in your head and it looks like a zipper, with a row of letters along each side. One strict rule governs how the two sides pair up: A only pairs with T, and G only pairs with C.</p>
<p>That one rule makes copying remarkably simple. Look at the top strand alone, and every letter on the bottom strand is already fixed: opposite an A there must be a T, and opposite a G there must be a C. Each strand is a complete template for the other. Unzip the two strands, and each old strand can guide the building of its missing partner.</p>
${sim("dnacopies", "A short, straightened piece of DNA. Press Play or Next to watch the dark old strands separate and each guide a new blue strand. Enzymes and the real replication fork are left out so you can follow the pairing.")}
<p>Once the two old strands separate, small molecules carrying the four letters bump into them from the boiling soup of episode 2. The matching letter fits more snugly, and a copying enzyme links it onto the growing new strand, with a chance to back up and replace mistakes. The abstract replicator of episode 1 now has a physical template you can point to.</p>
${bet(
  "heavycopy",
  "Suppose both strands of the original DNA are made with slightly heavy atoms, and every new letter available from now on is light. After just one round of copying, you weigh all the complete double strands. What do you find?",
  [
    { label: "Half all heavy, half all light", reply: "That is what you would get if the cell kept the old double strand intact and built a brand-new one beside it." },
    { label: "Every one of them in between", reply: "You called it. Each new double strand consists of one old strand paired with one new strand." },
    { label: "Almost all heavy, with a few light patches", reply: "Patching can repair an old copy, but making a whole extra DNA molecule takes a full share of new material." },
  ],
  `<p>Every one of them in between. The two old heavy strands split apart and each builds a light partner, so both resulting double strands are half heavy and half light. What about a second round? The two original heavy strands still pair with new light ones, staying in between; the two light strands made in round one each build another light partner, becoming all light. So after two rounds, half are in between and half are all light. You can trace both rounds on two slips of paper.</p>`,
)}
${story(
  "One band becomes two",
  `<p>In 1953, James Watson and Francis Crick published their double-helix model of DNA, drawing on crucial X-ray diffraction data from Rosalind Franklin, Raymond Gosling and others. The paper ended on a famously understated note: "It has not escaped our notice" that this specific pairing immediately suggested a copying mechanism.</p>
<p>In 1958, Matthew Meselson and Franklin Stahl ran the weighing experiment. They grew bacteria with heavy nitrogen to make "heavy DNA", switched them to light nitrogen, and spun the DNA in a centrifuge so DNA of different densities settled into separate bands. After one generation, there was a single intermediate band, ruling out the idea that the old double helix stayed whole while a new one was built beside it. After two generations, there was one intermediate band and one light band, ruling out the idea that old and new pieces were mixed evenly across every strand. DNA really does unzip and rebuild each half.</p>`,
)}
<p><strong>One simple pairing rule lets either strand specify the exact sequence of its partner.</strong> Yet copy A, T, G and C as accurately as you like, and all you have is more letters. Luciferase and the turbine from episode 3 are not made of those four letters. How do letters become a protein?</p>`,
    },
    {
      title: "A strip with no spaces",
      html: `
<p>Proteins are built from amino acids. There are 20 common kinds, linked end to end into a long chain.</p>
<p>To make a protein, a cell doesn't haul its DNA onto the factory floor. First it copies the relevant stretch of DNA onto a working slip called messenger RNA. This slip also uses four letters, with U in place of T. The slip feeds into a machine called a ${ribosome()}, which reads the letters and joins amino acids into a chain in that exact order.</p>
<p>Right away, that creates an arithmetic puzzle. The strip has only 4 letters, but it has to name 20 different amino acids. One letter per amino acid isn't nearly enough. If every word is the same length, how short can a word be?</p>
${bet(
  "wordwidth",
  "With only 4 letters, you need a distinct fixed-length word for each of 20 amino acids. What is the shortest word length that works?",
  [
    { label: "Two letters are enough", reply: "Four choices for the first slot and four for the second give only 16 combinations, four short of twenty." },
    { label: "Three letters", reply: "You called it. Adding a third slot jumps you from 16 combinations to 64." },
    { label: "At least five, since four times five is twenty", reply: "Each extra slot multiplies the existing combinations by four, rather than adding." },
  ],
  `<p>Three letters will do. Two slots give only 4 × 4 = 16 combinations, not enough for 20 amino acids; three slots give 4 × 4 × 4 = 64. In the standard genetic code, 61 of those words specify an amino acid, and the remaining 3 mean "stop here". With 61 words shared among 20 amino acids, most amino acids have several spellings. Each three-letter word is called a ${codon()}.</p>`,
)}
<p>There is no printed lookup table sitting inside the ribosome. Instead, the cell uses a set of molecular carriers called ${adaptor()}s. Each carrier has two ends: one end has three letters that can pair with a ${codon()} on the messenger RNA, and the other end carries a specific amino acid. Before the carrier ever arrives, a dedicated enzyme has already loaded it with the right cargo. Inside the ribosome, the machine checks just one thing: do the carrier's three letters match the ${codon()} in the window?</p>
<p>Watch the machine at work below. Press "Read one" once: the first carrier brings in a green bead (methionine), which stays attached to it. Press "Read one" a second time: the next carrier arrives with the second bead. Watch the orange ring between the two beads, and see which carrier leaves empty.</p>
${sim("ribosomereader", "Press “Read one” twice and watch the orange ring between the green beads. The full messenger RNA strip below highlights the current triplet in blue.")}
<p>Now look closely at the strip at the bottom: the letters run straight into each other, <em>with no spaces between words</em>. The ribosome finds a starting point and simply counts off three letters at a time.</p>
<p>That has a drastic consequence. Swap just the fourth letter for another, and at most you change one amino acid; every word boundary after it stays intact. Now switch to "Insert U at position 4" and press Play: the letters of GCU, UAU and GGA are all still sitting right there in order, yet the three-letter window frames them completely wrong. Every amino acid downstream turns to gibberish, and even the original stop signal disappears.</p>
<p><strong>To turn letters into a protein, a cell needs both the meaning of each triplet and the right place to start counting.</strong> Adding or dropping a single letter scrambles everything that follows. What if you only swap one letter, keeping the boundaries intact: is that usually just as bad?</p>`,
    },
    {
      title: "Change one letter",
      html: `
<p>Earlier we saw that 61 codons are shared among 20 amino acids, giving most amino acids multiple spellings. Were those extra spellings handed out at random, or is there a pattern? Pick one codon and test it.</p>
<p>Look at GAA. It calls for glutamate. Every amino acid shares the same backbone; what sets them apart is the side chain sticking out from it. Under normal cell conditions, glutamate's side chain carries a negative charge. Change any one letter of GAA to one of the other three letters, and you get 9 one-letter "neighbours". Start with the last letter alone.</p>
${bet(
  "wordneighbours",
  "Change only the last A in GAA. Of the 3 neighbouring codons you get, how many keep that negative charge?",
  [
    { label: "None of them", reply: "If the table had been filled at random, that would be no surprise. Look at who actually got these three slots." },
    { label: "Only one, since exact synonyms are rare", reply: "Only one still gives glutamate. But look at what the other two amino acids have in common with it." },
    { label: "All three", reply: "You called it. Even when the amino acid changes, the negative charge survives." },
  ],
  `<p>All three. GAG still calls for glutamate, changing nothing at all. GAC and GAU call for aspartate, whose side chain is slightly shorter than glutamate's, yet still negatively charged. Now switch to "1st" and "2nd" in the figure below to see what happens to the charge, and spot which branch suddenly triggers a stop signal and cuts the chain short.</p>
${sim("codonneighbours", "The underline marks the letter you chose to change. Follow the three branches to see each amino acid's side-chain charge, and notice where Stop appears. Charge is only one property among many.")}`,
)}
<p>Across the standard genetic code, this kind of cushion shows up again and again. Changing the third letter often gives the exact same amino acid; even when the amino acid changes, neighbouring codons tend to code for amino acids of similar size or chemical character. That often softens the blow of a single-letter slip. It is not foolproof, of course: changing the first or second letter can flip a charge from negative to positive or halt the chain early, and even a tiny change in side-chain length can ruin a tight spot inside a protein.</p>
<p>How unusual is this layout? In 1998, the British biologists Stephen Freeland and Laurence Hurst shuffled the table at random into a million fake codes and compared the average damage each one suffered from a one-letter misreading. Under their scoring method, only about one fake table in a million buffered errors better than the real genetic code.</p>
<p><strong>How much a one-letter swap hurts depends on which neighbour the code table lands it on.</strong> Yet however forgiving the table, the ribosome still has to read accurately. In a boiling soup of random collisions, how do you get a molecule to take a second look?</p>`,
    },
    {
      title: "The second look costs something",
      html: `
<p>Remember the boiling soup of episode 2. Loaded carriers don't queue up neatly at the ribosome. Water molecules batter them into the reading slot at random. A true match fits snugly and tends to stay; a near-match that is off by one letter fits loosely and usually gets knocked away quickly, though every so often it clings on for a moment.</p>
<p>If the ribosome welded on every amino acid at first contact, those lucky near-matches would keep sneaking into the protein chain. Instead, the ribosome splits the choice into two gates.</p>
<p>A carrier has to pass an initial check first. Even then, its amino acid isn't welded on straight away. The ribosome first spends a small energy molecule called ${gtp()}, allowing the carrier to swing fully into place. Between that step and the actual joining of the chain, a poor fit still has a second chance to fall away. If it does, the GTP already spent is gone for good.</p>
${bet(
  "secondlook",
  "Try a simplified model. In come 100 true matches and 100 near-matches. Each gate lets through 90% of matches and 10% of near-matches. With two independent chances to sift them, how many near-matches make it past both gates?",
  [
    { label: "10, because both gates inspect the same letters", reply: "Both gates do inspect the same pairing. In this model, though, the ones that got lucky at the first gate face a second round of sifting." },
    { label: "1", reply: "You called it. Ten pass the first gate, and about one of those survives the second." },
    { label: "0, because a second check guarantees accuracy", reply: "Getting lucky twice in a row is rare, but the odds never drop to zero." },
  ],
  `<p>About 1. The first gate passes 90 matches and 10 near-matches: 1 mistake for every 9 right deliveries. At the second gate, 81 of those 90 matches survive, while only 1 of the 10 near-matches makes it through. The ratio of errors to matches drops from 10∶90 to 1∶81. Press Play, then switch between "One check" and "Two checks + GTP" to watch the squares drop out at the second gate.</p>
${sim("trnaproof", "A hundred matches (circles) and a hundred near-matches (squares) arrive in alternating order. Each gate filters by the ratios in the example to illustrate the principle. Switch between one check and two, replay, and compare the mistakes.")}`,
)}
<p>There is a subtle bit of physics hiding here: why spend a GTP at all? Couldn't the ribosome just wait a little longer for free?</p>
<p>No. Without spending energy, the carrier can slide back and forth reversibly. Wait as long as you like, and matches and near-matches still settle into the exact same ratio dictated by how tightly they bind: one look, not two. Spending a GTP acts like a one-way door between the two gates. Once a carrier passes through, it cannot slip back to the start; the 90∶10 cut from the first gate is locked in, and the second gate sifts what remains all over again. Only then do the two filters multiply, turning 10 mistakes into 1. The price is real: some good matches get rejected at the second gate too, and the machine spends extra energy and time. Paying energy to buy accuracy like this is called kinetic proofreading.</p>
<p><strong>Adding a one-way gate and a second chance to reject a poor fit multiplies errors down, at a real cost in energy and time.</strong> In episode 1, a sloppy replicator hit an error threshold and lost its text; here, even if the DNA is word-perfect, reading it accurately still has to be paid for. Yet that raises one last puzzle: what is the ribosome itself built from?</p>`,
    },
    {
      title: "Inside a machine that makes protein",
      html: `
<p>Zoom all the way into the heart of the ribosome. Two ${adaptor()}s sit side by side: the left one holds the unfinished protein chain, and the right one has just delivered the next amino acid. The ribosome brings their loaded tips together so a new ${peptide()} forms between them. The moment the bond forms, the whole chain sits on the right carrier, and the left carrier is empty.</p>
<p>In a cell, almost every enzyme that speeds up a chemical reaction is a protein. Now look right at the tiny pocket where those two ends meet.</p>
${bet(
  "rnacentre",
  "Zoom right in on the spot where the new peptide bond forms. What is the ribosome's working surface made of?",
  [
    { label: "A protein built specifically for joining proteins", reply: "Almost all enzymes really are proteins. Right at the spot where proteins are joined, though, there is a surprise." },
    { label: "RNA", reply: "You called it. The active centre that positions the two ends and joins them is built of RNA." },
    { label: "A stretch of DNA that templates the bond", reply: "DNA set the order of the letters, but by the time the bond forms, DNA is far away." },
  ],
  `<p>It is RNA. A ribosome does contain plenty of proteins, yet deep inside its large subunit, the active centre that forms the ${peptide()} is made of intricately folded ribosomal RNA. That RNA holds the two ends in the exact position needed to react; the surrounding proteins mostly act as scaffolding to steady it. From afar it looks like a protein-making machine; up close, its heart is a different kind of molecule altogether.</p>
${sim("ribosomereader", "Zooming into the orange handover ring from earlier. Switch between “Before the bond” and “After the bond” to see which carrier holds the beads. The folded strand surrounding both tips is ribosomal RNA, with individual atoms omitted.", { view: "centre" })}`,
)}
${story(
  "Two loaded ends in the frame",
  `<p>In 2000, Poul Nissen and his colleagues published high-resolution structures of the large ribosomal subunit bound to molecules that mimicked its targets, giving researchers a map detailed enough to trace individual atoms. Right around the two reacting ends lay nothing but ribosomal RNA: in that structure, not a single protein side chain could reach the reaction centre. RNA could not only carry a message; it could fold into a workbench.</p>`,
)}
<p>That connects straight back to the chicken-and-egg puzzle from episode 1: before modern protein machines existed, how could the earliest replicators have both a text to store information and molecules to do chemical work? RNA can do both. Finding an RNA heart still beating inside the ancient machine that builds all proteins gives real weight to the idea of an early RNA world. Still, this is a snapshot of a modern cell's machine; nobody has seen the first one from four billion years ago.</p>
<p><strong>In the machine that reads a message and builds proteins, the heart that joins each new link is RNA.</strong> A firefly and a tobacco plant do almost the exact same thing right there. And the moment that heart lets go of the finished chain, what shape is sitting in the water?</p>`,
    },
  ],

  ending: {
    title: "What's left when the chain comes free",
    html: `<p>Turn out the lights one more time and look back at that glowing tobacco plant. That faint light took three steps: DNA copied itself faithfully by base pairing; the cell copied a gene onto a messenger RNA slip; and a ribosome read it three letters at a time, paid energy to proofread each delivery, and used an RNA core to string amino acids together in order. Because nearly all life shares this code, a tobacco plant could read the gene of a firefly whose lineage parted from its own more than a billion years ago.</p>
<p>Now freeze the frame the instant the chain leaves the ribosome. All you have is a loose string of beads made from twenty kinds of amino acid. Yet the turbine from episode 3 has a rotor and a shaft, and luciferase needs a pocket shaped just right for luciferin. How does a one-dimensional string turn itself into a three-dimensional machine? Next episode: <strong>Proteins</strong>.</p>`,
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
