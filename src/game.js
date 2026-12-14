let occupied=[],placed=[],gifts=[]
function space(n,r){return occupied.every(o=>o.n.distanceToSquared(n)*R*R>(o.r+r)**2)}
function occupy(n,r){let o={n,r};occupied.push(o);return o}
function initial(t,x,y,a=0,s=1){
let n=normal(x,y),root=anchored(flora,n,LAND,a,s),r=types[t][3];types[t][2](root,true);shadow(root,r*2.7)
occupy(n,r*s)
if(t===1)smokes.push(root)
}
function populate(){
for(let [x,y,h,r] of [[-24,57,1.04,.56],[-42,53,.82,.46],[-8,56,.69,.43],[-57,49,.47,.32],[142,43,1.1,.64],[166,44,.67,.43],[-108,-34,.83,.44],[-87,-37,.71,.43],[87,16,.82,.38],[116,-42,.75,.45],[131,-38,1.02,.56]]){
let n=normal(x,y),p=anchored(flora,n);mountain(p,h,r);shadow(p,r*2.7);occupy(n,r*.85)}
initial(2,-7,31,.17,1.13)
initial(1,11,28,-.46,1.07)
initial(1,23,35,-.36,.91)
initial(1,-34,19,.45,.92)
initial(4,64,-11,-.5,.74)
initial(1,-58,-41,.36,.85)
initial(2,134,31,-.23,.82)
initial(1,148,24,.27)
initial(4,-153,5,.4,.82)
for(let [x,y,k,s] of [[-19,26,0,.94],[1,31,1,1.25],[19,19,3,.83],[-43,13,0,1],[-35,32,1,1.3],[-28,33,1,.9],[-18,8,0,1],[5,12,2,1.1],[30,28,0,1],[58,-23,0,1.1],[-13,-11,1,.96],[8,-2,0,.84],[-51,-47,3,1.2]]){
let n=normal(x,y),a=anchored(flora,n,LAND,0,s);decid(a,0,0,1,k);shadow(a,.47);occupy(n,.135)}
for(let [x,y,a,s] of [[-19,-34,.33,1.14],[40,3,-.42,1.05],[-58,-8,.6,.63],[71,30,.65,.86],[156,-20,.5,.87],[-111,-12,.23,.9]]){
let n=normal(x,y),a1=anchored(globe,n,3,a,s);sail(a1);shadow(a1,.52,.24);bake(a1);ships.push(a1)}
for(let [x,y,ex,ey] of [[-7,23,-3,12],[-3,12,10,22],[10,22,22,29],[-3,12,-10,-6],[-3,12,-31,15]]){
let len=Math.hypot(ex-x,ey-y)
for(let i=0;i<len;i+=1.35){let n=normal(x+(ex-x)*i/len+sin(i*.35)*.68,y+(ey-y)*i/len),o=anchored(flora,n,LAND-.008)
ball(o,pick(['#edd17b','#e3bb68','#f2d395']),0,0,0,.08,.015,.072,ico)}}
for(let [x,y,angle] of [[-15,19,-.35],[16,14,.54],[-31,9,-.42],[-5,4,.31]]){
let a=anchored(flora,normal(x,y),LAND,angle)
for(let i=-2;i<=2;i++)box(a,wood,i*.112,.052,0,.023,.119,.023)
for(let h of [.036,.082])box(a,'#ffc478',0,h,0,.47,.022,.023)}
const randN=()=>normal(range(-180,180),Math.asin(range(-1,1))/D)
function tree(n,s,k){
if(field(n)<.037||!space(n,s*.104))return
let a=anchored(flora,n,LAND,range(0,6),s)
if(k<4)pine(a,0,0,1,k);else decid(a,0,0,1,k-4)
shadow(a,.397,.345,.034,.015);occupy(n,.083*s)}
for(let [x,y,num] of [[-47,30,23],[-26,39,12],[-31,0,11],[14,46,13],[29,22,10],[-11,-10,6],[67,-18,6],[72,-3,12],[-54,-51,10],[-47,62,11],[46,54,6],[-78,38,13]]){
for(let i=0;i<num;i++)tree(normal(x+range(-11,11),y+range(-8,8)),range(.62,1.29),pick([0,0,1,2,2,3,0,1]))}
for(let i=0;i<105;i++){let n=randN();if(field(n)<.047||n.z>.54)continue
for(let j=0;j<8;j++){let pos=n.clone().add(V(range(-.106,.106),range(-.109,.109),range(-.105,.105))).normalize();tree(pos,range(.47,1.03),pick([0,0,0,1,1,2,3,4,5,6]))}}
for(let i=0;i<2600;i++){
let n=randN(),v=field(n)
if(v>.038&&space(n,.041)){
let p=anchored(flora,n,LAND,rnd()*PI,range(.55,1.23)),t=rnd()
if(t<.33){
for(let j=0;j<3;j++)ball(p,pick(['#fffcce','#ffdfa0','#ff8e41','#ffec69']),range(-.068,.068),.028,range(-.06,.06),.025,.034,.025,ico)
}else if(t<.75){
for(let j=-1;j<=1;j++)tube(p,pick(['#4c9d34','#67aa31','#d7e951']),j*.026,.025,0,0,.017,range(.05,.098),4).rotation.z=-j*.52
}else ball(p,pick(['#8dbe25','#439b39','#84b333']),0,.02,0,.07,.075,.065,ico)
}else if(v<-.02&&v>-.095&&rnd()<.34){
let a=anchored(flora,n,3,0,range(.38,1.25));ball(a,'#6f7584',0,0,0,.095,.102,.079,ico);ball(a,'#a79387',.084,0,.034,.062,.061,.055,ico)
}else if(v<-.035&&rnd()<.28){
let a=anchored(flora,n,3.001);box(a,pick(['#88e5de','#53cfde','#b2f8e4']),0,0,0,range(.029,.119),.005,.014)
}}
bake(flora)
}
populate()
// Light at the edge of the atmosphere
function atmosphere(){
let o=mesh(scene,new T.SphereGeometry(3.115,80,48),new T.ShaderMaterial({transparent:true,depthWrite:false,
vertexShader:'varying vec3 norm; void main(){norm=normalMatrix*normal; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
fragmentShader:'varying vec3 norm; void main(){vec3 n=normalize(norm); float power=pow(1.-abs(n.z),3.2); float shade=smoothstep(.21,1.,.49*n.x-.85*n.y-.15*n.z); vec3 rgb=mix(vec3(.8,.99,1.),vec3(.18,.12,.42),smoothstep(.0,.52,shade));gl_FragColor=vec4(rgb,(.58*power+.42*shade));}'}))
o.renderOrder=2}
atmosphere()
const plane=group(scene)
function aeroplane(p){
let coral='#f44932'
ball(p,yellow,0,0,0,.375,.112,.113)
box(p,coral,-.274,.044,0,.152,.184,.04).rotation.z=.27
box(p,coral,-.252,.005,0,.125,.037,.381)
for(let h of [-.054,.143]){
box(p,'#ffad1b',.05,h,0,.208,.047,.954)
for(let i of [-1,1])box(p,coral,.05,h,.415*i,.21,.049,.073)}
for(let i of [-1,1])for(let x of [-.009,.121])box(p,bark,x,.045,i*.312,.018,.23,.018)
ball(p,teal,.077,.075,0,.109,.097,.091)
ball(p,coral,.292,.001,0,.105,.107,.107)
bake(p)
let prop=group(p,.385,0,0);box(prop,bark,0,0,0,.024,.433,.048);ball(prop,cream,.014,0,0,.043)
return prop}
let prop=aeroplane(plane)
function cloud(p){
let c=pick(['#fff8ef','#fff9f0','#fffaf6'])
for(let [x,y,r] of [[-.28,0,.17],[-.109,.076,.215],[.117,.039,.181],[.29,-.013,.129],[0,-.02,.21]])ball(p,c,x,y,range(-.062,.062),r*1.23,r*.84,r*.87)
bake(p)}
let clouds=[]
for(let i=0;i<9;i++){let p=group(scene);cloud(p);p.scale.setScalar(range(.64,1.14));clouds.push(p)}
let W,H,cx,cy,scale,zoom=1,goalZoom=1,dpr,time=0
function resize(){
W=innerWidth;H=innerHeight;dpr=min(2,devicePixelRatio)
cx=W*.5;cy=H*(W/H<.84?.515:.455)
scale=min(H*(W/H<.84?.084:.102),W*.124)
if(H<560&&W>760)scale=H*.091
render.setPixelRatio(min(1.65,dpr));render.setSize(W,H,false)
for(let c of [sky,fx]){c.width=W*dpr;c.height=H*dpr;c.getContext('2d').setTransform(dpr,0,0,dpr,0,0)}
paintSky();camera()
}
function camera(){let k=scale*zoom
cam.left=-cx/k;cam.right=(W-cx)/k;cam.top=cy/k;cam.bottom=(cy-H)/k;cam.updateProjectionMatrix()}
function xy(v){return [cx+scale*zoom*v.x,cy-scale*zoom*v.y]}
function star(g,x,y,r,c,alpha=1){g.save();g.translate(x,y);g.globalAlpha=alpha;g.fillStyle=c;g.beginPath();g.moveTo(0,-r);g.quadraticCurveTo(r*.13,-r*.1,r*.75,0);g.quadraticCurveTo(r*.13,r*.1,0,r);g.quadraticCurveTo(-r*.13,r*.1,-r*.75,0);g.quadraticCurveTo(-r*.13,-r*.1,0,-r);g.fill();g.restore()}
function haze(g,x,y,r,c){let grd=g.createRadialGradient(x,y,0,x,y,r);grd.addColorStop(0,c);grd.addColorStop(1,c.slice(0,7)+'00');g.fillStyle=grd;g.fillRect(x-r,y-r,r*2,r*2)}
function paintSky(){
let g=sky.getContext('2d'),n=seed;seed=4542
let grad=g.createLinearGradient(0,0,W*.23,H)
for(let [s,c] of [[0,'#453e89'],[.26,'#8164b7'],[.54,'#de8cad'],[.75,'#ffbd90'],[1,'#af669c']])grad.addColorStop(s,c)
g.fillStyle=grad;g.fillRect(0,0,W,H)
haze(g,.12*W,.72*H,.58*H,'#ffdb91fc');haze(g,W,.16*H,.71*H,'#342b82ad')
haze(g,cx,cy,scale*4.9,'#fff2bebe')
for(let i=0;i<W*H/3000;i++){let x=rnd()*W,y=rnd()*H*.91
g.fillStyle='rgba(255,245,213,'+range(.29,.88)+')';g.beginPath();g.arc(x,y,range(.4,1.4),0,TAU);g.fill()
if(i%12===0)star(g,x,y,range(3,7),'#fff4d4',.81)}
let mx=W*.804,my=H*.237,mr=min(W*.033,H*.049)
haze(g,mx,my,mr*3.5,'#ffe7b049')
g.save();g.translate(mx,my);g.rotate(.48);g.fillStyle='#fff2bc'
g.beginPath();g.arc(0,0,mr,-.36,PI*1.41);g.bezierCurveTo(-mr*.52,mr*.04,mr*.39,mr*.49,mr*.936,-.35*mr);g.fill();g.restore()
star(g,mx+mr*1.15,my-mr*.76,mr*.255,'#fff2c0')
star(g,mx+mr*1.61,my+mr*.41,mr*.135,'#fff4c9')
for(let i=0;i<12;i++){
g.save();g.translate(rnd()*W,rnd()*H*.62);g.rotate(-.35);let a=g.createLinearGradient(0,0,96,0);a.addColorStop(0,'#fff0d45e');a.addColorStop(1,'#fff0d400');g.fillStyle=a;g.fillRect(0,0,96,1);g.restore()}
function bank(y,r,c1,c2,rim,offset){
let grad=g.createLinearGradient(0,H*y-r,0,H);grad.addColorStop(0,c1);grad.addColorStop(1,c2)
g.beginPath();g.moveTo(-r,H*1.5)
for(let x=-r*1.5;x<W+2*r;){
let u=x/W,v=H*(y+offset*sin(u*5+range(-.26,.26))+.105*sin(PI*u))+range(-.16,.16)*r
let a=range(.34,1.08)*r
g.lineTo(x-a,v);g.arc(x,v,a,PI,TAU);x+=a*.92
}g.lineTo(W+r,H*1.5);g.closePath();g.strokeStyle=rim;g.lineWidth=r*.075;g.stroke();g.fillStyle=grad;g.fill()}
bank(.727,H*.123,'#ffe6bb','#ffac97','#fff2cda8',.06)
bank(.812,H*.137,'#ffb9a7','#d177a2','#ffe0baaa',.033)
bank(.94,H*.196,'#d887ac','#99599a','#ffc3b4a6',-.064)
bank(.978,H*.135,'#ab669f','#674887','#fd9bb069',.045)
bank(1.09,H*.202,'#815097','#47336d','#c983b44d',-.055)
let vignette=g.createRadialGradient(cx,cy,H*.26,cx,cy,max(W*.62,H*.82));vignette.addColorStop(0,'#33174c00');vignette.addColorStop(1,'#31184455');g.fillStyle=vignette;g.fillRect(0,0,W,H)
let gr=document.createElement('canvas');gr.width=gr.height=172;let gc=gr.getContext('2d'),pixels=gc.createImageData(172,172);for(let i=0;i<pixels.data.length;i+=4){let v=rnd()>.5?255:0;pixels.data.set([v,v,v,rnd()*11],i)}gc.putImageData(pixels,0,0);g.fillStyle=g.createPattern(gr,'repeat');g.fillRect(0,0,W,H)
seed=n
}

