import { useEffect, useRef, useState } from 'react'

const VERTEX_SHADER = `#version 300 es
precision highp float;

in vec3 aPosition;
in vec3 aNormal;
in vec2 aUv;
in float aMaterial;

uniform mat4 uProjection;
uniform mat4 uView;
uniform mat4 uModel;
uniform mat3 uNormalMatrix;

out vec3 vWorldPos;
out vec3 vNormal;
out vec2 vUv;
out float vMaterial;

void main() {
  vec4 worldPos = uModel * vec4(aPosition, 1.0);
  vWorldPos = worldPos.xyz;
  vNormal = normalize(uNormalMatrix * aNormal);
  vUv = aUv;
  vMaterial = aMaterial;
  gl_Position = uProjection * uView * worldPos;
}
`

const FRAGMENT_SHADER = `#version 300 es
precision highp float;

in vec3 vWorldPos;
in vec3 vNormal;
in vec2 vUv;
in float vMaterial;

uniform vec3 uCameraPos;

out vec4 fragColor;

void main() {
  if (vMaterial > 5.5) {
    float r = length(vUv - vec2(0.5)) * 2.0;
    float alpha = smoothstep(1.0, 0.15, r) * 0.45;
    fragColor = vec4(0.015, 0.03, 0.09, alpha);
    return;
  }

  vec3 N = normalize(vNormal);
  if (!gl_FrontFacing) N = -N;
  vec3 V = normalize(uCameraPos - vWorldPos);

  vec3 keyDir = normalize(vec3(-0.52, 0.80, 0.65));
  vec3 fillDir = normalize(vec3(0.78, 0.25, 0.45));
  vec3 rimDir = normalize(vec3(0.25, -0.25, -0.90));

  float diffKey = max(dot(N, keyDir), 0.0);
  float diffFill = max(dot(N, fillDir), 0.0);
  float diffRim = max(dot(N, rimDir), 0.0);

  vec3 Hkey = normalize(keyDir + V);
  vec3 Hfill = normalize(fillDir + V);
  vec3 Hrim = normalize(rimDir + V);
  float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.2);

  // Materials:
  // 0: Champagne Gold (#D4A843 / #FFC857)
  // 1: Dark Gold / Bronze (#A87920)
  // 2: Deep Navy Structure (#0A1733 / #101F3D)
  // 3: Metallic Silver (#AEB8C8)
  // 4: Bright Gold Accent (#FFC857)
  // 5: Alert / Highlight Amber-Gold (#FFC857)
  vec3 baseColor;
  float specPower = 60.0;
  float specStrength = 0.90;
  float metallic = 0.80;

  if (vMaterial < 0.5) {
    float grain = sin(vUv.x * 160.0) * 0.015;
    baseColor = mix(vec3(0.72, 0.54, 0.18), vec3(0.92, 0.76, 0.36), 0.58 + grain * 3.0);
    specPower = 72.0;
    specStrength = 1.05;
    metallic = 0.86;
  } else if (vMaterial < 1.5) {
    baseColor = vec3(0.659, 0.475, 0.125);
    specPower = 48.0;
    specStrength = 0.75;
    metallic = 0.78;
  } else if (vMaterial < 2.5) {
    baseColor = vec3(0.063, 0.122, 0.239);
    specPower = 26.0;
    specStrength = 0.38;
    metallic = 0.55;
  } else if (vMaterial < 3.5) {
    baseColor = vec3(0.682, 0.722, 0.784);
    specPower = 84.0;
    specStrength = 1.12;
    metallic = 0.92;
  } else {
    baseColor = vec3(1.0, 0.784, 0.341);
    specPower = 80.0;
    specStrength = 1.18;
    metallic = 0.90;
  }

  float specKey = pow(max(dot(N, Hkey), 0.0), specPower) * specStrength;
  float specFill = pow(max(dot(N, Hfill), 0.0), specPower * 0.65) * (specStrength * 0.42);
  float specRim = pow(max(dot(N, Hrim), 0.0), 24.0) * (specStrength * 0.55);

  vec3 keyCol = vec3(1.0, 0.96, 0.88);
  vec3 fillCol = vec3(0.82, 0.86, 0.95);
  vec3 rimCol = vec3(1.0, 0.80, 0.38);

  vec3 ambient = baseColor * 0.32;
  vec3 diffuse = baseColor * (keyCol * diffKey * 0.72 + fillCol * diffFill * 0.35 + rimCol * diffRim * 0.28);
  vec3 specTint = mix(vec3(1.0), baseColor * 1.15, metallic);
  vec3 specular = specTint * (keyCol * specKey + fillCol * specFill + rimCol * specRim);
  vec3 edgeSheen = rimCol * fresnel * (metallic * 0.34);

  vec3 color = ambient + diffuse + specular + edgeSheen;
  color = color / (color + vec3(0.56));
  color = pow(clamp(color, 0.0, 1.0), vec3(0.92));
  fragColor = vec4(color, 1.0);
}
`

function createPerspective(fovRad, aspect, near, far) {
  const f = 1.0 / Math.tan(fovRad / 2)
  const nf = 1 / (near - far)
  return new Float32Array([
    f / aspect, 0, 0, 0,
    0, f, 0, 0,
    0, 0, (far + near) * nf, -1,
    0, 0, 2 * far * near * nf, 0,
  ])
}

function lookAt(eye, target, up) {
  const zx = eye[0] - target[0]
  const zy = eye[1] - target[1]
  const zz = eye[2] - target[2]
  const zLen = Math.hypot(zx, zy, zz) || 1
  const z0 = zx / zLen, z1 = zy / zLen, z2 = zz / zLen

  const xx = up[1] * z2 - up[2] * z1
  const xy = up[2] * z0 - up[0] * z2
  const xz = up[0] * z1 - up[1] * z0
  const xLen = Math.hypot(xx, xy, xz) || 1
  const x0 = xx / xLen, x1 = xy / xLen, x2 = xz / xLen

  const y0 = z1 * x2 - z2 * x1
  const y1 = z2 * x0 - z0 * x2
  const y2 = z0 * x1 - z1 * x0

  return new Float32Array([
    x0, y0, z0, 0,
    x1, y1, z1, 0,
    x2, y2, z2, 0,
    -(x0 * eye[0] + x1 * eye[1] + x2 * eye[2]),
    -(y0 * eye[0] + y1 * eye[1] + y2 * eye[2]),
    -(z0 * eye[0] + z1 * eye[1] + z2 * eye[2]),
    1,
  ])
}

function mulMat4(a, b) {
  const out = new Float32Array(16)
  for (let c = 0; c < 4; c++) {
    for (let r = 0; r < 4; r++) {
      out[c * 4 + r] =
        a[0 * 4 + r] * b[c * 4 + 0] +
        a[1 * 4 + r] * b[c * 4 + 1] +
        a[2 * 4 + r] * b[c * 4 + 2] +
        a[3 * 4 + r] * b[c * 4 + 3]
    }
  }
  return out
}

const tMat = (x, y, z) =>
  new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1])

const rxMat = (rad) => {
  const c = Math.cos(rad), s = Math.sin(rad)
  return new Float32Array([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1])
}

const ryMat = (rad) => {
  const c = Math.cos(rad), s = Math.sin(rad)
  return new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1])
}

const rzMat = (rad) => {
  const c = Math.cos(rad), s = Math.sin(rad)
  return new Float32Array([c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1])
}

const sMat = (sx, sy, sz) =>
  new Float32Array([sx, 0, 0, 0, 0, sy, 0, 0, 0, 0, sz, 0, 0, 0, 0, 1])

const normalMat3 = (m) =>
  new Float32Array([m[0], m[1], m[2], m[4], m[5], m[6], m[8], m[9], m[10]])

class Builder {
  constructor() {
    this.p = []; this.n = []; this.u = []; this.m = []; this.i = []
  }

  v(px, py, pz, nx, ny, nz, u, v, mat) {
    const idx = this.p.length / 3
    this.p.push(px, py, pz); this.n.push(nx, ny, nz); this.u.push(u, v); this.m.push(mat)
    return idx
  }

  q(a, b, c, d) {
    this.i.push(a, b, c, a, c, d)
  }

  box(cx, cy, cz, sx, sy, sz, mat) {
    const hx = sx / 2, hy = sy / 2, hz = sz / 2
    const faces = [
      [[0, 0, 1], [-hx, -hy, hz], [hx, -hy, hz], [hx, hy, hz], [-hx, hy, hz]],
      [[0, 0, -1], [hx, -hy, -hz], [-hx, -hy, -hz], [-hx, hy, -hz], [hx, hy, -hz]],
      [[1, 0, 0], [hx, -hy, hz], [hx, -hy, -hz], [hx, hy, -hz], [hx, hy, hz]],
      [[-1, 0, 0], [-hx, -hy, -hz], [-hx, -hy, hz], [-hx, hy, hz], [-hx, hy, -hz]],
      [[0, 1, 0], [-hx, hy, hz], [hx, hy, hz], [hx, hy, -hz], [-hx, hy, -hz]],
      [[0, -1, 0], [-hx, -hy, -hz], [hx, -hy, -hz], [hx, -hy, hz], [-hx, -hy, hz]],
    ]
    for (const [n, p0, p1, p2, p3] of faces) {
      const a = this.v(cx + p0[0], cy + p0[1], cz + p0[2], n[0], n[1], n[2], 0, 0, mat)
      const b = this.v(cx + p1[0], cy + p1[1], cz + p1[2], n[0], n[1], n[2], 1, 0, mat)
      const c = this.v(cx + p2[0], cy + p2[1], cz + p2[2], n[0], n[1], n[2], 1, 1, mat)
      const d = this.v(cx + p3[0], cy + p3[1], cz + p3[2], n[0], n[1], n[2], 0, 1, mat)
      this.q(a, b, c, d)
    }
  }

  cylZ(cx, cy, cz, r, len, segs, matSide, matCap) {
    const hz = len / 2
    for (let i = 0; i < segs; i++) {
      const a0 = (i / segs) * Math.PI * 2, a1 = ((i + 1) / segs) * Math.PI * 2
      const c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1)
      const v0 = this.v(cx + c0 * r, cy + s0 * r, cz - hz, c0, s0, 0, i / segs, 0, matSide)
      const v1 = this.v(cx + c1 * r, cy + s1 * r, cz - hz, c1, s1, 0, (i + 1) / segs, 0, matSide)
      const v2 = this.v(cx + c1 * r, cy + s1 * r, cz + hz, c1, s1, 0, (i + 1) / segs, 1, matSide)
      const v3 = this.v(cx + c0 * r, cy + s0 * r, cz + hz, c0, s0, 0, i / segs, 1, matSide)
      this.q(v0, v1, v2, v3)
    }
    const fc = this.v(cx, cy, cz + hz, 0, 0, 1, 0.5, 0.5, matCap)
    const bc = this.v(cx, cy, cz - hz, 0, 0, -1, 0.5, 0.5, matCap)
    for (let i = 0; i < segs; i++) {
      const a0 = (i / segs) * Math.PI * 2, a1 = ((i + 1) / segs) * Math.PI * 2
      const c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1)
      const f0 = this.v(cx + c0 * r, cy + s0 * r, cz + hz, 0, 0, 1, 0, 0, matCap)
      const f1 = this.v(cx + c1 * r, cy + s1 * r, cz + hz, 0, 0, 1, 1, 0, matCap)
      this.i.push(fc, f0, f1)
      const b0 = this.v(cx + c0 * r, cy + s0 * r, cz - hz, 0, 0, -1, 0, 0, matCap)
      const b1 = this.v(cx + c1 * r, cy + s1 * r, cz - hz, 0, 0, -1, 1, 0, matCap)
      this.i.push(bc, b1, b0)
    }
  }

  ringZ(cx, cy, cz, rIn, rOut, len, segs, matOuter, matSide, matCore) {
    const hz = len / 2
    for (let i = 0; i < segs; i++) {
      const a0 = (i / segs) * Math.PI * 2, a1 = ((i + 1) / segs) * Math.PI * 2
      const c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1)
      const o0 = this.v(cx + c0 * rOut, cy + s0 * rOut, cz - hz, c0, s0, 0, i / segs, 0, matOuter)
      const o1 = this.v(cx + c1 * rOut, cy + s1 * rOut, cz - hz, c1, s1, 0, (i + 1) / segs, 0, matOuter)
      const o2 = this.v(cx + c1 * rOut, cy + s1 * rOut, cz + hz, c1, s1, 0, (i + 1) / segs, 1, matOuter)
      const o3 = this.v(cx + c0 * rOut, cy + s0 * rOut, cz + hz, c0, s0, 0, i / segs, 1, matOuter)
      this.q(o0, o1, o2, o3)

      const n0 = this.v(cx + c0 * rIn, cy + s0 * rIn, cz - hz, -c0, -s0, 0, 0, 0, matCore)
      const n1 = this.v(cx + c1 * rIn, cy + s1 * rIn, cz - hz, -c1, -s1, 0, 1, 0, matCore)
      const n2 = this.v(cx + c1 * rIn, cy + s1 * rIn, cz + hz, -c1, -s1, 0, 1, 1, matCore)
      const n3 = this.v(cx + c0 * rIn, cy + s0 * rIn, cz + hz, -c0, -s0, 0, 0, 1, matCore)
      this.q(n1, n0, n3, n2)

      const f0 = this.v(cx + c0 * rIn, cy + s0 * rIn, cz + hz, 0, 0, 1, 0, 0, matSide)
      const f1 = this.v(cx + c1 * rIn, cy + s1 * rIn, cz + hz, 0, 0, 1, 1, 0, matSide)
      const f2 = this.v(cx + c1 * rOut, cy + s1 * rOut, cz + hz, 0, 0, 1, 1, 1, matSide)
      const f3 = this.v(cx + c0 * rOut, cy + s0 * rOut, cz + hz, 0, 0, 1, 0, 1, matSide)
      this.q(f0, f1, f2, f3)

      const b0 = this.v(cx + c0 * rIn, cy + s0 * rIn, cz - hz, 0, 0, -1, 0, 0, matSide)
      const b1 = this.v(cx + c1 * rIn, cy + s1 * rIn, cz - hz, 0, 0, -1, 1, 0, matSide)
      const b2 = this.v(cx + c1 * rOut, cy + s1 * rOut, cz - hz, 0, 0, -1, 1, 1, matSide)
      const b3 = this.v(cx + c0 * rOut, cy + s0 * rOut, cz - hz, 0, 0, -1, 0, 1, matSide)
      this.q(b1, b0, b3, b2)
    }
  }

  shadow() {
    const s = 2.6
    const a = this.v(-s, 0, -s, 0, 1, 0, 0, 0, 6)
    const b = this.v(s, 0, -s, 0, 1, 0, 1, 0, 6)
    const c = this.v(s, 0, s, 0, 1, 0, 1, 1, 6)
    const d = this.v(-s, 0, s, 0, 1, 0, 0, 1, 6)
    this.q(a, b, c, d)
  }

  done() {
    return {
      positions: new Float32Array(this.p),
      normals: new Float32Array(this.n),
      uvs: new Float32Array(this.u),
      materials: new Float32Array(this.m),
      indices: new Uint16Array(this.i),
    }
  }
}

function buildParts() {
  const bBox = new Builder()
  bBox.box(0, 0, 0, 1, 1, 1, 0)
  const goldBox = bBox.done()

  const bNavyBox = new Builder()
  bNavyBox.box(0, 0, 0, 1, 1, 1, 2)
  const navyBox = bNavyBox.done()

  const bSilverBox = new Builder()
  bSilverBox.box(0, 0, 0, 1, 1, 1, 3)
  const silverBox = bSilverBox.done()

  const bBrightBox = new Builder()
  bBrightBox.box(0, 0, 0, 1, 1, 1, 4)
  const brightBox = bBrightBox.done()

  const bRoll = new Builder()
  bRoll.ringZ(0, 0, 0, 0.34, 0.85, 0.72, 48, 0, 1, 2)
  const goldRoll = bRoll.done()

  const bGear = new Builder()
  bGear.ringZ(0, 0, 0, 0.25, 0.78, 0.22, 36, 3, 2, 4)
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2
    bGear.box(Math.cos(a) * 0.85, Math.sin(a) * 0.85, 0, 0.22, 0.22, 0.22, 4)
  }
  const gear = bGear.done()

  const bCyl = new Builder()
  bCyl.cylZ(0, 0, 0, 0.5, 1, 32, 3, 4)
  const silverCyl = bCyl.done()

  const bShadow = new Builder()
  bShadow.shadow()
  const shadow = bShadow.done()

  return { goldBox, navyBox, silverBox, brightBox, goldRoll, gear, silverCyl, shadow }
}

function compileShader(gl, type, source) {
  const s = gl.createShader(type)
  gl.shaderSource(s, source)
  gl.compileShader(s)
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error('Shader error')
  return s
}

function uploadMesh(gl, program, mesh) {
  const vao = gl.createVertexArray()
  gl.bindVertexArray(vao)
  const bind = (name, data, size) => {
    const loc = gl.getAttribLocation(program, name)
    const buf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW)
    if (loc !== -1) {
      gl.enableVertexAttribArray(loc)
      gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0)
    }
  }
  bind('aPosition', mesh.positions, 3)
  bind('aNormal', mesh.normals, 3)
  bind('aUv', mesh.uvs, 2)
  bind('aMaterial', mesh.materials, 1)
  const ib = gl.createBuffer()
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib)
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mesh.indices, gl.STATIC_DRAW)
  gl.bindVertexArray(null)
  return { vao, count: mesh.indices.length }
}

function drawScene(scene, t, draw) {
  draw('shadow', tMat(0, -1.35, 0))

  if (scene === 'products') {
    draw('goldRoll', mulMat4(tMat(-1.35, Math.sin(t) * 0.08, 0.1), mulMat4(ryMat(t * 0.7), rxMat(0.2))))
    draw('goldRoll', mulMat4(tMat(0, 0.25 + Math.cos(t * 1.1) * 0.08, -0.2), mulMat4(sMat(1.25, 1.25, 1.25), mulMat4(ryMat(-t * 0.55), rxMat(0.15)))))
    draw('goldRoll', mulMat4(tMat(1.38, -0.1 + Math.sin(t * 1.3) * 0.08, 0.2), mulMat4(sMat(0.85, 0.85, 0.85), mulMat4(ryMat(t * 0.9), rxMat(-0.2)))))
  } else if (scene === 'industries') {
    draw('navyBox', mulMat4(tMat(0, -0.95, 0), sMat(3.4, 0.22, 1.4)))
    draw('gear', mulMat4(tMat(-1.1, 0.2, -0.1), rzMat(t * 0.8)))
    draw('gear', mulMat4(tMat(0.25, -0.15, 0.1), mulMat4(sMat(0.85, 0.85, 0.85), rzMat(-t * 0.95))))
    draw('gear', mulMat4(tMat(1.25, 0.35, -0.15), mulMat4(sMat(0.65, 0.65, 0.65), rzMat(t * 1.2))))
    const slide = ((t * 0.7) % 2.8) - 1.4
    draw('goldBox', mulMat4(tMat(slide, -0.58, 0.25), sMat(0.55, 0.45, 0.55)))
  } else if (scene === 'capabilities') {
    // Large 3D Jumbo Roll Slitting & Rewinding assembly
    draw('navyBox', mulMat4(tMat(0, -0.92, 0), sMat(3.8, 0.22, 1.6)))
    draw('goldRoll', mulMat4(tMat(-1.35, 0.22, 0), mulMat4(sMat(0.95, 0.95, 1.45), rzMat(-t * 0.8))))
    draw('silverCyl', mulMat4(tMat(-0.2, -0.1, 0), mulMat4(sMat(0.32, 0.32, 1.45), rzMat(-t * 2.5))))
    draw('brightBox', mulMat4(tMat(0.05, -0.18, 0), sMat(2.4, 0.04, 1.05)))
    draw('gear', mulMat4(tMat(0.15, 0.35, 0), mulMat4(sMat(0.55, 0.55, 0.9), rzMat(-t * 3.0))))
    for (const z of [-0.42, 0, 0.42]) {
      draw('goldRoll', mulMat4(tMat(1.32, 0.12, z), mulMat4(sMat(0.55, 0.55, 0.42), rzMat(-t * 1.3))))
    }
  } else if (scene === 'about') {
    // 3D Industrial Factory Plant Complex
    draw('navyBox', mulMat4(tMat(0, -0.95, 0), sMat(3.8, 0.22, 2.0)))
    draw('navyBox', mulMat4(tMat(-0.9, 0.05, -0.2), sMat(1.4, 1.7, 1.2)))
    draw('silverBox', mulMat4(tMat(0.6, -0.2, 0.1), sMat(1.5, 1.2, 1.1)))
    draw('brightBox', mulMat4(tMat(-0.9, 0.98, -0.2), sMat(1.5, 0.12, 1.3)))
    draw('goldRoll', mulMat4(tMat(0.6, 0.78, 0.1), mulMat4(ryMat(t * 0.6), sMat(0.65, 0.65, 0.65))))
  } else if (scene === 'contact') {
    // 3D Communication Network Hub
    draw('brightBox', mulMat4(tMat(0, 0.1, 0), mulMat4(ryMat(t * 0.6), rxMat(t * 0.4))))
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + t * 0.45
      const x = Math.cos(a) * 1.55
      const z = Math.sin(a) * 0.95
      const y = Math.sin(t * 1.2 + i) * 0.25
      draw('goldBox', mulMat4(tMat(x, y, z), mulMat4(sMat(0.42, 0.42, 0.42), ryMat(t + i))))
      draw('silverCyl', mulMat4(tMat(x * 0.5, y * 0.5, z * 0.5), mulMat4(ryMat(-a + Math.PI / 2), sMat(0.08, 0.08, 1.4))))
    }
  } else if (scene === 'inventory' || scene === 'receive-stock') {
    // 3D Warehouse Storage Racks & Moving Inventory Crates
    draw('navyBox', mulMat4(tMat(-1.05, 0, -0.4), sMat(1.4, 2.0, 0.9)))
    draw('navyBox', mulMat4(tMat(1.05, 0, -0.4), sMat(1.4, 2.0, 0.9)))
    for (const [x, y] of [[-1.3, 0.5], [-0.8, 0.5], [-1.05, -0.35], [0.85, 0.5], [1.25, -0.35]]) {
      draw('goldBox', mulMat4(tMat(x, y, 0.15), sMat(0.45, 0.45, 0.45)))
    }
    const moveX = Math.sin(t * 0.9) * 0.85
    draw('brightBox', mulMat4(tMat(moveX, -0.75, 0.65), mulMat4(sMat(0.55, 0.48, 0.55), ryMat(t * 0.4))))
  } else if (scene === 'vendors') {
    // 3D Connected Vendor Business Network
    draw('brightBox', mulMat4(tMat(0, 0.15, 0), mulMat4(sMat(0.75, 0.95, 0.75), ryMat(t * 0.35))))
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + 0.4
      const x = Math.cos(a) * 1.55
      const z = Math.sin(a) * 0.85
      draw('silverBox', mulMat4(tMat(x, -0.1 + Math.sin(t + i) * 0.15, z), sMat(0.48, 0.75, 0.48)))
      draw('goldBox', mulMat4(tMat(x * 0.5, 0, z * 0.5), mulMat4(ryMat(-a), sMat(1.2, 0.06, 0.06))))
    }
  } else if (scene === 'purchases' || scene === 'stock-history') {
    // 3D Purchase Invoices & Transaction Timeline
    draw('navyBox', mulMat4(tMat(0, -0.9, 0), sMat(3.4, 0.14, 1.2)))
    for (let i = 0; i < 4; i++) {
      const x = -1.2 + i * 0.8
      const y = -0.1 + Math.sin(t * 1.4 - i * 0.8) * 0.24
      draw(i % 2 === 0 ? 'goldBox' : 'silverBox', mulMat4(tMat(x, y, 0), mulMat4(sMat(0.52, 0.85, 0.18), ryMat(0.25))))
    }
  } else if (scene === 'adjustments' || scene === 'tape-cutting') {
    // 3D Stock Quantity Increasing & Decreasing Columns
    const upH = 0.8 + (Math.sin(t * 1.5) * 0.5 + 0.5) * 0.9
    const dnH = 0.8 + (Math.cos(t * 1.5) * 0.5 + 0.5) * 0.9
    draw('brightBox', mulMat4(tMat(-0.95, -0.95 + upH / 2, 0), sMat(0.65, upH, 0.65)))
    draw('silverBox', mulMat4(tMat(0.95, -0.95 + dnH / 2, 0), sMat(0.65, dnH, 0.65)))
    draw('goldRoll', mulMat4(tMat(0, 0.2, 0.2), mulMat4(sMat(0.65, 0.65, 0.65), rzMat(-t))))
  } else if (scene === 'low-stock') {
    // 3D Low Stock Inventory Boxes & Warning Beacon
    const level = 0.35 + (Math.cos(t * 1.4) * 0.5 + 0.5) * 0.85
    draw('navyBox', mulMat4(tMat(-0.85, -0.3, 0), sMat(0.85, 0.85, 0.85)))
    draw('goldBox', mulMat4(tMat(-0.85, 0.35, 0), sMat(0.65, 0.55, 0.65)))
    draw('brightBox', mulMat4(tMat(0.85, -0.95 + level / 2, 0), sMat(0.75, level, 0.75)))
    const pulse = 0.45 + Math.sin(t * 3.2) * 0.12
    draw('brightBox', mulMat4(tMat(0.85, 0.65, 0), mulMat4(sMat(pulse, pulse, pulse), ryMat(t * 1.5))))
  } else {
    // Admin Dashboard, Analytics & Reports, Employee Dashboard: Large 3D Bar Charts + Floating Ring
    const heights = [0.7, 1.35, 1.0, 1.75, 1.25]
    heights.forEach((baseH, idx) => {
      const h = baseH + Math.sin(t * 1.6 + idx * 0.9) * 0.28
      draw(idx % 2 === 0 ? 'brightBox' : 'goldBox', mulMat4(tMat(-1.3 + idx * 0.65, -0.95 + h / 2, 0), sMat(0.42, h, 0.42)))
    })
    draw('goldRoll', mulMat4(tMat(1.25, 0.45, -0.3), mulMat4(sMat(0.62, 0.62, 0.32), mulMat4(ryMat(t * 0.8), rxMat(0.35)))))
  }
}

export default function Scene3DStage({ scene = 'analytics', compact = false }) {
  const containerRef = useRef(null)
  const canvasRef = useRef(null)
  const [fallback, setFallback] = useState(false)
  const revealRef = useRef(0)

  useEffect(() => {
    revealRef.current = 0
  }, [scene])

  useEffect(() => {
    const canvas = canvasRef.current
    const container = containerRef.current
    if (!canvas || !container) return

    const gl = canvas.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'high-performance' })
    if (!gl) {
      setFallback(true)
      return
    }

    let program
    let gpu
    let uProjection, uView, uModel, uNormalMatrix, uCameraPos
    try {
      const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER)
      const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER)
      program = gl.createProgram()
      gl.attachShader(program, vs)
      gl.attachShader(program, fs)
      gl.linkProgram(program)
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error('Link failed')

      const parts = buildParts()
      gpu = Object.fromEntries(
        Object.entries(parts).map(([k, v]) => [k, uploadMesh(gl, program, v)]),
      )

      uProjection = gl.getUniformLocation(program, 'uProjection')
      uView = gl.getUniformLocation(program, 'uView')
      uModel = gl.getUniformLocation(program, 'uModel')
      uNormalMatrix = gl.getUniformLocation(program, 'uNormalMatrix')
      uCameraPos = gl.getUniformLocation(program, 'uCameraPos')
    } catch {
      setFallback(true)
      return
    }

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let isTabHidden = document.hidden
    let isVisible = true
    let rafId = 0
    let startTime = performance.now()
    let width = 640
    let height = 320

    function resize() {
      const rect = container.getBoundingClientRect()
      width = Math.max(280, rect.width)
      height = Math.max(200, rect.height)
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      gl.viewport(0, 0, canvas.width, canvas.height)
    }

    resize()

    function render(elapsed) {
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
      gl.enable(gl.DEPTH_TEST)
      gl.enable(gl.BLEND)
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA)

      revealRef.current = reducedMotion ? 1 : Math.min(1, revealRef.current + 0.035)
      const ease = 1 - Math.pow(1 - revealRef.current, 3)

      const aspect = width / Math.max(1, height)
      const baseZ = aspect < 1.3 ? 5.6 : 4.5
      const camZ = baseZ + (1 - ease) * 1.4
      const camX = reducedMotion ? 0.25 : Math.sin(elapsed * 0.35) * 0.55
      const camY = 0.85 + (1 - ease) * 0.45
      const cameraPos = [camX, camY, camZ]

      const projection = createPerspective((36 * Math.PI) / 180, aspect, 0.1, 25.0)
      const view = lookAt(cameraPos, [0, -0.1, 0], [0, 1, 0])

      gl.useProgram(program)
      gl.uniformMatrix4fv(uProjection, false, projection)
      gl.uniformMatrix4fv(uView, false, view)
      gl.uniform3fv(uCameraPos, cameraPos)

      const draw = (name, model) => {
        gl.uniformMatrix4fv(uModel, false, model)
        gl.uniformMatrix3fv(uNormalMatrix, false, normalMat3(model))
        gl.bindVertexArray(gpu[name].vao)
        gl.drawElements(gl.TRIANGLES, gpu[name].count, gl.UNSIGNED_SHORT, 0)
      }

      drawScene(scene, reducedMotion ? 1.2 : elapsed, draw)
    }

    function tick(now) {
      if (isTabHidden || !isVisible || reducedMotion) return
      render((now - startTime) / 1000)
      rafId = window.requestAnimationFrame(tick)
    }

    if (reducedMotion) {
      render(1.2)
    } else {
      rafId = window.requestAnimationFrame(tick)
    }

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true
        if (!isVisible) cancelAnimationFrame(rafId)
        else if (!reducedMotion && !isTabHidden) {
          cancelAnimationFrame(rafId)
          rafId = window.requestAnimationFrame(tick)
        }
      },
      { threshold: 0.05 },
    )
    observer.observe(container)

    const onVis = () => {
      isTabHidden = document.hidden
      if (isTabHidden) cancelAnimationFrame(rafId)
      else if (!reducedMotion && isVisible) {
        cancelAnimationFrame(rafId)
        rafId = window.requestAnimationFrame(tick)
      }
    }

    window.addEventListener('resize', resize)
    document.addEventListener('visibilitychange', onVis)
    return () => {
      cancelAnimationFrame(rafId)
      observer.disconnect()
      window.removeEventListener('resize', resize)
      document.removeEventListener('visibilitychange', onVis)
    }
  }, [scene])

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`relative flex w-full items-center justify-center overflow-hidden ${compact ? 'h-[220px] sm:h-[260px] lg:h-[290px]' : 'h-[260px] sm:h-[310px] lg:h-[360px]'
        }`}
    >
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[75%] w-[75%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#D4A843]/10 blur-[90px]" />
      {fallback ? (
        <div className="flex h-full w-full items-center justify-center rounded-xl border border-[#8A692F]/35 bg-[#101F3D]/60 text-xs font-medium uppercase tracking-widest text-[#D4A843]">
          Motobond 3D Stage · {scene}
        </div>
      ) : (
        <canvas ref={canvasRef} className="relative z-10 block h-full w-full" />
      )}
    </div>
  )
}
