// Practice bottles never enter the shared sea or use a pickup.
export const postcards = [
  {
    city: "Tokyo",
    text: "I missed the last train in Shibuya. For once I had that enormous crossing almost to myself. The vending machine gave me a warm can of coffee and I walked home under the neon.",
    choices: ["Seoul", "Tokyo", "Shanghai"],
    hint: "Look for the capital of Japan.",
  },
  {
    city: "Lisbon",
    text: "I rode the little yellow 28 all the way up the hill today. The tram squeaked around a corner and suddenly there was the Tagus, shining between two walls of blue and white tiles.",
    choices: ["Lisbon", "Rome", "Athens"],
    hint: "My city is in Portugal.",
  },
  {
    city: "Sydney",
    text: "My daughter thinks the white sails of the Opera House belong to a ship that forgot to leave the harbour. We took the ferry past it this morning. I think she might be right.",
    choices: ["Vancouver", "Auckland", "Sydney"],
    hint: "My shore is in Australia.",
  },
  {
    city: "Cairo",
    text: "Every Friday my grandfather and I watch the little sailboats on the Nile. Today the air was clear enough to see the pyramids beyond the rooftops. He held my hand the whole time.",
    choices: ["Nairobi", "Cairo", "Istanbul"],
    hint: "My city is in Egypt.",
  },
  {
    city: "New York",
    text: "It started snowing halfway across the Brooklyn Bridge. A stranger lent me half her umbrella. We didn't talk until we got to Manhattan, then we both said thank you at once.",
    choices: ["New York", "Toronto", "Chicago"],
    hint: "People call this city the Big Apple.",
  },
  {
    city: "Seoul",
    text: "My first night here, I ate instant noodles on the bank of the Han River. Tonight I came back with three friends and four pairs of chopsticks. It finally feels like home.",
    choices: ["Taipei", "Bangkok", "Seoul"],
    hint: "My city is the capital of South Korea.",
  },
];

export type Postcard = typeof postcards[number];

export function deck(stamps: string[], live: boolean) {
  const remaining = postcards.filter((card) => !stamps.includes(card.city));
  const [first, second, third] = [...remaining, ...postcards.filter((card) => stamps.includes(card.city))];
  // The Sail shortcut always heads to the gold bottle, even with live mail.
  return [live ? "live" : third, first, second] as const;
}

export function readStamps(raw: string | null): string[] {
  try {
    const cities: unknown = JSON.parse(raw ?? "[]");
    if (!Array.isArray(cities)) return [];
    return postcards.map((card) => card.city).filter((city) => cities.includes(city));
  } catch {
    return [];
  }
}
