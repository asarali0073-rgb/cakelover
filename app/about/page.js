"use client";
import { Button, useStore } from "../store";
export default function About() {
  const { business, config } = useStore();
  return (
    <>
      <section className="wrap page split">
        <div>
          <h1>About {business.brand}</h1>
          <h3>{business.tagline}</h3>
          <p>
            I’m cakelover, the baker behind {business.brand}. I make each cake
            by hand, from mixing the sponge to piping the last detail. Tell me
            about your celebration, send a sketch or share a photo, and we can
            plan the cake together over WhatsApp.
          </p>
          <Button href="/custom-cake">Design Your Cake</Button>
        </div>
        <img src="/process.webp" alt="Piping buttercream rosettes by hand" />
      </section>
      {config.gallery.length > 0 && (
        <section className="wrap showcase">
          <h2>Studio Gallery</h2>
          <div className="grid">
            {config.gallery.map((g) => (
              <figure key={g.id}>
                <img src={g.photo} alt={g.description} />
                <figcaption>{g.description}</figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
