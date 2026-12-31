/* Wedding invitation designed by Naveen Kumar (instagram.com/naveen_k_24). */

/*
  The five designs. Each one's artwork is in assets/<name>, its colours and
  layout are in themes.css, and the way it opens and changes slides is here.

  start: how long after the tap the first slide's text begins to appear.
  particles: how many petals, leaves or stars drift over the slides.
*/
const THEMES = (() => {
  const SMOOTH = "cubic-bezier(0.76, 0, 0.24, 1)";
  const both = (options) => ({ easing: SMOOTH, fill: "both", ...options });
  const reach = () => Math.hypot(innerWidth, innerHeight) / 2 + 20;
  const recede = (under, timing) => under.animate({ scale: ["1", "1.15"], opacity: ["1", "0.25"] }, timing);

  // Openings

  const lightUp = (light, thin, line, full) => light.animate([
    { scale: thin, opacity: 1 },
    { scale: line, opacity: 1, offset: 0.35 },
    { scale: full, opacity: 0 },
  ], both({ duration: 1700, easing: "ease-in-out" }));

  const doorsSlideApart = ({ doors, light }) => [
    lightUp(light, "0.025 0", "0.025 1", "1 1"),
    ...doors.map((door, index) => door.animate(
      { translate: ["0", index ? "102%" : "-102%"] },
      both({ duration: 2000, delay: 500, easing: "cubic-bezier(0.7, 0, 0.2, 1)" }),
    )),
  ];

  const doorsLiftApart = ({ doors, light }) => [
    lightUp(light, "0 0.025", "1 0.025", "1 1"),
    ...doors.map((door, index) => door.animate(
      { translate: ["0", index ? "0 102%" : "0 -102%"] },
      both({ duration: 1900, delay: 450, easing: "cubic-bezier(0.7, 0, 0.2, 1)" }),
    )),
  ];

  // Light pours through the gap, then fades to show the first slide standing behind the doors.
  const doorsSwingOpen = ({ cover, doors, light }) => [
    cover.animate([
      { backgroundColor: "rgb(44 4 16)" },
      { backgroundColor: "rgb(44 4 16)", offset: 0.4 },
      { backgroundColor: "rgb(44 4 16 / 0%)", offset: 0.68 },
      { backgroundColor: "rgb(44 4 16 / 0%)" },
    ], both({ duration: 2950, easing: "linear" })),
    light.animate([
      { opacity: 1, scale: "0.7" },
      { opacity: 1, scale: "1.1", offset: 0.45 },
      { opacity: 0, scale: "1.6", offset: 0.85 },
      { opacity: 0, scale: "1.6" },
    ], both({ duration: 2950, easing: "linear" })),
    ...doors.map((door, index) => door.animate(
      { transform: ["rotateY(0deg)", `rotateY(${index ? -124 : 124}deg)`], filter: ["brightness(1)", "brightness(0.35)"] },
      both({ duration: 2700, delay: 250, easing: "cubic-bezier(0.55, 0, 0.3, 1)" }),
    )),
  ];

  // The cloth is gathered most at the height where a curtain would be tied back.
  const curtainShape = (index, pull) => {
    const points = Array.from({ length: 25 }, (_, step) => {
      const y = step / 24;
      const gathered = y < 0.62 ? 0.3 + 0.7 * Math.sin((y / 0.62) * Math.PI / 2) ** 2 : 1 - 0.35 * ((y - 0.62) / 0.38) ** 1.4;
      const edge = 100 - 100 * pull * gathered;
      return `${index ? 100 - edge : edge}% ${y * 100}%`;
    });
    return `polygon(${index ? "100% 0" : "0 0"}, ${points.join(", ")}, ${index ? "100% 100%" : "0 100%"})`;
  };

  const curtainsDraw = ({ cover, doors }) => [
    ...cover.querySelectorAll(".medallion"),
  ].map((medallion) => medallion.animate({ scale: ["1", "1.3"], opacity: [1, 0] }, both({ duration: 750, easing: "ease-in" }))).concat(
    doors.map((door, index) => door.animate([
      { clipPath: curtainShape(index, 0), transform: "none" },
      { clipPath: curtainShape(index, 0.62), transform: "scaleX(0.72)", offset: 0.55 },
      { clipPath: curtainShape(index, 0.8), transform: `translateX(${index ? 45 : -45}%) scaleX(0.4)` },
    ], both({ duration: 2500, delay: 450, easing: "ease-in-out" }))),
    cover.animate({ translate: ["0 0", "0 -110%"] }, both({ duration: 1500, delay: 1300, easing: "ease-in", pseudoElement: "::before" })),
  );

  // The first slide appears inside the ring of moons, which then grows past the edges of the screen.
  const portalOpens = ({ cover, doors, deck }) => {
    const ring = cover.querySelector(".medallion").offsetWidth * (138 / 480);
    const grow = reach() / ring;
    const timing = both({ duration: 2700, easing: "linear" });
    return [
      deck.animate([
        { clipPath: `circle(${ring}px)`, opacity: 0, easing: "ease-in" },
        { clipPath: `circle(${ring}px)`, opacity: 1, offset: 0.3, easing: "cubic-bezier(0.7, 0, 0.5, 1)" },
        { clipPath: `circle(${ring * grow}px)`, opacity: 1 },
      ], timing),
      ...doors.map((door) => door.querySelector(".medallion").animate([
        { scale: "1", rotate: "0deg", easing: "ease-in" },
        { scale: "1", rotate: "50deg", offset: 0.3, easing: "cubic-bezier(0.7, 0, 0.5, 1)" },
        { scale: `${grow}`, rotate: "140deg" },
      ], timing)),
      ...doors.map((door) => door.querySelector(".plate").animate({ opacity: [1, 0] }, both({ duration: 700 }))),
    ];
  };

  // Changes. Each describes the top slide opening; going back plays it in reverse.

  const splitSideways = ({ top, under, edges }, options) => {
    const timing = both({ duration: 1200, ...options });
    return [
      top.animate({ clipPath: ["inset(0 50%)", "inset(0 0%)"] }, timing),
      recede(under, timing),
      ...edges.map((edge, index) => edge.animate({ opacity: [1, 1], translate: ["0", index ? "50vw" : "-50vw"] }, timing)),
    ];
  };

  const splitUpwards = ({ top, under, edges }, options) => {
    const timing = both({ duration: 1150, ...options });
    return [
      top.animate({ clipPath: ["inset(50% 0)", "inset(0% 0)"] }, timing),
      recede(under, timing),
      ...edges.map((edge, index) => edge.animate({ opacity: [1, 1], translate: ["0", index ? "0 50vh" : "0 -50vh"] }, timing)),
    ];
  };

  const throughArch = ({ top, under, edges: [border] }, options) => {
    const shape = getComputedStyle(document.documentElement).getPropertyValue("--arch-shape");
    const points = [...shape.matchAll(/([\d.]+)% ([\d.]+)%/g)].map(([, x, y]) => [x / 100 - 0.5, y / 100 - 0.62]);
    const arch = (height) => `polygon(${points.map(([x, y]) => `${innerWidth / 2 + x * 0.75 * height}px ${innerHeight / 2 + y * height}px`).join(", ")})`;
    const full = Math.max(innerWidth / 0.75, innerHeight) * 4.5;
    const timing = both({ duration: 1500, easing: "cubic-bezier(0.8, 0, 0.75, 0.35)", ...options });
    return [
      top.animate({ clipPath: [arch(0), arch(full)] }, timing),
      border.animate({ opacity: [1, 1], clipPath: [arch(10), arch(full * 1.012 + 10)] }, timing),
      recede(under, timing),
    ];
  };

  const throughCircle = ({ top, under, edges: [ring] }, options) => {
    const timing = both({ duration: 1300, ...options });
    const size = `${reach() * 2}px`;
    return [
      top.animate({ clipPath: ["circle(0px)", `circle(${reach()}px)`] }, timing),
      ring.animate({ opacity: [1, 1], width: ["0px", size], height: ["0px", size] }, timing),
      recede(under, timing),
    ];
  };

  const veilLifts = ({ top, under }, options) => {
    const timing = both({ duration: 1500, easing: "ease-in-out", ...options });
    const veil = "linear-gradient(115deg, #000 46%, transparent 54%)";
    return [
      top.animate({ maskImage: [veil, veil], maskSize: ["300% 100%", "300% 100%"], maskPosition: ["100% 0", "0% 0"] }, timing),
      under.animate({ scale: ["1", "1.08"], opacity: ["1", "0"] }, timing),
    ];
  };

  return {
    gold: { start: 1250, particles: 0, open: doorsSlideApart, change: splitSideways },
    royal: { start: 1500, particles: 9, open: doorsSwingOpen, change: throughArch },
    rose: { start: 1500, particles: 13, open: curtainsDraw, change: veilLifts },
    midnight: { start: 1500, particles: 16, open: portalOpens, change: throughCircle },
    green: { start: 1150, particles: 6, open: doorsLiftApart, change: splitUpwards },
  };
})();

// Adding ?theme=royal to the page address previews a design without changing config.js.
document.documentElement.dataset.theme = (() => {
  const preview = new URLSearchParams(location.search).get("theme");
  const chosen = (typeof INVITATION !== "undefined" && INVITATION.theme) || "gold";
  return Object.hasOwn(THEMES, preview) ? preview : chosen.trim().toLowerCase();
})();
