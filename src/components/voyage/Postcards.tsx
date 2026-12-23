import { useState } from "react";
import { postcards, type Postcard } from "@/lib/voyage";
import { Button } from "../ui";
import { Icon } from "./PixelArt";

export function Challenge({ card, collected, complete, onStamp, onClose, onWrite }: {
  card: Postcard;
  collected: boolean;
  complete: boolean;
  onStamp: () => void;
  onClose: () => void;
  onWrite: () => void;
}) {
  const [alreadyEarned] = useState(collected);
  const [attempts, setAttempts] = useState<string[]>([]);
  const solved = attempts.includes(card.city);
  return (
    <div>
      <p className="kicker">Practice bottle · Fictional letter</p>
      <h2 className="panel-title">Which shore sent this?</h2>
      <article className="paper unfold rounded-xl p-5 text-lg leading-relaxed">{card.text}</article>
      <div aria-live="polite">
        {solved ? (
          <div className="enter mt-5 text-center">
            <div className="stamp mx-auto"><Icon name="star" />{card.city}</div>
            {complete && !alreadyEarned && <p className="mt-5 text-lamp">Passport complete! Three stars now sail with you.</p>}
            <p className="mt-4 text-sm">{alreadyEarned ? "Correct! You have this stamp." : "Correct! New stamp in your passport."}</p>
          </div>
        ) : (
          <>
            <div className="mt-5 flex flex-wrap gap-2">
              {card.choices.map((city) => (
                <Button key={city} variant="ghost" size="md" className="grow" disabled={attempts.includes(city)}
                  onClick={() => {
                    setAttempts([...attempts, city]);
                    if (city === card.city && !collected) onStamp();
                  }}>
                  {city}
                </Button>
              ))}
            </div>
            {attempts.length > 0 && <p className="mt-4 text-sm text-lamp">Try again. {card.hint}</p>}
          </>
        )}
      </div>
      {solved && <div className="mt-5 flex flex-wrap gap-2">
        <Button size="md" variant="ghost" className="grow" onClick={onClose}>Keep sailing</Button>
        <Button size="md" className="grow" onClick={onWrite}>Write a real letter</Button>
      </div>}
    </div>
  );
}

export function Passport({ stamps, onPlay }: { stamps: string[]; onPlay: (card: Postcard) => void }) {
  return <>
    <p className="kicker">{stamps.length} / {postcards.length} stamps</p>
    <h2 className="panel-title">My passport</h2>
    <p className="mb-6 text-sm text-foam/80">{stamps.length === postcards.length
      ? "Every shore discovered! Choose a stamp to read the letter again."
      : "Guess the city in each practice letter to collect its stamp. Pick any slot to play."}</p>
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
      {postcards.map((card, i) => {
        const earned = stamps.includes(card.city);
        return (
          <button key={card.city} className={earned ? "stamp" : "stamp missing"} onClick={() => onPlay(card)}>
            <Icon name={earned ? "star" : "help"} />{earned ? card.city : `Shore 0${i+1}`}
          </button>
        );
      })}
    </div>
    <p className="mt-6 text-center text-xs text-foam/60">Stamps are saved on this browser.</p>
  </>;
}
