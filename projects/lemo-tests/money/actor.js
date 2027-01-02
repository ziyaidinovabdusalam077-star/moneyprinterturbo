// Smooth acting for the 3D hero and Clawd. raw(t) says what they do beat by beat, with hard switches; every number is then a soft average over time,
// so nothing can jump (the owner's rule: no sudden turns of the head). Use: const act=actor(raw); room.draw(t,{...pose,...act(t,{talk}),mask})
// raw(t) -> {h:{look,nod,ex,ey,up,L,R,type,happy,wide,wave}, c:{ry,arms,walk,happy,wide,hop,wave}}
import {clamp} from '/core/lib.js';
export const H0=()=>({look:0,nod:-.05,ex:0,ey:0,up:0,L:[-1,0,.17],R:[-1,0,-.17],type:0,happy:0,wide:0,wave:0}),C0=()=>({ry:0,arms:0,walk:0,happy:0,wide:0,hop:0,wave:0});
export function actor(raw){const mean=(t,R,f)=>{let a=null,W=0;for(let i=-24;i<=24;i++){const k=Math.exp(-3.2*(i/24)**2),v=f(raw(t+i/24*R));W+=k;a=a?a.map((q,j)=>q+v[j]*k):v.map(q=>q*k)}return a.map(q=>q/W)};
 return(t,o={})=>{const n=raw(t),[look,nod,up]=mean(t,1.5,q=>[q.h.look,q.h.nod,q.h.up]),[body]=mean(t-.12,1.7,q=>[q.h.look]),[ex,ey]=mean(t+.12,.35,q=>[q.h.ex,q.h.ey]),A=mean(t,.55,q=>[...q.h.L,...q.h.R,q.h.type,q.h.wave]),[ry,arms,hop,cw]=mean(t,.6,q=>[q.c.ry,q.c.arms,q.c.hop,q.c.wave]),s=(f,p=0)=>Math.sin(t*f+p);
 return{look,body,hero:{talk:o.talk||0,blink:((t+.9)%3.1+3.1)%3.1<.11,look,turn:body*.28,nod:nod+(o.talk?.012*s(7):0),eye:[clamp(ex,-1,1),ey],up,tilt:.04*s(1.7),happy:!!n.h.happy,wide:!!n.h.wide,L:[A[0]+.05*s(19)*A[6],0,A[2]],R:[A[3]+.05*s(19,2.4)*A[6],0,A[5]+.14*s(9)*A[7]]},
 crab:{ry,arms,happy:!!n.c.happy,wide:!!n.c.wide,walk:!!n.c.walk,blink:((t+2)%3.7+3.7)%3.7<.1,sq:n.c.walk?Math.max(0,s(18)):0,y:.07*hop*Math.abs(s(7)),...(cw>.05?{wave:t}:{})}}}}
export const talkOf=T=>t=>{for(const k in T.seg)for(const q of T.seg[k].w)if(t>q[1]-.03&&t<q[2])return .45+.55*Math.abs(Math.sin(t*17+q[1]*3));return 0};
