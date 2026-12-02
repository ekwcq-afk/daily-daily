// Collect SOURCED real quotes from Wikiquote for Who Said It.
//
//   node scripts/harvest-wikiquote.mjs --out wikiquote-harvest.json [--per 5] [--delay 1500] [--only "Plato|Napoleon"]
// Behind a proxy, Node needs NODE_USE_ENV_PROXY=1.
//
// For each person in PEOPLE it reads the page's wikitext and keeps only top-level quotes
// that have a source line under them (Wikiquote's "** source" convention), skipping the
// Disputed / Misattributed / Attributed / "Quotes about" sections. Quotes that are too
// long, too short, still full of markup, or that contain the person's own name are dropped.
// Output: [{ text, attribution, sourceUrl }] to review, then merge with merge-quotes.mjs.
// Wikiquote text is CC BY-SA; we link each quote's page as the source.
import fs from "node:fs";
import { args } from "./lib/listings.mjs";

const opt = args({ out: "wikiquote-harvest.json", per: "5", delay: "1500", only: "" });
const only = String(opt.only || "").split("|").filter(Boolean);

// [Wikiquote page title, short description shown with the attribution]
export const PEOPLE = [
  // Philosophers & thinkers
  ["Socrates", "Greek philosopher"], ["Plato", "Greek philosopher"], ["Aristotle", "Greek philosopher"], ["Epicurus", "Greek philosopher"],
  ["Epictetus", "Stoic philosopher"], ["Marcus Aurelius", "Roman emperor"], ["Seneca the Younger", "Roman philosopher"], ["Cicero", "Roman statesman"],
  ["Confucius", "Chinese philosopher"], ["Laozi", "Chinese philosopher"], ["Zhuangzi", "Chinese philosopher"], ["Mencius", "Chinese philosopher"],
  ["Sun Tzu", "Chinese general"], ["Gautama Buddha", "founder of Buddhism"], ["Diogenes of Sinope", "Greek philosopher"], ["Heraclitus", "Greek philosopher"],
  ["Pythagoras", "Greek mathematician"], ["Democritus", "Greek philosopher"], ["Thomas Aquinas", "medieval theologian"], ["Augustine of Hippo", "theologian"],
  ["Niccolò Machiavelli", "Florentine diplomat"], ["Michel de Montaigne", "French essayist"], ["Francis Bacon", "English philosopher"], ["René Descartes", "French philosopher"],
  ["Blaise Pascal", "French mathematician"], ["Baruch Spinoza", "Dutch philosopher"], ["Thomas Hobbes", "English philosopher"], ["John Locke", "English philosopher"],
  ["Voltaire", "French writer"], ["Jean-Jacques Rousseau", "Genevan philosopher"], ["David Hume", "Scottish philosopher"], ["Immanuel Kant", "German philosopher"],
  ["Adam Smith", "Scottish economist"], ["Edmund Burke", "Irish statesman"], ["Mary Wollstonecraft", "English writer"], ["Georg Wilhelm Friedrich Hegel", "German philosopher"],
  ["Arthur Schopenhauer", "German philosopher"], ["Søren Kierkegaard", "Danish philosopher"], ["Friedrich Nietzsche", "German philosopher"], ["John Stuart Mill", "English philosopher"],
  ["Karl Marx", "German philosopher"], ["Ralph Waldo Emerson", "American essayist"], ["Henry David Thoreau", "American essayist"], ["William James", "American philosopher"],
  ["Bertrand Russell", "British philosopher"], ["Ludwig Wittgenstein", "Austrian philosopher"], ["Jean-Paul Sartre", "French philosopher"], ["Simone de Beauvoir", "French philosopher"],
  ["Albert Camus", "French writer"], ["Hannah Arendt", "political theorist"], ["Simone Weil", "French philosopher"], ["Ayn Rand", "novelist"],
  ["Alan Watts", "philosopher"], ["Marshall McLuhan", "media theorist"],
  // Poets
  ["Homer", "Greek poet"], ["Virgil", "Roman poet"], ["Ovid", "Roman poet"], ["Horace", "Roman poet"], ["Sappho", "Greek poet"],
  ["Dante Alighieri", "Italian poet"], ["Geoffrey Chaucer", "English poet"], ["Rumi", "Persian poet"], ["Hafez", "Persian poet"], ["Omar Khayyám", "Persian poet"],
  ["Li Bai", "Chinese poet"], ["Matsuo Bashō", "Japanese poet"], ["John Milton", "English poet"], ["John Donne", "English poet"], ["Alexander Pope", "English poet"],
  ["William Blake", "English poet"], ["Robert Burns", "Scottish poet"], ["William Wordsworth", "English poet"], ["Samuel Taylor Coleridge", "English poet"],
  ["Lord Byron", "English poet"], ["Percy Bysshe Shelley", "English poet"], ["John Keats", "English poet"], ["Alfred, Lord Tennyson", "English poet"],
  ["Robert Browning", "English poet"], ["Elizabeth Barrett Browning", "English poet"], ["Edgar Allan Poe", "American poet"], ["Walt Whitman", "American poet"],
  ["Emily Dickinson", "American poet"], ["Henry Wadsworth Longfellow", "American poet"], ["Christina Rossetti", "English poet"], ["Rudyard Kipling", "British writer"],
  ["William Butler Yeats", "Irish poet"], ["Robert Frost", "American poet"], ["Rainer Maria Rilke", "Austrian poet"], ["T. S. Eliot", "poet"], ["Langston Hughes", "American poet"],
  ["Pablo Neruda", "Chilean poet"], ["Rabindranath Tagore", "Bengali poet"], ["Kahlil Gibran", "Lebanese poet"], ["Maya Angelou", "American poet"],
  ["Sylvia Plath", "American poet"], ["Dylan Thomas", "Welsh poet"], ["E. E. Cummings", "American poet"], ["Charles Bukowski", "American poet"],
  ["Johann Wolfgang von Goethe", "German writer"], ["Friedrich Schiller", "German poet"], ["Heinrich Heine", "German poet"], ["Charles Baudelaire", "French poet"],
  ["Victor Hugo", "French writer"], ["Arthur Rimbaud", "French poet"], ["Oscar Wilde", "Irish writer"], ["Mary Oliver", "American poet"],
  // Writers
  ["William Shakespeare", "English playwright"], ["Miguel de Cervantes", "Spanish novelist"], ["Jonathan Swift", "Irish satirist"], ["Samuel Johnson", "English writer"],
  ["Jane Austen", "English novelist"], ["Charles Dickens", "English novelist"], ["Leo Tolstoy", "Russian novelist"], ["Fyodor Dostoevsky", "Russian novelist"],
  ["Anton Chekhov", "Russian writer"], ["Mark Twain", "American writer"], ["George Eliot", "English novelist"], ["Herman Melville", "American novelist"],
  ["Lewis Carroll", "English writer"], ["Thomas Hardy", "English novelist"], ["George Bernard Shaw", "Irish playwright"], ["H. G. Wells", "English writer"],
  ["G. K. Chesterton", "English writer"], ["Virginia Woolf", "English novelist"], ["James Joyce", "Irish novelist"], ["Franz Kafka", "Bohemian writer"],
  ["F. Scott Fitzgerald", "American novelist"], ["Ernest Hemingway", "American novelist"], ["William Faulkner", "American novelist"], ["George Orwell", "English writer"],
  ["Aldous Huxley", "English writer"], ["C. S. Lewis", "British writer"], ["J. R. R. Tolkien", "English writer"], ["John Steinbeck", "American novelist"],
  ["Albert Camus", "French writer"], ["Kurt Vonnegut", "American novelist"], ["Toni Morrison", "American novelist"], ["Gabriel García Márquez", "Colombian novelist"],
  ["Jorge Luis Borges", "Argentine writer"], ["Ray Bradbury", "American writer"], ["Isaac Asimov", "American writer"], ["Douglas Adams", "English writer"],
  ["Terry Pratchett", "English novelist"], ["Agatha Christie", "English novelist"], ["Arthur Conan Doyle", "British writer"], ["Hans Christian Andersen", "Danish writer"],
  ["Victor Hugo", "French writer"], ["Alexandre Dumas", "French writer"], ["Honoré de Balzac", "French novelist"], ["Marcel Proust", "French novelist"],
  ["Antoine de Saint-Exupéry", "French writer"], ["Hermann Hesse", "German writer"], ["Thomas Mann", "German novelist"], ["Ursula K. Le Guin", "American writer"],
  ["Margaret Atwood", "Canadian writer"], ["Dr. Seuss", "children's author"], ["Roald Dahl", "British writer"], ["Maya Angelou", "American writer"],
  // Rulers, conquerors, generals, statesmen
  ["Alexander the Great", "Macedonian king"], ["Julius Caesar", "Roman general"], ["Augustus", "Roman emperor"], ["Hannibal", "Carthaginian general"],
  ["Cleopatra", "Egyptian queen"], ["Genghis Khan", "Mongol emperor"], ["Charlemagne", "Frankish emperor"], ["Saladin", "Sultan of Egypt and Syria"],
  ["Elizabeth I of England", "Queen of England"], ["Henry VIII of England", "King of England"], ["Louis XIV of France", "King of France"], ["Frederick II of Prussia", "King of Prussia"],
  ["Catherine II of Russia", "Empress of Russia"], ["Peter I of Russia", "Tsar of Russia"], ["Napoleon", "French emperor"], ["Queen Victoria", "Queen of the UK"],
  ["Otto von Bismarck", "German chancellor"], ["Arthur Wellesley, 1st Duke of Wellington", "British general"], ["Horatio Nelson", "British admiral"], ["Simón Bolívar", "South American liberator"],
  ["George Washington", "US president"], ["John Adams", "US president"], ["Thomas Jefferson", "US president"], ["Benjamin Franklin", "American founding father"],
  ["Alexander Hamilton", "American founding father"], ["Abraham Lincoln", "US president"], ["Ulysses S. Grant", "US general"], ["Robert E. Lee", "Confederate general"],
  ["Theodore Roosevelt", "US president"], ["Woodrow Wilson", "US president"], ["Franklin D. Roosevelt", "US president"], ["Eleanor Roosevelt", "US first lady"],
  ["Harry S. Truman", "US president"], ["Dwight D. Eisenhower", "US president"], ["John F. Kennedy", "US president"], ["Lyndon B. Johnson", "US president"],
  ["Richard Nixon", "US president"], ["Ronald Reagan", "US president"], ["Winston Churchill", "British prime minister"], ["Margaret Thatcher", "British prime minister"],
  ["Charles de Gaulle", "French president"], ["Vladimir Lenin", "Soviet leader"], ["Mao Zedong", "Chinese leader"], ["Mahatma Gandhi", "Indian independence leader"],
  ["Jawaharlal Nehru", "Indian prime minister"], ["Indira Gandhi", "Indian prime minister"], ["Nelson Mandela", "South African president"], ["Mustafa Kemal Atatürk", "founder of modern Turkey"],
  ["Golda Meir", "Israeli prime minister"], ["Lee Kuan Yew", "Singapore prime minister"], ["Fidel Castro", "Cuban leader"], ["Che Guevara", "revolutionary"],
  ["Martin Luther King Jr.", "civil rights leader"], ["Malcolm X", "civil rights activist"], ["Frederick Douglass", "abolitionist"], ["Harriet Tubman", "abolitionist"],
  ["Susan B. Anthony", "suffragist"], ["Sojourner Truth", "abolitionist"], ["Joan of Arc", "French heroine"], ["Florence Nightingale", "nurse"],
  ["Patrick Henry", "American revolutionary"], ["Thomas Paine", "political writer"], ["Pericles", "Athenian statesman"], ["Leonidas I", "King of Sparta"],
  ["Hammurabi", "Babylonian king"], ["Ashoka", "Indian emperor"], ["Akbar", "Mughal emperor"], ["Suleiman the Magnificent", "Ottoman sultan"],
  ["Tokugawa Ieyasu", "Japanese shogun"], ["Oda Nobunaga", "Japanese warlord"], ["Miyamoto Musashi", "Japanese swordsman"], ["George S. Patton", "US general"],
  ["Douglas MacArthur", "US general"], ["Erwin Rommel", "German general"], ["Carl von Clausewitz", "Prussian general"],
  // Scientists & inventors
  ["Archimedes", "Greek mathematician"], ["Galileo Galilei", "Italian astronomer"], ["Johannes Kepler", "German astronomer"], ["Isaac Newton", "English physicist"],
  ["Leonardo da Vinci", "Italian polymath"], ["Charles Darwin", "naturalist"], ["Michael Faraday", "English scientist"], ["Louis Pasteur", "French chemist"],
  ["Marie Curie", "physicist and chemist"], ["Albert Einstein", "physicist"], ["Niels Bohr", "Danish physicist"], ["Max Planck", "German physicist"],
  ["Erwin Schrödinger", "Austrian physicist"], ["Richard Feynman", "American physicist"], ["Carl Sagan", "astronomer"], ["Stephen Hawking", "physicist"],
  ["Nikola Tesla", "inventor"], ["Thomas Edison", "inventor"], ["Alexander Graham Bell", "inventor"], ["Ada Lovelace", "mathematician"],
  ["Alan Turing", "computer scientist"], ["Grace Hopper", "computer scientist"], ["Rachel Carson", "biologist"], ["Jane Goodall", "primatologist"],
  ["Sigmund Freud", "psychoanalyst"], ["Carl Jung", "psychiatrist"], ["Edwin Hubble", "astronomer"], ["Neil Armstrong", "astronaut"],
  // Artists, musicians, film
  ["Michelangelo", "Italian artist"], ["Vincent van Gogh", "Dutch painter"], ["Pablo Picasso", "Spanish painter"], ["Claude Monet", "French painter"],
  ["Salvador Dalí", "Spanish painter"], ["Frida Kahlo", "Mexican painter"], ["Andy Warhol", "American artist"], ["Georgia O'Keeffe", "American painter"],
  ["Ludwig van Beethoven", "composer"], ["Wolfgang Amadeus Mozart", "composer"], ["Johann Sebastian Bach", "composer"], ["Frédéric Chopin", "composer"],
  ["Igor Stravinsky", "composer"], ["Duke Ellington", "jazz musician"], ["Louis Armstrong", "jazz musician"], ["Miles Davis", "jazz musician"],
  ["John Lennon", "musician"], ["Bob Dylan", "musician"], ["David Bowie", "musician"], ["Freddie Mercury", "musician"], ["Bob Marley", "musician"],
  ["Jimi Hendrix", "musician"], ["Johnny Cash", "musician"], ["Charlie Chaplin", "film actor"], ["Alfred Hitchcock", "film director"],
  ["Orson Welles", "film director"], ["Walt Disney", "animator"], ["Marilyn Monroe", "actress"], ["Audrey Hepburn", "actress"], ["Bruce Lee", "martial artist"],
  ["Muhammad Ali", "boxer"], ["Vince Lombardi", "football coach"], ["Babe Ruth", "baseball player"], ["Michael Jordan", "basketball player"],
  // Business
  ["Henry Ford", "industrialist"], ["Andrew Carnegie", "industrialist"], ["John D. Rockefeller", "industrialist"], ["J. P. Morgan", "financier"],
  ["Warren Buffett", "investor"], ["Charlie Munger", "investor"], ["Steve Jobs", "Apple co-founder"], ["Bill Gates", "Microsoft co-founder"],
  ["Jeff Bezos", "Amazon founder"], ["Elon Musk", "entrepreneur"], ["Peter Drucker", "management writer"], ["Coco Chanel", "fashion designer"],
  ["Sam Walton", "Walmart founder"], ["Ray Kroc", "McDonald's executive"], ["Jack Welch", "GE chief executive"],
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const STOP = /^(disputed|misattribut|attributed|quotes about|about |unsourced|see also|external links|sources|references|further reading|quotations about|said about)/i;

function clean(t) {
  let s = t;
  s = s.replace(/<ref[^>]*\/>/g, "").replace(/<ref[^>]*>[\s\S]*?<\/ref>/g, "");
  for (let i = 0; i < 3; i++) s = s.replace(/\{\{[^{}]*\}\}/g, "");
  s = s.replace(/\[\[(?:File|Image):[^\]]*\]\]/gi, "");
  s = s.replace(/\[\[(?:[^|\]]*\|)?([^\]]*)\]\]/g, "$1");
  s = s.replace(/\[https?:\/\/\S+\s+([^\]]+)\]/g, "$1").replace(/\[https?:\/\/[^\]]+\]/g, "");
  s = s.replace(/'''?/g, "").replace(/<br\s*\/?>/gi, " ").replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"');
  return s.replace(/\s+/g, " ").trim();
}

function harvest(wikitext, name) {
  const lines = wikitext.split("\n");
  const surname = name.split(/[ ,]/).filter((w) => w.length > 3).pop()?.toLowerCase() ?? "";
  const out = [];
  let skipping = false;
  for (let i = 0; i < lines.length; i++) {
    const h = lines[i].match(/^(=+)\s*(.*?)\s*=+\s*$/);
    if (h) {
      if (h[1].length === 2) skipping = STOP.test(h[2]);
      continue;
    }
    if (skipping || !/^\*[^*:]/.test(lines[i])) continue;
    const next = lines[i + 1] ?? "";
    if (!/^\*\*/.test(next)) continue; // unsourced
    const text = clean(lines[i].slice(1)).replace(/^["“”]+|["“”]+$/g, "").trim();
    const source = clean(next.replace(/^\*+/, "")).replace(/^[-–—]\s*/, "");
    if (text.length < 40 || text.length > 170) continue;
    if (/[[\]{}|=]|https?:/.test(text) || /:$/.test(text) || /^[a-z]/.test(text)) continue;
    if ((text.match(/[A-Za-z]/g)?.length ?? 0) / text.length < 0.7) continue; // mostly non-Latin = untranslated
    if (surname && text.toLowerCase().includes(surname)) continue;
    out.push({ text, source: source.slice(0, 90) });
  }
  return out;
}

const seen = new Set();
const results = [];
for (const [page, desc] of PEOPLE) {
  if (seen.has(page) || (only.length && !only.includes(page))) continue;
  seen.add(page);
  const url = `https://en.wikiquote.org/wiki/${encodeURIComponent(page.replace(/ /g, "_"))}`;
  try {
    const res = await fetch(`${url}?action=raw`, { headers: { "User-Agent": "DailyGamesQuoteCollector/1.0 (content curation; low rate)" } });
    if (!res.ok) {
      console.error(`✗ ${page}: HTTP ${res.status}`);
    } else {
      const text = await res.text();
      const redirect = text.match(/^#REDIRECT\s*\[\[([^\]]+)\]\]/i);
      if (redirect) console.error(`↪ ${page} redirects to ${redirect[1]} (fix the title)`);
      const qs = harvest(text, page).slice(0, Number(opt.per));
      const shown = page.replace(/ of England$| I of France$/, (m) => m);
      for (const q of qs) results.push({ text: q.text, attribution: `${shown}, ${desc}${q.source ? ` (${q.source})` : ""}`, sourceUrl: url });
      console.log(`✓ ${page}: ${qs.length}`);
    }
  } catch (e) {
    console.error(`✗ ${page}: ${e.message}`);
  }
  await sleep(Number(opt.delay));
}
fs.writeFileSync(opt.out, JSON.stringify(results, null, 2) + "\n");
console.log(`\n${results.length} quotes from ${seen.size} pages → ${opt.out}`);
