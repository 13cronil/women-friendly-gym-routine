# Changelog

All notable changes to this project are documented here. Versions follow [Semantic Versioning](https://semver.org/) and each release is a git tag (`vX.Y.Z`). The live page shows the current version in its footer.

## [1.1.0] — 2026-11-29

### Fixed — exercise demonstrations reviewed for correct form
- **All standing lifts:** the mannequin no longer stands in a hidden quarter squat; standing poses now use a soft (~10°) knee.
- **Bodyweight & goblet squat:** stance slightly wider than the hips with toes turned out and knees tracking over them; deeper, hips-back bottom position. In the goblet squat both hands now cup the dumbbell instead of hovering either side of it.
- **Glute bridge:** arms lie flat on the floor; feet closer so shins are vertical at the top.
- **Dumbbell bench press:** weights lower to the sides of the lower chest with forearms vertical and elbows ~45° from the body (previously lowered over the face); side-on camera.
- **Single-arm row:** elbow drives toward the hip instead of flaring; neutral neck; side-on camera.
- **Romanian deadlift:** hips travel back with a soft knee and the dumbbells slide down the front of the legs; true side view.
- **Lateral raise:** arms now sweep out to the sides (no upright-row shape mid-lift) with a fixed soft elbow; removed elbow hyperextension at the start and the elbow dropping below the hand at the top; cues no longer overlap.
- **Dead bug:** the reaching arm is straight and the working leg extends long and low; tabletop thighs are vertical.
- **Hip thrust:** shins vertical at lockout, chin stays tucked, hands hold the dumbbell.
- **Seated overhead press:** back stays on the backrest; weights start at ear height just outside the shoulders and finish at a soft lockout.
- **Reverse lunge:** longer step back so the front shin stays near-vertical and the back knee hovers under the hip.
- **Chest-supported row:** rebuilt incline bench (~40°) with the chest resting on the pad; knees no longer bend backwards.
- **Overhead triceps extension:** one dumbbell held vertically with both hands under the top plate; elbows narrow; side view.
- **Side plank:** now a true side plank (it previously rendered a face-down plank): elbow under shoulder, feet stacked, hand on hip, lifting into a straight line, holding and lowering.

### Added
- Release versioning: `VERSION` file, `scripts/release.py` (stamps the footer badge and media cache-busters, creates tags), and this changelog.
- Pose checks now flag knees bending backwards and joints below the floor; root-rotation support in the renderer.

## [1.0.0] — 2026-11-29

- Initial two-day routine page with 15 animated exercise demonstrations.

[1.1.0]: https://github.com/13cronil/women-friendly-gym-routine/releases/tag/v1.1.0
[1.0.0]: https://github.com/13cronil/women-friendly-gym-routine/releases/tag/v1.0.0
