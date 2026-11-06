# PlayNime-Android Hub

Corrija meu código o problema e tem desenhos animados e chibbi recaps quero que bloqueies todo tipo de desenho só deixa anime e outra coisa cada capa deve ter o seu logo em inglês só isso <!DOCTYPE html>

<html lang="en">

<head>

<meta charset="UTF-8">

<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1">

<meta name="theme-color" content="#070707">

<title>Browse - PlayNime</title>

<style>

:root{--bg:#070707;--p:#a855f7}

*{margin:0;padding:0;box-sizing:border-box;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Arial,sans-serif;-webkit-tap-highlight-color:transparent}

html,body{background:var(--bg);color:#fff;min-height:100%}

body{padding-bottom:86px}

button,a{font:inherit;color:inherit;border:0;background:none;cursor:pointer;text-decoration:none}

.stick{position:sticky;top:0;z-index:80;background:var(--bg)}

.top{height:56px;padding:0 16px;display:flex;align-items:center;gap:10px}

.logo-icon{width:32px;height:32px;border-radius:9px;background:linear-gradient(135deg,#7627c9,#bd75ff);display:flex;align-items:center;justify-content:center}

.logo-icon:after{content:"";width:0;height:0;margin-left:2px;border-top:7px solid transparent;border-bottom:7px solid transparent;border-left:11px solid #fff}

.top-sp{flex:1}

.ib{width:36px;height:36px;border-radius:50%;display:flex;align-items:center;justify-content:center}

.ib svg{width:20px;height:20px;fill:none;stroke:#fff;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}

.tabs{display:flex;gap:22px;padding:0 16px;border-bottom:1px solid #1a1a1a}

.tab{color:#8a8a8a;font-size:14px;font-weight:700;padding:10px 0 12px;position:relative}

.tab.on{color:#fff}

.tab.on:after{content:"";position:absolute;left:0;right:0;bottom:0;height:3px;background:var(--p);border-radius:3px 3px 0 0}

.sorts{display:flex;gap:8px;padding:10px 16px 8px}

.chip{height:30px;padding:0 14px;border-radius:15px;background:#161616;border:1px solid #2a2a2a;color:#aaa;font-size:12px;font-weight:700}

.chip.on{background:var(--p);border-color:var(--p);color:#fff}

.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px 8px;padding:8px 12px 24px}

.item{min-width:0}

.cover{width:100%;aspect-ratio:2/3;border-radius:12px;overflow:hidden;background:#151515}

.cover img{width:100%;height:100%;object-fit:cover;display:block}

.name{margin-top:6px;font-size:11px;font-weight:700;line-height:1.25;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}

.msg{text-align:center;color:#888;padding:40px 16px;font-size:14px;grid-column:1/-1}

.spin{width:22px;height:22px;margin:12px auto;border:3px solid #2a2a2a;border-top-color:var(--p);border-radius:50%;animation:g .7s linear infinite}

@keyframes g{to{transform:rotate(360deg)}}

.nav{position:fixed;left:0;right:0;bottom:0;z-index:100;height:70px;padding:6px 0 8px;background:#0c0c0c;border-top:1px solid #1a1a1a;display:grid;grid-template-columns:repeat(4,1fr)}

.nav a{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;color:#8d8d8d;font-size:10px;font-weight:600}

.nav a svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.85;stroke-linecap:round;stroke-linejoin:round}

.nav a.on,.nav a:active{color:#fff}

</style>

</head>

<body>

<div class="stick">

  <header class="top">

    <div class="logo-icon" aria-label="PlayNime"></div>

    <div class="top-sp"></div>

    <a class="ib" href="pesquisar.html" aria-label="Search">

      <svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>

    </a>

    <a class="ib" href="account.html" aria-label="Account">

      <svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="3.2"/><path d="M5 19c1.5-3.2 3.8-4.6 7-4.6S17.5 15.8 19 19"/></svg>

    </a>

  </header>

  <div class="tabs">

    <button class="tab on" data-tab="ano" type="button">This Year</button>

    <button class="tab" data-tab="ar" type="button">Now Airing</button>

  </div>

  <div class="sorts">

    <button class="chip on" data-sort="pop" type="button">Popular</button>

    <button class="chip" data-sort="new" type="button">New</button>

  </div>

</div>

<div id="grid" class="grid"></div>

<div id="more" class="spin" hidden></div>



<nav class="nav">

  <a href="home.html"><svg viewBox="0 0 24 24"><path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1z"/></svg>Home</a>

  <a href="mylists.html"><svg viewBox="0 0 24 24"><path d="M7 4h8l3 3v13H7z"/><path d="M10 11h5"/><path d="M10 15h5"/></svg>My Lists</a>

  <a class="on" href="browse.html"><svg viewBox="0 0 24 24"><rect x="4" y="4" width="7" height="7" rx="1.4"/><rect x="13" y="4" width="7" height="7" rx="1.4"/><rect x="4" y="13" width="7" height="7" rx="1.4"/><rect x="13" y="13" width="7" height="7" rx="1.4"/></svg>Browse</a>

  <a href="account.html"><svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="3.2"/><path d="M5 19c1.5-3.2 3.8-4.6 7-4.6S17.5 15.8 19 19"/></svg>Account</a>

</nav>



<script>

var A="https://graphql.anilist.co";

var tab="ano",sort="pop",pag=1,mais=1,busy=0,visto=new Set();

var grid=document.getElementById("grid");

var more=document.getElementById("more");

var SORTS={pop:["POPULARITY_DESC"],new:["START_DATE_DESC","POPULARITY_DESC"]};

var BADG=["ecchi","hentai","erotica","erotico","rx"];

var BLOQ=["crayon","shin-chan","shin chan","shinchan","pokemon","pokémon","pocket monsters","transformers","doraemon","precure","pretty cure","anpanman","yokai watch","yo-kai","yo kai","beyblade","hamtaro","spongebob","peppa","paw patrol","tom and jerry","looney","scooby","ben 10","teen titans","miraculous","ladybug","winx","my little pony","frozen","moana","encanto","toy story","shrek","minions","smurf","barbie","ultraman","kamen rider","power rangers","simpsons","family guy","south park","rick and morty","adventure time","regular show","steven universe","gravity falls","bluey","cocomelon","pj masks","bananya","hetalia","ojamajo","ojamamga","neighbors","tamagotchi","sazae","maruko","kodomo","kids"];

var LIXO=/picture drama|music video|\bpv\b|promotional|kids|kodomo|cartoon|desenho|movie|filme|the movie/i;

function limpar(s){return String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9\s-]/g," ").replace(/\s+/g," ").trim()}

function esc(s){return String(s||"").replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;"}[c]})}

function anoDe(m){return +m.seasonYear||+(m.startDate&&m.startDate.year)||0}

function bloqueado(m){

  if(!m||m.isAdult)return true;

  if(tab==="ar"&&m.status!=="RELEASING")return true;

  var t=limpar(((m.title&&m.title.english)||"")+" "+((m.title&&m.title.romaji)||"")+" "+((m.title&&m.title.native)||""));

  if(!t||LIXO.test(t))return true;

  var i;for(i=0;i<BLOQ.length;i++)if(t.indexOf(BLOQ[i])>=0)return true;

  var g=limpar((m.genres||[]).join(" "));

  for(i=0;i<BADG.length;i++)if(g.indexOf(BADG[i])>=0)return true;

  if(/kids|children|hentai/.test(g))return true;

  if(/MOVIE|MUSIC/.test(String(m.format||"")))return true;

  var o=String(m.countryOfOrigin||"JP");

  if(o!=="JP"&&o!=="KR")return true;

  if(tab==="ano"){

    var y=anoDe(m);

    if(y&&(y<2025||y>2026))return true;

  }

  return false;

}

function abrir(id,nome){

  try{localStorage.setItem("playnime_atual",JSON.stringify({id:String(id),name:nome||""}))}catch(e){}

  location.href="detalhes.html?id="+encodeURIComponent(id)+"&mal="+encodeURIComponent(id);

}

function card(m){

  var t=(m.title&&(m.title.english||m.title.romaji))||"Anime";

  var id=m.idMal||m.id||"";

  if(!id||visto.has(String(id))||bloqueado(m))return "";

  visto.add(String(id));

  var p=(m.coverImage&&(m.coverImage.large||m.coverImage.medium))||"";

  if(!p)return "";

  return '<article class="item" data-id="'+id+'" data-title="'+esc(t)+'"><div class="cover"><img src="'+p+'" alt="" loading="lazy" referrerpolicy="no-referrer"></div><div class="name">'+esc(t)+"</div></article>";

}

async function gql(vars){

  var q="query($page:Int,$sort:[MediaSort],$status:MediaStatus,$year:Int){Page(page:$page,perPage:30){pageInfo{hasNextPage}media(type:ANIME,isAdult:false,sort:$sort,status:$status,seasonYear:$year,format_in:[TV,ONA,OVA],countryOfOrigin:JP){idMal id status seasonYear startDate{year}isAdult format genres countryOfOrigin title{english romaji native}coverImage{large medium}}}}";

  var r=await fetch(A,{method:"POST",headers:{"Content-Type":"application/json","Accept":"application/json"},body:JSON.stringify({query:q,variables:vars})});

  var j=await r.json();

  return ((j.data||{}).Page)||{media:[],pageInfo:{}};

}

async function carregar(reset){

  if(busy)return;

  if(reset){pag=1;mais=1;visto=new Set();grid.innerHTML=""}

  if(!mais)return;

  busy=1;more.hidden=false;

  try{

    var d,s=SORTS[sort]||SORTS.pop;

    if(tab==="ano"){

      var a=await Promise.all([

        gql({page:pag,year:2026,sort:s}),

        gql({page:pag,year:2025,sort:s})

      ]);

      d={media:(a[0].media||[]).concat(a[1].media||[]),pageInfo:{hasNextPage:!!((a[0].pageInfo&&a[0].pageInfo.hasNextPage)||(a[1].pageInfo&&a[1].pageInfo.hasNextPage))}};

    }else{

      d=await gql({page:pag,status:"RELEASING",sort:s});

    }

    var html=(d.media||[]).map(card).join("");

    if(reset&&!html)grid.innerHTML='<div class="msg">No anime found.</div>';

    else if(html){

      var msg=grid.querySelector(".msg");if(msg)msg.remove();

      grid.insertAdjacentHTML("beforeend",html);

    }

    mais=!!(d.pageInfo&&d.pageInfo.hasNextPage);

    pag+=1;

  }catch(e){

    if(reset)grid.innerHTML='<div class="msg">Could not load anime.</div>';

    mais=0;

  }

  busy=0;more.hidden=true;

}

document.querySelector(".tabs").addEventListener("click",function(e){

  var b=e.target.closest(".tab");if(!b)return;

  tab=b.getAttribute("data-tab");

  document.querySelectorAll(".tab").forEach(function(x){x.classList.toggle("on",x===b)});

  carregar(true);

});

document.querySelector(".sorts").addEventListener("click",function(e){

  var b=e.target.closest(".chip");if(!b)return;

  sort=b.getAttribute("data-sort");

  document.querySelectorAll(".chip").forEach(function(x){x.classList.toggle("on",x===b)});

  carregar(true);

});

grid.addEventListener("click",function(e){

  var it=e.target.closest(".item");if(!it)return;

  abrir(it.getAttribute("data-id"),it.getAttribute("data-title"));

});

window.addEventListener("scroll",function(){

  if(busy||!mais)return;

  if(innerHeight+scrollY>=document.body.offsetHeight-240)carregar(false);

},{passive:true});

carregar(true);

</script>

</body>

</html>

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/a7b06305-76ba-4b11-bf48-1237ccc8445d).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
