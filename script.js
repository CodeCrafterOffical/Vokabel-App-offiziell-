const starter={en:[{id:1,foreign:"apple",de:"Apfel"},{id:2,foreign:"house",de:"Haus"}],es:[{id:3,foreign:"manzana",de:"Apfel"},{id:4,foreign:"casa",de:"Haus"}]};
let data;try{const saved=JSON.parse(localStorage.getItem("vocab-separate-tables"));data=saved&&saved.en&&saved.es?saved:starter}catch{data=starter}
let language="en",editingId=null,quizList=[],quizIndex=0,revealed=false;
const $=id=>document.getElementById(id);
const langName=()=>language==="en"?"Englisch":"Spanisch";
const foreignName=()=>language==="en"?"Englisches Wort":"Spanisches Wort";
function save(){localStorage.setItem("vocab-separate-tables",JSON.stringify(data));render()}
function render(){
 const words=data[language];$("word-count").textContent=words.length;$("language-name").textContent=langName();$("table-title").textContent=langName()+" – Deutsch";$("foreign-heading").textContent=language==="en"?"ENGLISCH":"SPANISCH";
 document.querySelectorAll("[data-language]").forEach(b=>b.classList.toggle("selected",b.dataset.language===language));
 const q=$("search").value.trim().toLowerCase(),list=$("word-list");list.replaceChildren();
 const filtered=words.map((w,index)=>({...w,index})).filter(w=>(w.foreign+" "+w.de).toLowerCase().includes(q));
 if(!filtered.length){const empty=document.createElement("div");empty.className="empty";empty.textContent=words.length?"Keine Vokabeln gefunden.":"Diese Tabelle ist noch leer. Füge deine erste Vokabel hinzu.";list.append(empty);return}
 filtered.forEach(w=>{const row=document.createElement("div");row.className="word-row";const foreign=document.createElement("strong");foreign.textContent=w.foreign;const german=document.createElement("span");german.textContent=w.de;const actions=document.createElement("div");actions.className="row-actions";
 const learn=document.createElement("button");learn.type="button";learn.className="small outline";learn.textContent="▣ Ab hier lernen";learn.onclick=()=>startQuiz(w.index);
 const edit=document.createElement("button");edit.type="button";edit.className="icon-btn";edit.title="Bearbeiten";edit.textContent="✎";edit.onclick=()=>openEditor(w);
 const del=document.createElement("button");del.type="button";del.className="icon-btn danger";del.title="Löschen";del.textContent="⌫";del.onclick=()=>{if(confirm("Diese Vokabel wirklich löschen?")){data[language]=data[language].filter(x=>x.id!==w.id);save()}};
 actions.append(learn,edit,del);row.append(foreign,german,actions);list.append(row)});
}
function openEditor(word=null){editingId=word?word.id:null;$("modal-heading").textContent=word?"Vokabel bearbeiten":"Neue Vokabel";$("foreign-label").firstChild.textContent=foreignName();$("foreign-input").placeholder=language==="en"?"z. B. apple":"z. B. manzana";$("foreign-input").value=word?.foreign??"";$("german-input").value=word?.de??"";$("modal-hint").textContent="Diese Vokabel wird nur zur "+langName()+"-Tabelle hinzugefügt.";$("modal-backdrop").classList.remove("hidden");$("foreign-input").focus()}
function closeEditor(){$("modal-backdrop").classList.add("hidden");editingId=null}
function startQuiz(from=0){quizList=data[language].slice(from);if(!quizList.length)return;quizIndex=0;$("table-view").classList.add("hidden");$("quiz-view").classList.remove("hidden");showCard()}
function showCard(){const w=quizList[quizIndex];revealed=false;$("quiz-counter").textContent=`${quizIndex+1} / ${quizList.length}`;$("progress-fill").style.width=`${(quizIndex+1)/quizList.length*100}%`;$("quiz-german").textContent=w.de;$("quiz-foreign").textContent=w.foreign;$("answer-language").textContent=language==="en"?"ENGLISCH":"SPANISCH";$("quiz-answer-area").classList.add("hidden");$("quiz-hint").classList.remove("hidden");$("reveal-label").textContent="◉ Lösung anzeigen";$("next-card").disabled=true;$("next-card").textContent=quizIndex===quizList.length-1?"Fertig →":"Weiter →"}
function endQuiz(){$("quiz-view").classList.add("hidden");$("table-view").classList.remove("hidden");quizList=[]}
document.querySelectorAll("[data-language]").forEach(b=>b.addEventListener("click",()=>{language=b.dataset.language;$("search").value="";render()}));
$("search").addEventListener("input",render);$("add-button").onclick=()=>openEditor();$("close-modal").onclick=closeEditor;$("cancel-modal").onclick=closeEditor;$("modal-backdrop").addEventListener("click",e=>{if(e.target===$("modal-backdrop"))closeEditor()});
$("word-form").addEventListener("submit",e=>{e.preventDefault();const word={id:editingId??Date.now(),foreign:$("foreign-input").value.trim(),de:$("german-input").value.trim()};if(!word.foreign||!word.de)return;if(editingId===null)data[language].push(word);else data[language]=data[language].map(w=>w.id===editingId?word:w);closeEditor();save()});
$("start-all").onclick=()=>startQuiz(0);$("flashcard").onclick=()=>{revealed=!revealed;$("quiz-answer-area").classList.toggle("hidden",!revealed);$("quiz-hint").classList.toggle("hidden",revealed);$("reveal-label").textContent=revealed?"◎ Lösung verbergen":"◉ Lösung anzeigen";$("next-card").disabled=!revealed};
$("cancel-quiz").onclick=endQuiz;$("next-card").onclick=()=>{if(!revealed)return;if(quizIndex+1>=quizList.length)endQuiz();else{quizIndex++;showCard()}};
render();