import { TiltFlipPolaroid } from "@/registry/dahomey/davinciui/tilt-flip-polaroid";

// DavinciUI's demo with a photo of Ganvié and a few French lines on the back.
export default function Preview() {
  return (
    <div className="flex items-center justify-center p-10">
      <TiltFlipPolaroid
        image={{ src: "/demo-media/photos/ganvie-maison.webp", alt: "Une maison sur pilotis à Ganvié" }}
        date="11/07/24"
        backText={"fin d'après-midi sur le lac.\nle vent poussait les pirogues\net nous sommes restés là\njusqu'à la nuit."}
        width={300}
        height={340}
      />
    </div>
  );
}
