import { useRef, useState } from "react";

// Drop new card images into /public/cards and add an entry here.
const CARDS = [
  { src: "/cards/card-01-fieldwork.jpg", label: "Field Duty", note: "Jabberwock House, always on the clock." },
  { src: "/cards/card-02-festival.jpg", label: "Night Festival", note: "Off-duty, for once." },
  { src: "/cards/card-03-charm.jpg", label: "Good Luck Charm", note: "A little spellwork on the side." },
  { src: "/cards/card-04-blood.jpg", label: "After Hours", note: "The parts of the job he doesn't talk about." },
  { src: "/cards/card-05-beach.jpg", label: "Sunset Break", note: "Rare, and worth every yen." },
];

export default function CardGallery() {
  const [index, setIndex] = useState(0);
  const [dir, setDir] = useState(1); // slide-in direction for the transition
  const dragX = useRef(0);
  const [dragging, setDragging] = useState(false);
  const [offset, setOffset] = useState(0);

  const go = (step) => {
    setDir(step);
    setIndex((i) => (i + step + CARDS.length) % CARDS.length);
  };

  const onPointerDown = (e) => {
    dragX.current = e.clientX;
    setDragging(true);
  };
  const onPointerMove = (e) => {
    if (!dragging) return;
    setOffset(e.clientX - dragX.current);
  };
  const onPointerUp = () => {
    if (offset < -50) go(1);
    else if (offset > 50) go(-1);
    setOffset(0);
    setDragging(false);
  };

  const card = CARDS[index];

  return (
    <section className="gallery">
      <div className="gallery-heading">
        <span className="eyebrow">Jabberwock House Records</span>
        <h2>His Cards</h2>
      </div>

      <div className="gallery-stage">
        <button className="gallery-arrow left" onClick={() => go(-1)} aria-label="Previous card">
          ‹
        </button>

        <div
          className="gallery-card-wrap"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerLeave={onPointerUp}
        >
          <figure
            key={card.src}
            className="gallery-card active"
            style={{
              transform: `translateX(${dragging ? offset : 0}px)`,
              animation: dragging ? "none" : `card-in-${dir > 0 ? "right" : "left"} 0.3s ease`,
            }}
          >
            <img src={card.src} alt={card.label} draggable={false} />
            <figcaption>
              <strong>{card.label}</strong>
              <span>{card.note}</span>
            </figcaption>
          </figure>
        </div>

        <button className="gallery-arrow right" onClick={() => go(1)} aria-label="Next card">
          ›
        </button>
      </div>

      <div className="gallery-dots">
        {CARDS.map((c, i) => (
          <button
            key={c.src}
            className={i === index ? "dot active" : "dot"}
            onClick={() => {
              setDir(i > index ? 1 : -1);
              setIndex(i);
            }}
            aria-label={`Go to card ${i + 1}`}
          />
        ))}
      </div>
    </section>
  );
}
