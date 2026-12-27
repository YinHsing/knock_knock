
export interface UserProfile {
  words: string[];
  message: string;
}

export const USER_PROFILES: Record<string, UserProfile> = {
//   aya: ``,
//   ben:``,
  corann: {
    words: ['open to learning', 'observant', 'dependable'],
    message: `Whether at work or in social settings, you always seem to quietly notice what’s going on around you.
      Whenever I’m confused or curious about something, you take the time to explain it — watch, tattoos, even the story behind the Naga pop-up.
      It always makes me feel genuinely listened to.
      I also love the way you greet your friends. There’s a gentle contrast there—you’re not someone who shows a lot of emotion on the surface,
      but in those hugs, I can clearly see how happy you are to see them.
      Don’t worry, when I’m spacing out at the bar, I actually enjoy watching people interact.`,
  },
  
  ethan: {
    words: ['slow-burn', 'emotionally rich', 'thoughtful'],
    message: `You’re definitely someone who warms up slowly—quiet on the outside, but full of emotion underneath -
      just like that time you were singing metal and headbanging like the parrot in that viral video,
      bobbing your head up and down like a tiny rock star.
      You’re also the kind of person who genuinely responds when spoken to—there’s always an answer, and it makes conversations with you feel comfortable and real.`,
  },
  
  jake: {
    words: ['outdoorsy', 'curious', 'humorous'],
    message: `You have a childlike heart — funny and always curious about the world around you.
      I’ve only seen you in casual clothes once, but you honestly looked like a kid ready to head out on a hike,
      as if you could throw on a backpack and set off at any moment.
      From our past conversations, I can tell you’re genuinely into outdoor adventures — camping, hiking, climbing, even skydiving all sound like your kind of thing.
      When you come to Taiwan, I’m really looking forward to taking you up into the mountains, standing in the cool stream under the summer sun — and dragging Vincent in to jump with us.
      Whether he’s ready or not… he might not have much of a choice`,
  },

  // jack: `clear-headed,`, // PM

  jeremy: {
    words: ['warm', 'caring', 'a good listener'],
    message: `Thanks for inviting us to Christmas dinner — it was the best steak I’ve had since I got here. And honestly,
      I really like you and Sarah. You’re such a great couple, and I can truly see the love and understanding in the way you look at each other.
      Wishing you both all the best.`,
  },

  josh: {
    words: ['sociable', 'mature', 'authentic'],
    message: `The bright blue hair and your bold, outgoing personality — you’re truly just being yourself.
      Hearing that you had just finished work in the morning and then went straight to Whisky Den for another shift on your birthday honestly impressed me so much.
      You strike me as the type who works hard and enjoys life just as hard.
      In the way you think and interact with people, you actually feel more mature than many people our age, like you’re carrying a lot on your shoulders.
      So when you drink, relax, and show that playful, childlike side — it’s honestly really cute.`,
  },

  joseph: {
    words: ['trustworthy', 'well-organised', 'someone who genuinely cares about your employees'],
    message: `I haven't spent much time with you at Whisky Den, but I've gotten to know you through other guys.
      When they talk about you, I can tell they see you not just as a boss, but more like an older brother or a friend - and they really respect you.
      You've built a team that's not only good at doing things right, but also cares about doing the right thing. You're a great leader, and very likely a great boss.
      I'm really glad Vincent had the chance to work with you - thanks for appreciating what he does.
      He's definitely learning a lot from this experience`,
  },
  
  lee: {
    words: ['sincere', 'action-oriented', 'easy to talk to'],
    message: `You say what you mean, you don't make excuses, and when something matters to you, you just go for it.
      You clearly love chatting with people - I can't really imagine you just sitting somewhere quietly by yourself for long`,
  },
  
  liam: {
    words: ['logical', 'uplifting', 'confident'],
    message: `I still remember the first time we met. You showed us your new magic trick, then somehow we started talking about games—and suddenly you pulled a chess set out of your bag.
      From then on, every Sunday became our board game night.
      Even though it was a short time, I really enjoyed playing with you. So much laughter at Whisky Den.`,
  },
  
  ling: {
    words: ['resourceful', 'open-hearted', 'a great travel buddy'],
    message: `You’re surprisingly good at finding all kinds of free travel information —
      it honestly feels like traveling with you would be smart and budget-friendly at the same time.
      You’re also someone who trusts people easily and is willing to open your heart, which is actually quite rare.
      Because of that, I feel like you’re the kind of person who makes an ideal travel companion — easygoing, genuine, and someone I’d happily explore the world with.`,
  },

  matt: {
    words: ['reliable', 'genuine', 'easygoing'],
    message: `I think you were the first person who ever greeted me with a hug when I first got here.
      It’s normal in Australia, but not in Taiwan — and in that moment, I felt a little closer to Aussie life.
      Thanks for always sitting next to me.
      I’m not really used to talking to strangers, but when you’re here, it’s never awkward and the conversation never dies.
      You make things feel easy.`,
  },

  noel: {
    words: ['well-organized', 'gives practical advice', 'genuinely friendly'],
    message: `Thanks so much for everything at Nextlink.
      I'm really glad to be your colleague. Wish the best for you`,
  },

  pascal: {
    words: ['energetic', 'curious', 'creative'],
    message: `You really have the energy of a lively kid, showing all the curiosity and enthusiasm that come with your age.
      Seeing how young you are honestly feels exciting—you have so much time and energy to explore and experience new things.
      Make good use of the resources around you. You’re clearly a creative person, and there are so many possibilities waiting for you to try`,
  },
};

export const INITIAL_NAMES = Object.keys(USER_PROFILES);

export const DECOY_SEEDS = ['duck', 'emu', 'fitzroy', 'lavender', 'lion', 'mornington', 'puffing_billy', 'rhino', 'temple', 'vc', 'yarra_river', 'yina', 'yina_vc', 'zen5'];

export const getImagePath = (name: string, type: 'real' | 'decoy' | 'profile' |'unrecognized' = 'real') => {
  const basePath = '/knock_knock/images';
  if (type === 'unrecognized') {
    return `${basePath}/unrecognized.jpg`;
  }
  if (type === 'decoy') {
    return `${basePath}/decoy/${name}.jpg`;
  }
  if (type === 'real'  ) {
    return `${basePath}/real/${name.trim().toLowerCase()}.jpg`;
  }
  return `${basePath}/profile/${name.trim().toLowerCase()}.jpg`;
};

// Keep a reference to every requested image so each one is only fetched once.
const imageCache = new Map<string, Promise<void>>();

/** Resolves once the image is ready to show. Also resolves on error, so the game never gets stuck. */
export const preloadImage = (src: string): Promise<void> => {
  const cached = imageCache.get(src);
  if (cached) return cached;
  const promise = new Promise<void>((resolve) => {
    const img = new Image();
    img.onload = () => resolve();
    img.onerror = () => {
      imageCache.delete(src);
      resolve();
    };
    img.src = src;
  });
  imageCache.set(src, promise);
  return promise;
};
