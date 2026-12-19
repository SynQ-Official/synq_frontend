/**
 * Labels for the "who accessed my data" list. The server sends a PsychologistAuditAction and a clinical role as plain
 * strings: a value this app does not know yet gets the generic `OTHER` line instead of a raw enum name.
 */
export type AccessLabels = { OTHER: string } & Record<string, string>;

export function accessLabel(labels: AccessLabels, key: string): string {
  return Object.prototype.hasOwnProperty.call(labels, key) ? labels[key] : labels.OTHER;
}
