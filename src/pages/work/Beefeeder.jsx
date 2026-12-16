// Bloom (butterfly feeder): side-quest template. The story in column 1,
// every picture in columns 2 to 4 at a width its pixels can carry.
import RailPage from "../../components/work/RailPage";
import img1 from "../../assets/flowerfinal1.png";
import img2 from "../../assets/flowercone2.png";
import img3 from "../../assets/flowerUV3.png";
import img4a from "../../assets/flowerblender4a.png";
import img4b from "../../assets/flowerblender4b.png";
import img4c from "../../assets/flower4c.png";
import img5a from "../../assets/flowerexploded5.png";
import img5b from "../../assets/flowerparametric5b.png";
import img6 from "../../assets/flowerparametric6a.png";
import img7a from "../../assets/flowerSTL7a.png";
import img7b from "../../assets/flowerSTL7b.png";
import img8 from "../../assets/flowerfinal8.png";
import img9 from "../../assets/flowertimeline9.png";

const STORY = [
  { src: img1, alt: "It started small: I really like butterflies and bees, so I wanted to 3D-print them a flower for the garden." },
  { src: img2, alt: "My first yellow flower went into the garden, and the ants showed up instead of the butterflies." },
  { src: img4a, alt: "So I made the flower parametric: petal count, length, angle and size could all change without starting over." },
  { src: img4b, alt: "I tuned the stem down to the millimeter to make the climb harder for ants." },
  { src: img5a, alt: "Inside, a small bowl and a sponge hold the sugar water, so nothing pools or spills." },
  { src: img5b, alt: "Wider petals gave the butterflies an easier place to land." },
  { src: img9, alt: "Then I mapped the whole visit from the butterfly's side: searching, approaching, landing, feeding." },
  { src: img3, alt: "That is where I learned butterflies see ultraviolet, and my yellow flower was missing that signal." },
  { src: img4c, alt: "A dotted coat of UV paint on the same print added the cue I couldn't see, but they could." },
  { src: img6, alt: "Twelve variations later, the petal spacing, length and bowl depth felt right." },
  { src: img7a, alt: "Before printing, I checked wall thickness, overhangs and tolerances on the STL." },
  { src: img7b, alt: "The real print showed the petals flex under weight, something the screen never told me." },
  { src: img8, alt: "The finished flower: it reads as a flower to us, and carries an extra UV signal for them." },
];

export default function BeeFeeder() {
  return (
    <RailPage title="Bloom" org="Using a customer journey to uncover insights" photos={STORY}>
      <p>I wanted to 3D-print a flower that butterflies would actually use, so I mapped a day in the life of a butterfly as a customer journey: searching, approaching, landing, feeding.</p>
      <p><strong>A.</strong> I printed a yellow flower and put it in the garden. No butterflies visited.</p>
      <p><strong>B.</strong> I made it parametric, shaping the petals to suit their feet and their landing. Still no butterflies.</p>
      <p><strong>C.</strong> The journey showed that butterflies find flowers with UV vision, so I painted a UV-visible pattern on top. Every butterfly visited, without missing the flower.</p>
    </RailPage>
  );
}
