import type { Episode } from "./types";
import { markup } from "./markup";

const { bet, sim, story, t } = markup("en");

const ATP = () => t("ATP", "The energy currency of the cell. The turbine in episode 3 makes it as protons flow through.");
const PROTEIN = (word = "protein") => t(word, "A chain of amino acids folded into a molecular machine. A change of shape can change the job it does. Episode 5.");
const IMMUNE = () => t("immune system", "The body's defences, with a talent for recognising faces, learning and remembering. Episode 11.");

export const ep14En: Episode = {
  number: 14,
  title: "The Next Four Billion Years",
  subtitle: "What the old rules could grow into when AI speeds up biology",
  minutes: 45,

  opening: {
    title: "A medicine made for one child",
    html: `
<p>Where does the thread go from here? That was the question at the end of episode 13. A few more lines of the four-billion-year story have already been written in a baby's medical record.</p>
<p>He was barely out in the world when the ammonia in his blood rose to dangerous levels. Every time you take in ${PROTEIN()} in milk and break it up for use, there's some waste nitrogen to dispose of. One of the little machines in his liver that should have dealt with the ammonia was broken. We saw in episode 5 what a small spelling mistake can do to a machine.</p>
<p>Doctors and scientists set out to make a medicine that could edit DNA, tailored to this particular mistake in this particular boy. The race began as soon as they had a diagnosis.</p>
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
<p>Suppose AI keeps improving at its present pace. Soon we can call on thousands of AI scientists who outdo the best human experts. They have different ideas, can find holes in each other's arguments and have automated labs in which to put those ideas to the test.</p>
<p>That's the big assumption of this bonus episode. At each stop we'll get a foothold in something people have done already before we venture a guess. At the very end we'll give ourselves the run of science fiction.</p>
<p>What I'd love to know is how much of the time we save in the lab we can give back to somebody on the other calendar.</p>`,
  },

  acts: [
    {
      title: "How much faster could AI make discovery?",
      html: `
<p>We already have machines that can do a little science on their own. In 2009 a machine called Adam came up with some ideas about the jobs of a few mysterious genes in yeast and ran experiments to check. The scientists went back and did the work by hand to confirm what Adam had found.</p>
<p>Adam had a very narrow field of expertise. Still, put Adam next to another hardworking machine, a washing machine, and there's an interesting difference. When the washing machine finishes a load it'll cheerfully do the next one just the same. The answer Adam got could change the question it asked next. That's a ${t("closed loop", "Make a guess, check it against the world, let what you find guide the next move. Blood sugar ran in a loop in episode 10 too.")}.</p>
${story(
  "688 experiments in eight days",
  `<p>In a British chemistry lab in 2020 a robot on wheels trundled from instrument to instrument. It ran 688 experiments in eight days. With each batch of results the computer reconsidered what to try next. Here was a search for new materials that could go and fetch its own evidence.</p>`,
)}
<p>Now let's borrow those future AI scientists and give them an imaginary lab. It takes ten rounds of guesswork and observation to work out how a bit of tissue grows. In each round, reading, arguing, analysing and thinking up the next question take nine days between them. Allow one more day for the cells to grow. Ten rounds, a hundred days.</p>
${bet(
  "lab-clock",
  "The rounds have to run in order. You need each answer before you can ask the next question. Speed up all the thinking a hundredfold. How long does the hundred-day project take now?",
  [
    { label: "About a day", reply: "That stack of papers on the desk is certainly gone in under a day. What's beside the desk?" },
    { label: "About fifty days", reply: "That would be close if the cells accounted for half the wait." },
    { label: "About eleven days", reply: "You called it." },
  ],
  `<p>Ten days and a little over twenty-one hours. Ninety days of thinking have shrunk to less than one. The ten days we hardly noticed now take up nearly the whole calendar.</p>
${sim("labclock", "Add up the waits for cells to grow across all ten rounds. They still take ten days in either version of our imaginary experiment.")}`,
)}
<p>So the biggest saving might come from an unexpected quarter. Ten labs each had a guess, got it wrong and tucked the result away in a drawer. Now imagine that Tokyo rules out an explanation in the morning. By the afternoon a team in Paris has crossed out a whole family of ideas that depended on it. Tomorrow the ten labs ask ten different questions.</p>
<p>There's a more intriguing possibility. Give some of those AI scientists a different question. Can you spot a change any earlier than the full day it takes to show up now? If they come up with a new kind of microscope, every lab that gets one might get its answers sooner, round after round. The tools of discovery are themselves something we can make discoveries about.</p>
<p>Natural selection in episode 1 had to wait for the offspring to show up before the copies could be counted. A scientist can live through several possible futures in the mind first. <strong>The most valuable thing a clever scientist can spot might be the question that saves everybody several rounds of waiting.</strong></p>
<p>What if we could play through that last day on a computer too, the day we spend waiting for the cells?</p>`,
    },
    {
      title: "A whole cell in a computer",
      html: `
<p>Here's a real cell and here's its double living in a computer. Right now they're the spitting image of each other. Before I'll believe the one in the computer knows how to live, I'd like to run the clock forward.</p>
<p>Suppose the cell suddenly has a great many ${PROTEIN("proteins")} to make. The ribosomes from episode 4 will be busy reading messages. The supply of ${ATP()} from episode 3 had better keep up. The turbines that make ${ATP()} run on a difference in proton levels across a membrane. And the pumps that maintain that difference are themselves proteins. Should the cell make more pumps first? Give each machine its own set of books and you can spend the same money three times.</p>
<p>People have begun to put the accounts together. In 2022 a team published a computer model of a minimal cell with just 493 genes. Run the clock and you could watch the cell grow. You could also see shortages of supplies slow the copying and translation of messages. Joining up that many processes in a very simple cell still leaves quite a journey to any given cell of yours.</p>
${bet(
  "virtual-test",
  "In a 2025 contest, the challenge was to predict how much of each RNA a cell would make after a change in gene activity. Five big foundation models and two other deep learning models entered. How many beat the deliberately simple competition?",
  [
    { label: "None", reply: "You called it." },
    { label: "Two or three", reply: "Perhaps a couple had a particular knack for this. The researchers wanted to find out." },
    { label: "All seven", reply: "Surely all those cells they'd studied must give them an edge? The catch is predicting a change they haven't seen." },
  ],
  `<p>In this comparison, none. The simple competitors could get by adding up effects with different weights. Recognising the cell in front of you is one skill. Calling what it'll do tomorrow is quite another.</p>`,
)}
<p>Your turn to judge. Two computers each have a little colony of virtual cells. Every cell has a lamp. The further its switch is turned up, the brighter it shines. The total light from each colony is exactly half the maximum. You can afford one more observation. Measure the total again, or move in for a close-up?</p>
${sim("cellforecast", "Start with what both computers got right. Zoom in, then uncover the third row to compare their predictions with a made-up observation in this game.")}
<p>With the sort of switch that remembers a decision in episode 6, some cells can be going flat out while the rest are off. Take a reading over the whole lot and it can look exactly as if every cell were running at half power. If you're counting on all the cells to be winding down, the difference matters enormously.</p>
<p><strong>I want a virtual cell that will place a bet it could lose, before the results come in.</strong> And if it loses, I'd like it to help me find the distinction I'd missed.</p>
<p>Here's a guess. In a future hospital, thousands of possible versions of one child's liver cells might live through the night in a computer. Some versions will start to look different tomorrow. Others won't part company for months. Overnight an AI marks the earliest moments the stories diverge. In the morning the doctor knows which piece of news is most worth waiting for. Just one child has to get through the real night.</p>
<p>Now turn the question round. If we can get from a string of letters to what a crowd of cells will do, could we start with a job that needs doing and go looking for the letters?</p>`,
    },
    {
      title: "Designing proteins, cells and whole organisms",
      html: `
<p>Let's start small. I'd like something that glows green when light falls on it. Nature's answers include a fluorescent protein from a jellyfish. Can AI come up with another answer?</p>
<p>In work published in 2025, a model called ESM3 came up with a batch of strings of amino acids. One ${PROTEIN()} the scientists actually made glowed a brilliant green. Line it up with a close relative among known fluorescent proteins and only about 58% of the letters matched.</p>
<p>In episode 5, evolution had tried so many paths that the sequences left behind gave away a few of the rules of folding. Today a machine can read those traces and venture down paths we haven't seen. The chain in water still gets the last word on whether the fold works.</p>
<p>Now for a more demanding commission. “If I have two buns for breakfast, do a bit more work. If I sleep in tomorrow and skip breakfast, please don't give me today's ration.” By now you're asking for a living cell that takes readings and changes its mind. The little islands of tissue in your pancreas have just such cells. When blood sugar rises they release more insulin. In type 1 diabetes the immune system attacks them.</p>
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
<p>Let's look ahead. Could a colony of cells take up temporary residence at the site of a broken bone, keep up with the shifting loads as it mends and bow out once you're running again? That last clause might be the hardest to write. The mitochondria of episode 7 handed over much of their business to the nucleus. In episode 12, the family of cells that kept dividing and refused to bow out had an excellent chance of crowding out its neighbours.</p>
<p>Now ask for a whole organism. In 2020 scientists showed tobacco plants that could keep themselves glowing by their own metabolism, bright enough to see in the dark with the naked eye. People had changed a small part of what a plant could do. The ancient rules of development still ran the business of growing a tobacco plant from a seed.</p>
<p>Here's a big commission for a future AI. Two villages on opposite banks of a river would like to grow a bridge.</p>
${story(
  "People already walk across living bridges",
  `<p>In Meghalaya in northeast India, generations of people have tended living bridges. The aerial roots of fig trees intertwine above the river, thicken and sometimes grow together. The longest bridge in one survey was over fifty metres long.</p>`,
)}
${sim("rootbridge", "Move forward through the years. The first part draws on real root bridges. The last part is fiction. After a flood the bridge can raise itself.")}
<p>There's no room in a seed for every year's river level. It can't know which bank will wash away. Episode 9 gave us another way to write the plans. Let each part grow in response to its neighbourhood. How close is the water to this root tip? Which branch is bearing weight? Where's the sunlight? All of that could help decide where the next inch grows.</p>
<p>Imagine the AI putting the bridge through ten thousand monsoons in a computer. The first few go beautifully. Then a whole family of bridges dies on fine sunny days. Episode 10 has presented its bill. How will living cells halfway across the river get a drink? Tens of metres is a long way to wait for diffusion. Even the shape that rides out the worst storms has to accommodate plumbing all the way from the banks to the middle.</p>
<p><strong>The most interesting part of designing a living thing is giving it a chance to cope with a tomorrow its designer has never seen.</strong> And the people downstream get a say in whether a new organism that can reproduce belongs on a real river. You can call back a drawing. Seeds float away.</p>`,
    },
    {
      title: "Getting new treatments to a million people",
      html: `
<p>Back to that boy. If a hospital has to assemble a world-class research team to save one child, what happens to the next child? What happens to the millionth?</p>
<p>There are two very different ways to help a million people. Take infectious disease first. In episode 13, once you had a vaccine message you could copy it over and over. People get much the same message. Each person's ${IMMUNE()}, the learning machine from episode 11, holds its own rehearsal.</p>
<p>The message can be written quickly. How do you know if it works? Take a different mRNA vaccine against Covid. An early trial enrolled over forty thousand people. Count from a point agreed in advance and there were 162 cases of symptomatic Covid in the placebo group and 8 in the vaccine group. Until all those people had gone out and lived some of their lives, you couldn't have read those two numbers off a page of letters.</p>
<p>Next time a new infection comes along, there's something I'd like to hear on the morning news alongside the first design. How many days have we shaved off the gap between the first place to get the vaccine and the last? AI might spot the queue building up at a factory or the stretch of road short of refrigerated trucks. Even the cleverest mind can't deliver a parcel in a truck that never left the yard.</p>
<p>Cancer points in another direction. In episode 12 a family of cells went its own evolutionary way inside you. Next door's tumour may have taken quite a different path. With a treatment called ${t("CAR T-cell therapy", "A living medicine made from immune cells given the ability to recognise a particular molecular badge. Used for some blood cancers.")}, doctors can already send your own immune cells back to you with a new knack for recognising certain cancer cells.</p>
<p>In one early study, 75 children and young people whose leukaemia had come back or resisted treatment received these cells. Within three months 81% went into remission. Some later relapsed, and there were serious side effects. A living medicine can keep working inside you, and the people who look after you have to keep an eye on it too.</p>
<p>Now imagine a million different medicines. What they could share is the journey from spotting a problem to finding an explanation and checking the evidence. Think of the shuffle in episode 8. Every child gets a different hand. You don't have to reinvent genetics for each child. Imagine a child getting a diagnosis in a small local hospital. Has anyone seen another patient with exactly this condition? Heads shake all round the world.</p>
<p>The AI tries a different question. Has anyone seen a different spelling mistake break the same machine in the same place? A dozen lights come on. Each hospital has a fragment of the story. One knows which explanation fell apart. Another knows what happened only at puberty. Put the pieces together and that child might save years of wrong turns. The lights give us leads worth following. Whether the children could share a medicine is a separate question.</p>
<p>There's a catch to doing anything a million times. A very small number can suddenly loom large.</p>
${bet(
  "false-alarm",
  "In an imaginary city of a million people, exactly 100 have a disease. A test finds them all and raises a false alarm for just one healthy person in a thousand. Of the people who get a call, how many are actually ill?",
  [
    { label: "Over 99%", reply: "One in a thousand sounds tiny. Which crowd do we multiply it by?" },
    { label: "About half", reply: "That would mean just as many false alarms as true ones. Let's count." },
    { label: "Fewer than one in ten", reply: "You called it." },
  ],
  `<p>About one in eleven. A hundred true alarms, nearly a thousand false ones. Imagine how many people will be waiting for a second phone call tonight.</p>
${sim("alertcity", "Count just the people who get a call. The city always has a million residents and the test catches every case. Cut false alarms tenfold, then a hundredfold. Watch the queue.")}`,
)}
<p><strong>At the scale of a whole population, the benefits of getting something right multiply, and so does the cost of getting it very slightly wrong.</strong> There's one more thing I'd like to see at that future hospital. Can it give a straight answer to everyone it wakes up?</p>
<p>And even if we could cure one disease after another, we'd come up against the same question. Why, as we get older, do we spend more time waiting for that second call?</p>`,
    },
    {
      title: "Could we slow ageing?",
      html: `
<p>Consider two wishes. “Please mend my knee.” And “Could my knees, heart, blood vessels and brain all age a little more slowly from now on?” Grant the second wish and you could push back a whole diary of appointments at once.</p>
${bet(
  "hydra",
  "Hydra is a tiny freshwater animal. In a study spanning eight years, scientists followed 2,256 of them. How did the risk of dying in the next stretch of time compare for old and young adults?",
  [
    { label: "About the same", reply: "You called it." },
    { label: "Several times higher for the old", reply: "That's the general direction things go in for adult humans." },
    { label: "Much lower for the old. Only the sturdy ones lasted", reply: "If the frail go first, that can indeed happen." },
  ],
  `<p>About the same, over the time the scientists watched. Hydra can die. The curious thing is that getting through one year didn't make the next noticeably more dangerous. Remember the test tubes in episode 12 that never wore out but occasionally smashed?</p>`,
)}
<p>Another little animal gave us a different clue. In 1993 Cynthia Kenyon and colleagues reported that some worms with a change in one gene could live more than twice as long as ordinary worms. That gene makes a protein that picks up the worm's version of the insulin signal from episode 10, roughly “There's plenty to eat.” The change muffled that message, and genes that help protect and repair proteins became more active. In Tom Kirkwood's terms from episode 12, the cells seem to have spent more of their budget on upkeep.</p>
<p>Neither finding tells us how to give people another century. Together they offer a more fundamental gift. <strong>There's no law of physics that says a body must be more likely to break down this year than last.</strong></p>
<p>In episode 12, one extra offspring while you're young buys an immediate advantage in the next generation. Natural selection takes much less notice of benefits that arrive only in old age. But you learnt a tune at sixty. Who you'd like to play it for at seventy is hardly a matter for natural selection.</p>
<p>If those AI scientists do arrive, I'd ask them to read decades of changes in one person together. A knee starts hurting, so you walk less and your muscles weaken. Or perhaps the muscles weakened first and the knee couldn't take the strain. In the last photograph both people are sitting down. Tell those two stories apart and there's a chance to help while they're still walking.</p>
<p>The tempting shortcut is to measure a number today and declare a person ten years younger. What if we've set the station clock back and the train's gone anyway? I'd put a more specific bet on the table. In ten years, how many of the old hiking party can still make it up the hill on foot?</p>
${bet(
  "long-life",
  "Let's go all the way. Suppose we've solved ageing. In each coming year, everyone still alive has just one chance in a thousand of dying of something else. How many of us will be here a thousand years from now?",
  [
    { label: "Nearly everyone", reply: "That's a fine bet for next year. Turn a few more pages." },
    { label: "About 37%", reply: "You called it." },
    { label: "Exactly nobody", reply: "One in a thousand each year, but the second year's thousand has already shrunk a little." },
  ],
  `<p>About 37%. Each year you multiply the fraction still here by 0.999 again. In episode 1, repeated multiplication gave one bacterium enough descendants to outweigh the Earth. Move the multiplier just over the line to the other side of 1 and time takes us away, little by little.</p>
${sim("longlives", "With a steady one-in-a-thousand chance of dying each year, about half of us would still be here in 700 years.")}`,
)}
<p>Even in this dream, our time together runs out. If you really did get a hundred extra springs, what would you do with them?</p>`,
    },
  ],

  ending: {
    title: "Science fiction · Your two hundredth birthday",
    html: `
<p>From here on, it's all science fiction. You're two hundred today. You have a date you made when you were a child.</p>
<p>The year you were born, the doctors found a condition nobody had ever seen in another person. Your family still has the slip of paper from the hospital. At the bottom, an entirely ordinary line of print. “Please collect your medicine next Tuesday.”</p>
<p>When you were eight, you and your classmates stood on the riverbank and picked a site for the first bridge in the district that could raise itself. It might take generations for the two sides to meet, your teacher said. Fine, you said. We'll all go across for breakfast when they do.</p>
<p>The river changed course twice. Some of the class didn't live to see the day. Some have gone too far away to make it back.</p>
<p>From twenty light years away, the most distant of your classmates has sent you the sound of rain. You can't breathe outdoors on her planet yet. Under a transparent dome a small forest has grown up. Water the roots drink comes out through the leaves and gathers in drops on the cool dome overhead. The first time it rained, she says, every child in town ran outside and tipped their head back, tongue out.</p>
<p>That rain fell when you were a hundred and eighty. Write back today and even at the speed of light, the earliest you can hear from her again is your two hundred and fortieth birthday. You circle the date on the calendar.</p>
<p>Last night a root too slender to put a foot on reached across from the east bank and touched the west. The breakfast place on the far side is already open. You'll have to take the boat.</p>
${sim("strand", "The road this course has walked, from the first replicator to you today, and one step further.")}
<p>On the boat a small boy asks who made the bridge. You're tempted to begin four billion years ago, with something in a soup that made a copy of itself. There's time today, you realise. And there's tomorrow.</p>
<p>You move over a little to make room for him.</p>
<p>“It's quite a long story. Have you had breakfast?”</p>`,
  },

  keep: "If we can make discoveries come a little earlier and old age come a little later, the time in between is yours.",
  caveats: [
    { kind: "mainstream", text: "The baby had severe carbamoyl phosphate synthetase 1 deficiency. The report describes a first treatment at about seven months and seven weeks of early follow-up. A single case with short follow-up can't establish long-term benefit. The child in the closing scene is someone else, entirely fictional." },
    { kind: "hypothesis", text: "AI soon outdoing human experts across research is our premise. There are precedents for automation. Adam studied yeast, and the 688 experiments were in materials chemistry. There is no known single speed-up factor for all biology." },
    { kind: "simplified", text: "The calendar counts only rounds that depend on previous results, ignoring parallel work and queues. The virtual cell contest in the figure uses invented explanations and observations. The minimal cell had 493 genes. The comparison of seven models was specific to the tasks, data and scores in that study." },
    { kind: "mainstream", text: "58% is the fraction of matching positions in an alignment. The interim islet study covered 14 people, 12 of whom received the full dose. Two deaths were reported in the study population. The counts alone can't establish causation. Insulin independence on day 365 doesn't establish a permanent cure." },
    { kind: "simplified", text: "The bridge folds years of human care and root growth into one picture. Meghalaya's root bridges exist. The bridge that raises itself after a flood, the temporary repair cells, the hospital's virtual liver cells and the two hundredth birthday are imagined. The exchange of messages assumes a fixed distance of twenty light years, no relative motion and an immediate reply." },
    { kind: "mainstream", text: "The BNT162b2 trial figures are for participants without evidence of prior infection, with onset at least seven days after the second dose. The 81% remission figure is from one study of relapsed or refractory B-cell acute lymphoblastic leukaemia. It isn't a cure rate or a figure for cancer in general." },
    { kind: "simplified", text: "The city is a numerical example with no missed cases and expected false positives rounded to whole people. The thousand-year display also shows expected counts, assuming the same risk for everyone still alive each year. The inputs to both are imaginary." },
    { kind: "hypothesis", text: "In laboratory conditions, over a limited observation period, Hydra showed no clear rise in mortality with age. The weaker signal changes the activity of many genes in the worm. How much of the extra lifespan comes from better repair is still unclear. How far we might extend healthy human life remains open." },
  ],
  sources: [
    "Musunuru K et al. (2025). Patient-specific in vivo gene editing to treat a rare genetic disease. <i>New England Journal of Medicine</i> 392:2235–2243. (A treatment for one baby)",
    "King RD et al. (2009). The automation of science. <i>Science</i> 324:85–89. (Adam the robot scientist)",
    "Burger B et al. (2020). A mobile robotic chemist. <i>Nature</i> 583:237–241. (688 experiments in eight days)",
    "Thornburg ZR et al. (2022). Fundamental behaviors emerge from simulations of a living minimal cell. <i>Cell</i> 185:345–360.e28. (Energy and materials in a minimal cell)",
    "Ahlmann-Eltze C, Huber W, Anders S (2025). Deep-learning-based gene perturbation effect prediction does not yet outperform simple linear baselines. <i>Nature Methods</i> 22:1657–1661. (Testing seven models)",
    "Hayes T et al. (2025). Simulating 500 million years of evolution with a language model. <i>Science</i> 387:850–858. (A green fluorescent protein)",
    "Reichman TW et al. (2025). Stem cell–derived, fully differentiated islets for type 1 diabetes. <i>New England Journal of Medicine</i> 393:858–868. (The islet trial)",
    "Mitiouchkina T et al. (2020). Plants with genetically encoded autoluminescence. <i>Nature Biotechnology</i> 38:944–946. (Plants that glow)",
    "Ludwig F et al. (2019). Living bridges using aerial roots of Ficus elastica – an interdisciplinary perspective. <i>Scientific Reports</i> 9:12226. (Field survey of living bridges)",
    "Polack FP et al. (2020). Safety and efficacy of the BNT162b2 mRNA Covid-19 vaccine. <i>New England Journal of Medicine</i> 383:2603–2615. (The vaccine trial)",
    "Maude SL et al. (2018). Tisagenlecleucel in children and young adults with B-cell lymphoblastic leukemia. <i>New England Journal of Medicine</i> 378:439–448. (Remission and risks in a CAR T-cell trial)",
    "Schaible R et al. (2015). Constant mortality and fertility over age in Hydra. <i>PNAS</i> 112:15701–15706. (Eight years of Hydra)",
    "Kenyon C et al. (1993). A C. elegans mutant that lives twice as long as wild type. <i>Nature</i> 366:461–464. (Lifespan in worms)",
    "Kimura KD, Tissenbaum HA, Liu Y, Ruvkun G (1997). daf-2, an insulin receptor-like gene that regulates longevity and diapause in Caenorhabditis elegans. <i>Science</i> 277:942–946. (The protein that receives the signal)",
    "Murphy CT et al. (2003). Genes that act downstream of DAF-16 to influence the lifespan of Caenorhabditis elegans. <i>Nature</i> 424:277–283. (How the signal changes the work cells do)",
  ],
};
