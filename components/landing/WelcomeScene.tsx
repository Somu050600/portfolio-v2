import GuillocheBackground from "./GuillocheBackground";
import LandingHero from "./LandingHero";
import { landingConfig } from "@/lib/landing.config";

/**
 * Layer B: the welcome scene.
 *
 * The interactive client shell accepts the guilloché as a server-rendered
 * slot, keeping its 113 SVG paths out of the client module graph. Wave
 * motion settings live in `landingConfig.waves`.
 */
export default function WelcomeScene() {
  return (
    <LandingHero
      background={
        <GuillocheBackground
          amplitude={40}
          density={11}
          lightness={0.26}
          centreRelief
          motion={landingConfig.waves}
          className="z-0 text-(--landing-pattern)"
        />
      }
    />
  );
}
