import type { Episode } from "./types";
import { markup } from "./markup";

const { bet, bridge, sim, story, paper } = markup("en");


export const ep12En: Episode = {
  number: 12,
  title: "Traitors Within",
  subtitle: "Are viruses, cancer and ageing one conflict?",
  minutes: 48,

  opening: {
    title: "The Tasmanian devil",
    html: `
<p>On the island of Tasmania, south of Australia, lives a black marsupial about the size of a small dog: the Tasmanian devil, named for its blood-curdling screams at night and its ferocious fights. In 1996 a strange disease was first recorded in the island's north-east: devils with great lumps of tumour on their faces and around their mouths, which within months left them unable to eat, and they starved. The disease then spread steadily west and south.</p>
<p>In 2006 two researchers compared tumour cells from many sick devils. The tumour cells' chromosomes were badly scrambled, but the scrambling was identical in every devil. Stranger still, one devil carried a distinctive flipped segment in a chromosome of its own cells, yet the tumour on its face did not.</p>
${bet(
  "devil",
  "What did that mean?",
  [
    { label: "The devils had all caught the same cancer-causing virus", reply: "A natural guess: some cancers really are caused by viruses. But then each devil's tumour would have grown from its own cells…" },
    { label: "The tumour is inherited and runs in families", reply: "If it were inherited, the tumour cells would carry that devil's own chromosomes. But…" },
    { label: "The tumour cells themselves pass from devil to devil", reply: "You called it." },
  ],
  `<p>The tumour cells themselves were being passed on. When devils fight and mate they bite each other's faces, and living cancer cells move from one devil's mouth into another's wound and keep growing there. All these tumours descend from one cell in one devil, many years ago. That cell no longer belongs to any devil: it has become a parasite that lives on devils.</p>
<p>The result has been a catastrophe. Where the disease has reached, devil numbers have fallen by about 80%. In 2014 a second transmissible devil tumour was found in the south of the island, one that arose quite separately.</p>
<p>How does a cell that once belonged to a single animal come to live as a parasite on others?</p>`,
)}
<p>Your body contains thirty trillion cells. Many of them still divide, copying their DNA each time. What normally keeps them in line?</p>`,
  },

  acts: [
    {
      title: "The body's free riders",
      html: `
<p>Look at a healed cut on your finger. Cells at the edge divided while there was a gap to fill, then stopped. Cells also have to stay where they belong and, on cue, even run a self-destruct programme. In an adult some fifty to seventy billion cells die this way every day, mostly to make room for new ones.</p>
<p>Why do cells put up with this? Think back to episode 1. Your skin cells and germ cells come from the same fertilised egg and carry nearly identical genes. A skin cell won’t end up in your children. But by helping you stay alive it gives its siblings in the germline a chance to pass those genes on.</p>
<p>But within one lifetime, cells also copy themselves, make copying mistakes and compete for space: all three of episode 1's ingredients are present. If a cell happens to miscopy one of the genes that decide when to divide, it divides a little more than its neighbours; its descendants multiply, and if one of them miscopies the next key gene, it divides faster still… <strong>Cancer is a cell in the body going back to copying for itself alone.</strong></p>
<p>It's the free rider from episode 1's soup and episode 2's bubbles. Inside the big bubble of the body it out-copies the law-abiding cells around it, but the more it succeeds, the worse things get for the body as a whole. It can crowd out the cells that do the work of an organ without taking over their jobs. And it is almost always a dead end: when the body dies, it dies too. Living cancer cells rarely get into another body. Even if they do, the new host’s immune system usually recognises them as foreign and clears them away.</p>
${bet(
  "ctvt",
  "Researchers traced the family tree of a canine cancer back to a single cell in the first dog that had it. How long has that family of cells been alive?",
  [
    { label: "A few years: one dog's lifetime", reply: "You'd expect a cancer to die with its host. But this one changes hosts…" },
    { label: "A few hundred years", reply: "A few hundred years is already far older than any dog. But this cell line has been jumping from dog to dog without a break…" },
    { label: "Thousands of years", reply: "You called it." },
    { label: "A million years or more, older than our species", reply: "That would make it older than modern humans. It isn't quite that old, but it is astonishingly old…" },
  ],
  `<p>Thousands of years. This family escaped the dead end. Living cancer cells pass from one dog to another when they mate. A 2019 study of its genome estimated that it arose in Asia some 4,000 to 8,500 years ago and later travelled the world with people and their dogs. It is older than any dog, and possibly older than the pyramids. In the sea, several kinds of shellfish have transmissible leukaemias, and one has even jumped from one species to another.</p>`,
)}
<p>Now blink. You see the skin of your eyelids in the mirror every day. It looks perfectly ordinary.</p>
${bet(
  "skin",
  "Researchers looked at healthy eyelid skin from four middle-aged and older people. Roughly what share of the cells carried at least one mutation of a kind that can drive cancer?",
  [
    { label: "Almost none, or they'd have cancer", reply: "Reasonable: these mutations sound dangerous. And yet…" },
    { label: "About one in a million", reply: "Sounds sensible: mutations this dangerous ought to be rare. But skin sees sunlight every day, and it has a lot of cells…" },
    { label: "About a quarter", reply: "You called it." },
  ],
  `<p>About a quarter. In 2015 researchers ${paper("sequenced normal skin", "10.1126/science.aaa6806", "Martincorena et al., Science 2015")} removed during eyelid surgery from four people in their fifties to seventies, and found that roughly 18 to 32% of the cells carried such mutations, in a patchwork of little clones. Three years later the same team found that in normal-looking gullets of middle-aged and older people, mutations in just one such gene already filled 30 to 80% of the cells in most of them.</p>
<p>Your body is a patchwork quilt of mutant families of cells. The vast majority will never become cancer.</p>`,
)}
<p>One mutation on its own is usually far from enough. A typical solid tumour needs several key mutations, around two to eight, each one picking a lock: one lock on dividing, one on self-destruction, one on staying in place… The chance that one family of cells picks every lock in turn over a few decades is small.</p>
<p>And the body posts guards outside the locks.</p>
<ul>
<li><strong>Checkpoints.</strong> A protein called p53 keeps watch over the DNA. If the DNA is damaged, it halts the cell for repairs; if repairs fail, it makes the cell kill itself. It has been called the guardian of the genome. In about half of all human cancers, p53 itself is broken.</li>
<li><strong>A limit on divisions.</strong> In 1961 Leonard Hayflick found that ordinary human cells in a dish stopped dividing after about fifty divisions. Repeated letters cap each end of a chromosome. These caps are called telomeres. The copying machinery has trouble getting the very last bit, so the caps gradually shorten as the cells divide. Once a cap is too short, the end looks like a break in the DNA. That can trip the checkpoint and bring division to a halt. Most cancer cells switch an enzyme back on that extends the caps by adding the same short run of letters over and over.</li>
<li><strong>The immune system.</strong> The learning machine of the last episode also hunts for cells that look wrong. A copying error can change a protein. When the cell shows a piece of it in one of those surface holders, a T cell may spot something unfamiliar on one of the body’s own cells.</li>
</ul>
${sim("tissue", "Zooming in switches from a whole lifetime to one early lesion in an imaginary sheet of cells. Neither model predicts your cancer risk.")}
<p>After the first division, choose “Lifetime” and press Play. Set the checkpoint to “broken” and replay the same life. What changes? Now zoom in and see whether the neighbours can change the fate of the dark patch.</p>
<p>Evolution goes on inside a tumour. A drug may kill most of the cancer cells. If one family happens to withstand it, that family may gain ground among the survivors and the tumour can grow back.</p>
<p>That’s a lot of cells to keep in line in just one finger. What about a whole elephant?</p>`,
    },
    {
      title: "Doing the elephant's sums",
      html: `
<p>When a zoo elephant dies, the cause of death goes into its records. Put enough of those records together and you can do an interesting sum.</p>
${bet(
  "elephant",
  "An elephant has dozens of times as many cells as a person and lives about as long, sixty or seventy years. How does the share of elephants that die of cancer compare with people?",
  [
    { label: "Much higher, with all those cells", reply: "If every cell is drawing lottery tickets, that's what you'd expect. But…" },
    { label: "About the same", reply: "Both have about as many years to accumulate mistakes. Yet the records tell a different story…" },
    { label: "Much lower", reply: "You called it." },
  ],
  `<p>Much lower. ${paper("A 2015 study", "10.1001/jama.2015.13134", "Abegglen et al., JAMA 2015")} went through the causes of death of more than six hundred zoo elephants and estimated that about 5% die of cancer; for people the figure is 11 to 25%.</p>
<p>In the 1970s, the British epidemiologist Richard Peto drew attention to a puzzle. If every cell faced the same odds, big, long-lived animals should get vastly more cancer than small ones. The differences we see are much smaller than that simple calculation predicts. This puzzle is known as Peto’s paradox.</p>
<p>Remember p53, the guardian of the genome? In a single set of chromosomes we have one copy of the gene for p53. African elephants have the original plus nineteen extra copies.</p>
<p>All nineteen seem to go back to a single act of copying backwards. Ordinarily a cell copies DNA into RNA. On that occasion the recipe for p53 was copied from a slip of RNA back into DNA, which landed elsewhere in the genome. That stretch, along with some of its neighbours, was then duplicated again and again. Many of the transposons in episode 1 that paste copies of themselves into new places use this kind of reverse copying too.</p>
<p>The extra copies differ from the original. Some may help keep watch. When DNA is damaged, elephant white blood cells are more likely than ours to start the self-destruct programme.</p>
<p>How much difference can one extra safeguard make? Keep two figures separate here. The zoo records tell us what the animals died of. The model estimates the chance of getting cancer in a lifetime. An animal can get cancer and die of something else.</p>
${sim("peto", "In this model a cell must break every lock in turn. With the same defences, risk rises with cell count and more steeply with lifespan. Four locks give humans about a 25% lifetime risk.")}
<p>More cells mean more families trying to pick the locks. Extra years help at every lock, and since the same family has to open them all, those gains multiply.</p>
<p>Give every animal the same four locks as a human in the model and nearly every elephant gets cancer. Add just one lock for the elephant and its risk plummets. How many more would a whale need to reach two hundred?</p>
<p><strong>As animals evolve larger bodies or longer lives, stronger checks on runaway cells can be an advantage.</strong> Elephants may get some help from extra copies of p53; other large animals probably have their own ways, still being worked out. But a hair-trigger self-destruct programme can cost you cells you could have repaired, and the tissue has to replace them. The defences have costs, so a mouse that lives two or three years can do without such strict ones: lab mice that reach old age very often have tumours.</p>`,
)}
<p>Cells take orders from the body. What if another replicator gets inside a cell and starts giving orders of its own?</p>`,
    },
    {
      title: "Pure information",
      html: `
<p>In a drop of seawater a virus meets a bacterium. The virus hasn’t a single ribosome of its own. The bacterium has a whole supply.</p>
<p>A virus is little more than a piece of information wrapped in a coat, with a handful of genes or more than a thousand, and no batteries of its own. Once its instructions get inside a cell, the cell’s ribosomes make viral proteins using the table from episode 4. Copies of the viral genome are made there too. Hundreds or thousands of new viruses can emerge. In episode 1’s terms, <strong>a virus is the purest of replicators: it does nothing except get itself copied.</strong></p>
${bet(
  "ocean",
  "A millilitre of seawater is about twenty drops. Roughly how many viruses does it hold?",
  [
    { label: "A few: the sea is huge", reply: "The sea is huge, and so is the number of viruses." },
    { label: "A few thousand", reply: "A few thousand is already more than most people imagine. But viruses are far smaller even than bacteria, and a drop has room for…" },
    { label: "About ten million", reply: "You called it." },
    { label: "About a hundred billion", reply: "Then the drop would be practically virus soup. The real number is ten thousand times smaller, which is still startling…" },
  ],
  `<p>About ten million, and more in coastal water. Across all the world's oceans there are around 10<sup>30</sup> viruses, most of them attacking bacteria. Laid end to end, they would stretch about ten million light years.</p>
<p>Coastal waters are often richer in nutrients. That can support more bacteria and, in turn, more of the viruses that live off them.</p>`,
)}
<p>Where there are viruses there are defences. Bacteria have an immune memory of their own: they snip out a short piece of an invading virus's DNA and file it in an archive in their own genome; when the same virus comes back, they recognise it from the file and cut it up. The race between viruses and their hosts never ends: episode 8's Red Queen runs fastest here.</p>
<p>One family of viruses carries a machine that can copy backwards. The usual direction is from DNA to RNA. Retroviruses can copy their own RNA back into DNA and slip it into the host’s chromosomes. Every time the cell copies its DNA from then on, the virus gets a copy too.</p>
${sim("provirus", "Four steps from infection to inheritance. Follow the virus into a cell and its DNA down a family tree (schematic).")}
${bet(
  "erv",
  "How much of your DNA is made of retroviruses that stayed with the offspring, as in step four?",
  [
    { label: "Almost none, the odd bit here and there", reply: "It sounds like a rare event. But over hundreds of millions of years…" },
    { label: "About one part in a thousand", reply: "One in a thousand would already be three million letters. But once a virus gets into the line of cells that makes sperm or eggs, it is copied along with everything else, generation after generation…" },
    { label: "About 8%", reply: "You called it." },
  ],
  `<p>About 8%, more than five times the share of DNA that codes for proteins. Episode 1 said nearly half your DNA is left over from transposons; this 8% is part of that. Almost all of it has long since broken down: a fossil record of infections in generation after generation of ancestors.</p>`,
)}
<p>Think back to the womb. A thin sheet of tissue lay between you and your mother’s blood.</p>
${bet(
  "syncytin",
  "A layer of cells in the placenta fused into that continuous sheet, with no boundaries between the cells. Where did the gene that helped them fuse come from?",
  [
    { label: "A mammalian invention", reply: "The placenta is mammals' trademark, so that's a natural thought. But…" },
    { label: "A virus", reply: "You called it." },
    { label: "Mitochondria, the bacteria that moved in in episode 7", reply: "A good connection: that merger did bring a lot with it. But this one…" },
  ],
  `<p>A virus. The gene makes a protein called syncytin. It began as a protein on the coat of a retrovirus, which the virus used to fuse its membrane with a cell's: the little spikes on the virus's coat in step one above. The virus is long dead, but its fusing key was kept and put to work fusing the cells of the placenta. Mice with their version of the gene knocked out die in the womb.</p>
${sim("provirus", "A protein that once helped a virus enter a cell now helps placental cells fuse. Green marks the syncytin gene and its protein (schematic).", { scene: "fusion" })}
<p>Stranger still, people, mice, cattle, rabbits and other mammals each picked up their own syncytin from a different virus. The same job was handed again and again to parts left behind by viruses.</p>
<p>A viral part the host has no use for can be passed down even if it breaks. Once the placenta depends on it, an embryo with a broken version may never make it to birth, so generation after generation the working version survives.</p>
<p>Looking back from syncytin, relations between levels are not always a fight to the death. The virus wants to be copied, the host wants to survive; over long stretches of time some invaders are tamed and their parts taken into service, like the bacteria that moved into cells in episode 7. Conflict and cooperation are often two stages of one story.</p>`,
)}
<p>A piece of DNA can last for generation after generation. What about the body that carries it for just one lifetime?</p>`,
    },
    {
      title: "Why we age",
      html: `
<p>A car wears out the longer it's driven, and a body seems to do the same. But the comparison doesn't hold up: a body isn't a car built once and left as it is; it repairs itself all the time. Wounds heal, and the surface of your skin is replaced every month or two. Why would something that can repair itself not keep repairing itself forever?</p>
<p>Off the coast of Georgia in the United States lies an island that has had few predators big enough to eat opossums for four or five thousand years. In a study published in 1993, researchers used radio collars to follow two populations of opossums, one on the island and one on the mainland.</p>
${bet(
  "opossum",
  "How fast did the island opossums age compared with their mainland cousins?",
  [
    { label: "Same as the mainland: ageing is wear and tear, predators or not", reply: "If ageing were just parts wearing out, that's what you'd expect. But…" },
    { label: "They aged more slowly", reply: "You called it." },
    { label: "They aged faster, with life too easy", reply: "An interesting thought. But it went the other way…" },
  ],
  `<p>More slowly. Island females lived longer, and even the fibres in their tail tendons aged more slowly. There was another clue. When mainland mothers reached their second breeding year, the young in their pouches grew more slowly than before. On the island that slowdown never showed up, though mothers there had smaller litters.</p>
<p>With fewer predators about you might expect to live longer. But why would your body itself age more slowly?</p>
<p>In 1951 the British biologist Peter Medawar gave the first half of the answer in a lecture. He asked his audience to imagine a laboratory with a thousand test tubes. The tubes never age; it's just that every month a tenth of them get broken by accident and are replaced with new ones. How many old tubes will be left on the rack as time goes by?</p>
${sim("ageing", "A hundred tubes that never wear out. Each month a tenth break at random and are replaced with new ones (schematic).")}
<p>Now swap the tubes for animals in the wild, which get eaten, starve or freeze. Suppose a tenth of them die like this every month, and suppose a harmful gene only strikes at two years old (24 months). Fewer than one in ten live that long: most carriers die of something else before the gene strikes, so it never costs them a single offspring.</p>
${sim("ageing", "The same rack, still losing a tenth a month, after it has run for a long time. Move the slider to change when the harmful gene strikes (schematic).", { scene: "onset" })}
<p>So the gene goes almost unpunished. <strong>The force of selection fades with age, and what happens late in life selection can barely see.</strong> Every generation brings new copying mistakes, and the ones that do their harm late are hard to weed out. So harmful genes that act late pile up generation after generation.</p>
${story(
  "Two sharper versions",
  `<p>In 1957 the American biologist George Williams took it a step further: some genes are good for you when young and bad for you when old, and selection may even favour them. The benefit of a few more offspring early on is plain to see; the harm in old age is nearly invisible.</p>
<p>In 1977 the British biologist Tom Kirkwood made the same point in terms of energy: keeping a body in perfect repair is expensive. Whatever goes into repair is not available for having offspring. In a world where you might be eaten any day, a body kept in "good enough" repair, with the rest of its effort spent on reproduction, leaves more descendants. He called it the disposable soma, the throwaway body.</p>`,
)}
<p>Remember that patch of skin that healed? The new skin cells won’t go on to your children. In humans and opossums the line of cells that makes eggs or sperm branches off early in the embryo. For genes travelling that route, a body is a vehicle for one generation. How much repair is worth paying for?</p>
<p>Back on the island, with fewer predators, more opossums live to breed another season. If spending more on repairs buys a few extra litters, even a mother with smaller litters may leave more young in all, passing on the genes that helped her stay in good repair.</p>
<p>Animals that fly are hard to catch, and bats live far longer than mice of the same size: one small wild bat was confirmed to be at least 41 years old.</p>
${bridge(
  `<p>Ageing resembles a machine's planned obsolescence: parts built to last only so long. That much fits. But nobody planned it: it is the blank left by selection's failing eyesight in later life, plus a trade between benefits when young and harm when old.</p>
<p>Nor does it stop on schedule the way a machine does. Different species, and even one species in different surroundings, can have their rate of ageing slowly shifted by selection, like the opossums on that island.</p>`,
)}`,
)}
<p>In episode 1 we pictured the body as a machine that genes build to copy themselves, replaced once a generation. From the first replicators to you, the line of copying has never broken. Each body carries it for just one leg of the journey. How much should go into keeping this body in repair, and how much into the next generation? What’s best for one may come at a cost to the other.</p>`,
    },
  ],

  ending: {
    title: "Traitors at every level",
    html: `
<p>Viruses inside cells, jumping DNA inside genomes, cancer cells inside bodies. As we saw in episode 2, each level has its own free riders to keep in check. The conflict never ends. Now and then it gets out of hand, and you get a devil with a tumour on its face.</p>
<p>Now change sides. This time it’s a doctor trying to get something into a cell, a slip of paper with the recipe for a protein. With all those defences in place, how does the body know to let this one through?</p>
<p>Next episode: <strong>Old Rules, New Tools</strong>.</p>`,
  },

  keep: "Every level has to keep in check the members that want to copy themselves a little more: viruses, jumping DNA and cancer cells are all one side of a conflict; and ageing is what's left when selection can't see late in life and the body is repaired only as well as it needs to be.",
  caveats: [
    { kind: "estimate", text: "The fall of about 80% in devil numbers refers to areas the disease has reached; different studies and methods (local density or the whole island) give different figures." },
    { kind: "debated", text: "When the dog's transmissible cancer arose: a 2014 estimate put it at about 11,000 years ago, a 2019 estimate at about 4,000 to 8,500 years ago. The methods differ; \"thousands of years\" is what both agree on." },
    { kind: "estimate", text: "Fifty to seventy billion cells dying by apoptosis each day, and skin renewing itself every month or two, are order-of-magnitude estimates." },
    { kind: "estimate", text: "18 to 32% of eyelid skin cells carrying positively selected mutations comes from samples from four people; in the gullet the share varies a lot between people (about 12 to 80% in middle-aged and older donors, only 1 to 6% in those under 40)." },
    { kind: "estimate", text: "Two to eight key mutations per tumour is an estimate for common solid tumours; cancers vary a great deal, from under one on average to more than ten." },
    { kind: "estimate", text: "Ordinary human cells divide about 50 times in a dish (50 ± 10); about 85 to 90% of cancers switch telomerase back on, and the rest keep their telomeres by other means." },
    { kind: "simplified", text: "One reason telomeres are hard to copy in full is that the two strands of DNA end at different points. A copy made from the shorter strand misses the overhang on the longer one." },
    { kind: "debated", text: "About 5% of elephants dying of cancer (zoo records, 3 to 6.5%) against 11 to 25% for people: the two sets of data come from different sources and methods, so the comparison is rough. Extra copies of p53 may be one reason elephants get little cancer, not the whole story; the extra copies were first made by copying RNA back into DNA, the same kind of machinery transposons use, but the details are inferred. Cancer data for large whales are scarce; old lab mice often have tumours, though strains differ widely. A 2025 comparison of land vertebrates found that larger species did have a higher prevalence of cancer. This is a different measure from the fraction of deaths due to cancer." },
    { kind: "estimate", text: "About ten million viruses per millilitre of seawater, ranging from a few million to a hundred million in different places; the total of about 4 × 10³⁰ and the ten million light years end to end are 2005 estimates." },
    { kind: "estimate", text: "About 8% of human DNA coming from retroviruses is a count from the genome project, and is included in episode 1's roughly 45% of transposon-derived sequence." },
    { kind: "mainstream", text: "That human syncytin-1 comes from the envelope gene of an endogenous retrovirus and can fuse cells is the mainstream view; its role in the human placenta comes from cell experiments, and the most direct evidence (knocking out the gene and the embryo dying) is from mice." },
    { kind: "mainstream", text: "The evolutionary explanation of ageing (selection fading with age, early benefits traded for late harm, bodies repaired only well enough) is mainstream theory; the relative weight of the three is still argued over. The opossum study covers one island, and its author cautioned that the difference might partly come from the environment rather than genes." },
    { kind: "simplified", text: "The models on the page are schematic: the tissue model's mutation rate, number of locks and checkpoint catch rate, the Peto model's cell counts (scaled by body weight) and the effect of each lock, and the test tubes' loss rates were all chosen to make things easy to see." },
  ],
  sources: [
    "Pearse AM, Swift K (2006). Transmission of devil facial-tumour disease. <i>Nature</i> 439:549. (Devil tumour cells passing between animals)",
    "Pye RJ et al. (2016). A second transmissible cancer in Tasmanian devils. <i>PNAS</i> 113:374–379.",
    "Tasmania Department of Natural Resources and Environment. About Devil Facial Tumour Disease. <a href=\"https://nre.tas.gov.au\">nre.tas.gov.au</a> (First recorded in 1996; population decline)",
    "Murchison EP et al. (2014). Transmissible dog cancer genome reveals the origin and history of an ancient cell lineage. <i>Science</i> 343:437–440.",
    "Baez-Ortega A et al. (2019). Somatic evolution and global expansion of an ancient transmissible cancer lineage. <i>Science</i> 365:eaau9923. (The dog cancer arising 4,000 to 8,500 years ago)",
    "Metzger MJ et al. (2016). Widespread transmission of independent cancer lineages within multiple bivalve species. <i>Nature</i> 534:705–709. (Transmissible leukaemia in shellfish, including across species)",
    "Nowell PC (1976). The clonal evolution of tumor cell populations. <i>Science</i> 194:23–28. (Tumours evolving inside a patient)",
    "Martincorena I et al. (2015). High burden and pervasive positive selection of somatic mutations in normal human skin. <i>Science</i> 348:880–886. <a href=\"https://doi.org/10.1126/science.aaa6806\">doi:10.1126/science.aaa6806</a> (A patchwork of mutations in normal skin)",
    "Martincorena I et al. (2018). Somatic mutant clones colonize the human esophagus with age. <i>Science</i> 362:911–917.",
    "Vogelstein B et al. (2013). Cancer genome landscapes. <i>Science</i> 339:1546–1558. (How many key mutations a tumour needs)",
    "Lane DP (1992). p53, guardian of the genome. <i>Nature</i> 358:15–16.",
    "Hayflick L, Moorhead PS (1961). The serial cultivation of human diploid cell strains. <i>Experimental Cell Research</i> 25:585–621. (A limit on cell divisions)",
    "Takai H, Aria V, Borges P, Yeeles JTP, de Lange T (2024). CST-polymerase α-primase solves a second telomere end-replication problem. <i>Nature</i> 627:664–670. <a href=\"https://doi.org/10.1038/s41586-024-07137-1\">doi:10.1038/s41586-024-07137-1</a> (Why copying leaves the ends short)",
    "Kim NW et al. (1994). Specific association of human telomerase activity with immortal cells and cancer. <i>Science</i> 266:2011–2015. (Cancer cells switching telomerase back on)",
    "Peto R, Roe FJ, Lee PN, Levy L, Clack J (1975). Cancer and ageing in mice and men. <i>British Journal of Cancer</i> 32:411–426. (The origin of Peto's paradox)",
    "Abegglen LM et al. (2015). Potential mechanisms for cancer resistance in elephants and comparative cellular response to DNA damage in humans. <i>JAMA</i> 314:1850–1860. <a href=\"https://doi.org/10.1001/jama.2015.13134\">doi:10.1001/jama.2015.13134</a> (Elephant cancer deaths and twenty copies of p53)",
    "Butler G, Baker J, Amend SR, Pienta KJ, Venditti C (2025). No evidence for Peto’s paradox in terrestrial vertebrates. <i>PNAS</i> 122:e2422861122. <a href=\"https://doi.org/10.1073/pnas.2422861122\">doi:10.1073/pnas.2422861122</a> (Body size and cancer prevalence across species.)",
    "Sulak M et al. (2016). TP53 copy number expansion is associated with the evolution of increased body size and an enhanced DNA damage response in elephants. <i>eLife</i> 5:e11994. <a href=\"https://doi.org/10.7554/eLife.11994\">doi:10.7554/eLife.11994</a> (Where the extra p53 copies came from)",
    "Suttle CA (2005). Viruses in the sea. <i>Nature</i> 437:356–361.",
    "Barrangou R et al. (2007). CRISPR provides acquired resistance against viruses in prokaryotes. <i>Science</i> 315:1709–1712. (The bacterial immune memory)",
    "International Human Genome Sequencing Consortium (2001). Initial sequencing and analysis of the human genome. <i>Nature</i> 409:860–921. <a href=\"https://doi.org/10.1038/35057062\">doi:10.1038/35057062</a> (How transposons copy themselves and the 8% of retroviral remains)",
    "Mi S et al. (2000). Syncytin is a captive retroviral envelope protein involved in human placental morphogenesis. <i>Nature</i> 403:785–789.",
    "Dupressoir A et al. (2009). Syncytin-A knockout mice demonstrate the critical role in placentation of a fusogenic, endogenous retrovirus-derived, envelope gene. <i>PNAS</i> 106:12127–12132.",
    "Lavialle C et al. (2013). Paleovirology of ‘syncytins’, retroviral env genes exapted for a role in placentation. <i>Philosophical Transactions of the Royal Society B</i> 368:20120507. (Different mammals each picking up their own syncytin)",
    "Medawar PB (1952). <i>An Unsolved Problem of Biology</i>. H. K. Lewis. (The test tubes; selection fading with age)",
    "Williams GC (1957). Pleiotropy, natural selection, and the evolution of senescence. <i>Evolution</i> 11:398–411.",
    "Kirkwood TBL (1977). Evolution of ageing. <i>Nature</i> 270:301–304. (The disposable soma)",
    "Austad SN (1993). Retarded senescence in an insular population of Virginia opossums (<i>Didelphis virginiana</i>). <i>Journal of Zoology</i> 229:695–708. <a href=\"https://doi.org/10.1111/j.1469-7998.1993.tb02665.x\">doi:10.1111/j.1469-7998.1993.tb02665.x</a> (The island opossums)",
    "Podlutsky AJ, Khritankov AM, Ovodov ND, Austad SN (2005). A new field record for bat longevity. <i>Journals of Gerontology A</i> 60:1366–1368. (The 41-year-old bat)",
  ],
};
