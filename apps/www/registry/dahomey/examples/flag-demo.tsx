/*
 * Three flags for the demo: 4:3 and square drawings from flag-icons (MIT,
 * Copyright (c) 2013 Panayiotis Lipiridis), circles from circle-flags (MIT,
 * Copyright (c) 2026 HatScripts). In a project, install each flag with
 * @dahomey/flag-<code>, or pick any of them on /drapeaux.
 */
import { defineFlag, Flag, FLAG_SHAPES } from "@/registry/dahomey/ui/flag";

defineFlag({"id":"bj","name":"Bénin","en":"Benin","rect":{"viewBox":"0 0 640 480","body":"<defs><clipPath id=\"f-bj-rect-a\"><path fill=\"gray\" d=\"M67.6-154h666v666h-666z\"/></clipPath></defs><g clip-path=\"url(#f-bj-rect-a)\" transform=\"matrix(.961 0 0 .7207 -65 111)\"><g fill-rule=\"evenodd\" stroke-width=\"1pt\"><path fill=\"#319400\" d=\"M0-154h333v666H0z\"/><path fill=\"#ffd600\" d=\"M333-154h666v333H333z\"/><path fill=\"#de2110\" d=\"M333 179h666v333H333z\"/></g></g>"},"square":{"viewBox":"0 0 512 512","body":"<defs><clipPath id=\"f-bj-square-a\"><path fill=\"gray\" d=\"M67.6-154h666v666h-666z\"/></clipPath></defs><g clip-path=\"url(#f-bj-square-a)\" transform=\"translate(-52 118.4)scale(.7688)\"><g fill-rule=\"evenodd\" stroke-width=\"1pt\"><path fill=\"#319400\" d=\"M0-154h333v666H0z\"/><path fill=\"#ffd600\" d=\"M333-154h666v333H333z\"/><path fill=\"#de2110\" d=\"M333 179h666v333H333z\"/></g></g>"},"circle":{"viewBox":"0 0 512 512","body":"<mask id=\"f-bj-circle-a\"><circle cx=\"256\" cy=\"256\" r=\"256\" fill=\"#fff\"/></mask><g mask=\"url(#f-bj-circle-a)\"><path fill=\"#6da544\" d=\"M0 0h189.2l54 257.6-54 254.4H0z\"/><path fill=\"#ffda44\" d=\"M189.2 0H512v256l-159 53.5L189.1 256z\"/><path fill=\"#d80027\" d=\"M189.2 256H512v256H189.2z\"/></g>"}});

defineFlag({"id":"tg","name":"Togo","en":"Togo","rect":{"viewBox":"0 0 640 480","body":"<defs><clipPath id=\"f-tg-rect-a\"><path fill-opacity=\".7\" d=\"M0 0h682.7v512H0z\"/></clipPath></defs><g fill-rule=\"evenodd\" clip-path=\"url(#f-tg-rect-a)\" transform=\"scale(.9375)\"><path fill=\"#ffe300\" d=\"M0 0h767.6v512H0z\"/><path fill=\"#118600\" d=\"M0 208.1h767.6V311H0zM0 .2h767.6v102.9H0z\"/><path fill=\"#d80000\" d=\"M0 .3h306.5v310.6H0z\"/><path fill=\"#fff\" d=\"M134.4 128.4c0-.8 18.9-53 18.9-53l17 52.2s57.4 1.7 57.4.8-45.3 34.3-45.3 34.3 21.4 60 20.5 58.2-49.6-36-49.6-36-49.7 34.3-48.8 34.3c.8 0 18.8-56.5 18.8-56.5l-44.5-33.4z\"/><path fill=\"#118600\" d=\"M0 409.2h767.6V512H0z\"/></g>"},"square":{"viewBox":"0 0 512 512","body":"<defs><clipPath id=\"f-tg-square-a\"><path fill-opacity=\".7\" d=\"M0-.2h496.3V496H0z\"/></clipPath></defs><g fill-rule=\"evenodd\" clip-path=\"url(#f-tg-square-a)\" transform=\"translate(0 .3)scale(1.0316)\"><path fill=\"#ffe300\" d=\"M0-.2h744V496H0z\"/><path fill=\"#118600\" d=\"M0 201.5h744v99.7H0zM0 0h744v99.7H0z\"/><path fill=\"#d80000\" d=\"M0 0h297.1v301.2H0z\"/><path fill=\"#fff\" d=\"M130.3 124.3c0-.9 18.3-51.5 18.3-51.5l16.6 50.6s55.6 1.7 55.6.8-44 33.2-44 33.2 20.7 58.1 19.9 56.5-48.1-34.9-48.1-34.9-48.2 33.2-47.3 33.2 18.2-54.7 18.2-54.7L76.4 125z\"/><path fill=\"#118600\" d=\"M0 396.4h744v99.7H0z\"/></g>"},"circle":{"viewBox":"0 0 512 512","body":"<mask id=\"f-tg-circle-a\"><circle cx=\"256\" cy=\"256\" r=\"256\" fill=\"#fff\"/></mask><g mask=\"url(#f-tg-circle-a)\"><path fill=\"#496e2d\" d=\"M256 0h256v102.4L483.8 151l28.2 53.8v102.4l-30.5 50.7 30.5 51.7V512H0V409.6l34.7-51L0 307.1z\"/><path fill=\"#ff9811\" d=\"M0 44.5v423V256z\"/><path fill=\"#ffda44\" d=\"M231.7 102.4v102.4H512V102.4zM0 307.2v102.4h512V307.2H256l-128.2-26.4z\"/><path fill=\"#d80027\" d=\"M256 307.2V0H0v307.2z\"/><path fill=\"#eee\" d=\"m141.4 122.4 16.5 51h53.7L168 205l16.6 51-43.4-31.5L98 256l16.5-51L71 173.5h53.7z\"/></g>"}});

defineFlag({"id":"ng","name":"Nigeria","en":"Nigeria","rect":{"viewBox":"0 0 640 480","body":"<g fill-rule=\"evenodd\" stroke-width=\"1pt\"><path fill=\"#fff\" d=\"M0 0h640v480H0z\"/><path fill=\"#008753\" d=\"M426.6 0H640v480H426.6zM0 0h213.3v480H0z\"/></g>"},"square":{"viewBox":"0 0 512 512","body":"<g fill-rule=\"evenodd\" stroke-width=\"1pt\"><path fill=\"#fff\" d=\"M0 0h512v512H0z\"/><path fill=\"#008753\" d=\"M341.3 0H512v512H341.3zM0 0h170.7v512H0z\"/></g>"},"circle":{"viewBox":"0 0 512 512","body":"<mask id=\"f-ng-circle-a\"><circle cx=\"256\" cy=\"256\" r=\"256\" fill=\"#fff\"/></mask><g mask=\"url(#f-ng-circle-a)\"><path fill=\"#6da544\" d=\"M0 0v512h160l96-64 96 64h160V0H352l-96 64-96-64Z\"/><path fill=\"#eee\" d=\"M160 0h192v512H160Z\"/></g>"}});

const LABELS = { rect: "4:3", square: "1:1", circle: "Cercle", rounded: "Arrondi", wave: "Ondulé" } as const;

export default function FlagDemo() {
  return (
    <div className="grid gap-4">
      {FLAG_SHAPES.map((shape) => (
        <div key={shape} className="flex items-center gap-5">
          <span className="w-20 text-sm text-muted-foreground">{LABELS[shape]}</span>
          {["bj", "tg", "ng"].map((code) => (
            <Flag key={code} code={code} shape={shape} size={36} />
          ))}
        </div>
      ))}
    </div>
  );
}
