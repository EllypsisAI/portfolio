// What the computer says on the desktop, and the page about me. The host says "Sewar" by name; the things on the desktop speak as me.
export const words={
 mail:'hello@ellypsis.dk',
 // the opening: a few short lines, then one button
 opening:['Hi. I’m Sewar’s computer.','Sewar builds software that AI uses.','Feed me a disk, and we go inside.'],openingButton:'Show me',
 start:['Start with this disk. Click it, or drag it to me.','Open it','I’ll look around'],
 greet:['Hello again. Want the tour, or would you rather snoop?','Show me around','I’ll snoop'],
 snoop:'Help yourself. Drag something over to me, or click it. Poke me if you get lost.',
 next:'Next',open:'Open it',
 // one beat per thing. A thing that is switched off is skipped.
 tour:[
  ['about','Sewar runs a small company and has a soft spot for the little guy. This explains a lot.'],
  ['ai','Sewar builds apps, but the user is an AI. Here you find out what that’s like. Eyes closed, please.'],
  ['course','Twelve cases from a course in AI and accounting. One is about Pokémon. I don’t ask.']],
 feed:['Now feed me. Drag something over, or click it. I’d start with You are the AI.','Open that one','I’ll pick'],first:'ai',
 // when a thing comes back out: text, the next thing, the button. If that one is seen or switched off, "another" is used.
 after:{
  about:['So that’s Sewar, and the why. What we build is easier to show. You get to be the AI.','ai','Be the AI'],
  ai:['Now you’ve met our user from the inside. The next disk is homework. It got tested too.','course','See the homework'],
  course:['That was the homework. You’re very thorough.','about','Who is Sewar?']},
 another:['Good one. Slightly magnetic. There’s more where that came from.','Next one'],notnow:'Not now',
 end:['That’s everything I’ve got for now. More disks are on their way. If your company has a task that keeps waiting, write to Sewar: hello@ellypsis.dk','Write to Sewar','Keep looking'],
 near:'Is that for me?',left:'Oh. Never mind, then.',
 broken:'I can’t read this one. It’s me, not you. Try again?',brokenTwice:'Still no. It’s also in All work, as plain text.',
 off:'Click the screen to wake me.',flower:'Every key plants a flower.',flowers:'* flowers. You could stop. You won’t.',
 night:'After hours. This is when small companies try their good ideas.',morning:'Good morning. Let’s see if the idea still holds.',
 poke:['That’s my face.','Still my face. It goes better with a disk in it.','You’d make a good tester.','Fine. One secret: my keyboard plants flowers.'],
 idle:['Take your time. I used to load for minutes.','Not sure where to start? Be the AI. It’s dark in there, but somebody needs you.','I can wait. I have no other plans.']}
export const about=`<h2 id="sheetTitle">About me</h2>
<p>I’m Sewar Sidou, founder of Ellypsis. I build software for AI, and digital labour for companies.</p>
<p>I have a soft spot for the little guy. At a big company, someone with a good idea gets a budget and a team, and someone else’s job is to notice that the biggest customer barely turns a profit. At a small company, the idea gets tried after hours, and the question about the customer never comes up.</p>
<p>The work that would let you hire a bigger team is often the work you need a bigger team to take on.</p>
<p>I run a small company, so I try things here first. I built a desk on nothing but a Claude subscription and MCP, the standard that lets an AI use a program. It helps us keep track of the week and leaves me a little room to think. Lately, I’ve been sketching out how I’d run a whole editorial desk.</p>
<p>Claude Code wrote this site’s code and drafts. I chose the direction and checked the results.</p>
<div class="links"><a href="mailto:hello@ellypsis.dk">hello@ellypsis.dk</a><a href="https://ellypsis.dk" target="_blank" rel="noopener">Ellypsis</a><a href="https://github.com/EllypsisAI" target="_blank" rel="noopener">GitHub</a></div>`
