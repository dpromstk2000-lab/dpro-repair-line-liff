const GUIDE=window.DPRO_GUIDE;
let guideCat="ALL",currentArticle=null;
const gd=document.createElement("div");
gd.id="guideDrawer";
gd.className="drawer guidehidden";
gd.innerHTML=`<section class="guidebox" role="dialog" aria-modal="true" aria-labelledby="guideTitle"><header class="guidehead"><div><div class="kicker">GUIDE CENTER</div><h2 id="guideTitle">操作ガイドを検索</h2></div><button class="btn light" id="guideClose" type="button">閉じる</button></header><div class="guidebody"><nav class="guidenav"><input class="search" id="guideSearch" type="search" placeholder="記事・手順・FAQを検索" aria-label="操作ガイド検索"><button class="cat active" data-cat="ALL">すべて</button>${GUIDE.categories.map(c=>`<button class="cat" data-cat="${c.category_id}">${c.title}</button>`).join("")}<button class="btn soft" id="guideReplay" type="button" style="width:100%;margin-top:12px">First10をもう一度見る</button><div class="results" id="guideResults"></div></nav><article class="guidecontent" id="guideDetail"><div class="emptyguide">左のカテゴリまたは検索結果から記事を選んでください。FAQも検索できます。</div></article></div></section>`;
document.body.appendChild(gd);

function norm(v){return String(v||"").toLowerCase().trim()}
function categoryTitle(id){return GUIDE.categories.find(c=>c.category_id===id)?.title||id}
function setActiveCategory(id){
  guideCat=id;
  gd.querySelectorAll("[data-cat]").forEach(x=>x.classList.toggle("active",x.dataset.cat===id));
}
function articleScore(a,q){
  if(!q)return 0;
  if(norm(a.title).includes(q))return 0;
  if(norm(a.summary).includes(q))return 1;
  if(norm((a.steps||[]).join(" ")).includes(q))return 2;
  return 9;
}
function faqScore(f,q){
  if(!q)return 0;
  if(norm(f.question).includes(q))return 0;
  if(norm(f.answer).includes(q))return 1;
  return 9;
}
function searchGuide(autoOpen=false){
  const q=norm($("#guideSearch").value);
  let articles=GUIDE.articles.filter(a=>(guideCat==="ALL"||a.category_id===guideCat)&&(!q||norm([a.title,a.summary,...(a.steps||[])].join(" ")).includes(q)));
  let faqs=GUIDE.faqs.filter(f=>(guideCat==="ALL"||f.category_id===guideCat)&&(!q||norm(f.question+" "+f.answer).includes(q)));
  if(q){
    articles=articles.map((a,i)=>({a,i,s:articleScore(a,q)})).sort((x,y)=>x.s-y.s||x.i-y.i).map(x=>x.a);
    faqs=faqs.map((f,i)=>({f,i,s:faqScore(f,q)})).sort((x,y)=>x.s-y.s||x.i-y.i).map(x=>x.f);
  }
  const resultItems=[
    ...articles.map(a=>({kind:"article",id:a.content_id,html:`<button class="result" data-article="${a.content_id}"><b>${a.title}</b><span>${categoryTitle(a.category_id)}</span></button>`})),
    ...faqs.map(f=>({kind:"faq",id:f.content_id,html:`<button class="result" data-faq="${f.content_id}"><b>FAQ：${f.question}</b><span>${categoryTitle(f.category_id)}</span></button>`}))
  ];
  $("#guideResults").innerHTML=resultItems.map(x=>x.html).join("")||'<div class="emptyguide">該当するガイドはありません。</div>';
  if(autoOpen){
    if(resultItems[0]?.kind==="article")openArticle(resultItems[0].id);
    else if(resultItems[0]?.kind==="faq")openFaq(resultItems[0].id);
    else $("#guideDetail").innerHTML='<div class="emptyguide">該当するガイドはありません。</div>';
  }
}
function openArticle(id){
  const a=GUIDE.articles.find(x=>x.content_id===id);if(!a)return;
  currentArticle=a;
  $("#guideDetail").innerHTML=`<div class="detail"><div class="kicker">${categoryTitle(a.category_id)} / ${a.content_id}</div><h3>${a.title}</h3><p class="summary">${a.summary}</p><ol class="steps">${(a.steps||[]).map(s=>`<li>${s}</li>`).join("")}</ol><div class="safe">${a.safety_note||"画面を確認しながら操作してください。"}</div><div class="articleactions"><button class="btn primary" id="featureMove">実画面で確認</button><button class="btn light" id="featureNew">別タブで開く</button></div></div>`;
  $("#featureMove").onclick=()=>{
    gd.classList.add("guidehidden");panel.classList.add("closed");panelOpen=false;
    const b=BINDINGS[a.target_id]||{route:a.feature_link||"owner.html"};
    setFrame(b.route||a.feature_link||"owner.html",()=>{$("#live").textContent=bindTarget({target_id:a.target_id}).label});
    setTimeout(()=>bindTarget({target_id:a.target_id}),350);
  };
  $("#featureNew").onclick=()=>window.open((BINDINGS[a.target_id]?.route||a.feature_link||"owner.html"),"_blank","noopener");
}
function openFaq(id){
  const f=GUIDE.faqs.find(x=>x.content_id===id);if(!f)return;
  currentArticle=null;
  $("#guideDetail").innerHTML=`<div class="detail"><div class="kicker">FAQ / ${f.content_id}</div><h3>${f.question}</h3><p class="summary">${f.answer}</p><div class="safe">実在のお客様情報や写真は教材・公開デモに入力しないでください。</div></div>`;
}

$("#guideCenterBtn").onclick=()=>{gd.classList.remove("guidehidden");searchGuide(false);setTimeout(()=>$("#guideSearch").focus(),50)};
$("#guideClose").onclick=()=>gd.classList.add("guidehidden");
$("#guideSearch").oninput=()=>{
  const q=norm($("#guideSearch").value);
  if(q)setActiveCategory("ALL");
  searchGuide(!!q);
};
gd.addEventListener("click",e=>{
  const c=e.target.closest("[data-cat]");
  if(c){
    setActiveCategory(c.dataset.cat);
    $("#guideSearch").value="";
    searchGuide(true);
    return;
  }
  const a=e.target.closest("[data-article]");if(a){openArticle(a.dataset.article);return;}
  const f=e.target.closest("[data-faq]");if(f)openFaq(f.dataset.faq);
});
$("#guideReplay").onclick=()=>{gd.classList.add("guidehidden");start(true)};
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!gd.classList.contains("guidehidden")){gd.classList.add("guidehidden");e.stopImmediatePropagation()}},true);
searchGuide(false);
