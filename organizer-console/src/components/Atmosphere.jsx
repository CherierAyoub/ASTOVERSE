import cosmicDust from '../assets/figma/cosmic-dust.png';
import deepSpaceStars from '../assets/figma/deep-space-stars.png';
import singularityCutout from '../assets/figma/singularity-cutout.png';

export function Atmosphere({ variant = 'workspace' }) {
  if (variant === 'access') {
    return (
      <div className="figma-atmosphere figma-atmosphere--access" aria-hidden="true">
        <img className="figma-layer figma-layer--dust" src={cosmicDust} alt="" />
        <img className="figma-layer figma-layer--stars" src={deepSpaceStars} alt="" />
        <div className="figma-layer figma-layer--falloff" />
        <img className="figma-layer figma-layer--singularity" src={singularityCutout} alt="" />
      </div>
    );
  }

  return <div className="clean-canvas-bg" aria-hidden="true" />;
}
