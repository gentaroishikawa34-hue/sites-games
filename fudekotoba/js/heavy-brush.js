// Sweep a flat brush across broad strokes. The narrowest tips retain their original outline.
export function heavyBrushMask(rgba, size, weight, seed) {
  const out = new Uint8ClampedArray(rgba);
  const probe = Math.max(1, Math.round(size * .012));
  const reach = size * (.067 + .043 * weight);
  const phase = (seed >>> 0) % 29;
  const directions = [[1,0],[-1,0],[0,1],[0,-1],[.7,.7],[-.7,.7],[.7,-.7],[-.7,-.7]];
  const alpha = (x,y) => x<0 || y<0 || x>=size || y>=size ? 0 : rgba[(y*size+x)*4+3];
  // Draw short overlapping spans from inside the original strokes. Gate each span
  // by nearby ink so isolated hairlines and the tips of sweeps stay fine.
  for (let y=0;y<size;y++) {
    for (let x=0;x<size;x++) {
      if (alpha(x,y)<128) continue;
      let support=0;
      for (const [dx,dy] of directions) {
        if (alpha(x+Math.round(dx*probe),y+Math.round(dy*probe))>128) support++;
      }
      if (support<5) continue;
      const pressure=(support-4)/4;
      const modulation=.76+.24*Math.sin(x/size*7+y/size*5+phase);
      const radius=reach*pressure*modulation;
      const length=Math.ceil(radius);
      // Fill along a slanted nib axis, with a smaller reverse shoulder.
      // A span wholly surrounded by source ink already has its coverage.
      if (alpha(x+length,y-Math.round(length*.48))>245 &&
          alpha(x-Math.ceil(length*.44),y+Math.round(length*.22))>245) continue;
      for (let step=-Math.ceil(length*.44);step<=length;step++) {
        const xx=x+step, yy=y-Math.round(step*.48);
        if(xx<0||yy<0||xx>=size||yy>=size) continue;
        const i=(yy*size+xx)*4+3;
        const edge=step<0?radius*.44+1+step:radius+1-step;
        out[i]=Math.max(out[i],Math.min(255,Math.max(0,edge)*255));
      }
    }
  }
  return out;
}
