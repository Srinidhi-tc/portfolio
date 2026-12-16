// Hearts of Insomnia: side-quest template. The story in column 1, every
// picture in columns 2 to 4 at a width its pixels can carry.
import RailPage from "../../components/work/RailPage";
import heart1 from "../../assets/heart1.png";
import heart3 from "../../assets/heart3.png";
import heart4 from "../../assets/heart4.png";
import heart5 from "../../assets/heart5.png";
import heart6 from "../../assets/heart6.png";
import heart7 from "../../assets/heart7.png";
import heart8 from "../../assets/heart8.png";
import heart9 from "../../assets/heart9.png";
import heart10 from "../../assets/heart10.png";
import heart11 from "../../assets/heart11.png";
import heart12 from "../../assets/heart12.png";

const STORY = [
  { src: heart1, alt: "This began on sleepless nights, with racing thoughts and a heartbeat you can feel." },
  { src: heart3, alt: "Early sketches had sensors, light and sound; we kept only what the heart really needed." },
  { src: heart4, alt: "Most of the time it should just be a bedside lamp, not another health dashboard." },
  { src: heart5, alt: "Then the prototype got messy: wires, LEDs, audio and jumpy sensor readings." },
  { src: heart6, alt: "We tuned it so every little flicker in the signal wouldn't feel like an alarm." },
  { src: heart7, alt: "Fitting the electronics inside while keeping a real heart shape took many rounds." },
  { src: heart8, alt: "Printing showed a seam we hadn't seen on screen, so we kept printing and adjusting." },
  { src: heart9, alt: "The pedestal grew from a plain support into part of the piece, hiding every wire." },
  { src: heart10, alt: "Light became the language: five soft phases, from ordinary lamp to something you notice." },
  { src: heart11, alt: "Sound moved into its own interactive layer, so we could actually tune it." },
  { src: heart12, alt: "We also tried a tiny heart keychain, just to see it leave the nightstand." },
];

export default function HeartsOfInsomnia() {
  return (
    <RailPage title="Hearts of Insomnia" org="CHI 2026 ▴ Interactive Demo" photos={STORY}>
      <p>I built it from scratch. It began as a robotics project, but I wanted to build a night lamp with a better purpose: something people would use to understand their own heart.</p>
      <p>It could help people with insomnia or heart rate issues like tachycardia, and help caretakers in the ICU monitor their patients. It started as an upstream marketing idea for a heart medicine.</p>
      <p>I built it with Arduino and Python, worked with engineering teams to increase the accuracy of the readings, and tested it at the Purdue Build Expo.</p>
      <p>People don't like to display their heart rate in public: 1 in 5 people we met asked for a curtain to be drawn around it. So I also prototyped a keychain and a mobile app for more privacy.</p>
      <p>I documented it in a paper and submitted it to CHI 2026 as an interactive demo. My teammate Bri synced the multimodal sensor data and helped with the lamp's visual and audio outputs.</p>
    </RailPage>
  );
}
