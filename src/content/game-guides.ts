import "server-only";
import { games } from "@/games/registry";

/**
 * Original rules, scoring, and tips for each live game.
 * This is server-only so the text is in the HTML without shipping it in the client bundle.
 * A missing or thin entry fails the build.
 */
export interface GameGuideCopy {
  /** Unique meta description. Keep it near 150 characters. */
  summary: string;
  about: string[];
  scoring: string;
  tips: string[];
  faq: { q: string; a: string }[];
}

export const gameGuides = {
  ten: {
    summary: "Stop a hidden timer on a daily target between 4 and 10 seconds. Three tries, and your closest one counts.",
    about: [
      "On the Dot is a stopwatch you cannot see the whole way through. The day's target is a whole number of seconds from 4 to 10. You start the clock, watch it count, and then the digits hide while time keeps running. You tap Stop when you think the hidden clock has hit the target.",
      "You get three tries, and only the closest one is kept. The target is the same for every player that day, so a result like a few hundredths of a second means the same thing to a friend. Refreshing the page while a try is running spends that try. The clock is not something you can rewind.",
    ],
    scoring: "Within 0.05 seconds is a strong score, 4 or 5 points. Within 0.25 seconds still wins, at 3 points. Between that and half a second is a close loss worth 1 point, and anything further scores 0. As on every Morning Glory game, a win is 3 or higher.",
    tips: [
      "Settle on a counting rhythm before the digits hide, and keep that same rhythm after they do. Changing tempo is what makes the last seconds drift.",
      "Use the first try as a measurement. The target stays fixed all day, and the result tells you how early or late you were.",
      "Space or Enter starts and stops the clock. A key is easier to time than chasing the button with a thumb.",
      "Do not reload mid-try. That attempt is recorded, and a reloaded try counts as a long miss rather than a free redo.",
    ],
    faq: [
      { q: "What is the target?", a: "A whole number of seconds from 4 through 10, chosen for the day. It is part of the puzzle, so it is not listed here in advance." },
      { q: "Do all three tries count?", a: "No. Your closest try is the score. The other two are practice against the same target." },
      { q: "Does missing the target break my streak?", a: "No. Finishing On the Dot extends that game's streak whether you win or not. Skipping a Pacific day is what breaks it." },
    ],
  },
  shade: {
    summary: "A color flashes for two seconds. Rebuild it from memory with hue, saturation, and brightness. One try a day.",
    about: [
      "Shade asks you to remember a color. When you choose to start, one color fills the screen for two seconds and then it is gone. You rebuild it with three sliders: hue, saturation, and brightness. There is no second look and no second submission.",
      "The percent is not how little you moved the sliders. It measures how alike the two colors look, so a small error in a sensitive part of the hue wheel can cost more than a larger move somewhere else. The color is shared by everyone that day and changes at midnight Pacific time.",
    ],
    scoring: "90% or better is a strong score. 70% or better still wins. From 50% up to the win line is a close loss worth 1 point, and below 50% scores 0. The single attempt is the whole game, scored from 0 to 5 like the rest of Morning Glory.",
    tips: [
      "Name the color before it disappears. A phrase like \"dusty teal\" or \"warm brick\" is easier to hold than three numbers.",
      "Find the hue first. Saturation and brightness are much easier to judge once the family of the color is right.",
      "Pale and very dark colors hide their hue. While you search, raise the saturation so the hue is visible, then bring it back down to match.",
      "The first impression is usually closer than a color you correct after staring at the sliders. The sliders pull you toward a more familiar version of the color.",
    ],
    faq: [
      { q: "Can I see the color again?", a: "No. It is shown once, for two seconds, and only when you start." },
      { q: "Why did a close slider position score lower than it looked?", a: "The match is perceptual. Equal steps on a slider are not equal steps in how different two colors look." },
      { q: "Is there more than one color a day?", a: "No. One color, the same for everyone, until midnight Pacific time." },
    ],
  },
  "sweet-spot": {
    summary: "Stop a swinging needle inside a shrinking green zone. Three runs a day, and your longest run counts.",
    about: [
      "Sweet Spot is a stop-the-needle game. A needle swings along a bar, and you tap while it is inside the green zone. Every hit shrinks the next zone and speeds the needle up. The first miss ends that run.",
      "You get three runs against the same sequence of zones. The sequence is generated from the date, so everyone faces the same speeds. Your longest run is the one that counts. Leaving in the middle of a run submits it as it stands, so a reload is not an undo.",
    ],
    scoring: "The score is the length of your best run. 15 hits or more is a strong score. 10 or more still wins, the 3-point line used across Morning Glory. A run of 5 to 9 is a close loss worth 1 point, and a shorter run scores 0.",
    tips: [
      "Watch one full swing before the first tap so you know today's starting speed.",
      "Tap as the needle enters the zone. On the later hits the zone is too small to wait until it looks centered.",
      "A miss ends the run only. The next run starts over at the slow speed, and earlier hits do not carry across.",
      "Spend the first run learning how fast the needle accelerates. Save the careful taps for the second and third.",
    ],
    faq: [
      { q: "Does one miss end the day?", a: "It ends that run. You have three runs, and the longest one is your score." },
      { q: "Is the speed-up the same for everyone?", a: "Yes, on a given date. A new sequence starts at midnight Pacific time." },
      { q: "What is a win?", a: "A best run of 10 hits or more." },
    ],
  },
  balance: {
    summary: "Tap the point where today's hanging sculpture balances. It tips if you miss, and you get three tries.",
    about: [
      "Balance shows a hanging sculpture and asks where it would sit still. You tap the point underneath it where you think the center of mass falls. If you miss, the sculpture tips toward the heavy side. That tip is information, and you have three tries to use it.",
      "The sculpture is built from the date, so every player sees the same one. Pieces are circles, blocks, and cones. Bigger pieces are heavier, in proportion to their area, and the beam they hang from has weight too. A piece above the beam and a piece below it pull on the same horizontal spot. Color only helps you tell the pieces apart.",
    ],
    scoring: "Error is a percent of the sculpture's width. Within 3% is a strong score. Within 5% still wins. Within 10% is a close loss worth 1 point, and further off scores 0. Your closest of the three tries is the one that counts, on the same 0 to 5 scale as the other games.",
    tips: [
      "A cone is lighter than a block of the same width, and a circle sits between them. Judge area, not the color or how dramatic the outline looks.",
      "The beam is not weightless. A long empty stretch still pulls toward the middle of the beam.",
      "After a tip, move past the midpoint of your error. A tiny nudge rarely crosses the true center.",
      "Up or down does not matter. Only the horizontal position of each mass does, including pieces that stick up above the beam.",
    ],
    faq: [
      { q: "Do the colors mean weight?", a: "No. Weight follows the size and shape of each piece, plus the beam." },
      { q: "Why did a tap in the visual middle still tip?", a: "The middle of the drawing is not the center of mass once the pieces are uneven." },
      { q: "How many tries do I get?", a: "Three. The closest one is your result." },
    ],
  },
  "blind-catch": {
    summary: "A ball rolls behind a wall. Tap when it reaches the flag. Three speeds, scored on your average timing.",
    about: [
      "Blind Catch is a timing game with the middle hidden. You send a ball rolling toward a flag. Partway there it passes behind a wall, and you tap at the moment you believe it has reached the flag. You do not get to watch it cross the line.",
      "There are three rolls, each at its own speed, and the speeds are the day's puzzle. Your score is the average of how early or late the three taps were, in milliseconds, so one wild tap moves the result a lot. After you tap, that roll is shown and the error is reported. Reloading while a roll is in motion spends the roll as a miss.",
    ],
    scoring: "An average within 60 milliseconds is a strong score. Within 100 milliseconds still wins. Within 200 milliseconds is a close loss worth 1 point, and a larger average scores 0. A win is 3 points or higher, the same line as the other games.",
    tips: [
      "Follow the ball until it reaches the wall, then keep that speed going. Switching to a verbal count usually changes the tempo.",
      "The three speeds are different on purpose. Treat each roll as its own problem instead of replaying the last timing.",
      "Tap on the beat you already have. Waiting until you feel sure is almost always late.",
      "If the first roll was early, correct by a measured amount. A huge swing the other way wrecks the average, and all three rolls count.",
    ],
    faq: [
      { q: "Can I see the ball cross the flag before I commit?", a: "No. The hidden stretch stays hidden until you tap. Then that roll is revealed, along with how far off you were." },
      { q: "Does my best roll count?", a: "No. The score is the average error of all three rolls." },
      { q: "What is a win?", a: "An average of 100 milliseconds or less." },
    ],
  },
  "size-up": {
    summary: "Three shapes flash for two seconds each. Redraw every one at the same size. Your score is the average match.",
    about: [
      "Size Up is a memory test for scale. Three shapes appear, one at a time, and each one is on screen for two seconds. You then drag the shape, or use the slider, until it is the size it was. Where it sat on the canvas is a distraction. Only the size is scored.",
      "The three shapes are different kinds, drawn from circles, squares, triangles, hexagons, and stars, and their sizes are spread apart so the day is not three near-identical outlines. Everyone gets the same three. Your score is the average of the three matches.",
    ],
    scoring: "Each shape becomes a percent match, and the percents are averaged. 90% or better is a strong score. 80% or better still wins. Down to 70% is a close loss worth 1 point, and below that scores 0. A size error of about 2% is a 95% match. An error of about 8% is an 80% match, which is the win line.",
    tips: [
      "While the shape is visible, compare it to the frame of the card, which is still there after the shape vanishes. A fraction of that frame is easier to remember than a pixel width.",
      "Ignore where the shape sits. A small shape in the corner and a small shape in the middle are the same puzzle.",
      "Stars and triangles read as larger than they are because of the points. Match the body, not the outermost spike.",
      "The three sizes are intentionally spread out. If your three answers are almost the same width, at least one of them is off.",
    ],
    faq: [
      { q: "Can I see a shape again?", a: "No. Each shape is shown once, for two seconds." },
      { q: "Does placement count?", a: "No. You are matching size only." },
      { q: "Do I need all three close?", a: "The score is the average, so one bad shape pulls the day down even if the other two were close." },
    ],
  },
  "dead-center": {
    summary: "Tap the true center of three odd shapes. The center is where the shape would balance, not the middle of the box.",
    about: [
      "Dead Center asks for the centroid of a shape: the point it would balance on if you cut it out of card. That is not the center of the box around it. You tap once per shape. A cross then marks the true center, and the next shape begins.",
      "There are three shapes in a day, the same three for everyone. They are simple polygons: L, T, and U forms, a thick arc, a lopsided triangle, or an irregular pentagon. They do not have holes. Your score is the average distance from your taps to those centers.",
    ],
    scoring: "Distance is a percent of the shape's size. An average within 4% is a strong score. Within 5% still wins. Within 10% is a close loss worth 1 point, and further off scores 0. Points run from 0 to 5, and 3 or higher is a win.",
    tips: [
      "For an L, T, or U, the empty notch is not part of the shape. The center moves away from the gap and toward the remaining mass.",
      "On a thick arc, do not aim at the center of the circle it was cut from. The mass sits in the band, along the arc's midline.",
      "On a lopsided triangle, the center is pulled toward the long side, not toward the sharpest corner.",
      "The cross after each tap is the lesson. That shape is done, but the same kind of error tends to repeat on the next one.",
    ],
    faq: [
      { q: "Is the center the middle of the bounding box?", a: "Only when the shape is symmetric. For these outlines, assume it is not, and look for where the area actually sits." },
      { q: "Can I change a tap?", a: "No. Each shape takes one tap, then shows the true center." },
      { q: "What is a win?", a: "An average error within 5% of the shape's size." },
    ],
  },
  "who-said-it": {
    summary: "Five quotes a day. Decide whether a real person said each line or it was written for the game, then see the source.",
    about: [
      "Who Said It gives you five quotations. For each one you decide: did a real person say this, or was it written for the game? Real lines come from Wikiquote and keep their source. Invented lines are labeled as AI-written and are never credited to a real person, even when they imitate a famous cadence.",
      "You answer one at a time, and the credit is revealed before the next quote. The five are chosen so two real lines from the same person are not paired when that can be avoided. The reveal does not tell you the next answer, but it does show what an invented line sounds like today.",
    ],
    scoring: "You need 3 of 5 to win, which is 3 points. Four correct is a stronger score and five is the top. Two correct is a close loss worth 1 point. One or zero scores 0. There is no partial credit inside a single quote.",
    tips: [
      "A concrete image, odd syntax, or a claim you could date tends to be real. A smooth paragraph of generic advice, with nothing anyone could check, is the usual shape of an invented line.",
      "A famous name popping into your head is not evidence. The invented lines are written to sound attributable. Decide from the sentence, then read the credit.",
      "Read the reveal. If an invented line just fooled you with a tidy metaphor, be stricter with the next tidy metaphor.",
      "The five quotes are separate questions. There is no quota of fakes to balance, so do not save an \"invented\" guess to even the score.",
    ],
    faq: [
      { q: "Are the invented quotes attributed to real people?", a: "No. When a line was written for the game, the reveal says so. It is not assigned to anyone." },
      { q: "Where do the real quotes come from?", a: "Wikiquote. The reveal includes the attribution and a link to the source." },
      { q: "What is a win?", a: "Three or more correct out of five." },
    ],
  },
  ranked: {
    summary: "Put five facts in the right order. Correct spots lock in, you get three tries, and every answer links to its source.",
    about: [
      "Ranked gives you five items and one rule, such as ordering them by population, largest first, or by year, oldest first. You move them with the arrows and press Check. Any item already in the right position turns green and locks. The ones you missed stay movable.",
      "You have three checks. The facts come from Wikidata, and once the puzzle is finished every value is shown with a link to its source. The items are shuffled the same way for everyone that day, and the shuffle is never the solved order already.",
    ],
    scoring: "Solving it wins. A solve on the first check is 5 points, the second check is 4, and the third is 3. If you never solve it, but one of your checks had at least three items in the right place, that is a close loss worth 1 point. Otherwise the day scores 0.",
    tips: [
      "Read the direction before you move anything. Largest-first and smallest-first are both used, and reversing a list you otherwise knew spends a check.",
      "Put the items you are sure about at the extremes first, then spend the checks on the middle. A locked item does not need to be touched again.",
      "A failed check is data. You learn which positions were right, and you only have to reorder what stayed out of place.",
      "When two values feel close, do not disturb an order you trust just to test them. Check, read the locks, and swap that pair on the next try.",
    ],
    faq: [
      { q: "Where do the numbers come from?", a: "Wikidata. After the puzzle ends, each answer links to the source used for that fact." },
      { q: "Do correct items stay put?", a: "Yes. An item in the right position is locked there for the later checks." },
      { q: "How many checks do I get?", a: "Three. You win if the list is fully sorted on any of them." },
    ],
  },
  "how-old": {
    summary: "Guess a famous person's age in the photo. Three tries, with older or younger after each. Only the exact age wins.",
    about: [
      "How Old? shows a photograph of a known person and the month it was taken. You guess that person's age in the picture, in whole years. After each guess the game says older or younger. You have three guesses.",
      "The age is computed from a birth date and the date of the photograph. It is not how old the person is today, and it is not how old they look. Birth dates come from Wikidata. The photos are openly licensed, and the credit is on the puzzle. Only an exact age wins. A guess within two years is marked close, and it is still a loss.",
    ],
    scoring: "An exact age on the first guess is 5 points, on the second is 4, and on the third is 3. If you never hit the exact age, a best guess within two years is a close loss worth 1 point. Further off scores 0.",
    tips: [
      "Use the month printed with the photo. A picture from years ago is a different puzzle from a picture of the same person now.",
      "Make the first guess your real estimate, not a probe. You only have three, and an exact hit is the only win.",
      "\"Older\" means the person was older than your number, so add years. \"Younger\" means subtract.",
      "Famous faces get stuck at one career peak. If you remember the decade they were photographed most, adjust for the date on this photo before you commit.",
    ],
    faq: [
      { q: "Is the answer how old they look?", a: "No. It is their age, in completed years, on the day the photo was taken." },
      { q: "Does within two years win?", a: "No. Within two years is a close loss. Only the exact age wins." },
      { q: "What are the photos?", a: "Openly licensed photographs, with the credit shown on the puzzle. Birth dates are sourced from Wikidata." },
    ],
  },
  "crowd-guess": {
    summary: "One sourced question: what percent of people? You get a single guess, and the source is shown after you lock it in.",
    about: [
      "Crowd Guess asks one question of the form \"what percent of people…\", taken from a published survey or dataset. You slide to a whole number from 0 to 100 and lock it in. There is no second guess. After you commit, the figure is shown with its source, the year of the data, and a link.",
      "The question is the same for everyone that day. Only figures that have been checked against their source enter the rotation. Read who the question is about before you answer. A percent of US adults and a percent of people worldwide are different puzzles, and the year matters.",
    ],
    scoring: "Within 2 percentage points is the top score, 5 points. Within 5 is 4 points. Within 10 still wins, at 3 points. Within 20 is a close loss worth 1 point, and further off scores 0.",
    tips: [
      "Find the group and the year in the question first. Most misses come from answering a broader, narrower, or newer question than the one that was asked.",
      "Start from 50 and move only as far as you have a reason to. Very low and very high percents do happen, but they are less common than a first instinct suggests.",
      "A headline figure about teens, or about one country, does not transfer to a different group. Match the population in the sentence.",
      "You submit once. Pick a range of about 5 points you would defend, then put the slider in the middle of it.",
    ],
    faq: [
      { q: "Can I change my answer?", a: "No. Locking the slider is the only guess." },
      { q: "Where does the percent come from?", a: "A named source such as a research center, a pollster, or a census dataset. The source, year, and link are shown after you answer." },
      { q: "What is a win?", a: "Within 10 percentage points of the published figure. Within 2 is the top score." },
    ],
  },
  halfway: {
    summary: "Two events, no years shown. Guess the year halfway between them. Four tries, and either year counts if the midpoint falls between.",
    about: [
      "Halfway names two events and hides their years. You guess the year that falls exactly halfway between them. After each miss the game says later or earlier. You have four guesses.",
      "If the midpoint lands between two calendar years, either of those years counts as exact. The earlier event is the start and the later event is the end, whatever order they were written in. Only an exact year wins. A guess within three years is marked close, and it is still a loss. When the puzzle ends you see both years and the midpoint.",
    ],
    scoring: "An exact year on the first guess is 5 points, the second is 4, and either of the last two guesses is a win at 3 points. Missing the year, but finishing within three years, is a close loss worth 1 point. Further off scores 0.",
    tips: [
      "Place both events on a timeline before you average them. The usual miss is remembering one event in the wrong decade and then averaging that error cleanly.",
      "\"Later\" means the midpoint is after your guess, so add years. \"Earlier\" means subtract.",
      "Use the early guesses to get a bracket. Knowing which side you are on, and roughly how far, is enough to land the next guess.",
      "If the third guess is a year away, try the neighbor. When the true midpoint sits between two years, either year is exact.",
    ],
    faq: [
      { q: "What if the halfway point is not a whole year?", a: "If it falls between two years, both of those years count as correct." },
      { q: "Does within three years win?", a: "No. Within three years is a close loss. Only an exact year wins." },
      { q: "How many guesses do I get?", a: "Four, with a later or earlier hint after each miss." },
    ],
  },
} satisfies Record<string, GameGuideCopy>;

type WrittenSlug = keyof typeof gameGuides;

const liveSlugs = new Set(games.map((game) => game.slug));
for (const slug of Object.keys(gameGuides) as WrittenSlug[]) {
  if (!liveSlugs.has(slug)) throw new Error(`Guide for ${slug} has no live game`);
  const guide = gameGuides[slug];
  if (guide.about.length < 2 || guide.tips.length < 3 || guide.faq.length < 3 || guide.summary.length < 80) {
    throw new Error(`Guide for ${slug} is too thin to publish`);
  }
}
for (const game of games) {
  if (!(game.slug in gameGuides)) throw new Error(`No guide written for ${game.slug}`);
}

export function guideFor(slug: string): GameGuideCopy {
  if (!(slug in gameGuides)) throw new Error(`No guide written for ${slug}`);
  return gameGuides[slug as WrittenSlug];
}
