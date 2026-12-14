export const METRIKA_ID = 111045873;

declare global {
  interface Window {
    ym?: (id: number, action: 'reachGoal' | 'hit', target: string, params?: Record<string, string>) => void;
  }
}

// Contact clicks. In Yandex Metrica each goal needs a matching
// "JavaScript event" goal with the same identifier.
export function reachContactGoal(goal: 'whatsapp_click' | 'call_click', coworkingName: string) {
  // Separate parameter names keep calls and WhatsApp apart in the "Visit
  // parameters" report, which does not split by goal.
  const param = goal === 'whatsapp_click' ? 'coworkingName' : 'callCoworkingName';
  window.ym?.(METRIKA_ID, 'reachGoal', goal, { [param]: coworkingName });
}
