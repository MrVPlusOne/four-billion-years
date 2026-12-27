# Credits of the films

What each film is made with, for its description page and for anyone who reuses the code. The exact
photograph behind a drawing is named in a comment beside that drawing.

## All films

- **Pictures:** drawn in code (TypeScript, Canvas and SVG) and photographed with a browser. No footage,
  stock video or image generator is used in the films, except for the painted plates of episodes 4 and 5 (named there).
  Some covers are different: see the end.
- **People and animals:** drawn after single photographs or old engravings that are CC0 or in the
  public domain. None needs a credit; we give one anyway. Outlines were measured by hand or with
  [OpenCV](https://opencv.org) (Apache 2.0: contours, GrabCut). No pose or segmentation model is used.
- **Movement:** written by hand. Nobody was filmed or traced from film. The mammoth of episode 4 walks like
  an elephant in photographs from 1887 and in one film (named there).
- **Music and sounds:** synthesized by `film/music.py` and `film/shorts_music.py`. No samples. The breath
  in the Shorts is cut from the narrator's own recording, and the one in episode 5 is the same voice, asked to
  breathe and to cough.
- **Narration:** Gemini text to speech, voice “Leda”.
- **Type:** Noto Serif SC, Noto Sans SC, Source Serif 4 and Inter (SIL Open Font License).

When a new drawing follows a photograph, use CC0 or public domain only, name it beside the drawing,
and add it here. Do not use tools whose licence forbids commercial use
(such as the first Sapiens).

## Episode 1 · 复制者 · Replicators

- Coastlines from Natural Earth. The boot on the present cover: Gerry Mountaineer catalogue (1964) and
  Liesel, Wanderschuhe.

## Episode 2 · 一锅沸腾的汤 · A Boiling Soup

- One CC0 photograph of a hand, for the cover (its page is not recorded). No other photograph is named.

## Episode 3 · 膜上的电池 · The Membrane Battery

- PxHere (CC0): 223
- L. A. Fuertes and others, Natural History of the Ground Squirrels of California (1918), fig. 25; National
  Park Service, golden-mantled ground squirrel. Old cover: two portraits on StockSnap (PJY3Y7010M,
  8I4ATM3V9B).

## Episode 4 · 四个字母 · Four Letters

- PxHere (CC0): 223, 655507, 750431, 751331, 1374224
- Commons: Photinus pyralis 179780353. Cleveland Museum of Art, Sinhalese Man (2018.221). iNaturalist:
  kirstie3 685594975, schoenitz 43529290.
- The mammoth passage has painted plates made with an image generator (GitHub Copilot): the frozen ground,
  the snowy steppe, the summer meadow, the drop of blood, the inside of the leg, the hemoglobin, the woman
  at the window and the still mammoth.
  They are in `src/plates/letters`. The mammoth was cut into jointed pieces and is moved by code.
- Its walk is read off the 24 photographs of a walking elephant in Eadweard Muybridge, Animal Locomotion
  (1887), plate 733, public domain. How its body tips, its head nods and its trunk swings was measured on
  “Elephant marching along” (Wikimedia Commons, CC BY-SA 4.0). No picture of that film is used.
- The mammoth's hemoglobin: Campbell and others, Nature Genetics 42, 536 (2010). Sequences: GenBank FJ716093
  and FJ716094 (mammoth), FJ716080 and FJ716083 (Asian elephant).

## Episode 5 · 蛋白质的折纸术 · Protein Origami

- Painted plates made with an image generator (GitHub Copilot): the mother and the child, the old book, the eye, the airway, the
  school hooks, the gate in the cell wall and the ribbons it folds from, the small molecule, the tablet, the woman at the window
  in five poses with the drawings between them (worked out from the poses by optical flow), the two at the door, the dinosaur's lake and the museum, the forest of nerve cells, the cow and the sheep. They are
  in `src/plates/origami`. Light, camera and whatever moves on them is code.
- The salty forehead: Quinton, Physiology 22, 212 (2007), with the Spanish book of 1606. The gate: Denning and
  others, Nature 358, 761 (1992), for the cooler cells; Fiedorczuk and Chen, Science 378, 284 (2022), for the two
  molecules that hold it; Middleton and others, NEJM 381, 1809 (2019), for the medicine.
- Protein Data Bank 1UBQ.
- The first, longer version also used PxHere 3745, 115309, 500545, 750431 and 1226729, iNaturalist 490401651
  (all CC0), Close up eye (Liam Welch, Commons), Albertaceratops Scale (Slate
  Weasel, Commons) and Albertaceratops (Rhiannon Dixon, PhyloPic).

## Episode 6 · 基因开关 · Gene Switches

- Painted plates made with an image generator (GitHub Copilot): the frog, the boy with his school report, the man at the
  microscope and the framed report, the couple in the cinema, the very old woman, the eight women, the mother at the window at
  two ages, the child's first steps, the son on the road and at the door, the placenta, the heart muscle, the mouse and the
  golden cells. They are in `src/plates/switches`. The walking child is a paper puppet moved by code.
- The school report of 1949: Lasker Foundation, “The ‘Failure’ Who Revolutionized Developmental Biology”. The cinema: François
  Jacob, The Statue Within. The woman of 114: Lee and others, Biochem Biophys Res Commun 525, 563 (2020).
- A child's cells in the mother: Bianchi and others, PNAS 93, 705 (1996), blood of eight mothers, up to 27 years on; Kara and
  others, Circulation Research 110, 82 (2012), mice; Bayes-Genis and others, J Heart Lung Transplant 24, 2179 (2005), hearts of women.
- iNaturalist (CC0): observation 87413841 (Andrew Deacon)
- Commons: Dollyscotland (Maltesedog).

## Episode 7 · 大合并 · The Great Merger

- PxHere (CC0): 750431
- Commons: Russian Imperial Family 1913 (Levitsky Studio), Glycine max root nodules (Isarnan), Root-nodule01
  (Louisa Howard). Cleveland Museum of Art 2018.221. Natural Earth.

## Episode 8 · 基因洗牌 · The Genetic Shuffle

- PxHere (CC0): 223, 312, 13067, 612946, 664957, 697812, 711520, 750431, 769868, 826386, 918922, 938709,
  1067392, 1204685, 1413405
- iNaturalist (CC0): 63059191, 225249288, 415463346, 519593265, 570813796, 662598066, 762295655, 764212394,
  772788070, 774477990
- Commons: Polydactyl Cat (Tiberdirks22), Alice queen2 (John Tenniel, 1871), A child sleeping (Alessandro
  Zangrilli). Jessie Tarbox Beals, cat (Schlesinger Library). President’s Malaria Initiative, three
  photographs. John H. White, DOCUMERICA (NARA 556144). Cornell University Library, c. 1904. Natural Earth.

## Episode 9 · 没有蓝图的身体 · Body Without a Blueprint

- PxHere (CC0): 478487, 537509, 579747, 721907, 764600, 826386, 941160
- iNaturalist (CC0): 26824694, 26824696, 47565568, 47565603, 149954178, 150465075, 221438373, 284616165,
  433370620, 436880879, 469627422, 469627451, 469627469, 714131070, 763336987
- Commons: Elephant in Africa (Laurent Marx), Newborn baby sleeps in a basket (Elizabeth), Knockout
  Mice5006-300 (Maggie Bartlett, NHGRI), Enlarged c elegans (NHGRI), Arthrobotrys triple ring (Izmi
  Gigavista), Cheetah walking (Joselodos), Danio rerio port (Soulkeeper), Lissotriton helveticus larva
  (MarioM), mounted house mouse (Wuselig), Male polydactyl grey house cat (Brian0918), Polydactyl kitten
  (Snake-eyes01), chicken and mallard feet (Judgefloro, AnRo0002). Books: Balfour (1885), Ewart (1899),
  Nordisk familjebok.

## Episode 10 · 从小鼠到大象 · Mice and Elephants

- PxHere (CC0): 223, 7835, 500545, 552443, 750431, 764600, 818173, 937876, 941160, 1197014, 1282279,
  1416368, 1569833
- iNaturalist (CC0): 148763671, 221438373, 230461944, 258810323, 284616165, 450987664, 465751865, 547870516,
  631702355, 697518593, 709700732, 755924803, 762045347, 775935479, 776006276
- Commons: Elephant in Africa (Laurent Marx), army and soldier ants and Solenopsis invicta (Alexander Wild),
  two Marine Corps Marathon photographs (Scott Schmidt), Calosoma scrutator (Alejandro Santillana), Tenebrio
  molitor (Francisco Welter-Schultes), Anax junius (Andrew J. Cattoir, NPS), bee-eater (Jose Lodos
  Benavente), macro of an eye (Mahmoud Hassan Fouda), Pixella15537 (Pixel.la), Close up eye (Liam Welch),
  Newborn baby sleeps in a basket (Elizabeth). Books: Galileo (1638), Drury (1782), Gray’s Anatomy (1918).

## Episode 11 · 两台学习机 · Two Learning Machines

- PxHere (CC0): 223, 612946, 719132, 750431, 892660, 934029, 940568, 1169386, 1416368
- iNaturalist (CC0): 436880879
- Commons: CajalHippocampus (1911), White rabbit with blue eyes on a rock (Joselodos), Knockout Mice5006-300
  (Maggie Bartlett). US Navy (Brian Morales). Camp Funston ward (Otis Historical Archives, 1918). Gray’s
  Anatomy.

## Episode 12 · 身体里的叛徒 · Traitors Within

- PxHere (CC0): 312, 175923, 478487, 506829, 548318, 658700, 834629, 944366, 1102612
- iNaturalist (CC0): 228113017
- Commons: three Tasmanian devils (Mathias Appel), devil’s skull (Britannica, 1911), Bobcat2, bowhead whales
  (Vicki Beaver and NOAA), Haeckel’s Anthropogenie (1877), elephant (Laurent Marx), free-tailed bat (Ann
  Froschauer, USFWS). Library of Congress, White House possum (1929). New Student’s Reference Work (1914).
  Natural Earth.

## Episode 13 · 老规矩，新工具 · Old Rules, New Tools

- PxHere (CC0): 223, 101870, 611464, 750554, 942747, 1043471, 1209691, 1226166, 1226729
- Commons: Newborn baby sleeps in a basket (Elizabeth), COVID-19 vaccination (Lisa Ferdinando, DoD),
  Tiktaalik model (Ryan Schwark). Gray’s Anatomy.

## Episode 14 · 接下来的四十亿年 · The Next Four Billion Years

- PxHere (CC0): 52, 223, 7835, 12724, 138638, 655367, 660463, 695723, 697812, 698820, 714486, 750431,
  750554, 873511, 876453, 941160, 1025994, 1043976, 1094488, 1179849, 1200386
- iNaturalist (CC0): 538924847
- Commons: Elephant in Africa (Laurent Marx), Mammut NDH 1, mammoth calf at the Neandertalmuseum, Museum
  Zeitsprung mammoth (Dreizung), Enlarged c elegans (NHGRI), Arthrobotrys triple ring (Izmi Gigavista).
  Eastern bluebird (Dan Sudia, USFWS).

## Short · 两条边 · This Can’t Stand Having an Edge

- Commons: Right hand palm against wall (OpalYosutebito), Allergy test on arm (Ar945), thumb print
  (BioMicroV 002 JL).

## Short · 不是你点亮的 · You Never Switched These On

- PxHere (CC0): 835255, 1349439
- Julia Margaret Cameron, Julia Duckworth (1867). The people of the village are drawn and moved by hand,
  without a model.

## 封面 · Covers

- Episodes 1 and 2: drawn in code. Episode 3 and the Short 两条边: a frame of a film with a few words.
- Episodes 4 to 13, the bonus and the Short 不是你点亮的: painted by an image generator (GPT Image, through
  GitHub Copilot) after ideas and compositions of the films, then checked and corrected by eye (the legs of
  insects, the necks of lizards). Words and the label 四十亿年 are set in Noto Serif SC and Source Serif 4.
- The photographs below stand behind earlier covers drawn in code, several of them still in `src/film/thumbs/`.
- PxHere (CC0): 460611
- iNaturalist (CC0): 378299452, 490401651, 490587618, 547870516, 685594975
- Commons: two Tasmanian devils (Vassil), Newborn baby sleeps in a basket (Elizabeth), eye (Mahmoud Hassan
  Fouda), Pixella15537, cats (Brian0918, Andy Li, Marko Blažević, Harald Falk). Carolina wren (Keenan Adams,
  USFWS). StockSnap PJY3Y7010M and 8I4ATM3V9B.

## 短片封面 · Covers of the Shorts

- PxHere (CC0): 1349439
- StockSnap PJY3Y7010M and 8I4ATM3V9B.
