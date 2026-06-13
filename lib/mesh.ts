import type { AIAnalysisResult, MeshData, ProcessingOptions, UploadedImage } from "./types";
import { clamp } from "./utils";

type SampledPoint = {
  depth: number;
  mask: number;
};

const MASK_THRESHOLD = 0.34;

function sampleArray(values: number[], width: number, height: number, u: number, v: number) {
  const x = clamp(Math.round(u * (width - 1)), 0, width - 1);
  const y = clamp(Math.round(v * (height - 1)), 0, height - 1);
  return values[y * width + x] ?? 0;
}

function samplePoint(result: AIAnalysisResult, u: number, v: number): SampledPoint {
  return {
    depth: sampleArray(result.depthValues, result.depthWidth, result.depthHeight, u, v),
    mask: result.maskValues?.length
      ? sampleArray(result.maskValues, result.depthWidth, result.depthHeight, u, v)
      : 1
  };
}

function findForegroundBounds(result: AIAnalysisResult) {
  if (!result.maskValues?.length) {
    return { minU: 0, maxU: 1, minV: 0, maxV: 1 };
  }

  let minX = result.depthWidth - 1;
  let minY = result.depthHeight - 1;
  let maxX = 0;
  let maxY = 0;
  let found = false;

  for (let y = 0; y < result.depthHeight; y += 1) {
    for (let x = 0; x < result.depthWidth; x += 1) {
      if ((result.maskValues[y * result.depthWidth + x] ?? 0) < MASK_THRESHOLD) continue;
      minX = Math.min(minX, x);
      minY = Math.min(minY, y);
      maxX = Math.max(maxX, x);
      maxY = Math.max(maxY, y);
      found = true;
    }
  }

  if (!found) {
    return { minU: 0, maxU: 1, minV: 0, maxV: 1 };
  }

  const padding = Math.max(2, Math.round(Math.min(result.depthWidth, result.depthHeight) * 0.04));
  return {
    minU: clamp((minX - padding) / Math.max(1, result.depthWidth - 1), 0, 1),
    maxU: clamp((maxX + padding) / Math.max(1, result.depthWidth - 1), 0, 1),
    minV: clamp((minY - padding) / Math.max(1, result.depthHeight - 1), 0, 1),
    maxV: clamp((maxY + padding) / Math.max(1, result.depthHeight - 1), 0, 1)
  };
}

function analyzeForeground(result: AIAnalysisResult) {
  const bounds = findForegroundBounds(result);
  const minX = Math.round(bounds.minU * Math.max(1, result.depthWidth - 1));
  const maxX = Math.round(bounds.maxU * Math.max(1, result.depthWidth - 1));
  const minY = Math.round(bounds.minV * Math.max(1, result.depthHeight - 1));
  const maxY = Math.round(bounds.maxV * Math.max(1, result.depthHeight - 1));
  let inside = 0;
  let total = 0;

  if (!result.maskValues?.length) {
    return {
      bounds,
      fillRatio: 1,
      touchesFrame: true,
      rectangularity: 1,
      aspect: (bounds.maxU - bounds.minU) / Math.max(0.001, bounds.maxV - bounds.minV)
    };
  }

  for (let y = minY; y <= maxY; y += 1) {
    for (let x = minX; x <= maxX; x += 1) {
      total += 1;
      if ((result.maskValues[y * result.depthWidth + x] ?? 0) >= MASK_THRESHOLD) {
        inside += 1;
      }
    }
  }

  const fillRatio = total ? inside / total : 0;
  const touchesFrame =
    bounds.minU < 0.04 ||
    bounds.minV < 0.04 ||
    bounds.maxU > 0.96 ||
    bounds.maxV > 0.96;

  return {
    bounds,
    fillRatio,
    touchesFrame,
    rectangularity: fillRatio,
    aspect: (bounds.maxU - bounds.minU) / Math.max(0.001, bounds.maxV - bounds.minV)
  };
}

function isBoxLike(result: AIAnalysisResult) {
  const analysis = analyzeForeground(result);
  const saneAspect = analysis.aspect > 0.28 && analysis.aspect < 3.8;
  const isolatedRect = analysis.rectangularity > 0.74 && saneAspect;
  const fullFlatFrame =
    analysis.touchesFrame &&
    analysis.rectangularity > 0.92 &&
    result.metrics.depthVariance < 0.085 &&
    saneAspect;

  return isolatedRect || fullFlatFrame;
}

function createCuboidMesh(
  image: UploadedImage,
  result: AIAnalysisResult,
  options: ProcessingOptions,
  modeLabel: string
): MeshData {
  const aspect = image.width / image.height || 1;
  const analysis = analyzeForeground(result);
  const bounds = analysis.bounds;
  const boundsWidth = Math.max(0.12, bounds.maxU - bounds.minU);
  const boundsHeight = Math.max(0.12, bounds.maxV - bounds.minV);
  const objectWidth = boundsWidth * aspect;
  const objectHeight = boundsHeight;
  const scale = 3.1 / Math.max(objectWidth, objectHeight);
  const width = objectWidth * scale;
  const height = objectHeight * scale;
  const depth = clamp(Math.min(width, height) * (0.42 + options.depthScale * 0.12), 0.42, 1.35);
  const halfW = width / 2;
  const halfH = height / 2;
  const halfD = depth / 2;
  const vertices: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const stripU = Math.min(0.08, boundsWidth * 0.16);
  const stripV = Math.min(0.08, boundsHeight * 0.16);
  const minU = bounds.minU;
  const maxU = bounds.maxU;
  const minV = bounds.minV;
  const maxV = bounds.maxV;

  const pushFace = (
    corners: [number, number, number][],
    faceUvs: [number, number][],
    reverse = false
  ) => {
    const offset = vertices.length / 3;
    for (const corner of corners) {
      vertices.push(...corner);
    }
    for (const uv of faceUvs) {
      uvs.push(uv[0], uv[1]);
    }
    if (reverse) {
      indices.push(offset, offset + 2, offset + 1, offset + 1, offset + 2, offset + 3);
    } else {
      indices.push(offset, offset + 1, offset + 2, offset + 1, offset + 3, offset + 2);
    }
  };

  const uv = (u: number, v: number): [number, number] => [u, 1 - v];

  pushFace(
    [
      [-halfW, halfH, halfD],
      [halfW, halfH, halfD],
      [-halfW, -halfH, halfD],
      [halfW, -halfH, halfD]
    ],
    [uv(minU, minV), uv(maxU, minV), uv(minU, maxV), uv(maxU, maxV)]
  );

  pushFace(
    [
      [halfW, halfH, -halfD],
      [-halfW, halfH, -halfD],
      [halfW, -halfH, -halfD],
      [-halfW, -halfH, -halfD]
    ],
    [uv(maxU, minV), uv(minU, minV), uv(maxU, maxV), uv(minU, maxV)]
  );

  pushFace(
    [
      [-halfW, halfH, -halfD],
      [-halfW, halfH, halfD],
      [-halfW, -halfH, -halfD],
      [-halfW, -halfH, halfD]
    ],
    [uv(minU + stripU, minV), uv(minU, minV), uv(minU + stripU, maxV), uv(minU, maxV)]
  );

  pushFace(
    [
      [halfW, halfH, halfD],
      [halfW, halfH, -halfD],
      [halfW, -halfH, halfD],
      [halfW, -halfH, -halfD]
    ],
    [uv(maxU, minV), uv(maxU - stripU, minV), uv(maxU, maxV), uv(maxU - stripU, maxV)]
  );

  pushFace(
    [
      [-halfW, halfH, -halfD],
      [halfW, halfH, -halfD],
      [-halfW, halfH, halfD],
      [halfW, halfH, halfD]
    ],
    [uv(minU, minV + stripV), uv(maxU, minV + stripV), uv(minU, minV), uv(maxU, minV)]
  );

  pushFace(
    [
      [-halfW, -halfH, halfD],
      [halfW, -halfH, halfD],
      [-halfW, -halfH, -halfD],
      [halfW, -halfH, -halfD]
    ],
    [uv(minU, maxV), uv(maxU, maxV), uv(minU, maxV - stripV), uv(maxU, maxV - stripV)]
  );

  return {
    vertices,
    uvs,
    indices,
    widthSegments: 1,
    heightSegments: 1,
    stats: {
      vertices: vertices.length / 3,
      faces: indices.length / 3,
      width: 2,
      height: 3,
      depthRange: Number(depth.toFixed(3)),
      mode: modeLabel,
      confidence: Number(Math.min(1, analysis.rectangularity).toFixed(2))
    }
  };
}

function createHeightfieldMesh(
  image: UploadedImage,
  result: AIAnalysisResult,
  options: ProcessingOptions
): MeshData {
  const aspect = image.width / image.height || 1;
  const target = Math.max(16, Math.min(160, Math.round(options.lowPoly ? options.resolution * 0.82 : options.resolution)));
  const gridWidth = aspect >= 1 ? target : Math.max(12, Math.round(target * aspect));
  const gridHeight = aspect >= 1 ? Math.max(12, Math.round(target / aspect)) : target;
  const vertices: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  let minDepth = Number.POSITIVE_INFINITY;
  let maxDepth = Number.NEGATIVE_INFINITY;

  for (let y = 0; y < gridHeight; y += 1) {
    const v = gridHeight <= 1 ? 0 : y / (gridHeight - 1);
    for (let x = 0; x < gridWidth; x += 1) {
      const u = gridWidth <= 1 ? 0 : x / (gridWidth - 1);
      const sampled = samplePoint(result, u, v).depth;
      const depth = options.invertDepth ? 1 - sampled : sampled;
      vertices.push((u - 0.5) * aspect * 3.2, (0.5 - v) * 3.2, (depth - 0.5) * options.depthScale);
      uvs.push(u, 1 - v);
      minDepth = Math.min(minDepth, depth);
      maxDepth = Math.max(maxDepth, depth);
    }
  }

  for (let y = 0; y < gridHeight - 1; y += 1) {
    for (let x = 0; x < gridWidth - 1; x += 1) {
      const a = y * gridWidth + x;
      const b = a + 1;
      const c = a + gridWidth;
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }

  return {
    vertices,
    uvs,
    indices,
    widthSegments: gridWidth - 1,
    heightSegments: gridHeight - 1,
    stats: {
      vertices: vertices.length / 3,
      faces: indices.length / 3,
      width: gridWidth,
      height: gridHeight,
      depthRange: Number((maxDepth - minDepth).toFixed(3)),
      mode: "Depth Relief"
    }
  };
}

export function createMeshFromDepth(
  image: UploadedImage,
  result: AIAnalysisResult,
  options: ProcessingOptions
): MeshData {
  const reconstructionMode = options.reconstructionMode ?? "smart";

  if (reconstructionMode === "box") {
    return createCuboidMesh(image, result, options, "Forced Cuboid");
  }

  if (reconstructionMode === "smart" && isBoxLike(result)) {
    return createCuboidMesh(image, result, options, "Smart Cuboid");
  }

  if (reconstructionMode === "relief" || !result.maskValues?.length || result.metrics.foregroundPercent > 88) {
    return createHeightfieldMesh(image, result, options);
  }

  const aspect = image.width / image.height || 1;
  const bounds = findForegroundBounds(result);
  const boundsWidth = Math.max(0.12, bounds.maxU - bounds.minU);
  const boundsHeight = Math.max(0.12, bounds.maxV - bounds.minV);
  const centerU = (bounds.minU + bounds.maxU) / 2;
  const centerV = (bounds.minV + bounds.maxV) / 2;
  const fitScale = 3.25 / Math.max(boundsWidth * aspect, boundsHeight);
  const target = Math.max(28, Math.min(150, Math.round(options.lowPoly ? options.resolution * 0.86 : options.resolution)));
  const gridWidth = aspect >= 1 ? target : Math.max(18, Math.round(target * aspect));
  const gridHeight = aspect >= 1 ? Math.max(18, Math.round(target / aspect)) : target;
  const vertexCount = gridWidth * gridHeight;
  const vertices: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const frontZValues: number[] = [];
  const insideCells: boolean[] = [];
  const foregroundDepths: number[] = [];
  const thickness = 0.2 + options.depthScale * 0.14;
  const reliefScale = 0.34 + options.depthScale * 0.24;
  let minZ = Number.POSITIVE_INFINITY;
  let maxZ = Number.NEGATIVE_INFINITY;

  for (let y = 0; y < gridHeight; y += 1) {
    const v = gridHeight <= 1 ? 0 : y / (gridHeight - 1);
    for (let x = 0; x < gridWidth; x += 1) {
      const u = gridWidth <= 1 ? 0 : x / (gridWidth - 1);
      const sample = samplePoint(result, u, v);
      if (sample.mask >= MASK_THRESHOLD) {
        foregroundDepths.push(options.invertDepth ? 1 - sample.depth : sample.depth);
      }
    }
  }

  const minForegroundDepth = foregroundDepths.length ? Math.min(...foregroundDepths) : 0;
  const maxForegroundDepth = foregroundDepths.length ? Math.max(...foregroundDepths) : 1;
  const foregroundRange = Math.max(0.001, maxForegroundDepth - minForegroundDepth);

  for (let pass = 0; pass < 2; pass += 1) {
    const isBack = pass === 1;
    for (let y = 0; y < gridHeight; y += 1) {
      const v = gridHeight <= 1 ? 0 : y / (gridHeight - 1);
      for (let x = 0; x < gridWidth; x += 1) {
        const u = gridWidth <= 1 ? 0 : x / (gridWidth - 1);
        const sample = samplePoint(result, u, v);
        const rawDepth = options.invertDepth ? 1 - sample.depth : sample.depth;
        const normalizedDepth = clamp((rawDepth - minForegroundDepth) / foregroundRange, 0, 1);
        const roundedRelief = Math.pow(normalizedDepth, 1.55);
        const maskLift = Math.pow(clamp(sample.mask, 0, 1), 0.7);
        const frontZ = thickness * 0.5 + roundedRelief * reliefScale * maskLift;
        const z = isBack ? -thickness * 0.62 : frontZ;
        const px = (u - centerU) * aspect * fitScale;
        const py = (centerV - v) * fitScale;
        vertices.push(px, py, z);
        uvs.push(u, 1 - v);
        if (!isBack) {
          frontZValues.push(frontZ);
          minZ = Math.min(minZ, -thickness * 0.62, frontZ);
          maxZ = Math.max(maxZ, frontZ);
        }
      }
    }
  }

  const isCellInside = (x: number, y: number) => {
    if (x < 0 || y < 0 || x >= gridWidth - 1 || y >= gridHeight - 1) {
      return false;
    }
    return insideCells[y * (gridWidth - 1) + x] ?? false;
  };

  for (let y = 0; y < gridHeight - 1; y += 1) {
    for (let x = 0; x < gridWidth - 1; x += 1) {
      const a = y * gridWidth + x;
      const b = a + 1;
      const c = a + gridWidth;
      const d = c + 1;
      const averageMask =
        (samplePoint(result, x / (gridWidth - 1), y / (gridHeight - 1)).mask +
          samplePoint(result, (x + 1) / (gridWidth - 1), y / (gridHeight - 1)).mask +
          samplePoint(result, x / (gridWidth - 1), (y + 1) / (gridHeight - 1)).mask +
          samplePoint(result, (x + 1) / (gridWidth - 1), (y + 1) / (gridHeight - 1)).mask) /
        4;
      const hasDepth =
        frontZValues[a] > thickness * 0.52 ||
        frontZValues[b] > thickness * 0.52 ||
        frontZValues[c] > thickness * 0.52 ||
        frontZValues[d] > thickness * 0.52;
      insideCells[y * (gridWidth - 1) + x] = averageMask >= MASK_THRESHOLD && hasDepth;
    }
  }

  if (!insideCells.some(Boolean)) {
    return createHeightfieldMesh(image, result, options);
  }

  const addSide = (frontA: number, frontB: number) => {
    const backA = frontA + vertexCount;
    const backB = frontB + vertexCount;
    indices.push(frontA, backA, frontB, frontB, backA, backB);
  };

  for (let y = 0; y < gridHeight - 1; y += 1) {
    for (let x = 0; x < gridWidth - 1; x += 1) {
      if (!isCellInside(x, y)) continue;

      const a = y * gridWidth + x;
      const b = a + 1;
      const c = a + gridWidth;
      const d = c + 1;
      const backA = a + vertexCount;
      const backB = b + vertexCount;
      const backC = c + vertexCount;
      const backD = d + vertexCount;

      indices.push(a, c, b, b, c, d);
      indices.push(backA, backB, backC, backB, backD, backC);

      if (!isCellInside(x, y - 1)) addSide(a, b);
      if (!isCellInside(x + 1, y)) addSide(b, d);
      if (!isCellInside(x, y + 1)) addSide(d, c);
      if (!isCellInside(x - 1, y)) addSide(c, a);
    }
  }

  return {
    vertices,
    uvs,
    indices,
    widthSegments: gridWidth - 1,
    heightSegments: gridHeight - 1,
    stats: {
      vertices: vertices.length / 3,
      faces: indices.length / 3,
      width: gridWidth,
      height: gridHeight,
      depthRange: Number((maxZ - minZ).toFixed(3)),
      mode: "Solid Relief"
    }
  };
}
