export class Wallet {
 constructor(){this.reset();}
 reset(){this.usdt=10000;this.btc=0;this.history=[];this.running=false;this.lastTime=null;this.signal='HOLD';}
 equity(price){return this.usdt+this.btc*price;}
 evaluate(time,price,pred,threshold=.05){if(!this.running||this.lastTime===time||!Number.isFinite(price)||price<=0||!Number.isFinite(pred)||pred<=0||!Number.isFinite(threshold)||threshold<=0)return;this.lastTime=time;const change=(pred/price-1)*100;let qty=0;this.signal='HOLD';if(change>threshold&&this.usdt>0.01){qty=this.usdt*.25/price;this.usdt-=qty*price;this.btc+=qty;this.signal='BUY';}else if(change< -threshold&&this.btc>0){qty=this.btc;this.usdt+=qty*price;this.btc=0;this.signal='SELL';}if(qty)this.history.unshift({time,side:this.signal,price,qty,change,usdt:this.usdt,btc:this.btc,equity:this.equity(price)});return this.signal;}
}
