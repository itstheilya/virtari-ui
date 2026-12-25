import { Carousel, CarouselSlide } from "@virtari-packages/react-carousel";
import contour from "../prints/contour.avif";
import film from "../prints/film.avif";
import dusk from "../prints/hero-dark.avif";
import dawn from "../prints/hero-light.avif";
import molten from "../prints/molten.avif";
import { Scene } from "./Scene";

const PRINTS = [
  [film, "Thin Film", "Edition of 40"],
  [molten, "Molten", "Edition of 25"],
  [contour, "Contour Study", "Open edition"],
  [dusk, "Dusk", "Edition of 60"],
  [dawn, "First Light", "Edition of 60"],
] as const;

/** A print shop's gallery: large pictures in a carousel. */
export function Gallery() {
  return (
    <Scene title="The print room" hint="Swipe through the prints." layout="wide">
      <Carousel className="lab-gallery" effect="reveal" navigation pagination variant="inside">
        {PRINTS.map(([src, name, edition]) => (
          <CarouselSlide key={name}>
            <figure className="lab-gallery__print">
              <img src={src} alt="" loading="lazy" />
              <figcaption><strong>{name}</strong><span>{edition}</span></figcaption>
            </figure>
          </CarouselSlide>
        ))}
      </Carousel>
    </Scene>
  );
}
