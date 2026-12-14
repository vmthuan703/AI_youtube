import fs from 'fs'; const [tep,ra]=process.argv.slice(2); const {DIEN}=await import('./../'+tep); const RA={};
for(const id in DIEN){ const A=DIEN[id], D={}; for(const [n,M] of [...Object.entries(A.nguoi).map(([k,v])=>[k,v.khoa]),...(A.MAY?[['may',A.MAY]]:[])]){ const C={}; const them=(k,t,v,e)=>{(C[k]??=[]).push([t,v,e||'mem'])};
 for(const m of [...M].sort((a,b)=>a.t-b.t)) for(const b in m.p){ const v=m.p[b], e=m.e;
  if(b.startsWith('tay')){ const om=!!v.om; them(b+'.w',m.t,om?1:0,e); if(!om){ const co=Array.isArray(v.co)?v.co:Array(4).fill(v.co??18); for(const [f,d] of [['at'],['khuyu'],['lg',[0,0,0]],['huong',[0,-1,0]]]) (v[f]||d).forEach((x,i)=>them(`${b}.${f}.${i}`,m.t,x,e)); co.forEach((x,i)=>them(`${b}.co.${i}`,m.t,x,e)); them(b+'.cai',m.t,v.cai||0,e); them(b+'.xoe',m.t,v.xoe||0,e);} }
  else if(b.startsWith('chan')){ v.at.forEach((x,i)=>them(`${b}.at.${i}`,m.t,x,e)); v.ban.forEach((x,i)=>them(`${b}.ban.${i}`,m.t,x,e)); them(b+'.ngon',m.t,v.ngon||0,e); (v.goi||[0,0,1]).forEach((x,i)=>them(`${b}.goi.${i}`,m.t,x,e)); }
  else v.forEach((x,i)=>them(`${b}.${i}`,m.t,x,e)); }
 D[n]=C;} RA[id]={dur:A.dur,D}; } fs.writeFileSync(`ra/moc_${ra}.json`,JSON.stringify(RA));
