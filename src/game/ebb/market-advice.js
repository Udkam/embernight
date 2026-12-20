import {heart,islands} from './delta.js';

export const marketWelcome='在碗边问路，或循石阶去任一条街。';
const oldWelcome='在退潮台问两条路，或沿任意白阶下去。';

// courseText uses transient crossing state. On the first restored frame
// the feet already left the market, but the exercise has no state yet.
export function marketNotice(s){
 const toast=s.toast;
 if(toast?.msg!==marketWelcome&&toast?.msg!==oldWelcome)return;
 const square=islands[heart];
 if(s.id!==heart||s.fight||Math.hypot(s.p.x-square.x,s.p.y-square.y)>6.97)return null;
 return toast.msg===marketWelcome?toast:{...toast,msg:marketWelcome};
}
