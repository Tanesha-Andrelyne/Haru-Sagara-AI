import { useRef, useState } from "react";

// Drop audio file(s) in /public/audio and list them here.
const TRACKS = [
  { title: "Add your track here", src: "/audio/theme.mp3" },
];

export default function MusicPlayer() {
  const audioRef = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [trackIndex, setTrackIndex] = useState(0);

  const toggle = () => {
    const el = audioRef.current;
    if (!el) return;
    if (playing) {
      el.pause();
    } else {
      el.play().catch(() => {
        // Autoplay was blocked, or the file doesn't exist yet - that's fine.
      });
    }
    setPlaying(!playing);
  };

  return (
    <div className="music-player">
      <audio
        ref={audioRef}
        src={TRACKS[trackIndex].src}
        loop
        onEnded={() => setPlaying(false)}
      />
      <button className="music-toggle" onClick={toggle}>
        {playing ? "♪ pause" : "♪ play"}
      </button>
      <span className="music-title">{TRACKS[trackIndex].title}</span>
    </div>
  );
}
