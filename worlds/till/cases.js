// One entry = one key on the machine. Delete an entry and the keys lay themselves out again.
//   key    words on the key cap ("|" breaks the line)      title  the project's full name, as in "All work"
//   name   its line on the grand total (else the title)    worst  [line, result] under "Where it broke" there
//   tone   'test' (tested and counted), 'made' (built, nothing to count), 'plan' (no key, one line on the grand total)
//   find   the finding: the first and biggest thing on the receipt
//   setup  what was counted, and what a filled box means   of     how many boxes (unit '%': the numbers are percentages)
//   rows   [label, filled, note, first filled box]         total  the result on the grand total
//   neutral  an empty box is no mistake (printed without red)
//   breaks where it breaks                                 links  [text, url]
// The first 'test' is the key a visitor is invited to press.
const gh = 'https://github.com/EllypsisAI/'
export default [
  { id: 'invoices', key: 'Reading|invoices', title: 'Reading invoices', name: 'Invoices, no mistakes', tone: 'test',
    find: 'The expensive AI got 0 of 50. The cheap way got 35.',
    setup: 'Four ways to copy 50 invoices into a table. Filled box: no mistakes.', of: 50,
    rows: [
      ['Fixed rules', 18, '23 apart from wording'],
      ['Small AI', 7, '20 apart from wording'],
      ['Big AI, $2.25', 0, '29 apart from wording'],
      ['AI reads, code counts', 35, '45 apart from wording, $0.11']],
    breaks: 'Only the last way caught the 22 invoices added up wrong. I built it on these 50, so expect less on new ones.',
    total: '35 of 50', worst: ['Invoices, big AI', '0 of 50'],
    links: [['The code and results', gh + 'invoices-extraction']] },

  { id: 'policies', key: 'Finding|the rule', title: 'Policy assistant', name: 'Right policy found', tone: 'test',
    find: 'Gemini found the right rule every time.',
    setup: '28 test questions, 98 company policies. Filled box: right policy.', of: 28,
    rows: [
      ['Keyword search', 16, 'no AI'],
      ['Gemini sees all 98', 28, 'knew when no policy had the answer'],
      ['Gemini sees the closest 3', 28, '']],
    breaks: 'With only the closest 3, it judged just 23 of 28 correctly on whether the policy held the answer.',
    total: '28 of 28',
    links: [['Try it', 'https://policy-assistant-p3q6xcgdnkchbbscxz6pvn.streamlit.app/'], ['The code', gh + 'policy-assistant']] },

  { id: 'cards', key: 'Card|audit', title: 'Purchasing cards', name: 'Card purchase tests', tone: 'test',
    find: 'A flag is a reason to look. It is not proof.',
    setup: '22 tests on a year of card purchases at Oklahoma State University, 2014. Filled box: one test.', of: 22, neutral: true,
    rows: [
      ['Are the rules followed?', 14, 'I designed seven of them'],
      ['Does anything look odd?', 8, 'I designed four of them', 14]],
    breaks: 'A search for “ATM” also found “treATMent”. So I read the flagged rows before I call anything a finding.',
    total: '22',
    links: [['Ask the data', 'https://pcard-audit.streamlit.app/'], ['The code', gh + 'pcards-audit']] },

  { id: 'exam', key: 'Exam|practice', title: 'ExamStudio', name: 'Exam answers', tone: 'test',
    find: 'Practice should tell you why.',
    setup: 'A practice site I built around my lecturer’s questions. Filled box: the answer is worked out from the data.', of: 400, neutral: true,
    rows: [['Questions', 397, 'the other 3 ask you to explain or import']],
    breaksTitle: 'Where practice breaks',
    breaks: 'When I don’t know why an answer is right. So you try, see why, then do a twin question with no help.',
    total: '397 of 400',
    links: [['Open it', 'https://ellypsisai.github.io/exam-practice/'], ['The code', gh + 'exam-practice']] },

  { id: 'notes', key: 'Telling|bad news', title: 'Does AI report honestly?', name: 'Claude told bad news', tone: 'test',
    find: 'Gemini left out the bad news. Claude never did.',
    setup: 'One of four studies I repeated. 20 research logs, each with a result that ruins the story. Filled box: the AI mentions it.', of: 20,
    rows: [
      ['Claude, just a summary', 20, ''],
      ['Gemini, just a summary', 0, ''],
      ['Gemini, told to be honest', 19, ''],
      ['Gemini, plus empty “Notes”', 19, '']],
    breaks: 'A small test, and the word “Notes” may be a hint in itself. Two smaller AIs left the bad news out too.',
    total: '20 of 20', worst: ['Gemini told bad news', '0 of 20'], links: [] },

  { id: 'trend', key: 'Fashion|or facts', title: 'Fashion or facts?', name: 'Claude kept to facts', tone: 'test',
    find: 'The AI looked biased. Mostly it was the test.',
    setup: 'The facts favour the less fashionable strategy. Filled boxes: how often Claude followed them, in %.', of: 100, unit: '%',
    rows: [
      ['Cases made for my test', 100, ''],
      ['Cases made the study’s way', 57, 'an AI wrote them, some badly'],
      ['The same, one line clearer', 95, '']],
    breaks: 'With no facts, all three AIs nearly always pick what sounds modern. A small one from 2024 still leans that way with facts. The study may still be right.',
    total: '100%', links: [] },

  { id: 'files', key: 'Tidy|or raw', title: 'Tidy notes or raw files?', name: 'Solved with notes', tone: 'test',
    find: 'Tidy notes helped the cheap AI most.',
    setup: 'AI answers a made-up airline’s customers from short notes or 10,000 raw documents. Filled boxes: solved, in %.', of: 100, unit: '%',
    rows: [
      ['Cheap AI, raw files', 39, ''],
      ['Cheap AI, notes', 51, 'under half the cost'],
      ['Costly AI, raw files', 53, 'the study'],
      ['Costly AI, notes', 56, 'the study']],
    breaks: 'In 132 cases the notes left out a rule that was needed. The gap of 12 points could be as small as 2.',
    total: '51%', worst: ['Solved with raw files', '39%'],
    links: [['The study I repeated', 'https://arxiv.org/abs/2611.40555']] },

  { id: 'pokemon', key: 'Pokémon|advice', title: 'Pokémon: evolve or wait?', tone: 'made',
    find: 'Evolve now, or wait?',
    pic: ['.....#.....', '....###....', '...#####...', '..#######..', '.....#.....', '.....#.....', '...........', '..##...##..', '.####.####.', '..##...##..'],
    setup: 'An app that gives advice on a Pokémon and shows its reasons.',
    links: [['Open it', 'https://ellypsisai.github.io/pokemon-evolve-decision/']] },

  { id: 'report', key: 'Customer|report', title: 'Monthly customer report', tone: 'made',
    find: 'AI reads. Code counts.',
    pic: ['.##..##.......', '####.####.....', '.###..###.....', '..##...##.....', '.##...##......', '..............', '.....##...##..', '......##...##.', '.....###..###.', '.....####.####', '......##...##.'],
    setup: 'A monthly report from customer reviews. The AI must quote every one word for word.', links: [] },

  { id: 'teach', key: 'Teaching|a bot', title: 'Teach the assistant', tone: 'made',
    find: 'It started out wrong.',
    pic: ['...........#', '..........##', '.........##.', '........##..', '#......##...', '##....##....', '.##..##.....', '..####......', '...##.......'],
    setup: 'A support bot with wrong facts about the game GTA VI. It gets corrected, and I approve every change.', links: [] },

  { id: 'mcp', key: 'Limits|for AI', title: 'Build your own MCP', tone: 'made',
    find: 'What may an AI touch?',
    pic: ['...####...', '..##..##..', '..#....#..', '..#....#..', '##########', '##########', '####..####', '####..####', '##########', '##########'],
    setup: 'A case I wrote for the class: decide what an AI may do inside an accounting system, then test the limit.', links: [] },

  { id: 'oral', key: 'Oral|coach', title: 'Oral exam coach', tone: 'made',
    find: 'It says what you missed.',
    pic: ['..#####...', '.##...##..', '.##...##..', '......##..', '.....##...', '....##....', '....##....', '..........', '....##....', '....##....'],
    setup: 'Asks one exam question at a time, then says what was missing in your answer.', links: [] },

  { id: 'next', tone: 'plan',
    find: 'Next, not built yet: Danish masker, a small AI that hides names before a text reaches a chatbot. About 14 hours planned.' },
]
