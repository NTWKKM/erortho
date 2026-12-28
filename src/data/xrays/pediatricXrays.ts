import type { XrayImage } from '../../types/fracture';

export const PEDIATRIC_XRAYS: Record<string, XrayImage[]> = {
  // 1. Physeal (Growth Plate) Fractures — 5 subtypes
  'sh-1': [
    {
      src: '/xrays/peds-physeal/sh-1.webp',
      alt: 'Salter-Harris Type I physeal fracture of the distal radius',
      caption:
        'Salter-Harris Type I fracture passing cleanly through the physis without bony metaphyseal or epiphyseal fragment.',
      view: 'AP & Lateral',
      source: 'OrthoBullets',
      sourceUrl: 'https://www.orthobullets.com/pediatrics/4014/distal-radius-fractures---pediatric',
    },
  ],
  'sh-2': [
    {
      src: '/xrays/peds-physeal/sh-2.webp',
      alt: 'Salter-Harris Type II fracture of the distal femur with Thurstan Holland fragment',
      caption:
        'Salter-Harris Type II fracture of the distal femur demonstrating the classic triangular metaphyseal Thurstan Holland fragment.',
      view: 'AP',
      source: 'OrthoBullets',
      sourceUrl: 'https://www.orthobullets.com/pediatrics/4002/physeal-considerations',
    },
    {
      src: '/xrays/peds-physeal/sh-2-2.webp',
      alt: 'Salter-Harris Type II physeal fracture of the distal radius',
      caption:
        'Salter-Harris Type II distal radius fracture showing physeal propagation exiting into the metaphysis.',
      view: 'AP & Lateral',
      source: 'OrthoBullets',
      sourceUrl: 'https://www.orthobullets.com/pediatrics/4014/distal-radius-fractures---pediatric',
    },
  ],
  'sh-3': [
    {
      src: '/xrays/peds-physeal/sh-3.webp',
      alt: 'Salter-Harris Type III intra-articular fracture of the distal tibia',
      caption:
        'Salter-Harris Type III fracture of the ankle traversing the physis and exiting through the epiphysis into the joint.',
      view: 'AP',
      source: 'OrthoBullets',
      sourceUrl: 'https://www.orthobullets.com/pediatrics/4002/physeal-considerations',
    },
    {
      src: '/xrays/peds-physeal/sh-3-2.webp',
      alt: 'Salter-Harris Type III physeal fracture of the distal radius',
      caption:
        'Intra-articular Salter-Harris Type III distal radius fracture requiring anatomic joint reduction.',
      view: 'AP',
      source: 'OrthoBullets',
      sourceUrl: 'https://www.orthobullets.com/pediatrics/4014/distal-radius-fractures---pediatric',
    },
  ],
  'sh-4': [
    {
      src: '/xrays/peds-physeal/sh-4.webp',
      alt: 'Salter-Harris Type IV fracture of a digit',
      caption:
        'Salter-Harris Type IV intra-articular fracture traversing metaphysis, physis, and epiphysis.',
      view: 'AP',
      source: 'OrthoBullets',
      sourceUrl: 'https://www.orthobullets.com/pediatrics/4002/physeal-considerations',
    },
  ],
  'sh-5': [
    {
      src: '/xrays/peds-physeal/sh-5.webp',
      alt: 'Distal tibia physeal crush injury with subsequent premature physeal closure',
      caption:
        'Serial radiographs illustrating high-risk physeal injury progressing to premature physeal closure and growth arrest (classic SH V / crush sequela).',
      view: 'AP & Lateral',
      source: 'OrthoBullets',
      sourceUrl: 'https://www.orthobullets.com/pediatrics/4027/ankle-fractures--pediatric',
    },
  ],

  // 2. Pediatric Clavicle Fracture — 4 subtypes
  'peds-clav-birth': [
    {
      src: '/xrays/peds-clavicle/peds-clav-birth.webp',
      alt: 'Pediatric clavicle shaft fracture radiograph',
      caption:
        'AP radiograph demonstrating a pediatric clavicle fracture; birth and young-child fractures heal rapidly inside the thick periosteal sleeve.',
      view: 'AP',
      source: 'OrthoBullets',
      sourceUrl: 'https://www.orthobullets.com/pediatrics/322128/clavicle-shaft-fracture--pediatric',
    },
  ],
  'peds-clav-allman-1': [
    {
      src: '/xrays/peds-clavicle/peds-clav-allman-1.webp',
      alt: 'Allman Type I midshaft clavicle fracture AP radiograph',
      caption:
        'Allman Type I midshaft clavicle fracture — accounts for ~80–85% of pediatric clavicle injuries.',
      view: 'AP',
      source: 'OrthoBullets',
      sourceUrl: 'https://www.orthobullets.com/trauma/1011/clavicle-fractures',
    },
  ],
  'peds-clav-allman-2': [
    {
      src: '/xrays/peds-clavicle/peds-clav-allman-2.webp',
      alt: 'Distal clavicle / AC region separation radiograph',
      caption:
        'Distal clavicle region radiograph mimicking an AC joint separation; in children <13–15 years this represents a lateral physeal sleeve injury.',
      view: 'AP',
      source: 'OrthoBullets',
      sourceUrl: 'https://www.orthobullets.com/shoulder-and-elbow/3047/sternoclavicular-dislocation',
    },
  ],
  'peds-clav-allman-3': [
    {
      src: '/xrays/peds-clavicle/peds-clav-allman-3.webp',
      alt: '3D CT reconstruction of left sternoclavicular fracture-dislocation',
      caption:
        '3D CT reconstruction of a left medial clavicle / sternoclavicular fracture-dislocation demonstrating mediastinal relationship.',
      view: '3D CT',
      source: 'Wikimedia Commons',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Sternoclavicular_fracture-dislocation,_left,_CT._Case_1,_1-8.png',
      license: 'CC BY-SA 3.0',
    },
    {
      src: '/xrays/peds-clavicle/peds-clav-allman-3-2.webp',
      alt: 'Axial/3D CT view of left sternoclavicular fracture-dislocation',
      caption:
        'CT scan assessing posterior displacement of the medial clavicle relative to the great vessels, trachea, and esophagus.',
      view: 'CT',
      source: 'Wikimedia Commons',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Sternoclavicular_fracture-dislocation,_left,_CT._Case_1,_2-8.png',
      license: 'CC BY-SA 3.0',
    },
  ],

  // 3. Pediatric Proximal Humerus Fracture — 4 subtypes
  'peds-ph-meta': [
    {
      src: '/xrays/peds-proximal-humerus/peds-ph-meta.webp',
      alt: 'Pediatric proximal humerus metaphyseal/physeal stress changes radiograph',
      caption:
        'Mild lateral physeal widening and metaphyseal bone changes in the pediatric proximal humerus.',
      view: 'AP',
      source: 'OrthoBullets',
      sourceUrl: 'https://www.orthobullets.com/pediatrics/4004/proximal-humerus-fracture--pediatric',
    },
  ],
  'peds-ph-sh1': [
    {
      src: '/xrays/peds-proximal-humerus/peds-ph-sh1.webp',
      alt: 'Displaced pediatric proximal humerus fracture radiograph',
      caption:
        'Proximal humeral physeal/metaphyseal separation with substantial remodeling potential (80% of humeral growth from proximal physis).',
      view: 'AP',
      source: 'OrthoBullets',
      sourceUrl: 'https://www.orthobullets.com/pediatrics/4004/proximal-humerus-fracture--pediatric',
    },
  ],
  'peds-ph-sh2': [
    {
      src: '/xrays/peds-proximal-humerus/peds-ph-sh2.webp',
      alt: 'Neer-Horowitz Type 2 pediatric proximal humerus fracture',
      caption:
        'Neer-Horowitz Grade II proximal humerus fracture (<1/3 shaft displacement) in a skeletally immature patient.',
      view: 'AP',
      source: 'OrthoBullets',
      sourceUrl: 'https://www.orthobullets.com/pediatrics/4004/proximal-humerus-fracture--pediatric',
    },
  ],
  'peds-ph-nh4': [
    {
      src: '/xrays/peds-proximal-humerus/peds-ph-nh4.webp',
      alt: 'Neer-Horowitz Type 4 pediatric proximal humerus fracture',
      caption:
        'Neer-Horowitz Grade IV severely displaced proximal humerus fracture (>2/3 shaft diameter displacement).',
      view: 'AP',
      source: 'OrthoBullets',
      sourceUrl: 'https://www.orthobullets.com/pediatrics/4004/proximal-humerus-fracture--pediatric',
    },
    {
      src: '/xrays/peds-proximal-humerus/peds-ph-nh4-2.webp',
      alt: 'Displaced pediatric proximal humerus fracture AP view',
      caption:
        'Displaced proximal humerus fracture; near-mature adolescents may require closed reduction and percutaneous pinning.',
      view: 'AP',
      source: 'OrthoBullets',
      sourceUrl: 'https://www.orthobullets.com/pediatrics/4004/proximal-humerus-fracture--pediatric',
    },
  ],

  // 4. Supracondylar Humerus Fracture — 5 subtypes
  'gartland-1': [
    {
      src: '/xrays/peds-supracondylar/gartland-1.webp',
      alt: 'Gartland Type I supracondylar humerus fracture AP radiograph',
      caption:
        'AP radiograph of a nondisplaced Gartland Type I supracondylar humerus fracture with intact coronal alignment.',
      view: 'AP',
      source: 'OrthoBullets',
      sourceUrl: 'https://www.orthobullets.com/pediatrics/4007/supracondylar-fracture--pediatric',
    },
    {
      src: '/xrays/peds-supracondylar/gartland-1-2.webp',
      alt: 'Gartland Type I supracondylar humerus fracture lateral radiograph',
      caption:
        'Lateral radiograph showing preserved anterior humeral line intersecting the capitellum.',
      view: 'Lateral',
      source: 'OrthoBullets',
      sourceUrl: 'https://www.orthobullets.com/pediatrics/4007/supracondylar-fracture--pediatric',
    },
  ],
  'gartland-2': [
    {
      src: '/xrays/peds-supracondylar/gartland-2.webp',
      alt: 'Gartland Type II supracondylar humerus fracture AP radiograph',
      caption:
        'AP radiograph of a Gartland Type II extension-type supracondylar humerus fracture.',
      view: 'AP',
      source: 'OrthoBullets',
      sourceUrl: 'https://www.orthobullets.com/pediatrics/4007/supracondylar-fracture--pediatric',
    },
    {
      src: '/xrays/peds-supracondylar/gartland-2-2.webp',
      alt: 'Gartland Type II supracondylar humerus fracture lateral radiograph',
      caption:
        'Lateral radiograph demonstrating extension angulation with an intact posterior cortical hinge.',
      view: 'Lateral',
      source: 'OrthoBullets',
      sourceUrl: 'https://www.orthobullets.com/pediatrics/4007/supracondylar-fracture--pediatric',
    },
  ],
  'gartland-3': [
    {
      src: '/xrays/peds-supracondylar/gartland-3.webp',
      alt: 'Gartland Type III completely displaced supracondylar humerus fracture',
      caption:
        'Lateral radiograph of a completely displaced Gartland Type III supracondylar humerus fracture with no cortical contact.',
      view: 'Lateral',
      source: 'OrthoBullets',
      sourceUrl: 'https://www.orthobullets.com/pediatrics/4007/supracondylar-fracture--pediatric',
    },
  ],
  'gartland-4': [
    {
      src: '/xrays/peds-supracondylar/gartland-4.webp',
      alt: 'Gartland Type IV multidirectional unstable supracondylar humerus fracture',
      caption:
        'Severely displaced supracondylar fracture with complete circumferential periosteal disruption (Gartland Type IV instability).',
      view: 'Lateral',
      source: 'OrthoBullets',
      sourceUrl: 'https://www.orthobullets.com/pediatrics/4007/supracondylar-fracture--pediatric',
    },
  ],
  'gartland-flexion': [
    {
      src: '/xrays/peds-supracondylar/gartland-flexion.webp',
      alt: 'Supracondylar humerus fracture lateral radiograph demonstrating AHL disruption',
      caption:
        'Lateral elbow radiograph showing displaced supracondylar humerus fracture with anterior humeral line disruption relative to the capitellum.',
      view: 'Lateral',
      source: 'OrthoBullets',
      sourceUrl: 'https://www.orthobullets.com/pediatrics/4007/supracondylar-fracture--pediatric',
    },
    {
      src: '/xrays/peds-supracondylar/gartland-flexion-2.webp',
      alt: 'Displaced supracondylar humerus fracture lateral view',
      caption:
        'Lateral radiograph illustrating capitellum displacement relative to the anterior humeral line (compare extension vs flexion patterns).',
      view: 'Lateral',
      source: 'OrthoBullets',
      sourceUrl: 'https://www.orthobullets.com/pediatrics/4007/supracondylar-fracture--pediatric',
    },
  ],

  // 5. Lateral Condyle Humerus Fracture — 4 subtypes
  'lc-weiss-1': [
    {
      src: '/xrays/peds-lateral-condyle/lc-weiss-1.webp',
      alt: 'Minimally displaced pediatric lateral condyle humerus fracture',
      caption:
        'AP radiograph demonstrating a pediatric lateral condyle humerus fracture; <2 mm displacement indicates Weiss Type 1.',
      view: 'AP',
      source: 'OrthoBullets',
      sourceUrl: 'https://www.orthobullets.com/pediatrics/4009/lateral-condyle-fracture--pediatric',
    },
  ],
  'lc-weiss-2': [
    {
      src: '/xrays/peds-lateral-condyle/lc-weiss-2.webp',
      alt: 'Lateral condyle humerus fracture Milch Type I / Weiss Type 2 radiograph',
      caption:
        'AP radiograph showing fracture line lateral to the trochlear groove (Milch Type I); intact cartilaginous hinge defines Weiss Type 2.',
      view: 'AP',
      source: 'OrthoBullets',
      sourceUrl: 'https://www.orthobullets.com/pediatrics/4009/lateral-condyle-fracture--pediatric',
    },
  ],
  'lc-weiss-3': [
    {
      src: '/xrays/peds-lateral-condyle/lc-weiss-3.webp',
      alt: 'Lateral condyle fracture treated with closed reduction and percutaneous pinning',
      caption:
        'Displaced lateral condyle humerus fracture (Weiss Type 3) managed with anatomic reduction and percutaneous K-wire fixation.',
      view: 'AP',
      source: 'OrthoBullets',
      sourceUrl: 'https://www.orthobullets.com/pediatrics/4009/lateral-condyle-fracture--pediatric',
    },
    {
      src: '/xrays/peds-lateral-condyle/lc-weiss-3-2.webp',
      alt: 'Lateral condyle fracture status post screw fixation',
      caption:
        'Follow-up radiograph of a displaced lateral condyle fracture stabilized with lag screw fixation.',
      view: 'AP',
      source: 'OrthoBullets',
      sourceUrl: 'https://www.orthobullets.com/pediatrics/4009/lateral-condyle-fracture--pediatric',
    },
  ],
  'lc-milch-2': [
    {
      src: '/xrays/peds-lateral-condyle/lc-milch-2.webp',
      alt: 'Milch Type II lateral condyle humerus fracture radiograph',
      caption:
        'Milch Type II lateral condyle fracture with fracture line extending into/medial to the trochlear groove (unstable).',
      view: 'AP',
      source: 'OrthoBullets',
      sourceUrl: 'https://www.orthobullets.com/pediatrics/4009/lateral-condyle-fracture--pediatric',
    },
  ],

  // 6. Medial Epicondyle Avulsion Fracture — 4 subtypes
  'me-minimal': [
    {
      src: '/xrays/peds-medial-epicondyle/me-minimal.webp',
      alt: 'Pediatric medial epicondyle avulsion fracture lateral radiograph',
      caption:
        'Lateral elbow radiograph of a pediatric medial epicondyle avulsion fracture; evaluate displacement carefully on oblique/AP views.',
      view: 'Lateral',
      source: 'OrthoBullets',
      sourceUrl: 'https://www.orthobullets.com/pediatrics/4008/medial-epicondylar-fractures--pediatric',
    },
  ],
  'me-displaced': [
    {
      src: '/xrays/peds-medial-epicondyle/me-displaced.webp',
      alt: 'AP and lateral elbow radiograph showing pediatric elbow dislocation with avulsed fragment',
      caption:
        'AP and lateral elbow radiographs illustrating pediatric elbow dislocation pattern frequently associated with displaced medial epicondyle avulsion.',
      view: 'AP & Lateral',
      source: 'OrthoBullets',
      sourceUrl: 'https://www.orthobullets.com/pediatrics/4013/elbow-dislocation--pediatric',
    },
  ],
  'me-incarcerated': [
    {
      src: '/xrays/peds-medial-epicondyle/me-incarcerated.webp',
      alt: 'Post-reduction AP and lateral elbow radiographs with incarcerated medial epicondyle fragment',
      caption:
        'Post-reduction AP and lateral radiographs demonstrating an incarcerated medial epicondyle fragment trapped within the ulnohumeral joint.',
      view: 'AP & Lateral',
      source: 'OrthoBullets',
      sourceUrl: 'https://www.orthobullets.com/pediatrics/4013/elbow-dislocation--pediatric',
    },
    {
      src: '/xrays/peds-medial-epicondyle/me-incarcerated-2.webp',
      alt: 'Elbow dislocation with entrapment of the medial epicondyle',
      caption:
        'Radiograph highlighting intra-articular entrapment of the medial epicondyle — an absolute indication for open reduction.',
      view: 'AP',
      source: 'OrthoBullets',
      sourceUrl: 'https://www.orthobullets.com/pediatrics/4008/medial-epicondylar-fractures--pediatric',
    },
  ],
  'me-dislocation': [
    {
      src: '/xrays/peds-medial-epicondyle/me-dislocation.webp',
      alt: 'Pediatric elbow dislocation with associated medial epicondyle avulsion fracture',
      caption:
        'Pediatric elbow dislocation with concomitant medial epicondyle avulsion fracture.',
      view: 'AP & Lateral',
      source: 'OrthoBullets',
      sourceUrl: 'https://www.orthobullets.com/pediatrics/4013/elbow-dislocation--pediatric',
    },
  ],

  // 7. Pediatric Forearm Both-Bone Fracture — 5 subtypes
  'peds-fa-torus': [
    {
      src: '/xrays/peds-forearm/peds-fa-torus.webp',
      alt: 'Pediatric torus (buckle) forearm fracture radiograph',
      caption:
        'AP radiograph demonstrating a stable pediatric torus (buckle) fracture with cortical impaction and intact opposite cortex.',
      view: 'AP',
      source: 'OrthoBullets',
      sourceUrl: 'https://www.orthobullets.com/pediatrics/4014/distal-radius-fractures---pediatric',
    },
  ],
  'peds-fa-greenstick': [
    {
      src: '/xrays/peds-forearm/peds-fa-greenstick.webp',
      alt: 'Pediatric greenstick forearm fracture radiograph',
      caption:
        'Incomplete greenstick fracture with tension-side cortical disruption and intact compression-side cortex/periosteum.',
      view: 'AP',
      source: 'OrthoBullets',
      sourceUrl: 'https://www.orthobullets.com/pediatrics/4126/both-bone-forearm-fracture--pediatric',
    },
    {
      src: '/xrays/peds-forearm/peds-fa-greenstick-2.webp',
      alt: 'Pediatric forearm both-bone greenstick fracture',
      caption:
        'Greenstick deformity of the pediatric forearm demonstrating angulation supported by robust periosteum.',
      view: 'AP',
      source: 'OrthoBullets',
      sourceUrl: 'https://www.orthobullets.com/pediatrics/4002/physeal-considerations',
    },
  ],
  'peds-fa-plastic': [
    {
      src: '/xrays/peds-forearm/peds-fa-plastic.webp',
      alt: 'Pediatric forearm plastic deformation (bowing) radiograph',
      caption:
        'Plastic deformation (traumatic bowing) of the pediatric forearm without a visible cortical fracture line.',
      view: 'AP & Lateral',
      source: 'OrthoBullets',
      sourceUrl: 'https://www.orthobullets.com/pediatrics/4126/both-bone-forearm-fracture--pediatric',
    },
  ],
  'peds-fa-complete': [
    {
      src: '/xrays/peds-forearm/peds-fa-complete.webp',
      alt: 'AP and lateral radiographs of complete both-bone forearm fracture',
      caption:
        'AP and lateral radiographs of a complete displaced both-bone forearm shaft fracture.',
      view: 'AP & Lateral',
      source: 'OrthoBullets',
      sourceUrl: 'https://www.orthobullets.com/trauma/1025/radius-and-ulnar-shaft-fractures',
    },
    {
      src: '/xrays/peds-forearm/peds-fa-complete-2.webp',
      alt: 'AP radiograph of pediatric both-bone forearm shaft fracture',
      caption:
        'AP radiograph illustrating pediatric radius and ulna diaphyseal fracture alignment.',
      view: 'AP',
      source: 'OrthoBullets',
      sourceUrl: 'https://www.orthobullets.com/pediatrics/4126/both-bone-forearm-fracture--pediatric',
    },
  ],
  'peds-fa-monteggia': [
    {
      src: '/xrays/peds-forearm/peds-fa-monteggia.webp',
      alt: 'Proximal ulnar bowing radiograph (Monteggia equivalent)',
      caption:
        'Proximal ulnar plastic bow — always trace the radiocapitellar line on every view to exclude an occult radial head dislocation (Monteggia lesion).',
      view: 'Lateral',
      source: 'OrthoBullets',
      sourceUrl: 'https://www.orthobullets.com/pediatrics/4126/both-bone-forearm-fracture--pediatric',
    },
  ],

  // 8. Pediatric Distal Radius Fracture — 4 subtypes
  'peds-dr-torus': [
    {
      src: '/xrays/peds-distal-radius/peds-dr-torus.webp',
      alt: 'Pediatric distal radius torus (buckle) fracture AP radiograph',
      caption:
        'Classic distal radius torus (buckle) fracture with subtle metaphyseal cortical bulging; stable for removable splint treatment.',
      view: 'AP',
      source: 'OrthoBullets',
      sourceUrl: 'https://www.orthobullets.com/pediatrics/4014/distal-radius-fractures---pediatric',
    },
  ],
  'peds-dr-greenstick': [
    {
      src: '/xrays/peds-distal-radius/peds-dr-greenstick.webp',
      alt: 'Pediatric distal radius greenstick metaphyseal fracture',
      caption:
        'Incomplete greenstick fracture of the distal radius metaphysis with intact opposite cortex.',
      view: 'AP',
      source: 'OrthoBullets',
      sourceUrl: 'https://www.orthobullets.com/pediatrics/4014/distal-radius-fractures---pediatric',
    },
  ],
  'peds-dr-complete': [
    {
      src: '/xrays/peds-distal-radius/peds-dr-complete.webp',
      alt: 'Complete displaced distal radius fracture radiograph',
      caption:
        'Complete displaced distal radius fracture (evaluate the DRUJ carefully to exclude an associated Galeazzi lesion).',
      view: 'AP & Lateral',
      source: 'OrthoBullets',
      sourceUrl: 'https://www.orthobullets.com/pediatrics/4014/distal-radius-fractures---pediatric',
    },
  ],
  'peds-dr-sh2': [
    {
      src: '/xrays/peds-distal-radius/peds-dr-sh2.webp',
      alt: 'Salter-Harris Type II distal radius physeal fracture',
      caption:
        'Salter-Harris Type II distal radius physeal fracture demonstrating the dorsal/radial metaphyseal Thurstan Holland fragment.',
      view: 'AP & Lateral',
      source: 'OrthoBullets',
      sourceUrl: 'https://www.orthobullets.com/pediatrics/4014/distal-radius-fractures---pediatric',
    },
    {
      src: '/xrays/peds-distal-radius/peds-dr-sh2-2.webp',
      alt: 'Salter-Harris Type I distal radius physeal fracture',
      caption:
        'Salter-Harris Type I distal radius physeal injury with pure physeal separation.',
      view: 'AP & Lateral',
      source: 'OrthoBullets',
      sourceUrl: 'https://www.orthobullets.com/pediatrics/4014/distal-radius-fractures---pediatric',
    },
  ],

  // 9. Pediatric Femoral Shaft Fracture — 4 subtypes
  'peds-fem-infant': [
    {
      src: '/xrays/peds-femoral-shaft/peds-fem-infant.webp',
      alt: 'Pediatric midshaft femur fracture radiograph',
      caption:
        'Midshaft pediatric femur fracture; in non-ambulatory infants (<6 months), screen carefully for non-accidental trauma (NAI) before Pavlik harness treatment.',
      view: 'AP',
      source: 'OrthoBullets',
      sourceUrl: 'https://www.orthobullets.com/pediatrics/4019/femoral-shaft-fractures--pediatric',
    },
  ],
  'peds-fem-toddler': [
    {
      src: '/xrays/peds-femoral-shaft/peds-fem-toddler.webp',
      alt: 'Transverse pediatric femoral shaft fracture in a skeletally immature patient',
      caption:
        'Transverse femoral shaft fracture in a skeletally immature child — children aged 6 months to 5 years are typically treated with early hip spica casting.',
      view: 'AP',
      source: 'OrthoBullets',
      sourceUrl: 'https://www.orthobullets.com/pediatrics/4019/femoral-shaft-fractures--pediatric',
    },
  ],
  'peds-fem-school': [
    {
      src: '/xrays/peds-femoral-shaft/peds-fem-school.webp',
      alt: 'School-age pediatric transverse femoral shaft fracture',
      caption:
        'Transverse midshaft femur fracture in a skeletally immature child; patients aged 5–11 years (<50 kg) are commonly treated with flexible elastic nails (TENs).',
      view: 'AP',
      source: 'OrthoBullets',
      sourceUrl: 'https://www.orthobullets.com/pediatrics/4019/femoral-shaft-fractures--pediatric',
    },
  ],
  'peds-fem-teen': [
    {
      src: '/xrays/peds-femoral-shaft/peds-fem-teen.webp',
      alt: 'External fixation of pediatric/adolescent femoral shaft fracture',
      caption:
        'Operative stabilization of a pediatric/adolescent femoral shaft fracture (external fixation shown; rigid lateral-entry trochanteric nail preferred in patients >11 years or >50 kg).',
      view: 'AP',
      source: 'OrthoBullets',
      sourceUrl: 'https://www.orthobullets.com/pediatrics/4019/femoral-shaft-fractures--pediatric',
    },
  ],

  // 10. Pediatric Tibia & Transitional Ankle Fractures — 4 subtypes
  'peds-ta-toddler': [
    {
      src: '/xrays/peds-tibia-ankle/peds-ta-toddler.webp',
      alt: 'AP radiograph of pediatric tibial shaft fracture',
      caption:
        'AP radiograph demonstrating a pediatric tibial shaft fracture with open proximal and distal physes.',
      view: 'AP',
      source: 'OrthoBullets',
      sourceUrl: 'https://www.orthobullets.com/pediatrics/4026/tibial-shaft-fractures--pediatric',
    },
    {
      src: '/xrays/peds-tibia-ankle/peds-ta-toddler-2.webp',
      alt: 'Lateral radiograph of pediatric tibial shaft fracture',
      caption:
        'Lateral radiograph of the pediatric tibial shaft confirming sagittal alignment and intact physis.',
      view: 'Lateral',
      source: 'OrthoBullets',
      sourceUrl: 'https://www.orthobullets.com/pediatrics/4026/tibial-shaft-fractures--pediatric',
    },
  ],
  'peds-ta-cozen': [
    {
      src: '/xrays/peds-tibia-ankle/peds-ta-cozen.webp',
      alt: "Displaced proximal tibial metaphyseal (Cozen's) fracture",
      caption:
        "Proximal tibial metaphyseal fracture (Cozen's fracture) showing characteristic valgus-prone metaphyseal split.",
      view: 'AP',
      source: 'OrthoBullets',
      sourceUrl: 'https://www.orthobullets.com/pediatrics/4025/proximal-tibia-fractures--pediatric',
    },
    {
      src: '/xrays/peds-tibia-ankle/peds-ta-cozen-2.webp',
      alt: "Post-traumatic valgus deformity after Cozen's fracture",
      caption:
        "Post-traumatic tibia valga (Cozen's phenomenon) developing on follow-up; typically resolves spontaneously over 1–3 years.",
      view: 'AP',
      source: 'OrthoBullets',
      sourceUrl: 'https://www.orthobullets.com/pediatrics/4025/proximal-tibia-fractures--pediatric',
    },
  ],
  'peds-ta-tillaux': [
    {
      src: '/xrays/peds-tibia-ankle/peds-ta-tillaux.webp',
      alt: 'Mortise radiograph of juvenile Tillaux fracture in an 11-year-old',
      caption:
        'Mortise view showing a Salter-Harris Type III avulsion fracture of the anterolateral distal tibial epiphysis (juvenile Tillaux).',
      view: 'Mortise',
      source: 'OrthoBullets',
      sourceUrl: 'https://www.orthobullets.com/pediatrics/4028/tillaux-fracture--pediatric',
    },
    {
      src: '/xrays/peds-tibia-ankle/peds-ta-tillaux-2.webp',
      alt: 'Axial CT scan of juvenile Tillaux fracture',
      caption:
        'Axial CT confirming anterolateral tibial epiphyseal displacement and intra-articular step-off (>2 mm warrants anatomic reduction).',
      view: 'Axial CT',
      source: 'OrthoBullets',
      sourceUrl: 'https://www.orthobullets.com/pediatrics/4028/tillaux-fracture--pediatric',
    },
  ],
  'peds-ta-triplane': [
    {
      src: '/xrays/peds-tibia-ankle/peds-ta-triplane.webp',
      alt: 'AP and oblique radiographs of pediatric triplane ankle fracture',
      caption:
        'AP and oblique radiographs demonstrating multiplanar distal tibia fracture lines consistent with a Salter-Harris Type IV triplane fracture.',
      view: 'AP & Oblique',
      source: 'OrthoBullets',
      sourceUrl: 'https://www.orthobullets.com/pediatrics/4029/triplane-fracture--pediatric',
    },
    {
      src: '/xrays/peds-tibia-ankle/peds-ta-triplane-2.webp',
      alt: 'Coronal, sagittal, and axial CT of pediatric triplane fracture',
      caption:
        'Multiplanar CT scan revealing fracture propagation across coronal (metaphysis), axial (physis), and sagittal (epiphysis) planes with measurable articular gap.',
      view: 'CT (3-Plane)',
      source: 'OrthoBullets',
      sourceUrl: 'https://www.orthobullets.com/pediatrics/4029/triplane-fracture--pediatric',
    },
  ],
};
