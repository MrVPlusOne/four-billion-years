import type { Episode } from "./types";
import { markup } from "./markup";
import "./ep14.css";

const { bet, paper, sim, story, t } = markup("en");

export const ep14En: Episode = {
  number: 14,
  title: "The Next Four Billion Years",
  subtitle: "Is life a thing or something that happens?",
  minutes: 50,

  opening: {
    title: "A worm in the ice",
    html: `
<p>At the end of episode 13 we left a question hanging. Where does the thread go from here?</p>
<p>Before we guess how far it can go, there's something we ought to know. What has to go with it? Suppose you had to get a worm to a date 46,000 years from now. What would you pack?</p>
<p>Let's go back 46,000 years first, and take a look at a worm.</p>
<p>In the summer of 2002, on a riverbank in north-eastern Siberia, researchers found an old burrow in the frozen earth. It lay about forty metres below ground, high above the Kolyma River. A radiocarbon date on bits of plants in the burrow put them at roughly 46,000 years old. Mammoths still walked those banks then.</p>
<p>The team took a piece of the frozen earth back to the lab. Inside were tiny nematodes, less than a millimetre long.</p>
${bet(
  "permafrost",
  "What did the researchers see under the microscope after the soil thawed?",
  [
    { label: "Perfectly recognisable worms, quite still", reply: "Permafrost can preserve skin and fur for thousands of years. The shape of a worm seems a fair bet." },
    { label: "A little movement, but no second generation", reply: "There's a long way from a twitch to getting all the parts of a body to work together." },
    { label: "A worm that moved about and went on to have young", reply: "You called it." },
  ],
  `<p>It moved. Its descendants went on for more than a hundred generations in the lab.</p>
<p>Two details are worth picking out of ${paper("the report", "10.1371/journal.pgen.1010798", "Shatilovich et al., PLOS Genetics 2023")}. The date comes from plants in the same burrow. The ground there had stayed frozen, which is why the team thinks the worm had been there just as long.</p>
<p>And nobody stood watch over those 46,000 years with an energy meter. What we do know is that some tiny animals can enter a state called ${t("cryptobiosis", "A state an organism can enter in harsh conditions. Signs of life dwindle below the limits of detection, yet activity can resume when conditions improve.")}, in which even their metabolism falls below the limits of detection.</p>
<p>Point to the wriggling worm and you'd say, of course it's alive. Now wind the film back to before the thaw. Where did it keep its life all those years?</p>
<p>Remember the battery in the membrane in episode 3? When protons leak back in, the pumps have to spend energy sending them out again. If even the leaks almost stop, that particular bill dwindles to almost nothing. The hard part is keeping the pumps in working order for the thaw.</p>`,
)}
<p>Your turn to look after the worm. I've left you two drawers.</p>
<p>In the first I've saved every atom of the worm, neatly sorted, carbon in one compartment, oxygen in another. You can count them. In the second there's just a sheet of paper with the worm's entire DNA sequence on it. Every letter is right.</p>
<p>You pull the drawers open 46,000 years later. Which one has a worm in it?</p>`,
  },

  acts: [
    {
      title: "Two drawers",
      html: `
<p>I doubt the drawerful of atoms got many votes. Take a watch to pieces and put the cogs on a tray. Every part is there. The watch has stopped.</p>
<p>I'd like to try that the other way round. Keep the watch running. Replace a cog today, a hand tomorrow. In the end even the case has been replaced. Is it still the watch that's kept you company all these years?</p>
<p>There's a particularly good place to ask that question in your own body.</p>
<p>Most of the neurons in your cerebral cortex have been there since around the time you were born. If you can still hum a few bars of the first song you ever learnt, chances are some of the very same cells are at work today.</p>
<p>Now go down a size. Some proteins in those cells act as little gates that let a signal through. Others deliver supplies to the gates. It's hard to keep track of individual parts in a human brain, so a team went looking in the cerebral cortex of mice.</p>
${bet(
  "parts",
  "Pick one kind of protein and follow the molecules on duty today until half of them have been replaced. How long was the wait for most of the kinds the team measured?",
  [
    { label: "A few days to a fortnight", reply: "You called it." },
    { label: "Two or three months", reply: "With sturdy parts you might get away with a service every few months. Some do last that long." },
    { label: "Over a year", reply: "A cell can last for ages. Perhaps its parts are much the same age as the cell. A few really are that durable." },
  ],
  `<p>For most, three to thirteen days. In ${paper("the mouse study", "10.1038/s41467-018-06519-0", "Fornasiero et al., Nature Communications 2018")}, the time it took to replace half the molecules averaged about eleven days across the different proteins. For some it ran to hundreds of days.</p>
<p>How can a cell remember yesterday when it's had so many parts replaced? Let's spare it the trouble of remembering a whole song for now. In episode 6 there was a cell that needed to remember just one thing. Was a switch on or off?</p>
<p>Remember the two proteins that kept getting in each other's way? Say we have lots of A and very little B. A keeps the switch for making B firmly off. That leaves hardly any B to turn off the supply of A. So before the last of the old A molecules have been dismantled, fresh ones are arriving.</p>
<p>Come back a few shifts later. All the staff have changed and it's still mostly A, hardly any B. Keeping a tune in a human brain for decades is a much harder puzzle, much of it unsolved. But already there's a striking difference between the cell and the tray of cogs.</p>`,
)}
<p>The cogs are waiting for a watchmaker. In a living cell, the parts are busy replacing worn-out parts while the whole thing is still running.</p>
<p>What about the other drawer? At least that sheet of paper tells us how to make new parts. Try reading a bit of it in a cell that's open for business.</p>
<p>Take a passage that gives directions for making a protein. As we saw in episode 4, a machine has to copy the passage into messenger RNA. Then a ribosome travels along the copy, joining amino acids together.</p>
<p>Now take away all that machinery and leave just the DNA. Suppose it tells you everything about making ribosomes. Who'll make the first one?</p>
<p>Each drawer is missing something. In the first we kept the materials and lost the way the parts fitted together. In the second we kept the instructions and lost the workshop that could put them to use.</p>
<p><strong>In a living cell, the parts that do the work also keep the whole outfit in working order.</strong> Seen that way, life looks more like a job passed from one shift to the next. In a pinch, work can come almost to a standstill. The trick is to keep everything you'll need to start up again.</p>
<p>Here's something I'd love to see someone pull off. Could we start with materials that have never been alive and get a little workshop going that makes even its own reading equipment, generation after generation? In a 2026 report still awaiting peer review, a team described tiny sacs they'd made that could grow and divide. Look down the list of deliveries. Ribosomes were still coming in from outside.</p>
<p>Your own first workshop came ready supplied. When you were a single fertilised egg, the egg already had ribosomes in it. So did the egg your mother started out as.</p>
<p>To replace one part you've got the rest of the workshop to help. Now try making a second workshop out of the first. You'll have to send along the knack of replacing parts, too. How do you do that?</p>`,
    },
    {
      title: "A second factory",
      html: `
<p>In the autumn of 1948, the mathematician John von Neumann set his audience a puzzle. Give a machine all the parts it needs. How can it build another machine just like itself?</p>
<p>Think of a car factory. We know how to get a car to roll off the end of the line. Von Neumann wanted a second car factory to roll off, complete with an assembly line of its own. And that one had to be able to turn out a third.</p>
<p>Deliver a vanload of plans to the new site and somebody still has to build the factory. All right, put up the building and install all the equipment. What if you take the plans home with you? When the time comes to build the third factory, they'll be after you to get them back.</p>
<p>Here the factory is a little machine and the plans are on a ribbon. One symbol midway along the ribbon specifies the badge on the front of the new machine.</p>
${sim("tape-machine", "Change a mark on the ribbon, or put a dent in the machine. Follow each change for three generations.")}
<p>Here's my favourite bit. Somewhere on that ribbon are the directions for making the copier itself. When the copier comes to the bit about itself, it can copy straight past without understanding a word.</p>
<p><strong>You need two ways to use the very same instructions. Read them for meaning to build a machine. Ignore the meaning to make a copy.</strong></p>
<p>The double helix was still about five years away. Starting with a puzzle about machines, von Neumann had come remarkably close to two pictures in episode 4. In one, the strands of DNA pull apart and each gets a new partner. In the other, a gene is copied into a short strip of messenger RNA. A ribosome runs along it, reading the letters into a string of amino acids.</p>
<p>A dividing cell can do something rather different from our car factory. It can share out the parts it already has between the two new cells. The instructions get copied and the workshop equipment gets divided up. Every generation sidesteps the problem of who'll make the first ribosome.</p>
<p>It's worth keeping two questions apart. To see a body keeping itself going, look at the creature in front of you. To see a way of life handed on, look along a family tree. A mule usually has no offspring. It's very much alive.</p>
<p>Look again at the little machines. Why does it matter whether you change a mark on the ribbon or dent the case?</p>
<p>The builder reads the ribbon. Nobody goes round the old machine measuring the dents. Put a triangle in the instructions and you can get triangles for generations. Hammer the same shape into the case and it stays with that one machine.</p>
<p>Much of what we do leaves a mark on one particular body. You've practised the violin for ten years. Your little finger lands in exactly the right place on the string. Practice has altered connections between neurons so you can find the note again tomorrow. But the DNA you pass to a child comes by way of an egg or a sperm.</p>
<p>There's a step missing between hitting the right note and handing on that DNA. Nobody comes round to measure the fine adjustments to your wiring, spell them out in letters and add them to the egg or sperm. When it's your child's turn to learn, there's that awful squeak again.</p>
<p>The gap has some interesting crossings. The misshapen protein in episode 5 could get others to copy its very shape. Some of the switches in episode 6 can pass on their settings when a cell divides. Further back still, early RNA may have both carried instructions and done some of the work itself.</p>
<p>The same division of labour helps with a puzzle from episode 12. If genes can last so long, why don't the bodies that carry them last as long?</p>
<p>If there were only one machine in the world and you wanted to keep something in it for ever, you'd have to go on fixing that machine for ever. What if you've already put a copy in the next machine? The old one can break down and the copy will still be there.</p>
<p>That much tells us how a long-lived gene can travel in a body that grows old. To see why bodies actually do age, we still have to price the repairs.</p>
<p>Suppose a particular gift for running repairs uses up food from childhood onwards but only comes in handy in deep old age. Many who carry it might pay for it early on by raising one fewer child. Only the few who live long enough will have the chance to use it to look after extra descendants later. The gene that keeps the body going longer needn't be the one that spreads furthest.</p>
<p>Back to that squeak. If the change you made to the machine never got onto the ribbon, is there really no way to pass it on?</p>
<p>You take your child's hand and move one finger a little way sideways. When the note comes right, the trick has gone from one hand to another. And once people learnt to write music down, even a child you'd never meet, hundreds of years later, could play a tune you wrote.</p>
<p>There's still one thing everyone who gets a copy of the score has to earn for themselves. That pair of hands with ten years of practice in them.</p>
<p>Could you write a score that took the skill of the hands along with it?</p>`,
    },
    {
      title: "The pot",
      html: `
<p>Let's see just what gets through when we copy a score.</p>
<p>Write an A in pencil. Have a hundred people copy it in turn, each from the last person's copy. Ask them to trace every wobble, every change in the thickness of the line, and the drawing will wander. Ask them just to copy the letter, and your lopsided A might come out as neat as print on the hundredth sheet.</p>
<p>That's the beauty of writing in separate letters. A small blemish can disappear in a single copy. And the price? Suppose the thing you wanted to keep was the way your grandmother flicked her pencil upwards at the end of that A.</p>
<p>Now put notes on the page. Give ten violinists the same score and they'll all start on the same note. You might hear ten quite different ways of playing it. To keep one player's particular touch, you might take along a recording.</p>
<p>I'd like to take along something else he can do. Say you sing to him and, on a whim, take the last note up a little. He hears you and shifts his answering phrase up to match. That performance was never on the record.</p>
<p>This time, try writing down how to answer. For instance, start on the last note you heard, then sing the four notes written on the page. Write the rules as instructions a machine can follow and you have a little program. Put it in another suitable computer and that one can join in too.</p>
<p>But I wrote those few instructions myself. Who could write down, one by one, all the things a violinist picks up in ten years of practice?</p>
<p>Let the computer practise. Say we play it a collection of duets. We leave out the second voice and ask the computer to guess the note it comes in on. Then we let it hear the missing voice. Each time it tries, it uses the size and direction of its error to make small adjustments to the numbers that govern its guesses.</p>
<p>Copy the program and put those numbers back to their starting values, and all that practice goes to waste. Copy the adjusted numbers too, and another suitable computer starts work with the benefit of the first one's practice.</p>
<p>See where the two pupils differ? Your little finger finds the right spot on the string, but the knack never finds its way back into the DNA you pass on. Some of the computer's knack lives in the very string of numbers you can copy.</p>
<p>So far you're still the one pressing Copy.</p>
<p>Take your hand off the mouse. If a program can read and copy symbols, could we leave that job to it too? Could we even get away without writing the first program that copies itself?</p>
<p>We're back at the beginning of episode 1. We slipped something into that first soup that could already make copies. Leave the singing aside for a moment. Could a pot of gibberish get as far as the step we took for granted?</p>
<p>In 2024 some researchers tried starting with gibberish. Their pot was inside a computer. They filled it with more than 130,000 strips of random writing. Each strip had 64 spaces, each holding one ${t("byte", "A little unit of computer storage. Here each byte holds one of 256 possible symbols.")}.</p>
<p>First decide which marks count as instructions. Move along one place, say, or copy the symbol here over to there. Pick two strips at random, join them end to end and run them as a program. Split them down the middle and throw them back in. Any edits the program made to the writing stay put. Every so often a symbol changes at random, too.</p>
<p>There's no judge. You don't get a single point for being able to copy yourself.</p>
${bet(
  "soup",
  "The team started a thousand pots and stirred each for 16,000 rounds. In how many pots did programs appear that could copy themselves and spread reliably?",
  [
    { label: "None", reply: "It's a long way from accidentally copying one letter to getting a whole set of moves right." },
    { label: "About 400", reply: "You called it." },
    { label: "One or two", reply: "If the whole program had to be right from the very outset, even one in a thousand might sound optimistic." },
    { label: "Almost all of them", reply: "That's a lot of chances for a lucky break. But a lucky sequence can get overwritten almost as soon as it forms." },
  ],
  `<p>About four hundred. Often, for a while, there was little to see. Then the whole pot would change character.</p>
${sim("byte-soup", "See how much difference one mark can make. A triangle copies a mark, a circle moves the reading and writing pointers one space on, a square goes back to the start, and every other mark is skipped. These 32 little strips have five marks each and only three kinds of instruction. Their positions don't matter. This illustrates the idea, without replaying the thousand trials.")}
<p>In the pool in episode 1, when you asked for a copy, the pool made one for the little dot. Here the computer just keeps reading instructions. Which part of one strip gets rewritten, and what gets written there, depends on the marks on the two strips picked out of the pot.</p>
<p>Once a strip can turn another into its likeness, there's an extra copy that can do the same job next round. Sometimes a change to the writing gets passed on as well. Some versions manage to copy themselves with all sorts of partners. Others are fussy. With only so much room, it takes just a few rounds for some families to grow larger than others.</p>
<p>Don't bet on forty per cent for another planet. The people who made this pot even supplied a ready-made instruction for copying one symbol. We still don't know what counted as a symbol in the first soup on Earth.</p>`,
)}
<p>Even if a great branching family tree did appear on the screen, I'd still have a doubt. A hurricane can grow and grow inside the computer at the weather office. Why hasn't that branch outside your window moved an inch? Which of the things that happen inside a computer count?</p>
<p>It depends on the job. To bend a branch, the wind has to push some air against it. However big the number that stands for wind speed gets inside the computer, the branch never feels that push.</p>
<p>Now ask the computer to join in a duet. You change a note on the spur of the moment. The program hears it, works out an answer and plays it through a speaker. You hear the answer and change your next phrase. That program really did sing with you.</p>
<p>What would count as evolution? Let's have a look at the family tree. Did one strip really rewrite another and pass something on to it? Did inherited differences affect how many copies the different families left? You could play a film of little dots multiplying a hundred times without one dot on the screen ever making another.</p>
<p><strong>To catch natural selection at work, look for an inherited difference that gives one family a better chance of leaving descendants.</strong> You can do that with molecules. You can also do it with marks in computer memory.</p>
<p>I'd hold off on declaring a pot of programs alive, though. Before that little workshop of ours could pass on its way of life, it had another job to do.</p>
<p>Somebody has to keep the body going here and now. A feast cooked up inside a computer won't feed the computer. That runs on real electricity.</p>`,
    },
    {
      title: "One bit of memory",
      html: `
<p>Put the pot on a spaceship and hook it up to a battery. Every round, the machine has to read a string of symbols, remember what it's just read and decide what to do next. If we make it thrifty enough, could it go on computing for ever on one battery?</p>
<p>Pick the tiniest job you can find in a calculation. Just two possibilities. Find out which one you've got and act on it. You needn't even do a sum.</p>
<p>James Clerk Maxwell once dreamt up just the job for a machine like that.</p>
<p>Imagine a box with a partition down the middle and gas at the same temperature on both sides. The molecules aren't running in formation. Some are quick, some slow. It's much the same mix of speeds on either side.</p>
<p>Set a quick-witted little demon to guard a door in the partition. From the left it lets only fast molecules through to the right. From the right it lets only slow ones through to the left. In time the right side has more fast molecules and the left more slow ones. The right side gets hot and the left gets cool.</p>
<p>Now we've got a temperature difference. Slip a little engine between the two sides. As heat flows from the hot side to the cool one we can get a wheel to turn and generate a little electricity. When the temperatures even out, have the demon sort the gas again.</p>
<p>If the demon works for free, every bit of electricity we get is ours to keep. All it needed to know was whether a molecule was fast or slow. A moment ago we were asking how much electricity it takes to handle information. How did we end up making electricity out of information?</p>
${bet(
  "demon-bill",
  "Give the demon one slot of memory, just enough for ‘fast’ or ‘slow’. It has to use it over and over. Even with the cleverest possible machinery, which step has to give off heat?",
  [
    { label: "Finding out how fast the molecule is going", reply: "Shining a light on it would certainly cost something. But what if the molecule itself nudged a featherweight pointer?" },
    { label: "Returning the slot to blank whatever it held", reply: "You called it." },
    { label: "Opening and shutting the door", reply: "We have to push on a door. Imagine a frictionless one that gives you back your effort as it swings shut." },
  ],
  `<p>Returning it to blank, whatever it held. We're assuming fast and slow are equally likely, and there's no other clue the demon can use to recover what used to be in that slot.</p>
${sim("demon", "Follow one molecule at a time. When the second one comes along, watch the demon's one slot of memory.")}
<p>The catch is ‘whatever it held’. Two possibilities go in and only one comes out. Try running the film backwards. From that blank how would you know whether to go back to fast or slow?</p>
<p>The demon could move the old record to another page. Now the film can run backwards, but the book keeps getting thicker. If it can't use another page either, that little distinction has to go out into the surroundings, lost among the countless jostling motions of molecules. For the surroundings to take on that extra disorder they have to take in, on average, at least a little heat.</p>
<p>That's Landauer's principle. At room temperature the minimum for erasing one such bit is about 3 × 10<sup>−21</sup> joules. ${paper("A team measured it with a tiny bead", "10.1038/nature10872", "Bérut et al., Nature 2012")}, left for zero, right for one. Erase slowly enough and you can get close to the limit.</p>
<p>Would the electricity pay the bill? Knowing one bit about the molecules lets the demon sort them. There's an upper limit to the work you can extract from a gas at a uniform temperature using just that bit of information. In the ideal case it comes to exactly the minimum cost of erasing the bit.</p>
<p>Notice the difference between flipping a switch and setting it to Off regardless. After a flip, if it's on, it must have been off. Flip it again and you're back where you started. Only the second job wipes out the distinction between the two starting positions.</p>
<details class="story"><summary>How close do real machines come to that price?</summary>
<p>Use the minimum cost of erasing a bit at room temperature as a tiny measuring stick. Say a switch on a chip uses 10<sup>−15</sup> joules each time it flips. That measures about 350,000 sticks. That's just to give you a sense of scale. The flip itself needn't erase a bit.</p>
<p>A ribosome adding an amino acid to a protein has a different job. Imagine twenty kinds of amino acid, all equally common. Any of the twenty might have gone into that spot. Now one particular kind is specified. A single yes or no won't tell you which.</p>
<p>Four yes-or-no answers can distinguish sixteen possibilities. Five can distinguish thirty-two. Picking one of twenty takes between four and five bits of information. In one estimate, adding a single amino acid costs about 26 times the minimum for that many bits. The jobs are different. Dividing one multiple by the other won't tell you which machine is better.</p>
</details>`,
)}
<p>Count the box, the door and the demon. By the time everything is back where it started, the electricity you've made will at best cover the cost of the round. With real equipment you'll come out behind. The demon won't keep the spaceship's battery charged.</p>
<p>Back on the ship we've learnt something about our luggage. <strong>To send a skill on a long journey, allow for the body that keeps it going as well as the symbols that carry it.</strong> Even to record ‘fast’, something physical has to change. How hot does it get? Can it be used again? Who looks after it?</p>
<p>Now choose a singer for the ship. A live bird or a computer that has learnt to sing in reply? Let's pack for both.</p>
<table class="life-compare">
  <thead><tr><th scope="col">Pack for</th><th scope="col">Songbird</th><th scope="col">Computer</th></tr></thead>
  <tbody>
    <tr><th scope="row">Singing</th><td>Food, water and air</td><td>Power, chips and a speaker</td></tr>
    <tr><th scope="row">Repairs</th><td>The bird can replace many of its own parts</td><td>Spare chips, then a factory when the spares run out</td></tr>
    <tr><th scope="row">One more singer</th><td>Some songs have to be learnt from older birds</td><td>A copy of the program and the numbers it learnt, plus another computer</td></tr>
  </tbody>
</table>
<p>Which load is lighter depends on how long you're going for and what you can pick up on the way. With the computer, you save a second round of practice. More precisely, you can take along some of what the first round taught it.</p>
<p>Some. There's a difference between knowing how to sing an answer and being able to pick up yesterday's song where you left off. For the second job there's another item to pack.</p>
<p>Suppose the other computer is waiting for you. Do you know which file you still need to copy?</p>`,
    },
    {
      title: "Where did we leave off?",
      html: `
<p>Let's make our singer very small. So small there's room in its memory for just one note.</p>
<p>Here's a mechanical bird. Sing half a tune to it and it remembers your last note, ready to start its answer there. Yesterday you finished on the middle note. This morning we make two copies of the bird, yesterday's memory and all.</p>
${sim("fork", "Choose a new ending for A alone. See where each bird starts its reply. You can listen, too.")}
<p>In case you didn't try it, let's do one together. Both A and B remember the middle note. This afternoon you sing a low note to A alone. Ask the birds to sing on. A starts low. B still starts in the middle.</p>
<p>If you've ever backed up a file, this may sound familiar. You save a copy of a draft before leaving home in the morning, write half a page in the afternoon and lose the computer in the evening. Your backup is in perfect order. It can't get you back that half-page.</p>
<p>B is your morning backup. Make another bird from B and it will have the knack of answering you. There'll be no trace of the low note you sang to A this afternoon.</p>
<p>So we need separate entries on the packing list.</p>
<p>To hear yesterday's song again, take a recording. To have a partner for a new song tomorrow, take the rules for answering. To pick up in the middle of yesterday's song, you'll also need to take along where you got to.</p>
<p><strong>Give two singers the same skill and different histories, and you can get two different answers.</strong></p>
<p>With a bird that remembers one note you can lift the lid and see exactly what to copy. How about you? Where have you put the line of music you learnt yesterday?</p>
<p>Remember the bell in episode 11? Long after the ringing stopped and the electrical signals had run their course, some of the junctions between neurons were passing signals on more strongly than before. Experience can leave a mark there. If we wanted to copy an experience, could we start with those junctions?</p>
<p>Remember that ${paper("speck of human brain", "10.1126/science.adk4858", "Shapson-Coe et al., Science 2024")} in episode 11? About a cubic millimetre. It would sit on your fingernail with room to spare. Researchers cut it into over five thousand slices, photographed them and traced the fine threads broken at each cut back to their partners. The reconstruction alone came to about 1.4 petabytes. That's enough to fill 1,400 one-terabyte drives.</p>
<p>There are two difficulties here. One we can see already. To make the map we had to cut up the very thing we wanted to keep. The other only comes to light once we have the map.</p>
<p>Suppose I gave you a complete wiring diagram for free, never mind how I got it. If you sent signals along the wires, could you reproduce even one little trick the animal could do?</p>
<p>We haven't mapped a whole human brain yet. Let's turn to an animal whose brain we have mapped. The fruit fly.</p>
<p>When sugar touches a fly's mouth, certain neurons there start firing. A few bends down the road, a pair of motor neurons that help lift the mouthparts fire too. Watch through a magnifying glass and you can see the little creature put out its proboscis.</p>
<p>In 2024 researchers took the wiring diagram and gave the neurons in a computer model a few simple rules. Whether one gives the next a push or holds it back depends on the chemical messenger it uses. More contacts between the two mean a stronger push or pull. One number still needed setting. How much muscle does a single contact have?</p>
<p>They used the lifting of the mouthparts to set it. They drove the sugar-sensitive neurons at a hundred impulses a second and adjusted the strength of the whole network. At that setting the particular motor neuron they were watching fired every time.</p>
<p>If you suspect they set the dial with one eye on the answer, good. Watching that neuron fire doesn't tell us whether the wiring diagram mattered. Perhaps turning the strength up that far would do the trick no matter which connection got which strength.</p>
<p>There's a way to tell. Think of moving a team of people around. There are just as many strong people, but now they're pushing on different doors.</p>
${bet(
  "sugar-fly",
  "Shuffle the strengths of the connections at random, keeping just as many strong and weak ones overall. In a hundred trials, how often did the same sugar signal still get that motor neuron to fire?",
  [
    { label: "Once", reply: "You called it." },
    { label: "About fifty times", reply: "Some paths get lucky and others lose out. If there were only one hurdle to clear, that would be a tempting bet." },
    { label: "Almost every time", reply: "There's just as much push in the network as before, and someone has just gone to the trouble of tuning it." },
  ],
  `<p>${paper("Just once", "10.1038/s41586-024-07763-9", "Shiu et al., Nature 2024")}. Think of a row of doors. A helping hand at each one and you can walk all the way through. Move a few of those hands to other corridors and you can get stuck halfway, with just as much help in the building.</p>
<p>In the original network several other motor neurons involved in feeding responded too. The model even pointed to some interesting side paths to check in living flies. The computer didn't grow a mouth. What fired was a simulated neuron.</p>`,
)}
<p>That comparison asks how much the wiring helps us reproduce one little trick. Whatever you bet, there's something the model was never asked. Does it remember yesterday? Which scent was in the air when the fly found sugar, and which scent will it follow today?</p>
<p>Would a finer wiring diagram settle it? Some messages never went down a wire at all.</p>
<p>Take the familiar laboratory nematode <i>C. elegans</i>. An adult hermaphrodite has just 302 neurons in its entire body. Neurons release little chains called peptides into their surroundings, each a few to a few dozen amino acids long. Cells with the right receivers can pick up the message even when there's no wire between them on the map.</p>
<p>Must we record the position of every molecule, then? Think of the watch we've been fitting with new parts. I'd like to find out which bits we can swap with impunity and which will change the very next note.</p>
<p>Here's a way to tell. Try it on the mechanical birds first. Give one a memory for the last note. Give the other a fixed score that always starts on the middle note. Play them yesterday's recording, which happens to end in the middle, and both come in perfectly. End on a low note today and you've told them apart.</p>
<p>You could try the same trick with two people who've been singing together for ten years. There's a word he sometimes lingers over. When does she wait for him and when does she come straight in? Say there are two explanations that fit every recording so far. One has her going by the rhythm of this phrase alone. The other has her remembering what they agreed at the last rehearsal as well.</p>
<p>Let them agree on a new pause. Have them sing again tomorrow. If he sings the lead-in exactly as before and she comes in at the new time they agreed on, you can't predict her entrance from his phrase alone. Put the agreement back into your account and try it on the next song.</p>
<p>I'd love to see how far we could get this way, finding out bit by bit what you have to keep if someone is to sing just as they used to. Perhaps one day we'll get every pause right.</p>
<p>Will we be able to say we've got yesterday's singer back?</p>`,
    },
    {
      title: "One ticket",
      html: `
<p>There's a rather convenient feature of the test we just devised. You get to sit in the audience. All you have to do is listen for the next note.</p>
<p>Change seats. It's you up on stage. When your eyes open tomorrow morning, will it still be you who gets to live the rest of your life?</p>
<p>Suppose one day we can rebuild you a long way from here. The person at the other end even remembers what you were thinking of choosing as you read this sentence. Once the transfer is complete, the person at this end vanishes. Would you get into the machine?</p>
<p>In 2020 a survey asked philosophers much the same question. If the person at the far end is built of new matter, does the traveller survive? About 35% said yes or leant that way. About 40% said no or leant that way. I find it rather comforting to see how much company there is for an uneasy mind.</p>
<p>Let's change one thing about the machine. When you arrive at the other end, you stay here too.</p>
<p>Think of a secret from childhood that you've never told a soul. Both people can tell you what it was. If that memory is enough to pick you out, how did we come up with two of you?</p>
<p>Suppose you've bought a ticket to Saturn, but you're still torn about leaving your family on Earth. There are two of you at the boarding gate now. Who gets the ticket?</p>
<p><em>What follows is fiction. Two of her, in the year 2231.</em></p>
<p>Lin Wan had signed up for Saturn. Just before the ship was due to sail, her mother had a fall. Wan packed her bags between shifts at the hospital. In the end one Lin Wan left for Saturn and the other stayed behind.</p>
<p>On the day of the operation, still half under the anaesthetic, her mother began to hum the first song she'd taught Wan as a child. Halfway through, the words deserted her. The daughter at her bedside was about to help when her mother made up a line on the spot that set them both laughing.</p>
<p>Thirty years later the ship came home. The two Wans met on the quay. One had brought a little vial of ice from Saturn's rings. The other had brought a cup she'd made and fired herself. They tipped the ice into the cup and waited for it to melt.</p>
<p>‘At the end,’ asked the one who'd come home, ‘was Mum still singing that song?’</p>
<p>The one who'd stayed sang it for her. At the line from the hospital, for the first time in their lives, they missed each other's cue.</p>
<p>There was a counter on the quay where you could have two sets of memories put together. Whoever came out would remember where she'd picked up the ice and how the words of the song had come to be.</p>
<p>They went to have a look. The first box on the form said ‘Mother's name’. The second one said ‘Mother's name’ too. In the space below they were asked to choose a name for the child.</p>
<p>They left the form blank. The ice in the cup was nearly gone. ‘Sing it again,’ said the one who'd come home. ‘I haven't quite got that line.’</p>
<p><em>Let's leave them there.</em> A couple of boxes on a form can hardly settle who's who. But now our test from the audience has given us an awkward result.</p>
<p>Ask either of them, on the day the ship sailed, about Lin Wan's childhood. Both could tell you everything. Thirty years later one has to learn a line of a song from the other. Suppose we'd decided on sailing day that one of them was a spare copy. Where would we go now for a copy of those thirty years of hers?</p>
<p><strong>A score can be copied a thousand times. This performance happens just once.</strong></p>
<p>So far we've added just one singer. What if you could add another at a tap, as easily as copying a file?</p>
<p>You might make the hundredth copy in the blink of an eye. To keep all hundred singing at once, though, you'll need room for a hundred sets of memories and power for a hundred voices. When all the seats are taken, who gets to leave another copy?</p>`,
    },
    {
      title: "The first night",
      html: `
<p>Let's spare people that experiment. Give a set of computer programs a little space of their own. We can trace every last copy back to its parent.</p>
<p>Last time we filled the pot with gibberish and asked where the first program that could copy itself might come from. This time we'll put one in at the start. We want to know what it might turn into once it has descendants.</p>
<p>On 3 January 1990 the ecologist Thomas Ray set aside just such a patch in his computer. Into it went a program he'd written. Eighty instructions, enough to make a copy of itself. Occasionally a mistake crept in. When space ran out, some of the older residents had to go.</p>
<p>We know the ancestor, so we can follow the family tree from the root. By morning there were branches. Look at the paper Ray published later and there's a lineage down to just 45 instructions.</p>
${bet(
  "first-night",
  "What had the 45-instruction descendants lost?",
  [
    { label: "The part that finds a place for the offspring", reply: "If you could just move into the nearest available space, it would pay to skip the house hunting." },
    { label: "No skills at all. They'd just packed the writing tighter", reply: "Those eighty instructions were one man's first draft. You'd expect a few shortcuts to be possible." },
    { label: "The part that does the copying", reply: "You called it." },
  ],
  `<p>The very part that does the copying. Leave one on its own and it can't make a single descendant. Live next to a long program and it can borrow the neighbour's copying instructions. What it copies is itself.</p>
${sim("first-night", "Follow a long program and a short one. See how the 45-instruction version fares on its own and with a neighbour.")}
<p>Less to copy gives the short version an advantage. But the more room the short programs take up, the fewer neighbours there are to borrow from. In filling up the place, they've changed the conditions they'll face next round.</p>`,
)}
<p>The RNA in Sol Spiegelman's test tube in episode 1 got shorter and shorter, too. In that tube someone kept supplying the enzyme that did the copying. If you can get by without carrying something yourself, shedding it might let you leave more copies.</p>
<p>That's what worries me about our mechanical bird. There's a bit of it I particularly treasure that costs an extra piece of material every time it has a chick.</p>
<p>Its ears.</p>
<p>Let's build two new kinds of bird. One has a receiver so it can hear the lead singer's last note. The other saves on materials and sings from a score, always starting high. Both keep perfect time. If the lead singer always ends on a high note, can you tell who's listening?</p>
<p>I made up the pool below. Put six of each kind in it. Every family gets the same allowance of materials and the young are built just like their parent. There are twelve places in the next generation. You decide which chicks get a ticket for the draw.</p>
${sim("song-pond", "Change the last note to find out who's listening. See how many young each family can have and how the draw works. Try ‘Beat only’, then both ways of testing the answer.")}
<p>If keeping time is all that counts, every chick gets a ticket. On the same allowance a listener can make two chicks, a bird with a fixed score three. Two tickets in one family's hands, three in the other's. Who has the edge?</p>
<p>Now make the chicks earn a ticket by answering correctly. Each gets a separate call, high or low, chosen on the spot with equal chances. Both the listeners get tickets. The three who sing from the score need a high note to get in. Average over lots of such families and that's a ticket and a half per family.</p>
<p>Two against three has turned into two against one and a half. Any one draw can still go either way. The twenty other pools at the bottom of the picture each have their own draw. See which outcome turns up more often.</p>
<p>Now try something sneaky. Leave the rule exactly as it is. You still have to answer correctly to get in. Just let the lead singer get lazy and finish on the high note every time. All three chicks with the fixed score get tickets again.</p>
<p><strong>If the test is always the same song, even a rule that rewards correct answers can let the ability to listen slip away.</strong></p>
<p>A few thousand generations later the choir is still there and everyone is in tune. How would you find out if anyone was still listening?</p>`,
    },
    {
      title: "Who fixes the aerial?",
      html: `
<p>Set up two choirs of mechanical birds on opposite shores of a strait. On each shore there's a tower with a receiving aerial on top. Whichever side starts, the other sings the answering phrase.</p>
<p>They've followed an old score for thousands of years. Even the places where they take a breath sound exactly right. You're about to try our trick of asking the leader to change a note when you think of an easier test. Just unplug the receiver and see if the others still come in on cue.</p>
<p>You climb the tower and discover the wire broke years ago.</p>
<p>What's so unsettling about that? The song is there. The singers are there. They still sound wonderful together. But someone on this shore could come up with the most beautiful new tune the world has ever heard and it wouldn't change a single note on the other side.</p>
<p>Say every bird still has ears. There's another place for things to go wrong. A screw has come loose on the one aerial they all share. Tighten it and the whole choir can hear across the strait. But the bird that climbs the tower loses enough time to make one fewer chick.</p>
<p>Suppose families still draw for those twelve places. What about the family that stayed at home? They hear the song for free and get an extra ticket. Asking for the right answer might save the ears this time and still lose the aerial.</p>
<p>Change the rules once more. Scatter islands across the sea, each with a choir. When a new island rises above the water, pick a choir from among those that can answer a new tune from across the strait. It sends out a boat with singers and tower menders to start another choir. The original choir carries on singing at home.</p>
<p>One family is down a chick, but the whole choir might get an extra copy of itself out into the world. To tell whether the knack of fixing towers will last, you have to do the sums twice. Once for the families on each island and once for the islands themselves.</p>
<p>Which brings us back to an old question from episode 1. What's making copies of itself here? One bird? Or a whole outfit of birds, tower and the know-how to keep it in repair?</p>
<p>The cells in your body are an old example of two families becoming one.</p>
<p>In the great merger of episode 7, a bacterium took up residence in another cell. In time it became a mitochondrion. Today, the usual way for a copy of your mitochondrial DNA to get into the next generation is inside an egg. If it takes up so much room making copies of itself that it wrecks the egg, it's come to the end of the road.</p>
<p>Its ancestors were free-living bacteria. Today a mitochondrion depends on genes in the cell nucleus for many of its parts. In return many of our cells get most of the ATP that powers their work from mitochondria. Separate the partners and neither can carry on as before. Our island is starting to look a little like a body.</p>
<p>That tie alone is far from enough. Even in a body full of close relatives, one family of cells can start going all out to make more of itself. The safeguards in episode 12 that check DNA and get damaged cells to dismantle themselves are still hard at work.</p>
<p>So at least two things have to go right for a new creature to come of this partnership, one that can make a living and have young of its own. Can the partners be handed on as a set? And if one of them takes to making extra copies of itself at everyone else's expense, can anything hold it in check?</p>
<p>The partnership I'm most curious about over the next hundred years is within arm's reach. You write music on a computer. The computer relies on people for repairs. Have we already become part of a larger living thing together?</p>
<p>Start by drawing a line round the computer that writes music. Copy just its program and who gets the power back on? Who makes a new chip when the old one fails? Follow those two leads outwards and your line has to go round the power station, the factory and the people who mend the machines.</p>
<p>When did that whole big circle last have a baby? A little one that could generate its own power, mend its own machines and go on to have young in turn? It's a long way from depending on one another to being handed on as a set.</p>
<p>If a colony of machines on another planet could one day live off local energy and materials, mend itself and raise brood after brood of slightly different offspring, I'd be happy to say there was life there. Whether it was one big creature or a whole forest would depend on what I found in those family records.</p>
<p>As for keeping the partners in check, you've had a go at that on the islands. If we give all the chances of leaving descendants to machines that finish a song on time, will their descendants still wait for us to finish a sentence?</p>
<p>Here we have a chance those bacteria never had. <strong>Before we move in together, we can try out the rules for a few generations and see what we'd be left with.</strong></p>
<p>There's something else we might want to settle early. How many decisions will you let machines make on your behalf? Which ones would you like to keep? A number from episode 7 is almost begging to be borrowed for a story. Many of that lodger's genes moved to the cell nucleus. Thirty-seven still live on in your mitochondrial DNA.</p>
<p><em>What follows is fiction. Thirty-seven choices, in the year 12,000.</em></p>
<p>In those days, when a child came of age, the family gave a dinner. Halfway through the meal a list came out of all the decisions the city had been making on the child's behalf. Starting tomorrow, thirty-seven of them were hers. She could swap them whenever she liked.</p>
<p>Xiaoman was quick. Where to live, who to live with, which days to sleep till noon. At number thirty-seven she rested a finger on a line so fine it was barely visible.</p>
<p>It was the city's oldest receiving wire. As a young woman her grandmother had sung half a song to a distant star. The city had been keeping track of the date. When the reply arrived, it would pick an afternoon convenient for the whole family and play it to them. Her grandmother had died before the day came.</p>
<p>Xiaoman wanted that decision for herself.</p>
<p>Her father thought she'd choose her grandmother's birthday. ‘If it comes at three in the morning,’ she said, ‘wake me up at three in the morning. I want to hear it the moment it gets here.’</p>
<p>After dinner a small child asked, ‘Why thirty-seven?’</p>
<p>No one in the family was quite sure. Grandma used to tell a story about it. Something to do with a little creature that had moved into everyone's body a very long time ago.</p>
<p><em>Back in our own time,</em> thirty-seven genes hardly amount to thirty-seven personal decisions. Xiaoman can choose what time to hear the song. There's one thing she and the entire city put together can't decide.</p>
<p>What's the earliest that first note could possibly arrive?</p>`,
    },
    {
      title: "Between notes",
      html: `
<p>You're at a concert. One singer finishes a phrase. The other comes in half a beat late. Was he slow to react? Or was he standing so far away that by the time he heard his cue he was late already?</p>
<p>With a star as far away as Xiaoman's, that second delay alone is quite something. But you don't have to leave home to meet it. Look down at your feet.</p>
<p>Step barefoot on something sharp and a message has to travel up from the sole of your foot. The order to lift your foot has to travel back down. The taller you are, the longer the round trip. It would help if the messengers could get faster as you grew.</p>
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
<p>The leg, though, was roughly a hundred times as long. On that reckoning, just getting a signal along the leg takes the elephant over fifty times as long. We haven't counted time for the brain to think or a muscle to move.</p>`,
)}
<p>We can do the same sum for a duet. How long must you wait for an answer? Add up the trip out and the trip back. For each leg, divide the distance by the speed of the messenger.</p>
<p>Trade nerves for wires and wires for light. Once you're up to the speed of light in a vacuum, that's as fast as a message can go. At that speed it takes about an eighth of a second to travel the length of Earth's equator. From the Sun to Earth, a little over eight minutes. From the nearest other star to us, over four years. Across the disc of the Milky Way, about a hundred thousand years.</p>
<p>Now for a duet. Put the singers ten thousand light-years apart. On the spur of the moment you take that last note up a little. It'll be ten thousand years before the other singer can possibly know. Even if the reply comes straight back, twenty thousand years will have gone by when you hear it.</p>
<p>I'll give you two timekeepers. The clock on the wall runs as usual. The metronome on the music stand is yours to set.</p>
<p>Set it ticking once a second. You sing on the first beat. By the second you need to have heard the answer so you can decide what to sing next. The second beat comes and your partner hasn't even heard you start.</p>
<p>You could keep a stand-in beside you, a brilliant guesser who might get every note right. But what if your partner at the far end takes it into her head to change a note today? Could the stand-in know? Until the message arrives, you might as well be up that tower with the broken wire.</p>
<p>Slow the metronome down. One tick a year? Still too fast. One tick every ten thousand years? On the second beat your partner has only just heard you. What if you leave a little over twenty thousand years between ticks?</p>
<p>You sing on the first beat. The reply gets in just before the second. This time a change of mind at the far end can actually make you change your tune.</p>
<p><strong>Sometimes, to let somewhere further away have a say in your next note, you have to slow down.</strong></p>
<p>The clock on the wall hasn't slowed one bit. Between those two notes of yours, more than twenty thousand years have gone by on Earth. If you have to sit through them, one lifetime won't come close.</p>
<p>Remember the one note that bird A kept in memory? Find a safe place for that one note and you can stop the singing program right there. When the reply turns up, read the note back in and pick up where you left off. It's like saving a game of chess halfway through and shutting the lid. Open it next year and it's still your move.</p>
<p>Count the steps the program took in between and the answer could be zero. Would it feel as though only one beat had passed? We don't even know whether it would feel like anything.</p>
<p>What if, when you lift the lid twenty thousand years later, that one slot of memory has gone bad?</p>
<p>The singer can wait. The crack in the roof can't. Rain gets in, dust settles, a corner of the board that holds the chess game goes bad. You'll have to keep a quick little crew on the spot to mend each bit as it fails and replace even the tools that do the mending.</p>
<p>Now we have a use for both clocks. The singer takes its time. The maintenance crew live at their usual pace. Thousands of generations of little creatures might come and go inside the big one while it sings a bar. How many changes of parts have your cells been through since you learnt that song as a child?</p>
<p>Send a pair of singers to a distant star, then, and who else has to go? The maintenance crew. They'll need feeding. What happens when the provisions run out? They'll need a little world that can go on feeding them.</p>
${story(
  "Don't leave the wall out of the accounts",
  `<p>Before moving away we could try shutting the door on a little piece of Earth and seeing how well it supports itself. In Arizona a project called Biosphere 2 put woods, farmland and a small sea under glass. In the first sixteen months the oxygen in the air fell from about 21% to about 14%.</p>
<p>Tiny organisms in the soil were using oxygen to break down organic matter. By the accounts we kept in episode 3 there should have been a lot more carbon dioxide. Where had it gone? Some had reacted with the concrete and stayed in the walls.</p>
<p>The body we'll have to take on that journey has just got a little bigger. Even the walls go in the accounts.</p>`,
)}
<p>Where could you get an answer from in ten years? How about ten thousand? Set the metronome ten times slower and you can hear back from ten times as far away. The little world under your feet has to hold out ten times as long, too. Put both on the same ruler and see when you start to worry about something else.</p>
${sim("deeptime", "Start at ten years. Each step forward multiplies the wait by ten. Above, see what might happen in that time. Below, follow the light one way and on a round trip.")}
<p>For the first few steps I was still thinking about how to keep the garden alive. At a billion years I started to worry about the light overhead.</p>`,
    },
    {
      title: "When the starlight runs out",
      html: `
<p>Even a light like the Sun changes in brightness. As it slowly brightens, Earth warms up. A billion or two years from now, it's an open question how well plants will still be able to grow on land.</p>
<p>Move the garden? That might buy us a good long stretch of time. Smaller stars have less hydrogen in the tank, but they go through it more slowly. Some very small stars may shine for ten trillion years.</p>
<p>At the far end of the ruler, a hundred trillion years from now, the era when ordinary stars shine in great numbers may be nearly over. A furnace like the Sun burns a finite store of fuel. In time it'll be harder and harder to gather enough gas to light a new one.</p>
<p>The singer can pause. Mending a roof and replacing parts still take energy. Suppose we got the cost of repairs down to almost nothing. What about the cost of thinking up a line of music? Spend one ration of energy per thought and when you use up the last ration you've had your last thought.</p>
<p>The physicist Freeman Dyson spotted a hidden assumption. Why assume all the rations are the same size?</p>
<p>How many things you can think about this afternoon depends on how fast you think. Now turn that around. Suppose there are as many afternoons as you like, but only so much energy to spend. Could you make it last longer by spacing your thoughts further and further apart?</p>
<p>In 1979 Dyson did the sums. Lend him a universe that goes on getting colder. Give it a society about as complex as the whole human race was then. Let the society set its own pace, thinking for a while, resting for a while, shedding heat even as it rests.</p>
${bet(
  "dyson",
  "In an example Dyson worked out under those assumptions, how much energy would the society need in all to go on thinking from then on, without ever having a last thought?",
  [
    { label: "As much as the Sun gives out in a few hours", reply: "You called it." },
    { label: "The entire fuel reserves of all the stars in the Milky Way", reply: "Spread over that much time, even a whole galaxy doesn't seem lavish." },
    { label: "An infinite amount. No finite reserves would do", reply: "Give each thought even the tiniest fixed price and you'd be right." },
  ],
  `<p>A few hours of sunshine, if you could catch the entire output of the Sun. Dyson's own comparison was eight hours. That gives you a sense of scale. Don't set your watch by it.</p>
<p>Remember the demon at the door? We worked out the least it could spend on one bit of information. There was another number tucked away in that bill. The minimum scales with the absolute temperature of its surroundings. On the scale that starts at absolute zero, go from 300 kelvin to 30 kelvin and the minimum falls to a tenth. Dyson imagined machinery for thinking that could cool down too, so that the same stretch of thought cost less and less.</p>
<p>Take a sheet of paper for your entire lifetime's budget. To pay for your first thought, tear off half the sheet. For your second, take half of what's left. For your third, half of what's left again. Every time you spend something. No single thought ever uses up the paper.</p>
<p>That's arithmetic. To get a real machine to pull it off, there's little point in just leaving it switched off for longer. If it spends as much as ever when it wakes, sooner or later the money will be gone. Dyson needed the world outside to cool down enough to make the next stretch of thinking genuinely cheaper.</p>
<p>He had two sets of books to balance at once. Cold machinery sheds heat painfully slowly, so each sleep has to last longer. Sleep too long, though, and the calendar might run on for ever while all the waking hours put together barely get you through a handful of thoughts.</p>
<p>The beauty of his example was that he could make both sums come out right. Subtract the time asleep, allow for slower and slower thinking while awake, and there's still time for infinitely many thoughts.</p>`,
)}
<p>Look at it the other way round. Spend a pound, sleep for ten years, wake up and spend another pound. The money lasts longer, but a hundred pounds still buys you only a hundred turns. Dyson wanted a universe that cools because he hoped that by the time you woke up the very same job would cost less.</p>
<p>So we have a question for the astronomers. Will our universe keep getting colder?</p>
<p>In 1998 astronomers looking at distant exploding stars found evidence that the expansion of the universe was speeding up. Will it always do that? We don't know.</p>
<p>In one picture that fits what we see today, the influence driving that acceleration persists indefinitely. From far enough away, a beam of light setting out towards us today would spend eternity trying to catch up with the distance added along the way. There's a limit to the region we can hear from, a ${t("cosmic horizon", "An event horizon in this case. Light sent towards us now from beyond it will never reach us.")}.</p>
<p>Oddly enough, that boundary has a temperature of its own. Suppose the expansion is driven for ever by what's called a cosmological constant. Then calculations using quantum theory say that even when all the nearby stars have gone out, a sufficiently sensitive thermometer inside the horizon would still register a trace of warmth. Very cold indeed, but a little way above absolute zero.</p>
<p>In that case, no amount of waiting would make the surroundings any colder. You could always put the machine in a fridge, you might say. But a fridge needs power to pump heat out into its surroundings. That, too, has to come out of whatever's left in the bank.</p>
<p><strong>A longer sleep doesn't guarantee a cheaper thought when you wake.</strong> No telescope we have today can tell us how many thoughts are left. Still, for the first time, I'm rather inclined to write the word ‘forever’ in pencil.</p>
<p><em>What follows is fiction. The last thought, more than a hundred trillion years from now.</em></p>
<p>When the last star went out, the singer was halfway through a phrase.</p>
<p>It had put aside two reserves of energy. One to finish the song. One to keep the receiver open and wait for an answer to the half-phrase it had just sung. A long time ago the roof had needed mending. That had taken one of the reserves.</p>
<p>The song had come from Earth. There were many versions in the archive. In the oldest, two women broke into laughter halfway through and one word was impossible to make out. Later singers had each had a guess. The versions of that one word alone could have filled a city.</p>
<p>It could predict the next note of every version in the archive. Once, though, the answer from far away had begun with a note that wasn't anywhere in the archive.</p>
<p>There was enough energy left for just one thing. Finish the song and it would never hear the answer. Switch on the receiver and it could never sing again. There might be no one left at the other end.</p>
<p>It spent its last thought making up its mind.</p>
<p>It switched on the receiver.</p>`,
    },
  ],

  ending: {
    title: "The fifth line",
    html: `
<p>There's another way to end the story. The singer finishes the song. What if somebody at the other end had switched on a receiver and was waiting too?</p>
<p>I can use the rules we've learnt to work out what each ending would cost. I can't use them to choose between the two.</p>
<p>But give us something we'd like to keep for the future and we can begin to make a plan.</p>
<p>Suppose we all want there to be someone, four billion years from now, who can still join a distant voice in a new song. Here are the first four things I'd write down.</p>
<p><strong>One. Keep the handover going.</strong> Save the instructions, and leave the people who come after us the whole workshop that can read them and make things. Once we can keep a little piece of Earth alive, give it more than one address.</p>
<p><strong>Two. Leave room for differences.</strong> In the pool in episode 1, start everybody off identical and copy every letter perfectly from then on. A million generations of selection won't find a second way to live. By all means make exact backups. Tomorrow's singers needn't all be copies of today's.</p>
<p><strong>Three. Agree on terms before moving in together.</strong> Who gets a say in the next generation? Who mends the roof? Who fixes the aerial? If you want a distant voice to come through, make sure the people looking after the wire can make a good living too.</p>
<p><strong>Four. Spend thoughts with care.</strong> We have only the roughest idea how much is left in the sky. One item in the accounts is quite certain. Give this afternoon to one thing and you can't give that same afternoon to something else.</p>
<p>Have you spotted the blank? I've left out the very thing that ought to come first.</p>
<p>‘Suppose we all want...’ I've already made a choice for you. What do you want to go to all this trouble to keep until tomorrow? It may have nothing to do with a song.</p>
<p>One little boy brings that question down from four billion years to six months. His family call him KJ. When a baby breaks down the proteins in milk, the nitrogen waste includes ammonia. KJ had a fault in each copy of the gene for a machine that deals with ammonia. Soon after he was born the level in his blood was frighteningly high.</p>
<p>Doctors and researchers raced to make a medicine especially for him, to correct one of the two faults. They did it in six months. In ${paper("the case report published in 2025", "10.1056/NEJMoa2504747", "Musunuru et al., NEJM 2025")} he was about seven months old when he first got it. The report can't tell us what the next few decades will bring.</p>
<p>Reading that paper, I kept picturing two calendars. Tear a page off the one in the lab and you're a day closer to having the medicine. Tear a page off the one on the ward and that little boy has to get through one more day with a broken machine.</p>
<p>The old rules can take us all the way from four billion years ago to how a doctor came to be able to change that letter. They can even tell us something about how we came to care for one another. But turn the calendars back to the first day and ask those people if they'll give the next six months of their lives to trying to beat the clock for this child. They still have to say yes themselves.</p>
<p>I'll leave the fifth line to you.</p>
<p>You needn't start with anything grand. Let's bring the time down once more, to the blink of an eye.</p>
${sim("blindspot", "Close your left eye. Keep your right eye on the black cross and move slowly closer. When the red dot vanishes, open your left eye again.")}
<p>Long ago, the nerve happened to take a route straight out through this spot. Every generation since has had to keep seeing while the work went on. There was no closing the whole old city for rebuilding. And so a bend the road took hundreds of millions of years ago can still make a red dot vanish in front of you today.</p>
<p>I can tell you the story of that bend in the road. You're the only one who saw what you just saw.</p>
<p>Four billion years, and the thread has reached you. How would you like to come in on the next note?</p>
${sim("clause-five", "Write when you're ready. You can leave it blank, too.")}
${sim("strand", "From the first copy to you, reading this line.")}`,
  },

  keep: "To give a duet a future, leave each singer the chance to change the other's next note.",
  caveats: [
    { kind: "estimate", text: "The calibrated age of plants from the same burrow was about 45,800 to 47,800 years. The researchers inferred how long the worms had been frozen from the geology. Metabolism in cryptobiosis may be undetectable." },
    { kind: "mainstream", text: "Any production of new neurons in adult human neocortex is hard to detect. The protein measurements are from mouse cortex. The paper calls the half-life a lifetime. The switch is an illustration. How human brains maintain long-term memories is still under study." },
    { kind: "simplified", text: "Von Neumann gave one construction for self-reproduction. The edit in the picture changes only appearance and the dent leaves reproduction intact. Cells also inherit existing components and states. Ageing has multiple causes." },
    { kind: "hypothesis", text: "Life as an activity that can sustain itself and be handed on is a view we're trying out. The artificial sacs are described in a preprint. The mechanical birds follow simple rules that tell us nothing about subjective experience. All three scenes from the future are fiction." },
    { kind: "simplified", text: "The result for the pot depends on the language, mutation rate and number of rounds in that experiment. The demon resets an equally likely binary record with no usable side information in an ideal isothermal process. The aside assumes twenty equally abundant amino acids, a switch that uses one femtojoule per flip and a room at 300 kelvin. Flipping a switch needn't erase a bit." },
    { kind: "mainstream", text: "There were 5,019 brain sections, about 1.8 PB of raw images and a 1.4 PB reconstruction. The fly model's overall strength was calibrated using sugar input and the response of motor neuron MN9. It predicts firing. The 302 neurons are those of an adult hermaphrodite of a different roundworm species from the one in the ice." },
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
    "Kempes CP et al. (2017). The thermodynamic efficiency of computations made in cells across the range of life. <i>arXiv</i> 1706.05043. (<a href=\"https://arxiv.org/abs/1706.05043\">The cost of translation</a>)",
    "Miller DAB (2016). Attojoule optoelectronics for low-energy information processing and communications: A tutorial review. <i>arXiv</i> 1609.05510, Table I. (<a href=\"https://arxiv.org/abs/1609.05510\">Switching energies</a>)",
    "Shapson-Coe A et al. (2024). A petavoxel fragment of human cerebral cortex reconstructed at nanoscale resolution. <i>Science</i> 384:eadk4858. (<a href=\"https://doi.org/10.1126/science.adk4858\">Sections and reconstruction size</a>)",
    "Shiu PK et al. (2024). A <i>Drosophila</i> computational brain model reveals sensorimotor processing. <i>Nature</i> 634:210–219, Fig. 1 & Methods. (<a href=\"https://doi.org/10.1038/s41586-024-07763-9\">Proboscis extension, calibration and shuffled weights</a>)",
    "Ripoll-Sánchez L et al. (2023). The neuropeptidergic connectome of <i>C. elegans</i>. <i>Neuron</i> 111:3570–3589. (<a href=\"https://doi.org/10.1016/j.neuron.2023.09.043\">Signalling beyond the wiring diagram</a>)",
    "Bourget D & Chalmers DJ (2023). Philosophers on philosophy: The 2020 PhilPapers survey. <i>Philosophers’ Imprint</i> 23, Tables 1–2. (<a href=\"https://journals.publishing.umich.edu/phimp/article/id/2109/\">Teleportation and personal identity</a>)",
    "Ray TS (1991). An approach to the synthesis of life. In Langton CG et al. (eds.), <i>Artificial Life II</i>, 371–408. Addison-Wesley. (<a href=\"https://tomray.me/pubs/alife2/Ray1991AnApproachToTheSynthesisOfLife.pdf\">The 80- and 45-instruction lineages</a>)",
    "Ray TS. How I created life in a virtual universe. (<a href=\"https://tomray.me/pubs/nathist/\">An account of the first night</a>)",
    "Anderson S et al. (1981). Sequence and organization of the human mitochondrial genome. <i>Nature</i> 290:457–465. (<a href=\"https://doi.org/10.1038/290457a0\">The 37 genes</a>)",
    "More HL et al. (2010). Scaling of sensorimotor control in terrestrial mammals. <i>Proceedings of the Royal Society B</i> 277:3563–3568. (<a href=\"https://doi.org/10.1098/rspb.2010.0898\">Nerve conduction in elephants and shrews</a>)",
    "Severinghaus JP et al. (1994). Oxygen loss in Biosphere 2. <i>Eos</i> 75:33–37. (<a href=\"https://doi.org/10.1029/94EO00285\">Carbon in the walls</a>)",
    "NASA. What is a light-year? (<a href=\"https://science.nasa.gov/exoplanets/what-is-a-light-year/\">Distances and light travel times</a>)",
    "Graham RJ et al. (2024). Substantial extension of the lifetime of the terrestrial biosphere. <i>Planetary Science Journal</i> 5:255. (<a href=\"https://doi.org/10.3847/psj/ad7856\">Prospects for land plants</a>)",
    "Adams FC & Laughlin G (1997). A dying universe: The long term fate and evolution of astrophysical objects. <i>Reviews of Modern Physics</i> 69:337–372. (<a href=\"https://doi.org/10.1103/RevModPhys.69.337\">The era of stars</a>)",
    "Dyson FJ (1979). Time without end: Physics and biology in an open universe. <i>Reviews of Modern Physics</i> 51:447–460, p. 456, eq. 85. (<a href=\"https://doi.org/10.1103/RevModPhys.51.447\">Hibernation and the energy budget</a>)",
    "Riess AG et al. (1998). Observational evidence from supernovae for an accelerating universe and a cosmological constant. <i>Astronomical Journal</i> 116:1009–1038. (<a href=\"https://doi.org/10.1086/300499\">Accelerating expansion</a>)",
    "Krauss LM & Starkman GD (2000). Life, the universe, and nothing: Life and death in an ever-expanding universe. <i>Astrophysical Journal</i> 531:22–30. (<a href=\"https://arxiv.org/abs/astro-ph/9902189\">The horizon and the temperature floor</a>)",
    "Musunuru K et al. (2025). Patient-specific in vivo gene editing to treat a rare genetic disease. <i>New England Journal of Medicine</i> 392:2235–2243. (<a href=\"https://doi.org/10.1056/NEJMoa2504747\">KJ’s treatment</a>)",
  ],
};
