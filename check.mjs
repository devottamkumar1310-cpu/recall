import { readFileSync } from "node:fs";
import vm from "node:vm";
import assert from "node:assert/strict";
const el = {
  open: true,
  showModal() {},
  close() {},
  classList: { remove() {} },
};
const context = {
  console,
  assert,
  document: { querySelector: () => el, addEventListener() {} },
  window: { scrollTo() {} },
  lucide: { createIcons() {} },
  localStorage: {},
  setInterval,
  clearInterval,
  confirm: () => true,
};
vm.runInNewContext(
  [
    "tests.js",
    "account.js",
    "ai.js",
    "outline.js",
    "papers.js",
    "syllabus.js",
    "app.js",
  ]
    .map((x) =>
      readFileSync("src/" + x, "utf8").replace(/boot\(\);\s*$/, "render();"),
    )
    .join("\n;") +
    `
;(async()=>{
const page={ref:"sample",text:"A short sample"};assert.equal(parseAI(JSON.stringify({cards:[{question:"What is a test?",answer:"A check."},{question:"What is a test?",answer:"duplicate"}]}),page).length,1)
assert.equal(blanks({ref:"demo",text:"Classification predicts a category. Regression predicts a number."}).length,2)
const items=questions(deck.cards,5,true)
assert.equal(items.length,5)
for(let x of items){assert(x.options.includes(x.a));assert.equal(new Set(x.options).size,4)}
items[0].response=items[0].a
deck.run={items,i:0,mc:true,deadline:Date.now()-500}
showTest()
assert.equal(deck.history[0].score,1)
assert(deck.history[0].expired)
assert.equal(deck.cards.filter(c=>c.level===0).length,4)
startTest(deck.history[0])
assert.equal(deck.run.items.length,4)
assert(deck.run.items.every(x=>!x.response))
deck.run={items:questions(deck.cards,2,false),i:0,mc:false,deadline:0}
deck.run.items[0].response='My response'
submitTest(false)
markTest(0,true)
assert.equal(deck.history[0].score,1)
assert.equal(deck.history[0].total,2)
let saved=JSON.stringify({version:1,state})
deck.history=[]
await restore({text:async()=>saved})
assert.equal(deck.history.length,2)
assert.throws(()=>validateBackup({version:1,state:{sets:[],id:0}}))
assert.equal(generate([{text:'Mean: Sum divided by count.',ref:'Example'}])[0].a,'Sum divided by count.')
initTopics();render()
assert.equal(subjects().length,0)
for(const n of [1,3,17,29]){
 const text=Array.from({length:n},(_,i)=>'# Chapter name '+i+'\\n## Theory\\nTerm: Concept '+i+'\\n## Applications\\nExample: Problem '+i).join('\\n')
 const course=splitSubject([{ref:'Book',text}],'Course','','')
 assert.equal(course.sets.length,n)
 for(let d of course.sets){assert.equal(subtopics(d).length,2);assert.equal(d.cards.length,2)}
}
const course=splitSubject([{ref:'Text',text:'Mechanics\\nForce: mass times acceleration\\nSpeed: distance per time\\nOptics\\nLens: focuses light'}],'Physics','','Mechanics\\nOptics\\nWaves')
assert.equal(course.sets.length,2)
assert.deepEqual([...course.missing].join(','),'Waves')
state.sets.push(...course.sets)
openTopic(state.sets.length-2,1)
assert(topicMap().includes('Force'))
assert(!topicMap().includes('Lens'))
const rows=readPaper([{ref:'Quiz',text:'1. Which lens focuses light?\\nA. Convex\\nB. Concave\\n2. Define force.\\nAnswer key: 1-A'}],course.sets)
assert.equal(rows.length,2)
assert.equal(rows[0].topic,'Optics')
assert.equal(keyValue(rows[0].answer,rows[0].options),'Convex')
assert.equal(rows[1].answer,'')
assert.equal(relatedQuestions(rows,course.sets).length,2)
const quiz=readPaper([{ref:'Q',text:'Q1. Compute 2+2. A. 4 B. 6 Answer: A\\nQ2. What is gravity?\\nAnswer: Attraction'}],[])
assert.equal(quiz.length,2)
assert.equal(quiz[0].options.length,2)
assert.equal(quiz[1].answer,'Attraction')
console.log('Variable-sized courses, topic isolation, missing topics, assignment keys and matched practice passed')
})()`,
  context,
).then(() =>
  console.log(
    "Review, timeout, written marking, retries, backup restore and import passed",
  ),
);
