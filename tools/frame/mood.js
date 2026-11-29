// Litpasong "mood & tone": each photo is measured first, then moved toward
// the target look (contrast curve, skin tone, colour balance), so photos taken
// in different light end up looking alike instead of getting one fixed filter.
(function(){
// Brightness distribution of the target look (101 quantiles, Lab L scaled 0-255)
const REF_Q=[2,25,33,40,44,48,52,55,58,61,64,67,71,75,79,83,88,92,96,100,103,106,109,112,115,117,119,121,123,125,127,129,131,133,135,137,139,142,144,146,148,150,152,154,156,158,161,163,166,168,171,174,177,180,183,185,188,191,194,197,201,204,207,209,212,214,217,219,220,222,223,224,225,226,227,228,228,229,230,230,231,231,232,232,233,234,234,235,235,236,237,237,238,239,240,241,243,246,250,254,255];
const T_SKIN=[133,151,152];   // target skin colour (L,a,b in 0-255 Lab)
const T_A=134.6, T_B=137.0;   // target overall colour balance

// sRGB <-> Lab (OpenCV 8-bit scaling)
const lin=new Float32Array(256);for(let i=0;i<256;i++){const c=i/255;lin[i]=c<=0.04045?c/12.92:Math.pow((c+0.055)/1.055,2.4);}
const f=t=>t>0.008856?Math.cbrt(t):7.787*t+16/116;
const finv=t=>{const t3=t*t*t;return t3>0.008856?t3:(t-16/116)/7.787;};
const gam=c=>{c=c<=0.0031308?12.92*c:1.055*Math.pow(c,1/2.4)-0.055;return c<0?0:c>1?255:c*255;};

function integral(src,w,h){const I=new Float64Array((w+1)*(h+1));for(let y=0;y<h;y++){let s=0;for(let x=0;x<w;x++){s+=src[y*w+x];I[(y+1)*(w+1)+x+1]=I[y*(w+1)+x+1]+s;}}return I;}
function boxMean(src,w,h,r){const I=integral(src,w,h),o=new Float32Array(w*h),W1=w+1;
  for(let y=0;y<h;y++){const y0=Math.max(0,y-r),y1=Math.min(h,y+r+1);for(let x=0;x<w;x++){const x0=Math.max(0,x-r),x1=Math.min(w,x+r+1);
    o[y*w+x]=(I[y1*W1+x1]-I[y0*W1+x1]-I[y1*W1+x0]+I[y0*W1+x0])/((y1-y0)*(x1-x0));}}return o;}
function guided(I,w,h,r,eps){const n=w*h,II=new Float32Array(n);for(let i=0;i<n;i++)II[i]=I[i]*I[i];
  const mI=boxMean(I,w,h,r),mII=boxMean(II,w,h,r),A=new Float32Array(n),B=new Float32Array(n);
  for(let i=0;i<n;i++){const v=mII[i]-mI[i]*mI[i];A[i]=v/(v+eps);B[i]=mI[i]-A[i]*mI[i];}
  const mA=boxMean(A,w,h,r),mB=boxMean(B,w,h,r),q=new Float32Array(n);for(let i=0;i<n;i++)q[i]=mA[i]*I[i]+mB[i];return q;}

window.litpasongMood=function(ctx,amount,region){
  const S=amount/100,cv=ctx.canvas,w=cv.width,h=cv.height,n=w*h;
  const img=ctx.getImageData(0,0,w,h),d=img.data;
  const L=new Float32Array(n),A=new Float32Array(n),B=new Float32Array(n);
  for(let i=0,p=0;i<n;i++,p+=4){
    const r=lin[d[p]],g=lin[d[p+1]],b=lin[d[p+2]];
    const X=(0.412453*r+0.357580*g+0.180423*b)/0.950456,Y=0.212671*r+0.715160*g+0.072169*b,Z=(0.019334*r+0.119193*g+0.950227*b)/1.088754;
    const fx=f(X),fy=f(Y),fz=f(Z);
    L[i]=(116*fy-16)*2.55;A[i]=500*(fx-fy)+128;B[i]=200*(fy-fz)+128;
  }
  // 1. brightness curve: partial histogram match to the target look
  const hist=new Float64Array(256);let cnt=0;
  for(let i=0;i<n;i++)if(region[i]){hist[Math.min(255,L[i]|0)]++;cnt++;}
  const srcQ=new Float32Array(101);{let c=0,q=0;for(let v=0;v<256&&q<101;v++){c+=hist[v];while(q<101&&c>=cnt*q/100){srcQ[q]=v;q++;}}while(q<101){srcQ[q++]=255;}}
  for(let q=1;q<101;q++)if(srcQ[q]<=srcQ[q-1])srcQ[q]=srcQ[q-1]+0.01;
  const lut=new Float32Array(256);
  for(let v=0;v<256;v++){let k=0;while(k<99&&srcQ[k+1]<v)k++;const t=Math.min(1,Math.max(0,(v-srcQ[k])/(srcQ[k+1]-srcQ[k])));const m=REF_Q[k]+(REF_Q[k+1]-REF_Q[k])*t;lut[v]=v+(m-v)*0.8*S;}
  for(let i=0;i<n;i++){const v=L[i],v0=Math.min(254,v|0),t=v-v0;L[i]=lut[v0]+(lut[v0+1]-lut[v0])*t;}
  // 2. skin mask (soft) and skin tone toward target
  const K=new Float32Array(n);
  for(let i=0;i<n;i++){if(!region[i])continue;const a=A[i],b=B[i],l=L[i];
    let k=Math.min((a-138)/5,(170-a)/5,(b-138)/5,(175-b)/5,(l-60)/20,(235-l)/15);K[i]=k<0?0:k>1?1:k;}
  const Kb=boxMean(boxMean(K,w,h,6),w,h,6);
  let sl=0,sa=0,sb=0,sn=0;for(let i=0;i<n;i++)if(Kb[i]>0.3){sl+=L[i];sa+=A[i];sb+=B[i];sn++;}
  if(sn>500){
    const dl=Math.max(-15,Math.min(20,T_SKIN[0]-sl/sn))*0.7*S,da=Math.max(-10,Math.min(8,T_SKIN[1]-sa/sn))*0.7*S,db=Math.max(-10,Math.min(8,T_SKIN[2]-sb/sn))*0.7*S;
    for(let i=0;i<n;i++){const k=Kb[i];if(k>0.001){L[i]+=k*dl;A[i]+=k*da;B[i]+=k*db;}}
  }
  // 3. overall colour balance (ignore strong reds such as trays and frames)
  let ga=0,gb=0,gn=0;for(let i=0;i<n;i++)if(region[i]&&A[i]<155){ga+=A[i];gb+=B[i];gn++;}
  if(gn){const da=Math.max(-6,Math.min(6,T_A-ga/gn))*0.5*S,db=Math.max(-8,Math.min(8,T_B-gb/gn))*0.5*S;for(let i=0;i<n;i++){A[i]+=da;B[i]+=db;}}
  // 4. local contrast, edge-aware (frame area filled so it does not cause halos)
  const R=new Float32Array(n),LR=new Float32Array(n);for(let i=0;i<n;i++){R[i]=region[i]?1:0;LR[i]=region[i]?L[i]/255:0;}
  const mR=boxMean(R,w,h,60),mLR=boxMean(LR,w,h,60),Lf=new Float32Array(n);
  for(let i=0;i<n;i++)Lf[i]=region[i]?L[i]/255:(mR[i]>0.001?mLR[i]/mR[i]:0.5);
  const base=guided(Lf,w,h,24,0.008),gain=1+0.3*S;
  for(let i=0;i<n;i++){if(!region[i])continue;let v=base[i]+(Lf[i]-base[i])*gain;L[i]=(v<0?0:v>1?1:v)*255;}
  // back to sRGB
  for(let i=0,p=0;i<n;i++,p+=4){
    const fy=(L[i]/2.55+16)/116,fx=fy+(A[i]-128)/500,fz=fy-(B[i]-128)/200;
    const X=finv(fx)*0.950456,Y=finv(fy),Z=finv(fz)*1.088754;
    d[p]=gam(3.240479*X-1.537150*Y-0.498535*Z);d[p+1]=gam(-0.969256*X+1.875992*Y+0.041556*Z);d[p+2]=gam(0.055648*X-0.204043*Y+1.057311*Z);
  }
  // 5. skin smoothing (edge-limited) and 6. gentle sharpening
  const ch=[0,1,2].map(c=>{const a=new Float32Array(n);for(let i=0;i<n;i++)a[i]=d[i*4+c];return a;});
  const soft=ch.map(a=>boxMean(boxMean(a,w,h,4),w,h,4)),fine=ch.map(a=>boxMean(a,w,h,1));
  const sm=0.6*S,sh=0.45*S;
  for(let i=0;i<n;i++){if(!region[i])continue;const p=i*4;
    const diff=Math.abs(ch[0][i]-soft[0][i])+Math.abs(ch[1][i]-soft[1][i])+Math.abs(ch[2][i]-soft[2][i]);
    const ws=Kb[i]*sm*Math.max(0,1-diff/50);
    for(let c=0;c<3;c++){let v=ch[c][i];v=v+(soft[c][i]-v)*ws;v=v+(v-fine[c][i])*sh*(1-ws);d[p+c]=v<0?0:v>255?255:v;}}
  ctx.putImageData(img,0,0);
};
})();
