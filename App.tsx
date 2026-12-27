
import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, LayoutGroup } from 'framer-motion';
import Door from './components/Door';
import SpeechBubble from './components/SpeechBubble';
import Onomatopoeia from './components/Onomatopoeia';
import GardenBed from './components/GardenBed';
import Cloud from './components/cloud';
import ProfileCard from './components/ProfileCard';
import { InteractionStep, GameRound } from './types';
import { playKnock } from './knock';
import { useKeyboardViewport } from './useKeyboardViewport';
import { INITIAL_NAMES, getImagePath, preloadImage, DECOY_SEEDS, USER_PROFILES } from './constants';

const wait = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms));

// Don't keep the shutter closed forever on a bad connection.
const MAX_IMAGE_WAIT = 5000;

// Height taken by the speech bubble, input and button when the keyboard is open.
const TYPING_UI_HEIGHT = 255;
const MIN_DOOR_HEIGHT = 40;

const App: React.FC = () => {
  const [step, setStep] = useState<InteractionStep>(InteractionStep.IDLE);
  const [nameInput, setNameInput] = useState('');
  const [playerName, setPlayerName] = useState(''); // trimmed + lowercased, set once recognized
  const [message, setMessage] = useState("Who's there?");
  const [knocks, setKnocks] = useState<{ id: number }[]>([]);
  
  const [rounds, setRounds] = useState<GameRound[]>([]);
  const [currentRoundIdx, setCurrentRoundIdx] = useState(0);
  const [mistakeCount, setMistakeCount] = useState(0);
  const [initialMappingFailCount, setInitialMappingFailCount] = useState(0);
  const [isShutterForceClosed, setIsShutterForceClosed] = useState(false);
  const [isComingFromProfile, setIsComingFromProfile] = useState(false);

  // Buttons stay tappable while they animate out, so ignore taps until the next question is ready.
  const isLocked = useRef(false);
  const lockFor = (ms: number) => {
    isLocked.current = true;
    setTimeout(() => { isLocked.current = false; }, ms);
  };

  useEffect(() => {
    preloadImage(getImagePath('?', 'unrecognized'));
  }, []);

  const handleDoorClick = () => {
    if (step !== InteractionStep.IDLE) return;
    playKnock();
    const newKnock = { id: Date.now() };
    setKnocks([newKnock]);
    setStep(InteractionStep.KNOCKING);
    setTimeout(() => {
      setStep(InteractionStep.ASKING);
      setMessage("Who's there?");
    }, 800);
  };

  const removeKnock = (id: number) => {
    setKnocks(prev => prev.filter(k => k.id !== id));
  };

  const handleVerifyName = () => {
    if (isLocked.current) return;
    const processedName = nameInput.trim().toLowerCase();
    if (!processedName) return;
    const isMatched = INITIAL_NAMES.includes(processedName);
    if (isMatched) {
      setInitialMappingFailCount(0);
      setupGame(processedName);
    } else {
      const nextFailCount = initialMappingFailCount + 1;
      setInitialMappingFailCount(nextFailCount);
      setStep(InteractionStep.UNRECOGNIZED);
      if (nextFailCount >= 2) {
        setMessage("Please contact Yina!!!");
      } else {
        setMessage("Hmm... this door doesn't seem to recognize you.");
      }
    }
  };

  /** Opens the shutter on a round, but only once its photo has loaded. */
  const revealRound = async (round: GameRound, name: string, minDelay: number) => {
    await Promise.all([
      wait(minDelay),
      Promise.race([preloadImage(getImagePath(round.image, round.type)), wait(MAX_IMAGE_WAIT)]),
    ]);
    setMessage(`Is this you, ${name}?`);
    setIsShutterForceClosed(false);
    isLocked.current = false;
  };

  const setupGame = (targetName: string) => {
    let gameRounds: GameRound[] = [];
    const decoys = [...DECOY_SEEDS].sort(() => 0.5 - Math.random());
    // Never the first photo, so everyone gets to see at least one decoy.
    const targetRoundIdx = 1 + Math.floor(Math.random() * 2);
    for (let i = 0; i < 3; i++) {
      if (i === targetRoundIdx) {
        gameRounds.push({ image: targetName, isTarget: true, type: 'real' });
      } else {
        gameRounds.push({ image: decoys[i], isTarget: false, type: 'decoy' });
      }
    }
    gameRounds.forEach(round => preloadImage(getImagePath(round.image, round.type)));
    preloadImage(getImagePath(targetName, 'profile'));

    isLocked.current = true;
    setPlayerName(targetName);
    setRounds(gameRounds);
    setCurrentRoundIdx(0);
    setMistakeCount(0);
    setIsShutterForceClosed(true);
    setStep(InteractionStep.GAME);
    setMessage("Hmm, let me see...");
    revealRound(gameRounds[0], targetName, 700);
  };

  const handleResponse = (answer: 'yes' | 'no') => {
    if (isLocked.current) return;
    const currentRound = rounds[currentRoundIdx];
    const isCorrect = (answer === 'yes' && currentRound.isTarget) || (answer === 'no' && !currentRound.isTarget);
    if (!isCorrect) {
      lockFor(500);
      const nextMistakeCount = mistakeCount + 1;
      setMistakeCount(nextMistakeCount);
      if (nextMistakeCount === 1) {
        setMessage("Look again... is this you?");
        setStep(InteractionStep.CONFIRMING_UNSURE);
      } else if (nextMistakeCount === 2) {
        setMessage("Seriously?! Is this really you?");
        setStep(InteractionStep.CONFIRMING_UNSURE);
      } else {
        setStep(InteractionStep.WARM_ENDING);
        setMessage("Hi, mysterious guest!");
      }
    } else {
      isLocked.current = true;
      setMistakeCount(0);
      if (currentRound.isTarget) {
        setStep(InteractionStep.SUCCESS);
        setMessage("I knew it was you! I've been waiting for you.");
        setTimeout(() => {
          setStep(InteractionStep.SHOWCASE);
          setTimeout(() => setStep(InteractionStep.PROFILE), 1600);
        }, 1500);
      } else {
        goToNextRound();
      }
    }
  };

  const goToNextRound = async () => {
    const nextRound = rounds[currentRoundIdx + 1];
    if (!nextRound) return;
    setIsShutterForceClosed(true);
    await wait(600); // let the shutter close before swapping the photo
    setCurrentRoundIdx(prev => prev + 1);
    setStep(InteractionStep.GAME);
    setMessage("Hmm, let me see...");
    revealRound(nextRound, playerName, 300);
  };

  const reset = () => {
    if (step === InteractionStep.RESETTING) return;
    setIsComingFromProfile(step === InteractionStep.PROFILE);
    setStep(InteractionStep.RESETTING);

    setTimeout(() => {
      setStep(InteractionStep.IDLE);
      setNameInput('');
      setPlayerName('');
      isLocked.current = false;
      setCurrentRoundIdx(0);
      setRounds([]);
      setMistakeCount(0);
      setInitialMappingFailCount(0);
      setIsShutterForceClosed(false);
      setIsComingFromProfile(false);
      setMessage("Who's there?");
    }, 600);
    };

  const hasStarted = ![InteractionStep.IDLE, InteractionStep.KNOCKING, InteractionStep.RESETTING].includes(step);
  const isProfileActive = step === InteractionStep.PROFILE;
  const isTransitioning = step === InteractionStep.SHOWCASE;
  const isResetting = step === InteractionStep.RESETTING;

  const profile = USER_PROFILES[playerName];

  // While the keyboard is open, fit everything into the space above it.
  const keyboard = useKeyboardViewport();
  const maxDoorHeight = keyboard
    ? Math.max(MIN_DOOR_HEIGHT, keyboard.isPortrait ? keyboard.height - TYPING_UI_HEIGHT : keyboard.height * 0.75)
    : undefined;

  return (
    <div
      className="relative h-[100dvh] w-full safe-layout bg-[#3bd2ea] overflow-hidden flex flex-col items-center justify-center p-[2vmin]"
      style={keyboard ? { top: keyboard.top, height: keyboard.height } : undefined}
    >
      {/* Background decoration */}
      {!keyboard && <div className="h-[20dvh] sm:h-[10dvh]" />}
      <Cloud hasStarted={hasStarted} />
      <AnimatePresence>
        {profile && (isProfileActive || (isResetting && isComingFromProfile)) && (
          <ProfileCard name={playerName} profile={profile} isResetting={isResetting} onReset={reset} />
        )}
      </AnimatePresence>

      <LayoutGroup>
        <div className="flex flex-col landscape:flex-row items-center justify-center w-full h-full max-w-7xl gap-[3vmin] sm:gap-[6vmin]">
          {/* Left/Top Area: Door and Speech Bubble */}
          <motion.div
            layout
            transition={{ duration: 0.8, ease: [0.4, 0, 0.2, 1] }}
            className={`relative flex flex-col items-center justify-center
              ${hasStarted ? 'landscape:flex-[0.5] landscape:items-end portrait:flex-shrink' : 'flex-1 items-center'}
              ${keyboard ? 'portrait:mt-[75px]' : ''}
            `}
          >
            {knocks.map(k => <Onomatopoeia key={k.id} text="knock knock!" onComplete={() => removeKnock(k.id)} />)}

            <div className={`relative flex flex-col items-center ${(isProfileActive || isResetting)  ? 'invisible' : ''}`}>
              {/* Responsive Speech Bubble Positioning */}
              <div className="absolute 
                portrait:bottom-[calc(100%+3vmin)] portrait:left-1/2 portrait:-translate-x-1/2 
                landscape:left-[105%] landscape:top-[-5vmin] z-[150]"
              >
                <SpeechBubble
                  text={message}
                  isVisible={hasStarted && !(keyboard && !keyboard.isPortrait)}
                  isCompact={!!keyboard}
                />
              </div>

              <Door
                step={step}
                onClick={handleDoorClick}
                revealImage={step === InteractionStep.UNRECOGNIZED ? '?' : rounds[currentRoundIdx]?.image}
                revealType={step === InteractionStep.UNRECOGNIZED ? 'unrecognized' : rounds[currentRoundIdx]?.type}
                isShutterForceClosed={isShutterForceClosed}
                maxHeight={maxDoorHeight}
              />

              <GardenBed isTransitioning={isTransitioning} doorHeight={maxDoorHeight} />
            </div>
          </motion.div>

          {/* Right/Bottom Area: Input and Buttons */}
          <AnimatePresence>
            {hasStarted && (
              <motion.div
                layout
                initial={{ opacity: 0, x: 30, scale: 0.9 }}
                animate={{ opacity: 1, x: 0, scale: 1  }}
                exit={{ opacity: 0, x: 0, scale: 0.5 }}
                transition={{ duration: 0.5, ease: "backIn" }}
                className={`flex flex-col items-center justify-center w-full max-w-[85vw] sm:max-w-md landscape:flex-[0.5] landscape:items-start portrait:mt-[4vmin] ${keyboard ? '' : 'portrait:h-[25vh] portrait:min-h-[150px]'} z-40`}
              >
                <div className="w-full flex flex-col gap-[3vmin]">
                  <AnimatePresence mode="wait">
                    {[InteractionStep.ASKING, InteractionStep.UNRECOGNIZED].includes(step) && (
                      <motion.div key="input-box" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="w-full flex flex-col items-center gap-[3vmin]">
                        <input
                          autoFocus type="text" placeholder="WHO'S THERE?..." value={nameInput}
                          onChange={(e) => setNameInput(e.target.value)}
                          onKeyPress={(e) => e.key === 'Enter' && handleVerifyName()}
                          className={`w-full bg-transparent border-b-[0.6vmin] border-black text-[7vmin] ${keyboard ? 'leading-tight py-0' : 'sm:text-5xl py-2'} text-center focus:outline-none italic uppercase font-black`}
                        />
                        {step === InteractionStep.UNRECOGNIZED && (
                          <p className="text-lg sm:text-2xl leading-none font-bold text-black/80 text-center">Try the name Yina calls you!</p>
                        )}
                        <button onClick={handleVerifyName} className={`w-full ${keyboard ? 'py-2' : 'py-[3vmin] sm:text-3xl'} bg-black text-white text-[5vmin] font-black uppercase hand-drawn-border shadow-[10px_10px_0px_0px_rgba(229,62,62,1)] active:translate-y-1 transition-all`}>
                          {initialMappingFailCount > 0 ? 'TRY AGAIN' : "IT'S ME!"}
                        </button>
                      </motion.div>
                    )}

                    {[InteractionStep.GAME, InteractionStep.CONFIRMING_UNSURE].includes(step) && !isShutterForceClosed && ( 
                      <motion.div 
                        key="game-ui" 
                        initial={{ opacity: 0, scale: 0.95 }} 
                        animate={{ opacity: 1, scale: 1 }} 
                        exit={{ opacity: 0, scale: 0.95 }} 
                        transition={{ duration:0.5, ease:"backOut", delay: 0.3 }} 
                        className="flex gap-[3vmin] w-full">
                        <button onClick={() => handleResponse('yes')} className="flex-1 py-[3vmin] bg-green-500 text-white text-[6vmin] sm:text-4xl font-black border-[0.6vmin] border-black hand-drawn-border shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] active:shadow-none transition-all uppercase">YES</button>
                        <button onClick={() => handleResponse('no')} className="flex-1 py-[3vmin] bg-red-500 text-white text-[6vmin] sm:text-4xl font-black border-[0.6vmin] border-black hand-drawn-border shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] active:shadow-none transition-all uppercase">NO</button>
                      </motion.div>
                    )}

                    {step === InteractionStep.WARM_ENDING && (
                      <motion.div key="ending-ui" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ scale: 0, opacity: 0 }}  className="w-full">
                        <button onClick={reset}
                          className="w-full py-[3vmin] bg-black text-white text-[4vmin] sm:text-3xl font-black uppercase hand-drawn-border shadow-[10px_10px_0px_0px_rgba(229,62,62,1)] active:scale-95 transition-all"
                        >RESTART</button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </LayoutGroup>
    </div>
  );
};

export default App;
