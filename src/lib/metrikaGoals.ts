type Goal = "lead_success" | "calculator_complete" | "phone_click" | "email_click";

let send: ((goal: Goal) => void) | undefined;

export function reachGoal(goal: Goal) {
  try {
    send?.(goal);
  } catch {
    // A blocked or broken analytics tag must not interrupt a successful request.
  }
}

// Installed only by the consent-gated counter on production hosts.
export function enableGoals(report: (goal: Goal) => void) {
  send = report;
  function onClick(event: MouseEvent) {
    if (event.defaultPrevented || !(event.target instanceof Element)) return;
    const link = event.target.closest<HTMLAnchorElement>("a[href]");
    if (link?.protocol === "tel:") reachGoal("phone_click");
    if (link?.protocol === "mailto:") reachGoal("email_click");
  }
  document.addEventListener("click", onClick);
  return () => {
    document.removeEventListener("click", onClick);
    send = undefined;
  };
}
