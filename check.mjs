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
  ["tests.js", "account.js", "ai.js", "syllabus.js", "app.js"]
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
assert.equal(members().length,22)
assert.equal(new Set(members().map(d=>d.name)).size,22)
assert.equal(members().flatMap(d=>d.cards).length,176)
const maps=new Set()
for(const d of members()){
 openTopic(state.sets.indexOf(d),1)
 maps.add(topicMap())
 assert.equal(new Set(d.cards.map(c=>c.topic)).size,4)
 assert.equal(d.cards.length,8)
 const exam=questions(d.cards,8,true)
 assert.equal(exam.length,8)
 for(const x of exam){
 assert.equal(x.options.length,4)
 assert(x.options.every(o=>d.cards.some(c=>c.a===o)))
 assert(d.cards.some(c=>c.q===x.q&&c.a===x.a))
 }
 d.run={items:exam,i:0,mc:true,deadline:0}
 for(const item of exam)item.response=item.a
 submitTest(false)
 assert.equal(d.history[0].score,8)
}
assert.equal(maps.size,22)
assert.equal(members().filter(d=>d.history.length===1).length,22)
initTopics();assert.equal(members().length,22)
const imported=splitSubject([{ref:'Book',text:Array.from({length:22},(_,i)=>'# Unit '+i+'\\nDefinition: Answer '+i).join('\\n')}],'Course','','')
assert.equal(imported.sets.length,22)
const partial=splitSubject([{ref:'Book',text:'Bayes\\nPrior: Class probability'}],'Course','','Bayes\\nTrees')
assert.equal(partial.missing[0],'Trees')
assert.equal(partial.sets.length,1)
console.log('22 topic maps, 176 cards, topic-exclusive mock tests, separate scoring, migration and imports passed')
})()`,
  context,
).then(() =>
  console.log(
    "Review, timeout, written marking, retries, backup restore and import passed",
  ),
);
