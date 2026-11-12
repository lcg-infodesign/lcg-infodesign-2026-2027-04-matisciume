let myTable;

//colori dei continenti
let continenti = ["Africa", "Asia", "Europe", "North America", "South America", "Oceania"];
let nomiItaliani = ["Africa", "Asia", "Europa", "Nord America", "Sud America", "Oceania"];
let colori = ["#E07A1F", "#D1495B", "#7B4FC9", "#2F6FDE", "#2E9E5B", "#ef17b9"];

//prendo fiume più lungo del dataset per comparare
let maxLunghezza = 0;
let nomeFiumePiuLungo = "";

//riga del fiume cliccato
let rigaFiume = -1;

async function setup() {
  //carico i dati
  myTable = await loadTable("assets/rivers_world - Data.csv", ",", "header")

  createCanvas(windowWidth, windowHeight);

  //leggo il parametro "id" dall'URL
  let parametri = new URLSearchParams(window.location.search);
  let idCercato = parametri.get("id");
  console.log("id dall'URL: ", idCercato)

  for(let numRiga = 0; numRiga < myTable.getRowCount(); numRiga++){
    // filtro: tengo solo la riga con l'id dell'URL
    if(myTable.getString(numRiga, "id") == idCercato){
      rigaFiume = numRiga;
    }

    //cerco il fiume più lungo
    let lunghezza = myTable.getNum(numRiga, "length")
    if(lunghezza > maxLunghezza){
      maxLunghezza = lunghezza
      nomeFiumePiuLungo = myTable.getString(numRiga, "name").split("–")[0]
    }
  }
}

function draw() {
  if(!myTable){ return }

  background("#ede6d4");
  disegnaPaginaFiume(rigaFiume);
}

function mousePressed(){
  //il bottone in alto riporta al grafico
  if(mouseX > 30 && mouseX < 230 && mouseY > 25 && mouseY < 59){
    window.location.href = "index.html";
  }
}

function windowResized(){
  resizeCanvas(windowWidth, windowHeight);
}

//bottone per tornare al grafico
function disegnaBottone(){
  let sopraBottone = mouseX > 30 && mouseX < 230 && mouseY > 25 && mouseY < 59;
  stroke("#1E2A38");
  strokeWeight(1);
  if(sopraBottone){ fill("#1E2A38") } else { noFill() }
  rect(30, 25, 200, 34, 17);
  noStroke();
  if(sopraBottone){ fill("#ede6d4") } else { fill("#1E2A38") }
  textSize(12);
  textStyle(BOLD);
  textAlign(CENTER, CENTER);
  text("TORNA AL GRAFICO", 130, 44);
}

function disegnaPaginaFiume(riga){
  let nome = myTable.getString(riga, "name")
  let paesi = myTable.getString(riga, "countries")
  let continente = myTable.getString(riga, "continent")
  if(continente == "Australia"){ continente = "Oceania" }
  let lunghezza = myTable.getNum(riga, "length")

  //colore del continente: è il colore di tutta la pagina
  let indice = continenti.indexOf(continente);
  let colore = colori[indice];

  disegnaBottone();

  //nome fiume e continente
  fill("#1E2A38");
  textAlign(LEFT, TOP);
  textSize(30);
  textStyle(BOLD);
  text(nome, 30, 85, width - 60, 40);

  fill(colore);
  circle(38, 142, 14);
  fill("#1E2A38");
  textSize(14);
  textStyle(NORMAL);
  textAlign(LEFT, CENTER);
  text(nomiItaliani[indice], 54, 142);

  disegnaLunghezza(lunghezza, colore, 215);
  disegnaPaesi(paesi, colore, 370);
}

//la linea tratteggiata è lunga come il Nilo (è il fiume più lungo)
//la linea colorata è in proporzione alla lunghezza del fiume
function disegnaLunghezza(lunghezza, colore, y){
  let x = 30;
  let larghezzaMax = width - 60;
  let larghezzaFiume = map(lunghezza, 0, maxLunghezza, 0, larghezzaMax);

  //titolo e testo di spiegazione
  noStroke();
  fill("#1E2A38");
  textAlign(LEFT, TOP);
  textSize(20);
  textStyle(BOLD);
  text("LUNGHEZZA", x, y);
  fill("#5A6675");
  textSize(15);
  textStyle(NORMAL);
  text("In riferimento al fiume più lungo del dataset, il " + nomeFiumePiuLungo + " (linea tratteggiata)", x, y + 20);

  let lineaY = y + 75;

  //controllo se il mouse è sulla linea del fiume o sul tratteggio
  let sullaLinea = abs(mouseY - lineaY) < 10;
  let sopraFiume = sullaLinea && mouseX >= x && mouseX <= x + larghezzaFiume;
  let sopraRiferimento = sullaLinea && mouseX > x + larghezzaFiume && mouseX <= x + larghezzaMax;

  //Nilo, fiume più lungo, è tratteggiato
  stroke("#1E2A38");
  if(sopraRiferimento){
    strokeWeight(2);
  } else {
    strokeWeight(1);
  }
  drawingContext.setLineDash([4, 6]);
  line(x, lineaY, x + larghezzaMax, lineaY);
  drawingContext.setLineDash([]);
  line(x + larghezzaMax, lineaY - 8, x + larghezzaMax, lineaY + 8);

  //fiume selezionato
  stroke(colore);
  if(sopraFiume){
    strokeWeight(7);
  } else {
    strokeWeight(4);
  }
  line(x, lineaY, x + larghezzaFiume, lineaY);

  noStroke();
  fill(colore);
  circle(x, lineaY, 10);
  circle(x + larghezzaFiume, lineaY, 10);

  //km visibili solo con mousehover
  if(sopraFiume){
    disegnaEtichetta(lunghezza + " km", mouseX, lineaY + 14);
  } else if(sopraRiferimento){
    disegnaEtichetta(nomeFiumePiuLungo + ": " + maxLunghezza + " km", mouseX, lineaY + 14);
  }
}

//etichetta
function disegnaEtichetta(testo, cx, y){
  textSize(13);
  textStyle(BOLD);
  let w = textWidth(testo) + 24;
  let etX = constrain(cx - w / 2, 10, width - w - 10);
  noStroke();
  fill("#1E2A38");
  rect(etX, y, w, 30, 6);
  fill("#ede6d4");
  textAlign(CENTER, CENTER);
  text(testo, etX + w / 2, y + 15);
  textStyle(NORMAL);
}

//paesi attraversati
function disegnaPaesi(paesi, colore, y){
  let x = 30;
  let listaPaesi = paesi.split(",");

  noStroke();
  fill("#1E2A38");
  textAlign(LEFT, TOP);
  textSize(12);
  textStyle(BOLD);
  text("PAESI ATTRAVERSATI", x, y);

  let raggio = 18;
  let spazio = 50;
  let gx = x + raggio;
  let gy = y + 50;
  let paeseHover = "";
  let hoverX = 0;
  let hoverY = 0;

  for(let i = 0; i < listaPaesi.length; i++){
    let paese = listaPaesi[i].trim();

    //controllo se il mouse è sopra il glifo
    let sopra = dist(mouseX, mouseY, gx, gy) < raggio;

    //pallino con moushover si modifica
    fill(colore);
    if(sopra){
      stroke("#1E2A38");
      strokeWeight(2);
      circle(gx, gy, raggio * 2 + 6);
      paeseHover = paese;
      hoverX = gx;
      hoverY = gy;
    } else {
      noStroke();
      circle(gx, gy, raggio * 2);
    }

    //a capo per nomi lunghi
    gx = gx + spazio;
    if(gx > width - 60){
      gx = x + raggio;
      gy = gy + spazio;
    }
  }

  //nome del paese sotto il mouse
  if(paeseHover != ""){
    disegnaEtichetta(paeseHover, hoverX, hoverY + raggio + 12);
  } 
}