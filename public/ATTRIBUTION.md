# 3D Anatomy Data Attribution

Real 3D anatomical bone and arterial meshes in `public/models/anatomy/*.glb` are adapted from **BodyParts3D 4.0** via **`ashemag/human-atlas`** under the **Creative Commons Attribution 4.0 International (CC BY 4.0)** license.

- **BodyParts3D**: © The Database Center for Life Science (DBCLS), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
  - Official license page: https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html
  - Dataset: https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html
  - Publication: Mitsuhashi et al. (2009), *BodyParts3D: 3D structure database for anatomical concepts*. https://doi.org/10.1093/nar/gkn613
- **Intermediate optimized geometry**: Adapted from [`ashemag/human-atlas`](https://github.com/ashemag/human-atlas) (code MIT; anatomy data CC BY 4.0), which converted BodyParts3D 4.0 from mm/Z-up to m/Y-up and simplified meshes with `meshoptimizer` (0.2% relative error bound).

## Adaptations in ER Ortho Trauma Atlas

- Selected skeletal and local arterial meshes were extracted for all 19 fracture archetypes (`clavicle`, `proximal-humerus`, `humeral-shaft`, `distal-humerus`, `radial-head`, `olecranon`, `forearm`, `distal-radius`, `scaphoid`, `spine`, `pelvic-ring`, `acetabulum`, `proximal-femur`, `femoral-shaft`, `tibial-plateau`, `tibial-shaft`, `ankle`, `calcaneus`, `physeal-long-bone`), cropped to the anatomical region of interest, centered and normalized to ER Ortho's 3D scene coordinate system, assigned cylindrical UVs for procedural cortical bone textures, and packaged as self-contained binary glTF 2.0 (`.glb`) files via `scripts/extract-anatomy-glb.mjs`.
- At runtime, primary bone meshes are dynamically split along each fracture subtype's plane for educational visualization of fracture displacement, reduction, and fixation.
