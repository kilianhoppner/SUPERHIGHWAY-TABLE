let displacementData;
let scrollY = 0;
let expandedStates = {};
let lineHeight = 15; // thinner rows
let margin = 30;
let fontSize = 12;
let shiftElements = 0;
let rowTextOffset = 2.8;

// Column positions
let colState = 0;
let colCode = 250;
let colIDPs = 390;
let colHHs = 530;
let colPct = 670;
let indentExpanded = 25;

// Individual column offsets for numeric data
let dataOffsetIDPs = 50;      // adjust IDPs numbers
let dataOffsetHHs = 45;       // adjust HHs numbers
let dataOffsetPct = 36;       // adjust % SUDANESE numbers

let fontRegular, fontBold;
let allExpanded = false;

// Extra vertical spacing between main header and table
let headerSpacing = 10;

// Extra offset to move sticky header down by 10px
let stickyHeaderYOffset = 10;

function preload() {
  displacementData = loadJSON("data.json");
  fontRegular = loadFont("typefaces/SohneMono-Leicht.otf");
  fontBold = loadFont("typefaces/SohneMono-Kraftig.otf");
}

function setup() {
  createCanvas(windowWidth, windowHeight);
  textFont(fontRegular);
  textSize(fontSize);
  textAlign(LEFT, TOP);
}

function draw() {
  background(245);
  fill(0);

  let x = margin;
  let y = margin - scrollY;
  let contentWidth = width - 2 * margin;
  let adjustedWidth = contentWidth - shiftElements;

  // --- MAIN HEADER ---
  textFont(fontBold);
  let preHeaderText = "INTERNATIONAL ORGANIZATION FOR MIGRATION (IOM) — ";
  let reportText = "DTM SUDAN REPORT";
  let dateText = displacementData.report_date ? ` [${displacementData.report_date}]` : "";

  fill(0);
  text(preHeaderText, x, y);
  let preWidth = textWidth(preHeaderText);

  let reportX = x + preWidth;
  let reportY = y;
  let reportW = textWidth(reportText);
  let reportH = lineHeight;

  let isHovered = mouseX >= reportX && mouseX <= reportX + reportW &&
                  mouseY >= reportY && mouseY <= reportY + reportH;

  push();
  if (isHovered) {
    fill(0, 0, 255);
    text(reportText, reportX, reportY);
    stroke(0, 0, 255);
    strokeWeight(1);
    line(reportX, reportY + lineHeight - 2, reportX + reportW, reportY + lineHeight - 2);
  } else {
    fill(0);
    text(reportText, reportX, reportY);
  }
  pop();

  fill(0);
  text(dateText, reportX + reportW, y);

  textAlign(RIGHT, TOP);
  let sudanTime = getSudanTime();
  text(sudanTime + " UTC+2", x + adjustedWidth, y);
  textAlign(LEFT, TOP);

  y += lineHeight;

  if (displacementData.description) {
    textFont(fontRegular);
    fill(0);
    text(displacementData.description, x, y, adjustedWidth);
    y += lineHeight * 2;
  }

  // --- TABLE HEADERS ---
  let headerY = margin + lineHeight + (displacementData.description ? lineHeight * 2 : 0);
  let tableStartY = headerY + lineHeight * 2 + 4 + headerSpacing; // added extra spacing
  y = tableStartY - scrollY;

  let vertLineHeight = 6;
  let shiftLeft = 6;

  // --- MAIN DATA LOOP ---
  for (let i = 0; i < displacementData.data.length; i++) {
    let entry = displacementData.data[i];
    entry.rowY = y;

    let boxTop = y - lineHeight - 2;
    let boxBottom = y + lineHeight - 2;
    let isHoveredRow =
      mouseX >= x && mouseX <= x + adjustedWidth &&
      mouseY >= boxTop && mouseY <= boxBottom;

    if (entry.state_of_displacement.toLowerCase() === "total") {
      push();
      noStroke();
      fill(220);
      rect(x, boxTop, adjustedWidth, boxBottom - boxTop);
      pop();
    }

    // --- Green hover highlight ---
    if (isHoveredRow) {
      push();
      noStroke();
      fill(0, 255, 0);
      rect(x, boxTop - 0.5, adjustedWidth, boxBottom - boxTop - 1);
      pop();
    }

    // --- Row text ---
    let textY = y - rowTextOffset;

    // Left-aligned text
    textFont(fontBold);
    fill(0);
    text(entry.state_of_displacement, x + colState, textY);
    textFont(fontRegular);
    text(entry.state_code, x + colCode, textY);

    // Right-aligned numeric columns
    textAlign(RIGHT, TOP);
    text(entry.IDPs.toLocaleString(), x + colIDPs + dataOffsetIDPs, textY);
    text(entry.HHs.toLocaleString(), x + colHHs + dataOffsetHHs, textY);
    let totalPeople = entry.nationality.Sudanese + entry.nationality.Non_Sudanese;
    let pctSudanese = totalPeople > 0 ? (entry.nationality.Sudanese / totalPeople * 100).toFixed(1) : 0;
    text(pctSudanese, x + colPct + dataOffsetPct, textY);
    textAlign(LEFT, TOP);

    y += lineHeight;

    // Divider
    fill(0);
    rect(x, y - 3, adjustedWidth, 0);

    // Vertical tick lines
    push();
    stroke(0);
    strokeWeight(0);
    line(x + colCode - shiftLeft, y - 3 - vertLineHeight, x + colCode - shiftLeft, y - 3);
    line(x + colIDPs - shiftLeft, y - 3 - vertLineHeight, x + colIDPs - shiftLeft, y - 3);
    line(x + colHHs - shiftLeft, y - 3 - vertLineHeight, x + colHHs - shiftLeft, y - 3);
    line(x + colPct - shiftLeft, y - 3 - vertLineHeight, x + colPct - shiftLeft, y - 3);
    pop();

    // Expanded section
    if (expandedStates[entry.state_of_displacement]) {
      textFont(fontRegular);
      text("STATE OF ORIGIN", x + colState + indentExpanded, y + 2);
      y += lineHeight;
      text("-".repeat(100), x + colState + indentExpanded, y - 2);
      y += lineHeight;

      if (entry.by_state_of_origin) {
        for (let origin in entry.by_state_of_origin) {
          let val = entry.by_state_of_origin[origin];
          let originCode = displacementData.data.find(d => d.state_of_displacement === origin)?.state_code || "";
          text(origin, x + colState + indentExpanded, y - rowTextOffset);
          text(originCode, x + colCode, y - rowTextOffset);

          textAlign(RIGHT, TOP);
          text(val.toLocaleString(), x + colIDPs + dataOffsetIDPs, y - rowTextOffset);
          textAlign(LEFT, TOP);

          y += lineHeight;
        }
      }
      y += lineHeight;
    } else {
      y += lineHeight;
    }
  }

  // --- STICKY HEADER (moved down by 10px) ---
  textFont(fontBold);
  fill(0);
  text("STATE OF DISPLACEMENT", x + colState, headerY + stickyHeaderYOffset);
  text("STATE CODE", x + colCode, headerY + stickyHeaderYOffset);
  text("IDPs", x + colIDPs, headerY + stickyHeaderYOffset);
  text("HHs", x + colHHs, headerY + stickyHeaderYOffset);
  text("% SUDANESE", x + colPct, headerY + stickyHeaderYOffset);

  // Toggle button (far right)
  let toggleX = x + adjustedWidth - 10;
  push();
  textFont(fontBold);
  textSize(17);
  textAlign(LEFT, TOP);
  fill(0);
  text(allExpanded ? "—" : "+", toggleX, headerY + stickyHeaderYOffset - 2);
  pop();

  // Divider under header
  fill(0);
  rect(x, headerY + stickyHeaderYOffset + lineHeight, adjustedWidth, 1.3);

  // Top vertical ticks
  push();
  stroke(0);
  strokeWeight(2);
  line(x + colCode - shiftLeft, headerY + stickyHeaderYOffset + lineHeight - vertLineHeight, x + colCode - shiftLeft, headerY + stickyHeaderYOffset + lineHeight);
  line(x + colIDPs - shiftLeft, headerY + stickyHeaderYOffset + lineHeight - vertLineHeight, x + colIDPs - shiftLeft, headerY + stickyHeaderYOffset + lineHeight);
  line(x + colHHs - shiftLeft, headerY + stickyHeaderYOffset + lineHeight - vertLineHeight, x + colHHs - shiftLeft, headerY + stickyHeaderYOffset + lineHeight);
  line(x + colPct - shiftLeft, headerY + stickyHeaderYOffset + lineHeight - vertLineHeight, x + colPct - shiftLeft, headerY + stickyHeaderYOffset + lineHeight);
  pop();
}

// --- Mouse & Scrolling Functions ---
function mousePressed() {
  let preHeaderText = "INTERNATIONAL ORGANIZATION FOR MIGRATION (IOM) — ";
  let reportText = "DTM SUDAN REPORT";
  let reportX = margin + textWidth(preHeaderText);
  let reportY = margin - scrollY;
  let reportW = textWidth(reportText);
  let reportH = lineHeight;

  if (mouseX >= reportX && mouseX <= reportX + reportW &&
      mouseY >= reportY && mouseY <= reportY + reportH) {
    window.open("https://dtm.iom.int/sudan", "_blank");
    return;
  }

  let x = margin;
  let contentWidth = width - 2 * margin;
  let adjustedWidth = contentWidth - shiftElements;
  let headerY = margin + lineHeight + (displacementData.description ? lineHeight * 2 : 0);

  // Corrected toggle button hitbox
  let toggleX = x + adjustedWidth - 15;
  let toggleY = headerY + stickyHeaderYOffset - 2; // matches drawn text Y
  let toggleH = lineHeight + 4; // slightly taller for easier click

  if (mouseX >= toggleX && mouseX <= toggleX + 15 &&
      mouseY >= toggleY && mouseY <= toggleY + toggleH) {
    allExpanded = !allExpanded;
    for (let entry of displacementData.data) {
      expandedStates[entry.state_of_displacement] = allExpanded;
    }
    return;
  }

  for (let entry of displacementData.data) {
    let boxTop = entry.rowY - lineHeight - 2;
    let boxBottom = entry.rowY + lineHeight - 2;
    if (mouseY >= boxTop && mouseY <= boxBottom) {
      expandedStates[entry.state_of_displacement] =
        !expandedStates[entry.state_of_displacement];
      break;
    }
  }
}

function keyPressed() {
  // F toggles fullscreen
  if (key === 'f' || key === 'F') {
    let fs = fullscreen();
    fullscreen(!fs);
  }
  // ESC automatically handled by p5.js to exit fullscreen
}

function mouseWheel(event) {
  scrollY += event.delta;
  scrollY = constrain(scrollY, 0, max(0, getTotalHeight() - height));
}

function getTotalHeight() {
  let totalLines = 1;
  if (displacementData.description) totalLines += 2;
  totalLines += 3;
  for (let entry of displacementData.data) {
    totalLines += 2;
    if (expandedStates[entry.state_of_displacement] && entry.by_state_of_origin) {
      totalLines += 2;
      totalLines += Object.keys(entry.by_state_of_origin).length;
      totalLines += 1;
    } else totalLines += 1;
  }
  return max(0, totalLines * lineHeight - 255);
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}

function getSudanTime() {
  let now = new Date();
  let utc = now.getTime() + now.getTimezoneOffset() * 60000;
  let sudanOffset = 2 * 60 * 60 * 1000;
  let sudanDate = new Date(utc + sudanOffset);
  return sudanDate.toLocaleTimeString("en-GB", { hour12: false });
}