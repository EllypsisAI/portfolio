// One entry per system. Delete an entry and it is gone everywhere: the count, the chimes, the questions.
// n = tools. en = the English explanation, sh = the same in one or two words.
export const groups=[
 {id:'weather',name:'DMI',en:'Danish weather service',sh:'weather',n:7,long:'Forecasts and measurements from the Danish weather service.'},
 {id:'plans',name:'Plandata',en:'city plans',sh:'city plans',n:7,long:'What a Danish city plan allows, asked in plain language.'},
 {id:'law',name:'Retsinformation',en:'Danish law',sh:'Danish law',n:9,long:'The official text of a Danish law. If later changes are missing from the text, the answer says so.'},
 {id:'buildings',name:'BBR',en:'building register',sh:'buildings',n:7,long:'The register of buildings in Denmark: how old, how big, what for.'},
 {id:'companies',name:'CVR',en:'company register',sh:'companies',n:7,long:'The Danish company register.'},
 {id:'land',name:'Matriklen',en:'land register',sh:'land',n:6,long:'The land register. It knows who borders whom.'},
 {id:'soil',name:'Soil register',en:'polluted ground',sh:'pollution',n:5,long:'The register of polluted ground.'},
 {id:'uniconta',name:'Uniconta',en:'accounting',sh:'accounting',n:41,long:'An accounting system. The AI can look up invoices, customers and budgets.'},
 {id:'capsule',name:'Capsule',en:'customer records',sh:'customers',n:48,long:'Customer records: people, sales and tasks. A colleague started this one and I took it over.'},
 {id:'x',name:'X',en:'posts',sh:'posts',n:8,long:'These can only read posts, and anyone can use them for free.',link:['Get the X server on GitHub','https://github.com/EllypsisAI/twitter-x-api-mcp']}
]
// Named on ellypsis.dk/integrationer, December 2026.
export const others=['Asana','Perplexity','Billy','Reddit']
// The questions, in order. Delete one and it is gone everywhere. play: asked in the dark; the others are read in the light.
// tool = the system above. name, field names and answers are real. does = the real description, shortened.
// A field has a value and a wrong choice with its reason, or filled:true. when = when the answer was recorded.
export const questions=[
 {tool:'buildings',play:true,ask:'How old is the building at Vesterbrogade 42 in Copenhagen?',
  name:'bbr_lookup_property',does:'Fetch a building record. Provide one of: property number, building ID, plot or address.',
  fields:[{name:'address',type:'text',value:'Vesterbrogade 42, 1620\u00a0København\u00a0V',wrong:['the old one on the corner','It needs an address with a postcode.']}],
  big:'Built in 1908',when:'on 3 May 2026',seen:'Someone with a phone stops at an old corner building. The windows light up, and the year is on the wall.',
  host:'You read a description, filled in a form and got text back. That’s how an AI uses an app.'},
 {tool:'companies',play:true,ask:'An invoice says CVR 61056416. Who is that?',
  name:'cvr_lookup_company',does:'Find a Danish company by CVR number, exact name or address.',
  fields:[{name:'cvr_number',type:'whole number',value:'61056416',wrong:['CVR 61056416','The form takes digits only.']}],
  big:'Carlsberg A/S',when:'in May 2026',seen:'Someone at a desk holds an invoice. Three green bottles land next to it, and the frown is gone.',
  host:'Digits only, please. An app for an AI has to say exactly what it wants.'},
 {tool:'land',play:true,ask:'Which plot does Vesterbrogade 42 stand on?',
  name:'matriklen_resolve_address',does:'Turn a Danish address into its plot and district in the land register.',
  fields:[{name:'address',type:'text',value:'Vesterbrogade 42, 1620\u00a0København\u00a0V',wrong:['1908','That’s the answer to another question.']}],
  big:'Plot 1438, district 2000174',when:'on 6 May 2026',seen:'Someone measures in the street. A line appears on the ground around the middle house.',
  host:'Remember those two numbers. The next form asks for them.'},
 {tool:'soil',play:true,ask:'Is the ground under Vesterbrogade 42 polluted?',
  name:'dkjord_get_contamination_report',does:'Get the link to the official soil certificate for a plot.',
  fields:[{name:'ejerlavskode',means:'district',type:'whole number',value:'2000174',wrong:['Copenhagen','It wants the number of the district.']},
   {name:'matrikelnummer',means:'plot',type:'text',value:'1438',wrong:['42','That’s the house number.']}],
  big:'Here’s the official certificate',when:'on 29 December 2026',seen:'Someone with a spade waits before digging, gets a paper and reads it.',
  host:'One app gave you what the next one needed. AIs do that a lot. This one gives a link, and somebody still has to read it.'},
 {tool:'weather',play:true,ask:'How warm will it be at the University of Southern Denmark at 14:00 on 30 December?',
  name:'dmi_get_weather_forecast',does:'Get the weather forecast for one point. Up to 54 hours ahead.',
  fields:[{name:'lat',type:'number',value:'55.3686',filled:true},{name:'lon',type:'number',value:'10.4281',filled:true},
   {name:'datetime',type:'text, UTC',value:'2026-12-30T13:00:00Z',wrong:['two o’clock tomorrow','It needs a date and time written its way.']}],
  big:'7.7 °C',when:'on 29 December 2026',seen:'Someone takes the coat off the hook, puts it on and goes out.',
  host:'Nobody says “13:00 UTC”. The AI had to turn two o’clock into that.'},
 {tool:'law',play:true,ask:'Is the University Act’s text up to date?',
  name:'retsinfo_get_current_version',does:'Given any name for a Danish law, find the version in force now.',
  fields:[{name:'identifier',type:'text',value:'universitetsloven',wrong:['the one about universities','It needs the law’s name.']}],
  big:'No. Five later changes are missing',when:'on 29 December 2026',seen:'Someone at a desk sees five slips land beside the law text, and puts the pen down.',
  host:'An AI believes what it’s handed. So a good app for an AI also says what’s missing.'},
 {tool:'plans',ask:'What may be built at Campusvej in Odense?',big:'Education, at most three storeys',when:'on 29 December 2026'}
]
export const credits='Weather: DMI, CC BY 4.0. Plans: Plandata.dk, CC BY 4.0. Law: Retsinformation.dk. Buildings and land: BBR and Matriklen, CC BY 4.0. Companies: CVR. Soil: Danmarks Miljøportal.'
export const links={site:['Visit Ellypsis','https://ellypsis.dk']}
