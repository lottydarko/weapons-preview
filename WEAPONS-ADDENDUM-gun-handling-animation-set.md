# WEAPONS ADDENDUM — Gun-Handling Animation Set (Lotty, Nov 27, 2026)

His words: "we can program it to have them do animations with the guns such as kneeling rolls, walking around, sneaking, holstering their weapon, pulling it out, sneaking about."

Beyond the firing states, armed NPCs get a full gun-handling set, programmed as pose-layer animation data like everything else:

- **KNEELING ROLL** — combat roll into a kneel, weapon kept on line throughout.
- **ARMED WALK** — walking around with the weapon carried (patrol locomotion, muzzle discipline per archetype).
- **SNEAK** — crouched stealth movement, weapon tucked close, steps placed not planted.
- **HOLSTER** — weapon away to hip/back; hands free. A real state, not a teleport: the gun is SEEN going away.
- **DRAW** — pulling it out; the reverse, equally visible and timed.
- **SNEAKING ABOUT** — the stealth behavior loop (sneak + pauses + looks) for tails and infiltrators.

## Archetype flavor (same set, different bodies — the animation-matrix law)
- POLICE: tactical roll, muzzle down-range through it; draw is one drilled motion; holster without looking.
- MOB: barely rolls — weight doesn't roll, it steps and leans; draw is unhurried, almost bored; the gun comes out like a phone.
- UNDERCOVER: holstered/concealed is the default state of being; the DRAW is the snap — the tell lives here. Sneak is perfect and unremarkable.
- GANG: fast sloppy roll, muzzle everywhere; draw is a flourish; sneaking is crouch-bouncing, barely quieter than walking.

## State-machine note
Holster/draw add a HOLSTERED state to the armed-NPC machine (holstered → draw → carry → aim → fire → low-ready → holster). Undercover class spawns HOLSTERED; everyone else spawns per class table. The roll and sneak are locomotion layers over carry/aim, not separate states.
