/** Linear progress through a flow; the current step is announced to assistive technology. */
export function Stepper({ steps, current }: { steps: readonly string[]; current: number }) {
  return (
    <ol className="sb-stepper" aria-label="Progress">
      {steps.map((s, i) => (
        <li key={s} data-state={i < current ? "done" : i === current ? "current" : "todo"} aria-current={i === current ? "step" : undefined}>
          {s}
        </li>
      ))}
    </ol>
  );
}
