"use client";
import Link from "next/link";
import { ArrowRight, Images } from "lucide-react";
import { Button, useStore } from "../store";
import { money } from "../data";
import { occasionTerms } from "../celebrations";

export default function OccasionIndex() {
  const { occasions, ready, business } = useStore();
  return (
    <div className="occasionBook">
      <div className="wrap">
        <div className="occasionIntro">
          <div className="ornament">
            <img src="/fruit.webp" alt="" />
          </div>
          <h1>
            Cakes for Every <em>Occasion</em>
          </h1>
          <p>
            Explore my cake designs, choose a favourite and tell me how to make
            it yours.
          </p>
        </div>
        {!ready ? (
          <div className="loader" aria-label="Loading" role="status" />
        ) : (
          <div className="occasionGrid">
            {occasions.map((o) => {
              const { rate } = occasionTerms(o, business);
              return (
                <Link
                  key={o.id}
                  href={"/occasions/" + o.id}
                  className="occasionTile"
                >
                  <div className="occasionCover">
                    <img src={o.designs[0].photo} alt={o.designs[0].idea} />
                    {o.designs.length > 1 && (
                      <span>
                        <Images size={16} />
                        {o.designs.length} designs
                      </span>
                    )}
                  </div>
                  <div className="occasionTileBody">
                    <h2>{o.name}</h2>
                    <p>{o.description}</p>
                    <div>
                      <span>
                        {rate != null ? money(rate) + " / lb" : "Made to order"}
                      </span>
                      <strong>
                        View details <ArrowRight size={18} />
                      </strong>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
        <div className="occasionInvite">
          <h2>Have another celebration in mind?</h2>
          <p>Share your idea, colours or a reference photo with me.</p>
          <Button href="/custom-cake">Request a custom cake</Button>
        </div>
      </div>
    </div>
  );
}
