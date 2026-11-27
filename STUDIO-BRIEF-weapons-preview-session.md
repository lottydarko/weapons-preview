# STUDIO BRIEF — Weapons Preview Session (new men + arsenal + archetype animation)

You are in the weapons inspection lab. On the bench: the finished arsenal — the shared service carbine, its full-auto variation, and the pump shotgun — currently proven on the old engine citizens. Beside the bench stand the NEW MEN: the 50-body MakeHuman pool (models/makehuman/ + body-pool-manifest.json). This session marries them, then teaches each archetype to move like itself.

## Job 1 — The join (preview grade)
- humanCharacter.ts / pedestrianSystem.ts: spawn citizens from the GLB pool behind the existing rig interface (MPFB bone-name adapter), manifest-weighted, bodyId for life, eye height from real heightM. Dress them at spawn with the existing dressing stack (faceId/outfitId/fabricId) — no clay men in the lineup.
- Put the arsenal in the new men's hands: weapon parented to the right-hand bone, support hand under the handguard, all states (patrol-carry → draw → aim → fire → low-ready → reload) working on the new skeleton for all three weapons.
- The laws ride along (WEAPONS-ADDENDUM-flash-led.md + WEAPONS-ADDENDUM-arsenal.md): variations of the player's guns only; black NPC clones + red LED loading-light program on the EXISTING LED system; red variations enemy-only; NO visible bullet lines for anyone — muzzle flash, light spill, sound, impact only.

## Job 2 — Archetype animation (ARCHETYPE-ANIMATION-STYLES-2026-11-27.md is the spec)
- Implement the four style profiles as DATA consumed by the pose layer: POLICE (procedural discipline), MOB (heavy swagger, one-hand fire), UNDERCOVER/sleuth (civilian blend, snap transition), GANG (restless, lean-in spray).
- Extend the firing-animation set: recoil ride per weapon, firing while moving per profile, pump cycle body language, sustained-fire posture for full-auto.
- Every hook different is a later content problem; this session proves the four profiles CONTRAST.

## Proof owed
- The lineup: all three weapons × fire state, on the NEW bodies.
- The drill: the same firing drill performed by all four archetypes side by side — nameable from silhouette alone.
- Frame cost with 40 armed NPCs on the new bodies.
- Three-line report.

## Builder's Notes
- Files in play: src/sim/ (sharedWeapon, fpsWeaponView, humanCharacter, pedestrianSystem, zombieSystem — zombies stay unarmed on zombie.glb), models/makehuman/ (50 GLBs + manifest), src/preview/ (the lab bench).
- Do not edit SHARED_WEAPON_SPEC numbers; do not edit the shared materials (NPC clones only).
- This is a PREVIEW build: production weapons land later on the real engine via a separate contract. Optimize for the proof shots reading clearly.
