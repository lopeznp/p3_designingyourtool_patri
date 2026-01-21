let hilosVerticales = [];
let hilosHorizontales = [];
let historial = [];
let historialRehacer = [];

// Base
let inputWidth, inputHeight, btnResize, inputBgColor;
let btnGenerate;
let checkLockLines, checkLockColors, checkLockBg;

// Verticales
let vCheckShow, vCheckEdit;
let vColor, vDensity, vStroke, vAlpha;
let btnResewV;

// Horizontales
let hCheckShow, hCheckEdit;
let hColor, hDensity, hStroke, hAlpha;
let btnResewH;

// Temas y Exportar
let selectTheme;
let inputName, btnSave;


// --- CONFIGURACIÓN DE LOS TEMAS (PRESETS) ---
const TEMAS = {
  "classic": {
    bg: "#40E0D0",       
    v: { color: "#FFFF00", density: 24, stroke: 6, alpha: 220, structure: "paired" }, 
    h: { color: "#FF1493", density: 10, stroke: 35, alpha: 200, structure: "random" }
  },
  "punk": {
    bg: "#fcee0a", 
    v: { color: "#ff00de", density: 25, stroke: 5, alpha: 220, structure: "random" }, 
    h: { color: "#000000", density: 10, stroke: 50, alpha: 200, structure: "random" }
  },
  "grayscale": {
    bg: "#e0e0e0", 
    v: { color: "#000000", density: 20, stroke: 10, alpha: 150, structure: "random" }, 
    h: { color: "#555555", density: 30, stroke: 2, alpha: 200, structure: "random" }
  },
  "pastel": {
    bg: "#ffebf0", 
    v: { color: "#87ceeb", density: 8, stroke: 60, alpha: 100, structure: "random" }, 
    h: { color: "#dda0dd", density: 8, stroke: 60, alpha: 100, structure: "random" }
  }
};


// ==========================================
// 2. SETUP (INICIALIZACIÓN)
// ==========================================
function setup() {
  // Configuración del Lienzo
  inputWidth = select('#canvasWidth');
  inputHeight = select('#canvasHeight');
  let w = parseInt(inputWidth.value());
  let h = parseInt(inputHeight.value());
  let canvas = createCanvas(w, h);
  canvas.parent('canvasWrapper');

  btnResize = select('#btnResize');
  btnResize.mousePressed(cambiarTamanoLienzo);

  // --- VERTICALES ---
  vCheckShow = select('#checkVertical');
  vCheckEdit = select('#vEdit');
  vColor = select('#vColor');
  vDensity = select('#vDensity');
  vStroke = select('#vStroke');
  vAlpha = select('#vAlpha');
  btnResewV = select('#btnResewV');
  btnResewV.mousePressed(recoserVerticales);

  // --- HORIZONTALES ---
  hCheckShow = select('#checkHorizontal');
  hCheckEdit = select('#hEdit');
  hColor = select('#hColor');
  hDensity = select('#hDensity');
  hStroke = select('#hStroke');
  hAlpha = select('#hAlpha');
  btnResewH = select('#btnResewH');
  btnResewH.mousePressed(recoserHorizontales);

  // --- BASE ---
  inputBgColor = select('#bgColor');
  btnGenerate = select('#btnGenerate');
  checkLockLines = select('#lockStructure');
  checkLockColors = select('#lockColors');
  checkLockBg = select('#lockBg'); 

  btnGenerate.mousePressed(generarTartanCompleto);

  vDensity.changed(regenerarSoloVerticales);
  hDensity.changed(regenerarSoloHorizontales);

  // --- TEMAS ---
  selectTheme = select('#themeSelector');
  selectTheme.changed(aplicarTemaSeleccionado);

  // --- EXPORTAR ---
  inputName = select('#designName');
  btnSave = select('#btnSave');
  btnSave.mousePressed(guardarImagen);

  // Generar primer diseño al inicio
  generarTartanCompleto(); 
}


// ==========================================
// 3. DRAW (DIBUJO EN BUCLE)
// ==========================================
function draw() {
  background(inputBgColor.value());

  // 1. Gestión de interacción (Cursor y movimiento)
  gestionarInteraccion();

  // 2. Dibujar Verticales
  if (vCheckShow.checked()) {
    let c = color(vColor.value());
    c.setAlpha(vAlpha.value());
    stroke(c);
    strokeWeight(vStroke.value());
    for (let x of hilosVerticales) line(x, 0, x, height);
  }

  // 3. Dibujar Horizontales
  if (hCheckShow.checked()) {
    let c = color(hColor.value());
    c.setAlpha(hAlpha.value());
    stroke(c);
    strokeWeight(hStroke.value());
    for (let y of hilosHorizontales) line(0, y, width, y);
  }

  // 4. Efecto de ruido/textura
  dibujarRuido();
}


// ==========================================
// 4. LÓGICA DE TEMAS
// ==========================================
function aplicarTemaSeleccionado() {
  let nombreTema = selectTheme.value();
  
  if (TEMAS[nombreTema]) {
    guardarEstado();
    let t = TEMAS[nombreTema];

    inputBgColor.value(t.bg);
    vColor.value(t.v.color);
    vDensity.value(t.v.density);
    vStroke.value(t.v.stroke);
    vAlpha.value(t.v.alpha);
    hColor.value(t.h.color);
    hDensity.value(t.h.density);
    hStroke.value(t.h.stroke);
    hAlpha.value(t.h.alpha);

    // Generar Verticales (con soporte para pares)
    hilosVerticales = [];
    if (t.v.structure === "paired") {
       let numPares = floor(t.v.density / 2);
       for (let i = 0; i < numPares; i++) {
         let xBase = random(20, width - 20);
         let gap = t.v.stroke * 2.5 + 2; 
         hilosVerticales.push(xBase);
         hilosVerticales.push(xBase + gap);
       }
    } else {
       let cantV = t.v.density;
       for (let i = 0; i < cantV; i++) hilosVerticales.push(random(0, width));
    }

    // Generar Horizontales
    hilosHorizontales = [];
    if (t.h.structure === "paired") {
       let numPares = floor(t.h.density / 2);
       for (let i = 0; i < numPares; i++) {
         let yBase = random(20, height - 20);
         let gap = t.h.stroke * 2.5 + 2;
         hilosHorizontales.push(yBase);
         hilosHorizontales.push(yBase + gap);
       }
    } else {
       let cantH = t.h.density;
       for (let i = 0; i < cantH; i++) hilosHorizontales.push(random(0, height));
    }
  }
}


// ==========================================
// 5. LÓGICA DE GENERACIÓN (ALGORITMOS)
// ==========================================

function generarTartanCompleto() {
  guardarEstado(); 

  // Aleatorizar estructura
  if (!checkLockLines.checked()) {
    vDensity.value(floor(random(2, 40)));
    hDensity.value(floor(random(2, 40)));
    vStroke.value(floor(random(1, 60)));
    hStroke.value(floor(random(1, 60)));
    regenerarSoloVerticales();
    regenerarSoloHorizontales();
  }

  // Aleatorizar colores
  if (!checkLockColors.checked()) {
    vColor.value('#' + floor(random(16777215)).toString(16).padStart(6, '0'));
    hColor.value('#' + floor(random(16777215)).toString(16).padStart(6, '0'));
    vAlpha.value(floor(random(50, 255)));
    hAlpha.value(floor(random(50, 255)));
  }

  // Aleatorizar fondo
  if (!checkLockBg.checked()) {
    inputBgColor.value('#' + floor(random(16777215)).toString(16).padStart(6, '0'));
  }
}

function regenerarSoloVerticales() {
  hilosVerticales = [];
  let cant = vDensity.value();
  for (let i = 0; i < cant; i++) hilosVerticales.push(random(0, width));
}

function regenerarSoloHorizontales() {
  hilosHorizontales = [];
  let cant = hDensity.value();
  for (let i = 0; i < cant; i++) hilosHorizontales.push(random(0, height));
}

function recoserVerticales() {
  guardarEstado(); 
  vDensity.value(floor(random(2, 40)));
  vStroke.value(floor(random(1, 60)));
  vAlpha.value(floor(random(50, 255)));
  vColor.value('#' + floor(random(16777215)).toString(16).padStart(6, '0'));
  regenerarSoloVerticales();
}

function recoserHorizontales() {
  guardarEstado(); 
  hDensity.value(floor(random(2, 40)));
  hStroke.value(floor(random(1, 60)));
  hAlpha.value(floor(random(50, 255)));
  hColor.value('#' + floor(random(16777215)).toString(16).padStart(6, '0'));
  regenerarSoloHorizontales();
}


// ==========================================
// 6. INTERACCIÓN (CURSOR + MOUSE)
// ==========================================
function gestionarInteraccion() {
  if (mouseX < 0 || mouseX > width || mouseY < 0 || mouseY > height) {
    cursor(ARROW);
    return;
  }

  let sobreLinea = false;

  // Lógica Vertical
  if (vCheckEdit.checked()) {
    for (let i = 0; i < hilosVerticales.length; i++) {
      if (abs(mouseX - hilosVerticales[i]) < 20) {
        sobreLinea = true;
        if (mouseIsPressed) hilosVerticales[i] = mouseX;
        break; 
      }
    }
  }

  // Lógica Horizontal
  if (hCheckEdit.checked()) {
    for (let i = 0; i < hilosHorizontales.length; i++) {
      if (abs(mouseY - hilosHorizontales[i]) < 20) {
        sobreLinea = true;
        if (mouseIsPressed) hilosHorizontales[i] = mouseY;
        break;
      }
    }
  }

  // Cambio de cursor
  let editando = vCheckEdit.checked() || hCheckEdit.checked();
  if (editando && sobreLinea) {
    cursor(HAND);
  } else {
    cursor(ARROW);
  }
}

function mousePressed() {
  let dentro = mouseX > 0 && mouseX < width && mouseY > 0 && mouseY < height;
  if ((vCheckEdit.checked() || hCheckEdit.checked()) && dentro) guardarEstado();
}


// ==========================================
// 7. EFECTOS VISUALES
// ==========================================
function dibujarRuido() {
  loadPixels();
  noStroke();
  fill(0, 0, 0, 15);
  
  for (let i = 0; i < 500; i++) { 
    let x = random(width);
    let y = random(height);
    circle(x, y, 1);
  }
}


// ==========================================
// 8. ÚTILES
// ==========================================

function cambiarTamanoLienzo() {
  // Redimensiona sin borrar el dibujo
  resizeCanvas(parseInt(inputWidth.value()), parseInt(inputHeight.value()));
}

function guardarImagen() {
  let nombreBase = inputName.value();
  if (nombreBase === "") nombreBase = "RandomTartan";
  
  // Generar timestamp
  let d = new Date();
  let fecha = d.getFullYear() + "-" + (d.getMonth()+1) + "-" + d.getDate();
  let hora = d.getHours() + "-" + d.getMinutes();
  
  let nombreFinal = nombreBase + "_" + fecha + "_" + hora;
  saveCanvas(nombreFinal, 'jpg');
}


// ==========================================
// 9. HISTORIAL (UNDO/REDO)
// ==========================================
function guardarEstado() {
  historial.push({ v: [...hilosVerticales], h: [...hilosHorizontales] });
  if (historial.length > 50) historial.shift();
  historialRehacer = [];
}

function deshacer() {
  if (historial.length > 0) {
    historialRehacer.push({ v: [...hilosVerticales], h: [...hilosHorizontales] });
    let ant = historial.pop();
    hilosVerticales = ant.v;
    hilosHorizontales = ant.h;
  }
}

function rehacer() {
  if (historialRehacer.length > 0) {
    historial.push({ v: [...hilosVerticales], h: [...hilosHorizontales] });
    let fut = historialRehacer.pop();
    hilosVerticales = fut.v;
    hilosHorizontales = fut.h;
  }
}

function keyPressed() {
  if (keyIsDown(CONTROL) || keyIsDown(COMMAND)) {
    if (key === 'Z' || key === 'y' || key === 'Y') rehacer();
    else if (key === 'z') deshacer();
  }
}