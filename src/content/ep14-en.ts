import type { Episode } from "./types";
import { markup } from "./markup";

const { bet, sim, story, t } = markup("en");

const PROTEIN = () => t("protein", "A chain of amino acids folded into a little machine. Its shape has a great deal to do with what it can do. Episode 5.");
const ENZYME = () => t("enzyme", "A molecule that speeds up a chemical reaction and can do the job over and over. Most are proteins.");
const GUIDE = () => t("guide RNA", "Its address pairs with matching DNA letters to guide an editing tool. Episode 13.");
const CHLOROPLAST = () => t("chloroplast", "The part of a plant cell that puts sunlight to work making sugar. One of the ancient lodgers of episode 7.");

export const ep14En: Episode = {
  number: 14,
  title: "The Next Four Billion Years",
  subtitle: "Could AI speed up discovery and slow down ageing?",
  minutes: 45,

  opening: {
    title: "A medicine made for one child",
    html: `
<p>Where does the thread go from here? We left that question open in episode 13. Part of the answer is in a baby's medical notes.</p>
<p>His family call him KJ. Soon after birth his blood ammonia rose to dangerous levels. Every feed brings ${PROTEIN()}. Breaking it down leaves waste nitrogen, including ammonia. One of the machines for dealing with it had a spelling mistake in its recipe.</p>
<p>Doctors set out to make a medicine to correct that one letter of his DNA. The race began at diagnosis.</p>
${bet(
  "first-dose",
  "In this case, reported in 2025, how old was the boy when he first got his own medicine?",
  [
    { label: "About seven years", reply: "Making a new drug from scratch by the time he was in primary school would be quick work." },
    { label: "About seven months", reply: "You called it." },
    { label: "It wasn't ready in time", reply: "That was the terrible worry. His illness wouldn't wait." },
  ],
  `<p>About seven months. In the first weeks of follow-up he could tolerate more protein in his diet and get by with less medicine to help clear the waste nitrogen. The report can't tell us about the decades ahead.</p>
<p>Reading the paper, I kept picturing two calendars. Tear a page off the one in the lab and you're a day closer to having a medicine. Tear a page off the one in the hospital and the child has to get through another day with a broken machine.</p>`,
)}
<p>A year after that first dose KJ was walking and talking. No cure, said his doctor, but even with a cold his ammonia was easier to control. Why mention the cold? A sick child who eats very little may start breaking down his own proteins, making more ammonia in the process.</p>
<p>The eye of episode 1 took generations to make, simply by some creatures leaving more offspring than others. Hence a famous name for natural selection, the blind watchmaker.</p>
<p>Now several pairs of those eyes had spotted one letter among billions. Their owners had made a decision. Even if there was never another child like this one, they'd like to save him.</p>
<p>Let's lend them thousands of AI scientists, each better than our best, able to challenge each other and try ideas in automated labs. That's our big assumption.</p>
<p><strong>The blind watchmaker has opened its eyes. For once it can pick a tomorrow it likes and work backwards.</strong></p>`,
  },

  acts: [
    {
      title: "Trying out several tomorrows at once",
      html: `
<p>Your heart procedure is tomorrow. Tonight there's a heart remarkably like yours on the doctor's desk. She's just burnt a tiny patch of it. She shakes her head and clicks Undo.</p>
<p>It's a model built from scans, old scars and all. A computer works out how electrical signals spread. In a 2018 study doctors used virtual hearts to help choose where to treat five patients.</p>
<p>Why burn anything? Like a nerve in episode 11, each stretch of heart muscle needs a rest after carrying a signal. A wave sweeps through, the muscle contracts and the wave can't double back. The ground behind it is still resting.</p>
<p>An old scar can't conduct. A signal going round it one way can take just long enough for the start to be ready again. Round and round, beat after beat, too fast for the heart to fill.</p>
<p>A burn blocks the signal. Break the loop but let a normal beat through. Mind the blurry edge of the scar. A sliver of living muscle there could carry the signal along a second path.</p>
${sim("spare-heart", "Try A or B, undo, then try another reading of the same scan. A fictional heart.")}
<p>Two hearts, with and without that extra passage, could beat alike until you block the first route. <strong>A rehearsal of tomorrow tells you where to look more closely today.</strong></p>
<p>I'd ask a virtual cell a similar question. Two medicines seem to bring cancer cells to a standstill. A month later one dish is full again. When could we first have caught a few quietly dividing? Let AI place its bet, then check under a microscope. If it loses, we have a clue to what the model missed.</p>
<p>A hundred dishes can share one night. If each question needs the previous answer, ten nights are ten nights, however fast AI thinks. Can we shorten each round?</p>
${bet(
  "eight-days",
  "In 2011 a machine ran a competition between versions of a protein. The better a version did its job, the better its chances of passing on its recipe. How many rounds did the machine get through in eight days?",
  [
    { label: "Eight", reply: "Just right if a person comes in to pick the winners each morning." },
    { label: "About 20,000", reply: "The machine never sleeps. But copying, building a protein and doing the job all take time." },
    { label: "About 200", reply: "You called it." },
  ],
  `<p>Two hundred. Proteins can't have baby proteins. Viruses that multiply inside bacteria carried the recipes. Better recipes left more copies. Episode 1's contest ran all night.</p>`,
)}
<p>A round here lasts one generation of the virus. That can be less than an hour.</p>
<p>Or change how we wait. Bright light hurts living cells. Occasional photos miss the action. AI can spot a mitochondrion about to divide and switch the microscope to rapid fire just in time.</p>
<p>Where does the mitochondrion pinch in first? Now we can watch. Every lab with the new camera benefits.</p>
<p><em>Now for a flight of fancy.</em> A wound heals beautifully at both ends but scars badly in the middle. A doctor leaves the puzzle with the lab overnight.</p>
<p>Some AIs sift through decades of photographs. Others let a hundred thousand wounds heal in a computer. Two rival camps jointly invent a probe to settle what happened in the few minutes they disagree about.</p>
<p>By breakfast the lab has six seconds of film shot on a scrap of artificial skin. She knew someone who spent a whole PhD trying to see those six seconds.</p>
<p>What if the probe calls for a molecule nobody's ever seen?</p>`,
    },
    {
      title: "The sea evolution never sailed",
      html: `
<p>In episode 4 tobacco lit up thanks to a firefly. Give the firefly the night off. Ask a computer to invent an ${ENZYME()} that makes a particular chemical give off light as it reacts.</p>
<p>A team reporting in 2023 tried over seven thousand designs in its first test. Three lit up. The team improved one and paired it with another lamp. The two lamps gave off light at different wavelengths, so an instrument could tell them apart even when both were shining. Each answered to a different signal in a cell. They could tell which messages had arrived by the light from a single sample.</p>
<p>Allow twenty possible amino acids at each link of a protein a hundred letters long. That's twenty times twenty, until you've multiplied a hundred twenties together.</p>
${bet(
  "untried-sea",
  "What fraction of these spellings has life on Earth tried in four billion years, at a generous estimate?",
  [
    { label: "Less than one atom's share of all the atoms in the observable universe", reply: "You called it." },
    { label: "One book's share of a million-volume library", reply: "One book in a million would be hard to find. This library is far bigger." },
    { label: "Most of them", reply: "Think how many bacteria there are just today. Can even they keep up with those hundred twenties?" },
  ],
  `<p>Less than one atom's share. There are about 10<sup>130</sup> spellings, a 1 followed by 130 zeroes. One lavish estimate gives life 4 × 10<sup>43</sup> tries, even counting chains of other lengths. The observable universe has roughly 10<sup>80</sup> atoms.</p>
<p>Share all the spellings equally among the atoms. Each gets about 10<sup>50</sup>. Gather every spelling life has tried and you'd fill roughly one three-millionth of a single atom's pile.</p>`,
)}
<p>How much treasure is in that sea? Many chains won't fold stably. Many fold almost alike. Luckily for us, different spellings obey common rules.</p>
<p>In episode 5 oily beads hid from water. Which could meet to form a pocket? Which water-loving beads could face out? AlphaFold predicted shapes from letters. Draw a pocket that fits your molecule and ask AI to guess the letters instead.</p>
${sim("fold-design", "Pick a shape. Design colours the beads by their taste for water. Let them fold. Evolution here keeps only immediate improvements.")}
<p>Real populations sometimes drift across the valley in episode 1. Selection can't deliberately save a string of bad moves for a distant peak. <strong>You can start with the far peak and leave the broken drafts on paper.</strong> Water gets the last word.</p>
<p>I'd like a paintbox of lights to show who called in help at the wound and who worked past closing time. Can we watch without disturbing the healing?</p>
<p>In Meghalaya in northeast India, people have tended living bridges for generations. The aerial roots of fig trees cross rivers, thicken and grow together.</p>
<p><em>Now imagine ordering a seed that grows a bridge.</em> It can't know a thousand years of river levels. Give it local rules like those that grew a body in episode 9. Under strain, add a layer. Where water covered a branch, send out another higher up. One day the villagers notice the river has changed course. And the bridge has moved with it.</p>
<p>A bridge can wait. KJ couldn't. How much work could we finish before the next child is born?</p>`,
    },
    {
      title: "A medicine for one spelling mistake",
      html: `
<p>Unpack KJ's injection. Tiny parcels of fat carried two messages. Messenger RNA, from episode 13, told the cell how to make a pen. The ${GUIDE()} told the pen where to change a letter.</p>
${bet(
  "address-length",
  "Another child has a mistake in a different gene. Suppose the same pen will work and we can use the same packaging. How long a stretch of the instructions do we need to rewrite to change the address?",
  [
    { label: "One letter", reply: "That's the size of the correction. First we have to find the right letter among billions." },
    { label: "About twenty letters", reply: "You called it." },
    { label: "Thousands of letters", reply: "The recipe for making the pen really does run to thousands." },
  ],
  `<p>About twenty. Twenty of the hundred letters in KJ's guide carried the address, pairing up with DNA like a line copied from a book to find your page again. The part that codes for the pen alone ran to nearly five thousand letters.</p>
${sim("address-swap", "Pick another child. Follow the new address. What does the pen change? The magnified letters are invented.")}`,
)}
<p>Sometimes you need a different pen too. Every new address needs checks for lookalikes and stray edits nearby. But much of the work of making, packing and inspecting each batch can be shared.</p>
<p>In 2026 a US trial opened to children with changes in any of seven genes, provided the same kind of pen could help. The plan in the trial summary? Five children. More genes than children.</p>
<p>There's another address. Before the guide sees DNA, the parcel must get from the blood into the right cells.</p>
${bet(
  "parcel-destination",
  "KJ happened to need his medicine in an organ where many of today's little fatty parcels tend to collect after an injection into the bloodstream. Which organ?",
  [
    { label: "The liver", reply: "You called it." },
    { label: "The heart", reply: "All the blood goes through it. But passing through a chamber is quite a way from getting into a heart muscle cell." },
    { label: "The kidneys", reply: "They do filter the blood. Plenty of small molecules get through the mesh. A whole parcel is much bigger." },
  ],
  `<p>The liver. Its fine vessels have little windows. Parcels also pick up proteins in the blood that liver cells recognise and take in, cargo and all. KJ needed the repair right there.</p>`,
)}
<p>In the brain even the seams between cells lining the vessels are sealed. <strong>We can find a line among billions of letters. The hardest trip may be across a vessel wall.</strong></p>
<p>Some medicines can walk. A cancer cell can share a molecular badge with healthy cells. In mice, researchers gave patrolling immune cells a two-part test. Seeing badge A switches on production of the tool for recognising B. Both badges must be close. But the patrolling cell keeps its new tool for a while after it moves on from A. Even a neighbour wearing B could be at risk.</p>
<p><em>Imagine a future maternity ward.</em> “Your daughter's the first case in the world.” Her mother sits bolt upright. The doctor ticks the nearest collection point on the discharge slip. “Next Tuesday. Bring a cool bag.”</p>
<p>Sometimes the cells that should take delivery are already gone.</p>`,
    },
    {
      title: "Winding back the clock",
      html: `
<p>Take the islets in your pancreas. Buns for breakfast, up goes your blood sugar, out comes extra insulin. Skip breakfast and they won't give you yesterday's ration. In type 1 diabetes immune cells attack the insulin makers. Can we replace them?</p>
${bet(
  "islets",
  "Part of the blood sugar loop in episode 10 breaks down in type 1 diabetes. In an early trial reported in 2025, patients received transplants of islet cells grown from stem cells. Of the 12 followed for a year after a full dose, how many needed no insulin from outside the body on day 365?",
  [
    { label: "None. Even cutting back would be good", reply: "Just sharing the load would be quite something. It went further." },
    { label: "Ten", reply: "You called it." },
    { label: "Two", reply: "That's how many still needed insulin from outside." },
  ],
  `<p>Ten. You bite into a bun. Somewhere inside you, a little cluster of new arrivals adjusts the release of insulin as your blood sugar rises and falls. That loop you fiddled with in episode 10 is closed again.</p>
<p>The cells are using a skill the body already has. And there was a price for taking them in. Everyone in the trial took drugs to suppress the immune response. There were serious adverse events. This was an interim report.</p>`,
)}
<p>Why hold the immune system back? The new cells do the right job, but they carry someone else’s molecular badges and the body can reject them.</p>
<p>Missing a hand? An axolotl grows a hand. Missing half an arm? This salamander grows the missing arm first. In 2025 researchers made wound cells misread their position as farther up the arm. Some animals grew a second stretch of forearm. Working out towards the fingers from the wrong starting point, the cells rebuilt a stretch that was still there. The embryo's question in episode 9, “Where am I?”, matters even in a wound.</p>
<p>A new hand would need nerves and a blood supply. But here's something I'd hate to replace. Would you go back to eight years old in every cell? Think first. Where do you keep the tune you learnt at sixty?</p>
<p>Dolly the sheep grew from an egg whose nucleus was replaced with one from an adult's mammary gland. Dolly died at six and a half. Could a clone be years old at birth?</p>
${bet(
  "dolly-sisters",
  "Four more sheep came from the same line of cells as Dolly. In a study published in 2016, vets examined a group of seven- to nine-year-old clones, including those four. How were they doing?",
  [
    { label: "Old before their time", reply: "Dolly had arthritis quite young. There were good grounds for concern." },
    { label: "Younger than ordinary sheep their age", reply: "An egg can send an adult nucleus back to the beginning. Might the clock go back a little too far?" },
    { label: "Generally healthy for their age", reply: "You called it." },
  ],
  `<p>Generally healthy for their age. Blood pressure and sugar handling looked good. X-rays showed some joint wear. The lambs hadn't inherited all the years on the donor's clock.</p>`,
)}
<p>Dolly was put down because of a progressive lung disease. Her age at death alone couldn’t tell us how fast the rest of her body had aged.</p>
<p>In episode 3 the body took in food and oxygen, shed heat and spent energy replacing worn parts. Late repairs often do little for the number of descendants we leave, so selection gives them little weight (episode 12). <strong>Physics sets no expiry date. You and natural selection can disagree about which years deserve the upkeep.</strong></p>
<p>Remember the ball in episode 6? Each valley holds a set of gene switches steady, giving us a nerve cell, say, or a connective tissue cell. Shinya Yamanaka's team reset a few master switches and sent some cells back to the fork.</p>
<p>Perhaps part of ageing is like silt filling a valley. The ball drifts, switches stray. Could we clear out the silt and keep a nerve cell in the eye doing its job? Back at the fork it could lose that identity. In mice, rewinding cells in dividing tissues has even caused tumours. The cells can multiply and give rise to several tissues again. Without the signals that put each tissue in its place in an embryo, those tissues can grow in a jumble.</p>
${sim("rewind-valley", "Let the cell age. Try winding back a little, more or all the way. We can get it just right in this game. What about in people?")}
<p>In 2020, changing three such switches in the eye improved vision in old mice. A human safety study in optic nerve disease began in 2026.</p>
<p>Resetting switches needn't mend DNA joined up wrong after a break. The switches decide which pages to read. A bad join can change the words on the page itself. Bowhead whales, which can live over two centuries, are unusually good at repairing certain breaks accurately.</p>
<p>I'd ask AI to compare what our long-lived cousins mend well. Could we slow ageing across the body? To find out, keep coming back over the years. How many friends can still walk uphill, read music and learn a new piece? We have no promise yet.</p>
<p><em>Imagine a routine check-up at 120.</em> You and your doctor look over sixty years of scans. Replace a few vessels at the back of the eye. Mend the finger joints. Remember episode 11? Keep those nerve connections that cost you years of piano practice.</p>
<p>At the music shop the assistant reaches for the piano scores. “Actually,” you say, “I'd like to start the cello.”</p>
<p>Even without ageing, a steady annual risk of death of one in a thousand leaves about 37% alive after a millennium. Each year 99.9% of the people still alive make it to the next. Multiply a thousand of those 0.999s together and you get about 0.37. But in a hundred springs, what might grow outside your window?</p>`,
    },
    {
      title: "Mending the old patches",
      html: `
<p>Break open a roll. The carbon holding it together once floated over a wheat field. An ${ENZYME()} called Rubisco caught it inside the ${CHLOROPLAST()} of a wheat leaf.</p>
<p>Start with a molecule holding five carbons. Catch carbon dioxide, add one carbon and split the six into threes. Sunlight pays for making sugar from some of the proceeds and reassembling the rest into fives.</p>
${bet(
  "rubisco-oxygen",
  "Sometimes this little machine that feeds us all picks up oxygen by mistake. On a warm day in an ordinary wheat leaf, how often does it get the wrong gas?",
  [
    { label: "Once in ten thousand tries", reply: "It's had an awfully long time to get good at this one job." },
    { label: "About once in four or five", reply: "You called it." },
    { label: "Nine times out of ten", reply: "Oxygen outnumbers carbon dioxide by hundreds to one in air. Taking whatever came along would give even worse odds." },
  ],
  `<p>About once in four or five. Oxygen brings no carbon. The five split into a useful three and an awkward scrap of two. A shame to waste it.</p>
<p>Save up two scraps. Out of the chloroplast, through a compartment called a peroxisome and on to a mitochondrion. Three carbons return in a useful piece. One escapes as carbon dioxide. This costly trip is photorespiration.</p>
<p>A shortcut in tobacco releases carbon dioxide inside the chloroplast, where nearby Rubisco molecules have a chance to catch it again.</p>
${sim("leaf-detour", "Follow the two spare carbons. Take the shortcut. Who can catch the escaping carbon dioxide?")}`,
)}
<p>Rubisco's ancestors probably knew a world with little oxygen. When that changed, some plants evolved extra carbon dioxide supplies for the enzyme. Both gases can react with the five-carbon molecule Rubisco holds. The more carbon dioxide there is within reach, the less often oxygen wins the race. The patched-up city of episode 1 extends into a wheat field.</p>
<p>In field trials reported in 2019 some tobacco taking the shortcut gained dry weight. In wheat I'd wait for harvest. A farmer knows the difference between extra straw and extra grain.</p>
<p>A tall stalk wins more sunlight. But if every stalk spends energy on height? The light one tall stalk wins might have fallen on its neighbour’s leaves. The field gets no extra sunshine, and it spends more sugar building stalks. <strong>Beating your neighbour and getting more loaves per acre are different problems.</strong> Ask AI to work for the whole field, shifting shadows and all. Let droughts and wet summers judge.</p>
<p><em>Imagine a spring far in the future.</em> The village votes to retire half its farmland. This bank can feed both now. Across the river, water can pick its own course. You grew up knowing Heron Bay only as a name. Now there are herons.</p>
<p>How many springs has Earth got left?</p>`,
    },
  ],

  ending: {
    title: "Another four billion years",
    html: `
<p>Put both calendars away. Take a ruler long enough to span the last thirteen episodes and measure four billion years ahead.</p>
${bet(
  "green-earth",
  "Leave people out of it. As the Sun and Earth change on their own, roughly how much longer do current models give green plants on land?",
  [
    { label: "A billion years or so", reply: "You called it." },
    { label: "About five billion years", reply: "Waiting for the Sun to swell into a red giant? A leaf will feel the difference long before that." },
    { label: "A few million years", reply: "Enough for ice sheets to come and go many times. But there can still be green leaves near the equator." },
  ],
  `<p>On the order of a billion years. Some estimates stretch to 1.6 or even 1.9 billion. Either way there's a long stretch of ruler left bare.</p>
<p>As the Sun turns hydrogen into helium, its core contracts and heats up. The Sun brightens. On a warmer Earth, rain reacting with rocks can remove more carbon dioxide, locking carbon in seabed rocks. That cools the planet but robs the wheat.</p>
<p>In some models leaves run short of carbon dioxide first. In others they overheat first.</p>
${sim("deeptime", "Come forward four billion years to today, then follow the brightening Sun. The time left for land plants is an estimate. The branch leaving Earth is imaginary.")}`,
)}
<p>Rain turns slightly acidic as it takes up carbon dioxide, and it generally reacts faster with rock in warmer weather. With less carbon dioxide left in the air to hold in heat, more heat escapes to space.</p>
<p>How odd. Some descendants of a thing that copied itself in a soup can now work out how bright the Sun will be a billion years from now.</p>
<p>Suppose we wanted to find the family another home. Would a packet of seeds do?</p>
${story(
  "The missing carbon",
  `<p>In Arizona, Biosphere 2 enclosed woods, fields and a tiny ocean under glass. In sixteen months oxygen fell from about 21% to 14%. By episode 3's reckoning, that much breathing should have produced a lot of carbon dioxide. Where was it?</p>
<p>In the concrete. Tiny organisms digesting organic matter in soil used the oxygen. Some of their carbon dioxide reacted with concrete to form calcium carbonate. When you do the books for a world, count the walls.</p>`,
)}
<p>Give AI the doctor's problem again. Two forests look equally green. Only one loses carbon to the walls. Try a few centuries in a computer. Where should we measure today? Build a real one and see it through the winter.</p>
<p>Let sunlight in and heat out. Water enters roots, passes through leaves into the air, condenses on the cool dome and rains back down. How many such loops would we need to keep it raining for a thousand years?</p>
<p><em>From here on it's all science fiction.</em></p>
<p>You're two hundred. You were born with a disease nobody had seen before. When you left Earth you took your discharge slip along. On the back, “Collect medicine next Tuesday.”</p>
<p>You're in the music room in the garden, showing a little girl an old trick. Close your left eye, keep your right eye on the cross and lean in slowly. Her nose nearly touches the screen. She laughs. The red dot's gone.</p>
<p>You have a go too. Good. After all the repairs your eyes have had, you've still got your blind spot. The optic nerve has to get out somewhere.</p>
<p>She has a birthday present for you. Two bars in, you recognise the piece you learnt at sixty.</p>
<p>Halfway through, a patter on the glass roof makes you both look up. High above the garden, almost out of sight, the drops on the great dome have grown heavy enough to fall.</p>
<p>She's heard recordings of rain on Earth. This is the first time she's had to play a little louder to be heard above it.</p>
${sim("strand", "From the first copy to you, reading this line.")}
<p>When the rain stops she asks if anyone heard the first rain fall on Earth.</p>
<p>You slide along the piano stool to make room.</p>
<p>“Well, we'll have to go back a long way. Before there were ears.”</p>`,
  },

  keep: "For four billion years, what reached tomorrow depended on who left descendants. Now some of those descendants can get together and choose what to carry forward.",
  caveats: [
    { kind: "hypothesis", text: "Superhuman AI scientists, the overnight film, moving bridge, Tuesday pickup, rejuvenation, village vote, space garden and birthday are imagined. The two-hundred-year-old is not KJ." },
    { kind: "mainstream", text: "The medicine targeted one of KJ's two different CPS1 mistakes. Seven weeks in the paper and a year in the hospital update cannot establish lasting benefit. The seven-gene trial summary says five children. The registry enrolment field estimates seven." },
    { kind: "simplified", text: "The heart models electrical re-entry. The five-person study tested feasibility. The eight-day result concerns one experiment in continuous directed evolution." },
    { kind: "estimate", text: "Allow every bacterial gene a new spelling each year. Distinct functions may be far fewer. Atoms are approximated by counting protons and neutrons." },
    { kind: "simplified", text: "The chain uses few rules. The address figure omits recognition constraints and stray edits. Some letters of a new address may stay the same." },
    { kind: "mainstream", text: "Two of 14 islet recipients died. Counts alone can't establish why. The 13 clones were assessed against younger sheep and published ranges." },
    { kind: "hypothesis", text: "The silt is a conjecture, the perfect rewind imaginary. Mouse eyesight and whale DNA repair don't establish human rejuvenation." },
    { kind: "debated", text: "Oxygen's share of all catches varies with heat and carbon dioxide. Rubisco's limits are debated. The simplified detour shows the main carbon routes." },
    { kind: "estimate", text: "Land plants depend on weathering and heat tolerance. Microbes could last far longer." },
  ],
  sources: [
    "Dawkins R (1986). <i>The Blind Watchmaker</i>. Longman. (The watchmaker)",
    "Musunuru K et al. (2025). Patient-specific in vivo gene editing to treat a rare genetic disease. <i>NEJM</i> 392:2235–2243 & Supplementary Appendix. (KJ and his guide)",
    "Children’s Hospital of Philadelphia (2026). One-Year Anniversary of World’s First Personalized CRISPR Gene Therapy for Child with Rare Genetic Disease. (One year on)",
    "Prakosa A et al. (2018). Personalized virtual-heart technology for guiding the ablation of infarct-related ventricular tachycardia. <i>Nat Biomed Eng</i> 2:732–740. (Virtual hearts)",
    "Esvelt KM et al. (2011). A system for the continuous directed evolution of biomolecules. <i>Nature</i> 472:499–503. (Eight days)",
    "Mahecic D et al. (2022). Event-driven acquisition for content-enriched microscopy. <i>Nat Methods</i> 19:1262–1267. (The microscope)",
    "Yeh AH et al. (2023). De novo design of luciferases using deep learning. <i>Nature</i> 614:774–780. (New lights)",
    "Dryden DTF et al. (2008). How much of protein sequence space has been explored by life on Earth? <i>J R Soc Interface</i> 5:953–956. (Spellings)",
    "Page DN (2016). Are most particles gravitons? arXiv:1605.04351. (Cosmic inventory)",
    "Ludwig F et al. (2019). Living bridges using aerial roots of Ficus elastica – an interdisciplinary perspective. <i>Sci Rep</i> 9:12226. (Root bridges)",
    "ClinicalTrials.gov (2026). NCT07667387, LNP.UCD.ABE. (Seven genes)",
    "Saber N et al. (2024). Lipid nanoparticles for nucleic acid delivery beyond the liver. <i>Hum Gene Ther</i> 35:617–627. (Delivery)",
    "Roybal KT et al. (2016). Precision tumor recognition by T cells with combinatorial antigen-sensing circuits. <i>Cell</i> 164:770–779. (Two badges)",
    "Reichman TW et al. (2025). Stem cell–derived, fully differentiated islets for type 1 diabetes. <i>NEJM</i> 393:858–868. (Islets)",
    "Duerr TJ et al. (2025). Retinoic acid breakdown is required for proximodistal positional identity during axolotl limb regeneration. <i>Nat Commun</i> 16:4798. (Regrowth)",
    "Sinclair KD et al. (2016). Healthy ageing of cloned sheep. <i>Nat Commun</i> 7:12359. (Cloned sheep)",
    "Abad M et al. (2013). Reprogramming in vivo produces teratomas and iPS cells with totipotency features. <i>Nature</i> 502:340–345. (Tumours in mice)",
    "Lu Y et al. (2020). Reprogramming to recover youthful epigenetic information and restore vision. <i>Nature</i> 588:124–129. (Mouse vision)",
    "ClinicalTrials.gov (2026). NCT07290244, ER-100. (Eye safety study)",
    "Firsanov D et al. (2025). Evidence for improved DNA repair in the long-lived bowhead whale. <i>Nature</i> 648:717–725. (Bowheads)",
    "Walker BJ et al. (2016). The costs of photorespiration to food production now and in the future. <i>Annu Rev Plant Biol</i> 67:107–129. (Photorespiration)",
    "South PF et al. (2019). Synthetic glycolate metabolism pathways stimulate crop growth and productivity in the field. <i>Science</i> 363:eaat9077, erratum 365:eaay8818. (The shortcut)",
    "Graham RJ et al. (2024). Substantial extension of the lifetime of the terrestrial biosphere. <i>Planet Sci J</i> 5:255. (Land plants)",
    "Severinghaus JP et al. (1994). Oxygen loss in Biosphere 2. <i>Eos</i> 75:33–37. (Missing carbon)",
  ],
};
