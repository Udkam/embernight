// Timing study from the Open Motion Project by ACCAD/The Ohio State
// University, CC BY 3.0. Male2_D7_WalkToBow, Male2_E7_UppercutLeft and
// Male2_E19_DodgeLeft. Measured at 30 Hz, retimed and rescaled for a
// brush and a roll. No actor data or animation clips are loaded at runtime.
// https://accad.osu.edu/research/motion-lab/mocap-system-and-data
// https://creativecommons.org/licenses/by/3.0/
export function ease(a,b,t){
 const u=Math.max(0,Math.min(1,(t-a)/(b-a)));
 return u*u*(3-2*u);
}
// D7. Hands crest at 87/88, torso at 115, eyes at 116. The return
// straightens before the hands release. The pause belongs to the ink.
export function salute(u){
 const hands=ease(.035,.218,u)*(1-ease(.772,.982,u));
 const bow=ease(.15,.55,u)*(1-ease(.713,.98,u));
 const nod=ease(.172,.57,u)*(1-ease(.744,.955,u));
 return {hands,bow,nod};
}

// E7. Start at the hips, then elbow, then brush. From f23 to f28 the
// left hand covers most of its rise in the middle three frames.
export function whiteStroke(seconds){
 return {
  hips:ease(-.228,-.028,seconds),
  elbow:ease(-.145,.054,seconds),
  lift:ease(-.128,.039,seconds)
 };
}

// E19. Lean and brake with the shoulder, let the hanging hand catch up
// two source frames later. Preserve the faster entry than recovery.
export function slip(u){
 return ease(0,.377,u)*(1-ease(.408,1,u));
}
