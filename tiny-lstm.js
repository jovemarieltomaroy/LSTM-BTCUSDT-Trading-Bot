// Scalar LSTM, independently implemented from the course reference architecture.
export class TinyLSTM {
 constructor(){this.w=Array.from({length:4},()=>[(Math.random()-.5)*.5,(Math.random()-.5)*.5,0]);this.wy=.1;this.by=0;}
 forward(seq){let h=0,c=0;const cache=[];for(const x of seq){const hp=h,cp=c;const [f,i,g,o]=this.w.map(([a,b,d],j)=>{const z=a*h+b*x+d;return j===2?Math.tanh(z):1/(1+Math.exp(-z));});c=f*c+i*g;h=o*Math.tanh(c);cache.push({x,hp,cp,f,i,g,o,c,h});}return {yPred:this.wy*h+this.by,cache};}
 trainStep(seq,target,lr=.005){const {yPred,cache}=this.forward(seq);const e=yPred-target;let dh=e*this.wy,dc=0;const grad=this.w.map(()=>[0,0,0]);for(const s of [...cache].reverse()){const {x,hp,cp,f,i,g,o,c}=s;const t=Math.tanh(c);dc+=dh*o*(1-t*t);const d=[dc*cp*f*(1-f),dc*g*i*(1-i),dc*i*(1-g*g),dh*t*o*(1-o)];dh=d.reduce((a,v,j)=>a+v*this.w[j][0],0);dc*=f;d.forEach((v,j)=>{grad[j][0]+=v*hp;grad[j][1]+=v*x;grad[j][2]+=v;});}this.wy-=lr*e*cache.at(-1).h;this.by-=lr*e;this.w.forEach((row,j)=>row.forEach((v,k)=>row[k]-=lr*Math.max(-5,Math.min(5,grad[j][k]))));return e*e;}
}
