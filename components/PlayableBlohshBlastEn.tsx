'use client';

import { useState } from 'react';
import { ArrowUpRight, Gamepad2, RotateCcw } from 'lucide-react';

const GAME_URL = '/jogar/blohshblast/index-en.html';

/**
 * Mounts the actual original HTML/JS game only after a deliberate click.
 * The game runs in its own document with its own save state and keyboard/touch
 * controls; no simulation or fake score is drawn by this React component.
 */
export function PlayableBlohshBlastEn() {
  const [playing, setPlaying] = useState(false);
  const [session, setSession] = useState(0);

  return (
    <div className="playable-demo" id="demonstracao" aria-label="Playable BlohshBlast demo">
      <div className="playable-topbar">
        <div><span className="playable-led" aria-hidden="true"/><strong>BLOHSHBLAST.EXE</strong><span className="playable-runtime">ORIGINAL HTML / JS</span></div>
        <span className="playable-version">INTERACTIVE / REAL GAME</span>
      </div>
      <div className="playable-viewport">
        {playing ? (
          <iframe
            key={session}
            src={GAME_URL}
            title="Original BlohshBlast: interactive block game with touch, mouse and keyboard controls"
            className="playable-frame"
            allow="fullscreen"
            loading="eager"
          />
        ) : (
          <div className="playable-start">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/assets/projects/blohshblast-gameplay.png" alt="Original screenshot of BlohshBlast with green blocks on the board" width="1160" height="780" />
            <div className="playable-start-shade">
              <div className="playable-start-info">
                <span className="playable-kicker">PLAY THE ACTUAL PROJECT / 8×8 PUZZLE</span>
                <h3>Code becomes<br/><em>experience.</em></h3>
                <p>Real board, randomized pieces, scoring and game modes. No video prototype or fabricated results.</p>
                <button type="button" className="playable-start-button" onClick={()=>setPlaying(true)}>
                  <Gamepad2 size={21} aria-hidden="true"/> START DEMO <ArrowUpRight size={17} aria-hidden="true"/>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
      <div className="playable-footbar">
        <div className="playable-footnote">
          <span className="playable-led" aria-hidden="true"/>
          {playing ? 'Original game loaded · browser-local progression and records' : 'The demo starts only when you click'}
        </div>
        <div className="playable-controls">
          {playing && (
            <button className="playable-reset" type="button" onClick={()=>setSession(v=>v+1)} title="Reload the game (local progress is preserved)">
              <RotateCcw size={14} aria-hidden="true"/> RELOAD
            </button>
          )}
          <a href={GAME_URL} target="_blank" rel="noopener noreferrer">
            OPEN IN OWN WINDOW <ArrowUpRight size={14} aria-hidden="true"/>
          </a>
        </div>
      </div>
    </div>
  );
}
