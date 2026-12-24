import type { Episode } from "./types";
import { markup } from "./markup";
import "./ep14.css";

const { bet, fiction, found, paper, sim, t } = markup("en");

export const ep14En: Episode = {
  number: 14,
  title: "The Next Four Billion Years",
  subtitle: "Is life a thing or something that happens?",
  minutes: 45,

  opening: {
    title: "A worm in the ice",
    html: `
<p>Episode 13 ended with a question. A thread of copies has run unbroken for four billion years. Where does it go from here? Before we can guess how far it will get, we need to know what has to go with it.</p>
<p>Let's look at a worm that spent a very long time in the ice. In the summer of 2002, on a riverbank in north-eastern Siberia, researchers found an old burrow in the frozen earth, about forty metres down, high above the Kolyma River. Bits of plants inside it dated to roughly 46,000 years ago. Mammoths still walked those banks then.</p>
<p>The team took a piece of the frozen earth back to the lab. Inside were tiny nematodes, less than a millimetre long.</p>
${bet(
  "permafrost",
  "What did the researchers see under the microscope after the soil thawed?",
  [
    { label: "Perfectly recognisable worms, quite still", reply: "Permafrost can preserve skin and fur for thousands of years. The shape of a worm seems a fair bet." },
    { label: "A little movement, but no second generation", reply: "There's a long way from a twitch to getting all the parts of a body to work together." },
    { label: "A worm that moved about and went on to have young", reply: "You called it." },
  ],
  `<p>It moved. Its descendants went on for more than a hundred generations in the lab. The date in ${paper("the report", "10.1371/journal.pgen.1010798", "Shatilovich et al., PLOS Genetics 2023")} comes from plants in the same burrow. The ground there had stayed frozen, which is why the team thinks the worm had been there just as long.</p>
<p>All that time, it seems, it didn't eat, move or grow. The state is called ${t("cryptobiosis", "A state an organism can enter in harsh conditions. Signs of life dwindle below the limits of detection, yet activity can resume when conditions improve.")}, and in it even the metabolism falls below the limits of detection.</p>
<p>It's a thrifty way to travel. Remember the battery in the membrane in episode 3? As fast as protons leak back in, the pumps have to spend energy sending them out again. Freeze everything and the leaks almost stop, so there's next to nothing to pay. The hard part is waking up. After tens of thousands of years without a repair, those pumps have to turn again when the ice melts.</p>`,
)}
<p>That worm gives us the question for this bonus episode. <strong>If life is to be sent on into the future, what does it have to take along?</strong></p>
<p>For the first five acts we'll be packing. There's a worm, a factory, a pot, a demon and a mechanical bird, one to each act, and each has something to add to the luggage. For the last five we'll be on the road. How does the luggage stand up to being copied, to waits of thousands of years, and to the time after the starlight runs out?</p>
<p>The road goes further than anyone has been. So three times I'll stop and make up a short story, to see what people might be up against if they got that far. Each story is in a box marked ‘Fiction’. Outside the boxes I'll sometimes imagine things too, like that mechanical bird, to make a point. I'll say so when I do.</p>
<p>Let's start with the worm. It's yours to look after now, and I've left you two drawers. In the first I've saved every atom of it, neatly sorted, carbon in one compartment, oxygen in another. In the second there's just a sheet of paper with the worm's entire DNA sequence on it. Every letter is right.</p>
<p>You pull the drawers open 46,000 years later. Which one has a worm in it?</p>`,
  },

  acts: [
    {
      title: "Two drawers",
      html: `
<p>Open the drawer of atoms first. Every atom is there and the worm isn't. Take a watch to pieces and put the cogs on a tray, and you'll have the same trouble. Nothing is missing, but the watch has stopped.</p>
<p>Now try it the other way round. Keep the watch running. Replace a cog today, a hand tomorrow. In the end even the case has been replaced. Is it still the watch that's kept you company all these years?</p>
<p>Your brain is a watch like that. Most of the neurons in your cerebral cortex have been there since around the time you were born. If you can still hum a few bars of the first song you ever learnt, chances are some of the very same cells are at work today. The cells are old. What about the parts inside them? The little gates that let signals through, for instance, are proteins. It's hard to keep track of individual parts in a human brain, so a team went looking in the cerebral cortex of mice.</p>
${bet(
  "parts",
  "Pick one kind of protein and follow the molecules on duty today until half of them have been replaced. How long was the wait for most of the kinds the team measured?",
  [
    { label: "A few days to a fortnight", reply: "You called it." },
    { label: "Two or three months", reply: "With sturdy parts you might get away with a service every few months. Some do last that long." },
    { label: "Over a year", reply: "A cell can last for ages. Perhaps its parts are much the same age as the cell. A few really are that durable." },
  ],
  `<p>For most, three to thirteen days. That comes from ${paper("a study of mice", "10.1038/s41467-018-06519-0", "Fornasiero et al., Nature Communications 2018")}. For some it ran to hundreds of days.</p>
<p>If half the parts are gone in a matter of days, how does a cell remember yesterday? Episode 6 had a small example. Two proteins, A and B, each keep the other's switch turned off. Say there's lots of A and very little B. All that A keeps B scarce, and there isn't enough B to hold A back, so before the last of the old A molecules have been dismantled, fresh ones are arriving. Come back later, when the parts have been replaced several times over, and it's still mostly A, hardly any B.</p>
<p>Keeping a tune in a human brain for decades is a much harder puzzle, and much of it is unsolved. But you can already see the principle. The parts come and go. The way they're arranged can stay.</p>`,
)}
<p>What the first drawer has lost is the way the parts were arranged. All the atoms are there, but what was next to what, and what controlled what, is gone. A living cell never lets that happen. Its parts replace the worn-out ones while the whole thing is still running.</p>
<p>And the second drawer? The sheet of paper does say how to make new parts. But as we saw in episode 4, a machine has to copy the passage you need into messenger RNA. Then a ribosome travels along the copy, joining amino acids into a protein. Take away all that machinery and leave just the DNA. Even if it tells you everything about making ribosomes, who'll make the first one?</p>
<p>So there's no worm in either drawer. The first has the materials without the arrangement. The second has the instructions without anything to read them. What the worm needs is a working workshop, with its parts in the right arrangement, able to read the instructions, make new parts and replace its own.</p>
<p>Seen that way, being alive is less like a thing and more like a job that somebody is always getting on with. The worm in the ice brought that job almost to a standstill. The workshop survived, and when the ice melted, work went on.</p>
<p>Could we build a workshop like that from scratch, out of materials that have never been alive? In a 2026 report still awaiting peer review, a team described tiny sacs they'd made that could grow and divide. Ribosomes still had to be sent in from outside. Your own first ribosomes were in the egg before it was fertilised. The same was true of your mother, back when she was an egg herself. Every workshop running today was handed on by another one.</p>
${found("What has to reach the future is a workshop that can still open for business. You can replace every part, as long as you keep the arrangement.")}
<p>But even a good workshop breaks down one day. How do you get a second one out of the first?</p>`,
    },
    {
      title: "A second factory",
      html: `
<p>In the autumn of 1948, the mathematician John von Neumann set his audience a puzzle. Give a machine all the parts it needs. How can it build another machine just like itself?</p>
<p>Think of a car factory where what rolls off the line isn't a car. It's a second car factory, and that one has to be able to turn out a third. Deliver only the plans, and there's nobody there to put up the building. Put up the building and take the plans home with you, and it can't make the third factory. So the factory has to be built, and a copy of the plans has to go with it.</p>
<p>Here the factory is a little machine and the plans are on a ribbon. One mark midway along the ribbon says which badge the new machine will wear. You can change that mark on the ribbon, or you can put a dent in the machine's case. Which change gets passed on?</p>
${sim("tape-machine", "Follow each kind of change for three generations, then compare them.")}
<p>Change the ribbon and every generation has the change. Dent the case and the dent stays with that one machine. When the next machine is built, it's the ribbon that gets read. Nobody goes round the old case measuring the dents.</p>
<p>Now look at how that one ribbon gets used. Once, it's read for its meaning, to build a machine. Once, it's copied, mark by mark, whatever it means. Somewhere on the ribbon are the directions for making the copier itself. When the copier gets to that bit, it copies straight past without understanding a word.</p>
<p>Von Neumann got those two uses by reasoning alone. The discovery of the double helix was still about five years away. Cells turned out to do just what he said, and we saw both uses in episode 4. To copy, the strands of DNA pull apart and each gets a new partner. To build, a gene is copied into messenger RNA and a ribosome reads it into a protein.</p>
<p>A cell even has it easier than the car factory. When it divides, it shares out the machinery it already has, so each new cell starts work with ribosomes. ‘Who'll make the first one?’ was the puzzle in the last act. Every generation sidesteps it.</p>
<p>You've got changes to the case yourself, good ones as well as bad. Say you've practised the violin for ten years and your little finger lands in exactly the right place on the string. Practice did that, one small change at a time, in the junctions between your neurons. But the DNA you pass to a child comes by way of an egg or a sperm. Nobody measures the fine adjustments to your wiring, spells them out in letters and adds them in. When it's your child's turn to learn, there's that awful squeak again.</p>
<p>So is there no way to pass it on? You take your child's hand and move one finger a little way sideways, and the trick has gone from one hand to another. Later, people learnt to write music down, and a child hundreds of years from now could play a tune you wrote. But there's one thing everyone who gets the score still has to earn for themselves. That's the pair of hands with ten years of practice in them.</p>
${found("Instructions have to be used twice, once to build from and once to copy. Whatever is written in them gets passed on with the copy. Whatever practice puts into a body has to be taught all over again.")}
<p>Could there be a score that takes the skill of the hands along with it?</p>`,
    },
    {
      title: "The pot",
      html: `
<p>There are two things to find out in this act. Can a skill be copied? And can the copying be done without us?</p>
<p>Let's start with what gets through when we copy something out. Your grandmother writes an A, with a little upward flick at the end. A hundred people copy it, each from the last person's copy. If all they look at is which letter it is, they'll still have an A after a hundred copies. The flick is gone after the first. A score is the same. It keeps which note to play and loses one player's particular touch. To keep that, you'd take a recording.</p>
<p>I'd like to take along something else a good violinist can do. You sing a line and he answers it on his violin. On a whim, you take your last note up a little. He hears it and comes in on a different note to match. No recording has that on it. Let's call this skill answering. It'll be with us all the way to act 10.</p>
<p>Can you write down how to answer? You can if it's simple. For instance, start on the last note you heard, then play the four notes written on the page. Put that into instructions a machine can follow and you have a little program. But nobody could write down, one by one, all the things a violinist picks up in ten years of practice.</p>
<p>So let the computer practise. Play it lots of duets. Each time, leave out the second voice, ask it to guess the note that voice comes in on, then let it hear the answer. Its guesses are governed by a long list of numbers, and after each guess it adjusts them a little, depending on how far off it was. When it's finished practising, copy those numbers along with the program, and another computer has the skill the moment you switch it on.</p>
<p>That answers the question from the last act. What a child learns by practice never gets back into the DNA. What the computer learns is stored in a list of numbers that can be copied.</p>
<p>So the skill can be copied. But you're still the one pressing Copy, and who'll do that tens of thousands of years from now? It would be good to pack one more thing, the ability to copy yourself. In episode 1 we slipped something into the soup at the start that could already do it. This time we'll put in nothing of the kind, and see whether it can turn up by itself in a pot of gibberish.</p>
<p>In 2024 some researchers did just that. Their pot was inside a computer. They filled it with more than 130,000 strips of random writing. Each strip had 64 spaces, each holding one ${t("byte", "A little unit of computer storage. Here each byte holds one of 256 possible symbols.")}. A few of the symbols count as instructions, such as ‘move along one space’ or ‘copy the symbol here over to there’.</p>
<p>Then they picked two strips at random, joined them end to end and ran them as a program. Afterwards they split them down the middle and threw them back in, along with any changes the program had made to the writing. Every so often a symbol changed at random, too. There was no judge. Being able to copy yourself didn't earn you a single point.</p>
${bet(
  "soup",
  "The team started a thousand pots and stirred each for 16,000 rounds. In how many pots did programs appear that could copy themselves and spread reliably?",
  [
    { label: "None", reply: "It's a long way from accidentally copying one letter to getting a whole set of moves right." },
    { label: "About 400", reply: "You called it." },
    { label: "One or two", reply: "If the whole program had to be right from the very outset, even one in a thousand might sound optimistic." },
    { label: "Almost all of them", reply: "That's a lot of chances for a lucky break. But a lucky sequence can get overwritten almost as soon as it forms." },
  ],
  `<p>About four hundred. Nobody taught them and nobody rewarded them, and in four pots out of ten, programs turned up that could copy themselves. How does that happen? I've drawn a small pot of my own, far smaller than the real one, just to show the idea.</p>
${sim("byte-soup", "Go through it once, then choose ‘One mark off’ and compare. A triangle copies a mark, a circle moves the reading and writing pointers one space on, a square goes back to the start, and every other mark is skipped.")}
<p>At the fourth step, one space on the left-hand strip happens to turn from a cross into a square. When the program gets there it goes back to the start. Copy a mark, move along, go round again, until the whole strip has been copied onto its partner. Next round there are two strips in the pot that can do it. The difference was a single mark, but it gets passed on, so there are more and more of them.</p>
<p>That forty per cent belongs to this pot and no other. Even the instruction for copying one symbol was supplied by the people who made it.</p>`,
)}
<p>There's one thing the program can't do for itself, though. A feast cooked up inside a computer won't feed the computer. That runs on real electricity.</p>
${found("What practice teaches a computer can be stored as a list of numbers, copied and taken along. Even the ability to copy yourself can turn up in a pot of gibberish. But someone still has to supply the power.")}
<p>So let's give it a battery. If we make the machine thrifty enough, could it go on computing for ever on just one?</p>`,
    },
    {
      title: "One bit of memory",
      html: `
<p>Put the computer on a spaceship with a single battery. At every step it has to read a symbol, remember what it's just read and decide what to do next. Could all that be made so cheap that it costs nothing?</p>
<p>Let's work it out for the smallest job there is. There are just two possibilities. Find out which one you've got, make a note of it and act on it. The physicist James Clerk Maxwell once imagined a little demon doing exactly that.</p>
<p>Take a box with a wall down the middle and gas at the same temperature on both sides. Some molecules are fast, some slow, in much the same mix. The demon guards a door in the wall. It lets only fast ones through from left to right, and only slow ones from right to left. In time the right side gets hot and the left gets cool. Put a little engine between them, and as heat flows to the cool side it can turn a wheel and generate some electricity.</p>
<p>All the demon did was tell fast from slow, and we got electricity out of it. If its work is free, the spaceship's battery will never run down. Have we left anything out of the accounts?</p>
${bet(
  "demon-bill",
  "Give the demon one slot of memory, just enough for ‘fast’ or ‘slow’. It has to use it over and over. Even with the cleverest possible machinery, which step has to give off heat?",
  [
    { label: "Finding out how fast the molecule is going", reply: "Shining a light on it would certainly cost something. But what if the molecule itself nudged a featherweight pointer?" },
    { label: "Returning the slot to blank whatever it held", reply: "You called it." },
    { label: "Opening and shutting the door", reply: "We have to push on a door. Imagine a frictionless one that gives you back your effort as it swings shut." },
  ],
  `<p>Returning it to blank, whatever it held. We're assuming fast and slow are equally likely, and that the demon has no other clue to what used to be in the slot.</p>
${sim("demon", "In the picture 0 means blank to begin with, then 1 is fast and 0 is slow. Follow one molecule all the way round, then switch to ‘Slow first’ and do it again. Watch for the step where two paths become one.")}
<p>Why that step? Before the wipe the slot might say fast or it might say slow. Afterwards it's blank either way. Run the film backwards and you can't tell which to go back to. But physics has an old rule that every step can in principle be run backwards. A broken cup looks as if it could never go back, but that's because nobody can keep track of so many pieces and molecules. If you knew where every last one had gone, you could in principle work your way back. The details aren't lost, only scattered. It's the same with the slot. The difference between fast and slow can't simply vanish. It has to go out into the surroundings and get lost among the jostling of countless molecules. They jostle a little harder, which is to say the surroundings get a little hotter.</p>
<p>That's Landauer's principle. At room temperature, wiping one such slot gives off, on average, at least about 3 × 10<sup>−21</sup> joules of heat. ${paper("A team measured it with a tiny bead", "10.1038/nature10872", "Bérut et al., Nature 2012")}. If you wipe slowly enough, you can get close to the limit. It's a tiny amount of heat, but it isn't zero, and no machine can be clever enough to avoid it.</p>
<p>Would the demon's electricity pay that bill? The most you can ever get out of one slot of information turns out to be exactly the minimum cost of wiping it. At best you break even. With real equipment you'll come out behind.</p>`,
)}
<p>What we left out was the demon's own memory. To use the slot again it has to wipe it, and wiping gives off heat. Count that too, get everything back to how it was at the start, and the electricity will at best cover the cost of the round. The demon can't keep the spaceship's battery charged, and one day it will run out.</p>
<p>Even to note down ‘fast’ you need something physical that can be moved, and energy to wipe it afterwards. So a skill can't make the journey as a program and a list of numbers alone. It needs a body to do the work, and somebody along the way to feed it and mend it. Suppose we'd like a singer on board who can answer us. Will it be a live songbird, or that computer? Let's pack for both.</p>
<table class="life-compare">
  <thead><tr><th scope="col">Pack for</th><th scope="col">Songbird</th><th scope="col">Computer</th></tr></thead>
  <tbody>
    <tr><th scope="row">Singing</th><td>Food, water and air</td><td>Power, chips and a speaker</td></tr>
    <tr><th scope="row">Repairs</th><td>The bird can replace many of its own parts</td><td>Spare chips, then a factory when the spares run out</td></tr>
    <tr><th scope="row">One more singer</th><td>Some songs have to be learnt from older birds</td><td>A copy of the program and the numbers it learnt, plus another computer</td></tr>
  </tbody>
</table>
<p>The computer comes out ahead in the last row. What has been practised once needn't be practised again.</p>
${found("A skill needs a body. However thrifty that body is, it uses energy, and wiping its memory for the next job always gives off some heat.")}
<p>Say the other computer is ready and waiting. You want it to carry on with the song from yesterday. Apart from the skill, what else do you have to copy?</p>`,
    },
    {
      title: "Where did we leave off?",
      html: `
<p>Let's make our singer very small. So small there's room in its memory for just one note.</p>
<p>Imagine a mechanical bird that can answer. Sing half a tune to it and it remembers your last note, ready to start its half there. Yesterday you finished on the middle note. This morning we make two copies, A and B, yesterday's memory and all. Now choose a new last note and sing it to A alone.</p>
${sim("fork", "See where each bird starts its next phrase. You can listen, too. When you get to the end, try replacing A from B.")}
<p>A starts on the new note. B still starts in the middle. If A breaks, you can make another bird from B and it will answer as well as ever, but the note you sang to A alone is gone. It's like backing up a draft in the morning, writing half a page in the afternoon and losing the computer in the evening. The backup is in perfect order. It just doesn't have that half-page.</p>
<p>So there are separate entries on the packing list.</p>
<ul>
<li>To hear yesterday's song again, take a recording.</li>
<li>To have a partner for a new song tomorrow, take the way of answering.</li>
<li>To pick up yesterday's song in the middle, take where you'd got to as well.</li>
</ul>
<p>With a bird that remembers one note, you can lift the lid and see exactly what to copy. How about you? Where have you put the line of music you learnt yesterday?</p>
<p>In episode 11, what was left after the bell stopped was a change in the junctions between neurons. If we mapped all the junctions, would yesterday be on the map? Just making the map is a problem. The ${paper("speck of human brain", "10.1126/science.adk4858", "Shapson-Coe et al., Science 2024")} we saw in the same episode was only about a cubic millimetre, and it was cut into over five thousand slices. To make the map you have to cut up the very thing you wanted to keep.</p>
<p>Never mind that for now, and suppose I gave you a complete map for free. Before we ask it about yesterday, let's try something easier. Working from the map alone, could you reproduce even one little trick?</p>
<p>Nobody has mapped a whole human brain yet, but there's a complete map for the fruit fly. When sugar touches a fly's mouth, certain neurons there start firing. The signal passes from neuron to neuron until those that lift the mouthparts fire too, and out comes the proboscis.</p>
<p>In 2024 researchers used the map to do this again inside a computer. The more junctions between two neurons, the bigger the effect. The map shows how many junctions there are, but not how much push each one gives. So they adjusted that for the whole network at once, using one of the motor neurons that lift the mouthparts as their guide. At the setting they chose, it fired every time they gave the sugar signal.</p>
<p>If you suspect they set the dial with one eye on the answer, good. Perhaps with enough strength it would fire however the wires ran, and the map had nothing to do with it. To find out, change just one thing. Shuffle which connections are strong and which are weak.</p>
${bet(
  "sugar-fly",
  "Shuffle the strengths of the connections at random, keeping just as many strong and weak ones overall. In a hundred trials, how often did the same sugar signal still get that motor neuron to fire?",
  [
    { label: "Once", reply: "You called it." },
    { label: "About fifty times", reply: "Some paths get lucky and others lose out. If there were only one hurdle to clear, that would be a tempting bet." },
    { label: "Almost every time", reply: "There's just as much push in the network as before, and someone has just gone to the trouble of tuning it." },
  ],
  `<p>${paper("Just once", "10.1038/s41586-024-07763-9", "Shiu et al., Nature 2024")}. Think of a row of heavy doors, with someone at each one to help you push. You can walk all the way through. Move a few of the strongest helpers to other corridors and there's just as much help in the building, but you're stuck halfway.</p>
<p>So where the map is strong and where it's weak really matters. Mind you, the computer didn't grow a mouth. What fired was a simulated neuron.</p>`,
)}
<p>Even if a map can take that little trick along, it's one that every fruit fly has. What about yesterday? Which scent was in the air when this fly found sugar, and which will it follow today? Nobody asked the model that.</p>
<p>How could you test whether a singer remembers yesterday? Go back to the mechanical birds. One remembers your last note as before. The other just sings from a score and always starts in the middle. Yesterday's song happened to end in the middle, and both came in perfectly. End on a low note today and you'll hear at once which one remembers.</p>
<p>You could test two people who've been singing together for ten years in the same way. Have them agree on a new pause, then sing again tomorrow. He sings his half of the line exactly as he did yesterday, and she comes in at the time they agreed. So the agreement has to be packed as well.</p>
${found("Give the same skill two different histories and you can get two different answers. To carry on with the song, you have to take along where you'd got to.")}
<p>Go on testing one thing after another and you can sort out what may be swapped without anyone noticing and what will change the very next note. Perhaps one day we'll get a singer's every pause right. When we do, can we say that yesterday's singer is back?</p>`,
    },
    {
      title: "One ticket",
      html: `
<p>The packing is nearly done. We've got a workshop, its instructions, a practised skill, a body with a power supply, and where the song had got to. Suppose nothing has been left out. When somebody opens their eyes at the far end, is it the one who set off?</p>
<p>So far you've been sitting in the audience, listening for whether the next note is right. Change seats. It's you up on stage.</p>
<p>Suppose one day we can build another you a long way from here, out of new matter. The person at the other end even remembers what was on your mind as you read this sentence. Once the transfer is complete, the person at this end vanishes. Would you get into the machine?</p>
<p>In 2020 a survey asked philosophers much the same question. Would the traveller survive? About 35% said yes or leant that way. About 40% said no or leant that way.</p>
<p>Now change one thing. When you arrive at the other end, you stay here too. Think of a secret from childhood that you've never told a soul. Both people can tell you what it was. We used your memory to pick you out, and it picked out two people.</p>
<p>Which one is you? At the door of the machine, memory alone won't tell us. So let some time go by. Here's a story about what thirty years might do.</p>
${fiction("The year 2231", "Two of her", `<p>Lin Wan had a ticket to Saturn and couldn't bear to leave her family on Earth. Then, just before the ship was due to sail, her mother had a fall. Wan did her packing between visits to the hospital. On sailing day the machine made one more of her. One left and one stayed behind.</p>
<p>After the ship had gone, her mother had her operation. Still half under the anaesthetic, she began to hum the first song Wan had learnt as a child. Halfway through, the words deserted her. The daughter at her bedside was about to help when her mother made up a line on the spot that set them both laughing.</p>
<p>Thirty years later the ship came home. The two Wans met on the quay. One had brought a little vial of ice from Saturn's rings. The other had brought a cup she'd made and fired herself. They tipped the ice into the cup and waited for it to melt.</p>
<p>‘At the end,’ asked the one who'd come home, ‘was Mum still singing that song?’</p>
<p>The one who'd stayed began to sing it, and the other joined in. At the line from the hospital, for the first time in their lives, they weren't together.</p>
<p>There was a counter on the quay where two people's memories could be put together in one person. Whoever came out would remember where the ice had been picked up and how that line of the song had come to be. They went to have a look. Whoever came out would be somebody new, so what they were handed was a form for registering a birth. The first two boxes both said ‘Mother's name’, one for each of them. In the space below they were asked to choose a name for the child.</p>
<p>They left the form blank. The ice in the cup was nearly gone. ‘Sing it again,’ said the one who'd come home. ‘I haven't quite got that line.’</p>`)}
<p>Ask either of them, on the day the ship sailed, about Lin Wan's childhood, and both could tell you everything. Thirty years later one has to learn a line of a song from the other. Suppose we'd decided on sailing day that one of them was a spare copy. Where would we go now for a copy of those thirty years of hers?</p>
<p>I can't tell you whether to get into the machine. What I can tell you is this.</p>
${found("A score can be copied a thousand times. This performance happens just once.")}
<p>So far we've added just one singer. What if you could add another at a tap, as easily as copying a file? You might make the hundredth copy in the blink of an eye. But to keep all hundred singing at once, you'll need room for a hundred sets of memories and power for a hundred voices. When all the seats are taken, who gets to leave another copy?</p>`,
    },
    {
      title: "Who's listening?",
      html: `
<p>When space is short and copies are made of copies, generation after generation, which skills last? Let's not try it on people. With computer programs we can trace every last copy back to its parent.</p>
<p>On 3 January 1990 the ecologist Thomas Ray put a program he'd written into his computer. It had eighty instructions, enough to make a copy of itself. Occasionally a mistake crept in. When space ran out, some of the older residents had to go. By morning the family tree had branches. In the paper Ray published later, there's a lineage down to just 45 instructions.</p>
${bet(
  "first-night",
  "What had the 45-instruction descendants lost?",
  [
    { label: "The part that finds a place for the offspring", reply: "If you could just move into the nearest available space, it would pay to skip the house hunting." },
    { label: "No skills at all. They'd just packed the writing tighter", reply: "Those eighty instructions were one man's first draft. You'd expect a few shortcuts to be possible." },
    { label: "The part that does the copying", reply: "You called it." },
  ],
  `<p>The very part that does the copying. Leave one on its own and it can't make a single descendant. So who copies it?</p>
${sim("first-night", "Follow the 45-instruction version one step at a time. See how it fares on its own and next to a neighbour.")}
<p>It borrows its neighbour's copying instructions, and what it copies is itself. It's short, so each copy takes less time and it leaves more of them. But the more short programs there are, the fewer neighbours there are to borrow from, and the harder life gets.</p>`,
)}
<p>The RNA in Sol Spiegelman's test tube in episode 1 got shorter and shorter in the same way. When copies are being made, anything you can get by without carrying is worth dropping. You might leave more copies.</p>
<p>That makes me worry about our mechanical bird. If it had to make copies of itself too, there's a bit of it I particularly treasure that would cost an extra piece of material for every chick.</p>
<p>Its ears.</p>
<p>Let's build two kinds of bird and compare them. One has a little antenna, hears the lead singer's last note and starts there. The other saves on the antenna and sings from a score, which this time starts on a high note. If the lead singer (the ‘Caller’ in the picture) always ends high, you can't tell who's listening.</p>
<p>I made up the pool below. There are six families of each kind, and every family gets the same amount of material. A listener can make two chicks with it. A bird that sings from the score has no antenna to pay for, so it can make three. There are only twelve places in the next generation. Every chick that qualifies gets one ticket for a draw, and the twelve that are drawn stay. You decide what it takes to qualify.</p>
${sim("song-pond", "Change the last note first, to find out who's listening. Then run twelve generations under each of the three rules, ‘Beat only’, ‘Vary the note’ and ‘Same note’.")}
<p>Three rules, three sets of accounts.</p>
<ul>
<li><b>Beat only.</b> Keep time and you qualify, whatever note you sing. They can all keep time, so every chick gets a ticket. A listener's family has two tickets, a family with the score has three. Twelve generations later the ears are usually gone.</li>
<li><b>Vary the note.</b> The lead singer picks a fresh note for each chick, high or low with equal chances, and you need the right answer to get a ticket. Both the listener's chicks can answer. The three with the score can only start high, so on average one and a half of them are right. Two tickets against one and a half, and the ears stay.</li>
<li><b>Same note.</b> You still need the right answer, but the lead singer has got lazy and ends on the high note every time. All three with the score get tickets again, and once more the ears are hard to keep.</li>
</ul>
<p>There's always luck in a draw. The twenty other pools at the bottom of the picture each have their own, so you can see which outcome is common.</p>
${found("You keep the skills your rules test for. If the test is the same song every time, the ability to listen can quietly slip away.")}
<p>A few thousand generations later the choir is still there and everyone is in tune. How would you find out if anyone was still listening?</p>`,
    },
    {
      title: "Who fixes the aerial?",
      html: `
<p>We're still imagining, and we'll take those mechanical birds a little further. Now they live on small islands scattered across the sea, one choir to an island, and they sing to one another over the water. On each island there's a tower, with a big aerial on top to pick up the singing from elsewhere. They've all followed one old score for thousands of years, and even the places where they take a breath sound exactly right.</p>
<p>There's a crude way to find out if anyone's still listening. You land on an island, meaning to pull out the wire on the tower. If the song doesn't change at all, nobody was listening. But when you get to the top, you find the wire broke long ago.</p>
<p>The song is there. The singers are there. But for who knows how long, another island could have come up with the most beautiful new tune in the world, and it wouldn't have changed a single note on this one.</p>
<p>We know how to save the ears. In the last act the right answer earned a ticket. The aerial is a different problem. Each family has its own ears, but the whole island shares one aerial. Who looks after the things everybody shares?</p>
<p>Say the wire has been mended and now a screw is working loose. Whoever climbs the tower and tightens it lets the whole island hear, but loses enough time to make one fewer chick. The family that stayed at home hears the song for free and goes into the next draw with an extra ticket. These are the free riders of episode 1. Draw after draw, there are fewer birds willing to climb, until nobody mends the aerial.</p>
<p>We saw a way out in episode 2. Put the replicators into separate little bubbles, let one bubble compete with another, and the helpers can hold on. Here the islands are the bubbles. Whenever a new island rises above the water, let the choirs compete for it. Only one that can answer a new tune may send a boat, with singers and tower menders together. The menders' family is down a chick, but their choir has gained an island. If nobody on an island will climb the tower, it can't answer the new tune, and it never sends a boat.</p>
<p>An island like that is starting to look a little like a body. For families that used to look after themselves to become truly one, two things have to go right.</p>
<ul>
<li><b>They're handed on as a set.</b> Singers and menders have to go in the same boat.</li>
<li><b>Free riders are held in check.</b> If one of them starts making extra copies of itself at everyone else's expense, something has to stop it.</li>
</ul>
<p>The cells in your body manage both. The ancestors of the mitochondria in episode 7 were free-living bacteria. Today the usual way for one to reach the next generation is inside an egg. If it takes up so much room that it wrecks the egg, it's come to the end of the road too. And the safeguards in episode 12 that check DNA are at work every day, stopping cells that would divide more than their share.</p>
<p>Those two tests are just what we need for a question much closer to home. Are we and our computers becoming one larger living thing? You write music on yours, it relies on people for repairs, and already neither can do without the other.</p>
<p>First, handed on as a set. Draw a line round that computer. Who gets the power back on? Who makes a new chip? The line has to go round the power station, the factory and the people who mend the machines. But that whole big circle has never produced a second, smaller one that could make its own power, mend its own machines and go on to produce a third.</p>
<p>Second, free riders held in check. On the islands a rule did that. If you couldn't answer the new tune, you couldn't send a boat. Between us and our machines, the rules haven't been settled. For now it's people who choose which kind of machine gets built again. If we only ever choose the ones that finish on time, how many generations will it be before none of them waits for a person to finish a sentence?</p>
<p>So the answer is not yet. We fail the first test, and for the second we don't even have the rules. But we do have a chance those bacteria never had. Before we move in together, we can try some rules out for a few generations and see what we'd be left with.</p>
${found("When families become one, somebody looks after what they share. For that they have to be handed on as a set, and the free riders among them have to be held in check.")}
<p>Once you've moved in together, a lot of things are no longer up to you. So it's worth deciding early which ones you want to keep for yourself. The bacteria that moved into our cells handed many of their genes over to the nucleus. As mitochondria, they still have thirty-seven of their own. Let me borrow that number for another story.</p>
${fiction("The year 12,000", "Thirty-seven choices", `<p>In those days the machines of the city made a child's decisions, large and small. When the child came of age, the family gave a dinner, and halfway through the meal a list of them all came out. Starting tomorrow, thirty-seven of them were the child's own. Any of them could be exchanged for a different one later.</p>
<p>Xiaoman was quick. Where to live, who to live with, which days to sleep till noon. At number thirty-seven she rested a finger on a wire at the edge of the table, so fine it was barely visible.</p>
<p>It came from the oldest aerial in the city. As a young woman her grandmother had sung half a song to a distant star. She had died before any answer came. The city was still keeping track of the date. When the reply arrived, it would pick an afternoon convenient for the whole family and play it to them.</p>
<p>Xiaoman wanted that decision for herself.</p>
<p>Her father thought she'd choose her grandmother's birthday. ‘If it comes at three in the morning,’ she said, ‘wake me up at three in the morning. I want to hear it the moment it gets here.’</p>
<p>After dinner a small child asked, ‘Why thirty-seven?’</p>
<p>No one in the family was quite sure. Grandma used to tell a story about it. Something to do with a little creature that had moved into everyone's body a very long time ago.</p>`)}
<p>Xiaoman can choose what time to hear the song. There's one thing she and the entire city put together can't decide. What's the earliest it could possibly arrive?</p>`,
    },
    {
      title: "Between notes",
      html: `
<p>The earliest a message can arrive depends on how far it has to go and how fast it travels. You don't have to leave home to see it. Look down at your feet.</p>
<p>Step barefoot on something sharp and a message has to travel up from the sole of your foot. The order to lift your foot has to travel back down. The taller you are, the longer the road. It would help if the messengers got faster as you grew.</p>
${bet(
  "elephant-speed",
  "Researchers measured the speed of nerve signals in the legs of an elephant weighing several tonnes and a shrew weighing a few grams. Comparing the fastest fibres in each, how fast were the elephant's signals relative to the shrew's?",
  [
    { label: "Less than half as fast", reply: "Elephants look unhurried. A shrew hardly keeps still. But there's also the length of the journey to consider." },
    { label: "One and a half to twice as fast", reply: "You called it." },
    { label: "About ten times as fast", reply: "Thicker nerve fibres do conduct faster. Making them all much thicker takes a lot of room, though." },
    { label: "About a hundred times as fast", reply: "That's about the ratio of the leg lengths. To make the journey in the same time, that's what it would take." },
  ],
  `<p>${paper("About 1.7 times as fast", "10.1098/rspb.2010.0898", "More et al., Proceedings of the Royal Society B 2010")}. About 70 metres a second for the elephant's fastest fibres, about 42 for the shrew's.</p>
<p>The leg, though, was roughly a hundred times as long. On that reckoning, just getting a signal along the leg takes the elephant over fifty times as long. The bigger the body, the later the news from its feet.</p>`,
)}
<p>Take the fastest messenger there is, light in a vacuum. It needs about an eighth of a second to travel the length of Earth's equator. From the Sun to Earth, a little over eight minutes. From the nearest other star to us, over four years. Across the disc of the Milky Way, about a hundred thousand years. And that's just one way.</p>
<p>Now for a duet. Put the singers ten thousand light-years apart. On the spur of the moment you take your last note up a little. It'll be ten thousand years before the other singer can possibly know. Even if the reply comes straight back, twenty thousand years will have gone by when you hear it.</p>
<p>There's a metronome on the music stand, and it's yours to set. You sing on the first beat. Before the next beat you need to have heard the answer, so you can decide what to sing. A tick every second is far too fast. So is one tick a year.</p>
<p>Could you keep a stand-in beside you, a brilliant guesser? It might get every note right. But if your partner at the far end takes it into her head to change a note today, the stand-in won't know. You might as well be up that tower with the broken wire.</p>
<p>So slow the metronome down, until it ticks once in a little over twenty thousand years. Now the reply gets in just before the next beat. A change of mind at the far end can actually make you change your tune.</p>
<p>The clock on the wall hasn't slowed one bit, though. Between those two beats, more than twenty thousand years have gone by, and no living person can sit through that. A mechanical bird can. Store the one note it remembers and stop the program there. When the reply turns up, read the note back in and carry on from where it left off.</p>
<p>But in twenty thousand years the place where the note is stored will go bad, and the roof will leak. You'll need a crew of quick little creatures on the spot, mending each thing as it fails and replacing even the tools they mend with. By the time the singer has got through a bar, the crew may have been through thousands of generations.</p>
<p>And the crew have to eat. So it isn't just a singer we're sending. It's a singer, a crew to look after it, and a little world that can go on feeding the crew. That last one isn't easy. In Arizona, a project called Biosphere 2 put woods, farmland and a small sea under glass. In the first sixteen months, tiny organisms in the soil used so much oxygen that the level in the air fell from about 21% to about 14%, and more had to be pumped in from outside.</p>
<p>To hear from further away you have to wait longer, and the little world under your feet has to hold out longer. Put both on the same ruler and go along it one step at a time. See where you start to worry about something else.</p>
${sim("deeptime", "Start at ten years. Each step forward multiplies the wait by ten. Above, see what might happen in that time. Below, follow the light one way and on a round trip.")}
${found("To give somewhere further away the chance to change your next note, you have to slow down. Ten times as far means ten times the wait, and the little world under your feet has to last ten times as long.")}
<p>For the first few steps I was still thinking about how to keep that little world alive. At a billion years I started to worry about the Sun overhead.</p>`,
    },
    {
      title: "When the starlight runs out",
      html: `
<p>We've got the singer, the crew and the little world on board. How far can they go? The Sun is slowly getting brighter, and Earth is warming up with it. A billion or two years from now, it's an open question how well plants will still be able to grow on land.</p>
<p>Moving the little world to another star might buy us a good long stretch of time. Some very small stars go through their hydrogen so slowly that they may shine for ten trillion years. But at the far end of the ruler, a hundred trillion years from now, nearly all the ordinary stars will probably have gone out.</p>
<p>Suppose the roof no longer leaks and repairs cost next to nothing. What about just thinking up a line of music? If every thought uses up one ration of energy, then when you use up the last ration you've had your last thought.</p>
<p>The physicist Freeman Dyson asked why all the rations should be the same size. In 1979 he did the sums. Lend him a universe that goes on getting colder. Give it a society about as complex as the whole human race was then. Let the society set its own pace, thinking for a while, resting for a while, shedding heat even as it rests.</p>
${bet(
  "dyson",
  "In an example Dyson worked out under those assumptions, how much energy would the society need in all to go on thinking from then on, without ever having a last thought?",
  [
    { label: "As much as the Sun gives out in a few hours", reply: "You called it." },
    { label: "The entire fuel reserves of all the stars in the Milky Way", reply: "Spread over that much time, even a whole galaxy doesn't seem lavish." },
    { label: "An infinite amount. No finite reserves would do", reply: "Give each thought even the tiniest fixed price and you'd be right." },
  ],
  `<p>A few hours of sunshine, if you could catch the entire output of the Sun. Dyson's own comparison was eight hours.</p>
<p>How can a limited budget buy an unlimited number of thoughts? By bringing the price down. Remember the demon's one slot of memory? The minimum cost of wiping it goes with the absolute temperature of the surroundings. When they're a tenth as warm, the minimum is a tenth as much. Dyson imagined machinery for thinking that could cool down too, so that the same stretch of thought cost less and less.</p>
<p>Take a sheet of paper as the entire budget. For your first thought, tear off half. For your second, take half of what's left. For your third, half of what's left again. Every time you spend something. No single thought ever uses up the paper.</p>
<p>Sleep alone won't do it. Spend a pound, sleep for ten years, wake up and spend another pound, and a hundred pounds still buys you only a hundred turns. Dyson needed the world outside to be colder each time you woke, so that the next thought really was cheaper. It does still have to sleep. That's when the machinery sheds its heat, and the colder it is the longer that takes, so each sleep lasts longer than the one before. By his reckoning, even so, one thought can go on following another, and there's never a last one.</p>`,
)}
<p>Dyson's scheme rests entirely on that borrowed universe going on getting colder. The colder the surroundings, the cheaper the next thought can be. Will the one we live in oblige?</p>
<p>In 1998 astronomers looking at distant exploding stars found evidence that the expansion of the universe was speeding up. Will it always do that? We don't know. Suppose what drives it is something that never changes, called a cosmological constant. Then from far enough away, light setting out towards us today will never make up the distance added along the way. There's an edge to the region we can hear from, a ${t("cosmic horizon", "An event horizon in this case. Light sent towards us now from beyond it will never reach us.")}.</p>
<p>Oddly enough, calculations using quantum theory give that edge a temperature. Even when all the nearby stars have gone out, a sensitive enough thermometer would still register a trace of warmth, always a little way above absolute zero. The surroundings stop cooling, and the price cut Dyson was waiting for never comes. Then every thought has a minimum price, and a limited budget buys only a limited number.</p>
<p>You could put the machine in a fridge, you might say. But a fridge needs power too, and that comes out of whatever's left in the bank.</p>
${found("Thinking can go on for ever only if the world goes on getting colder and each thought cheaper. If the cooling ever stops, there will be a last thought. I'm rather inclined to write the word ‘forever’ in pencil.")}
<p>Nobody today can say how many thoughts are left. But if there really is a last one, what would it be spent on? Here's the last of the invented stories.</p>
${fiction("More than a hundred trillion years from now", "The last thought", `<p>When the last star went out, a mechanical singer was halfway through a phrase.</p>
<p>It had put aside two reserves of energy. One would finish the song. The other would keep the receiver open while it waited for someone far away to answer the half-phrase it had just sung. A long time ago the roof had needed mending. That had taken one of the reserves.</p>
<p>The song had come from Earth. There were many versions in the archive. In the oldest, two women broke into laughter halfway through and one word was impossible to make out. Later singers had each had a guess. The versions of that one word alone could have filled a city.</p>
<p>It could predict the next note of every version in the archive. Only once, long ago, had the answer from far away come in on a note nobody here had ever sung. It hadn't seen that coming.</p>
<p>There was enough energy left for just one thing. Finish the song and it would never hear the answer. Switch on the receiver and it could never sing again. There might be no one left at the other end.</p>
<p>It spent its last thought making up its mind.</p>
<p>It switched on the receiver.</p>`)}`,
    },
  ],

  ending: {
    title: "The fifth line",
    html: `
<p>There's another way to end the story. The singer finishes the song. What if somebody at the other end had switched on a receiver and was waiting too?</p>
<p>I can use the rules we've learnt to work out what each ending would cost. I can't use them to choose between the two. Only when we've said what we'd like to keep for the future can we begin to make a plan.</p>
<p>Suppose we all want there to be someone, four billion years from now, who can still join a distant voice in a new song. The first five acts packed what has to go along. That was a workshop, its instructions, a skill, a body and the place where the song left off. The last five showed what it takes to get far with them. Put together, they come down to four things I'd write in a plan.</p>
<ol class="plan">
<li><b>Keep the handover going.</b> Save the instructions, and save the workshop that can read them. Once we can keep a little world alive, set up home in more than one place.</li>
<li><b>Leave room for differences.</b> Once the last listener had gone from the pool in act 7, it was no use changing the rule back. There were none left to choose. Make exact backups by all means, but keep several different kinds of singer besides.</li>
<li><b>Agree on terms before moving in together.</b> Who gets a say in the next generation? Who mends the roof? Who fixes the aerial? If you want a distant voice to come through, make sure the people looking after the aerial can make a good living too.</li>
<li><b>Spend thoughts with care.</b> We have only the roughest idea how much energy is left in the sky. One item closer to home is quite certain. Spend an afternoon on one thing and you can't spend it on another.</li>
</ol>
<p>These four are all about how. What is it all for? When I said ‘Suppose we all want’, I'd already made that choice for you. What you'd like to keep until tomorrow may have nothing to do with a song.</p>
<p>People don't have to wait four billion years to make a choice like that. There's a little boy whose family call him KJ. When we break down the protein in milk, one of the leftovers is ammonia, which is poisonous. Most of us have a machine that deals with it. KJ's was broken, because each of his two copies of the gene for it had a fault. Soon after he was born, the ammonia in his blood was frighteningly high.</p>
<p>Doctors and researchers raced to make a medicine especially for him, to correct one of the two faults. They did it in six months. In ${paper("the case report published in 2025", "10.1056/NEJMoa2504747", "Musunuru et al., NEJM 2025")} he was about seven months old when he first got it. Over the first few weeks he was able to eat more protein, and his other medicine for the ammonia was cut back. The report can't tell us what the next few decades will bring.</p>
<p>Reading that paper, I kept picturing two calendars. Tear a page off the one in the lab and you're a day closer to having the medicine. Tear a page off the one on the ward and that little boy has to get through one more day with a broken machine.</p>
<p>The old rules can take us all the way from four billion years ago to how a doctor came to be able to correct a wrong letter in a gene. They can even tell us something about how we came to care for one another. But turn the calendars back to the first day. Would those doctors and researchers give the next six months of their lives to trying to beat the clock for this child? They still had to say yes themselves.</p>
<p>However well we explain how people came to be able to say yes, nobody can say it for them. There are things no one else can do for you, and you met one in the first minute of this course. At the start of episode 1, I asked you to close one eye and watch a red dot disappear. Have another look.</p>
${sim("blindspot", "Close your left eye. Keep your right eye on the black cross and move slowly closer. When the red dot vanishes, open your left eye again.")}
<p>The dot didn't go anywhere. It landed on the blind spot at the back of your eye, where the optic nerve goes out through the wall of the eyeball and nothing can pick up light. Our ancestors' eyes got that way hundreds of millions of years ago. Every generation since has had to go on seeing while any changes were made, and there was never a chance to stop and rebuild. So the dot still vanishes in front of you today.</p>
<p>I can tell you that story. I can't do the seeing for you. You're the only one who saw what you just saw.</p>
<p>And I can't decide for you what's worth keeping. I could write the first four lines. Only you can write the fifth.</p>
${sim("clause-five", "Write it now, or leave it blank for the moment. Either is fine.")}
<p>Four billion years, and the thread has reached you. How would you like to come in on the next note?</p>
${sim("strand", "From the first copy to you, reading this line.")}`,
  },

  keep: "To give a duet a future, leave each singer the chance to change the other's next note.",
  caveats: [
    { kind: "estimate", text: "The calibrated age of plants from the same burrow was about 45,800 to 47,800 years. The researchers inferred how long the worms had been frozen from the geology. Metabolism in cryptobiosis may be undetectable." },
    { kind: "mainstream", text: "Any production of new neurons in adult human neocortex is hard to detect. The protein measurements are from mouse cortex. The paper calls the half-life a lifetime. The switch is an illustration. How human brains maintain long-term memories is still under study." },
    { kind: "simplified", text: "Von Neumann gave one construction for self-reproduction. The edit in the picture changes only appearance and the dent leaves reproduction intact. Other things get passed on in real life too, such as a cell's existing components, the settings of some switches, and the misfolded protein in episode 5 that gets others to fold the same way." },
    { kind: "hypothesis", text: "Life as an activity that can sustain itself and be handed on is a view we're trying out. The artificial sacs are described in a preprint. The mechanical birds follow simple rules that tell us nothing about subjective experience. All three scenes from the future are fiction." },
    { kind: "simplified", text: "The result for the pot depends on the language, mutation rate and number of rounds in that experiment. The demon resets an equally likely binary record with no usable side information in an ideal isothermal process. Room temperature is taken as 300 kelvin." },
    { kind: "mainstream", text: "There were 5,019 brain sections, about 1.8 PB of raw images and a 1.4 PB reconstruction. The fly model's overall strength was calibrated using sugar input and the response of motor neuron MN9. It predicts firing. Some messages don't follow the wiring at all, such as the peptides that neurons release into their surroundings." },
    { kind: "debated", text: "The survey figures are for a teletransporter using new matter. Replacing the brain with a digital simulation was a separate question. Neither settles whether first-person experience continues." },
    { kind: "simplified", text: "Ray described the first night in a personal account. The lineages of 80 and 45 instructions appear in his later paper. The materials, lottery and tests for the singers are invented. They don't predict the future of machines. Of the 37 mitochondrial genes, 13 code for proteins, 22 for transfer RNAs and two for ribosomal RNAs." },
    { kind: "estimate", text: "Nerve speeds are for the fastest fibres. Travel time is estimated from leg length. The interstellar exchange assumes fixed distances and negligible processing time. The hopes on the ruler have no deadlines. The outlook for land plants varies by model. A few stars may form even after the main era of stars." },
    { kind: "hypothesis", text: "Dyson gave an example under the assumptions of his model. At today's nominal solar luminosity his energy figure comes to about four hours, the same order of magnitude as his eight. A temperature floor from the horizon assumes lasting domination by a positive cosmological constant. Present observations can't settle the number of future thoughts." },
    { kind: "mainstream", text: "KJ had different variants in his two copies of CPS1. The medicine targeted one of them. The paper followed one patient over the first few weeks and cannot establish long-term effects." },
  ],
  sources: [
    "Shatilovich A et al. (2023). A novel nematode species from the Siberian permafrost shares adaptive mechanisms for cryptobiotic survival with <i>C. elegans</i> dauer larva. <i>PLOS Genetics</i> 19:e1010798, Fig. 1 & S1 Text. (<a href=\"https://doi.org/10.1371/journal.pgen.1010798\">Permafrost, dates and descendants</a>)",
    "Bhardwaj RD et al. (2006). Neocortical neurogenesis in humans is restricted to development. <i>PNAS</i> 103:12564–12568. (<a href=\"https://doi.org/10.1073/pnas.0605177103\">Age of human neocortical neurons</a>)",
    "Fornasiero EF et al. (2018). Precisely measured protein lifetimes in the mouse brain reveal differences across tissues and subcellular fractions. <i>Nature Communications</i> 9:4230, Fig. 2. (<a href=\"https://doi.org/10.1038/s41467-018-06519-0\">Protein turnover in mouse cortex</a>)",
    "Von Neumann J (1951). The general and logical theory of automata. In Jeffress LA (ed.), <i>Cerebral Mechanisms in Behavior</i>, 1–41. Wiley. (<a href=\"https://www.cs.jhu.edu/~basu/Papers/VonNeumann1951.pdf\">The 1948 lecture and two uses of a description</a>)",
    "Watson JD & Crick FHC (1953). Molecular structure of nucleic acids. <i>Nature</i> 171:737–738. (<a href=\"https://doi.org/10.1038/171737a0\">The double helix</a>)",
    "Gaut NJ et al. (2026). A chemically defined synthetic cell capable of growth and replication. <i>bioRxiv</i>, preprint. (<a href=\"https://doi.org/10.64898/2026.07.01.735724\">Dependence on a supply of ribosomes</a>)",
    "Agüera y Arcas B et al. (2024). Computational life: How well-formed, self-replicating programs emerge from simple interaction. <i>arXiv</i> 2406.19108, Figs 1–3 & 5. (<a href=\"https://arxiv.org/html/2406.19108v2#S2.F5\">Experiments with random programs</a>)",
    "Bennett CH (1982). The thermodynamics of computation. <i>International Journal of Theoretical Physics</i> 21:905–940. (<a href=\"https://doi.org/10.1007/BF02084158\">The demon’s bill</a>)",
    "Bérut A et al. (2012). Experimental verification of Landauer’s principle linking information and thermodynamics. <i>Nature</i> 483:187–189. (<a href=\"https://doi.org/10.1038/nature10872\">A one-bit memory made with a bead</a>)",
    "Shapson-Coe A et al. (2024). A petavoxel fragment of human cerebral cortex reconstructed at nanoscale resolution. <i>Science</i> 384:eadk4858. (<a href=\"https://doi.org/10.1126/science.adk4858\">Sections and reconstruction size</a>)",
    "Shiu PK et al. (2024). A <i>Drosophila</i> computational brain model reveals sensorimotor processing. <i>Nature</i> 634:210–219, Fig. 1 & Methods. (<a href=\"https://doi.org/10.1038/s41586-024-07763-9\">Proboscis extension, calibration and shuffled weights</a>)",
    "Ripoll-Sánchez L et al. (2023). The neuropeptidergic connectome of <i>C. elegans</i>. <i>Neuron</i> 111:3570–3589. (<a href=\"https://doi.org/10.1016/j.neuron.2023.09.043\">Signalling beyond the wiring diagram</a>)",
    "Bourget D & Chalmers DJ (2023). Philosophers on philosophy: The 2020 PhilPapers survey. <i>Philosophers’ Imprint</i> 23, Tables 1–2. (<a href=\"https://journals.publishing.umich.edu/phimp/article/id/2109/\">Teleportation and personal identity</a>)",
    "Ray TS (1991). An approach to the synthesis of life. In Langton CG et al. (eds.), <i>Artificial Life II</i>, 371–408. Addison-Wesley. (<a href=\"https://tomray.me/pubs/alife2/Ray1991AnApproachToTheSynthesisOfLife.pdf\">The 80- and 45-instruction lineages</a>)",
    "Ray TS. How I created life in a virtual universe. (<a href=\"https://tomray.me/pubs/nathist/\">An account of the first night</a>)",
    "Anderson S et al. (1981). Sequence and organization of the human mitochondrial genome. <i>Nature</i> 290:457–465. (<a href=\"https://doi.org/10.1038/290457a0\">The 37 genes</a>)",
    "More HL et al. (2010). Scaling of sensorimotor control in terrestrial mammals. <i>Proceedings of the Royal Society B</i> 277:3563–3568. (<a href=\"https://doi.org/10.1098/rspb.2010.0898\">Nerve conduction in elephants and shrews</a>)",
    "Severinghaus JP et al. (1994). Oxygen loss in Biosphere 2. <i>Eos</i> 75:33–37. (<a href=\"https://doi.org/10.1029/94EO00285\">Where the oxygen went</a>)",
    "NASA. What is a light-year? (<a href=\"https://science.nasa.gov/exoplanets/what-is-a-light-year/\">Distances and light travel times</a>)",
    "Graham RJ et al. (2024). Substantial extension of the lifetime of the terrestrial biosphere. <i>Planetary Science Journal</i> 5:255. (<a href=\"https://doi.org/10.3847/psj/ad7856\">Prospects for land plants</a>)",
    "Adams FC & Laughlin G (1997). A dying universe: The long term fate and evolution of astrophysical objects. <i>Reviews of Modern Physics</i> 69:337–372. (<a href=\"https://doi.org/10.1103/RevModPhys.69.337\">The era of stars</a>)",
    "Dyson FJ (1979). Time without end: Physics and biology in an open universe. <i>Reviews of Modern Physics</i> 51:447–460, p. 456, eq. 85. (<a href=\"https://doi.org/10.1103/RevModPhys.51.447\">Hibernation and the energy budget</a>)",
    "Riess AG et al. (1998). Observational evidence from supernovae for an accelerating universe and a cosmological constant. <i>Astronomical Journal</i> 116:1009–1038. (<a href=\"https://doi.org/10.1086/300499\">Accelerating expansion</a>)",
    "Krauss LM & Starkman GD (2000). Life, the universe, and nothing: Life and death in an ever-expanding universe. <i>Astrophysical Journal</i> 531:22–30. (<a href=\"https://arxiv.org/abs/astro-ph/9902189\">The horizon and the temperature floor</a>)",
    "Musunuru K et al. (2025). Patient-specific in vivo gene editing to treat a rare genetic disease. <i>New England Journal of Medicine</i> 392:2235–2243. (<a href=\"https://doi.org/10.1056/NEJMoa2504747\">KJ’s treatment</a>)",
  ],
};
