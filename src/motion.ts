const { sin, cos, PI } = Math;
const ease = (x: number) => 0.5 - 0.5 * cos(PI * Math.min(1, Math.max(0, x)));

export function createPose(figure: HTMLElement) {
  const parts = new Map(Array.from(figure.querySelectorAll("[id]"), node => [node.id, node]));
  const part = (id: string) => parts.get(id)!;
  function update(id: string, attribute: string, value: string) {
    const node = part(id);
    if (node.getAttribute(attribute) !== value) node.setAttribute(attribute, value);
  }
  const transform = (id: string, value: string) => update(id, "transform", value);
  const show = (id: string, on: boolean) => update(id, "opacity", on ? "1" : "0");
  const caption = part("delivery");

  return function pose(t: number) {
    const motion = (a: number, b: number) => ease((t - a) / (b - a));
    const bump = (a: number, b: number, c: number) => motion(a, b) - motion(b, c);
    const sway = sin(4 * PI * t / 5900);
    const wind = bump(0, 350, 640) + bump(2350, 2720, 3070);
    const hit = bump(1390, 1510, 1830);
    const caught = motion(3750, 3880) - motion(4890, 5240);
    const lean = bump(540, 890, 1490) + bump(2950, 3300, 3900);
    const draw = wind * 64 + 28 * bump(2110, 2220, 2500);
    const ax = 311 - 25 * wind + 25 * lean, ay = 252 + draw - 38 * lean;
    const bx = 422 + 28 * caught, by = 287 + 39 * caught;
    const sleepy = motion(190, 545) - motion(1390, 1490);
    update("snooze", "opacity", String(sleepy));
    transform("snooze", `translate(0 ${14 * (1 - sleepy)})`);
    const far = 17 * sleepy + 8 * caught;

    transform("left", `translate(184 352) rotate(${7*lean-9*wind+2*sway}) scale(1 ${1+.035*sway-.09*wind}) translate(-184 -352)`);
    transform("right", `translate(542 412) scale(${1+.14*hit} ${1-.19*hit+.019*sway}) rotate(${3*sleepy-3*caught}) translate(-542 -412)`);
    transform("tail", `rotate(${3*sway-3*lean+4*wind} 142 353)`);
    transform("wag", `rotate(${(6+18*caught)*sin(12*PI*t/5900)} 596 360)`);
    transform("ear", `rotate(${-22*hit+7*caught} 585 129)`);
    const ankleX = 72 - 12*lean + 15*wind, ankleY = 411 - 17*lean - 2*wind;
    transform("kick", `translate(${ankleX} ${ankleY}) rotate(${68+15*lean-20*wind})`);
    update("lLeg", "d", `M154 350 C151 ${423-8*lean+10*wind} 124 ${421-21*lean+4*wind} ${ankleX} ${ankleY}`);
    update("plant", "d", `M207 352 Q${227+10*lean-14*wind} 400 239 449`);
    update("tossArm", "d", `M227 329 Q${285+40*lean} ${392+draw*.6-76*lean} ${ax} ${ay}`);
    transform("tossPaw", `translate(${ax} ${ay}) rotate(${46-34*lean}) scale(.81)`);
    update("reach", "d", `M529 321 Q393 336 ${bx+2} ${by-44+far}`);
    transform("farPaw", `translate(${bx+2} ${by-44+far}) rotate(-47) scale(.75)`);
    update("catchArm", "d", `M572 324 Q${504+22*caught} ${409+5*caught} ${bx} ${by+27}`);
    transform("catchPaw", `translate(${bx} ${by+27}) rotate(-61) scale(.82)`);

    // The dog and its paws live in a group translated 98 units to the right.
    let x = ax + 24, y = ay - 38, spin = -12, angle = 0, trail = false;
    function arc(a: number, b: number, x0: number, y0: number, x1: number, y1: number, height: number, turn: number) {
      const u = (t - a) / (b - a);
      x = x0 + (x1 - x0) * u;
      y = y0 + (y1 - y0) * u - 4*u*(1-u)*height;
      angle = Math.atan2(y1-y0-4*(1-2*u)*height, x1-x0) * 180 / PI;
      spin += u * turn;
      trail = u > .15 && u < .87;
    }
    if (t >= 640 && t < 1390) arc(640, 1390, 340, 207, 627, 55, 69, 360);
    if (t >= 1390 && t < 2110) arc(1390, 2110, 627, 55, 335, 214, 64, -360);
    if (t >= 3070 && t < 3750) arc(3070, 3750, 342, 204, 488, 276, 110, 360);
    if (t >= 3750 && t < 5100) {
      x = bx + 66;
      y = by - 11 + 6*sway*caught;
    }
    const size = 1 - motion(4620, 4890) + motion(5140, 5440) + .08*bump(5350, 5440, 5600);
    transform("ball", `translate(${x} ${y}) rotate(${spin}) scale(${size})`);
    if (trail) transform("traces", `translate(${x} ${y}) rotate(${angle}) scale(.64)`);
    show("traces", trail);
    show("bonk", t >= 1380 && t < 1710);
    const shine = motion(3820, 3990) - motion(4450, 4680);
    transform("success", `translate(406 305) scale(${shine}) translate(-406 -305)`);
    show("success", shine > 0);
    const blink = (t > 2300 && t < 2430) || (t > 4300 && t < 4400);
    transform("eyesA", `translate(0 231) scale(1 ${blink ? .06 : 1}) translate(0 -231)`);
    transform("eyesB", `translate(0 215) scale(1 ${1-sleepy*.81}) translate(0 -215)`);
    const ouch = t >= 1390 && t < 1770;
    show("eyesB", !ouch && sleepy < .91);
    show("lids", sleepy >= .91 && !ouch);
    show("squint", ouch);
    show("oops", t >= 1390 && t < 2590);
    show("smile", t < 1390 || t >= 2590);
    for (const [id, cx, cy] of [["pupilsA", 208, 231], ["pupilsB", 615, 215]] as const) {
      const a = Math.atan2(y - cy, x - cx);
      transform(id, `translate(${10*cos(a)} ${15*sin(a)})`);
    }
    const state = t < 1390 || t >= 5140 ? "Sending" : t < 2550 ? "App offline" : t < 3750 ? "Retrying" : "Delivered";
    if (caption.textContent !== state) caption.textContent = state;
  };
}
