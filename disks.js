// Everything that lies on the desktop. Delete an entry here and its folder in worlds/, and it is gone from the whole site.
// off:true hides a thing everywhere (for example the course, when it is over).
// The desktop lays itself out for any number of things.
// world = the folder in worlds/. art = the picture on the label, 160 x 100.
const gh='https://github.com/EllypsisAI/'
const dots=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
export const things=[
  {id:'ai',world:'machine',title:'You are the AI',body:'#1c1b1f',
   line:'What does an app look like when its user is an AI? Try one with your eyes closed.',
   art:`<rect width="160" height="100" fill="#0b0b0e"/>${dots(28,i=>`<circle cx="${14+i%7*22}" cy="${16+(i/7|0)*23}" r="3.4" fill="#6f6c7c"/>`)}<circle cx="102" cy="39" r="17" fill="#ffd9a0" opacity=".28"/><circle cx="102" cy="39" r="9" fill="#ffd9a0"/>`,
   projects:[
    ['Apps for AI (MCP servers)','They let an AI look things up in other systems: weather, law, land registers, accounting and customer records.','https://ellypsis.dk/integrationer'],
    ['Danish law for AI','Ask for a law by its everyday name and get the official text.','https://ellypsis.dk/integrationer'],
    ['Plugin Labs','Three free plugins that teach an AI how a specialist works.',gh+'ellypsis-plugin-labs'],
    ['X server','Lets an AI search and read posts on X. Free, with your own X key.',gh+'twitter-x-api-mcp']]},
  {id:'course',world:'till',title:'AI in Accounting and Business',body:'#e8432e',
   line:'Twelve cases from a course at the University of Southern Denmark.',
   art:`<rect width="160" height="100" fill="#ffd23f"/><path d="M44 100V14l6-6 6 6 6-6 6 6 6-6 6 6 6-6 6 6 6-6 6 6 6-6 6 6v86z" fill="#fff"/><path d="M54 30h34M54 43h26" stroke="#e8432e" stroke-width="6"/><path d="M96 30h10M96 43h10" stroke="#191713" stroke-width="6"/><path d="M54 68h52" stroke="#191713" stroke-width="11"/><path d="M54 86h52" stroke="#191713" stroke-width="3" stroke-dasharray="4 4"/>`,
   projects:[
    ['Reading invoices','Four ways to copy 50 invoices into a table, compared.',gh+'invoices-extraction'],
    ['Policy assistant','A bot that finds the right one of 98 company policies.','https://policy-assistant-p3q6xcgdnkchbbscxz6pvn.streamlit.app/'],
    ['Purchasing cards','22 tests of a university’s card purchases, the way an auditor would do it.','https://pcard-audit.streamlit.app/'],
    ['ExamStudio','Practice for an oral exam: try, see why, do it again without help.','https://ellypsisai.github.io/exam-practice/'],
    ['Monthly customer report','An AI reads reviews and must quote every one word for word. Code does the counting.'],
    ['Pokémon: evolve or wait?','Advice on when to evolve, with the reasons shown.','https://ellypsisai.github.io/pokemon-evolve-decision/'],
    ['Teach the assistant','A support bot that started with wrong facts. It gets corrected, and I approve every change.'],
    ['Build your own MCP','A case for the class: decide what an AI may do inside an accounting system, then test the limit.'],
    ['Does AI report honestly?','Four studies repeated on whether AI tells people what they want to hear.'],
    ['Fashion or facts?','Does AI recommend what sounds modern, even when the facts disagree?'],
    ['Tidy notes or raw files?','A 2026 study repeated with an AI that is 40 times cheaper.','https://arxiv.org/abs/2611.40555'],
    ['Oral exam coach','Asks one question at a time, then says what was missing in your answer.'],
    ['Danish masker','Planned next: hide names and account numbers before a text reaches a chatbot.']]},
  {id:'about',kind:'paper',title:'About me',line:'Who I am, and why I build for small companies.'}
]
