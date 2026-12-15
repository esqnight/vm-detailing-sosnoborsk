import * as T from 'three'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js'
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js'
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js'
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js'
const host=document.querySelector('#model'),still=matchMedia('(prefers-reduced-motion: reduce)').matches
async function start(){
 const renderer=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'})
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-3.25,3.25,2.56,-2.56,.1,80)
 camera.position.z=12
 const env=new T.PMREMGenerator(renderer),room=new RoomEnvironment()
 scene.environment=env.fromScene(room,.04).texture;env.dispose();room.dispose()
 scene.environmentIntensity=.68
 const composer=new EffectComposer(renderer)
 composer.addPass(new RenderPass(scene,camera))
 const bloom=new UnrealBloomPass(new T.Vector2(800,630),.54,.33,1.08)
 // Keep the scene transparent while adding bloom to the premultiplied RGB channels.
 Object.assign(bloom.blendMaterial,{blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor})
 composer.addPass(bloom);composer.addPass(new OutputPass())
 const body=new T.Group();scene.add(body);body.position.set(-.42,-.14,0)
 const metal=(color,roughness=.24)=>new T.MeshStandardMaterial({color,roughness,metalness:.93})
 const black=metal(0x171b22,.34),groove=metal(0x050608,.52),steel=metal(0x68717d),silver=metal(0xb9c4d2,.15),gun=metal(0x363e4a,.23)
 function mesh(geo,mat,z=0,parent=body){
 const obj=new T.Mesh(geo,mat);obj.position.z=z;parent.add(obj);return obj
 }
 function barrel(r,depth,z,mat,n=144){
 const obj=mesh(new T.CylinderGeometry(r,r,depth,n),mat,z);obj.rotation.x=Math.PI/2;return obj
 }
 function ring(r,t,z,mat){return mesh(new T.TorusGeometry(r,t,12,160),mat,z)}
 barrel(1.19,2.25,-1.98,groove)
 barrel(1.05,.26,-3.18,gun)
 for(let i=0;i<14;i++){
 const z=-1.24-i*.135,r=1.48-.018*i
 barrel(r,.067,z,black);ring(r-.012,.021,z+.026,steel)
 }
 barrel(1.65,.24,-1.05,steel);barrel(1.69,.2,-.91,black)
 barrel(1.87,.85,-.37,gun)
 for(let i=0;i<8;i++){ring(1.86,.036,-.74+.09*i,i%2?black:steel)}
 barrel(1.94,.39,.19,black)
 ring(1.91,.042,.38,silver);ring(1.86,.045,.41,gun)
 const ribs=new T.InstancedMesh(new T.BoxGeometry(.032,.086,.32),gun,180)
 const temp=new T.Object3D()
 for(let i=0;i<180;i++){
 let a=i*Math.PI/90;temp.position.set(1.944*Math.cos(a),1.944*Math.sin(a),.18)
 temp.rotation.z=a;temp.updateMatrix();ribs.setMatrixAt(i,temp.matrix)
 }
 body.add(ribs)
 for(let i=0;i<8;i++){
 const a=i*Math.PI/4+.21
 const bolt=barrel(.065,.06,.43,steel,6),slot=barrel(.035,.062,.433,groove,6)
 for(const o of [bolt,slot]){o.position.x=Math.cos(a)*1.8;o.position.y=Math.sin(a)*1.8}
 }
 const led=new T.MeshBasicMaterial(),hot=new T.MeshBasicMaterial()
 ring(1.65,.115,.41,groove);ring(1.65,.082,.478,led);ring(1.65,.044,.529,hot)
 ring(1.53,.022,.49,silver);ring(1.46,.06,.44,gun)
 for(let i=0;i<9;i++)ring(1.42-.028*i,.021,.43+.009*i,i%3===0?steel:black)
 barrel(1.22,.1,.47,groove)
 const glass=new T.MeshPhysicalMaterial({color:0xe7f4ff,transmission:.94,ior:1.52,thickness:1.5,clearcoat:1,roughness:.03,envMapIntensity:.65})
 const profile=[]
 for(let i=0;i<=80;i++){let a=i*Math.PI/160;profile.push(new T.Vector2(1.186*Math.sin(a),.55*Math.cos(a)*(1+.12*Math.sin(a)**2)))}
 const dome=new T.LatheGeometry(profile.reverse(),144)
 dome.rotateX(Math.PI/2)
 mesh(dome,glass,.54)
 const map=await new T.TextureLoader().loadAsync('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(window.lensArt))
 map.colorSpace=T.SRGBColorSpace
 const insert=mesh(new T.CircleGeometry(1.19,144),new T.MeshBasicMaterial({map}),.531)
 const beam=new T.ShaderMaterial({
 transparent:true,premultipliedAlpha:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,
 uniforms:{color:{value:new T.Color()},power:{value:0},low:{value:0}},
 vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 p;uniform vec3 color;uniform float power,low;
 void main(){float z=p.z/6.;float edge=pow(max(0.,1.-abs(p.y)/(.64+z*1.35)),2.);
 float cut=1.-smoothstep(.05,.085,p.y-.08*step(0.,p.x));
 float energy=edge*exp(-z*3.)*mix(1.,cut,low);
 gl_FragColor=vec4(color*power*energy,min(1.,power*energy));}`
 })
 const cone=new T.CylinderGeometry(2,.64,6,80,1,true)
 cone.rotateX(Math.PI/2);cone.translate(0,0,3)
 mesh(cone,beam,1.08)
 const glow=new T.ShaderMaterial({transparent:true,premultipliedAlpha:true,blending:T.AdditiveBlending,depthWrite:false,
 uniforms:beam.uniforms,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'varying vec2 v;uniform float power;uniform vec3 color;void main(){vec2 p=v-.5;float l=length(p);float g=exp(-l*10.)+exp(-abs(p.y)*155.-abs(p.x)*6.)*.4;gl_FragColor=vec4(color*g*power*3.,min(1.,g*power*3.));}'})
 mesh(new T.PlaneGeometry(3.6,3.6),glow,1.115)
 const dust=new T.BufferGeometry(),pts=[]
 for(let i=0;i<440;i++){
 let z=Math.random()*5.4,r=Math.random()*(.65+z*.26),a=Math.random()*6.28
 pts.push(r*Math.cos(a),r*Math.sin(a),z+1)
 }
 dust.setAttribute('position',new T.Float32BufferAttribute(pts,3))
 const motes=new T.Points(dust,new T.PointsMaterial({size:1.45,transparent:true,opacity:.48,depthWrite:false,blending:T.AdditiveBlending}))
 body.add(motes)
 function light(color,x,y,z,intensity){
 const l=new T.DirectionalLight(color,intensity);l.position.set(x,y,z);scene.add(l)
 }
 light(0xe4efff,2,5,3,3.1);light(0xabcaff,3,2,-4,4);light(0xffcb93,-4,-1,2,1.1)
 let mx=0,my=0,visible=true,last=0,raf
 function draw(t=0){
 cancelAnimationFrame(raf)
 if(!visible)return
 if(!still)raf=requestAnimationFrame(draw)
 if(t&&t-last<31)return
 last=t
 body.rotation.y+=(-.58+mx*.16-body.rotation.y)*.085
 body.rotation.x+=(.245+my*.13-body.rotation.x)*.085
 body.position.y=-.14+(still?0:Math.sin(t*.001)*.038)
 motes.rotation.z=t*.000045;insert.rotation.z=mx*.035
 composer.render()
 }
 body.rotation.set(.245,-.58,0)
 function resize(){
 let w=host.clientWidth,h=host.clientHeight
 if(!w||!h)return
 renderer.setPixelRatio(Math.min(1.7,devicePixelRatio));renderer.setSize(w,h,false)
 composer.setPixelRatio(renderer.getPixelRatio());composer.setSize(w,h)
 camera.left=-Math.max(3.25,2.46*w/h);camera.right=-camera.left;camera.top=camera.right*h/w;camera.bottom=-camera.top;camera.updateProjectionMatrix();draw()
 }
 function mode(){
 const i=window.mode
 led.color.setRGB(...(i?[1,2.4,4]:[5,.95,.025]))
 hot.color.setRGB(...(i?[4,6,8]:[8,3,.52]))
 beam.uniforms.color.value.set(i?0xc1e1ff:0xff9d36);beam.uniforms.power.value=[.035,.49,1.52][i];beam.uniforms.low.value=+(i===1)
 motes.material.color.set(i?0xd4eaff:0xffbe71)
 bloom.strength=[.56,.67,1.02][i];draw()
 }
 resize();mode()
 const canvas=renderer.domElement
 canvas.style.maskImage='radial-gradient(ellipse 54% 54%,black 89%,transparent 100%)'
 host.append(canvas);host.firstElementChild.style.display='none'
 canvas.addEventListener('webglcontextlost',()=>{visible=false;canvas.remove();host.firstElementChild.style.display=''})
 new ResizeObserver(resize).observe(host)
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;draw()}).observe(host)
 window.addEventListener('modechange',mode)
 if(!still)window.addEventListener('pointermove',e=>{mx=e.clientX/innerWidth*2-1;my=e.clientY/innerHeight*2-1})
}
start().catch(e=>console.warn('SVG optics active',e))
