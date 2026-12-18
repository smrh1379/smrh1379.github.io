// The three Blender studies, rebuilt from their plate dimensions and centerlines.
// Right-handed coordinates, Z up. The orthographic camera looks along +Y.
(() => {
  const {sin, cos, PI, hypot} = Math;
  const unit = v => v.map(x => x / hypot(...v));
  const subtract = (a, b) => a.map((x,i) => x - b[i]);
  const cross = ([x,y,z], [u,v,w]) => [y*w-z*v,z*u-x*w,x*v-y*u];
  const rx = a => ([x,y,z]) => [x, y*cos(a)-z*sin(a), y*sin(a)+z*cos(a)];
  const ry = a => ([x,y,z]) => [x*cos(a)+z*sin(a), y, z*cos(a)-x*sin(a)];
  const rz = a => ([x,y,z]) => [x*cos(a)-y*sin(a), x*sin(a)+y*cos(a), z];
  const towerBasis = v => ry(.02)(rx(.39)(v));
  const axes = [[1,0,0],[0,1,0],[0,0,1]];

  function makeStudy(name) {
    const tower = name === "tower";
    const knot = name === "knot";
    const count = tower ? 32 : knot ? 268 : 184;
    const step = 2*PI/count;
    const path = knot
      ? t => ry(-.43)(rx(-.12)([.68*(sin(t)+2*sin(2*t)), -1.06*sin(3*t), .68*(cos(t)-2*cos(2*t))]))
      : t => ry(-.65)(rx(.26)([2.02*cos(t), sin(2*t+.6), 1.39*sin(t)]));
    const plates = [];
    const lo = [Infinity,Infinity,Infinity], hi = lo.map(x => -x);
    for (let i=0; i<count; i++) {
      let center, basis, half, gold;
      if (tower) {
        center = towerBasis([0,0,(i-15.5)*.134]);
        basis = [axes[2],axes[0],axes[1]].map(v => towerBasis(rz(-.31+.09*i)(v)));
        half = [.0425,1.575,1.575];
        gold = i>=12 && i<=17;
      } else {
        const t = i*step;
        center = path(t);
        const tangent = unit(subtract(path(t+.0001),path(t-.0001)));
        const side = unit(cross(tangent,[0,-1,0]));
        const normal = cross(tangent,side);
        const twist = knot ? 1.5*t+.24 : t+.14;
        const radial = a => side.map((s,k) => s*cos(a)+normal[k]*sin(a));
        basis = [tangent,radial(twist),radial(twist+PI/2)];
        half = [.305*hypot(...subtract(path(t+step),center)),.63,.565];
        gold = i%92 < 23;
      }
      // A separate brass edge on every fourth graphite fin.
      const metal = gold ? 1 : !tower && i%4===0 ? 2 : 0;
      const exposed = tower && i===count-1 ? 1 : 0;
      plates.push(...center,...basis.flat(),...half,metal,exposed);
      for (let k=0; k<3; k++) {
        const reach = basis.reduce((sum,v,j)=>sum+Math.abs(v[k])*half[j],0);
        lo[k] = Math.min(lo[k],center[k]-reach);
        hi[k] = Math.max(hi[k],center[k]+reach);
      }
    }
    const pivot = lo.map((v,i)=>(v+hi[i])/2);
    const extent = Math.max(hi[0]-lo[0],hi[2]-lo[2]) * (tower ? .558 : .575);
    return {name, count, seconds:0, plates:new Float32Array(plates), pivot, extent, bevel:tower ? .023 : .013};
  }

  // A single rounded box is instanced for each study. Four bevel arcs connect
  // the flat faces. Sign vectors let the vertex shader vary the plate thickness.
  function plateMesh() {
    const vertices = [], indices = [];
    const steps = 3;
    const perimeter = 4*(steps+1);
    for (const end of [-1,1]) {
      for (let j=0; j<=steps; j++) {
        const angle = (end < 0 ? j-steps : j)*PI/(2*steps);
        for (let corner=0; corner<4; corner++) {
          const u = corner===0 || corner===3 ? 1 : -1;
          const v = corner<2 ? 1 : -1;
          for (let k=0;k<=steps;k++) {
            const a = (corner+k/steps)*PI/2;
            const i=vertices.length/6;
            vertices.push(end,u,v, sin(angle),cos(angle)*cos(a),cos(angle)*sin(a));
            if (i>=perimeter) {
              const n=(i+1)%perimeter===0 ? i+1-perimeter : i+1;
              indices.push(i-perimeter,n-perimeter,i, i,n-perimeter,n);
            }
          }
        }
      }
    }
    const last = vertices.length/6-perimeter;
    for (let i=1;i<perimeter-1;i++) {
      indices.push(0,i+1,i, last,last+i,last+i+1);
    }
    return {vertices:new Float32Array(vertices), indices:new Uint16Array(indices)};
  }
  const vertex = `#version 300 es
    layout(location=0) in vec3 corner;
    layout(location=1) in vec3 rounded;
    layout(location=2) in vec3 center;
    layout(location=3) in mat3 basis;
    layout(location=6) in vec3 halfSize;
    layout(location=7) in vec2 finish;
    uniform mat3 turn;
    uniform vec3 pivot;
    uniform float extent;
    uniform float bevel;
    out vec3 normal;
    out vec3 position;
    out vec3 local;
    out vec3 localNormal;
    flat out vec3 size;
    flat out vec2 material;
    void main() {
      local = corner*(halfSize-bevel) + rounded*bevel;
      position = turn*(center + basis*local - pivot)/extent;
      normal = turn*basis*rounded;
      localNormal = rounded;
      material = finish;
      size = halfSize;
      gl_Position = vec4(position.x,position.z,position.y*.6,1.);
    }`;

  const fragment = `#version 300 es
    precision highp float;
    in vec3 normal;
    in vec3 position;
    in vec3 local;
    in vec3 localNormal;
    flat in vec3 size;
    flat in vec2 material;
    out vec4 color;

    // Studio lights stay fixed as the metal surfaces move through them.
    float panel(vec3 r, vec3 lamp, vec2 width) {
      float distanceScale = material.y==1. ? 2.65 : 1.28;
      vec3 l = normalize(lamp-position*distanceScale);
      vec3 along = normalize(cross(l,vec3(0.,0.,1.)));
      vec2 p = vec2(dot(r,along),dot(r,cross(along,l)))/width;
      float d = dot(p,p);
      return smoothstep(.05,.7,dot(r,l))/(1.+d*d);
    }
    void main() {
      vec3 n = normalize(normal);
      vec3 view = vec3(0.,-1.,0.);
      vec3 r = reflect(-view,n);
      float grazing = pow(1.-max(0.,dot(n,view)),4.);
      float edge = abs(normalize(localNormal).x);
      bool brass = material.x==1. || (material.x==2. && edge>.06 && edge<.997);
      vec3 tint = brass ? vec3(.93,.42,.135) : vec3(.084,.084,.087);
      vec3 env = vec3(.063,.061,.057)+.09*max(n.z,0.);
      env += vec3(1.,.97,.93)*8.0*panel(r,vec3(-4.,-3.,6.),vec2(.5,.225));
      env += vec3(1.,.84,.65)*13.*panel(r,vec3(2.,2.5,3.6),vec2(.52,.2));
      env += vec3(1.,.82,.61)*5.5*panel(r,vec3(5.,-2.,0.),vec2(.15,.51));
      env += vec3(.82,.9,1.)*9.*panel(r,vec3(-5.,1.,-1.),vec2(.29,.53));
      env += vec3(1.,.65,.38)*4.*panel(r,vec3(.5,-4.,-4.),vec2(.44,.145));

      // Between fins, the opening to the studio narrows rapidly with depth.
      vec2 inset = size.yz-abs(local.yz);
      float gap = min(inset.x,inset.y)/size.x;
      float open = 1.-smoothstep(.16,.99,edge);
      float occlusion = mix(.004+.3/(1.+gap*gap*3.),1.,open);
      if (material.y==1. && localNormal.x>.0) occlusion=.9;
      float rim = smoothstep(.0,.4,edge)*(1.-smoothstep(.72,1.,edge));
      float falloff = smoothstep(-.54,.28,-position.y+.22*position.z);
      vec3 radiance = env * mix(tint,vec3(1.),grazing*.18) * occlusion;
      radiance *= (.075+.32*falloff)*(1.+rim*1.2);
      // Gentle highlight rolloff and a warm shadow floor.
      vec3 mapped = (radiance*(2.51*radiance+.03))/(radiance*(2.43*radiance+.59)+.14);
      color = vec4(pow(clamp(mapped,0.,1.),vec3(.4545)),1.);
    }`;

  function programFor(gl) {
    const program = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader,source);
      gl.compileShader(shader);
      gl.attachShader(program,shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    return program;
  }
  function orientation(name, seconds, tiltX, tiltY) {
    // Apply pointer tilt in camera space so right and down stay consistent
    // regardless of which way each sculpture is turning.
    const lean = v => rz(tiltX)(rx(tiltY)(v));
    if (name==="tower") {
      // Spin around the stack's tilted spine, not the screen vertical.
      return axes.map(v => towerBasis(rz(seconds*.083)(rx(-.39)(ry(-.02)(v))))).flatMap(lean);
    }
    const direction = name==="knot" ? -1 : 1;
    const yaw = direction*.36*sin(seconds*.21);
    const roll = direction*.13*sin(seconds*.26);
    return axes.map(v => ry(roll)(rz(yaw)(rx(.10*sin(seconds*.33))(v)))).flatMap(lean);
  }

  function setup(host, images, onLost) {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2", {alpha:true,antialias:true,powerPreference:"low-power"});
    if (!gl) return;
    const program = programFor(gl);
    const {vertices,indices} = plateMesh();
    function buffer(type, data) {
      gl.bindBuffer(type,gl.createBuffer());
      gl.bufferData(type,data,gl.STATIC_DRAW);
    }
    function attribute(slot, count, stride, offset, instanced) {
      gl.enableVertexAttribArray(slot);
      gl.vertexAttribPointer(slot,count,gl.FLOAT,false,stride*4,offset*4);
      gl.vertexAttribDivisor(slot,instanced ? 1 : 0);
    }
    buffer(gl.ELEMENT_ARRAY_BUFFER,indices);
    buffer(gl.ARRAY_BUFFER,vertices);
    attribute(0,3,6,0,false);
    attribute(1,3,6,3,false);
    const studies = images.map(img=>makeStudy(img.dataset.form));
    const location = key => gl.getUniformLocation(program,key);
    const turn = location("turn");
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.CULL_FACE);
    gl.clearColor(0,0,0,0);
    const outgoing = document.createElement("canvas");
    for (const layer of [outgoing,canvas]) layer.setAttribute("aria-hidden","true");
    host.append(outgoing,canvas);
    const snapshot = outgoing.getContext("2d");
    let active, raf, lastTime, running = false;
    let resolution = 1.8, slowFrames = 0;

    const hero = host.closest(".hero");
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let tiltX = 0, tiltY = 0, targetX = 0, targetY = 0;

    function followPointer(event) {
      if (!running || event.pointerType !== "mouse" || reduced.matches) return;
      const box = canvas.getBoundingClientRect();
      const radius = Math.min(box.width, box.height) / 2;
      if (!radius) return;
      const x = (event.clientX - box.left - box.width / 2) / radius;
      const y = (event.clientY - box.top - box.height / 2) / radius;
      // Soft limits keep the tilt subtle even over the text side of the hero.
      targetX = .14 * Math.tanh(x);
      targetY = .11 * Math.tanh(y);
    }
    function centerPointer() {
      targetX = targetY = 0;
    }
    hero.addEventListener("pointermove", followPointer);
    hero.addEventListener("pointerleave", centerPointer);
    hero.addEventListener("pointercancel", centerPointer);
    window.addEventListener("blur", centerPointer);

    function draw() {
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniformMatrix3fv(turn,false,orientation(active.name,active.seconds,tiltX,tiltY));
      gl.drawElementsInstanced(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0,active.count);
    }

    function tick(now) {
      if (lastTime === undefined || now-lastTime >= 1000/60-1) {
        if (lastTime !== undefined) {
          const delta = now-lastTime;
          const dt = Math.min(delta,160);
          active.seconds += dt/1000;
          const ease = 1 - Math.exp(-dt / 165);
          tiltX += (targetX - tiltX) * ease;
          tiltY += (targetY - tiltY) * ease;
          // Trade extra antialiasing for motion smoothness on slower devices.
          slowFrames = delta>46 ? slowFrames+1 : Math.max(0,slowFrames-1);
          if (slowFrames>=20 && resolution>1) {
            resolution = Math.max(1,resolution-.4);
            slowFrames = 0;
            resize();
          }
        }
        lastTime = now;
        draw();
      }
      raf = requestAnimationFrame(tick);
    }

    function resize() {
      const size = Math.min(1120, Math.round(resolution * Math.min(canvas.clientWidth,canvas.clientHeight)));
      if (!size || canvas.width===size && canvas.height===size) return;
      canvas.width = canvas.height = size;
      gl.viewport(0,0,size,size);
      if (active) draw();
    }

    function show(index, animate) {
      if (gl.isContextLost() || studies[index]===active) return;
      resize();
      if (active && animate && snapshot) {
        // Copy once on a slide change. Only the incoming model needs a GPU draw loop.
        outgoing.width = outgoing.height = canvas.width;
        draw();
        snapshot.drawImage(canvas,0,0);
        outgoing.hidden = false;
        outgoing.animate([{opacity:1},{opacity:0}],{duration:800,fill:"forwards"});
        canvas.animate([{opacity:0},{opacity:1}],{duration:800});
      } else outgoing.hidden = true;
      active = studies[index];
      if (!active.buffer) {
        active.buffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER,active.buffer);
        gl.bufferData(gl.ARRAY_BUFFER,active.plates,gl.STATIC_DRAW);
      } else gl.bindBuffer(gl.ARRAY_BUFFER,active.buffer);
      for (let i=0;i<5;i++) attribute(2+i,3,17,i*3,true);
      attribute(7,2,17,15,true);
      gl.uniform3fv(location("pivot"),active.pivot);
      gl.uniform1f(location("extent"),active.extent);
      gl.uniform1f(location("bevel"),active.bevel);
      draw();
      host.classList.add("rendering");
    }

    function play(value) {
      if (gl.isContextLost()) value = false;
      if (value===running) return;
      running = value;
      if (!running) centerPointer();
      cancelAnimationFrame(raf);
      lastTime = undefined;
      if (running) raf = requestAnimationFrame(tick);
    }
    const observer = new ResizeObserver(resize);
    observer.observe(host);
    canvas.addEventListener("webglcontextlost", () => {
      play(false);
      observer.disconnect();
      hero.removeEventListener("pointermove", followPointer);
      hero.removeEventListener("pointerleave", centerPointer);
      hero.removeEventListener("pointercancel", centerPointer);
      window.removeEventListener("blur", centerPointer);
      host.classList.remove("rendering");
      onLost();
      canvas.remove();
      outgoing.remove();
    }, {once:true});
    return {show,play};
  }

  window.createSculptures = setup;
})();
