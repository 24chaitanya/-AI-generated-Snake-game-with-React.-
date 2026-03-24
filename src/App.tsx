import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, SkipForward, SkipBack, Volume2, VolumeX, Terminal } from 'lucide-react';

// --- Constants & Types ---
const GRID_SIZE = 20;
const INITIAL_SNAKE = [{ x: 10, y: 10 }];
const INITIAL_DIRECTION = { x: 0, y: -1 };
const GAME_SPEED = 100;

type Point = { x: number; y: number };

const TRACKS = [
  {
    id: 1,
    title: "SYS.AUDIO_01",
    artist: "UNKNOWN_ENTITY",
    url: "https://upload.wikimedia.org/wikipedia/commons/4/4b/MacLeod%2C_Kevin_-_A_Mission_-_Scoring_Action.ogg"
  },
  {
    id: 2,
    title: "SYS.AUDIO_02",
    artist: "UNKNOWN_ENTITY",
    url: "https://upload.wikimedia.org/wikipedia/commons/5/5b/MacLeod%2C_Kevin_-_Action_-_Scoring_Action.ogg"
  },
  {
    id: 3,
    title: "SYS.AUDIO_03",
    artist: "UNKNOWN_ENTITY",
    url: "https://upload.wikimedia.org/wikipedia/commons/c/c5/MacLeod%2C_Kevin_-_A_Turn_for_the_Worse_-_3_4_String_Quartet.ogg"
  }
];

// --- Helper Functions ---
const generateFood = (snake: Point[]): Point => {
  let newFood: Point;
  while (true) {
    newFood = {
      x: Math.floor(Math.random() * GRID_SIZE),
      y: Math.floor(Math.random() * GRID_SIZE),
    };
    const isOnSnake = snake.some(segment => segment.x === newFood.x && segment.y === newFood.y);
    if (!isOnSnake) break;
  }
  return newFood;
};

// --- Components ---

const MusicPlayer = ({ currentTrackIndex, setCurrentTrackIndex, isPlaying, setIsPlaying }: any) => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [volume, setVolume] = useState(0.5);
  const [isMuted, setIsMuted] = useState(false);
  const [progress, setProgress] = useState(0);

  const track = TRACKS[currentTrackIndex];

  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(e => console.error("Audio play error:", e));
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying, currentTrackIndex]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  const togglePlay = () => setIsPlaying(!isPlaying);
  
  const nextTrack = () => {
    setCurrentTrackIndex((prev: number) => (prev + 1) % TRACKS.length);
    setIsPlaying(true);
  };

  const prevTrack = () => {
    setCurrentTrackIndex((prev: number) => (prev - 1 + TRACKS.length) % TRACKS.length);
    setIsPlaying(true);
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const current = audioRef.current.currentTime;
      const duration = audioRef.current.duration;
      if (duration) {
        setProgress((current / duration) * 100);
      }
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto border-2 border-[#00ffff] bg-black p-4 flex flex-col sm:flex-row items-center justify-between gap-4 relative tear shadow-[4px_4px_0px_#ff00ff]">
      <div className="absolute top-0 left-0 w-full h-1 bg-[#ff00ff] opacity-50 animate-pulse"></div>
      <audio
        ref={audioRef}
        src={track.url}
        onTimeUpdate={handleTimeUpdate}
        onEnded={nextTrack}
      />
      
      {/* Track Info */}
      <div className="flex items-center gap-3 w-full sm:w-1/3">
        <div className="w-12 h-12 border-2 border-[#ff00ff] bg-black flex items-center justify-center shrink-0">
          <Terminal className="text-[#00ffff] w-6 h-6" />
        </div>
        <div className="overflow-hidden">
          <h3 className="text-[#00ffff] font-bold truncate text-xl uppercase tracking-widest">{track.title}</h3>
          <p className="text-[#ff00ff] text-sm truncate uppercase tracking-widest">SRC: {track.artist}</p>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-col items-center w-full sm:w-1/3 gap-3">
        <div className="flex items-center gap-6">
          <button onClick={prevTrack} className="text-[#00ffff] hover:text-[#ff00ff] transition-none cursor-pointer">
            <SkipBack className="w-6 h-6" />
          </button>
          <button 
            onClick={togglePlay} 
            className="w-12 h-12 border-2 border-[#00ffff] bg-black hover:bg-[#00ffff] hover:text-black text-[#00ffff] flex items-center justify-center transition-none cursor-pointer shadow-[2px_2px_0px_#ff00ff]"
          >
            {isPlaying ? <Pause className="w-6 h-6 fill-current" /> : <Play className="w-6 h-6 fill-current ml-1" />}
          </button>
          <button onClick={nextTrack} className="text-[#00ffff] hover:text-[#ff00ff] transition-none cursor-pointer">
            <SkipForward className="w-6 h-6" />
          </button>
        </div>
        {/* Progress Bar */}
        <div className="w-full h-3 bg-black border border-[#00ffff] relative">
          <div 
            className="h-full bg-[#ff00ff] transition-all duration-100 ease-linear"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Volume */}
      <div className="hidden sm:flex items-center justify-end w-1/3 gap-3">
        <button onClick={() => setIsMuted(!isMuted)} className="text-[#00ffff] hover:text-[#ff00ff] transition-none cursor-pointer">
          {isMuted || volume === 0 ? <VolumeX className="w-6 h-6" /> : <Volume2 className="w-6 h-6" />}
        </button>
        <input 
          type="range" 
          min="0" 
          max="1" 
          step="0.01" 
          value={isMuted ? 0 : volume}
          onChange={(e) => {
            setVolume(parseFloat(e.target.value));
            if (isMuted) setIsMuted(false);
          }}
          className="w-24 accent-[#00ffff] cursor-pointer"
        />
      </div>
    </div>
  );
};

const SnakeGame = ({ onScoreChange }: { onScoreChange: (score: number) => void }) => {
  const [snake, setSnake] = useState<Point[]>(INITIAL_SNAKE);
  const [direction, setDirection] = useState<Point>(INITIAL_DIRECTION);
  const [food, setFood] = useState<Point>({ x: 5, y: 5 });
  const [gameOver, setGameOver] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [score, setScore] = useState(0);
  const [hasStarted, setHasStarted] = useState(false);

  const directionRef = useRef(INITIAL_DIRECTION);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    directionRef.current = INITIAL_DIRECTION;
    setFood(generateFood(INITIAL_SNAKE));
    setGameOver(false);
    setIsPaused(false);
    setScore(0);
    onScoreChange(0);
    setHasStarted(false);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(e.key)) {
        e.preventDefault();
      }

      if (e.key === ' ' && !gameOver) {
        setIsPaused(p => !p);
        return;
      }

      if (gameOver || isPaused) return;

      const currentDir = directionRef.current;
      let moved = false;
      
      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          if (currentDir.y !== 1) { directionRef.current = { x: 0, y: -1 }; moved = true; }
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          if (currentDir.y !== -1) { directionRef.current = { x: 0, y: 1 }; moved = true; }
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          if (currentDir.x !== 1) { directionRef.current = { x: -1, y: 0 }; moved = true; }
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          if (currentDir.x !== -1) { directionRef.current = { x: 1, y: 0 }; moved = true; }
          break;
      }

      if (moved && !hasStarted) {
        setHasStarted(true);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameOver, isPaused, hasStarted]);

  useEffect(() => {
    if (gameOver || isPaused || !hasStarted) return;

    const moveSnake = () => {
      setSnake(prevSnake => {
        const head = prevSnake[0];
        const newDirection = directionRef.current;
        const newHead = {
          x: head.x + newDirection.x,
          y: head.y + newDirection.y
        };

        if (
          newHead.x < 0 || 
          newHead.x >= GRID_SIZE || 
          newHead.y < 0 || 
          newHead.y >= GRID_SIZE
        ) {
          setGameOver(true);
          return prevSnake;
        }

        if (prevSnake.some(segment => segment.x === newHead.x && segment.y === newHead.y)) {
          setGameOver(true);
          return prevSnake;
        }

        const newSnake = [newHead, ...prevSnake];

        if (newHead.x === food.x && newHead.y === food.y) {
          setScore(s => {
            const newScore = s + 10;
            onScoreChange(newScore);
            return newScore;
          });
          setFood(generateFood(newSnake));
        } else {
          newSnake.pop();
        }

        setDirection(newDirection);
        return newSnake;
      });
    };

    const gameInterval = setInterval(moveSnake, GAME_SPEED);
    return () => clearInterval(gameInterval);
  }, [food, gameOver, isPaused, hasStarted, onScoreChange]);

  useEffect(() => {
    setFood(generateFood(INITIAL_SNAKE));
  }, []);

  return (
    <div className="relative flex flex-col items-center">
      {/* Game Board */}
      <div 
        className="bg-black border-4 border-[#ff00ff] relative tear shadow-[8px_8px_0px_#00ffff]"
        style={{ 
          width: 'min(90vw, 500px)', 
          height: 'min(90vw, 500px)',
          display: 'grid',
          gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)`,
          gridTemplateRows: `repeat(${GRID_SIZE}, 1fr)`
        }}
      >
        {/* Grid lines */}
        <div 
          className="absolute inset-0 opacity-20"
          style={{ 
            backgroundImage: 'linear-gradient(#00ffff 1px, transparent 1px), linear-gradient(90deg, #00ffff 1px, transparent 1px)',
            backgroundSize: `${100/GRID_SIZE}% ${100/GRID_SIZE}%`
          }}
        />

        {/* Render Snake */}
        {snake.map((segment, index) => {
          const isHead = index === 0;
          return (
            <div
              key={`${segment.x}-${segment.y}-${index}`}
              className={`${isHead ? 'bg-[#00ffff]' : 'bg-[#00ffff]/70'} border border-black z-10`}
              style={{
                gridColumnStart: segment.x + 1,
                gridRowStart: segment.y + 1,
              }}
            />
          );
        })}

        {/* Render Food */}
        <div
          className="bg-[#ff00ff] border border-black z-10 animate-pulse"
          style={{
            gridColumnStart: food.x + 1,
            gridRowStart: food.y + 1,
          }}
        />

        {/* Overlays */}
        {!hasStarted && !gameOver && (
          <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center z-20">
            <h2 className="text-4xl text-[#00ffff] mb-4 glitch" data-text="AWAITING_INPUT...">AWAITING_INPUT...</h2>
            <p className="text-[#ff00ff] text-xl">EXECUTE: [WASD] OR [ARROWS]</p>
          </div>
        )}

        {gameOver && (
          <div className="absolute inset-0 bg-black/90 flex flex-col items-center justify-center z-20">
            <h2 className="text-5xl text-[#ff00ff] mb-2 glitch" data-text="FATAL_ERROR">FATAL_ERROR</h2>
            <p className="text-[#00ffff] text-2xl mb-8">DATA_YIELD: {score}</p>
            <button 
              onClick={resetGame}
              className="px-6 py-3 border-2 border-[#00ffff] bg-black text-[#00ffff] hover:bg-[#00ffff] hover:text-black transition-none cursor-pointer uppercase text-2xl shadow-[4px_4px_0px_#ff00ff]"
            >
              REBOOT_SEQUENCE
            </button>
          </div>
        )}

        {isPaused && !gameOver && hasStarted && (
          <div className="absolute inset-0 bg-black/80 flex items-center justify-center z-20">
            <h2 className="text-5xl text-[#00ffff] glitch" data-text="SYS.HALT">SYS.HALT</h2>
          </div>
        )}
      </div>

      {/* Controls Hint */}
      <div className="mt-8 text-[#00ffff] text-lg flex gap-6 uppercase">
        <span><kbd className="bg-black px-2 py-1 border-2 border-[#ff00ff]">WASD</kbd> / <kbd className="bg-black px-2 py-1 border-2 border-[#ff00ff]">ARROWS</kbd> : NAVIGATE</span>
        <span><kbd className="bg-black px-2 py-1 border-2 border-[#ff00ff]">SPACE</kbd> : HALT</span>
      </div>
    </div>
  );
};

export default function App() {
  const [score, setScore] = useState(0);
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  return (
    <div className="min-h-screen bg-black text-[#00ffff] font-mono selection:bg-[#ff00ff] selection:text-black overflow-hidden flex flex-col relative">
      <div className="scanlines"></div>
      <div className="static-noise"></div>

      {/* Header */}
      <header className="relative z-10 w-full p-6 flex items-center justify-between border-b-4 border-[#ff00ff] tear bg-black">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-black border-4 border-[#00ffff] flex items-center justify-center shadow-[4px_4px_0px_#ff00ff]">
            <span className="text-[#ff00ff] text-3xl font-bold">{'//'}</span>
          </div>
          <h1 className="text-4xl uppercase text-[#00ffff] glitch font-bold" data-text="SYS.SNAKE_PROTOCOL">
            SYS.SNAKE_PROTOCOL
          </h1>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="border-4 border-[#00ffff] px-6 py-3 bg-black shadow-[4px_4px_0px_#ff00ff]">
            <span className="text-[#ff00ff] text-xl uppercase mr-4">DATA_YIELD:</span>
            <span className="text-[#00ffff] text-3xl">{score.toString().padStart(4, '0')}</span>
          </div>
        </div>
      </header>

      {/* Main Content - Game */}
      <main className="relative z-10 flex-1 flex items-center justify-center p-4">
        <SnakeGame onScoreChange={setScore} />
      </main>

      {/* Footer - Music Player */}
      <footer className="relative z-10 w-full p-6 mt-auto bg-black border-t-4 border-[#00ffff]">
        <MusicPlayer 
          currentTrackIndex={currentTrackIndex}
          setCurrentTrackIndex={setCurrentTrackIndex}
          isPlaying={isPlaying}
          setIsPlaying={setIsPlaying}
        />
      </footer>
    </div>
  );
}
