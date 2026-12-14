const b=(nv,xs=.5,as=[0,38,90,180])=>as.map((a,i)=>({nv,at:[(i-(as.length-1)/2)*xs,0,0],quay:a}));
export const KHUYU={hong:[-4,186,-92],hongQ:[34,4,-3],lung:[52,4,6],dau:[-56,8,10],
 chanP:{at:[-66,12,-172],ban:[62,-4,0],ngon:-52,goi:[-.15,-.2,1]},chanT:{at:[64,0,118],ban:[0,10,0],goi:[-.05,1,.5]},
 tayT:{om:['ongT',104,44,.45,24],khuyu:[1,.25,-.1],co:[20,23,26,30],cai:8},tayP:{om:['ongT',74,42,.45,24],khuyu:[-1,.2,-.4],co:[20,23,26,30],cai:8},vaiT:[.15,.5],vaiP:[.15,.5]};
export const SUNG={hong:[-8,374,-44],hongQ:[-9,-6,0],lung:[-13,4,0],dau:[25,4,-4],vaiT:[.55,.1],vaiP:[.55,.1],chanT:{at:[58,0,52],ban:[0,8,0]},chanP:{at:[-62,0,-104],ban:[0,-24,0]},
 tayT:{at:[40,640,44],khuyu:[1,-.9,-.2],lg:[0,.1,-1],huong:[-.35,1,.1],co:30,cai:10},tayP:{at:[-40,606,54],khuyu:[-1,-.9,-.2],lg:[0,.1,-1],huong:[.3,1,.1],co:26,cai:10}};
export const CANH={x1:{cam:[0,.75,6],nhin:[0,.55,0],fov:11.6,ds:[0,40,90,140,180].map((a,i)=>({nv:'me',at:[(i-2)*.46,0,0],quay:a,m:.00102,o:{toc:'#24466f'}}))},x2:{cam:[0,.75,6],nhin:[0,.55,0],fov:11.6,ds:[0,40,90,140,180].map((a,i)=>({nv:'teo',at:[(i-2)*.46,0,0],quay:a,m:.00102,o:{toc:'#24466f'}}))}};
// 5.9.0 dàn vai tập 3 (thân dựng từ thông số vai 2D đã duyệt): Tí, Tèo, đứa kia, mẹ, bà Tư, bố
const DAN = [['ti', {}], ['teo', {}], ['kia', {}], ['me', {}], ['batu', { lung: [18, 0, 0], dau: [-12, 0, 0] }], ['bo', {}]];
CANH.dan = { cam: [0, .8, 7.2], nhin: [0, .6, 0], fov: 12.5, ds: DAN.map(([nv, p], i) => ({ nv, at: [(i - 2.5) * .5, 0, 0], quay: 18, m: .00102, p, o: { toc: { batu: '#b9bec6', kia: '#16293c' }[nv] || '#24466f' } })) };
CANH.dan2 = { ...CANH.dan, ds: CANH.dan.ds.map((o) => ({ ...o, quay: 140 })) };
CANH.dan3 = { ...CANH.dan, ds: CANH.dan.ds.map((o) => ({ ...o, quay: 90 })) };
