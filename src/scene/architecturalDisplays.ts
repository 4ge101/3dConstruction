import * as THREE from 'three';
import {
  COMPANY_INFO,
  type ConstructionStage,
  type ProjectSpec,
  type ServiceDiscipline,
} from '../data/siteData';

/**
 * High-DPI procedural CanvasTexture generator for physically integrated
 * architectural typography, gallery plates, backlit blueprint tables,
 * and structural OLED exhibition screens.
 */

function makeCanvas(w: number, h: number): {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
} {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return { canvas, ctx };
}

function toTexture(canvas: HTMLCanvasElement, maxAnisotropy = 8): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(maxAnisotropy, 8);
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines = 4,
): number {
  const words = text.split(' ');
  let line = '';
  let curY = y;
  let lines = 0;

  for (let i = 0; i < words.length; i++) {
    const test = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, curY);
      line = words[i];
      curY += lineHeight;
      lines++;
      if (lines >= maxLines - 1) break;
    } else {
      line = test;
    }
  }
  if (line && lines < maxLines) {
    ctx.fillText(line, x, curY);
    curY += lineHeight;
  }
  return curY;
}

/** 1. Exterior Entrance Canopy Architectural Wordmark */
export function createCanopySignTexture(maxAnisotropy = 8): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(1024, 192);
  ctx.fillStyle = '#181a1c';
  ctx.fillRect(0, 0, 1024, 192);

  // Subtle top & bottom bronze trim hairlines
  ctx.fillStyle = '#b8844c';
  ctx.fillRect(0, 0, 1024, 8);
  ctx.fillRect(0, 184, 1024, 8);

  // Architectural wordmark
  ctx.fillStyle = '#e7c28e';
  ctx.font = '500 72px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('S  T  R  A  T  A', 512, 82);

  ctx.fillStyle = '#a39c90';
  ctx.font = '500 20px "JetBrains Mono", monospace';
  ctx.fillText('MERIDIAN STRUCTURAL TOWER  ·  ARCHITECTURAL ENGINEERING', 512, 146);

  return toTexture(canvas, maxAnisotropy);
}

/** 2. Ground Floor West Reception Identity Monolith Wall */
export function createReceptionIdentityTexture(maxAnisotropy = 8): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(1408, 768);

  // Deep architectural basalt-bronze matte panel
  const grad = ctx.createLinearGradient(0, 0, 1408, 768);
  grad.addColorStop(0, '#161714');
  grad.addColorStop(0.55, '#1d1c18');
  grad.addColorStop(1, '#121310');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1408, 768);

  // Architectural drafting grid lines
  ctx.strokeStyle = 'rgba(212, 159, 99, 0.12)';
  ctx.lineWidth = 1.5;
  for (let x = 88; x < 1408; x += 176) {
    ctx.beginPath();
    ctx.moveTo(x, 40);
    ctx.lineTo(x, 728);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(64, 520);
  ctx.lineTo(1344, 520);
  ctx.stroke();

  // Left bronze vertical datum bar
  ctx.fillStyle = '#c48b4b';
  ctx.fillRect(64, 72, 6, 408);

  // Eyebrow
  ctx.fillStyle = '#d49f63';
  ctx.font = '500 22px "JetBrains Mono", monospace';
  ctx.textAlign = 'left';
  ctx.fillText('LEVEL 00  ·  RECEPTION & PRACTICE IDENTITY  ·  EL +1.20 M', 98, 100);

  // Monumental STRATA wordmark
  ctx.fillStyle = '#f2ede4';
  ctx.font = '500 108px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('STRATA', 94, 218);

  // Subtitle
  ctx.fillStyle = '#d9a466';
  ctx.font = '500 24px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(COMPANY_INFO.tagline.toUpperCase(), 98, 272);

  // Mission statement
  ctx.fillStyle = '#d8d2c6';
  ctx.font = '300 28px "Plus Jakarta Sans", system-ui, sans-serif';
  wrapText(ctx, COMPANY_INFO.mission, 98, 342, 1180, 42, 3);

  // Practice Credentials row (real verified company data)
  const creds = COMPANY_INFO.credentials;
  creds.forEach((c, idx) => {
    const cx = 98 + idx * 420;
    ctx.fillStyle = '#9a9488';
    ctx.font = '500 20px "JetBrains Mono", monospace';
    ctx.fillText(c.label.toUpperCase(), cx, 578);

    ctx.fillStyle = '#f2ede4';
    ctx.font = '500 54px "Cormorant Garamond", Georgia, serif';
    ctx.fillText(c.value, cx, 646);

    ctx.fillStyle = '#b8844c';
    ctx.fillRect(cx, 672, 64, 3);
  });

  // Outer brass frame hairline
  ctx.strokeStyle = 'rgba(212, 159, 99, 0.45)';
  ctx.lineWidth = 4;
  ctx.strokeRect(18, 18, 1372, 732);

  return toTexture(canvas, maxAnisotropy);
}

/** 3. Wall-Mounted Architectural Floor Wayfinding Signage */
export function createFloorSignageTexture(
  floorCode: string,
  title: string,
  subtitle: string,
  elevation: string,
  maxAnisotropy = 8,
): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(1280, 320);

  ctx.fillStyle = '#141512';
  ctx.fillRect(0, 0, 1280, 320);

  // Subtle horizontal concrete scoring
  ctx.strokeStyle = 'rgba(242, 237, 228, 0.08)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(32, 260);
  ctx.lineTo(1248, 260);
  ctx.stroke();

  // Floor code badge box
  ctx.fillStyle = '#b8844c';
  ctx.fillRect(42, 48, 168, 168);
  ctx.fillStyle = '#111210';
  ctx.font = '600 66px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(floorCode, 126, 134);

  // Title & subtitle
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#f2ede4';
  ctx.font = '500 68px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(title, 248, 132);

  ctx.fillStyle = '#d49f63';
  ctx.font = '500 24px "JetBrains Mono", monospace';
  ctx.fillText(`${subtitle.toUpperCase()}   ·   ${elevation}`, 248, 188);

  // Bottom directional tick
  ctx.fillStyle = '#8e897f';
  ctx.font = '400 18px "JetBrains Mono", monospace';
  ctx.fillText('STRATA ARCHITECTURAL EXHIBITION  //  PHYSICAL SPATIAL INDEX', 248, 294);

  ctx.strokeStyle = 'rgba(184, 132, 76, 0.5)';
  ctx.lineWidth = 4;
  ctx.strokeRect(8, 8, 1264, 304);

  return toTexture(canvas, maxAnisotropy);
}

/** 4. East Gallery Architectural Project Photographic & Elevation Plate */
export function createProjectPlateTexture(
  project: ProjectSpec,
  maxAnisotropy = 8,
): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(768, 1024);

  // Museum dark slate backing
  ctx.fillStyle = '#131411';
  ctx.fillRect(0, 0, 768, 1024);

  // Architectural dusk photograph frame (top half)
  const skyGrad = ctx.createLinearGradient(44, 44, 44, 520);
  if (project.id === 'meridian') {
    skyGrad.addColorStop(0, '#1a2a3f');
    skyGrad.addColorStop(0.6, '#4c6075');
    skyGrad.addColorStop(1, '#c99362');
  } else if (project.id === 'aurelia') {
    skyGrad.addColorStop(0, '#2a3748');
    skyGrad.addColorStop(0.55, '#68798a');
    skyGrad.addColorStop(1, '#d8aa7a');
  } else {
    skyGrad.addColorStop(0, '#142030');
    skyGrad.addColorStop(0.65, '#3b5169');
    skyGrad.addColorStop(1, '#a97b52');
  }
  ctx.fillStyle = skyGrad;
  ctx.fillRect(44, 44, 680, 476);

  // Architectural elevation silhouette & structural linework inside the photo frame
  ctx.save();
  ctx.beginPath();
  ctx.rect(44, 44, 680, 476);
  ctx.clip();

  // Subtle architectural grid overlay
  ctx.strokeStyle = 'rgba(242, 237, 228, 0.14)';
  ctx.lineWidth = 1;
  for (let gx = 44; gx <= 724; gx += 68) {
    ctx.beginPath();
    ctx.moveTo(gx, 44);
    ctx.lineTo(gx, 520);
    ctx.stroke();
  }

  if (project.id === 'meridian') {
    // Meridian High-Rise silhouette with glowing floor slabs & bronze crown
    ctx.fillStyle = '#1b1d1c';
    ctx.fillRect(268, 110, 232, 410);
    ctx.fillStyle = '#25292b';
    ctx.fillRect(292, 68, 184, 52);
    // Warm lit glazing floors
    for (let fy = 136; fy < 490; fy += 34) {
      ctx.fillStyle = fy % 68 === 0 ? 'rgba(255, 211, 152, 0.72)' : 'rgba(130, 170, 198, 0.35)';
      ctx.fillRect(284, fy, 200, 16);
    }
    // Bronze crown fins
    ctx.fillStyle = '#d49f63';
    for (let fx = 296; fx <= 470; fx += 14) {
      ctx.fillRect(fx, 68, 4, 42);
    }
  } else if (project.id === 'aurelia') {
    // Aurelia three-tier cantilevered pavilion with timber louvers
    ctx.fillStyle = '#d9d0c1';
    ctx.fillRect(140, 390, 488, 130);
    ctx.fillStyle = '#e3dacb';
    ctx.fillRect(180, 290, 440, 96);
    ctx.fillStyle = '#c48b4b';
    for (let lx = 196; lx < 606; lx += 16) {
      ctx.fillRect(lx, 296, 6, 84);
    }
    ctx.fillStyle = '#e7dfd2';
    ctx.fillRect(120, 215, 380, 72);
    ctx.fillStyle = 'rgba(255, 214, 158, 0.58)';
    ctx.fillRect(156, 412, 440, 62);
  } else {
    // Vanguard Long-Span Diagrid Hub with sculpted V-piers
    ctx.strokeStyle = '#e2dcd0';
    ctx.lineWidth = 4;
    ctx.fillStyle = '#1e2428';
    ctx.fillRect(108, 250, 552, 120);
    ctx.strokeStyle = '#d49f63';
    for (let dx = 108; dx < 660; dx += 55) {
      ctx.beginPath();
      ctx.moveTo(dx, 250);
      ctx.lineTo(dx + 55, 370);
      ctx.moveTo(dx + 55, 250);
      ctx.lineTo(dx, 370);
      ctx.stroke();
    }
    // Concrete V-piers
    ctx.strokeStyle = '#e3dacb';
    ctx.lineWidth = 14;
    for (const px of [210, 384, 558]) {
      ctx.beginPath();
      ctx.moveTo(px - 36, 370);
      ctx.lineTo(px, 515);
      ctx.lineTo(px + 36, 370);
      ctx.stroke();
    }
  }
  ctx.restore();

  // Photo border
  ctx.strokeStyle = 'rgba(212, 159, 99, 0.55)';
  ctx.lineWidth = 2;
  ctx.strokeRect(44, 44, 680, 476);

  // Typography Plate (bottom half)
  ctx.fillStyle = '#d49f63';
  ctx.font = '500 20px "JetBrains Mono", monospace';
  ctx.textAlign = 'left';
  ctx.fillText(`${project.code.toUpperCase()}  ·  ${project.year}  ·  ${project.location.toUpperCase()}`, 48, 574);

  ctx.fillStyle = '#f2ede4';
  ctx.font = '500 50px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(project.name, 48, 638);

  ctx.fillStyle = '#b9b3a7';
  ctx.font = '300 22px "Plus Jakarta Sans", system-ui, sans-serif';
  wrapText(ctx, project.summary, 48, 690, 670, 34, 4);

  // Structural system strip
  ctx.strokeStyle = 'rgba(242, 237, 228, 0.16)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(48, 845);
  ctx.lineTo(720, 845);
  ctx.stroke();

  ctx.fillStyle = '#8e897f';
  ctx.font = '500 17px "JetBrains Mono", monospace';
  ctx.fillText('STRUCTURAL SYSTEM', 48, 876);
  ctx.fillStyle = '#e8e2d7';
  ctx.font = '400 20px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(project.structuralSystem, 48, 906);

  // Bottom 3 metrics
  project.metrics.forEach((m, i) => {
    const mx = 48 + i * 228;
    ctx.fillStyle = '#8e897f';
    ctx.font = '500 16px "JetBrains Mono", monospace';
    ctx.fillText(m.label.toUpperCase(), mx, 954);
    ctx.fillStyle = '#d49f63';
    ctx.font = '500 24px "JetBrains Mono", monospace';
    ctx.fillText(m.value, mx, 988);
  });

  ctx.strokeStyle = 'rgba(184, 132, 76, 0.45)';
  ctx.lineWidth = 4;
  ctx.strokeRect(12, 12, 744, 1000);

  return toTexture(canvas, maxAnisotropy);
}

/** 5. Level 01 Backlit Architectural CAD Blueprint Table Surface */
export function createBlueprintTableTexture(
  service: ServiceDiscipline,
  maxAnisotropy = 8,
): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(1280, 768);

  // Deep architectural cyan-slate CAD blueprint surface
  const bg = ctx.createRadialGradient(640, 384, 80, 640, 384, 720);
  bg.addColorStop(0, '#162738');
  bg.addColorStop(1, '#0d1722');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1280, 768);

  // Fine technical drafting grid
  ctx.strokeStyle = 'rgba(148, 198, 232, 0.10)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= 1280; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 768);
    ctx.stroke();
  }
  for (let y = 0; y <= 768; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1280, y);
    ctx.stroke();
  }

  // Major structural axis lines
  ctx.strokeStyle = 'rgba(212, 159, 99, 0.28)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(36, 36, 1208, 696);

  // Left side: Discipline Architectural Spec Sheet
  ctx.fillStyle = '#d49f63';
  ctx.font = '500 22px "JetBrains Mono", monospace';
  ctx.textAlign = 'left';
  ctx.fillText(`DISCIPLINE ${service.index}  //  ${service.zoneLabel.toUpperCase()}`, 72, 96);

  ctx.fillStyle = '#f2ede4';
  ctx.font = '500 62px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(service.title, 72, 174);

  ctx.fillStyle = '#9ac6e3';
  ctx.font = '500 22px "Plus Jakarta Sans", system-ui, sans-serif';
  wrapText(ctx, service.tagline, 72, 226, 620, 32, 2);

  ctx.fillStyle = '#cfdae3';
  ctx.font = '300 21px "Plus Jakarta Sans", system-ui, sans-serif';
  wrapText(ctx, service.description, 72, 316, 620, 32, 4);

  // Capabilities list
  ctx.fillStyle = '#d49f63';
  ctx.font = '500 18px "JetBrains Mono", monospace';
  ctx.fillText('TECHNICAL CAPABILITIES', 72, 492);

  service.capabilities.forEach((cap, idx) => {
    const cy = 538 + idx * 54;
    ctx.fillStyle = '#d49f63';
    ctx.fillRect(72, cy - 12, 10, 10);
    ctx.fillStyle = '#f2ede4';
    ctx.font = '400 22px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(cap, 98, cy);
  });

  // Right side: Discipline CAD Vector Diagram
  const dx = 755;
  const dy = 110;
  const dw = 450;
  const dh = 540;
  ctx.strokeStyle = 'rgba(154, 198, 227, 0.42)';
  ctx.lineWidth = 2;
  ctx.strokeRect(dx, dy, dw, dh);

  // Crosshair & elevation markers
  ctx.strokeStyle = 'rgba(212, 159, 99, 0.72)';
  ctx.lineWidth = 2;
  if (service.id === 'construction') {
    // Tower crane & jump-forming core elevation schematic
    ctx.strokeRect(dx + 165, dy + 130, 120, 350);
    for (let y = dy + 170; y < dy + 470; y += 44) {
      ctx.beginPath();
      ctx.moveTo(dx + 140, y);
      ctx.lineTo(dx + 310, y);
      ctx.stroke();
    }
    // Crane mast & jib
    ctx.strokeStyle = '#9ac6e3';
    ctx.strokeRect(dx + 75, dy + 72, 24, 408);
    ctx.beginPath();
    ctx.moveTo(dx + 40, dy + 92);
    ctx.lineTo(dx + 390, dy + 92);
    ctx.moveTo(dx + 87, dy + 45);
    ctx.lineTo(dx + 350, dy + 92);
    ctx.moveTo(dx + 87, dy + 45);
    ctx.lineTo(dx + 40, dy + 92);
    ctx.stroke();
  } else if (service.id === 'architecture') {
    // Cantilevered louver section & solar incidence rays
    ctx.strokeRect(dx + 70, dy + 220, 310, 190);
    for (let lx = dx + 94; lx < dx + 368; lx += 22) {
      ctx.beginPath();
      ctx.moveTo(lx, dy + 220);
      ctx.lineTo(lx, dy + 410);
      ctx.stroke();
    }
    ctx.strokeStyle = '#9ac6e3';
    ctx.setLineDash([8, 6]);
    for (let r = 0; r < 4; r++) {
      ctx.beginPath();
      ctx.moveTo(dx + 40 + r * 70, dy + 60);
      ctx.lineTo(dx + 180 + r * 60, dy + 220);
      ctx.stroke();
    }
    ctx.setLineDash([]);
  } else if (service.id === 'engineering') {
    // Braced composite frame & wind-drift vectors
    for (let f = 0; f < 4; f++) {
      const y0 = dy + 90 + f * 95;
      ctx.strokeRect(dx + 95, y0, 260, 95);
      ctx.beginPath();
      ctx.moveTo(dx + 95, y0);
      ctx.lineTo(dx + 355, y0 + 95);
      ctx.moveTo(dx + 355, y0);
      ctx.lineTo(dx + 95, y0 + 95);
      ctx.stroke();
    }
  } else {
    // Long-span 48m diagrid truss & V-pier diagram
    ctx.strokeRect(dx + 40, dy + 170, 370, 96);
    for (let tx = dx + 40; tx < dx + 410; tx += 46.25) {
      ctx.beginPath();
      ctx.moveTo(tx, dy + 170);
      ctx.lineTo(tx + 46.25, dy + 266);
      ctx.moveTo(tx + 46.25, dy + 170);
      ctx.lineTo(tx, dy + 266);
      ctx.stroke();
    }
    ctx.strokeStyle = '#9ac6e3';
    ctx.lineWidth = 4;
    for (const px of [dx + 130, dx + 320]) {
      ctx.beginPath();
      ctx.moveTo(px - 38, dy + 266);
      ctx.lineTo(px, dy + 430);
      ctx.lineTo(px + 38, dy + 266);
      ctx.stroke();
    }
  }

  ctx.fillStyle = '#9ac6e3';
  ctx.font = '500 16px "JetBrains Mono", monospace';
  ctx.fillText('BIM LOD 400  ·  SCALE 1:200  ·  UNIT: METRIC', dx + 18, dy + dh - 20);

  return toTexture(canvas, maxAnisotropy);
}

/** 6. Level 02 Construction Technology & Structural Cutaway OLED Wall Screen */
export function createTechnologyScreenTexture(
  stage: ConstructionStage,
  maxAnisotropy = 8,
): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(1408, 768);

  ctx.fillStyle = '#111311';
  ctx.fillRect(0, 0, 1408, 768);

  // Subtle architectural dot/line grid
  ctx.strokeStyle = 'rgba(242, 237, 228, 0.06)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= 1408; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 768);
    ctx.stroke();
  }

  // Left: Live 5-Layer Structural Cutaway Elevation Diagram
  const sx = 86;
  const sy = 92;
  const sw = 340;
  const sh = 584;
  ctx.strokeStyle = 'rgba(212, 159, 99, 0.35)';
  ctx.lineWidth = 2;
  ctx.strokeRect(sx, sy, sw, sh);

  const layers = [
    { idx: 5, label: '05 CROWN & MEP', y: sy + 32, h: 78 },
    { idx: 4, label: '04 CURTAIN WALL', y: sy + 124, h: 108 },
    { idx: 3, label: '03 STEEL FRAME', y: sy + 246, h: 108 },
    { idx: 2, label: '02 SHEAR CORE', y: sy + 368, h: 104 },
    { idx: 1, label: '01 MAT FOUNDATION', y: sy + 486, h: 72 },
  ];

  layers.forEach((layer) => {
    const isActive = layer.idx === stage.stage;
    const isBuilt = layer.idx <= stage.stage;
    ctx.fillStyle = isActive
      ? 'rgba(212, 159, 99, 0.32)'
      : isBuilt
        ? 'rgba(242, 237, 228, 0.12)'
        : 'rgba(242, 237, 228, 0.03)';
    ctx.fillRect(sx + 24, layer.y, sw - 48, layer.h);

    ctx.strokeStyle = isActive
      ? '#d49f63'
      : isBuilt
        ? 'rgba(242, 237, 228, 0.45)'
        : 'rgba(242, 237, 228, 0.14)';
    ctx.lineWidth = isActive ? 3 : 1.5;
    ctx.strokeRect(sx + 24, layer.y, sw - 48, layer.h);

    ctx.fillStyle = isActive ? '#f2ede4' : isBuilt ? '#cfcac0' : '#6b675e';
    ctx.font = '500 18px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(layer.label, sx + sw / 2, layer.y + layer.h / 2 + 6);
  });

  // Right: Phase Engineering Telemetry & Breakdown
  const rx = 492;
  ctx.textAlign = 'left';
  ctx.fillStyle = '#d49f63';
  ctx.font = '500 24px "JetBrains Mono", monospace';
  ctx.fillText(`${stage.code.toUpperCase()}  /  05   ·   ${stage.elevation}   ·   ${stage.duration.toUpperCase()}`, rx, 134);

  ctx.fillStyle = '#f2ede4';
  ctx.font = '500 66px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(stage.title, rx, 220);

  ctx.fillStyle = '#d6d0c4';
  ctx.font = '300 28px "Plus Jakarta Sans", system-ui, sans-serif';
  wrapText(ctx, stage.description, rx, 290, 820, 42, 4);

  // Structural highlights cards
  ctx.fillStyle = '#8e897f';
  ctx.font = '500 19px "JetBrains Mono", monospace';
  ctx.fillText('STRUCTURAL ASSEMBLY CHECKPOINTS', rx, 512);

  stage.structuralHighlights.forEach((item, idx) => {
    const bx = rx + idx * 276;
    ctx.fillStyle = 'rgba(212, 159, 99, 0.1)';
    ctx.fillRect(bx, 540, 256, 118);
    ctx.strokeStyle = 'rgba(212, 159, 99, 0.48)';
    ctx.lineWidth = 2;
    ctx.strokeRect(bx, 540, 256, 118);

    ctx.fillStyle = '#d49f63';
    ctx.font = '500 17px "JetBrains Mono", monospace';
    ctx.fillText(`SPEC 0${idx + 1}`, bx + 18, 574);

    ctx.fillStyle = '#f2ede4';
    ctx.font = '500 21px "Plus Jakarta Sans", system-ui, sans-serif';
    wrapText(ctx, item, bx + 18, 610, 220, 26, 2);
  });

  // Frame border
  ctx.strokeStyle = 'rgba(212, 159, 99, 0.55)';
  ctx.lineWidth = 4;
  ctx.strokeRect(18, 18, 1372, 732);

  return toTexture(canvas, maxAnisotropy);
}

/** 7. Level 02 Sky Terrace Architectural Contact & Commission Monolith */
export function createContactMonolithTexture(maxAnisotropy = 8): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(768, 1024);

  ctx.fillStyle = '#151613';
  ctx.fillRect(0, 0, 768, 1024);

  // Bronze vertical accent
  ctx.fillStyle = '#c48b4b';
  ctx.fillRect(48, 56, 6, 912);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#d49f63';
  ctx.font = '500 22px "JetBrains Mono", monospace';
  ctx.fillText('LEVEL 02 EAST  ·  SKY TERRACE', 84, 96);

  ctx.fillStyle = '#f2ede4';
  ctx.font = '500 68px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('Commission', 84, 182);
  ctx.fillText('& Studio Desk', 84, 248);

  ctx.fillStyle = '#cfcac0';
  ctx.font = '300 24px "Plus Jakarta Sans", system-ui, sans-serif';
  wrapText(
    ctx,
    'Collaborate with our principal architects and civil directors for feasibility, structural engineering, and turnkey delivery.',
    84,
    312,
    620,
    36,
    4,
  );

  // Studio addresses
  ctx.strokeStyle = 'rgba(242, 237, 228, 0.16)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(84, 488);
  ctx.lineTo(708, 488);
  ctx.stroke();

  ctx.fillStyle = '#d49f63';
  ctx.font = '500 20px "JetBrains Mono", monospace';
  ctx.fillText(`${COMPANY_INFO.headquarters.city.toUpperCase()}  (${COMPANY_INFO.headquarters.timezone})`, 84, 538);

  ctx.fillStyle = '#f2ede4';
  ctx.font = '400 25px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(COMPANY_INFO.headquarters.address, 84, 580);

  ctx.fillStyle = '#d49f63';
  ctx.font = '500 20px "JetBrains Mono", monospace';
  ctx.fillText('INTERNATIONAL DESKS', 84, 654);

  ctx.fillStyle = '#e5dfd3';
  ctx.font = '400 24px "Plus Jakarta Sans", system-ui, sans-serif';
  COMPANY_INFO.desks.forEach((desk, i) => {
    ctx.fillText(desk, 84, 696 + i * 38);
  });

  // Direct contact
  ctx.beginPath();
  ctx.moveTo(84, 796);
  ctx.lineTo(708, 796);
  ctx.stroke();

  ctx.fillStyle = '#f2ede4';
  ctx.font = '500 28px "JetBrains Mono", monospace';
  ctx.fillText(COMPANY_INFO.email, 84, 858);

  ctx.fillStyle = '#d49f63';
  ctx.font = '500 28px "JetBrains Mono", monospace';
  ctx.fillText(COMPANY_INFO.phone, 84, 908);

  ctx.strokeStyle = 'rgba(184, 132, 76, 0.5)';
  ctx.lineWidth = 4;
  ctx.strokeRect(14, 14, 740, 996);

  return toTexture(canvas, maxAnisotropy);
}
