// Connects the page's controls to a shape's number.
import type { Dial } from "./shapes";

type Change = (value: number) => void;

function tidy(value: number, { min, max, step }: Dial) {
  const stepped = min + Math.round((value - min) / step) * step;
  return Number(Math.min(max, Math.max(min, stepped)).toFixed(6));
}

/** Arrow keys move one step, Page Up and Page Down ten, Home and End to the limits. */
function listenToKeys(element: HTMLElement, dial: Dial, get: () => number, change: Change) {
  element.addEventListener("keydown", (e) => {
    const { key } = e;
    const steps = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 10, PageDown: -10 }[key];
    if (steps === undefined && key !== "Home" && key !== "End") return;
    e.preventDefault();
    change(key === "Home" ? dial.min : key === "End" ? dial.max : get() + steps! * dial.step);
  });
}

export function connectDial(root: HTMLElement, dial: Dial, onChange: Change) {
  const number = root.querySelector<HTMLElement>(".number")!;
  let value = dial.start;
  const change = (next: number) => {
    next = tidy(next, dial);
    if (next === value) return;
    value = next;
    number.textContent = dial.write(value);
    number.setAttribute("aria-valuenow", String(value));
    onChange(value);
  };

  // The whole range is about 260 pixels of dragging, whatever the numbers are.
  const perPixel = (dial.max - dial.min) / 260;
  let from: { id: number; x: number; value: number } | undefined;
  number.addEventListener("pointerdown", (e) => {
    if (e.button || from) return;
    from = { id: e.pointerId, x: e.clientX, value };
    number.setPointerCapture(e.pointerId);
  });
  number.addEventListener("pointermove", (e) => {
    if (e.pointerId === from?.id) change(from.value + (e.clientX - from.x) * perPixel);
  });
  const end = (e: PointerEvent) => {
    if (e.pointerId === from?.id) from = undefined;
  };
  number.addEventListener("pointerup", end);
  number.addEventListener("pointercancel", end);
  listenToKeys(number, dial, () => value, change);

  // Fine-grained dials take a bigger step per click, so a click is visible.
  const click = Math.max(dial.step, (dial.max - dial.min) / 20);
  const jump = dial.step === 1 ? 1 : click;
  root.querySelectorAll<HTMLElement>("[data-step]").forEach((button) =>
    button.addEventListener("click", () => change(value + Number(button.dataset.step) * jump))
  );
}

export function connectSphere(root: HTMLElement, dial: Dial, onChange: Change) {
  const dots = [...root.querySelectorAll<SVGCircleElement>(".dot")];
  let value = dial.start;
  const change = (next: number) => {
    next = tidy(next, dial);
    if (next === value) return;
    dots[value].removeAttribute("data-on");
    value = next;
    dots[value].setAttribute("data-on", "");
    root.setAttribute("aria-valuenow", String(value + 1));
    onChange(value);
  };
  const nearest = (e: PointerEvent) => {
    const box = root.getBoundingClientRect();
    const x = ((e.clientX - box.left) / box.width) * 208 - 104;
    const y = ((e.clientY - box.top) / box.height) * 208 - 104;
    const far = dots.map((dot) => Math.hypot(dot.cx.baseVal.value - x, dot.cy.baseVal.value - y));
    change(far.indexOf(Math.min(...far)));
  };
  root.addEventListener("pointerdown", (e) => {
    root.setPointerCapture(e.pointerId);
    nearest(e);
  });
  root.addEventListener("pointermove", (e) => {
    if (e.pointerType === "mouse" || e.buttons) nearest(e);
  });
  listenToKeys(root, dial, () => value, change);
}
