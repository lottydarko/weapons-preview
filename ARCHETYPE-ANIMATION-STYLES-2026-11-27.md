# ARCHETYPE ANIMATION STYLES (Lotty, Nov 27, 2026)

Owner direction: "start animating these guys to do different things — make sure they contrast: enemy characters and undercovers, police, and mob — different styles for each type of archetype."

Rule: animation is identity. Each archetype has its own movement/firing style profile, keyed off the existing class system, implemented as pose/animation parameters in the humanCharacter pose layer (applyHumanPose) with the profile selected by class in pedestrianSystem. Same rig, same weapons — the BODY LANGUAGE differs. A viewer should name the archetype from silhouette motion alone, before seeing the outfit.

## POLICE (class: police officer; soldier shares discipline, heavier)
- Walk: measured, squared, purposeful stride; head scans in sectors.
- Idle: indexed stance, weapon at low-ready, weight even.
- Aim/fire: two-hand grip always, controlled bursts, recoil absorbed in the shoulders, steps INTO cover between bursts.
- Reload: behind cover when possible, eyes up, economy of motion.
- Signature: hand signals to partners; advances in bounds (one moves, one covers).

## MOB (classes: mob enforcer, mob boss)
- Walk: heavy swagger, weight rolling, coat-sway energy; space taken, not shared.
- Idle: loose, one hand free (cigarette posture energy — wisps only, no visible cigarette), chin up.
- Aim/fire: enforcer fires one-handed at walk pace, body angled, contempt for cover; boss barely hurries — slow aim, single decisive shots.
- Reload: unhurried, almost offended by the interruption.
- Signature: the botherer shove; intimidation advance — walks AT civilians; fires while advancing, never retreats first.

## UNDERCOVER (class: sleuth)
- Walk: deliberately civilian — blends with the crowd's gait, hands in pockets energy.
- Idle: loiters like a bystander; phone-window-shopper stillness; freezes/looks away when observed (existing sleuth law).
- Aim/fire: THE TELL IS THE TRANSITION — civilian to professional in one snap: draw is fast, stance suddenly perfect, two rounds, then gone or back to blending.
- Reload: turned away, shielded by the body, hidden from the street.
- Signature: tailing offset walk; never the first to show a weapon; disappears into crowd flow after firing.

## ENEMY / GANG (classes: bandit, gang member)
- Walk: bouncing, impatient, shoulders forward, crowding spacing.
- Idle: restless — shifting weight, weapon swung loose, checking on the crew.
- Aim/fire: aggressive spray posture, leans IN, full-auto favored, fires on the move without stopping; lunges (existing eased-lunge system).
- Reload: frantic, exposed, yelling energy; sometimes fires the last rounds while reloading hand fumbles.
- Signature: pack movement — drifts toward the crew leader; charges in bursts rather than bounding.

## Implementation notes
- Profiles are DATA: per-archetype parameter sets (stride length/tempo, stance width, grip mode, recoil scale, reload posture, idle fidget set) consumed by the pose layer — no per-archetype code forks.
- Firing animations extend the weapons-lab set (recoil ride, pump cycle, sustained-fire body language) and take the profile's parameters.
- Proof: the same firing drill performed by all four archetypes side by side — the contrast must read in one lineup still/clip.
- Filed Nov 27, 2026 — ships with the weapons-preview session brief; the production version rides the agy weapons build after the character finish lands.
