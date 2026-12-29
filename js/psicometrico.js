(() => {
  const $ = id => document.getElementById(id);
  const letras = ["A", "B", "C", "D", "E"];
  const formas = ["circle", "triangle", "square", "diamond", "pentagon", "hexagon"];
  const forms = formas;
  const colores = ["#17251e", "#ffffff", "#8b9890"];
  let banco = [], indice = 0, buenas = 0, malas = 0, resueltas = new Set(), intentosPregunta = 0;

  function figura(shape, fill, rotation=0, size=1, count=1) { return {shape, fill, rotation, size, count}; }
  function crearBanco() {
    const preguntas = [];
    for (let i=0; i<100; i++) {
      const familia = i % 5, nivel = Math.floor(i/5), base = nivel % formas.length;
      let secuencia=[], correcta;
      if (familia===0) { // La forma avanza en un ciclo.
        secuencia=[0,1,2].map(k=>figura(formas[(base+k)%6], colores[0], 0, 1, 1));
        correcta=figura(formas[(base+3)%6], colores[0]);
      } else if (familia===1) { // Rotación progresiva.
        const rot=(nivel%4)*15;
        secuencia=[0,1,2].map(k=>figura("triangle",colores[0],rot+k*90));
        correcta=figura("triangle",colores[0],rot+270);
      } else if (familia===2) { // Alternancia de relleno.
        const shape=forms[base];
        secuencia=[0,1,2].map(k=>figura(shape,k%2===0?colores[0]:colores[1]));
        correcta=figura(shape,colores[0]);
      } else if (familia===3) { // Aumenta el número de elementos.
        const shape=forms[base];
        secuencia=[1,2,3].map(n=>figura(shape,colores[0],0,0.75,n));
        correcta=figura(shape,colores[0],0,0.75,4);
      } else { // Tamaño creciente.
        const shape=forms[base];
        secuencia=[0.45,0.65,0.85].map(s=>figura(shape,colores[0],0,s));
        correcta=figura(shape,colores[0],0,1);
      }
      const distractores = [
        figura(formas[(base+1)%6],colores[0],45,0.75,2),
        figura(correcta.shape,colores[1],(correcta.rotation+90)%360,0.7,Math.max(1,correcta.count-1)),
        figura(formas[(base+3)%6],colores[2],180,0.9,2),
        figura(correcta.shape,colores[0],(correcta.rotation+180)%360,0.55,Math.min(5,correcta.count+1))
      ];
      // Garantiza cinco alternativas visualmente diferenciadas.
      const opciones=[correcta,...distractores];
      const rotacion=(i*3+familia)%5;
      const mezcladas=opciones.map((x,j)=>({fig:x,ok:j===0}));
      const orden=mezcladas.slice(rotacion).concat(mezcladas.slice(0,rotacion));
      preguntas.push({familia,secuencia,opciones:orden,correcta:orden.findIndex(x=>x.ok),
        enunciado: ["¿Qué figura continúa la secuencia?","Identifica la figura que completa el patrón.","Observa el cambio y elige la siguiente figura.","¿Cuál alternativa continúa la serie?","Reconoce la regla y selecciona la figura siguiente?"][familia]});
    }
    return preguntas;
  }

  function svgFigura(f, width=110, height=90) {
    const cx=width/2, cy=height/2, gap=width/(Math.max(1,f.count)+1), unit=Math.min(width,height)*0.29*f.size;
    let items="";
    for(let n=0;n<f.count;n++) {
      const x=f.count===1?cx:gap*(n+1), y=cy;
      let shape="";
      if(f.shape==="circle") shape=`<circle cx="0" cy="0" r="${unit*.72}"/>`;
      else if(f.shape==="square") shape=`<rect x="${-unit*.65}" y="${-unit*.65}" width="${unit*1.3}" height="${unit*1.3}"/>`;
      else if(f.shape==="diamond") shape=`<polygon points="0,${-unit} ${unit*.75},0 0,${unit} ${-unit*.75},0"/>`;
      else { const sides=f.shape==="triangle"?3:f.shape==="pentagon"?5:6; const pts=Array.from({length:sides},(_,k)=>{const a=(k*2*Math.PI/sides)-Math.PI/2;return `${Math.cos(a)*unit},${Math.sin(a)*unit}`}).join(" "); shape=`<polygon points="${pts}"/>`; }
      const fill=f.fill==="#ffffff"?"white":f.fill;
      items+=`<g transform="translate(${x} ${y}) rotate(${f.rotation||0})" fill="${fill}" stroke="#17251e" stroke-width="2.2" stroke-linejoin="round">${shape}</g>`;
    }
    return `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Figura geométrica">${items}</svg>`;
  }
  function svgSecuencia(p) {
    const width=600,height=150,cell=130,start=12; let out=`<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Secuencia de figuras geométricas">`;
    p.secuencia.forEach((f,i)=>{out+=`<g transform="translate(${start+i*145} 22)">${svgFigura(f,120,95).replace('<svg viewBox="0 0 120 95" role="img" aria-label="Figura geométrica">','').replace('</svg>','')}</g>`; if(i<2)out+=`<text x="${start+125+i*145}" y="77" font-size="24" fill="#68756e">›</text>`;});
    out+=`<rect x="447" y="28" width="112" height="88" rx="10" fill="#fff" stroke="#0b3d2e" stroke-width="2" stroke-dasharray="6 4"/><text x="503" y="84" text-anchor="middle" font-size="42" font-weight="bold" fill="#0b3d2e">?</text></svg>`;
    return out;
  }
  function mostrar() {
    const p=banco[indice]; intentosPregunta=0;
    $("nroPsico").textContent=indice+1; $("buenasPsico").textContent=buenas; $("malasPsico").textContent=malas;
    $("progresoPsico").style.width=((indice+1)/100*100)+"%";
    $("enunciadoPsico").textContent=p.enunciado; $("figuraPregunta").innerHTML=svgSecuencia(p);
    $("mensajePsico").className="mensaje oculto"; $("mensajePsico").textContent="";
    const cont=$("opcionesPsico"); cont.innerHTML="";
    p.opciones.forEach((op,j)=>{const b=document.createElement("button");b.type="button";b.className="opcion-psico";b.innerHTML=`<span class="letra">${letras[j]}</span>${svgFigura(op.fig)}`;b.addEventListener("click",()=>seleccionar(j,b));if(resueltas.has(indice)){b.disabled=true;if(j===p.correcta)b.classList.add("correcta");}cont.appendChild(b);});
    if(resueltas.has(indice)){const msg=$("mensajePsico");msg.textContent=`Pregunta resuelta. La respuesta correcta es ${letras[p.correcta]}.`;msg.className="mensaje ok";}
    $("btnAnteriorPsico").disabled=indice===0; $("btnSiguientePsico").disabled=!resueltas.has(indice);
  }
  function seleccionar(j,boton) {
    if(resueltas.has(indice)) return;
    const p=banco[indice], msg=$("mensajePsico");
    if(j===p.correcta) {
      buenas++; resueltas.add(indice); boton.classList.add("correcta");
      msg.textContent="¡Correcto! Has encontrado la figura que continúa el patrón."; msg.className="mensaje ok";
      $("buenasPsico").textContent=buenas; $("btnSiguientePsico").disabled=false;
      document.querySelectorAll(".opcion-psico").forEach(x=>x.disabled=true);
    } else {
      malas++; intentosPregunta++; boton.classList.add("incorrecta"); boton.disabled=true;
      msg.textContent=`No es correcto. Puedes intentarlo nuevamente; busca otra alternativa. (Intento incorrecto: ${intentosPregunta})`;
      msg.className="mensaje error"; $("malasPsico").textContent=malas;
    }
  }
  function siguiente(){if(!resueltas.has(indice))return;if(indice<99){indice++;mostrar();}else finalizar();}
  function anterior(){if(indice>0){indice--;mostrar();}}
  function finalizar(){
    $("examenPsico").classList.add("oculto");$("resultadoPsico").classList.remove("oculto");
    const porcentaje=Math.round(buenas/100*100);$("porcentajePsico").textContent=porcentaje+"%";
    $("totalBuenasPsico").textContent=buenas;$("totalIntentosPsico").textContent=malas;
    $("resumenPsico").textContent=`Resolviste correctamente ${buenas} de 100 preguntas. Registraste ${malas} intentos incorrectos.`;
  }
  function iniciar(){banco=crearBanco();indice=0;buenas=0;malas=0;resueltas=new Set();$("inicioPsico").classList.add("oculto");$("resultadoPsico").classList.add("oculto");$("examenPsico").classList.remove("oculto");mostrar();}
  $("btnIniciarPsico").addEventListener("click",iniciar);$("btnSiguientePsico").addEventListener("click",siguiente);$("btnAnteriorPsico").addEventListener("click",anterior);$("btnTerminarPsico").addEventListener("click",finalizar);$("btnReiniciarPsico").addEventListener("click",()=>{$("inicioPsico").classList.remove("oculto");$("resultadoPsico").classList.add("oculto");});
})();
