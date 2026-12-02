import {sectorAddress} from './core.js?v=12';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const sectorKey=a=>`${a.section}/${a.kind}/${a.side}`;
export const addressLabel=(a,number=true)=>{if(a.section==null)return a.grave||'墓所番号未登録';return `${a.section??'不明'}区${a.kind!=null?' '+a.kind+'種':''}${a.side!=null?' '+a.side+'側':''}${number&&a.number!=null?' '+a.number+'番':''}`;};
const geometryCache=new WeakMap(),sectorCache=new WeakMap();
export function renderMapSvg({data,view,section,selection,people,records,gps,pointFor,xy,viewport=[800,560]}){
 const geometry=g=>{let cached=geometryCache.get(g);if(!cached||cached.xy!==xy){const points=g.map(xy);cached={xy,path:points.map((p,i)=>(i?'L':'M')+p.map(n=>n.toFixed(2)).join(',')).join(' '),center:points.reduce((s,p)=>[s[0]+p[0],s[1]+p[1]],[0,0]).map(v=>v/points.length)};geometryCache.set(g,cached);}return cached;};
 const path=g=>geometry(g).path;
 const center=g=>geometry(g).center;
 let sectors=sectorCache.get(data.elements);if(!sectors){sectors=data.elements.map(e=>({e,a:sectorAddress(e)})).filter(x=>x.a);sectorCache.set(data.elements,sectors);}
 const color=a=>a.kind===2?{fill:'#dce7ec',ink:'#235578'}:a.kind==='特'?{fill:'#ebe2ca',ink:'#78622b'}:{fill:'#dce5cf',ink:'#2c5439'};
 let svg=`<svg id="map" viewBox="${view.join(' ')}" role="img" aria-label="多磨霊園の区・種・側の地図"><rect x="-4000" y="-4000" width="10000" height="10000" fill="#e9ebdf"/>`;
 svg+=data.elements.filter(e=>e.tags?.landuse==='cemetery').map(e=>`<path d="${path(e.geometry)} Z" fill="#d5dfca" stroke="#b6c5ac" stroke-width=".5" vector-effect="non-scaling-stroke"/>`).join('');
 svg+=sectors.map(({e,a})=>{const active=selection&&a.section===selection.section&&String(a.kind)===String(selection.kind)&&(selection.side==null||String(a.side)===String(selection.side));return `<path data-sector="${esc(sectorKey(a))}" data-area="${a.section}" data-selected="${!!active}" d="${path(e.geometry)} Z" fill="${active?'#e8bd61':section===a.section?color(a).fill:'#e2e8d6'}" stroke="${active?'#9e4a17':'#9faf95'}" stroke-width="${active?3:.5}" vector-effect="non-scaling-stroke"><title>${esc(addressLabel(a,false))}</title></path>`;}).join('');
 svg+=data.elements.filter(e=>e.tags?.highway).map(e=>`<path d="${path(e.geometry)}" fill="none" stroke="#fffef4" stroke-width="${['primary','secondary','tertiary','residential','unclassified','service'].includes(e.tags.highway)?2:.7}" stroke-linecap="round" pointer-events="none"/>`).join('');
 const scale=Math.min(viewport[0]/view[2],viewport[1]/view[3]);const size=14/scale;
 const groups=new Map();for(const {e,a} of sectors){const p=groups.get(a.section)||[];p.push(...e.geometry);groups.set(a.section,p);}
 svg+=[...groups.entries()].filter(([n])=>n!==section).map(([n,g])=>{const [x,y]=center(g);return `<g data-area="${n}"><circle cx="${x}" cy="${y}" r="${size*1.05}" fill="#fffdf7" stroke="#7f9879"/><text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" dominant-baseline="central" font-family="serif" fill="#234333">${n}</text></g>`;}).join('');
 const occupied=[];
 const candidates=sectors.filter(({a})=>a.section===section).sort((x,y)=>Number(!!selection&&sectorKey(y.a)===sectorKey(selection))-Number(!!selection&&sectorKey(x.a)===sectorKey(selection)));
 svg+=candidates.map(({e,a})=>{const [x,y]=center(e.geometry);if(x<view[0]||y<view[1]||x>view[0]+view[2]||y>view[1]+view[3])return '';const active=selection&&sectorKey(a)===sectorKey(selection);const label=active?a.kind+'種'+a.side+'側':String(a.side);const width=size*label.length*.65,height=size*1.4;const box=[x-width/2,y-height/2,x+width/2,y+height/2];if(!active&&occupied.some(b=>box[0]<b[2]&&box[2]>b[0]&&box[1]<b[3]&&box[3]>b[1]))return '';occupied.push(box);return `<text data-side-label="${esc(sectorKey(a))}" data-sector="${esc(sectorKey(a))}" x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" font-size="${size}" font-weight="${active?'bold':'normal'}" font-family="sans-serif" fill="${active?'#71330e':color(a).ink}" stroke="#fffdf7" stroke-width="${size*.18}" paint-order="stroke" stroke-linejoin="round"><title>${esc(addressLabel(a,false))}</title>${esc(label)}</text>`;}).join('');
 for(const p of people){const pt=pointFor(p,records);if(!pt||!['通常墓所','外国人墓地','合葬墓'].includes(p.status))continue;const [x,y]=xy(pt);svg+=`<g data-person="${esc(p.id)}"><circle cx="${x}" cy="${y}" r="${size*.6}" fill="#173f35" stroke="white" stroke-width="${size*.15}"/><text x="${x+size}" y="${y-size}" font-size="${size}" fill="#173f35" stroke="#fffdf7" stroke-width="${size*.15}" paint-order="stroke">${esc(p.name)}</text></g>`;}
 if(gps){const [x,y]=xy(gps);svg+=`<circle cx="${x}" cy="${y}" r="${Math.min(80,(gps.accuracy||10)/2.4)}" fill="#468ccc22" stroke="#468ccc66"/><circle cx="${x}" cy="${y}" r="${size*.6}" fill="#327cc1" stroke="white" stroke-width="${size*.15}"/>`;}
 return svg+'</svg>';
}

