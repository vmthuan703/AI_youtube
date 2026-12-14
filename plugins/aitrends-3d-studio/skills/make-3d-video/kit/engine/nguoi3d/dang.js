const b=(nv,xs=.5,as=[0,38,90,180])=>as.map((a,i)=>({nv,at:[(i-(as.length-1)/2)*xs,0,0],quay:a}));
export const KHUYU={hong:[-4,186,-92],hongQ:[34,4,-3],lung:[52,4,6],dau:[-56,8,10],
 chanP:{at:[-66,12,-172],ban:[62,-4,0],ngon:-52,goi:[-.15,-.2,1]},chanT:{at:[64,0,118],ban:[0,10,0],goi:[-.05,1,.5]},
 tayT:{om:['ongT',104,44,.45,24],khuyu:[1,.25,-.1],co:[20,23,26,30],cai:8},tayP:{om:['ongT',74,42,.45,24],khuyu:[-1,.2,-.4],co:[20,23,26,30],cai:8},vaiT:[.15,.5],vaiP:[.15,.5]};
export const SUNG={hong:[-8,374,-44],hongQ:[-9,-6,0],lung:[-13,4,0],dau:[25,4,-4],vaiT:[.55,.1],vaiP:[.55,.1],chanT:{at:[58,0,52],ban:[0,8,0]},chanP:{at:[-62,0,-104],ban:[0,-24,0]},
 tayT:{at:[40,640,44],khuyu:[1,-.9,-.2],lg:[0,.1,-1],huong:[-.35,1,.1],co:30,cai:10},tayP:{at:[-40,606,54],khuyu:[-1,-.9,-.2],lg:[0,.1,-1],huong:[.3,1,.1],co:26,cai:10}};
