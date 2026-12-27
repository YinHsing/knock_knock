import React from 'react';
import { motion } from 'framer-motion';
import { getImagePath, UserProfile } from '../constants';

interface ProfileCardProps {
  name: string;
  profile: UserProfile;
  isResetting: boolean;
  onReset: () => void;
}

const WORD_STYLES = [
  'bg-yellow-300 -rotate-2',
  'bg-[#3bd2ea] rotate-1',
  'bg-[#ff8a8a] -rotate-1',
];

// The three words pop in one at a time, then the letter follows.
const FIRST_WORD_DELAY = 0.7;
const WORD_INTERVAL = 0.45;

const ProfileCard: React.FC<ProfileCardProps> = ({ name, profile, isResetting, onReset }) => {
  const letterDelay = FIRST_WORD_DELAY + profile.words.length * WORD_INTERVAL + 0.2;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[200] bg-black/95 overflow-y-auto overflow-x-hidden overscroll-contain"
    >
      <div className="min-h-full w-full flex items-center justify-center px-6 py-10 sm:p-12">
        <motion.div
          initial={{ scale: 0.8, y: 30 }}
          animate={isResetting ? { scale: 0, opacity: 0 } : { scale: 1, y: 0, opacity: 1 }}
          exit={{ scale: 0, opacity: 0 }}
          transition={{ duration: 0.5, ease: 'backIn' }}
          className="relative w-full max-w-lg bg-white border-[0.8vmin] border-black px-6 py-8 sm:p-10 hand-drawn-border shadow-[10px_10px_0px_0px_rgba(229,62,62,1)]"
        >
          <div className="flex flex-col items-center gap-5 text-center">
            <div className="relative w-[45vmin] h-[45vmin] max-w-[200px] max-h-[200px] border-[1vmin] border-black hand-drawn-border-sm overflow-hidden shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
              <img src={getImagePath(name, 'profile')} className="w-full h-full object-cover" alt={name} />
            </div>

            <h2 className="text-3xl sm:text-4xl font-black italic uppercase tracking-tighter">HI, {name}!</h2>

            <div className="w-full flex flex-col items-center gap-3">
              <p className="text-lg sm:text-xl italic text-gray-700">If I had to describe you in three words...</p>
              <ul className="flex flex-wrap justify-center gap-3">
                {profile.words.map((word, i) => (
                  <motion.li
                    key={word}
                    initial={{ opacity: 0, scale: 0 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: FIRST_WORD_DELAY + i * WORD_INTERVAL, type: 'spring', stiffness: 400, damping: 15 }}
                  >
                    <span className={`block px-4 py-1 border-[3px] border-black hand-drawn-border-sm text-xl sm:text-2xl font-black leading-snug ${WORD_STYLES[i % WORD_STYLES.length]}`}>
                      {word}
                    </span>
                  </motion.li>
                ))}
              </ul>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: letterDelay, duration: 0.6 }}
              className="w-full flex flex-col gap-7"
            >
              <p className="text-xl sm:text-2xl text-left text-gray-800 leading-relaxed">{profile.message}</p>
              <button
                onClick={onReset}
                className="w-full py-3 bg-black text-white text-xl sm:text-3xl font-black uppercase hand-drawn-border shadow-[8px_8px_0px_0px_rgba(229,62,62,1)] active:translate-y-1 transition-transform"
              >
                PLAY AGAIN
              </button>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default ProfileCard;
