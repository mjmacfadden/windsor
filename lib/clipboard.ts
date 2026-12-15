// Copies text, falling back to a prompt the person can copy from when the browser
// refuses (Safari does after an await; some embedded browsers always do).
export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    window.prompt("Copy this link:", text);
    return false;
  }
}
