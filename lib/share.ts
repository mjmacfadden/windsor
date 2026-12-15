// Builds the original-style card links: /?to=…&from=…&message=…&imageId=…&hide=true
// These still work, so links people shared from the old site keep opening.
export type CardFields = { designId?: string; to: string; from: string; message: string };

export function cardQuery(card: CardFields, viewOnly: boolean): string {
  const params = new URLSearchParams({
    to: card.to,
    from: card.from,
    message: card.message,
    imageId: card.designId ?? "0",
  });
  if (viewOnly) params.set("hide", "true");
  return params.toString();
}
