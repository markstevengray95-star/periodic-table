/* Small self-contained WebGL museum renderer. Geometry is illustrative, not Blender specimen data. */
(function(root){
 function create(canvas,M){
 const gl=canvas.getContext('webgl',{alpha:false,antialias:true,preserveDrawingBuffer:false});if(!gl)throw Error('WebGL unavailable');
 const vert='attribute vec3 p;attribute vec3 c;uniform vec3 eye;uniform vec2 angle;uniform float aspect;varying vec3 colour;varying float distanceZ;void main(){vec3 d=p-eye;float sy=sin(angle.x),cy=cos(angle.x),sp=sin(angle.y),cp=cos(angle.y);float x=d.x*cy-d.z*sy;float z=d.x*sy+d.z*cy;float y=d.y*cp-z*sp;float v=z*cp+d.y*sp;gl_Position=vec4(x*1.35/aspect,y*1.35,1.00334*v-.200334,v);colour=c;distanceZ=v;}';
 const frag='precision mediump float;varying vec3 colour;varying float distanceZ;void main(){float fog=clamp((distanceZ-12.0)/50.0,0.0,.72);gl_FragColor=vec4(mix(colour,vec3(.075,.11,.15),fog),1.0);}';
 function shader(type,src){const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));return sh}
 const vs=shader(gl.VERTEX_SHADER,vert),fs=shader(gl.FRAGMENT_SHADER,frag),program=gl.createProgram();gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));gl.deleteShader(vs);gl.deleteShader(fs);gl.useProgram(program);
 const arr=[];const shade=(c,f)=>c.map(v=>Math.min(1,v*f));
 function tri(a,b,c,col){for(const p of [a,b,c])arr.push(...p,...col)}
 function quad(a,b,c,d,col){tri(a,b,c,col);tri(a,c,d,col)}
 function box(x,y,z,w,h,l,col){const a=x-w/2,b=x+w/2,c=y-h/2,d=y+h/2,e=z-l/2,f=z+l/2;const v=[[a,c,e],[b,c,e],[b,d,e],[a,d,e],[a,c,f],[b,c,f],[b,d,f],[a,d,f]];for(const [indices,k] of [[[0,1,2,3],.82],[[4,7,6,5],.91],[[0,3,7,4],.7],[[1,5,6,2],.91],[[3,2,6,7],1.14],[[0,4,5,1],.55]])quad(...indices.map(i=>v[i]),shade(col,k))}
 function gem(x,y,z,r,col){const top=[x,y+r,z],bot=[x,y-r,z],ring=Array.from({length:8},(_,i)=>[x+r*Math.cos(i*Math.PI/4),y,z+r*Math.sin(i*Math.PI/4)]);for(let i=0;i<8;i++){tri(top,ring[i],ring[(i+1)%8],shade(col,.78+(i%4)*.15));tri(bot,ring[(i+1)%8],ring[i],shade(col,.55+(i%4)*.12))}}
 // Continuous gallery with four distinct bays, archways and a central accessible aisle.
 box(0,-.12,24,12,.24,48,[.28,.34,.39]);box(0,4.6,24,12,.2,48,[.15,.21,.27]);
 box(-6,2.25,24,.2,4.5,48,[.25,.31,.37]);box(6,2.25,24,.2,4.5,48,[.28,.33,.39]);box(0,2.25,0,12,4.5,.18,[.19,.26,.31]);box(0,2.25,48,12,4.5,.18,[.22,.28,.34]);
 for(let z=1;z<48;z+=2){for(let x=-5;x<=5;x+=2)box(x,.007,z,1.96,.013,1.96,(x+z)%4===0?[.32,.37,.41]:[.29,.34,.38]);}
 for(let i=0;i<4;i++){const z=i*12;const c=M.zones[i].color;for(const side of [-1,1]){box(side*5.84,2.25,z+6,.13,.14,11.6,c);box(side*5.82,.18,z+6,.17,.20,11.8,[.1,.15,.19]);}
 box(0,4.36,z+6,3.7,.06,.20,[.85,.92,.95]);box(0,.025,z+.8,2.2,.018,.11,c);
 if(i>0){for(const side of [-1,1])box(side*4.75,2.2,z,2.35,4.4,.35,[.20,.27,.33]);box(0,4.05,z,7.1,.70,.35,[.20,.27,.33]);box(0,3.63,z,7.1,.14,.38,c);}
 }
 for(const s of M.stations){const c=M.zones[s.zone].color,x=s.x,z=s.depth;
 box(x,.43,z,1.95,.86,1.72,[.12,.19,.24]);box(x,.92,z,2.12,.14,1.90,[.38,.43,.46]);box(x,.80,z,1.99,.09,1.76,c);
 box(Math.sign(x)*5.79,1.95,z,.08,1.48,2.55,[.10,.16,.22]);box(Math.sign(x)*5.72,2.63,z,.07,.11,2.35,c);
 if(s.shape==='crystal'){gem(x-.34,1.44,z,.44,[.65,.82,.94]);gem(x+.42,1.27,z+.16,.28,[.43,.61,.75]);}
 else if(s.shape==='metal'){box(x,1.12,z,.96,.27,.65,[.75,.48,.25]);box(x+.18,1.34,z,.64,.17,.49,[.85,.64,.33]);}
 else if(s.shape==='vessel'){box(x,1.46,z,.62,1.0,.62,[.30,.53,.58]);box(x,1.13,z,.65,.28,.65,c);box(x,2,z,.72,.13,.72,[.68,.73,.76]);}
 else if(s.shape==='atom'){gem(x,1.52,z,.24,[.82,.32,.37]);for(let i=0;i<8;i++)gem(x+.61*Math.cos(i*Math.PI/4),1.5+.20*Math.sin(i*Math.PI/2),z+.61*Math.sin(i*Math.PI/4),.09,c);}
 else if(s.shape==='chart'){for(let i=0;i<5;i++){let h=.20+i*.16;box(x-.68+i*.34,1+h/2,z,.23,h,.43,c);}}
 else{for(let i=0;i<3;i++)for(let j=0;j<3;j++)box(x-.48+i*.48,1.2+j*.32,z,.39,.27,.19,shade(c,.7+.13*i+.08*j));}
 }
 const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(arr),gl.STATIC_DRAW);
 for(const [name,offset] of [['p',0],['c',12]]){const loc=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,3,gl.FLOAT,false,24,offset);}
 const eye=gl.getUniformLocation(program,'eye'),angle=gl.getUniformLocation(program,'angle'),aspect=gl.getUniformLocation(program,'aspect');
 gl.enable(gl.DEPTH_TEST);gl.clearColor(.075,.11,.15,1);
 function draw(cam){const rect=canvas.getBoundingClientRect();if(!rect.width||!rect.height)return;const d=Math.min(window.devicePixelRatio||1,1.5),w=Math.max(1,Math.round(rect.width*d)),h=Math.max(1,Math.round(rect.height*d));if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniform3f(eye,cam.x,1.65,cam.z);gl.uniform2f(angle,cam.yaw,cam.pitch);gl.uniform1f(aspect,w/h);gl.drawArrays(gl.TRIANGLES,0,arr.length/6);}
 function project(cam,x,y,z){const dX=x-cam.x,dY=y-1.65,dZ=z-cam.z,sy=Math.sin(cam.yaw),cy=Math.cos(cam.yaw),sp=Math.sin(cam.pitch),cp=Math.cos(cam.pitch),a=dX*cy-dZ*sy,b=dX*sy+dZ*cy,up=dY*cp-b*sp,depth=b*cp+dY*sp;if(depth<.3||depth>15)return null;const r=canvas.getBoundingClientRect(),u=.5+a*1.35/depth/(r.width/r.height)/2,v=.5-up*1.35/depth/2;return u>.06&&u<.94&&v>.05&&v<.95?{x:u*100,y:v*100,depth}:null;}
 return {draw,project,destroy(){gl.deleteBuffer(buffer);gl.deleteProgram(program);}};
 }
 root.ElementMuseumRenderer={create};
})(globalThis);
