# Course plan: episodes 3 to 13

The whole course is one story: about four billion years ago something began to copy
itself (episode 1); physics at the scale of molecules gave it a skin and a battery
(episode 2); everything after is what replicators built inside those limits, and the
alliances and betrayals along the way. This file fixes, for each episode, its question,
its spine, and the exact hand-over to the next episode, so episodes written by
different people link tightly. Inside an episode the writer chooses the details:
the bets, stories and figures listed here are strong suggestions, not a checklist.
Check every fact; the numbers below are starting points.

Titles and one-line subtitles are in `src/content/types.ts` (`PLAN`); use them as the
episode's `title` and `subtitle`. Read `docs/WRITING.md` first.

Threads to keep pulling (call back by name, both languages):

- **Replicators and free riders** (ep 1): selection, drift, no foresight, patches; the
  free rider in the soup; selfish DNA (transposons, the wrinkled pea).
- **The diffusion limit** (ep 2): fine within a millimetre, hopeless beyond; random
  collisions do all the delivering.
- **The membrane battery** (ep 2 and 3): pump protons to one side, let them run back
  through a turbine; a wall is also a battery.
- **Levels** (ep 2): when a membrane bag made selection act on two levels, a new
  individual was born; every new level has to tame its own free riders.
- **Two kinds of why** (ep 1): how it works in one lifetime vs how it came about over
  many generations.

Every episode: an opening phenomenon with a bet; 4 or 5 acts; at least one figure
that animates a process; one discovery story at most per act; an ending that hands
over with the line given below.

---

## 3 · 你为什么要呼吸 / Why You Breathe

*膜上的质子电池 / A proton battery in a membrane.* ~50 min. Picks up ep 2's last line
("你吸的每一口气，都是为了让这些水坝一直蓄满水").

- **Opening:** you lose 10 kg of fat. Where does it go? Bet: burned into heat /
  turned into muscle / out in sweat and urine / breathed out. About 84% leaves as CO₂
  through the lungs (Meerman & Brown, BMJ 2014). Two ledgers: atoms (the carbon is
  breathed out) and energy (the electrons did the work).
- **Burning without fire:** food's electrons run "downhill" to oxygen. All at once is a
  flame; in many small steps each drop can do work. Figure: an electron staircase
  where each step pumps protons across the membrane.
- **The battery:** the chain pumps protons; ATP synthase (ep 2's turbine) lets them
  back. Story: Peter Mitchell's chemiosmotic idea (1961), ridiculed for years, worked
  on from his own country-house lab, Nobel 1978.
- **Poisons as experiments** (the episode's centre, a playable "control desk" with the
  chain, the gradient and the turbine): predict first, then press. Cyanide blocks the
  end of the chain: everything stops. DNP pokes holes in the membrane: protons leak
  back, fuel burns furiously, energy becomes heat (sold as a diet pill in the 1930s,
  killed people). Then the reveal: brown fat in babies and hibernating animals leaks
  protons on purpose (UCP1) to make heat.
- **Why oxygen:** the best electron sink there is. It was once a poison: cyanobacteria
  run the machine backwards, using light to push electrons uphill out of water, and
  their waste oxygen flooded the air about 2.4 billion years ago (Great Oxidation
  Event).
- **Hand-over:** the pumps and the turbine are made of dozens of protein parts, each
  one's shape written in DNA. End: "这台涡轮由几十个蛋白质零件拼成，每一个零件的样子都写在 DNA 里。一串字母，怎么变成一台机器？下一集：**信息**。" / "...How does a string of letters become a machine? Next episode: **Information**."

## 4 · 信息 / Information

*从基因到蛋白的查表 / From gene to protein, by lookup table.* ~50 min.

- **Opening:** put a firefly gene into a tobacco plant and the plant glows (1986); put
  the human insulin gene into bacteria and they make human insulin (1978). Bet: will a
  firefly gene work in a plant? Why should it? Because every living thing reads the
  same code: one ancestor.
- **DNA as text:** four letters, pairs (A–T, G–C) make copying obvious ("It has not
  escaped our notice", Watson & Crick 1953). Callback: ep 1's replicator, now with a
  template.
- **The lookup table:** three letters per word. Bet: why three? (4² = 16 < 20 amino
  acids, 4³ = 64.) Figure: a ribosome animation reading codons and chaining amino
  acids; a one-letter insertion shifts the frame and garbles everything after it.
- **A code built to forgive?** Similar codons code similar amino acids, so typical
  mistakes do little harm. (Freeland & Hurst 1998: better than about a million random
  codes; mark as debated.)
- **Accuracy is bought with energy:** kinetic proofreading (Hopfield 1974): checking
  twice costs energy and buys accuracy, the same trade as ep 1's error threshold.
- **The ribosome's heart is RNA:** the machine that makes proteins is itself mostly RNA
  catalysing the reaction, a strong hint of ep 1's RNA world.
- **Hand-over:** a protein comes out as a 1D string of 20 kinds of letter, yet the
  turbine is a 3D machine. "一条一维的字符串，怎么自己变成一台三维的机器？下一集：**蛋白质**。"

## 5 · 蛋白质 / Proteins

*一维字符串折成三维机器 / A string that folds into a machine.* ~50 min.

- **Opening:** Anfinsen (1950s–60s, Nobel 1972) unfolded ribonuclease completely with
  urea, removed the urea, and it folded back and worked again. Bet on the outcome. The
  sequence alone holds the shape.
- **How does it find the shape?** Levinthal's paradox: trying shapes at random would
  take longer than the age of the universe; bet on how long folding actually takes
  (microseconds to seconds). Answer: a funnel-shaped energy landscape (callback: ep 1's
  landscape) and the hydrophobic effect (callback: ep 2: oily side chains hide inside).
  Figure: a 2D bead chain (water-fearing and water-loving beads) folding with jiggling
  (reuse the ep 2 bead-model idea).
- **Shape is function:** enzymes speed reactions enormously (orotidine decarboxylase:
  from about 78 million years to milliseconds, Radzicka & Wolfenden 1995). Bet. Figure:
  a reaction barrier you can lower and the rate that follows.
- **One letter, one disease:** sickle-cell haemoglobin, one amino acid swapped, sticks
  into fibres. Plants the seed for ep 8 (malaria and two copies).
- **A replicator made of protein:** prions template their misfold onto good copies
  (mad cow disease). Callback ep 1: anything that gets itself copied.
- **Evolution's record:** amino acids in contact change together over evolution;
  reading those co-changes across thousands of related sequences reveals the shape
  (the idea behind modern structure prediction, AlphaFold, Nobel 2024). Keep it about
  evolution's record, not about AI.
- **Hand-over:** every cell in your body holds the same genome, yet a neuron and a
  liver cell are nothing alike. "同一份基因组，怎么造出两百多种完全不同的细胞？下一集：**细胞怎么计算**。"

## 6 · 细胞怎么计算 / How Cells Compute

*同一份基因组，不同的开关 / One genome, many switch settings.* ~50 min.

- **Opening:** John Gurdon (1962) put the nucleus of a frog's gut cell into an egg and
  got a swimming tadpole; Dolly the sheep (1996). Bet: can an adult cell's nucleus make
  a whole animal? Nothing was thrown away; it was switched off.
- **A logic gate in a bacterium:** the lac operon (Jacob & Monod): lactose genes on
  only when lactose is present and glucose absent. Figure: the switch as a small
  animated circuit with two inputs.
- **Switches that remember:** two genes that repress each other make a toggle with two
  stable states (Gardner, Cantor & Collins 2000); positive feedback locks a decision
  in. A cell type is a stable state. Waddington's landscape (callback: ep 1's
  landscape, now for one cell's fate). Figure: toggle with noise flipping.
- **Resetting the switches:** Yamanaka (2006): four factors turn a skin cell back into
  a stem cell. Bet.
- **Noise:** two identical cells in the same dish behave differently because the
  molecules are few (Elowitz et al. 2002), the boiling soup of ep 2 again.
- **Hand-over:** bacteria compute with small genomes in small cells; your cells are
  thousands of times bigger, with a nucleus and little power stations inside. "这样又大又复杂的细胞，是从哪里来的？下一集：**大合并**。"

## 7 · 大合并 / The Great Merger

*你的细胞里住着细菌的后代 / Your cells house the descendants of bacteria.* ~45 min.

- **Opening:** your mitochondria have their own DNA, a small ring like a bacterium's,
  and you got all of it from your mother. Bet: how many genes on it? (37.)
- **The evidence and the story:** Lynn Margulis's 1967 paper, rejected about fifteen
  times. Double membranes, bacterial-style ribosomes, division by splitting, antibiotic
  sensitivity. Figure: a host cell engulfing a bacterium that does not get digested.
- **Why it changed everything:** more membrane for the battery (ep 3) inside one cell,
  so energy per gene shoots up, which may be what let complex cells afford big genomes
  (Lane & Martin 2010; hypothesis).
- **Taming a partner:** most of the guest's genes moved into the host's nucleus over
  time, leaving 37; inheritance down one line (the mother) aligns the guest's interest
  with the host's (callback: ep 1/2 free riders and levels). Figure: genes migrating
  from the guest to the nucleus over generations.
- **A second merger:** chloroplasts were cyanobacteria (ep 3's oxygen makers).
- **Hand-over:** passing mitochondria only through one parent is one answer to
  conflict, and it is tied up with sex. But sex itself is a puzzle: an asexual female
  leaves twice as many grandchildren. "既然这么亏，为什么几乎所有复杂的生物都要有性？下一集：**性与遗传**。"

## 8 · 性与遗传 / Sex and Heredity

*一颗皱豌豆，从 DNA 到指尖 / A wrinkled pea, from DNA to fingertip.* ~50 min.

- **Opening:** the twofold cost of sex. Bet: in a population of sexual animals, one
  female starts reproducing alone; after 10 generations, what share are her clones?
- **Mendel without memorizing:** two copies, shuffle, give one: 3:1 falls out. Figure:
  shuffle peas yourself, then fast-forward many crosses. The wrinkled pea's whole
  chain (ep 1 planted it): a transposon in the starch-branching enzyme gene → less
  starch, more sugar → seed takes up more water → shrivels when it dries (Bhattacharyya
  et al. 1990).
- **Why sex pays:** Muller's ratchet (an asexual line can only accumulate damage; the
  best class is lost click by click) and the Red Queen (parasites keep evolving;
  shuffling keeps a moving target). Hypotheses; say so. Figure: the ratchet clicking
  in an asexual pond beside a sexual one.
- **Two copies as insurance and as a trade-off:** sickle cell (ep 5) protects against
  malaria in one copy, harms in two.
- **Most traits are many genes:** height is thousands of small effects adding to a bell
  curve; what heritability does and doesn't mean.
- **Hand-over:** a fertilized egg carries the genome but no picture of a body. "一个细胞，没有图纸，怎么长出头、手指和脚趾？下一集：**发育**。"

## 9 · 发育 / Development

*没有蓝图的身体 / A body without a blueprint.* ~45 min.

- **Opening:** Spemann and Mangold (1924) grafted a small piece of one newt embryo
  onto another and got a second body, built from the host's own cells. Bet. A few
  cells told the others what to become.
- **Where am I?** Morphogen gradients and thresholds (Wolpert's French flag). Figure:
  a gradient and cells reading it into stripes.
- **Patterns from nothing:** Turing (1952): two diffusing chemicals that react make
  spots and stripes (callback: ep 2 diffusion). Figure: a reaction–diffusion pattern
  you can seed and tune.
- **One toolkit for all animals:** Hox genes; flies with legs where antennae should
  be; a mouse eye gene (Pax6) makes eyes on a fly's legs (Halder, Callaerts & Gehring
  1995). Callback: ep 1's eyes and octopus.
- **Sculpting by death:** fingers separate because the cells between them die on cue;
  ducks keep the webbing.
- **Hand-over:** thirty trillion cells, and each must be within about 0.2 mm of a
  capillary (ep 2). "这么大的身体，怎么让每一个细胞都喘得上气？下一集：**身体**。"

## 10 · 身体 / Bodies

*对扩散极限的工程解 / Engineering around the diffusion limit.* ~45 min.

- **Opening:** why are there no insects the size of elephants? Bet. Insects breathe
  through tubes by diffusion (ep 2's square law); in the oxygen-rich Carboniferous,
  dragonflies reached about 70 cm wingspan.
- **Scaling:** surface grows as length², volume as length³; metabolic rate grows
  roughly as mass^¾ (Kleiber). A mouse's heart races, an elephant's plods; many
  mammals get a similar number of heartbeats per life (rough). Figure: scale an animal
  and watch what breaks.
- **Plumbing:** branching trees fill space (lungs about the area of half a tennis
  court; capillaries everywhere). Figure: a branching network growing until every
  cell is close enough.
- **Control loops:** blood sugar held steady by insulin and glucagon; diabetes as a
  broken loop; a delay makes a loop oscillate. Figure: a glucose loop with a meal, a
  dial for the hormone response and for delay.
- **Heat:** big animals keep heat, small ones lose it (ep 3's brown fat again).
- **Hand-over:** a body also has to react in milliseconds to a changing world, and
  fight invaders that evolve faster than it does. "身体里有两台会学习的机器。下一集：**体内的两台学习机**。"

## 11 · 体内的两台学习机 / Two Learning Machines Inside You

*神经与免疫 / Nerves and immunity.* ~55 min.

- **Opening:** you have a few hundred antibody gene pieces, yet can make antibodies
  against molecules that never existed before (lab-made chemicals). Bet: how many
  different antibodies can your body make? (On the order of 10¹¹ or more.)
- **Evolution inside you:** clonal selection (Burnet); pieces shuffled to make each B
  cell unique (Tonegawa); in germinal centres, copies mutate fast and the best binders
  are kept (affinity maturation). Ep 1's three ingredients, running for days inside a
  lymph node. Figure: a germinal centre evolving better antibodies.
- **Self and not-self:** cells that attack your own body are weeded out early;
  vaccines are a rehearsal (sets up ep 13).
- **Nerves run on the membrane battery:** an action potential is a wave of channels
  opening and ions rushing through (Hodgkin & Huxley, squid axon). Figure: a spike
  travelling along an axon, with myelin on and off.
- **Learning:** the genome (about 20,000 genes) cannot list 10¹⁴ synapses, so it
  writes rules: connections used together strengthen (Hebb, long-term potentiation).
- **Hand-over:** both machines protect the body as a whole. But the body's own cells
  are replicators too. "如果身体里的细胞自己不想合作了呢？下一集：**层级之间的冲突**。"

## 12 · 层级之间的冲突 / Conflict Between Levels

*病毒、癌症、衰老 / Viruses, cancer, ageing.* ~45 min.

- **Opening:** Tasmanian devils pass a cancer to each other by biting; a dog cancer
  (CTVT) has been passed between dogs for thousands of years: cancer cells that became
  a parasite species. Bet.
- **Cancer is the free rider of the body** (ep 1 and 2): cells that copy for
  themselves; checkpoints and suicide programmes as the body's policing; tumours evolve
  inside a patient. Peto's paradox: elephants have many cells but not much cancer; they
  carry about 20 copies of the p53 guard gene (Abegglen et al. 2015). Figure: a tissue
  where mutations accumulate and checkpoints catch most rogue clones.
- **Viruses are pure information** (ep 4): about 8% of your genome is old retroviruses;
  syncytin, which builds the placenta, came from a virus.
- **Why we age:** selection weakens with age (Medawar; Williams's antagonistic
  pleiotropy; the disposable soma). Figure: the strength of selection falling with age.
- **Hand-over:** "复制、扩散、电池、查表、折叠、开关、合并、洗牌、并行的局部规则、学习：这些规律，今天的人已经学会拿来当工具了。下一集：**用这几条规律读懂今天**。"

## 13 · 用这几条规律读懂今天 / Reading Today with a Few Old Rules

*mRNA 疫苗、CRISPR、耐药、减重药.* ~45 min. Written by the owner; reworked 2026-12-20.

- The frame: each of today's tools got stuck somewhere (the body's defences, or
  evolution hitting back) and the episode shows how people got past it, using the old
  rules where they explain something rather than as tags. Why mRNA took thirty years:
  delivery, the RNA alarm (Karikó's modified letter), and locking the spike in its
  before shape (with the RSV payoff). CRISPR: the search, how cuts are repaired, the
  sickle-cell switch and its bedside outcome. The giant dish and three-drug HIV therapy.
  GLP-1 drugs: a two-minute signal made to last a week, and what happens when people stop.
- The closing: five scenes the course never covered (hand gel and norovirus, a cold and
  leftover antibiotics, a glass of milk, an edited patient's children, two babies with
  borrowed antibodies). The reader predicts what happens, then picks a reason, then sees
  feedback linking back to where each rule was taught. Then the thread from the first
  replicator to the reader, retold in a few lines.
- **Hand-over:** the course ends but the thread doesn't; the tools that read and write it
  keep getting smarter. "番外篇里，我们带着这些老规矩，放开胆子往前猜一猜。"

## 番外 · 接下来的四十亿年 / The Next Four Billion Years

*生命是一种东西，还是一件事？* Episode 14 in the code, shown as 番外篇 / Bonus episode.
Pick up episode 13’s question with a worm in the permafrost. Which parts of a
living thing would we need to send into the future?

1. **Two drawers.** Compare keeping every atom with keeping the DNA. What
   keeps the machinery running when individual parts wear out?
2. **A second factory.** Build from instructions, then pass a copy on. Trace
   which changes children can inherit and which require a teacher.
3. **A pot of programs.** Copy a letter, a tune and a rule. Which parts of a
   simulation really happen?
4. **One bit of memory.** Put a price on a single physical operation. Compare
   the work of a cell and a computer before asking what can travel in a file.
5. **Yesterday's last note.** Change one mechanical bird's memory. Test how
   much a wiring diagram can tell us about the brain it came from.
6. **A ticket to Saturn.** Move from recognising a singer to the harder
   question of whose life continues.
7. **The first night.** Start with Tierra. Then change the selection rule in
   a fictional population of singers and see who still listens.
8. **Who fixes the aerial?** Compare families within one island and whole
   bands spreading between islands. Ask when partners become one organism.
9. **Between notes.** Give the reply time to arrive. Who keeps things going
   while the singer waits?
10. **When the stars go out.** Follow the energy bill into a cooling universe.
   Can thinking continue indefinitely?

The article opens by saying what the ten acts are for: acts 1 to 5 pack what life has
to take along, acts 6 to 10 test it on the road. Each act asks one question near its
start and closes on `found()`, the one line it hands on. Side threads that don't serve
that question stay out.

The three future scenes sit in `fiction()` boxes, and the opening says they will come.
The ending writes four lines of a plan and leaves the fifth, what it is all for, to the
reader, with the writing box right where it is asked. Then it returns to the blind spot
of episode 1 and lights up the whole strand.
