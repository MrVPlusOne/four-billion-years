// The player reserves space for this short result beside the live experiment.
// The article keeps its full explanation, including the next thing to try.
export function learningResult(host: HTMLElement) {
  const line = document.createElement("output");
  // The full readout already announces changes. Avoid speaking every tick.
  line.setAttribute("aria-live", "off");
  line.className = "experiment-result learning-result";
  return (text: string) => {
    if (!line.parentElement) {
      if (!host.closest(".classroom")) return;
      host.querySelector(":scope > :is(.experiment-plate, .sim-canvas)")!.after(line);
    }
    if (line.textContent !== text) line.textContent = text;
  };
}
