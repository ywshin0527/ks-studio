/* 별하 모델이 쓰는 작은 도구 (three의 BufferGeometryUtils 가운데 필요한 것만) */
import { mergeGeometries, BufferGeometry, Float32BufferAttribute } from 'three';
export { mergeGeometries };
export function mergeVertices(g, tol = 1e-4) {
  const p = g.attributes.position, m = new Map(), P = [], I = []; for (let k = 0, n = g.index ? g.index.count : p.count; k < n; k++) { const i = g.index ? g.index.getX(k) : k, x = p.getX(i), y = p.getY(i), z = p.getZ(i), h = Math.round(x / tol) + ',' + Math.round(y / tol) + ',' + Math.round(z / tol); let q = m.get(h); if (q === undefined) { q = P.length / 3; m.set(h, q); P.push(x, y, z); } I.push(q); }
  const o = new BufferGeometry(); o.setAttribute('position', new Float32BufferAttribute(P, 3)); o.setIndex(I); return o;
}
