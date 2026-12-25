// Shared Vibe Check question bank & helpers — works in both Node.js and the browser (Offline mode).
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.VibeQuestions = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  const MODES = {
    chill: {
      id: 'chill',
      name: 'Chill',
      pillLabel: 'Chill Mode',
      tagline: 'Friendly & calm',
      icon: 'teacup',
      badge: null,
      isAdult: false,
      accent: '#6DA6DC',
      bg: '#CFE3F7',
      cardTint: '#E4F0E6',
      pillBg: '#B6D4F2',
      pickerBg: '#CBE1F7',
      darkCanvas: false,
    },
    party: {
      id: 'party',
      name: 'Party',
      pillLabel: 'Party Mode',
      tagline: 'Fun & chaotic',
      icon: 'disco',
      badge: null,
      isAdult: false,
      accent: '#E5AE1D',
      bg: '#FCE99F',
      cardTint: '#FBF0C4',
      pillBg: '#F6D96B',
      pickerBg: '#FCE99F',
      darkCanvas: false,
    },
    spicy: {
      id: 'spicy',
      name: 'Spicy',
      pillLabel: 'Spicy Mode',
      tagline: 'Bold & flirty',
      icon: 'chili',
      badge: null,
      isAdult: false,
      accent: '#E16539',
      bg: '#F7B596',
      cardTint: '#FBE3D7',
      pillBg: '#F29A73',
      pickerBg: '#F9BCA0',
      darkCanvas: false,
    },
    extreme: {
      id: 'extreme',
      name: 'Extreme',
      pillLabel: 'Extreme 18+',
      tagline: 'No holds barred',
      icon: 'bolt-warn',
      badge: '18+',
      isAdult: true,
      accent: '#C94158',
      bg: '#3B0E18',
      cardTint: '#F4DEE2',
      pillBg: '#6B1C2E',
      pickerBg: '#F3D1D6',
      darkCanvas: true,
    },
  };

  const QUESTIONS = {
    chill: [
      { id: 'c1', category: 'Morning Habits', icon: 'sun-coffee', text: 'What is your ideal Sunday morning?', options: ['Sleeping in past noon', 'Coffee & a long walk', 'Cooking a huge breakfast', 'Scrolling in bed all day'] },
      { id: 'c2', category: 'Food Mood', icon: 'bowl', text: 'What’s your go-to comfort food?', options: ['Warm soup or noodles', 'Pizza or burgers', 'Ice cream & sweets', 'Home-cooked rice dish'] },
      { id: 'c3', category: 'Weekend Plans', icon: 'cloud', text: 'If you had a completely free afternoon, what would you do?', options: ['Take a solid nap', 'Binge a comfort show', 'Go out for a solo walk', 'Catch up with a friend'] },
      { id: 'c4', category: 'Weather Vibe', icon: 'cloud', text: 'What kind of weather makes you happiest?', options: ['Sunny and breezy', 'Cool and overcast', 'Heavy rain while indoors', 'Warm golden-hour evenings'] },
      { id: 'c5', category: 'Recharge', icon: 'battery', text: 'How do you usually recharge after a long week?', options: ['Total alone time', 'Hanging with close friends', 'Listening to music & driving', 'Sleeping for 12 hours'] },
      { id: 'c6', category: 'Travel Style', icon: 'compass', text: 'What’s your favorite part of a road trip?', options: ['Being the DJ', 'Being the driver', 'Sleeping in the passenger seat', 'Stopping for snacks'] },
      { id: 'c7', category: 'Travel Style', icon: 'compass', text: 'Pick a vacation vibe:', options: ['Beach resort & lounging', 'Cozy cabin in the mountains', 'Exploring a busy city', 'Visiting family/hometown'] },
      { id: 'c8', category: 'Daily Habits', icon: 'battery', text: 'What’s your toxic little habit with phones?', options: ['Reading a text and replying mentally', 'Leaving 50 tabs open', 'Falling asleep holding it', 'Letting the battery hit 1%'] },
      { id: 'c9', category: 'Seasons', icon: 'leaf', text: 'Which season fits your personality best?', options: ['Warm summer', 'Crisp autumn', 'Fresh spring', 'Cozy rainy season'] },
      { id: 'c10', category: 'Movie Night', icon: 'film', text: 'What kind of movie do you never get tired of?', options: ['Feel-good comedy', 'Sci-fi or fantasy', 'True crime/thriller', 'Animated classic'] },
      { id: 'c11', category: 'Morning Habits', icon: 'sun-coffee', text: 'What’s your morning personality?', options: ['Ready to talk immediately', 'Quiet until food/coffee', 'Hits snooze 5 times', 'Wakes up scrolling'] },
      { id: 'c12', category: 'Hobbies', icon: 'pen', text: 'If you could instantly master one hobby, what would it be?', options: ['Playing an instrument', 'Cooking like a chef', 'Photography/filmmaking', 'Speaking 3 new languages'] },
      { id: 'c13', category: 'Soundtrack', icon: 'music', text: 'What’s the best background noise for working or relaxing?', options: ['Lo-fi or soft R&B', 'Total silence', 'Rain sounds', 'A TV show I’ve already seen'] },
      { id: 'c14', category: 'Food Mood', icon: 'cup', text: 'Pick a go-to drink order:', options: ['Iced coffee/latte', 'Hot tea', 'Fresh fruit juice/smoothie', 'Just ice-cold water'] },
      { id: 'c15', category: 'Celebrations', icon: 'sparkle', text: 'How do you prefer to celebrate your birthday?', options: ['Small dinner with close people', 'Big party or night out', 'Quiet solo treat day', 'A weekend trip away'] },
      { id: 'c16', category: 'Daily Mood', icon: 'zap', text: 'What’s a tiny thing that instantly ruins your mood?', options: ['Slow Wi-Fi', 'Being hungry', 'Stepping in something wet', 'Someone interrupting me'] },
      { id: 'c17', category: 'Small Joys', icon: 'sparkle', text: 'What’s a tiny thing that instantly improves your mood?', options: ['A good song coming on', 'Getting a surprise text', 'Freshly washed bedsheets', 'Great food arriving hot'] },
      { id: 'c18', category: 'Friendship Vibe', icon: 'message', text: 'What kind of texter are you?', options: ['Instant replier', 'Voice note person', 'Replies in 3–5 business days', 'Short, one-word answers'] },
      { id: 'c19', category: 'Home Life', icon: 'home', text: 'Where is the best spot in a house to hang out?', options: ['On the couch', 'In bed', 'At the kitchen table', 'On the balcony/porch'] },
      { id: 'c20', category: 'Nostalgia', icon: 'star', text: 'What’s your favorite childhood memory vibe?', options: ['Playing outside until dark', 'Watching Saturday cartoons', 'Family holidays & food', 'Staying up past bedtime'] },
      { id: 'c21', category: 'Kind Words', icon: 'heart', text: 'Which compliment hits the hardest?', options: ['"You have great taste"', '"You’re easy to be around"', '"You look really good today"', '"I’m proud of you"'] },
      { id: 'c22', category: 'Daily Habits', icon: 'star', text: 'What’s your shopping style?', options: ['In and out in 10 minutes', 'Window-shopping for hours', 'Strictly online shopping', 'Only buys things on sale'] },
      { id: 'c23', category: 'Home Life', icon: 'heart', text: 'Pick a pet companion:', options: ['Loyal dog', 'Chill, independent cat', 'Something low-maintenance like fish', 'No pets for me'] },
      { id: 'c24', category: 'Time Habits', icon: 'compass', text: 'How early do you arrive to plans?', options: ['15 minutes early', 'Right on time', '10 minutes late', '"On my way" while still in the shower'] },
      { id: 'c25', category: 'Food Mood', icon: 'bowl', text: 'What’s your dream dinner setup?', options: ['Homemade meal at home', 'Street food / casual spot', 'Nice candlelit restaurant', 'Takeout in front of the TV'] },
      { id: 'c26', category: 'Daydreams', icon: 'sparkles', text: 'Which superpower sounds most useful for daily life?', options: ['Teleportation', 'Never needing sleep', 'Reading minds', 'Freezing time'] },
      { id: 'c27', category: 'Daily Rituals', icon: 'moon', text: 'What’s your sleep style?', options: ['Pitch black & freezing cold', 'Soft fan & heavy blanket', 'Falls asleep to YouTube/music', 'Can sleep anywhere'] },
      { id: 'c28', category: 'Lifestyle', icon: 'star', text: 'What do you usually spend the most money on?', options: ['Food & drinks', 'Clothes & shoes', 'Tech & hobbies', 'Travel & experiences'] },
      { id: 'c29', category: 'Home Life', icon: 'home', text: 'Which vibe describes your room right now?', options: ['Spotless & minimal', 'Cozy & slightly cluttered', '"I know where everything is"', 'Needs a deep clean soon'] },
      { id: 'c30', category: 'Daily Rituals', icon: 'moon', text: 'What’s your favorite time of day?', options: ['Early morning', 'Mid-afternoon', 'Sunset / golden hour', 'Late night (after midnight)'] },
      { id: 'c31', category: 'Movie Night', icon: 'film', text: 'What’s your favorite snack at the movies?', options: ['Salted popcorn', 'Nachos & cheese', 'Sweet candy', 'Sneaking in my own food'] },
      { id: 'c32', category: 'Weekend Plans', icon: 'compass', text: 'How do you handle a sudden change of plans?', options: ['Love the spontaneity', 'Slightly stressed but adapt', 'Low-key relieved to stay home', 'Depends on who it\'s with'] },
      { id: 'c33', category: 'Style', icon: 'sparkle', text: 'What’s your go-to footwear most days?', options: ['Clean sneakers', 'Slides & socks', 'Boots or loafers', 'Whatever is closest to the door'] },
      { id: 'c34', category: 'Soundtrack', icon: 'music', text: 'Which music era could you listen to forever?', options: ['90s classics', '2000s throwbacks', '2010s vibe', 'Current releases'] },
      { id: 'c35', category: 'Daily Habits', icon: 'eyes', text: 'What’s the first thing you notice when you walk into a room?', options: ['The lighting & vibe', 'The music playing', 'Who is already there', 'Where the food/seats are'] },
      { id: 'c36', category: 'Weekend Plans', icon: 'camera', text: 'Pick a cozy weekend activity:', options: ['Binge a new series', 'Cook a new recipe', 'Take photos around town', 'Deep-clean with music on'] },
      { id: 'c37', category: 'Style', icon: 'camera', text: 'How do you usually take your photos?', options: ['Candid & unposed', 'Mirror pics', 'Scenic/background shots', 'Rarely take photos'] },
      { id: 'c38', category: 'Morning Habits', icon: 'cup', text: 'What’s your caffeine tolerance?', options: ['Need it to function', 'Drink it just for the taste', 'Makes me jittery/anxious', 'Don’t drink it at all'] },
      { id: 'c39', category: 'Comfort Zone', icon: 'film', text: 'Which type of YouTube rabbit hole do you fall into?', options: ['Music & interviews', 'Documentary/deep dives', 'Food & travel vlogs', 'Tech/fashion reviews'] },
      { id: 'c40', category: 'Soundtrack', icon: 'music', text: 'How do you react when a song you love plays in public?', options: ['Subtle head nod', 'Lip-syncs immediately', 'Pulls out Shazam just in case', 'Smiles quietly to myself'] },
      { id: 'c41', category: 'Social Battery', icon: 'battery', text: 'What’s your ideal group size for hanging out?', options: ['Just 1-on-1', 'Tight 3–4 people', 'Big lively crew', 'Depends on my mood'] },
      { id: 'c42', category: 'Hobbies', icon: 'star', text: 'What’s a random skill you’re actually pretty good at?', options: ['Remembering song lyrics', 'Navigating without maps', 'Giving solid advice', 'Keeping plants alive'] },
      { id: 'c43', category: 'Food Mood', icon: 'bowl', text: 'Pick a dessert:', options: ['Warm brownie & ice cream', 'Cheesecake', 'Fresh fruit & yogurt', 'Donuts or pastries'] },
      { id: 'c44', category: 'Style', icon: 'camera', text: 'What’s your phone wallpaper vibe?', options: ['Personal photo', 'Clean aesthetic/minimal', 'Album cover or art', 'Default wallpaper'] },
      { id: 'c45', category: 'Daily Habits', icon: 'message', text: 'How do you usually remember birthdays?', options: ['Calendar reminders', 'Social media alerts', 'Pure memory', 'My friends remind me'] },
      { id: 'c46', category: 'Home Life', icon: 'home', text: 'Which chores do you hate the least?', options: ['Washing dishes', 'Laundry & folding', 'Vacuuming/sweeping', 'Grocery shopping'] },
      { id: 'c47', category: 'Friendship Vibe', icon: 'leaf', text: 'What’s your biggest green flag in a friend?', options: ['Zero judgment', 'Always keeps it real', 'Remembers the small stuff', 'Easy silence without awkwardness'] },
      { id: 'c48', category: 'Daily Rituals', icon: 'moon', text: 'Pick a late-night craving:', options: ['Cereal or toast', 'Spicy noodles', 'Fast food run', 'Water and straight to sleep'] },
      { id: 'c49', category: 'Movie Night', icon: 'film', text: 'How fast do you finish a really good TV show?', options: ['One weekend binge', '1–2 episodes a night', 'Stretches it out for weeks', 'Starts it and forgets to finish'] },
      { id: 'c50', category: 'Daily Mood', icon: 'teacup', text: 'What kind of energy are you bringing today?', options: ['Calm & grounded', 'Tired but vibing', 'Quietly motivated', 'Just happy to be here'] },
      // Extra curated Chill favorites
      { id: 'c51', category: 'Comfort Zone', icon: 'cloud', text: 'Your brain needs a reset. What fixes it fastest?', options: ['A quiet solo drive', 'Rewatching a comfort show', 'Cleaning the whole room', 'Sitting outside with music'] },
      { id: 'c52', category: 'Home Life', icon: 'home', text: 'Pick the non-negotiable in your dream living room:', options: ['An absurdly soft oversized couch', 'Huge windows & lots of plants', 'Warm lamps & zero overhead lights', 'A giant bookshelf & vinyl corner'] },
    ],

    party: [
      { id: 'p1', category: 'Party Role', icon: 'disco', text: 'What’s your actual role on a chaotic night out?', options: ['The DJ guarding the aux', 'The one making random friends', 'The responsible parent of the group', 'The one who disappears without saying bye'] },
      { id: 'p2', category: 'Karaoke Law', icon: 'music', text: 'Which karaoke song are you most likely to destroy?', options: ['A dramatic ballad', 'A 2000s pop throwback', 'A rap verse I don\'t fully know', 'I’m strictly clapping from the back'] },
      { id: 'p3', category: 'Wild Dares', icon: 'confetti', text: 'What’s the most unhinged thing you’d do for $100 right now?', options: ['Sing loudly in public', 'Eat a weird food combo', 'Text my crush something random', 'Wear a crazy outfit all day'] },
      { id: 'p4', category: 'Night Out', icon: 'sparkle', text: 'How long does it take you to get ready for a night out?', options: ['15 minutes flat', 'About 45 minutes', '2 hours minimum', 'Still changing outfits when everyone arrives'] },
      { id: 'p5', category: 'Chaos Meter', icon: 'flame', text: 'What’s your biggest party foul?', options: ['Spilling a drink immediately', 'Hogging the aux cord', 'Leaving on read when we’re meeting up', 'Starting a deep life talk in a loud room'] },
      { id: 'p6', category: 'Travel Chaos', icon: 'compass', text: 'If we got stranded at a random airport for 8 hours, what are we doing?', options: ['People-watching & making stories', 'Spending too much on food', 'Sleeping on the floor', 'Somehow making friends with strangers'] },
      { id: 'p7', category: 'Dance Floor', icon: 'disco', text: 'What’s your go-to dance move?', options: ['Subtle head nod & two-step', 'All-in zero-shame chaos', 'Only dances when the exact right song drops', 'Strictly holding a drink against the wall'] },
      { id: 'p8', category: 'Superlatives', icon: 'eyes', text: 'Which one of us is most likely to get kicked out of a quiet library?', options: ['Definitely me', 'Definitely you', 'Both of us together', 'Neither, we’d be asleep'] },
      { id: 'p9', category: 'Chaos Meter', icon: 'zap', text: 'What’s your worst impulse purchase?', options: ['Late-night food delivery', 'Random clothes I wore once', 'Concert/event tickets on a whim', 'Weird gadgets from the internet'] },
      { id: 'p10', category: 'Storytime', icon: 'trophy', text: 'If you were on a reality TV show, how would you get eliminated?', options: ['Too honest in confessionals', 'Starting drama by accident', 'Falling asleep during challenges', 'Getting voted out for being too competitive'] },
      { id: 'p11', category: 'Midnight Cravings', icon: 'bowl', text: 'What’s your drunk/tired snack of choice?', options: ['Loaded fries or burgers', 'Instant noodles', 'Whatever is randomly in the fridge', 'Cold pizza'] },
      { id: 'p12', category: 'Superlatives', icon: 'star', text: 'Which fictional character has your exact chaotic energy?', options: ['The witty sidekick', 'The lovable troublemaker', 'The dramatic main character', 'The quiet one who watches it burn'] },
      { id: 'p13', category: 'Chaos Meter', icon: 'flame', text: 'What’s the pettiest thing you’ve ever done?', options: ['Unfollowed/muted someone quietly', 'Matched their exact reply delay', 'Ate their leftovers on purpose', 'Pretended I didn\'t see them in public'] },
      { id: 'p14', category: 'Game Night', icon: 'trophy', text: 'How do you react when you win a game?', options: ['Humble smile', 'Loud trash talk', 'Demands a rematch immediately', 'Acts surprised even though I practiced'] },
      { id: 'p15', category: 'Game Night', icon: 'dice', text: 'How do you react when you lose a game?', options: ['Blames the rules/lag', 'Laughs it off', 'Quietly plots revenge', 'Demands "best 2 out of 3"'] },
      { id: 'p16', category: 'Group Chat', icon: 'message', text: 'Which group chat personality are you?', options: ['Sends 50 memes a day', 'Reads everything, replies never', 'Only pops up to start debates', 'Uses reaction emojis only'] },
      { id: 'p17', category: 'Storytime', icon: 'confetti', text: 'What’s the funniest way you’ve embarrassed yourself in public?', options: ['Tripped over literally nothing', 'Waved back at someone not waving at me', 'Called a teacher/stranger the wrong name', 'Walked into a glass door'] },
      { id: 'p18', category: 'Party Role', icon: 'music', text: 'If we started a band tomorrow, what’s your role?', options: ['Lead singer', 'Drums/percussion', 'Manager who takes 50%', 'Merch & hype person'] },
      { id: 'p19', category: 'Exit Strategy', icon: 'door', text: 'What’s your go-to excuse for canceling plans?', options: ['"I’m not feeling well"', '"Something came up at home"', '"I fell asleep"', 'Pure honesty: "My battery is at 0%"'] },
      { id: 'p20', category: 'Game Night', icon: 'dice', text: 'Pick a game night showdown:', options: ['Uno (friendships end here)', 'Trivia / guessing games', 'Mario Kart / video games', 'Charades / acting loud'] },
      { id: 'p21', category: 'Superlatives', icon: 'key', text: 'Who is more likely to lose their keys, phone, or wallet?', options: ['Definitely me', 'Definitely you', 'Equal disaster', 'Neither, we’re locked in'] },
      { id: 'p22', category: 'Storytime', icon: 'camera', text: 'What’s the worst fashion trend you actually participated in?', options: ['Way-too-tight skinny jeans', 'Over-the-top hypebeast gear', 'Terrible haircut phase', 'Cringe graphic tees'] },
      { id: 'p23', category: 'Hot Takes', icon: 'sparkle', text: 'If you had to give a 5-minute TED Talk with zero prep, what’s the topic?', options: ['Celebrity/internet drama', 'Food hot takes', 'Why my favorite artist is the GOAT', 'Random useless trivia'] },
      { id: 'p24', category: 'Party Role', icon: 'crown', text: 'What’s your hidden party trick?', options: ['Weirdly accurate impressions', 'Can identify any song in 2 seconds', 'Makes amazing playlists on the fly', 'Zero tricks, just pure vibes'] },
      { id: 'p25', category: 'Plot Twists', icon: 'camera', text: 'If your phone gallery leaked, what would people see the most?', options: ['Memes & screenshots', 'Blurry food pics', 'Outfits & mirror pics', 'Random notes to self'] },
      { id: 'p26', category: 'Chaos Meter', icon: 'battery', text: 'What’s the most dramatic thing you do when you’re mildly sick?', options: ['Writes my will immediately', 'Complains to everyone', 'Pretends I’m fine until I crash', 'Sleeps for 20 hours straight'] },
      { id: 'p27', category: 'Plot Twists', icon: 'message', text: 'Who’s more likely to text an ex/old fling when bored?', options: ['Me, unfortunately', 'You, 100%', 'Neither of us', 'Only as a joke'] },
      { id: 'p28', category: 'Wild Dares', icon: 'crown', text: 'If you won the lottery tonight, what’s the very first stupid thing you’d buy?', options: ['A ridiculous car', 'A huge luxury trip with everyone', 'A giant dream wardrobe', 'A ridiculously overpriced meal'] },
      { id: 'p29', category: 'Storytime', icon: 'eyes', text: 'What’s your "I swear I’m not mad" tell?', options: ['Going dead silent', 'Short "ok" texts', 'Aggressive politeness', 'Sighing loudly'] },
      { id: 'p30', category: 'Superlatives', icon: 'shield', text: 'Which one of us would survive longer in a zombie apocalypse?', options: ['Me (street smarts)', 'You (actually prepared)', 'We’re both dead on day 1', 'We’d accidentally befriend a zombie'] },
      { id: 'p31', category: 'Plot Twists', icon: 'eyes', text: 'What’s the most chaotic thing you’ve accidentally liked while stalking someone?', options: ['A 2018 vacation photo', 'Their cousin’s post', 'A thirst trap from 3 years ago', 'Never gotten caught'] },
      { id: 'p32', category: 'Superlatives', icon: 'camera', text: 'Who takes worse pictures of the other person?', options: ['Me (zero angles)', 'You (blurry every time)', 'We’re both terrible', 'One of us is a secret pro'] },
      { id: 'p33', category: 'Night Out', icon: 'bowl', text: 'What’s your go-to move when the bill arrives at dinner?', options: ['Splits it down the middle', 'Grabs the whole check silently', 'Suddenly goes to the bathroom', 'Pulls out the calculator app'] },
      { id: 'p34', category: 'Night Out', icon: 'star', text: 'Which celebrity would definitely survive a night out with us?', options: ['Snoop Dogg', 'Rihanna', 'Kevin Hart', 'Tyler, the Creator'] },
      { id: 'p35', category: 'Hot Takes', icon: 'bowl', text: 'What’s the most absurd food opinion you’ll defend to the death?', options: ['Pineapple belongs on pizza', 'Ketchup goes on everything', 'Breakfast for dinner beats all', 'Water tastes completely different by brand'] },
      { id: 'p36', category: 'Plot Twists', icon: 'lock', text: 'If we swapped phones for 10 minutes, who would be more scared?', options: ['Me (my notes app is cooked)', 'You (your DMs are wild)', 'Neither, we’re clean', 'Both sweating immediately'] },
      { id: 'p37', category: 'Group Chat', icon: 'message', text: 'How quickly do you spill tea when someone says "don’t tell anyone"?', options: ['Vault is locked forever', 'Tells one trusted person only', 'Spills within 5 minutes', 'Depends how juicy it is'] },
      { id: 'p38', category: 'Chaos Meter', icon: 'zap', text: 'What’s the worst advice you’ve ever given a friend?', options: ['"Just text them!"', '"Buy it, you deserve it"', '"One more drink won’t hurt"', '"Skip it, it’ll be fine"'] },
      { id: 'p39', category: 'Game Night', icon: 'trophy', text: 'Which game show would we actually win as a duo?', options: ['Family Feud', 'The Amazing Race', 'Jeopardy', 'Love Island (just for drama)'] },
      { id: 'p40', category: 'Superlatives', icon: 'sparkles', text: 'Who’s more likely to start laughing at the worst possible moment?', options: ['Me, instantly', 'You, can’t hold it in', 'Both of us making eye contact', 'Neither, stone-faced'] },
      { id: 'p41', category: 'Storytime', icon: 'door', text: 'What’s your biggest "I thought I was being slick" moment?', options: ['Sneaking in way too late', 'Lying about reading a text', 'Hiding snacks in public', 'Pretending to know a song'] },
      { id: 'p42', category: 'Superlatives', icon: 'flag', text: 'If you had a warning label on your forehead, what would it say?', options: ['"Will be 20 mins late"', '"Do not hand the aux"', '"Low social battery"', '"Overthinks everything"'] },
      { id: 'p43', category: 'Travel Chaos', icon: 'compass', text: 'Who is most likely to impulse-book a flight at 2 AM?', options: ['Me', 'You', 'Us convincing each other', 'Neither (too responsible)'] },
      { id: 'p44', category: 'Game Night', icon: 'dice', text: 'What’s the fastest way to ruin a game of Uno with you?', options: ['Stacking a +4 on me', 'Changing the color to what I don’t have', 'Calling "Uno" before me', 'Winning in 3 turns'] },
      { id: 'p45', category: 'Hot Takes', icon: 'music', text: 'If we made a podcast, what would our first episode be about?', options: ['Unfiltered dating stories', 'Rating random foods', 'Calling out our own friends', 'Pure late-night nonsense'] },
      { id: 'p46', category: 'Hot Takes', icon: 'zap', text: 'What’s your most irrational fear?', options: ['Walking up dark stairs', 'Dropping my phone in a drain', 'Calling a stranger on the phone', 'Running out of battery at 5%'] },
      { id: 'p47', category: 'Night Out', icon: 'moon', text: 'Who’s more likely to say "let’s just have one chill night" and end up out until 3 AM?', options: ['Definitely me', 'Definitely you', 'Equal instigators', 'Neither, we’re in bed by 10'] },
      { id: 'p48', category: 'Exit Strategy', icon: 'door', text: 'What’s your go-to reaction when you run into someone you know from school?', options: ['Instant U-turn', 'Pretends to be on a phone call', 'Quick awkward wave', 'Actually stops to catch up'] },
      { id: 'p49', category: 'Superlatives', icon: 'trophy', text: 'Which useless talent deserves an Olympic medal?', options: ['Sleeping anywhere', 'Untangling headphones', 'Stalking/detective skills', 'Carrying all groceries in one trip'] },
      { id: 'p50', category: 'Storytime', icon: 'confetti', text: 'If your life had a laugh track, when would it play the loudest?', options: ['Checking my bank account', 'Explaining my dating choices', 'Trying to cook without a recipe', 'Making plans I know I’ll cancel'] },
    ],

    spicy: [
      { id: 's1', category: 'First Impressions', icon: 'chili', text: 'What was your honest first impression of me?', options: ['Thought you were cute immediately', 'A little intimidating', 'Too quiet/mysterious', 'Immediately liked your energy'] },
      { id: 's2', category: 'Chemistry', icon: 'flame', text: 'What’s the fastest way to make you blush?', options: ['A genuine, specific compliment', 'Holding eye contact too long', 'Playful teasing', 'Someone calling me out gently'] },
      { id: 's3', category: 'Attraction', icon: 'star', text: 'Which quality attracts you the most right away?', options: ['Confidence & composure', 'Sense of humor', 'Great style & scent', 'A really nice smile/voice'] },
      { id: 's4', category: 'Flirt Style', icon: 'heart', text: 'What’s your biggest flirting style?', options: ['Playful teasing & banter', 'Subtle eye contact & smiles', 'Bold & direct compliments', 'Acting slightly unbothered'] },
      { id: 's5', category: 'Attraction', icon: 'sparkle', text: 'What’s a subtle thing someone does that is unexpectedly attractive?', options: ['Remembering tiny details about me', 'Smelling really good', 'Being calm under pressure', 'Soft laugh or smirk'] },
      { id: 's6', category: 'Date Night', icon: 'moon', text: 'Pick a dream late-night date:', options: ['Late-night drive with music', 'Rooftop drinks & skyline', 'Cooking together at home', 'Stargazing somewhere quiet'] },
      { id: 's7', category: 'Flirt Style', icon: 'flame', text: 'What’s your stance on making the first move?', options: ['I’ll make it if I want you', 'Drop hints and wait', 'Depends on the vibe', 'Almost never make the first move'] },
      { id: 's8', category: 'Compliments', icon: 'heart', text: 'What kind of compliment gets you every single time?', options: ['About my scent/vibe', 'About my looks/outfit', 'About my mind/personality', 'About how I make them feel'] },
      { id: 's9', category: 'Attraction', icon: 'star', text: 'Which outfit vibe is instantly attractive to you?', options: ['Effortless streetwear', 'Clean smart-casual', 'Dressed up & sharp', 'Cozy hoodie / relaxed fit'] },
      { id: 's10', category: 'Green Flags', icon: 'flag', text: 'What’s your biggest green flag in someone?', options: ['Consistent communication', 'Emotional maturity', 'Respects everyone around them', 'Effort without being asked'] },
      { id: 's11', category: 'Chemistry', icon: 'zap', text: 'How quickly do you usually catch feelings?', options: ['Dangerously fast', 'Slow and cautious', 'Only after real trust builds', 'Depends on the chemistry'] },
      { id: 's12', category: 'Dealbreakers', icon: 'flag', text: 'What’s a playful dealbreaker for you?', options: ['Terrible taste in music', 'Dry, one-word texting', 'No sense of humor', 'Always late without warning'] },
      { id: 's13', category: 'Tension', icon: 'eyes', text: 'Which type of tension hits harder?', options: ['Eye contact across a room', 'Almost-touching hands', 'Late-night deep texts', 'Playful arguing'] },
      { id: 's14', category: 'Chemistry', icon: 'key', text: 'Do you prefer a slow burn or instant chemistry?', options: ['Instant spark', 'Slow burn', 'Start friends, then tension', 'A mix of both'] },
      { id: 's15', category: 'Love Language', icon: 'heart', text: 'What’s your love language that shows up most?', options: ['Physical touch', 'Quality time', 'Words of affirmation', 'Acts of service / gifts'] },
      { id: 's16', category: 'Flirt Style', icon: 'sparkles', text: 'How do you show someone you’re actually interested?', options: ['I tease them constantly', 'I remember everything they say', 'I reply noticeably faster', 'I find excuses to be around them'] },
      { id: 's17', category: 'Text Energy', icon: 'message', text: 'What’s the best text you could get at 11:30 PM?', options: ['"Wish you were here"', '"I just thought of you"', '"Are you still up?"', '"Let’s go for a drive"'] },
      { id: 's18', category: 'Chemistry', icon: 'eyes', text: 'Are you more of a jealous type or completely unbothered?', options: ['Quietly a little jealous', 'Very chill & trusting', 'Pretends to be unbothered', 'Depends on how they act'] },
      { id: 's19', category: 'Attraction', icon: 'lips', text: 'What’s your favorite physical feature on someone?', options: ['Eyes', 'Smile/lips', 'Voice', 'Hands/build'] },
      { id: 's20', category: 'Flirt Style', icon: 'chili', text: 'Rate your own flirting game out of 10:', options: ['Smooth 9–10', 'Solid 7', 'Awkward 4–5', 'Unintentionally flirting'] },
      { id: 's21', category: 'First Impressions', icon: 'eyes', text: 'What’s something you notice in the first 10 seconds of meeting someone?', options: ['Their energy/eye contact', 'Their shoes & outfit', 'Their scent', 'Their posture & smile'] },
      { id: 's22', category: 'Flirt Style', icon: 'flame', text: 'Do you like being pursued or doing the pursuing?', options: ['Being pursued', 'Doing the pursuing', 'Equal back-and-forth energy', 'Whoever folds first'] },
      { id: 's23', category: 'Attraction', icon: 'music', text: 'What kind of voice tone is most attractive?', options: ['Calm & deep/low', 'Soft & warm', 'Confident & playful', 'Sleepy late-night voice'] },
      { id: 's24', category: 'Tension', icon: 'zap', text: 'What’s your move when there’s obvious tension between two people?', options: ['Lean right into it', 'Make a joke to break it', 'Hold eye contact and stay quiet', 'Play it cool and wait'] },
      { id: 's25', category: 'Date Night', icon: 'wine', text: 'Pick a "just the two of us" vibe:', options: ['Listening to music in the dark', 'Deep talk on a balcony', 'Rainy afternoon movie', 'Secret dinner spot'] },
      { id: 's26', category: 'Dealbreakers', icon: 'broken-heart', text: 'What ruins a romantic vibe the fastest?', options: ['Checking their phone constantly', 'Talking about an ex', 'Trying way too hard', 'Poor hygiene'] },
      { id: 's27', category: 'Text Energy', icon: 'camera', text: 'Do you ever check someone’s profile before replying?', options: ['Deep dive every time', 'Quick glance', 'Never, I keep it mysterious', 'Only after we vibe'] },
      { id: 's28', category: 'Flirt Style', icon: 'message', text: 'Which one describes you more in the talking stage?', options: ['All in or out', 'Keeps options calm & open', 'Overthinks every text', 'Actually pretty chill'] },
      { id: 's29', category: 'Tension', icon: 'lips', text: 'What’s the boldest thing you’ve ever said to someone you liked?', options: ['Asked them out straight up', 'Dropped a direct compliment', 'Admitted I missed them', 'Sent a risky late-night text'] },
      { id: 's30', category: 'Chemistry', icon: 'sparkle', text: 'What kind of chemistry are we giving right now?', options: ['Chill friends', 'Low-key tension', 'Playful banter', 'Main-character energy'] },
      { id: 's31', category: 'Tension', icon: 'eyes', text: 'What’s your subtle green light for "you can make a move"?', options: ['Standing a little closer', 'Holding eye contact longer', 'Playfully touching their arm', 'Laughing at everything they say'] },
      { id: 's32', category: 'Tension', icon: 'eyes', text: 'Who folds faster during a stare-down?', options: ['Me (smiling in 3 seconds)', 'You (looking away first)', 'Neither of us', 'I’d crack a joke immediately'] },
      { id: 's33', category: 'Love Language', icon: 'sparkle', text: 'What’s a tiny detail you notice when you like someone?', options: ['How they laugh', 'Their handwriting or text style', 'The music they share', 'How they treat strangers'] },
      { id: 's34', category: 'Date Night', icon: 'compass', text: 'What kind of date leaves the best memory?', options: ['Something spontaneous', 'A cozy, quiet conversation', 'Good food & late-night driving', 'Trying something new together'] },
      { id: 's35', category: 'Text Energy', icon: 'message', text: 'How long do you usually wait to reply to a crush?', options: ['Instantly, no games', 'A few minutes', 'Mirrors their reply time', 'Replies way too late on purpose'] },
      { id: 's36', category: 'Attraction', icon: 'heart', text: 'What’s the cutest "unintentional" thing someone can do?', options: ['Rant about a topic they love', 'Sing along badly in the car', 'Get shy after a compliment', 'Laugh with their whole face'] },
      { id: 's37', category: 'Text Energy', icon: 'moon', text: 'If someone says "I had a dream about you," what’s your reply?', options: ['"Tell me everything"', '"Was it good or bad?"', 'Plays it cool and smirks', '"Prove it"'] },
      { id: 's38', category: 'Compliments', icon: 'heart', text: 'Do you prefer sweet compliments or playful teasing?', options: ['Sweet and genuine', 'Playful teasing', 'A balanced mix of both', 'Depends on the day'] },
      { id: 's39', category: 'Chemistry', icon: 'sparkles', text: 'What’s the fastest way to get on your mind all day?', options: ['A random thoughtful text', 'Really good eye contact', 'Leaving a conversation mid-cliffhanger', 'Smelling amazing when we hug'] },
      { id: 's40', category: 'First Impressions', icon: 'star', text: 'Have you ever dressed specifically hoping one person would notice?', options: ['Yes, and it worked', 'Yes, and they didn’t even show', 'I do it often', 'Never'] },
      { id: 's41', category: 'Love Language', icon: 'heart', text: 'What’s your ideal hug?', options: ['Long & tight', 'Quick & warm', 'One-arm pull-in', 'Head-on-shoulder cozy'] },
      { id: 's42', category: 'Love Language', icon: 'sparkle', text: 'Which romantic gesture actually surprises you?', options: ['Handwritten note or playlist', 'Remembering my exact order', 'Showing up when I need it', 'Planning the whole date'] },
      { id: 's43', category: 'Date Night', icon: 'heart', text: 'How do you feel about holding hands in public?', options: ['Love it', 'Only if we’re really close', 'Low-key shy about it', 'Prefer something subtler'] },
      { id: 's44', category: 'Soundtrack', icon: 'music', text: 'What’s a song vibe that instantly feels like a crush?', options: ['Smooth late-night R&B', 'Upbeat feel-good indie', 'Slow nostalgic soul', 'Anything with great lyrics'] },
      { id: 's45', category: 'Chemistry', icon: 'sparkles', text: 'What’s your biggest "butterflies" moment?', options: ['The first long hug', 'Reading a sweet text before sleep', 'Hearing them say my name softly', 'Catching them looking at me'] },
      { id: 's46', category: 'Attraction', icon: 'star', text: 'Do you fall for looks, voice, or personality first?', options: ['Personality/humor', 'Looks & style', 'Voice & energy', 'All three at once'] },
      { id: 's47', category: 'Compliments', icon: 'heart', text: 'What’s the best compliment you’ve ever received from someone you liked?', options: ['Something about my energy', 'Something about my smile/looks', '"I feel safe with you"', '"You’re different"'] },
      { id: 's48', category: 'Chemistry', icon: 'crown', text: 'When do you feel most confident around someone you’re into?', options: ['When we’re laughing hard', 'When my outfit is 10/10', 'Late at night when it’s calm', 'When they match my energy'] },
      { id: 's49', category: 'Date Night', icon: 'film', text: 'What’s a movie scene trope you secretly wish would happen to you?', options: ['Slow dance in the kitchen', 'Deep talk in the rain', 'Airport/last-minute gesture', 'Friends realizing they like each other'] },
      { id: 's50', category: 'Tension', icon: 'chili', text: 'Right now, how easy is it to read your vibe?', options: ['An open book', 'Slightly mysterious', 'Only readable if you pay attention', 'Impossible to guess'] },
    ],

    extreme: [
      { id: 'e1', category: 'Confessions', icon: 'lock', text: 'What’s the craziest thing you’ve ever done that your friends don’t even know about?', options: ['Hooked up with someone off-limits', 'Snuck out / snuck someone in recklessly', 'Lied about where I was all night', 'Took a massive risk in public'] },
      { id: 'e2', category: 'Brutal Truths', icon: 'broken-heart', text: 'Be brutally honest: have you ever hooked up with someone just to get over someone else?', options: ['Yes, and it worked', 'Yes, made me feel worse', 'Almost did', 'Never'] },
      { id: 'e3', category: 'Unfiltered', icon: 'flame', text: 'What’s the biggest turn-on that feels slightly wrong to admit?', options: ['Being told what to do', 'A little bit of jealousy/possessiveness', 'Sneaking around where we shouldn’t be', 'Rough, intense eye contact'] },
      { id: 'e4', category: 'After Hours', icon: 'moon', text: 'Have you ever slept with someone whose name you barely knew (or forgot)?', options: ['Yes, wild night', 'Almost, didn’t go all the way', 'I at least get their IG first', 'Never'] },
      { id: 'e5', category: 'Wild Risks', icon: 'compass', text: 'What’s the wildest place you’d actually say yes to right now?', options: ['Backseat of a car', 'Balcony/rooftop at night', 'Empty staircase or bathroom', 'Hotel room with the blinds open'] },
      { id: 'e6', category: 'Wild Risks', icon: 'camera', text: 'How do you feel about being watched or recording a private video?', options: ['Hard no, too risky', 'Only if it’s deleted right after', 'Trust-dependent, maybe', 'Actually kinda into it'] },
      { id: 'e7', category: 'Messy History', icon: 'zap', text: 'What’s the worst thing you’ve ever done while mad at a partner/ex?', options: ['Immediately went on a date / hooked up', 'Exposed or spilled their business', 'Ghosted mid-relationship', 'Played mind games on purpose'] },
      { id: 'e8', category: 'Boundaries', icon: 'key', text: 'If someone gave you a hall pass for 24 hours with zero consequences, would you take it?', options: ['Yes, zero hesitation', 'Only for one specific celebrity/crush', 'No, I’d feel guilty', 'Depends on the relationship'] },
      { id: 'e9', category: 'Unfiltered', icon: 'heart', text: 'What’s your honest opinion on open relationships or threesomes?', options: ['Already tried it', 'Curious, with the right people', 'Fun fantasy, never in real life', 'Strictly one-on-one'] },
      { id: 'e10', category: 'Midnight Talk', icon: 'message', text: 'What’s the most shameless text you’ve ever sent at 2 AM?', options: ['"Come over right now, no talking"', 'An unsolicited spicy photo', 'Texting an ex I swore I blocked', 'Begging to see someone I shouldn’t'] },
      { id: 'e11', category: 'Dealbreakers', icon: 'flag', text: 'In the bedroom, what instantly makes you lose respect for someone?', options: ['Selfish—finishes and rolls over', 'Zero rhythm or confidence', 'Talking like a bad movie', 'Being weird/insecure about normal stuff'] },
      { id: 'e12', category: 'Confessions', icon: 'lips', text: 'Have you ever faked it just to get the moment over with?', options: ['Yes, more than once', 'Once, never again', 'Nope, too honest', 'Not even gonna answer that'] },
      { id: 'e13', category: 'Confessions', icon: 'lock', text: 'What’s the biggest lie you’ve ever told about your dating/sex life?', options: ['Lowered my body count', 'Pretended I didn’t know someone', 'Said "nothing happened" when it definitely did', 'Pretended I was over my ex'] },
      { id: 'e14', category: 'Forbidden', icon: 'eyes', text: 'Who’s the most forbidden person you’ve ever wanted?', options: ['A friend’s ex', 'Someone already in a relationship', 'A coworker/boss/authority figure', 'A friend I’m still close with'] },
      { id: 'e15', category: 'After Hours', icon: 'sparkle', text: 'What’s your actual preference: lights on or pitch dark?', options: ['Lights on, I want to see everything', 'Dim lamp / LEDs', 'Pitch dark', 'Doesn’t matter when the mood hits'] },
      { id: 'e16', category: 'After Hours', icon: 'flame', text: 'How rough do you like things to get?', options: ['Keep it soft and gentle', 'A little grip/hair pulling', 'Very intense & passionate', 'Depends on how bold I’m feeling'] },
      { id: 'e17', category: 'Brutal Truths', icon: 'eyes', text: 'Have you ever caught yourself thinking about someone else while with a partner?', options: ['Yes, guilty', 'Only briefly', 'Never', 'Only after the relationship was already dying'] },
      { id: 'e18', category: 'After Hours', icon: 'moon', text: 'What’s the longest you’ve gone without intimacy?', options: ['A few weeks', 'A few months', 'Over a year', 'I don’t even count anymore'] },
      { id: 'e19', category: 'Wild Risks', icon: 'key', text: 'What’s a kink/fantasy you’re actually curious about trying?', options: ['Being tied up / restrained', 'Public risk (getting caught)', 'Roleplay with a strict power dynamic', 'Blindfolds / sensory play'] },
      { id: 'e20', category: 'Dealbreakers', icon: 'broken-heart', text: 'Would you rather forgive a physical cheat (one-night mistake) or an emotional cheat (months of texting)?', options: ['Physical mistake', 'Emotional cheating', 'Neither—instant breakup', 'Depends on the history'] },
      { id: 'e21', category: 'Messy History', icon: 'dice', text: 'Have you ever kept someone around strictly as a "backup plan" or late-night option?', options: ['Yes, I’m honest about it', 'Unintentionally, yeah', 'No, I cut ties clean', 'I was the backup plan once'] },
      { id: 'e22', category: 'Unfiltered', icon: 'star', text: 'What’s your real reaction to a partner saying "I’m down to try anything tonight"?', options: ['Pulling out the full list immediately', 'Getting way bolder than usual', 'Loving the confidence', 'Freezing up slightly'] },
      { id: 'e23', category: 'Messy History', icon: 'door', text: 'Have you ever snuck out right after a hookup before they woke up?', options: ['Yes, clean escape', 'Wanted to, couldn’t', 'No, I like the morning after', 'Never had to'] },
      { id: 'e24', category: 'Messy History', icon: 'bolt-warn', text: 'What’s the most embarrassing thing that’s ever happened during an intimate moment?', options: ['Walked in on by someone', 'Weird noise / bad cramp', 'Called them the wrong name', 'Phone rang on full volume'] },
      { id: 'e25', category: 'Messy History', icon: 'shield', text: 'If your ex spilled your worst secret right now, how cooked are you?', options: ['0% (I’m clean)', '30% (Mildly embarrassing)', '70% (Friend group in shambles)', '100% (Moving countries)'] },
      { id: 'e26', category: 'Midnight Talk', icon: 'crown', text: 'Do you secretly prefer being the "good" partner or the one who’s a little bad for them?', options: ['Always the good partner', 'Definitely a little dangerous', 'Good in public, wild in private', 'Whichever keeps them hooked'] },
      { id: 'e27', category: 'Messy History', icon: 'zap', text: 'Have you ever kissed/hooked up with two different people within 24 hours?', options: ['Yes, chaotic era', 'Almost', 'No, too much work', 'I’m pleading the fifth'] },
      { id: 'e28', category: 'Midnight Talk', icon: 'lips', text: 'What’s the boldest compliment you’d give someone right before locking the door?', options: ['"You have no idea what you’re in for"', '"I’ve been thinking about this all day"', '"Stop talking and come here"', '"Don’t test me tonight"'] },
      { id: 'e29', category: 'Brutal Truths', icon: 'shield', text: 'Do you believe people actually stay loyal when nobody will ever find out?', options: ['Yes, real ones do', 'Only if they’re deeply in love', 'Most people fold eventually', 'Nobody’s 100% innocent'] },
      { id: 'e30', category: 'Midnight Talk', icon: 'wine', text: 'Right now, if we skipped the rest of this game, what’s the honest move?', options: ['Keep playing like good people', 'Switch to talking in person', 'Leave it right at the tension', 'You already know the answer'] },
      { id: 'e31', category: 'After Hours', icon: 'moon', text: 'What’s your honest opinion on morning sex vs. drunk late-night sex?', options: ['Morning, eyes barely open', 'Late-night & chaotic', 'Sober afternoon hits best', 'All of the above'] },
      { id: 'e32', category: 'Messy History', icon: 'eyes', text: 'Have you ever gone through a partner’s phone while they were asleep or in the shower?', options: ['Yes, and I found something', 'Yes, found nothing & felt dumb', 'Wanted to, stopped myself', 'Never'] },
      { id: 'e33', category: 'Dealbreakers', icon: 'bolt-warn', text: 'What’s the fastest you’ve ever caught "the ick" right in the middle of hooking up?', options: ['Awkward sound or line', 'Bad breath/sweat', 'Checking their phone mid-way', 'Zero chemistry instantly'] },
      { id: 'e34', category: 'After Hours', icon: 'flame', text: 'How important is oral/foreplay to you?', options: ['Non-negotiable, top priority', 'Love it, sets the whole mood', 'Could take it or leave it', 'Depends on the rush'] },
      { id: 'e35', category: 'Forbidden', icon: 'moon', text: 'Have you ever had a dream about someone here (or a close friend) that you had to act normal about?', options: ['Yes, could barely look at them', 'Yes, laughed it off', 'More than once', 'Never'] },
      { id: 'e36', category: 'After Hours', icon: 'zap', text: 'Do you prefer quick, spontaneous rounds or taking your time for over an hour?', options: ['Quick & urgent', 'Slow, drawn-out & intense', 'Start fast, finish slow', 'Depends on the night'] },
      { id: 'e37', category: 'Dealbreakers', icon: 'flag', text: 'What’s your biggest pet peeve in a sneaky link?', options: ['Catching feelings unannounced', 'Wanting to stay over & cuddle', 'Telling their friends everything', 'Blowing up my phone during the day'] },
      { id: 'e38', category: 'Messy History', icon: 'broken-heart', text: 'Have you ever hooked up with an ex "just to check" if the spark was still there?', options: ['Yes, immediately regretted it', 'Yes, went back for a whole round 2', 'Almost fell for it', 'Never'] },
      { id: 'e39', category: 'After Hours', icon: 'lips', text: 'How noisy are you behind closed doors?', options: ['Dead silent (ninja mode)', 'Soft & breathy', 'Loud if it’s actually good', 'Depends if walls are thin'] },
      { id: 'e40', category: 'Wild Risks', icon: 'camera', text: 'What’s the riskiest spot you’ve ever sent or received a spicy photo?', options: ['At work/class', 'In the middle of a family event', 'Right next to friends', 'Only ever in my bedroom'] },
      { id: 'e41', category: 'Wild Risks', icon: 'key', text: 'Would you rather be tied up and teased or be the one holding all the power?', options: ['Tied up & teased', 'Holding all the power', 'Switching halfway', 'Neither, keep hands free'] },
      { id: 'e42', category: 'Confessions', icon: 'lock', text: 'Have you ever lied to your friends about who you spent the night with?', options: ['Yes, protecting their identity', 'Yes, protecting my own pride', 'Never, my best friend knows all', 'Only once'] },
      { id: 'e43', category: 'Boundaries', icon: 'shield', text: 'What’s a relationship boundary you’ve broken that you still feel slightly guilty about?', options: ['Entertaining someone while taken', 'Leading someone on knowingly', 'Ghosted someone who deserved closure', 'Crossing a line with a friend’s person'] },
      { id: 'e44', category: 'Brutal Truths', icon: 'heart', text: 'Do you actually care about someone’s body count if they’re crazy about you?', options: ['Not at all', 'Slightly, depends on the number', 'Yes, it matters to me', 'Don’t tell me and I won’t ask'] },
      { id: 'e45', category: 'After Hours', icon: 'flame', text: 'What’s the longest foreplay session or build-up you’ve ever had?', options: ['Hours of texting before meeting', 'A whole evening of teasing', '20–30 minutes', 'We skip straight to it'] },
      { id: 'e46', category: 'Confessions', icon: 'door', text: 'Have you ever ended up in someone’s bed when you genuinely swore you were "just talking"?', options: ['Yes, zero willpower', 'Multiple times', 'Came close and left', 'Nope, stayed strong'] },
      { id: 'e47', category: 'Boundaries', icon: 'message', text: 'Which is worse: catching your partner flirting in DMs or seeing them delete messages?', options: ['Deleting messages (hiding proof)', 'Flirting in DMs', 'Both are instant exits', 'Depends on what was deleted'] },
      { id: 'e48', category: 'Midnight Talk', icon: 'lips', text: 'What’s a word or phrase whispered in your ear that instantly sets you off?', options: ['"You’re mine tonight"', '"Look at me"', '"Be quiet"', '"Good girl / boy"'] },
      { id: 'e49', category: 'Brutal Truths', icon: 'broken-heart', text: 'Have you ever regretted sleeping with someone the exact second it was over?', options: ['Yes, instant post-clarity', 'More than once', 'Usually the next morning', 'Never had a real regret'] },
      { id: 'e50', category: 'Unfiltered', icon: 'bolt-warn', text: 'If you had to rate your actual wild side out of 10—no lying:', options: ['1–3 (Strictly tame)', '4–6 (Depends on trust)', '7–8 (Wilder than people think)', '9–10 (You couldn’t handle it)'] },
    ],
  };

  function shuffleArray(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function pickRoundQuestions(modeId, count = 10) {
    const pool = [...(QUESTIONS[modeId] || QUESTIONS.chill)];
    if (count <= 0) return shuffleArray(pool);
    const result = [];
    while (result.length < count) {
      const batch = shuffleArray(pool);
      for (const q of batch) {
        if (result.length >= count) break;
        result.push(q);
      }
    }
    return result;
  }

  function getVerdict(percentage, modeId) {
    if (percentage >= 90) {
      return {
        title: modeId === 'extreme' ? 'Dangerously Synced' : 'Telepathic Twins',
        subtitle: 'Same brain cell, zero hesitation.',
      };
    }
    if (percentage >= 70) {
      return {
        title: modeId === 'spicy' ? 'Undeniable Chemistry' : modeId === 'extreme' ? 'No Secrets Left' : 'Basically Besties',
        subtitle: 'You see eye to eye on almost everything.',
      };
    }
    if (percentage >= 50) {
      return {
        title: modeId === 'party' ? 'Certified Chaos Duo' : modeId === 'spicy' ? 'Slow Burn Energy' : 'Good Vibe Match',
        subtitle: 'Just enough overlap to keep things fun.',
      };
    }
    if (percentage >= 30) {
      return {
        title: 'Opposites Attract',
        subtitle: 'Different wavelengths, weirdly great combo.',
      };
    }
    return {
      title: 'Total Wildcards',
      subtitle: 'Zero predictability — honestly iconic.',
    };
  }

  return { MODES, QUESTIONS, pickRoundQuestions, getVerdict };
});
