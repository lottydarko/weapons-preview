# WEAPONS ADDENDUM — Muzzle Flash + Red LED Power-Up (Lotty, Nov 27, 2026)

## 0. VARIATION LAW (Lotty, Nov 27, 2026 — stated twice, hard rule)
Enemy weapons are VARIATIONS of the player's weapon — never new designs from scratch. The enemy carbine IS the shared service carbine from sharedWeapon.ts (`createSharedWeaponMesh()`, `SHARED_WEAPON_SPEC`): same mesh, same stats. The only differences allowed: black finish (NPC material clones), the red LED fixture, and NPC handling/animation. No new weapon models, no invented guns.

Follow-up message for the weapons-lab session, to be sent in the weapons app after the main brief's run. Lotty's report from the current build: enemy gunfire has NO visible muzzle flash, and the gun's LED lights do not show. Both are fixed here as hard requirements, not polish.

## 0.5 NO VISIBLE BULLET LINES — FOR ANYONE (Lotty, Nov 27, 2026, corrected same day)
NO gunfire draws a visible tracer/bullet line — not the enemies', and not the player's either. The game does not have tracer lines; do not add or keep them for any shooter. All shots read by muzzle flash, light spill, sound, and impact only. (Owner saw lines on enemy fire in the weapons-lab preview and killed them — "I see lines" — then corrected Muse's "player-only" framing: the player doesn't have a tracer line either. "We don't have that.")

## 1. Muzzle flash on enemy fire — unmissable
- Every enemy shot produces a muzzle flash AT THE TRUE MUZZLE (the brief's spawn point on the carbine, not the eye line): a brief bright flash (star/quad or sprite) plus a short PointLight spill so the flash lights the shooter's hands, the gun, and nearby surfaces for a frame or two.
- Visible in daylight AND at night. Synced exactly to the shot event (same tick as recoil and the tracer's origin). Burst fire = flash per round.
- Player gun behavior unchanged (fpsWeaponView already has its own view flash; do not touch it).

## 2. Red LED that glows and powers up
- REFINEMENT (Lotty, Nov 27, 2026): the player's guns KEEP their glowing LED animations — do not strip the glow from the player's side. The ENEMY program is its own: the enemy glow is a shade of RED, animated like LOADING LIGHTS (charging up toward fire), with a little red glowing "evil magic" in it — an ominous, slightly supernatural pulse/bloom, not a sterile tech blink.
- SOURCE (Lotty, Nov 27, 2026): an LED system is already programmed into the original guns, in different colors — build the enemy program ON that existing LED system (set the enemy color to red + the loading animation), do not invent a parallel one.
- OWNERSHIP (Lotty, Nov 27, 2026): the customized variations (black + red loading LED) are ENEMY-ONLY weapons. The player's originals keep their own LED colors.
- The enemy carbine carries a visible red LED fixture on the gun body (NPC material clones for the finish; black-finish law stands).
- The LED is driven by the existing detection / "?" ramp — it POWERS UP:
  - Patrol: LED dark / off.
  - Acquire ("?" filling): faint red glow kindles.
  - Aim: glow brightens steadily with the ramp.
  - Fire: FULL red — brightest point, with bloom/glow halo so it reads at distance.
  - Low-ready / line-of-sight lost: glow decays back down the ramp to dark.
- Implementation law: emissive material intensity driven by the ramp value + a glow sprite (and a small red PointLight at full power if the frame budget allows). It must READ on screen — Lotty's test is "I can see it from gameplay distance, day and night." If it only shows in a close-up still, it fails.
- It is a light ON the gun — not a laser beam, not a HUD element.

## Proof owed with this addendum
- Stills or short captures: patrol (LED dark) / acquire (kindling) / fire (full red + muzzle flash, day scene) / fire at night (flash spill + LED bloom).
- Frame cost re-check with 40 armed NPCs (flash lights + LED lights included in the count).
