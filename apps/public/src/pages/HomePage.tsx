import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Countdown } from "../components/Countdown";
import { BeerIcon, BikeIcon, TrailIcon } from "../components/icons";
import { HIGHLIGHTS } from "../data/catalog";
import { handoffFacebookClick, requestFacebookBrowserNotice } from "../lib/facebookBrowser";

const ICONS = {
  trail: <TrailIcon />,
  bike: <BikeIcon />,
  beer: <BeerIcon />,
};

const HERO_CROSSFADE_INTERVAL_MS = 5_000;

export function HomePage() {
  const navigate = useNavigate();
  const [showAltHero, setShowAltHero] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    let intervalId: number | undefined;

    const stop = () => {
      if (intervalId !== undefined) {
        window.clearInterval(intervalId);
        intervalId = undefined;
      }
    };

    const syncMotion = () => {
      stop();
      setShowAltHero(false);
      if (media.matches) return;
      intervalId = window.setInterval(() => {
        setShowAltHero((current) => !current);
      }, HERO_CROSSFADE_INTERVAL_MS);
    };

    syncMotion();
    media.addEventListener("change", syncMotion);
    return () => {
      stop();
      media.removeEventListener("change", syncMotion);
    };
  }, []);

  return (
    <>
      <section className="hero">
        <div className={`hero-visual${showAltHero ? " is-alt" : ""}`} aria-hidden="true">
          <img className="hero-photo hero-photo-trail" src="/img/hero-trail.png" alt="" />
          <img className="hero-photo hero-photo-vtt" src="/img/hero-vtt.png" alt="" />
        </div>
        <div className="site-shell hero-inner">
          <div className="hero-content">
            <h1>L’aventure<br />vous met au défi</h1>
            <p className="hero-copy">
              Rejoignez la communauté pour une expérience inoubliable.
            </p>
            <div className="hero-actions">
              <Link
                className="button button-dark"
                to="/inscription"
                onClick={(event) => {
                  handoffFacebookClick(event, "/inscription", () => {
                    requestFacebookBrowserNotice();
                    navigate("/inscription");
                  });
                }}
              >
                Je participe
              </Link>
              <Link className="button button-outline" to="/a-propos">En savoir plus</Link>
            </div>
          </div>
        </div>
      </section>
      <section className="countdown-section">
        <div className="site-shell">
          <Countdown />
        </div>
      </section>
      <section className="section highlights">
        <div className="site-shell">
          <h2>Nos Challenges</h2>
          <div className="highlight-grid">
            {HIGHLIGHTS.map((highlight) => (
              <Link className="highlight-card" key={highlight.title} to={highlight.to}>
                {ICONS[highlight.icon]}
                <div>
                  <h3>{highlight.title}</h3>
                  <p>{highlight.text}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
