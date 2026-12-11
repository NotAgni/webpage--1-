// Run:  node build.js   (after editing config.js). Makes index.html, ml/index.html, sitemap.xml, robots.txt
const fs=require("fs"),vm=require("vm");
const ctx={window:{}};vm.createContext(ctx);vm.runInContext(fs.readFileSync("config.js","utf8"),ctx);
const S=ctx.window.SITE,{html}=require("./js/app.js"),D=S.domain,today=new Date().toISOString().slice(0,10);
// Malayalam checker: warns if en and ml do not match
const ks=(o,p="")=>Object.entries(o).flatMap(([k,v])=>v&&typeof v==="object"&&!Array.isArray(v)?ks(v,p+k+"."):[p+k+(Array.isArray(v)?"["+v.length+"]":"")]);
const ea=new Set(ks(S.en)),ma=new Set(ks(S.ml));
ea.forEach(x=>{if(!ma.has(x))console.log("CHECK: missing or different count in Malayalam ->",x)});
ma.forEach(x=>{if(!ea.has(x))console.log("CHECK: only in Malayalam ->",x)});
Object.keys(S.en).forEach(k=>{if(typeof S.en[k]==="string"&&S.en[k]===S.ml[k])console.log("CHECK: Malayalam same as English ->",k)});
S.team.forEach((m,i)=>{if(!m.ml||!m.en)console.log("CHECK: team member",i+1,"needs both en and ml");else if(m.en.about===m.ml.about)console.log("CHECK: team member",i+1,"Malayalam same as English")});
const esc=s=>s.replace(/&/g,"&amp;").replace(/"/g,"&quot;");
function page(lang){
  const t=S[lang],pre=lang==="en"?"":"../",url=D+(lang==="en"?"/":"/ml/");
  const ld={"@context":"https://schema.org","@type":"LegalService",name:S.en.name,url:D,telephone:S.phone,email:S.email,image:D+"/"+S.photo,hasMap:S.mapLink,
    address:{"@type":"PostalAddress",streetAddress:"Velayudham Building, Court Road",addressLocality:"Neyyattinkara",addressRegion:"Kerala",postalCode:"695121",addressCountry:"IN"},
    areaServed:["Neyyattinkara","Thiruvananthapuram","Trivandrum","Kattakada","Nedumangad"],
    knowsAbout:["Criminal law","Civil law","Family law","Motor accident claims","Legal documentation"]};
  return `<!DOCTYPE html>
<html lang="${lang}" data-theme="${S.theme}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<script>try{var t=localStorage.getItem("theme");if(t)document.documentElement.setAttribute("data-theme",t)}catch(e){}</script>
<title>${esc(t.seoTitle)}</title>
<meta name="description" content="${esc(t.seoDesc)}">
<link rel="canonical" href="${url}">
<link rel="alternate" hreflang="en" href="${D}/">
<link rel="alternate" hreflang="ml" href="${D}/ml/">
<link rel="alternate" hreflang="x-default" href="${D}/">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(t.seoTitle)}">
<meta property="og:description" content="${esc(t.seoDesc)}">
<meta property="og:image" content="${D}/${S.photo}">
<meta property="og:url" content="${url}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600&family=Playfair+Display:wght@600;700&family=Noto+Sans+Malayalam:wght@400;600&family=Noto+Serif+Malayalam:wght@600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="${pre}css/style.css">
<noscript><style>.fade{opacity:1;transform:none}</style></noscript>
<script type="application/ld+json">${JSON.stringify(ld)}</script>
</head>
<body>
${html(S,lang,pre)}
<script src="${pre}js/app.js"></script>
</body>
</html>
`;}
fs.mkdirSync("ml",{recursive:true});
fs.writeFileSync("index.html",page("en"));
fs.writeFileSync("ml/index.html",page("ml"));
const alt=`<xhtml:link rel="alternate" hreflang="en" href="${D}/"/><xhtml:link rel="alternate" hreflang="ml" href="${D}/ml/"/>`;
fs.writeFileSync("sitemap.xml",`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
<url><loc>${D}/</loc><lastmod>${today}</lastmod>${alt}</url>
<url><loc>${D}/ml/</loc><lastmod>${today}</lastmod>${alt}</url>
</urlset>
`);
fs.writeFileSync("robots.txt",`User-agent: *\nAllow: /\n\nSitemap: ${D}/sitemap.xml\n`);
console.log("Built: index.html, ml/index.html, sitemap.xml, robots.txt");
