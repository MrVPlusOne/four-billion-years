import type { Episode } from "./types";
import { markup } from "./markup";

const { bet, sim, story, t } = markup("en");

const UV = (w = "ultraviolet") => t(w, "Light just beyond the violet end of the rainbow. Usually invisible to us, quite visible to many of the insects that visit flowers.");
const CONES = () => t("cones", "The light-sensitive cells in the retina that give us colour vision in daylight. Different kinds respond best to different wavelengths.");
const RETINA = () => t("retina", "The thin sheet at the back of your eye that turns light into nerve signals. Home of the blind spot in episode 1.");
const ATP = () => t("ATP", "The energy currency of the cell. It's what the turbine in episode 3 makes when protons flow through it.");

export const ep14En: Episode = {
  number: 14,
  title: "The Next Four Billion Years",
  subtitle: "What the old rules could grow into when AI speeds up biology",
  minutes: 40,

  opening: {
    title: "The pattern you can't see",
    html: `
<p>Where does the thread go from here? There's a painting I'd like to show you. The exhibition is some way off in the future. The two sunflowers in the picture are here today.</p>
<p>In episode 1 you had to stare at a cross to make a red dot disappear. This time, look anywhere you like. You can bury your nose in either flower and there's a great splash of colour you'll miss.</p>
<p>Wild sunflowers often have a pigment at the base of each yellow petal that soaks up ${UV()} light. Take a photograph with a camera sensitive to that light and a dark bullseye appears. Its size varies from flower to flower.</p>
${bet(
  "bullseye",
  "Walk along a petal from the base to the tip. Within just one species of sunflower, how much can the length of the dark patch vary?",
  [
    { label: "You'd need a magnifying glass to tell", reply: "With your own eyes, no amount of magnification would do it. Try a different camera." },
    { label: "From a third of the petal to half", reply: "You'll find both of those in the garden. Keep walking." },
    { label: "From next to nothing to the entire petal", reply: "You called it." },
  ],
  `<p>From next to nothing to the entire petal. Researchers grew wild sunflowers from all over North America in gardens in Vancouver. They measured 1,589 plants of the common sunflower alone. Imagine looking out over all that yellow.</p>
${sim("sunprints", "Switch to the ultraviolet photograph. Dark areas absorb more of the light, pale ones reflect more. A sketch of two groups in the study. Your screen can't show you what a bee sees.")}
<p>Now switch back. Even knowing exactly where to look, you can't see it. Between you and those two flowers lies a considerable stretch of evolutionary history.</p>`,
)}
<p>Last time we learned to read a little of that history. Let's take one big liberty with the future. Suppose AI keeps improving at its present pace. Soon it outdoes the best human experts at dreaming up explanations, picking good questions and making sense of what comes back from the lab. And we can put thousands of those minds to work on a single flower.</p>
<p>That's our wager. We'll start with things people have actually done, take a few guesses at what might come next, and see which of the old rules get in the way. Once we step inside the gallery, it's all science fiction.</p>
<p>Could you stand in that field one day and see the pattern as plainly as you see the yellow, without having to give up a single colour you already have?</p>`,
  },

  acts: [
    {
      title: "Seeing one more colour",
      html: `
<p>There's a cheap way out. Give the ${UV()} camera a pot of blue paint. Wherever lots of that light bounces off the petals, paint them blue. Where very little comes back, make them dark. You've already had a look at the result.</p>
<p>Trouble arrives in the shape of a blue butterfly. You've only got one pot of blue. The butterfly was blue to begin with. The flower borrowed the colour to show you its markings. Looking at the painting, how will you tell which is which?</p>
${sim("fourinks", "Four dabs of paint. Let ultraviolet borrow an existing channel, then give it one of its own. Compare the dabs in pairs. The numbers tell you how strongly each channel responds.")}
<p>Your eyes do something rather like this in daylight. The flower sends you a whole mixture of wavelengths. Most of us have three kinds of ${CONES()} at the back of the eye, each sensitive to a broad range of wavelengths. For one little patch of even colour, you end up with three totals. Two quite different mixtures of light that run up the same three totals will look identical side by side.</p>
<p>So let's have a fourth kind. Here's a worry, though. Even if the eye can send a fourth number, the brain was wired up in childhood. Who's going to read it?</p>
${bet(
  "monkeys",
  "Two squirrel monkeys born with red–green colour blindness got a third kind of light-sensitive pigment as adults. Could they now find a patch of coloured dots they had never been able to pick out among grey ones?",
  [
    { label: "Their eyes responded, but they still couldn't find it", reply: "A real possibility. That's why the monkeys had to do the pointing." },
    { label: "Yes, they found it", reply: "You called it. There was fruit juice in it for them, too." },
    { label: "It would take a generation born with the new eyes", reply: "Some skills do have to be learnt young. These two grown-ups settled this one." },
  ],
  `<p>They found it. The dots on the screen came in all sizes and shades, so picking the brightest wouldn't do. Touch the patch, get a sip of juice. For over a year of testing, certain colours had defeated both monkeys. About twenty weeks after treatment, they started picking them out.</p>
<p>The juice tells us that an adult monkey's brain can use the new information. Whether a colour quite unlike anything the monkey had ever seen swam into view just before that first sip, the monkey can't tell us.</p>`,
)}
${story(
  "An experiment that runs in families",
  `<p>Remember the shuffle in episode 8? Some women inherit different versions of a pigment gene from their parents and may have four kinds of ${CONES()}. In a study published in 2010, scientists looked closely at one group of 24 such women. How many behaved as if they were using four channels of colour information on every test?</p>
<p>One. And the extra distinctions she could make were within the visible spectrum. The sunflowers would still have kept their secret.</p>`,
)}
<p><strong>To see an extra difference, you have to keep that difference intact all the way to the brain.</strong> And there's a snag even before the light hits the back of your eye. The lens up front keeps out most of the ${UV()}.</p>
<p>Here's a puzzle for our future scientists. Could a lens outside the eye read the pattern for us and pass the news on separately from the three old channels? How much of the work could a dazzlingly clever AI save us?</p>`,
    },
    {
      title: "AI that designs proteins and picks experiments",
      html: `
<p>Here's something that has happened already. Last time we gave AlphaFold a string of letters and asked what shape the protein machine might fold into. Someone tried turning the question round. I'd like a machine that glows green when light falls on it. Can you write me a string of letters we've never seen in nature?</p>
<p>In a paper published in 2025, an AI called ESM3 came up with a batch of answers. One protein the scientists actually made glowed a brilliant green. Line it up with a close relative among known fluorescent proteins and only about 58% of the letters matched. Glowing is still a long way from seeing.</p>
<p>The lovely bit happens in the gap between episodes 4 and 5. What the AI hands in is a string of amino acids. A cell already has the machinery to read the corresponding genetic message and join up the chain, one lookup at a time. How the chain folds in water, and what happens when light hits it, are up to the atoms.</p>
<p>Suppose we have a million good ideas tonight and can get just one piece of news back from the world tomorrow.</p>
${bet(
  "questions",
  "Divide a petal into 31 strips. The dark patch runs from the base for anything from 0 to 31 strips. Once a day you can ask if one strip is dark. You choose which. What's the fewest days you need to be sure of finding the edge?",
  [
    { label: "5 days", reply: "You called it. Where will you look on day one?" },
    { label: "16 days", reply: "Starting at the base, on average you'll get about that far. You can skip ahead." },
    { label: "31 days", reply: "One strip at a time, it really can take that long." },
  ],
  `<p>Five days. See if you can go to bed each night with half as many possibilities as you woke up with. Move the little eye as much as you like. A day goes by only when you commit to looking.</p>
${sim("petalguess", "The dark patch runs in from the left, with no gaps. You get one peek a day. The dots below are the answers still in the running. Try a fresh petal, too.")}
<p>Ask about strip 16 first. Dark? The length is somewhere from 16 to 31. Pale? It's 0 to 15. Either way, 32 possibilities have become 16. Keep going and you get 8, 4, 2, 1. Could we shave off a day? In four days there are only 16 possible sequences of answers. Even a million geniuses can't fit 32 different endings into them.</p>`,
)}
<p>That's the particular kind of cleverness I'd love to borrow from a future AI. Get a roomful of experts who disagree with each other to draw the petal as each imagines it. Lay all the drawings on top of one another. <strong>Spend tomorrow's one good look where the drawings disagree most.</strong></p>
<p>A real flower can play a much better trick. What if there's a thin pale stripe across the middle of the petal, and every expert has assumed the dark patch is solid? They can spend five days producing a beautifully confident wrong answer. Occasionally it's worth spending a precious day looking somewhere everyone agrees is a waste of time.</p>
<p>Now trade the petal for a tiny sheet of tissue on its way to becoming part of an eye. Walk into a lab of the future and there on the wall are a thousand endings to the same film. The opening frames are identical, straight from this morning's microscope. Then some sheets curl inwards, some flatten out and some go halfway and spring back. These are tomorrow's pictures, each worked out by an AI from a different account of what's going on.</p>
<p>Everyone in the room is staring at a few quite unremarkable cells in one corner. The AI has run the films backwards to find the earliest point where the endings start to part company. Perhaps by teatime a tiny crease will have appeared there and put hundreds of endings out of the running. Imagine all the times we could save ourselves the wait for the credits to roll.</p>
<p>Will the tissue still be healthy after ten years in a human body? That's a harder one. There's a difference in the weight of evidence you get from imagining a thousand tomorrows and actually living through ten years.</p>`,
    },
    {
      title: "Growing part of an eye outside the body",
      html: `
<p>Someone really did stay to watch it curl. As an embryo grows an eye, a little bubble bulges out, then one side caves in to make a double-walled bowl, the optic cup. Its inner wall will give rise to the nervous tissue that catches the light.</p>
${bet(
  "cup",
  "Grow mouse embryonic stem cells outside the body. No eye socket, nobody there to poke a finger into the bubble. How far can they get?",
  [
    { label: "A scattering of light-sensitive cells", reply: "Getting recognisable cell types would be quite a feat. Stand back a bit further." },
    { label: "A sheet, but it takes a mould to get the curve", reply: "There's a surprise in store about where the mould is." },
    { label: "They fold themselves into a double-walled cup", reply: "You called it." },
  ],
  `<p>A double-walled cup. In 2011, a team in Japan filmed it happening under the right conditions in a dish. Two neighbouring patches of tissue on the bubble went their separate ways. One was relatively stiff. The other was flexible and slowly folded in.</p>
${sim("eyecup", "A slice through the forming cup. Follow the cell with the white dot. It keeps its neighbours and ends up inside the bowl. A sketch starting when the bubble has already formed.")}
<p>Episode 6 gave us cells with the same genetic text and different switches thrown. Episode 9 let each cell deal with just a few neighbours. Between them they can put a bend in a sheet of tissue. There's still a long way to go to an eye that sees.</p>`,
)}
<p>Let's venture one guess. Suppose a hospital could grow a living patch, just the right size and curvature for someone with a small damaged area at the back of the eye.</p>
<p>Should we keep it thin? Or give it a few spare layers to last a lifetime? Let's see what it costs to run at night. Alongside the ${CONES()} that give you colour by day are the rods, the cells you rely on in dim light.</p>
${bet(
  "dark",
  "When does a single rod in a mouse's eye burn through more ATP, in bright light or in the dark?",
  [
    { label: "Several times more in the dark", reply: "You called it. Peak demand starts at lights out." },
    { label: "Several times more in bright light", reply: "So much light pouring in, how could it keep up? Watch what the light does to the gate." },
    { label: "Much the same either way", reply: "There's a basic cost to staying alive. The big expense here is an electric current." },
  ],
  `<p>Several times more in the dark. One rod in darkness spends an estimated hundred million molecules of ${ATP()} a second. Bright light can bring that bill down to less than a quarter.</p>
${sim("darkcurrent", "Turn the light on and off. Blue dots are sodium ions. Watch the gate at the top, then the pump working to get the sodium back out below. This is one part of the energy bill.")}
<p>In the dark a set of gates stand open. Charged particles pour into the cell, running downhill. To keep that slope in place the pumps have to keep paying to carry the ions back out. Light shuts the gates, the inward current falls and the pumps get a break. The change in voltage as the gates close is how the cell signals the light.</p>`,
)}
<p>Most of the ${ATP()} for those pumps comes from the lodgers that moved in back in episode 7, the mitochondria. They need oxygen to keep the proton battery of episode 3 charged. Oxygen has to diffuse the last stretch from the blood, bumping about at random. Double that distance and the typical journey takes four times as long. Those spare layers might starve the cells in the middle.</p>
<p><strong>Even the tiniest repair at the back of an eye has to come with a way of delivering oxygen on the night shift.</strong> Someday, if we grow a thick slab of heart muscle, or a whole kidney, getting blood to the right places may tax our ingenuity as much as growing the muscle or the little tubes that make urine.</p>
<p>Let's say we've paid the bill. How far is it from a living patch to the sight of a sunflower?</p>`,
    },
    {
      title: "New cells in the body",
      html: `
<p>One part of the answer is surprisingly close. In 2023, doctors in Japan reported on two people who were losing the light-sensitive cells at the back of their eyes. Each received a little sheet of tissue resembling the ${RETINA()}, grown outside the body. Two years on, both grafts were still alive.</p>
<p>I know what I'd like to ask. What could they see? Two people can't settle how much sight the treatment can give back. Between “it's alive” and “I can see” stand both the learning machines of episode 11.</p>
<p>First, the immune system. A piece of tissue from a donor carries someone else's molecular markings. Your immune system may spot them. Imagine being able to teach it to extend a welcome to just this patch while keeping watch everywhere else. People waiting for a kidney would love to borrow that trick.</p>
<p>“From now on anybody can move in” would be a terrible promise to make in the world of episode 12. Picture two families of cells sharing the patch. One settles down to catch light. The other keeps dividing. Space is tight. In a little while, whose children will be in the majority? The arithmetic of the soup in episode 1 carries on after surgery.</p>
<p>Our lodgers from episode 7 have been with us a long time. Much of what they once managed for themselves has passed into the hands of the nucleus. With any new lodger it's worth asking who's in charge. Who decides when it works, when it stops, and whether the body can evict it if things go wrong?</p>
<p>One new lodger has already worked the night shift. Remember the blood sugar curve in episode 10? After a meal the curve goes up and cells in little islands in your pancreas release more insulin. In type 1 diabetes the immune system attacks the very cells that do this job.</p>
${bet(
  "islets",
  "In an early trial reported in 2025, patients received transplants of these islet cells grown from stem cells. Of the 12 who got the full dose and were followed for a year, how many were getting by without any insulin from outside the body on day 365?",
  [
    { label: "None. Even cutting back would be good", reply: "Just sharing the load would be quite something. It went further." },
    { label: "Ten", reply: "You called it." },
    { label: "Two", reply: "You've got the number for the other side of the ledger." },
  ],
  `<p>Ten. Think about breakfast that morning. You tear open a roll. Somewhere inside you a little cluster of new arrivals keeps pace with the rise and fall of your blood sugar. That loop you fiddled with in episode 10 is closed again.</p>
<p>There was a price. Everyone in the trial took drugs to suppress the immune response, and there were serious adverse events. These were interim results from a small study. There's a lot of life left to account for after day 365.</p>`,
)}
<p>I hope the next breakthrough to make the news looks quite modest. A patient goes home with a list of medicines. Missing from the list is one pill they used to have to take for the rest of their life.</p>
<p>The other learning machine is one you'll have to try out yourself. Imagine sitting in a clinic one day with a face in front of you. Thousands of cells in your patch are reporting in at once. Which dots go together to make the corner of an eye, which the corner of a mouth? Then the person smiles and all the dots move.</p>
<p>Perhaps an AI has spent months practising with you. It remembers when a door frame looked like a crack in the wall. It knows you find a profile easier than a face seen head on. Today, it turns off all the hints. The person opposite hasn't said a word, and you're already smiling back.</p>
<p>That appointment is a guess. <strong>I'd leave a line in the medical record for the moment you recognised someone.</strong> We might begin by mending an old sense. But what if one day you can see perfectly well and you'd like to see a little more?</p>`,
    },
    {
      title: "A gallery in the future (fiction)",
      html: `
<p>From here on, it's all science fiction.</p>
<p>You've ducked into a little gallery by the sea to get out of the rain. There's a basket of spectacles by the door. “Free to borrow. Please return on your way out.” In smaller letters underneath, “Visitors with fourth-channel vision, take a clear pair.”</p>
<p>You take a clear pair. Years ago you acquired a little patch of living light-sensitive tissue. It breathes alongside the rest of your retina and runs up its share of the electricity bill at night. The lenses pick up ultraviolet markings in the world outside and turn them into a signal only the patch can read. For the first year everything looked a little wet. You kept trying to wipe it off. Then one day you picked out your own sunflower in a whole row of yellow ones at a glance.</p>
<p>The liveliest argument in the gallery is over what to spend the extra channel on. Sailors can see which way the wind is combing the water even in the glare. Foresters looking across a green hillside see patches of thirsty pines standing out of the green. Everybody wants a turn with the fourth paintbrush. Mostly you use yours to look at flowers.</p>
<p>At the far end of the gallery are the two sunflowers we started with. A little lopsided. A biscuit stain in one corner. You know this picture. It used to live on the fridge when you were little, held up by a round red magnet.</p>
<p>Your grandmother painted it. When she died, lenses and living patches like yours were still the stuff of science fiction.</p>
${sim("sunprints", "An imaginary painting. Switch on the fourth channel to lend your screen to the future for a moment. We still have to borrow an old colour to do it.", { mode: "postcard" })}
<p>You stand there for a long time. Every time you opened the fridge as a child those flowers swung out with the door. All these years you thought she'd painted a still life.</p>
<p>There's a note on the back. “Two tubes of paint, identical on the palette. One reflects ultraviolet, the other doesn't. One stroke of the brush, one look through the ultraviolet camera. Another stroke, another look. I could only see it in two goes. If you ever get to see it all at once, do tell me. <strong>Which flower did she land on?</strong>”</p>`,
    },
  ],

  ending: {
    title: "The thread keeps growing",
    html: `
<p>In episode 1 you closed one eye and lost a red dot. Here you are, looking with those same eyes at a picture you've known all your life, and you've gained a bee.</p>
<p>Four billion years ago, the first things to copy themselves in that soup may barely have registered which way the light was coming from. In time there were molecules that light could nudge, cells that could bend into a bowl, brains that could recognise a face. One day those brains built machines to help them think.</p>
${sim("strand", "The road this course has walked: from the first replicator to you today, and one step further.")}
<p>I wouldn't care to predict even the first little stretch of the next four billion years. Perhaps there'll be a garden under another sun. Children will paint in colours we have no names for and argue about just what shade of yellow an Earth flower was.</p>
<p>There's one thing we could do for them today. While the flowers are still here, leave them a painting.</p>
<p>Put in the layer you can't see, too.</p>`,
  },

  keep: "Four billion years of selection gave you eyes that see just a slice of the world, and the curiosity to ask what else is out there.",
  caveats: [
    { kind: "mainstream", text: "The 'petals' of a sunflower are the straps of the little flowers around its rim. Switches governing pigment production help set the size of the UV pattern, and the environment matters too. The sketches use two group means, roughly a third and three quarters of the length." },
    { kind: "simplified", text: "The four paints reduce each response to a small number. Actual cone sensitivities overlap, and the visual system compares neighbours and adapts to the light. The UV photograph and fourth channel on this screen both borrow visible colours." },
    { kind: "mainstream", text: "The squirrel monkey study measured colour discrimination. It can't tell us what the monkeys experienced, or whether an adult human could go from three channels to four. The one case in 24 came from a group selected for a particular inheritance pattern. It gives no population rate." },
    { kind: "estimate", text: "The 58% is a sequence identity, the fraction of positions that match in an alignment. It says nothing about success rates. The rod's ATP budget was estimated from mouse data including electrical currents. It doesn't apply to all photoreceptors or the whole eye." },
    { kind: "simplified", text: "The petal game assumes one boundary and perfect observations. The optic cup animation shows shape changes without modelling forces. The dark current drawing brings different parts of a cell together and leaves out other ions and signalling. The square law describes free diffusion in a uniform medium. Living tissue consumes oxygen too." },
    { kind: "mainstream", text: "The interim islet analysis covered 14 people, 12 of whom received the full dose. Ten of those 12 were independent of external insulin on day 365. That does not establish a permanent cure. Serious adverse events and two deaths were reported in the study population. The counts alone cannot establish causation or tell us the long-term risks." },
    { kind: "hypothesis", text: "AI soon surpassing human experts in research is the premise of the story. The thousand films in the lab are imaginary. Finding informative disagreements might speed up discovery. There is no timetable. Made-to-measure living patches, selective immune tolerance of a patch and the visit to the clinic are imagined possibilities." },
    { kind: "hypothesis", text: "The gallery, the painting, the living patch that adds a new sense and the garden under another sun are fiction. The two-person transplant report was concerned with survival of the tissue and safety. The restoration of sight in the story is a considerable leap." },
  ],
  sources: [
    "Todesco M et al. (2022). Genetic basis and dual adaptive role of floral pigmentation in sunflowers. <i>eLife</i> 11:e72072. (Wild sunflower patterns, figures 1 and 2)",
    "Nathans J, Thomas D, Hogness DS (1986). Molecular genetics of human color vision: the genes encoding blue, green, and red pigments. <i>Science</i> 232:193–202. (Three visual pigments)",
    "Douglas RH, Jeffery G (2014). The spectral transmission of ocular media suggests ultraviolet sensitivity is widespread among mammals. <i>Proceedings of the Royal Society B</i> 281:20132995. (Light the lens blocks)",
    "Mancuso K et al. (2009). Gene therapy for red–green colour blindness in adult primates. <i>Nature</i> 461:784–787. (Squirrel monkeys, colour discrimination and juice)",
    "Jordan G, Deeb SS, Bosten JM, Mollon JD (2010). The dimensionality of color vision in carriers of anomalous trichromacy. <i>Journal of Vision</i> 10(8):12. (One case in 24)",
    "Hayes T et al. (2025). Simulating 500 million years of evolution with a language model. <i>Science</i> 387:850–858. (A new green fluorescent protein)",
    "Eiraku M et al. (2011). Self-organizing optic-cup morphogenesis in three-dimensional culture. <i>Nature</i> 472:51–56. (Mouse cells forming an optic cup)",
    "Okawa H, Sampath AP, Laughlin SB, Fain GL (2008). ATP consumption by mammalian rod photoreceptors in darkness and in light. <i>Current Biology</i> 18:1917–1921. (A rod's night-time energy bill)",
    "Hirami Y et al. (2023). Safety and stable survival of stem-cell-derived retinal organoid for 2 years in patients with retinitis pigmentosa. <i>Cell Stem Cell</i> 30:1585–1596.e6. (Follow-up of the two transplant recipients)",
    "Reichman TW et al. (2025). Stem cell–derived, fully differentiated islets for type 1 diabetes. <i>New England Journal of Medicine</i> 393:858–868. (One-year results of the islet trial)",
  ],
};
