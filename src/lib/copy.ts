// Shared navigation and letter copy.
export const copy = {
  myShore: "My shore",

  nav: {
    sail: "Sail", write: "Write", globe: "Globe", mine: "My bottles",
    passport: "My passport", live: "Live mail", help: "How to play", challenge: "Practice bottle",
  },

  sea: {
    lead: "These routes show where letters have been picked up in the last 24 hours. A bottle can reach up to five readers. Each can reply or pass it on.",
    drifting: (n: number | string) => [`${n}`, n === 1 ? " bottle is drifting right now" : " bottles are drifting right now"] as const,
    loadingGlobe: "Loading the sea…",
    dragHint: "Drag to spin the globe",
    write: "Write a letter",
    beach: "Back to sea",
  },

  write: {
    placeholder: "Something you've been carrying, or something you want to say to a stranger far away…",
    hint: "Leave out names, phone numbers and social handles. Your message may be reviewed by AI before it goes to sea.",
    shortcut: "⌘ + Enter to send",
    send: "Send it to sea",
    sending: "Sealing the bottle…",
    sentTitle: "Your bottle is riding the waves.",
    sentBody: "When it washes up on someone's shore, you'll see its journey in My bottles.",
  },

  care: {
    title: "It sounds like a heavy day.",
    body: "A bottle takes a while to reach anyone. If you need someone to talk to right now, please reach out first.",
    korea: "Korea · Suicide prevention line",
    world: "Anywhere · find a free, confidential helpline",
    back: "Go back to my letter",
    anyway: "Send the bottle anyway",
  },

  beach: {
    looking: "The waves are bringing something in…",
    empty: "No bottles have washed up right now.",
    left: (n: number) => `${n} pickup${n === 1 ? "" : "s"} left today`,
    meta: (city: string, ago: string, n: number) => `From ${city} · sent ${ago} · reader #${n}`,
    trailTitle: "Left by earlier readers",
    someoneIn: (city: string) => `Someone in ${city}`,
    repliedSilently: "sent a reply",
    threwSilently: "quietly threw it back",
    reply: "Write back",
    throwBack: "Throw it back",
    replyPlaceholder: "Write back to this stranger on the other side of the world.",
    notePlaceholder: "A few words for the next reader (optional)",
    back: "Back",
    sendReply: "Send reply",
    sendThrow: "Throw it to sea",
    sending: "Sending…",
    sentReply: "Your reply is riding the waves back to the writer.",
    sentThrow: "Back to sea it goes. Someone on another shore will find it.",
    sunk: "This bottle passed its fifth shore and quietly ended its journey.",
    report: "Report this letter",
    reportConfirm: "Report it? You won't see this bottle again.",
    reported: "Reported. Thank you for telling us.",
    yes: "Report",
    cancel: "Cancel",
  },

  mine: {
    loading: "Loading…",
    none: "You haven't sent a bottle yet.",
    readBy: (n: number) => `${n} reader${n === 1 ? "" : "s"}`,
    replies: (n: number) => `${n} repl${n === 1 ? "y" : "ies"}`,
    status: {
      firstShore: "Drifting toward its first shore",
      nextShore: "Drifting toward the next shore",
      held: "Someone is reading it",
      sunk: "Journey complete",
      hidden: "Taken out of the sea",
    },
    sentFrom: (city: string) => `${city} (sent)`,
    from: (city: string | null) => `From someone in ${city ?? "somewhere"}`,
    keeper: "Lighthouse keeper · automatic reply",
    report: "Report",
    reportConfirm: "Report and hide this reply?",
  },

  errors: { generic: "Something went wrong. Please try again in a moment." },
  ago: {
    now: "just now",
    min: (n: number) => `${n}m ago`,
    hour: (n: number) => `${n}h ago`,
    day: (n: number) => `${n}d ago`,
  },
};
