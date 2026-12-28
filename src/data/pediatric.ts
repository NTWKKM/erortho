import type { RawFractureTopic } from '../types/fracture';

export const PEDIATRIC_TOPICS: RawFractureTopic[] = [
  {
    id: 'peds-physeal',
    name: 'Physeal (Growth Plate) Fractures',
    region: 'Growth Plate / Physis (General)',
    patientGroup: 'pediatric',
    views: ['anterior', 'posterior'],
    orthobulletsUrl: 'https://www.orthobullets.com/pediatrics/4002/physeal-considerations',
    summary:
      'Pediatric fractures involving the cartilaginous physis, most commonly propagating through the zone of provisional calcification in the hypertrophic zone (weakest layer). Classified by Salter-Harris (I–V; mnemonic SALTR) to predict articular involvement, stability, and growth arrest risk.',
    epidemiology:
      'Accounts for 15–30% of all pediatric long-bone fractures. Peak incidence occurs during the adolescent growth spurt. Skeletal age differs >1 year from chronologic age in 26% of children. Note: lateral ligament sprains are more common than SH-I in pediatric ankle inversion injuries.',
    redFlags: {
      urgentConsult: [
        'Intra-articular Salter-Harris III or IV fracture with >2 mm step-off or gap',
        'High-energy distal femur or proximal tibia physeal injury (popliteal artery risk)',
        'Open physeal fracture (Gustilo-Anderson type I–III) requiring urgent washout and IV antibiotics',
        'Metaphyseal "corner fracture" (primary spongiosa) or unexplained mechanism in a non-ambulator (child abuse / NAI red flag)',
      ],
      neurovascularExam: [
        'Document distal pulses, capillary refill, and motor/sensory function specific to the involved joint',
        'Perform serial neurovascular checks after reduction, as physeal displacement can kink or stretch adjacent vessels (especially distal femur)',
        'Assess for compartment syndrome if severe swelling, pain out of proportion, or pain with passive stretch',
      ],
      compartmentRisk: 'moderate',
      openFxNote:
        'Open physeal fractures carry a high risk of infection-mediated physeal arrest and bar formation. Initiate early IV cefazolin (add gentamicin for type III / gross contamination), tetanus prophylaxis, and urgent surgical debridement.',
    },
    classificationSystem: 'Salter-Harris Classification (Mnemonic: SALTR)',
    subtypes: [
      {
        id: 'sh-1',
        name: 'Salter-Harris Type I (Slipped)',
        shortLabel: 'SH I',
        description:
          'Fracture plane passes entirely through the physis (zone of provisional calcification), separating the epiphysis from the metaphysis without bony extension.',
        mechanism: 'Shearing or avulsion force across an open physis (e.g., distal fibula or proximal humerus).',
        diagramKey: 'peds-physeal-0',
        defaultManagement: 'non-operative',
        keyFeatures: [
          'Mnemonic: S = Slipped straight through physis',
          'Radiographs may appear normal except for soft-tissue swelling or subtle physeal widening',
          'Diagnosed clinically by point tenderness directly over the physis',
          'Excellent prognosis; very low risk of growth arrest except in distal femur or proximal tibia',
        ],
      },
      {
        id: 'sh-2',
        name: 'Salter-Harris Type II (Above)',
        shortLabel: 'SH II',
        description:
          'Fracture travels through the physis and exits into the metaphysis, producing a classic triangular metaphyseal spike (Thurstan Holland fragment).',
        mechanism: 'Shearing and bending force; periosteum remains intact on the side of the Thurstan Holland fragment.',
        diagramKey: 'peds-physeal-1',
        defaultManagement: 'depends',
        keyFeatures: [
          'Mnemonic: A = Above the physis (metaphyseal exit)',
          'Most common Salter-Harris pattern (~75% of all physeal fractures)',
          'Thurstan Holland fragment guides reduction and periosteal hinge stability',
          'Usually treated with closed reduction and casting; higher arrest risk at distal femur',
        ],
      },
      {
        id: 'sh-3',
        name: 'Salter-Harris Type III (Lower)',
        shortLabel: 'SH III',
        description:
          'Intra-articular fracture passing through the physis and exiting through the epiphysis into the joint space.',
        mechanism: 'Intra-articular shearing force (classic example: juvenile Tillaux fracture of the anterolateral distal tibia).',
        diagramKey: 'peds-physeal-2',
        defaultManagement: 'operative',
        keyFeatures: [
          'Mnemonic: L = Lower than the physis (epiphyseal / intra-articular exit)',
          'Requires anatomic articular reduction (<1–2 mm step-off) to prevent post-traumatic arthritis and physeal bar',
          'Crosses the germinal/proliferative layers in part; moderate-to-high risk of asymmetric growth arrest',
        ],
      },
      {
        id: 'sh-4',
        name: 'Salter-Harris Type IV (Through)',
        shortLabel: 'SH IV',
        description:
          'Intra-articular fracture traversing all three zones: metaphysis, physis, and epiphysis.',
        mechanism: 'Axial and shearing force crossing the entire growth plate (classic examples: lateral condyle humerus, triplane ankle).',
        diagramKey: 'peds-physeal-3',
        defaultManagement: 'operative',
        keyFeatures: [
          'Mnemonic: T = Through metaphysis, physis, and epiphysis',
          'Often includes a triangular metaphyseal Thurstan Holland fragment',
          'Highest risk among common displaced fractures for transphyseal bony bar formation and angular deformity',
          'Anatomic open or closed reduction with fixation placed parallel to the physis (avoiding unnecessary transphyseal hardware)',
        ],
      },
      {
        id: 'sh-5',
        name: 'Salter-Harris Type V (Ram / Crush)',
        shortLabel: 'SH V',
        description:
          'Pure axial compression crush injury to the germinal and proliferative layers of the physis without obvious acute fracture line.',
        mechanism: 'High-energy axial impaction load across the physis.',
        diagramKey: 'peds-physeal-4',
        defaultManagement: 'non-operative',
        keyFeatures: [
          'Mnemonic: R = Rammed / Ruined (crush injury)',
          'Initial radiographs are frequently normal; often diagnosed retrospectively after growth arrest develops',
          'Highest risk of complete or partial premature physeal closure and limb-length discrepancy',
          'Requires prolonged radiographic follow-up (6–12+ months) for Harris growth arrest lines',
        ],
      },
    ],
    imaging: {
      standardViews: [
        'Orthogonal AP and lateral radiographs centered on the affected physis and joint — always check whether the physis is open',
        'Include the adjacent joint above and below when evaluating long-bone displacement',
      ],
      specialViews: [
        'Oblique views (45° internal/external) to reveal subtle Thurstan Holland fragments or intra-articular splits',
        'Contralateral comparison films if physeal widening or ossification center position is equivocal',
      ],
      advancedImaging: [
        'CT scan with 3D reconstructions for displaced intra-articular SH III/IV fractures (e.g., triplane, Tillaux) to quantify step-off >2 mm and plan screw trajectory',
        'MRI for occult physeal injuries, persistent clinical suspicion with normal X-rays, or mapping a chronic physeal bar before resection',
      ],
      radiographicParameters: [
        {
          name: 'Intra-Articular Step-Off / Gap (SH III / IV)',
          normalValue: '0 mm (congruent articular cartilage)',
          acceptableLimit: '≤ 1–2 mm',
          clinicalSignificance:
            'Displacement >2 mm causes joint incongruity, post-traumatic arthritis, and creates a bony bridge across the physis.',
        },
        {
          name: 'Harris Growth Arrest Lines (Follow-Up)',
          normalValue: 'Parallel to the physis, migrating away equally',
          acceptableLimit: 'Symmetric migration on follow-up at 3–6 months',
          clinicalSignificance:
            'Asymmetric convergence or tethering of the Harris line toward the physis indicates partial physeal bar formation.',
        },
        {
          name: 'Physeal Bar Area (Chronic Arrest)',
          normalValue: '0% physeal involvement',
          acceptableLimit: '<50% of physis with >2 years or 2 cm remaining growth may be resected',
          clinicalSignificance:
            'Bars >50% are typically treated with ipsilateral completion epiphysiodesis +/- contralateral epiphysiodesis and/or ipsilateral lengthening.',
        },
        {
          name: 'Most Active Physes & Remodeling Plane',
          normalValue: 'UE: proximal humerus, distal radius; LE: distal femur, proximal/distal tibia',
          acceptableLimit: 'Remodeling is fastest in the plane of joint motion',
          clinicalSignificance:
            'Follow all physeal injuries for at least 2 years to monitor for delayed growth disturbances; skeletal age differs >1 yr from chronologic age in 26% of children.',
        },
      ],
    },
    decisionCriteria: [
      {
        id: 'physeal-stepoff',
        label: 'SH III / IV intra-articular displacement >2 mm',
        category: 'absolute-op',
        rationale:
          'Anatomic reduction and stable fixation restore joint congruity and prevent transphyseal bony bar formation.',
      },
      {
        id: 'physeal-open-nv',
        label: 'Open physeal fracture or neurovascular compromise',
        category: 'absolute-op',
        rationale:
          'Emergent surgical debridement and/or urgent reduction protects the physis from infection and preserves limb perfusion.',
      },
      {
        id: 'physeal-failed-cr',
        label: 'Unacceptable SH I/II alignment after gentle closed reduction',
        category: 'relative-op',
        rationale:
          'Interposed periosteum can block closed reduction; open removal and minimal fixation should be done without repeated forceful attempts.',
      },
      {
        id: 'physeal-high-risk',
        label: 'Distal femur or proximal tibia SH II with displacement',
        category: 'relative-op',
        rationale:
          'Even SH II injuries at these undulating physes carry high growth-arrest rates and often benefit from anatomic reduction and smooth pin/screw stabilization.',
      },
      {
        id: 'physeal-nondisplaced',
        label: 'Nondisplaced SH I or minimally displaced SH II (low-risk physis)',
        category: 'non-op-favored',
        rationale:
          'Immobilization in a well-molded cast yields rapid healing (3–4 weeks) with minimal growth disturbance.',
      },
      {
        id: 'physeal-late-presentation',
        label: 'Delayed presentation (>7–10 days post-injury) for SH I/II',
        category: 'non-op-favored',
        rationale:
          'Forceful late manipulation risks severe iatrogenic damage to the germinal layer; accept malunion and plan late remodeling or osteotomy instead.',
      },
    ],
    indications: {
      nonOperative: [
        'Nondisplaced SH I fractures (most commonly distal fibula or distal radius)',
        'Minimally displaced or acceptably reduced SH II fractures with intact periosteal hinge',
        'Late presentations (>7–10 days) where callus has begun forming around the physis',
        'SH V crush injuries acutely (managed with protective immobilization and close growth monitoring)',
      ],
      operativeAbsolute: [
        'Displaced intra-articular SH III or IV fractures with >2 mm step-off or gap',
        'Open physeal fractures requiring urgent irrigation, debridement, and stabilization',
        'Neurovascular compromise not relieved by closed reduction',
        'Irreducible SH I/II fracture with interposed periosteum causing unacceptable deformity',
      ],
      operativeRelative: [
        'Unstable SH II fractures of high-risk physes (distal femur, proximal tibia)',
        'Loss of reduction on early follow-up radiographs (within first 7 days)',
        'Adolescents with limited remaining remodeling potential',
      ],
    },
    management: {
      erInitial: [
        'Analgesia, neurovascular exam, and gentle gross realignment only if skin is threatened or pulseless',
        'Splint in a well-padded cast/slab; avoid repeated forceful manipulation (>1 attempt) to prevent iatrogenic physeal injury',
        'Screen carefully for NAI if history is inconsistent, delayed, or involves a non-ambulatory infant',
      ],
      nonOperativeProtocol: [
        'Well-molded cast immobilization for 3–4 weeks (upper extremity) or 4–6 weeks (lower extremity)',
        'Follow-up radiographs at 5–7 days to confirm maintenance of reduction before physeal healing consolidates',
        'Follow physeal injuries for 2 years clinically and radiographically to detect complete (LLD) or partial (angular) growth arrest',
      ],
      operativeOptions: [
        'CRPP vs ORIF depending on injury pattern; intra-articular fractures (SH III/IV) must be reduced anatomically with screws placed parallel to the physis',
        'Smooth Kirschner wires (K-wires) if transphyseal fixation is unavoidable (removed promptly at 3–4 weeks)',
        'Established growth arrest: bar resection with interposition graft (<50% involvement, >2 yrs or 2 cm growth remaining); ipsilateral completion (>50%) +/- contralateral epiphysiodesis and/or ipsilateral lengthening',
      ],
      complications: [
        'Complete premature physeal closure causing limb-length discrepancy',
        'Partial physeal bar causing progressive angular deformity (varus/valgus/recurvatum)',
        'Post-traumatic osteoarthritis from unreduced intra-articular step-off (SH III/IV)',
        'Iatrogenic physeal damage from forceful or delayed closed reduction',
      ],
    },
  },
  {
    id: 'peds-clavicle',
    name: 'Pediatric Clavicle Fracture',
    region: 'Clavicle / Shoulder Girdle',
    patientGroup: 'pediatric',
    views: ['anterior'],
    orthobulletsUrl: 'https://www.orthobullets.com/pediatrics/322128/clavicle-shaft-fracture--pediatric',
    summary:
      'One of the most common pediatric fractures across all age groups. Due to thick periosteum and extraordinary remodeling capacity in children under 12 years old, nearly all pediatric clavicle fractures heal uneventfully with simple sling immobilization.',
    epidemiology:
      'Accounts for 10–15% of all pediatric fractures and is the most common obstetric/birth fracture (union ~1 week). Allman I (middle 1/3) accounts for ~80%. Note: birth fracture without trauma suggests congenital pseudarthrosis (usually right-sided unless dextrocardia).',
    redFlags: {
      urgentConsult: [
        'Open fracture or skin tenting / soft tissue at risk (spike buttonholing platysma)',
        'Posteriorly displaced medial clavicle physeal fracture risking innominate vessels, IJV, phrenic/vagus nerves, trachea, or esophagus',
        'Subclavian artery/vein injury or brachial plexus deficit',
        'Floating shoulder (ipsilateral scapular neck or glenoid fracture)',
      ],
      neurovascularExam: [
        'Check radial/ulnar pulses and capillary refill bilaterally',
        'Evaluate brachial plexus motor/sensory function (median, ulnar, radial, axillary, musculocutaneous)',
        'In newborns, assess Moro reflex symmetry and elbow/wrist motion to distinguish clavicular pseudoparalysis from true Erb palsy (C5–C6)',
      ],
      compartmentRisk: 'low',
      openFxNote:
        'Open clavicle fractures are rare surgical emergencies requiring urgent IV antibiotics, irrigation, debridement, and stabilization to protect adjacent neurovascular structures.',
    },
    classificationSystem: 'Allman Classification (Anatomic Location)',
    subtypes: [
      {
        id: 'peds-clav-birth',
        name: 'Birth / Newborn Clavicle Fracture',
        shortLabel: 'Birth Fx',
        description:
          'Occurring during difficult vaginal delivery (often shoulder dystocia or macrosomia), presenting with pseudoparalysis and asymmetric Moro reflex.',
        mechanism: 'Birth canal compression against the maternal pubic symphysis.',
        diagramKey: 'peds-clavicle-0',
        defaultManagement: 'non-operative',
        keyFeatures: [
          'Presents with decreased spontaneous movement (pseudoparalysis) and crepitus/tenderness over clavicle',
          'Without birth trauma, evaluate for congenital pseudarthrosis (usually right unless dextrocardia)',
          'Heals rapidly (~1 week union) with prominent palpable callus (reassure parents it recedes over 6–12 months)',
          'Managed by observation and gentle care with lifting',
        ],
      },
      {
        id: 'peds-clav-allman-1',
        name: 'Allman Type I — Midshaft Fracture',
        shortLabel: 'Midshaft (I)',
        description:
          'Fracture of the middle third of the clavicle, typically greenstick or complete with intact thick periosteal sleeve.',
        mechanism: 'Fall onto the lateral shoulder or outstretched hand (FOOSH).',
        diagramKey: 'peds-clavicle-1',
        defaultManagement: 'non-operative',
        keyFeatures: [
          'Most common pediatric clavicle pattern (~80–85%)',
          'Tremendous remodeling potential in children <10 years old, even with 100% displacement',
          'Simple sling is equivalent to figure-of-eight harness with better comfort and fewer skin problems',
        ],
      },
      {
        id: 'peds-clav-allman-2',
        name: 'Allman Type II — Distal Clavicle Physeal Fracture',
        shortLabel: 'Distal (II)',
        description:
          'Lateral physeal separation resembling an adult AC joint dislocation; distal epiphysis and coracoclavicular ligaments remain tethered to the inferior periosteal sleeve.',
        mechanism: 'Direct downward blow to the acromion/lateral shoulder.',
        diagramKey: 'peds-clavicle-2',
        defaultManagement: 'non-operative',
        keyFeatures: [
          'True AC separation is rare in children <13–15 years old due to strong ligaments and open physis',
          'Usually heals with rapid remodeling inside the intact periosteal sleeve',
          'Operative repair considered only for severe buttonholing through trapezius, skin tenting, or skeletally mature adolescents',
        ],
      },
      {
        id: 'peds-clav-allman-3',
        name: 'Allman Type III — Medial Clavicle Physeal Fracture',
        shortLabel: 'Medial (III)',
        description:
          'Physeal separation of the medial clavicle (SC joint "pseudodislocation") — medial physis is the last in the body to close (ages 20–25).',
        mechanism: 'Direct anterior blow (posterior displacement) or lateral shoulder compression (anterior/posterior displacement).',
        diagramKey: 'peds-clavicle-3',
        defaultManagement: 'depends',
        keyFeatures: [
          'Retrosternal (posterior) displacement can compress trachea, esophagus, innominate vein, or aorta',
          'CT chest with IV contrast is the gold standard diagnostic study',
          'Requires urgent closed/open reduction (with cardiothoracic surgery backup) if posteriorly displaced',
        ],
      },
    ],
    imaging: {
      standardViews: [
        'Upright AP radiograph of bilateral shoulders to compare displacement and shortening',
      ],
      specialViews: [
        '15° cephalic tilt (Zanca view) for superior/inferior displacement; optional 5–10 lb weight',
        'Serendipity view (40° cephalic tilt) for suspected medial clavicle / SC joint injury',
      ],
      advancedImaging: [
        'Chest CT with IV contrast for any suspected retrosternal medial clavicle physeal displacement to evaluate mediastinal structures',
        'Ultrasound can confirm newborn clavicle fractures at bedside without radiation',
      ],
      radiographicParameters: [
        {
          name: 'Remodeling Capacity by Age',
          normalValue: 'Intact clavicle alignment',
          acceptableLimit: '<10 years: nearly all displacement/shortening remodels; >12–14 years: approach adult criteria',
          clinicalSignificance:
            'Surgical benefit in adolescents with >2 cm shortening remains debated; randomized pediatric trials show high union and functional scores non-operatively.',
        },
        {
          name: 'Shortening (Older Adolescents)',
          normalValue: '0 mm',
          acceptableLimit: '<12 yo: shortening >2 cm is NOT an operative indication; controversial in adolescents',
          clinicalSignificance:
            'Severe shortening (>2 cm) near skeletal maturity remains controversial and is weighed against high rates of hardware prominence.',
        },
      ],
    },
    decisionCriteria: [
      {
        id: 'peds-clav-open-tenting',
        label: 'Open fracture or threatened skin tenting with blanching',
        category: 'absolute-op',
        rationale: 'Prevents skin necrosis and deep infection over the subcutaneous clavicle.',
      },
      {
        id: 'peds-clav-nv-retro',
        label: 'Subclavian neurovascular injury or retrosternal medial physeal compression',
        category: 'absolute-op',
        rationale: 'Life- and limb-threatening compression mandates urgent reduction with vascular/cardiothoracic readiness.',
      },
      {
        id: 'peds-clav-floating',
        label: 'Floating shoulder or polytrauma needing early upper-extremity weight-bearing',
        category: 'relative-op',
        rationale: 'Rigid stabilization improves shoulder mechanics and facilitates transfers in polytrauma.',
      },
      {
        id: 'peds-clav-teen-short',
        label: 'Skeletally mature adolescent with >2 cm shortening and 100% displacement',
        category: 'relative-op',
        rationale: 'Shared decision-making: surgery accelerates early comfort/cosmesis but carries hardware-removal risk.',
      },
      {
        id: 'peds-clav-young',
        label: 'Closed midshaft or distal fracture in child <10–12 years old',
        category: 'non-op-favored',
        rationale: 'Near-100% union rate with complete remodeling of the prominent callus bump over 6–12 months.',
      },
      {
        id: 'peds-clav-birth',
        label: 'Newborn / birth clavicle fracture without brachial plexus palsy',
        category: 'non-op-favored',
        rationale: 'Universal rapid healing within 2–3 weeks with gentle handling and parental reassurance.',
      },
    ],
    indications: {
      nonOperative: [
        'All uncomplicated birth/newborn clavicle fractures',
        'Virtually all closed midshaft and distal clavicle fractures in children <10–12 years old',
        'Minimally displaced medial physeal fractures without mediastinal symptoms',
      ],
      operativeAbsolute: [
        'Open clavicle fracture',
        'Imminent skin tenting with blanching / threatened breakdown',
        'Associated subclavian vascular or progressive brachial plexus injury',
        'Retrosternal (posteriorly displaced) medial clavicle physeal fracture compressing mediastinal structures',
      ],
      operativeRelative: [
        'Skeletally mature adolescents with completely displaced midshaft fracture and >2 cm shortening',
        'Floating shoulder (ipsilateral scapular neck fracture)',
        'Polytrauma patients requiring early crutch use or wheelchair transfers',
      ],
    },
    management: {
      erInitial: [
        'Document distal neurovascular status and inspect overlying skin for tenting or open wounds',
        'Apply a simple arm sling for comfort (avoid tight figure-of-eight straps)',
        'Administer oral analgesia; screen infants for brachial plexus injury or NAI if unexplained',
      ],
      nonOperativeProtocol: [
        'Newborn birth fracture: observation and gentle care with lifting (union ~1 week)',
        '<12 yrs: sling, figure-of-eight, or shoulder immobilizer (no reduction required); gentle ROM at 2–4 weeks, strengthening at 6–10 weeks',
        'Reassure parents that the prominent callus bump recedes over 6–12 months',
      ],
      operativeOptions: [
        'ORIF with precontoured DCP, 3.5 mm reconstruction plate, locking plate, or IM rods (avoid pins due to migration risk)',
        'Post-op protocol: sling 7–10 days → active motion → strengthening ~6 weeks → sports ~3 months',
        'Urgent closed or open reduction (with cardiothoracic backup) for retrosternal medial physeal injuries risking mediastinal structures',
      ],
      complications: [
        'Temporary prominent callus bump (cosmetic, recedes over 6–12 months in younger children)',
        'Hardware prominence (up to 59% after ORIF) and anterior chest numbness',
        'Refracture, infection/wound dehiscence (~5%)',
        'Avoid smooth pins/K-wires in clavicle fixation due to catastrophic migration risk',
      ],
    },
  },
  {
    id: 'peds-proximal-humerus',
    name: 'Pediatric Proximal Humerus Fracture',
    region: 'Shoulder / Proximal Humerus',
    patientGroup: 'pediatric',
    views: ['anterior', 'posterior'],
    orthobulletsUrl: 'https://www.orthobullets.com/pediatrics/4004/proximal-humerus-fracture--pediatric',
    summary:
      'Metaphyseal or physeal (SH I/II) fractures of the proximal humerus. The proximal humeral physis provides 80% of humerus growth (closes 14–17 F, 16–18 M), granting tremendous remodeling capacity. Classified by Neer-Horowitz (I–IV).',
    epidemiology:
      'Accounts for 2–5% of all pediatric fractures. SH-I is most frequent <5 yo, metaphyseal fractures predominate ages 5–12 yo, and SH-II predominates >12 yo. Differential includes Little Leaguer\'s shoulder and pathologic fractures (ABC, UBC).',
    redFlags: {
      urgentConsult: [
        'Open fracture or threatened skin / buttonholing of humeral shaft',
        'Brachial plexus, axillary nerve, or vascular injury',
        'Ipsilateral sternoclavicular joint or elbow injury (floating elbow)',
        'Unexplained proximal humerus fracture in a non-ambulatory infant (screen for NAI)',
      ],
      neurovascularExam: [
        'Test axillary nerve sensation over the lateral deltoid ("regimental badge" distribution) and deltoid tone as tolerated',
        'Document radial, median, and ulnar motor/sensory function and distal radial pulse',
      ],
      compartmentRisk: 'low',
      openFxNote:
        'Open fractures are rare and require urgent IV antibiotics, irrigation, debridement, and internal stabilization.',
    },
    classificationSystem: 'Neer-Horowitz Displacement Classification (Grades I–IV)',
    subtypes: [
      {
        id: 'peds-ph-meta',
        name: 'Metaphyseal Torus / Greenstick / Minimally Displaced',
        shortLabel: 'Metaphyseal',
        description:
          'Incomplete buckle or minimally displaced fracture through the proximal humeral metaphysis (most common in ages 5–11).',
        mechanism: 'Fall onto outstretched hand (FOOSH) or direct lateral blow to shoulder.',
        diagramKey: 'peds-proximal-humerus-0',
        defaultManagement: 'non-operative',
        keyFeatures: [
          'Inherently stable with intact periosteum',
          'Heals rapidly within 3–4 weeks with simple sling or collar-and-cuff',
          'Also consider underlying unicameral bone cyst (UBC) if fracture occurs from trivial trauma',
        ],
      },
      {
        id: 'peds-ph-sh1',
        name: 'Salter-Harris Type I Separation',
        shortLabel: 'SH I',
        description:
          'Complete physeal separation without metaphyseal fragment; typical of infants (birth trauma) and young children <5 years.',
        mechanism: 'Hyperextension/rotational force during birth or fall.',
        diagramKey: 'peds-proximal-humerus-1',
        defaultManagement: 'non-operative',
        keyFeatures: [
          'Extraordinary remodeling potential (80% of humeral length from proximal physis)',
          'Up to 70° angulation and 100% translation remodel spontaneously in children <5 years',
          'In newborns, presents as pseudoparalysis; differentiate from clavicle fracture or Erb palsy',
        ],
      },
      {
        id: 'peds-ph-sh2',
        name: 'Salter-Harris Type II (Adolescent)',
        shortLabel: 'SH II',
        description:
          'Most common physeal pattern in children >10 years old, with a posteromedial metaphyseal Thurstan Holland fragment.',
        mechanism: 'FOOSH with shoulder extension and external rotation; pectoralis major pulls shaft anteriorly and medially.',
        diagramKey: 'peds-proximal-humerus-2',
        defaultManagement: 'depends',
        keyFeatures: [
          'Long head of the biceps tendon or thick periosteum can block closed reduction',
          'Acceptable angulation narrows as skeletal maturity approaches (>11 years)',
          'Neer-Horowitz grades I–II are uniformly non-operative; severely displaced grades III–IV in teens may need reduction/pinning',
        ],
      },
      {
        id: 'peds-ph-nh4',
        name: 'Severely Displaced (Neer-Horowitz Grade III–IV)',
        shortLabel: 'NH III–IV',
        description:
          'Displacement >1/3 to >2/3 of shaft diameter (or complete bayoneting) with marked apex-anterior/lateral varus angulation.',
        mechanism: 'Higher-energy fall or sports collision.',
        diagramKey: 'peds-proximal-humerus-3',
        defaultManagement: 'depends',
        keyFeatures: [
          'Still managed non-operatively in young children (<10–11 years) due to rapid remodeling',
          'Near-mature adolescents (>12–13 years) with >40° angulation or >50% translation are candidates for CRPP or flexible TENs',
          'If closed reduction fails, suspect interposed long head of biceps tendon',
        ],
      },
    ],
    imaging: {
      standardViews: [
        'True AP (Grashey) view of the shoulder',
        'Scapular Y lateral view (preferred over axillary view acutely to avoid painful abduction)',
      ],
      specialViews: [
        'Axillary or scapular Y view to define anterior-posterior displacement',
        'Ultrasound in newborns before humeral head ossification (~6 months)',
      ],
      advancedImaging: [
        'Ultrasound can diagnose unossified neonatal SH-I proximal humerus separations before 6 months of age',
        'CT rarely needed except for suspected intra-articular split or complex polytrauma',
      ],
      radiographicParameters: [
        {
          name: 'Acceptable Alignment (< 10 Years)',
          normalValue: '0°',
          acceptableLimit: 'Any angulation (shortening <3 cm well tolerated <12 yo)',
          clinicalSignificance:
            'Massive remodeling capacity from the proximal humeral physis (80% of humeral growth; closes 14–17 F, 16–18 M).',
        },
        {
          name: 'Acceptable Alignment (10 – 12 Years)',
          normalValue: '0°',
          acceptableLimit: 'Up to 60°–75° angulation',
          clinicalSignificance:
            'Multiplanar shoulder mobility compensates well during ongoing physeal remodeling.',
        },
        {
          name: 'Acceptable Alignment (> 12 Years)',
          normalValue: '0°',
          acceptableLimit: 'Up to 45° angulation or 2/3 shaft-width displacement',
          clinicalSignificance:
            'Older adolescents approaching physeal closure have limited remodeling left; residual deformity may limit abduction/external rotation.',
        },
        {
          name: 'Neer-Horowitz Displacement Grades',
          normalValue: 'Grade I: <5 mm',
          acceptableLimit: 'II: <1/3 shaft; III: >1/3 & <2/3 shaft; IV: >2/3 shaft width',
          clinicalSignificance:
            'Guides surgical consideration in adolescents >12 years when displacement exceeds remodeling thresholds.',
        },
      ],
    },
    decisionCriteria: [
      {
        id: 'peds-ph-open-nv',
        label: 'Open fracture or neurovascular compromise',
        category: 'absolute-op',
        rationale: 'Requires urgent surgical debridement, vascular assessment, and skeletal stabilization.',
      },
      {
        id: 'peds-ph-teen-severe',
        label: 'Adolescent >11–12y with >40° angulation or >50% displacement',
        category: 'relative-op',
        rationale: 'Reduced remaining growth makes spontaneous remodeling less reliable near skeletal maturity.',
      },
      {
        id: 'peds-ph-floating',
        label: 'Floating elbow or polytrauma',
        category: 'relative-op',
        rationale: 'Stabilizing the proximal humerus allows safe management of ipsilateral forearm/elbow injuries.',
      },
      {
        id: 'peds-ph-young-all',
        label: 'Closed fracture in child <10–11 years within age-based limits',
        category: 'non-op-favored',
        rationale: 'Proximal physis provides 80% of humeral growth and reliably remodels severe angular/translational deformities.',
      },
      {
        id: 'peds-ph-ubc',
        label: 'Pathologic fracture through benign unicameral bone cyst (UBC)',
        category: 'non-op-favored',
        rationale: 'Initial healing occurs with sling immobilization; monitor cyst persistence after fracture union.',
      },
    ],
    indications: {
      nonOperative: [
        'Virtually all proximal humerus fractures in children <10–11 years old',
        'Adolescent fractures meeting acceptable alignment (<40° angulation, <50% translation)',
        'Birth / neonatal SH I separations',
      ],
      operativeAbsolute: [
        'Open proximal humerus fracture',
        'Associated axillary artery or significant vascular injury',
        'Intra-articular split (rare SH III/IV) with >2 mm step-off',
      ],
      operativeRelative: [
        'Skeletally mature or near-mature adolescent (>11–13 years) with unacceptable displacement (>40° angulation or >50% translation)',
        'Irreducible SH II fracture blocked by long head of biceps tendon or periosteum',
        'Ipsilateral floating elbow or polytrauma',
      ],
    },
    management: {
      erInitial: [
        'Perform axillary nerve and distal neurovascular examination before and after immobilization',
        'Immobilize gently in a sling and swathe or collar-and-cuff',
        'Evaluate mechanism for NAI in infants or pathologically trivial trauma for unicameral bone cyst',
      ],
      nonOperativeProtocol: [
        'Sling or collar-and-cuff for 2–4 weeks (gravity aids gentle alignment)',
        'Begin gentle pendulum and active-assisted range of motion once non-tender (2–3 weeks)',
        'Follow-up X-rays at 1–2 weeks to verify acceptable alignment; return to sports at 6–8 weeks',
      ],
      operativeOptions: [
        'Closed reduction (traction, 90° abduction, external rotation) +/- 2–3 lateral threaded percutaneous pins (distal to axillary nerve), retrograde elastic nails, or cannulated screws in older patients',
        'ORIF (deltopectoral approach) for failed closed reduction (LHB tendon interposition most common; also capsule, periosteum, deltoid), open fx, vascular injury, or intra-articular displacement',
      ],
      complications: [
        'Loss of reduction and varus malunion',
        'Axillary nerve injury (<1% overall, higher with percutaneous pinning)',
        'Shortening (<3 cm well tolerated <12 yo) and rare growth arrest',
        'Pin-site infection (5–22%) and hypertrophic scar',
      ],
    },
  },
  {
    id: 'peds-supracondylar',
    name: 'Supracondylar Humerus Fracture',
    region: 'Distal Humerus / Elbow',
    patientGroup: 'pediatric',
    views: ['anterior', 'posterior'],
    orthobulletsUrl: 'https://www.orthobullets.com/pediatrics/4007/supracondylar-fracture--pediatric',
    summary:
      'The most common pediatric elbow fracture (55–75% of all pediatric elbow injuries), peaking at ages 5–7 years. Extension-type accounts for 95–98% (flexion <5%). Managed by Modified Gartland (I–IV), with urgent stratification for AIN/radial/ulnar nerve deficits and the pink vs white pulseless hand.',
    epidemiology:
      'Most common elbow fracture in children. Extension-type represents 95–98% of cases; flexion-type (<5%) carries a higher risk of ulnar nerve injury and open reduction. Vascular compromise occurs in 5–17% (absent pulse in 7–12%).',
    redFlags: {
      urgentConsult: [
        'White, cold, pulseless hand (emergent within hours: OR CRPP +/- vascular exploration)',
        'Pink, pulseless hand, sensory deficit, excessive swelling, brachialis sign (antecubital ecchymosis/puckering), or floating elbow (urgent same-day OR)',
        'Open fracture requiring emergent debridement and IV antibiotics',
        'Post-CRPP lost pulse (remove K-wires first before vascular exploration)',
      ],
      neurovascularExam: [
        'AIN (Anterior Interosseous Nerve — most common in extension-type): inability to make the "OK" sign (FPL + FDP index)',
        'Median nerve / brachial artery: assess radial pulse, capillary refill, and palmar index sensation (commonly injured in posterolateral displacement)',
        'Radial nerve / PIN: wrist and thumb/finger MP extension (commonly injured in posteromedial displacement)',
        'Ulnar nerve: finger abduction/adduction and small finger sensation (most common in flexion-type or iatrogenic medial pinning)',
      ],
      compartmentRisk: 'high',
      openFxNote:
        'Open supracondylar fractures are surgical emergencies. Never flex the elbow past 90° prior to pinning due to risk of kinking the brachial artery and precipitating Volkmann ischemic contracture.',
    },
    classificationSystem: 'Modified Gartland Classification (Extension-Type)',
    subtypes: [
      {
        id: 'gartland-1',
        name: 'Gartland Type I (Nondisplaced)',
        shortLabel: 'Type I',
        description:
          'Nondisplaced or minimally displaced (<2 mm) fracture with intact anterior humeral line intersecting the middle third of the capitellum.',
        mechanism: 'Low-energy fall onto an outstretched hand (FOOSH).',
        diagramKey: 'peds-supracondylar-0',
        defaultManagement: 'non-operative',
        keyFeatures: [
          'May be occult on X-ray — diagnosed by an elevated posterior fat pad sign ("sail sign")',
          'Check carefully for subtle medial column comminution/collapse (causes cubitus varus)',
          'Treated with long-arm cast or posterior splint at 60–90° flexion for 3–4 weeks',
        ],
      },
      {
        id: 'gartland-2',
        name: 'Gartland Type II (Intact Posterior Cortex)',
        shortLabel: 'Type II',
        description:
          'Displaced (>2 mm) extension fracture with an intact posterior cortical hinge. IIA = pure extension; IIB = extension with malrotation or coronal translation.',
        mechanism: 'FOOSH driving distal fragment posteriorly while posterior periosteum/cortex remains intact.',
        diagramKey: 'peds-supracondylar-1',
        defaultManagement: 'operative',
        keyFeatures: [
          'Anterior humeral line passes anterior to the middle third of the capitellum',
          'Closed reduction and percutaneous pinning (CRPP) is preferred for IIB and angulated IIA fractures',
          'True nondisplaced/mildly extended IIA (<20°) without rotation may be tried in a cast with close follow-up in select young children',
        ],
      },
      {
        id: 'gartland-3',
        name: 'Gartland Type III (Complete Displacement)',
        shortLabel: 'Type III',
        description:
          'Completely displaced fracture with no cortical contact (posteromedial ~75% or posterolateral ~25%).',
        mechanism: 'Higher-energy FOOSH; complete tearing of anterior periosteum and often buttonholing through brachialis.',
        diagramKey: 'peds-supracondylar-2',
        defaultManagement: 'operative',
        keyFeatures: [
          'Posteromedial displacement jeopardizes radial nerve; posterolateral displacement jeopardizes median nerve & brachial artery',
          'High risk of neurovascular injury (10–20% nerve palsy, mostly neurapraxia resolving in 2–6 months)',
          'Urgent CRPP with 2–3 divergent lateral-entry bicortical pins',
        ],
      },
      {
        id: 'gartland-4',
        name: 'Gartland Type IV (Multidirectional Instability)',
        shortLabel: 'Type IV',
        description:
          'Complete circumferential periosteal disruption resulting in instability in both flexion and extension.',
        mechanism: 'Severe high-energy injury (or iatrogenic stripping during forceful reduction).',
        diagramKey: 'peds-supracondylar-3',
        defaultManagement: 'operative',
        keyFeatures: [
          'Usually diagnosed intraoperatively under fluoroscopy when reduction falls out in both flexion and extension',
          'Requires joystick pinning technique and typically 3 divergent lateral pins (or careful cross-pinning with mini-open medial incision)',
        ],
      },
      {
        id: 'gartland-flexion',
        name: 'Flexion-Type Supracondylar Fracture',
        shortLabel: 'Flexion',
        description:
          'Distal fragment displaces anteriorly (anterior cortex intact, posterior cortex disrupted). Accounts for 2–5% of supracondylar fractures.',
        mechanism: 'Direct fall onto the point of a flexed elbow.',
        diagramKey: 'peds-supracondylar-4',
        defaultManagement: 'operative',
        keyFeatures: [
          'Highest risk of ulnar nerve injury among supracondylar patterns',
          'Higher rate of requiring open reduction compared with extension-type',
          'Anterior humeral line passes posterior to the capitellum on lateral X-ray',
        ],
      },
    ],
    imaging: {
      standardViews: [
        'True AP view of the elbow (with distal humerus flat against detector)',
        'True lateral view of the elbow (congruent "hourglass" / teardrop sign)',
      ],
      specialViews: [
        'Avoid forceful elbow manipulation for perfect views in severely displaced fractures before analgesia/sedation',
        'Include full forearm AP/lateral radiographs if swelling or tenderness suggests floating elbow',
      ],
      advancedImaging: [
        'Routine angiography is NOT indicated — go directly to the OR for closed reduction and intraoperative perfusion/Doppler reassessment',
      ],
      radiographicParameters: [
        {
          name: 'Anterior Humeral Line (AHL)',
          normalValue: 'Middle 1/3 of capitellum (>5 yo); touches capitellum (<5 yo)',
          acceptableLimit: 'Must intersect capitellum (not anterior or posterior to it)',
          clinicalSignificance:
            'Passes anterior to the capitellum in extension-type displacement; passes posterior in flexion-type.',
        },
        {
          name: 'Baumann Angle (Humerocapitellar Angle)',
          normalValue: '70°–75° (always compare contralateral)',
          acceptableLimit: '>5°–10° deviation indicates coronal deformity (do not accept)',
          clinicalSignificance:
            'Measures coronal plane alignment; increased Baumann angle indicates varus malalignment (risk of cubitus varus / "gunstock" deformity from malunion, NOT growth arrest).',
        },
        {
          name: 'Posterior Fat Pad Sign ("Sail Sign")',
          normalValue: 'Absent (posterior fat pad hidden in olecranon fossa)',
          acceptableLimit: 'Presence indicates occult intra-articular elbow fracture (~70–90% in kids)',
          clinicalSignificance:
            'Treat an isolated posterior fat pad with point tenderness as an occult Gartland Type I supracondylar fracture.',
        },
      ],
    },
    decisionCriteria: [
      {
        id: 'sch-dysvascular',
        label: 'Pale, cold, pulseless hand (poor perfusion)',
        category: 'absolute-op',
        rationale:
          'Emergent OR closed reduction and pinning; if still pale/pulseless post-reduction, perform immediate open brachial artery exploration.',
      },
      {
        id: 'sch-open-floating',
        label: 'Open fracture or ipsilateral floating elbow',
        category: 'absolute-op',
        rationale:
          'Mandates emergent surgical debridement/stabilization to prevent infection and compartment syndrome.',
      },
      {
        id: 'sch-g3-g4',
        label: 'Gartland Type III, Type IV, or displaced Flexion-type',
        category: 'absolute-op',
        rationale:
          'Completely unstable fractures require urgent CRPP to restore alignment and protect neurovascular structures.',
      },
      {
        id: 'sch-g2',
        label: 'Gartland Type II (especially IIB with malrotation or medial comminution)',
        category: 'relative-op',
        rationale:
          'CRPP prevents loss of reduction and cubitus varus without requiring hyperflexion casting.',
      },
      {
        id: 'sch-pink-pulseless',
        label: 'Pink, warm, pulseless hand (adequate capillary refill)',
        category: 'absolute-op',
        rationale:
          'Urgent CRPP restores alignment; most regain a palpable pulse or Doppler signal. If still pink without pulse after pinning, admit for frequent neurovascular checks (controversial exploration only if perfusion deteriorates).',
      },
      {
        id: 'sch-g1',
        label: 'Gartland Type I (nondisplaced) or isolated posterior fat pad sign',
        category: 'non-op-favored',
        rationale:
          'Long-arm posterior splint or bivalved cast at 60–90° flexion heals reliably in 3–4 weeks.',
      },
    ],
    indications: {
      nonOperative: [
        'Gartland Type I fractures with intact medial column and AHL intersecting capitellum',
        'Occult elbow fractures (isolated posterior fat pad sign)',
      ],
      operativeAbsolute: [
        'All Gartland Type III and Type IV fractures',
        'Pale, poorly perfused pulseless hand (emergent)',
        'Pink, pulseless hand (urgent)',
        'Open supracondylar fracture',
        'Flexion-type displaced supracondylar fracture',
        'Ipsilateral floating elbow',
      ],
      operativeRelative: [
        'Gartland Type II fractures (standard of care at most centers, especially IIB or medial comminution)',
        'Loss of reduction in cast on early follow-up',
      ],
    },
    management: {
      erInitial: [
        'Perform and document focused AIN (OK sign), PIN, median, radial, ulnar, and perfusion exam before any manipulation',
        'Immobilize in a well-padded posterior slab at 20–40° flexion (NEVER hyperflex >90° prior to pinning)',
        'Elevate limb and keep NPO for urgent/emergent CRPP; check forearm compartments serially',
      ],
      nonOperativeProtocol: [
        'Warm perfused hand without neuro deficits AND Type I (or Type II with AHL intersecting capitellum, minimal swelling, no medial comminution): LAC <90° for 3 weeks',
        'Repeat AP and lateral X-rays at 1 week to rule out delayed medial column collapse or extension loss',
        'Remove cast at 3 weeks; allow gradual active range of motion (avoid aggressive passive stretching)',
      ],
      operativeOptions: [
        'Timing: non-urgent/overnight (warm perfused, no deficits, or isolated AIN); urgent same-day (pink pulseless, sensory deficit, excessive swelling, brachialis sign, floating elbow); emergent within hours (white pulseless)',
        'CRPP with 2 lateral pins (Type II) or 3 lateral pins (Type III/IV/comminuted); preferred over crossed pins due to 3–8% ulnar nerve injury with medial pin',
        'Open reduction +/- vascular exploration for open fx, failed CR (>7 mm coronal displacement / flexion type), persistent white pulseless hand or lost pulse post-CRPP (remove K-wires first), or persistent fracture gap',
      ],
      complications: [
        'Cubitus varus ("gunstock" deformity) — from malunion, NOT growth arrest',
        'Nerve injury: AIN most common overall (no A-OK sign), radial 2nd, ulnar w/ flexion type; iatrogenic ulnar nerve injury 3–8% with medial pin',
        'Pin migration (~2%), superficial pin-site infection (1–2.4%), post-CRPP pulseless hand (3–4%)',
        'Volkmann ischemic contracture (associated with >90° hyperflexion casting / missed compartment syndrome)',
      ],
    },
  },
  {
    id: 'peds-lateral-condyle',
    name: 'Lateral Condyle Humerus Fracture',
    region: 'Distal Humerus / Elbow',
    patientGroup: 'pediatric',
    views: ['anterior', 'posterior'],
    orthobulletsUrl: 'https://www.orthobullets.com/pediatrics/4009/lateral-condyle-fracture--pediatric',
    summary:
      'Second most common pediatric elbow fracture (12–20%). Classified by Milch (anatomic stability: Type I lateral to trochlear groove vs Type II into trochlear groove) and Weiss et al. (displacement: Type 1 <2 mm, Type 2 2–4 mm, Type 3 >4 mm).',
    epidemiology:
      'Accounts for 12–20% of all pediatric elbow fractures, peaking around age 6. Lateral ecchymosis implies a brachioradialis aponeurosis tear and unstable fracture; check for concomitant posteromedial elbow dislocation.',
    redFlags: {
      urgentConsult: [
        'Displacement ≥2 mm (Weiss Type 2/3) or rotated fragment requiring operative stabilization',
        'Lateral ecchymosis (implies brachioradialis aponeurosis tear & unstable fracture)',
        'Open fracture or concomitant posteromedial elbow dislocation',
        'Associated radial nerve palsy or significant neurovascular compromise',
      ],
      neurovascularExam: [
        'Check radial, median (AIN), and ulnar motor/sensory function and distal pulses',
        'Assess lateral skin integrity and tenderness over the lateral epicondyle/capitellum',
        'Document baseline ulnar nerve function (late nonunion can cause cubitus valgus and tardy ulnar nerve palsy)',
      ],
      compartmentRisk: 'moderate',
      openFxNote:
        'Open intra-articular lateral condyle fractures require urgent IV antibiotics, thorough joint washout, and anatomic ORIF with preservation of the posterior vascular supply.',
    },
    classificationSystem: 'Milch (Anatomic) & Weiss et al. (Displacement Types 1–3)',
    subtypes: [
      {
        id: 'lc-weiss-1',
        name: 'Weiss Type 1 (< 2 mm, Intact Cartilaginous Hinge)',
        shortLabel: 'Weiss 1',
        description:
          'Minimally displaced (<2 mm) fracture with an intact cartilaginous articular hinge preventing displacement.',
        mechanism: 'FOOSH with valgus force or extensor avulsion.',
        diagramKey: 'peds-lateral-condyle-0',
        defaultManagement: 'non-operative',
        keyFeatures: [
          'Verify <2 mm displacement on ALL views (internal oblique best shows posterolateral displacement)',
          'Treated with long-arm cast for 4–6 weeks (~90° if mild swelling)',
          'Weekly radiographs (including internal oblique) for the first 3 weeks',
        ],
      },
      {
        id: 'lc-weiss-2',
        name: 'Weiss Type 2 (2–4 mm, Intact Cartilage on Arthrogram)',
        shortLabel: 'Weiss 2',
        description:
          'Displaced 2–4 mm fracture with intact articular cartilage hinge confirmed dynamically on intraoperative arthrogram.',
        mechanism: 'Continued extensor pull displaces fragment without full hinge disruption.',
        diagramKey: 'peds-lateral-condyle-1',
        defaultManagement: 'operative',
        keyFeatures: [
          'Unstable in cast alone; high risk of delayed displacement and nonunion',
          'Treated with CRPP (divergent pins) + 3–6 weeks LAC',
        ],
      },
      {
        id: 'lc-weiss-3',
        name: 'Weiss Type 3 (> 4 mm, Articular Surface Disrupted)',
        shortLabel: 'Weiss 3',
        description:
          'Completely displaced (>4 mm) fracture with disrupted articular cartilage surface and often fragment rotation.',
        mechanism: 'High-energy avulsion/shearing force flipping the fragment via the common extensor origin.',
        diagramKey: 'peds-lateral-condyle-2',
        defaultManagement: 'operative',
        keyFeatures: [
          'Always requires ORIF (anterolateral approach; avoid posterior dissection to preserve blood supply)',
          'Fixation with 2–3 pins or a single screw + 3–6 weeks LAC',
        ],
      },
      {
        id: 'lc-milch-2',
        name: 'Milch Type II (Into Trochlear Groove — Unstable)',
        shortLabel: 'Milch II',
        description:
          'Fracture line exits into the trochlear groove (contrasts with Milch I lateral to trochlear groove, stable).',
        mechanism: 'Varus stress with forearm supinated or valgus push-off.',
        diagramKey: 'peds-lateral-condyle-3',
        defaultManagement: 'operative',
        keyFeatures: [
          'Milch Type I (lateral to trochlear groove) is relatively stable',
          'Milch Type II (into trochlear groove) destabilizes the ulnohumeral joint',
        ],
      },
    ],
    imaging: {
      standardViews: [
        'AP and lateral radiographs of the elbow',
        'Internal oblique view (45° internal rotation) — MANDATORY to reveal true posterolateral displacement',
      ],
      specialViews: [
        'Routine stress views are NOT recommended',
        'Intraoperative arthrogram for minimally displaced fractures to assess articular cartilage dynamically',
      ],
      advancedImaging: [
        'Ultrasound or MRI can assess cartilaginous hinge integrity in young children when displacement is borderline (~2 mm)',
        'CT rarely used acutely; useful for chronic nonunion or malunion surgical planning',
      ],
      radiographicParameters: [
        {
          name: 'Maximum Fracture Gap (Internal Oblique)',
          normalValue: '0 mm',
          acceptableLimit: '< 2 mm (strictly)',
          clinicalSignificance:
            'Displacement ≥2 mm on ANY view (especially internal oblique) requires operative stabilization to prevent nonunion and cubitus valgus.',
        },
        {
          name: 'Articular Surface Rotation',
          normalValue: '0° (anatomically congruent)',
          acceptableLimit: '0° (no rotation allowed)',
          clinicalSignificance:
            'Rotated fragments (Jakob III) cannot heal anatomically without open reduction.',
        },
      ],
    },
    decisionCriteria: [
      {
        id: 'lc-disp-2mm',
        label: 'Displacement >2 mm on internal oblique, AP, or lateral view',
        category: 'absolute-op',
        rationale:
          'Intra-articular fracture exposed to synovial fluid and extensor pull has a high rate of nonunion and cubitus valgus without fixation.',
      },
      {
        id: 'lc-rotated',
        label: 'Rotated fragment (Jakob III) or elbow joint incongruity',
        category: 'absolute-op',
        rationale:
          'Requires anatomic ORIF to restore articular cartilage alignment and ulnohumeral stability.',
      },
      {
        id: 'lc-late-shift',
        label: 'Secondary displacement >2 mm during cast follow-up',
        category: 'absolute-op',
        rationale:
          'Even initially minimally displaced fractures commonly shift at 1–2 weeks and must be converted to fixation promptly.',
      },
      {
        id: 'lc-open',
        label: 'Open fracture',
        category: 'absolute-op',
        rationale: 'Urgent surgical debridement and anatomic fixation are required.',
      },
      {
        id: 'lc-undisp',
        label: 'Truly nondisplaced (<2 mm on all views including internal oblique)',
        category: 'non-op-favored',
        rationale:
          'Long-arm cast with wrist in neutral/slight extension (relaxes wrist extensors) and mandatory weekly X-rays for 2–3 weeks.',
      },
    ],
    indications: {
      nonOperative: [
        'Strictly nondisplaced/minimally displaced (<2 mm on AP, lateral, and internal oblique views) Jakob I fractures with reliable weekly follow-up',
      ],
      operativeAbsolute: [
        'Any displacement ≥2 mm (Jakob II–III)',
        'Rotated lateral condyle fragment',
        'Open fracture or associated elbow instability',
        'Delayed displacement ≥2 mm during non-operative treatment',
      ],
      operativeRelative: [
        'Borderline 1.5–2 mm fracture if patient cannot return reliably for weekly follow-up radiographs',
      ],
    },
    management: {
      erInitial: [
        'Obtain AP, lateral, AND internal oblique radiographs to avoid under-calling displacement',
        'Immobilize in a long-arm posterior splint with forearm supinated and wrist extended to offload the common extensor origin',
        'Document distal neurovascular status and inspect skin',
      ],
      nonOperativeProtocol: [
        'Long-arm cast (~90° if mild swelling) for 4–6 weeks ONLY if <2 mm displacement on all views',
        'MANDATORY weekly radiographs (including internal oblique) for the first 3 weeks',
      ],
      operativeOptions: [
        'CRPP (divergent pins) + 3–6 weeks LAC for 2–4 mm displacement (Weiss Type 2)',
        'ORIF (anterolateral approach; avoid posterior dissection to preserve blood supply) with 2–3 pins or single screw + 3–6 weeks LAC for >4 mm (Weiss Type 3), joint incongruity, or nonunion',
      ],
      complications: [
        'Elbow stiffness (most common; also an early sign of delayed/nonunion)',
        'Delayed union (>6 weeks) and nonunion leading to cubitus valgus +/- tardy ulnar nerve palsy (10%)',
        'AVN (presents 1–3 years post-fracture, associated with posterior dissection) and fishtail deformity',
        'Lateral overgrowth/spurring (up to 50%)',
      ],
    },
  },
  {
    id: 'peds-medial-epicondyle',
    name: 'Medial Epicondyle Avulsion Fracture',
    region: 'Distal Humerus / Elbow',
    patientGroup: 'pediatric',
    views: ['anterior', 'posterior'],
    orthobulletsUrl: 'https://www.orthobullets.com/pediatrics/4008/medial-epicondylar-fractures--pediatric',
    summary:
      'Extra-articular traction apophysis avulsion caused by the flexor-pronator mass and ulnar collateral ligament (UCL). Third most common pediatric elbow fracture (~10%). 50–60% are associated with elbow dislocation (~15% incarceration rate, especially before age 5 ossification).',
    epidemiology:
      'Represents ~10–12% of pediatric elbow fractures. Most common in boys aged 9–14 years (average ~11). Commonly seen in Little League/overhead throwers, gymnasts, and wrestlers. The medial epicondyle apophysis typically ossifies by age 5–7 and fuses by age 15–18.',
    redFlags: {
      urgentConsult: [
        'Incarcerated intra-articular medial epicondyle fragment (absolute indication for ORIF)',
        'Open fracture',
        'Associated irreducible elbow dislocation or acute neurovascular compromise',
        'Progressive ulnar nerve palsy (entrapment inside the joint or severe stretch)',
      ],
      neurovascularExam: [
        'CAREFULLY assess ulnar nerve motor (interossei / clawing) and sensation (small finger + ulnar ring finger) before and after any elbow reduction',
        'Document median/AIN, radial/PIN function and radial pulse',
        'In children <5–6 years, remember the unossified medial epicondyle can still be incarcerated inside the joint (look for widened medial joint space)',
      ],
      compartmentRisk: 'low',
      openFxNote:
        'Open medial epicondyle fractures require urgent IV antibiotics, irrigation, debridement, and ORIF with ulnar nerve inspection.',
    },
    classificationSystem: 'Descriptive (Acute vs Chronic; No Routinely Used Formal System)',
    subtypes: [
      {
        id: 'me-minimal',
        name: 'Minimally Displaced (< 2–5 mm)',
        shortLabel: 'Minimal',
        description:
          'Extra-articular avulsion with intact periosteum and minimal displacement (<2–5 mm).',
        mechanism: 'Valgus stress with wrist extension / flexor-pronator contraction.',
        diagramKey: 'peds-medial-epicondyle-0',
        defaultManagement: 'non-operative',
        keyFeatures: [
          'Excellent outcomes with brief immobilization (1–3 weeks) followed by early ROM',
          'Even fibrous nonunion is typically painless and functional in low-demand patients',
        ],
      },
      {
        id: 'me-displaced',
        name: 'Displaced (> 5–10 mm, Extra-Articular)',
        shortLabel: 'Displaced',
        description:
          'Extra-articular fragment displaced distally/anteriorly >5–10 mm by pull of the flexor-pronator mass.',
        mechanism: 'Strong valgus load (fall or throwing athlete).',
        diagramKey: 'peds-medial-epicondyle-1',
        defaultManagement: 'depends',
        keyFeatures: [
          'Exact surgical threshold (>5 mm vs >10–15 mm) remains debated',
          'Operative fixation (cannulated screw) strongly considered in high-level overhead throwers, gymnasts, or gross valgus instability',
        ],
      },
      {
        id: 'me-incarcerated',
        name: 'Incarcerated Intra-Articular Fragment',
        shortLabel: 'Incarcerated',
        description:
          'Avulsed medial epicondyle pulled into the ulnohumeral joint space (often after spontaneous or manual elbow reduction).',
        mechanism: 'Posterolateral elbow dislocation with medial epicondyle sucked into the joint during reduction.',
        diagramKey: 'peds-medial-epicondyle-2',
        defaultManagement: 'operative',
        keyFeatures: [
          'CRITICAL TRAP: Missing medial epicondyle on AP view + fragment visible inside joint line on lateral/internal oblique view',
          'Associated with severe block to elbow flexion/extension and ulnar nerve entrapment',
          'ABSOLUTE indication for urgent ORIF and joint extraction',
        ],
      },
      {
        id: 'me-dislocation',
        name: 'Associated with Elbow Dislocation',
        shortLabel: 'Dislocation',
        description:
          'Posterolateral elbow dislocation accompanied by medial epicondyle avulsion (up to 50% of all medial epicondyle fractures).',
        mechanism: 'FOOSH with valgus, supination, and axial load.',
        diagramKey: 'peds-medial-epicondyle-3',
        defaultManagement: 'depends',
        keyFeatures: [
          'Perform prompt closed reduction of the elbow dislocation and obtain immediate post-reduction AP/lateral/internal oblique X-rays',
          'Always verify the medial epicondyle is NOT incarcerated in the joint after reduction',
          'Assess valgus stability gently after reduction if considering non-op care',
        ],
      },
    ],
    imaging: {
      standardViews: [
        'AP and true lateral radiographs of the elbow',
        'Internal oblique view (best view to measure true posterior-inferior displacement)',
      ],
      specialViews: [
        'Distal humeral axial view (beam angled 25° anterior to humeral axis)',
        'Post-reduction AP, lateral, and internal oblique views after ANY elbow dislocation',
        'Contralateral elbow views if the ossification center appears absent or equivocal (CRITOE mnemonic: Capitellum 1, Radial head 3, Internal/medial epicondyle 5, Trochlea 7, Olecranon 9, External/lateral epicondyle 11)',
      ],
      advancedImaging: [
        'CT scan is the most accurate study to quantify displacement or detect an incarcerated fragment (weigh against higher radiation)',
      ],
      radiographicParameters: [
        {
          name: 'Fragment Displacement (Internal Oblique / Axial / CT)',
          normalValue: '0 mm (anatomic apophyseal position)',
          acceptableLimit: 'Controversial: historically <5 mm (RCTs show >2 mm, mean ~7 mm equivalent functionally)',
          clinicalSignificance:
            'Must have NO intra-articular incarceration and a reduced elbow; consider ORIF for >2–5 mm in valgus-stress athletes.',
        },
        {
          name: 'CRITOE Ossification Order',
          normalValue: 'I (internal/medial epicondyle) appears around age 5–7',
          acceptableLimit: 'Missing "I" from its normal site suggests intra-articular incarceration!',
          clinicalSignificance:
            'If "T" (trochlea) is present without a visible medial epicondyle in its normal location, assume it is trapped inside the joint until proven otherwise.',
        },
      ],
    },
    decisionCriteria: [
      {
        id: 'me-incarc',
        label: 'Incarcerated intra-articular fragment',
        category: 'absolute-op',
        rationale:
          'Mechanically blocks joint motion, risks articular cartilage damage, and can entrap the ulnar nerve — must be extracted and fixed.',
      },
      {
        id: 'me-open-nv',
        label: 'Open fracture or acute ulnar nerve entrapment/progressive palsy',
        category: 'absolute-op',
        rationale: 'Urgent debridement, nerve exploration, and stable fixation are required.',
      },
      {
        id: 'me-instab',
        label: 'Gross valgus instability or irreducible elbow dislocation',
        category: 'absolute-op',
        rationale: 'Restores the medial stabilizing origin of the UCL and flexor-pronator mass.',
      },
      {
        id: 'me-athlete',
        label: 'Displaced >5 mm in overhead thrower, gymnast, or dominant-arm athlete',
        category: 'relative-op',
        rationale: 'Improves bony union rate and medial elbow stability for valgus-loading sports.',
      },
      {
        id: 'me-minimal-nonop',
        label: 'Minimally displaced (<5 mm) extra-articular fracture',
        category: 'non-op-favored',
        rationale: 'Short immobilization (1–3 weeks) with early ROM yields excellent outcomes and avoids hardware irritation.',
      },
    ],
    indications: {
      nonOperative: [
        'Minimally displaced (<5 mm) extra-articular medial epicondyle avulsions',
        'Select moderately displaced (5–10 mm) extra-articular fractures in low-demand patients without instability or nerve palsy',
      ],
      operativeAbsolute: [
        'Incarcerated intra-articular medial epicondyle fragment (~15% of dislocations)',
        'Articular / medial condyle extension',
        'Open fracture',
      ],
      operativeRelative: [
        'Ulnar nerve dysfunction',
        'Displacement >2–15 mm (controversial) or >2–5 mm in valgus-stress athletes',
        'Associated elbow dislocation',
      ],
    },
    management: {
      erInitial: [
        'Perform meticulous ulnar nerve exam before and after any closed elbow reduction',
        'Check CRITOE sequence on radiographs to rule out an occult incarcerated medial epicondyle',
        'Immobilize in a well-padded posterior slab at 90° flexion with forearm pronated (relaxes flexor-pronator mass)',
      ],
      nonOperativeProtocol: [
        'Long-arm cast or posterior splint for 1–3 weeks (avoid prolonged casting >3 weeks to prevent elbow stiffness)',
        'Begin active range of motion early once acute pain subsides',
        'Follow-up X-rays at 1 week and 3–4 weeks to verify no secondary displacement',
      ],
      operativeOptions: [
        'ORIF with a single partially threaded cannulated cancellous screw (+ washer) in older children with a large enough ossific fragment',
        'K-wires or suture anchor repair if fragment is very small or mostly cartilaginous',
        'Routine identification and protection of the ulnar nerve during surgery (transposition rarely required unless subluxating)',
      ],
      complications: [
        'Nonunion (often asymptomatic fibrous union)',
        'Ulnar nerve injury (10–16%; radial nerve also at risk with bicortical screw fixation)',
        'Missed intra-articular incarceration (~15% of elbow dislocations, especially before age 5 ossification)',
        'Elbow stiffness (especially flexion contracture after prolonged immobilization)',
      ],
    },
  },
  {
    id: 'peds-forearm',
    name: 'Pediatric Forearm Both-Bone Fracture',
    region: 'Forearm (Radius & Ulna)',
    patientGroup: 'pediatric',
    views: ['anterior', 'posterior'],
    orthobulletsUrl: 'https://www.orthobullets.com/pediatrics/4126/both-bone-forearm-fracture--pediatric',
    summary:
      'Among the most common fractures in children (~40% of all pediatric fractures). Patterns include incomplete (greenstick, torus, plastic deformation), complete (apex volar/dorsal), and Monteggia equivalents (orthobullets.com/pediatrics/4015/monteggia-fracture--pediatric). Age-based remodeling limits govern casting vs flexible IM nailing (<13 yrs) vs ORIF (>13 yrs).',
    epidemiology:
      'Accounts for ~40% of all pediatric fractures. Associated with 15% floating elbow and 1% nerve injury (median nerve most common). Monteggia Bado IV represents 1–11% of Monteggia injuries.',
    redFlags: {
      urgentConsult: [
        'Open forearm fracture (including tiny "poke-hole" puncture wounds)',
        'Severe swelling with pain out of proportion or pain on passive finger extension (acute compartment syndrome)',
        'Floating elbow (ipsilateral supracondylar or humeral fracture)',
        'Missed or acute radial head dislocation (Monteggia lesion) — check radiocapitellar line on EVERY view',
      ],
      neurovascularExam: [
        'Document AIN (OK sign), PIN (thumb/finger MP extension — most commonly injured nerve in Monteggia!), median, radial, and ulnar exams',
        'Verify distal radial/ulnar pulses and capillary refill',
        'Perform serial compartment checks, particularly after complete fracture manipulation or tight casting',
      ],
      compartmentRisk: 'high',
      openFxNote:
        'Open pediatric forearm fractures require urgent IV antibiotics, irrigation, and debridement. Single-dose antibiotics + formal washout are standard; assess stability for internal fixation (TENs vs cast after debridement).',
    },
    classificationSystem: 'Anatomic / Integrity Pattern (Torus, Greenstick, Plastic, Complete, Monteggia)',
    subtypes: [
      {
        id: 'peds-fa-torus',
        name: 'Torus (Buckle) Fracture',
        shortLabel: 'Torus',
        description:
          'Incomplete compression buckling of one cortex without cortical break or instability.',
        mechanism: 'Low-energy axial load from a fall onto an outstretched hand (FOOSH).',
        diagramKey: 'peds-forearm-0',
        defaultManagement: 'non-operative',
        keyFeatures: [
          'Inherently stable; minimal swelling or deformity',
          'Never displaces — heals in 2–4 weeks with simple splint or short-arm cast',
        ],
      },
      {
        id: 'peds-fa-greenstick',
        name: 'Greenstick Fracture',
        shortLabel: 'Greenstick',
        description:
          'Incomplete fracture with tension-side cortical disruption and intact plastic bend on the compression side.',
        mechanism: 'Bending + rotational force; apex-volar (supination injury) or apex-dorsal (pronation injury).',
        diagramKey: 'peds-forearm-1',
        defaultManagement: 'non-operative',
        keyFeatures: [
          'High tendency to re-angulate in cast if rotational deformity is not reversed',
          'Classic teaching: complete the fracture only if rigid angulation cannot be corrected; apply 3-point molded long-arm cast',
        ],
      },
      {
        id: 'peds-fa-plastic',
        name: 'Plastic Deformation (Bowing)',
        shortLabel: 'Plastic',
        description:
          'Microscopic bending failure without a discrete radiographic fracture line.',
        mechanism: 'Sustained longitudinal compressive/bending load.',
        diagramKey: 'peds-forearm-2',
        defaultManagement: 'non-operative',
        keyFeatures: [
          'Often limits forearm pronation/supination if >15–20° in children >4–6 years',
          'Requires sustained slow 3-point manual force under sedation/anesthesia to straighten if exceeding age limits',
        ],
      },
      {
        id: 'peds-fa-complete',
        name: 'Complete Both-Bone Shaft Fracture',
        shortLabel: 'Complete',
        description:
          'Complete cortical discontinuity of both radius and ulna shafts with displacement, override, or malrotation.',
        mechanism: 'Higher-energy FOOSH or direct trauma.',
        diagramKey: 'peds-forearm-3',
        defaultManagement: 'depends',
        keyFeatures: [
          'Check cast index (<0.7–0.8) on follow-up to predict re-displacement risk',
          'Managed with closed reduction + well-molded long-arm cast if acceptable alignment achieved; TENs/ORIF if unstable or >10–12 years with inadequate alignment',
        ],
      },
      {
        id: 'peds-fa-monteggia',
        name: 'Monteggia Fracture-Dislocation / Equivalent',
        shortLabel: 'Monteggia',
        description:
          'Ulna shaft fracture (or plastic bowing!) associated with dislocation of the radial head (proximal radioulnar joint).',
        mechanism: 'Forced pronation or hyperextension fall (Bado Type I anterior most common, ~60–70%).',
        diagramKey: 'peds-forearm-4',
        defaultManagement: 'depends',
        keyFeatures: [
          'Diagnostic pearl: radiocapitellar line MUST bisect the capitellum on ALL views',
          'Restoration of ulnar length and alignment reduces the radial head',
          'Acute plastic/greenstick Bado I can often be treated by closed reduction and casting; unstable/complete ulna requires TENs or plate ORIF',
        ],
      },
    ],
    imaging: {
      standardViews: [
        'AP and lateral radiographs of the FULL forearm including BOTH elbow and wrist joints',
      ],
      specialViews: [
        'Dedicated elbow AP/lateral views if any tenderness, swelling, or ulnar plastic bowing raises suspicion for Monteggia lesion',
        'Contralateral forearm films if radial bow or plastic deformation is subtle',
      ],
      advancedImaging: [
        'CT/MRI rarely needed acutely; useful for missed chronic Monteggia or radioulnar synostosis',
      ],
      radiographicParameters: [
        {
          name: 'Acceptable Reduction (0 – 10 Years)',
          normalValue: '0° (intact radial bow)',
          acceptableLimit: '<15° angulation, <45° malrotation, bayonet apposition OK if <1 cm shortening',
          clinicalSignificance:
            'Substantial remaining growth allows remodeling in the plane of motion. Plastic deformation is unacceptable if >20°.',
        },
        {
          name: 'Acceptable Reduction (≥ 10 Years & <2 Yrs Remaining)',
          normalValue: '0° (intact radial bow)',
          acceptableLimit: '≥10 yrs: <10° angulation, <30° malrotation, NO bayonet; <2 yrs growth left: 0° angulation/malrotation, NO bayonet',
          clinicalSignificance:
            'Limited remodeling remaining; residual angulation or malrotation causes permanent loss of pronation/supination.',
        },
        {
          name: 'Rotational Alignment Landmarks',
          normalValue: 'Bicipital tuberosity & radial styloid 180° apart on AP',
          acceptableLimit: 'Ulnar styloid & coronoid process 180° apart on lateral',
          clinicalSignificance:
            'Confirms restoration of forearm rotation and radial bow.',
        },
        {
          name: 'Radiocapitellar Line (Rule Out Monteggia)',
          normalValue: 'Line through radial neck/shaft bisects capitellum on ALL views',
          acceptableLimit: 'Must bisect capitellum on AP, lateral, and oblique views',
          clinicalSignificance:
            'Failure confirms radial head dislocation (Monteggia Bado I–IV: I ant, II post, III lat, IV both-bone + ant radial head).',
        },
        {
          name: 'Cast Index (Long-Arm Cast Quality)',
          normalValue: 'Sagittal width / coronal width inside cast',
          acceptableLimit: '< 0.80 (oval cross-section; >0.8 increases loss of reduction)',
          clinicalSignificance:
            'Proper 3-point and interosseous mold prevents secondary re-displacement.',
        },
      ],
    },
    decisionCriteria: [
      {
        id: 'peds-fa-open-comp',
        label: 'Open fracture, compartment syndrome, or floating elbow',
        category: 'absolute-op',
        rationale:
          'Emergent surgical debridement, fasciotomy (if compartment syndrome), and stable internal fixation (TENs/plate) protect the limb.',
      },
      {
        id: 'peds-fa-failed-cr',
        label: 'Unacceptable alignment or loss of reduction in well-molded cast',
        category: 'absolute-op',
        rationale:
          'Exceeding age-based angulation/rotation limits permanently impairs pronation/supination.',
      },
      {
        id: 'peds-fa-monteggia',
        label: 'Unstable Monteggia fracture-dislocation (complete/oblique ulna)',
        category: 'absolute-op',
        rationale:
          'Anatomic ulnar fixation (plate or nail) is essential to keep the radial head concentrically reduced.',
      },
      {
        id: 'peds-fa-older',
        label: 'Displaced complete both-bone fracture in child >10–12 years',
        category: 'relative-op',
        rationale:
          'Limited remodeling potential and higher re-displacement rate in casts favor TENs or plate fixation.',
      },
      {
        id: 'peds-fa-young',
        label: 'Closed fracture in child <10 years within age-based remodeling limits',
        category: 'non-op-favored',
        rationale:
          'Closed reduction + well-molded oval long-arm cast (interosseous mold, 3-point molding) achieves excellent union and function.',
      },
    ],
    indications: {
      nonOperative: [
        'All torus/buckle fractures',
        'Greenstick and complete both-bone fractures meeting age-based acceptable alignment in a well-molded long-arm cast',
        'Plastic deformation <15–20° in young children without rotational block',
        'Stable acute Monteggia (Bado I) with greenstick/plastic ulna reduced anatomically in cast',
      ],
      operativeAbsolute: [
        'Open forearm fractures (urgent washout and fixation as needed)',
        'Acute compartment syndrome (emergent fasciotomy)',
        'Floating elbow (ipsilateral supracondylar/humeral fracture)',
        'Irreducible fracture or loss of acceptable alignment after closed reduction',
        'Unstable/displaced Monteggia fracture-dislocation with failed closed radial head reduction',
      ],
      operativeRelative: [
        'Completely displaced midshaft fracture in older children (>10–12 years) near skeletal maturity',
        'Severe soft-tissue swelling precluding tight molding in cast',
        'Refracture of the forearm shaft',
      ],
    },
    management: {
      erInitial: [
        'Examine skin for subtle poke-hole open wounds; check AIN/PIN/median/radial/ulnar function and compartments',
        'Obtain FULL forearm X-rays including elbow and wrist; draw radiocapitellar line on every view',
        'Perform closed reduction under procedural sedation/hematoma block; apply sugar-tong splint or bivalved oval long-arm cast',
      ],
      nonOperativeProtocol: [
        'Both-bone CR (apex volar → pronation; apex dorsal → supination) + well-molded long-arm cast (3-point & interosseous mold; cast index <0.8)',
        'Monteggia Bado I–III w/ stable CR + length-stable ulna → LAC (I: 110° flexion & full supination; II: full extension; III: full extension & valgus mold)',
        'Close weekly radiographs for the first 2–3 weeks; avoid contact sports 4–6 weeks post-cast',
      ],
      operativeOptions: [
        'Flexible IM nail (<13 yrs): open if ≥3 failed closed passes to prevent compartment syndrome; remove nails at 3–4 months',
        'ORIF with compression plates (>13 yrs, skeletally mature, refracture, or unacceptable post-CR alignment)',
        'Monteggia (unstable, Bado IV, open, ≥10 yo unstable CR, or missed): ulnar pinning/nailing + radial head reduction (annular ligament is most common block)',
      ],
      complications: [
        'Re-displacement / malunion causing permanent loss of forearm rotation (pronation/supination)',
        'Refracture (5–10% risk, especially if cast removed early or after greenstick fracture)',
        'Acute compartment syndrome (higher in open/high-energy/floating elbow)',
        'Radioulnar synostosis (rare; increased after severe crush or dual-bone plating through single incision)',
      ],
    },
  },
  {
    id: 'peds-distal-radius',
    name: 'Pediatric Distal Radius Fracture',
    region: 'Distal Radius / Wrist',
    patientGroup: 'pediatric',
    views: ['anterior', 'posterior'],
    zoomRegion: 'hand-wrist',
    orthobulletsUrl: 'https://www.orthobullets.com/pediatrics/4014/distal-radius-fractures---pediatric',
    summary:
      'The single most common fracture in childhood. The distal radial physis provides 75% of radial growth (~5.25 mm/yr) and remodels best in the sagittal plane. Torus fractures heal in a removable splint or short-arm cast, whereas displaced metaphyseal or SH-I/II fractures require gentle closed reduction and well-molded casting.',
    epidemiology:
      'Metaphyseal fractures represent 62% (complete Colles\'/Smith\'s vs incomplete torus/buckle), diaphyseal 20%, with physeal (SH I–V) and associated Monteggia/Galeazzi patterns comprising the remainder.',
    redFlags: {
      urgentConsult: [
        'Open fracture or threatened skin tenting',
        'Acute carpal tunnel syndrome / median nerve paresthesias unresponsive to gentle reduction',
        'Severe bayoneting/displacement with compartment syndrome symptoms',
        'Associated ipsilateral elbow injury (floating elbow)',
      ],
      neurovascularExam: [
        'Check median nerve sensation over volar thumb/index/middle finger and AIN motor ("OK" sign)',
        'Verify radial and ulnar pulses and capillary refill',
        'Assess ulnar styloid / DRUJ tenderness and forearm rotation when pain allows',
      ],
      compartmentRisk: 'moderate',
      openFxNote:
        'Open distal radius fractures require urgent IV antibiotics, irrigation, debridement, and appropriate reduction/fixation.',
    },
    classificationSystem: 'Location & Integrity (Physeal SH I–V, Metaphysis 62%, Diaphysis 20%, Associated)',
    subtypes: [
      {
        id: 'peds-dr-torus',
        name: 'Torus (Buckle) Fracture',
        shortLabel: 'Torus',
        description:
          'Stable compression buckling of the dorsal (or volar) metaphyseal cortex without cortical disruption.',
        mechanism: 'Minor fall onto an outstretched hand (FOOSH).',
        diagramKey: 'peds-distal-radius-0',
        defaultManagement: 'non-operative',
        keyFeatures: [
          'Inherently stable; zero risk of displacement',
          'Removable prefabricated wrist splint for 2–4 weeks is equivalent or superior to a rigid short-arm cast for comfort and convenience',
          'No routine follow-up X-ray required',
        ],
      },
      {
        id: 'peds-dr-greenstick',
        name: 'Greenstick Metaphyseal Fracture',
        shortLabel: 'Greenstick',
        description:
          'Incomplete fracture breaking one cortex (usually volar tension side) with plastic angulation on the opposite cortex.',
        mechanism: 'FOOSH with wrist extension (apex-volar / dorsal angulation).',
        diagramKey: 'peds-distal-radius-1',
        defaultManagement: 'non-operative',
        keyFeatures: [
          'If angulation exceeds age-based remodeling limits, perform closed reduction',
          '3-point molding cast is critical to prevent re-angulation',
        ],
      },
      {
        id: 'peds-dr-complete',
        name: 'Complete Metaphyseal Fracture',
        shortLabel: 'Complete',
        description:
          'Complete cortical break through the distal metaphysis, often with dorsal translation/bayoneting and shortening.',
        mechanism: 'Higher-energy FOOSH; thick dorsal periosteum may remain intact.',
        diagramKey: 'peds-distal-radius-2',
        defaultManagement: 'depends',
        keyFeatures: [
          'Up to 30–40% re-displacement rate in poorly molded casts (check cast index <0.7–0.8)',
          'May require percutaneous K-wire pinning if irreducible, unstable, or lost reduction after initial casting',
        ],
      },
      {
        id: 'peds-dr-sh2',
        name: 'Salter-Harris Type I / II Physeal Fracture',
        shortLabel: 'SH I / II',
        description:
          'Physeal separation with or without a dorsal metaphyseal Thurstan Holland fragment (most common physeal fracture in the body).',
        mechanism: 'FOOSH producing shear across the distal radial physis.',
        diagramKey: 'peds-distal-radius-3',
        defaultManagement: 'non-operative',
        keyFeatures: [
          'Perform gentle single-attempt closed reduction (NEVER forcefully manipulate >7–10 days post-injury)',
          'Low rate of growth arrest (~1–4%), slightly higher with repeated forceful reductions or severe displacement',
          'Check for associated distal ulnar physeal fracture (ulnar arrest risk higher than radial arrest)',
        ],
      },
    ],
    imaging: {
      standardViews: [
        'True PA and lateral radiographs of the wrist (include distal third of forearm)',
      ],
      specialViews: [
        'Oblique view if subtle SH II Thurstan Holland fragment or intra-articular extension is suspected',
      ],
      advancedImaging: [
        'CT scan rarely needed except for adolescent intra-articular (SH III/IV) fractures to assess step-off >2 mm',
      ],
      radiographicParameters: [
        {
          name: 'Acceptable Dorsal Angulation (< 10 Years)',
          normalValue: '10°–12° volar tilt',
          acceptableLimit: 'Up to 30° dorsal angulation (bayonet OK if <1 cm shortening)',
          clinicalSignificance:
            'Distal radial physis provides 75% of growth (~5.25 mm/yr) and remodels best in the sagittal plane.',
        },
        {
          name: 'Acceptable Dorsal Angulation (> 10 Years)',
          normalValue: '10°–12° volar tilt',
          acceptableLimit: 'Up to 20° dorsal angulation (NO bayonet apposition)',
          clinicalSignificance:
            'Less remaining growth means steeper risk of symptomatic dorsal tilt or DRUJ incongruity.',
        },
        {
          name: 'Cast Index Target',
          normalValue: 'Sagittal / coronal cast width ratio',
          acceptableLimit: '~0.70 (oval cross-section with 3-point mold)',
          clinicalSignificance:
            'Poor cast index increases risk of loss of reduction.',
        },
      ],
    },
    decisionCriteria: [
      {
        id: 'peds-dr-open-median',
        label: 'Open fracture or acute median nerve compression not relieved by reduction',
        category: 'absolute-op',
        rationale: 'Requires urgent surgical debridement, carpal tunnel release if persistent, and stabilization.',
      },
      {
        id: 'peds-dr-intraart',
        label: 'Intra-articular SH III/IV step-off >2 mm (adolescent)',
        category: 'absolute-op',
        rationale: 'Restores joint congruity and lowers risk of premature physeal bar and arthritis.',
      },
      {
        id: 'peds-dr-unstable',
        label: 'Unstable complete fracture / loss of reduction exceeding age limits',
        category: 'relative-op',
        rationale: 'Percutaneous K-wire fixation prevents repeat re-displacement and avoids late malunion.',
      },
      {
        id: 'peds-dr-late-sh',
        label: 'SH II presenting >7–10 days post-injury',
        category: 'non-op-favored',
        rationale: 'Avoid late forceful manipulation (iatrogenic growth arrest risk); accept angulation and allow remodeling.',
      },
      {
        id: 'peds-dr-torus-nonop',
        label: 'Torus (buckle) fracture',
        category: 'non-op-favored',
        rationale: 'Removable wrist splint for 2–4 weeks; safe, comfortable, and avoids unnecessary cast clinic visits.',
      },
      {
        id: 'peds-dr-within-limits',
        label: 'Greenstick, complete, or SH II within age-based remodeling limits',
        category: 'non-op-favored',
        rationale: 'Gentle closed reduction + 3-point molded short-arm or long-arm cast heals reliably in 4 weeks.',
      },
    ],
    indications: {
      nonOperative: [
        'All torus/buckle fractures (removable wrist splint)',
        'Greenstick, complete metaphyseal, and SH I/II fractures within age-based remodeling limits',
        'Delayed SH II presentations (>7–10 days) to prevent iatrogenic physeal injury',
      ],
      operativeAbsolute: [
        'Open distal radius fracture',
        'Acute carpal tunnel syndrome / median nerve compromise unresponsive to reduction',
        'Displaced intra-articular SH III/IV fracture with >2 mm step-off',
        'Ipsilateral floating elbow',
      ],
      operativeRelative: [
        'Complete metaphyseal fracture with repeated loss of reduction in well-molded cast',
        'Severe displacement in skeletally mature or near-mature adolescent (>13–14y)',
        'Ipsilateral displaced distal ulna fracture causing inherent instability',
      ],
    },
    management: {
      erInitial: [
        'Document median/ulnar/radial nerve status, capillary refill, and inspect for open wounds',
        'Torus fracture: apply removable wrist splint directly with oral analgesia',
        'Displaced fracture: perform gentle single-attempt closed reduction under hematoma block/sedation and apply well-molded 3-point sugar-tong or bivalved short-arm cast',
      ],
      nonOperativeProtocol: [
        '<10° or torus/buckle: short-arm cast 2–3 weeks (or removable wrist splint for buckle)',
        '>10–20° or unacceptable SH-I/II: 1 gentle CR attempt (avoid >1 wk delay on physeal fx) + cast (3–4 wks up to 6–8 wks; cast index ~0.7; serial XR q1–2 wks)',
      ],
      operativeOptions: [
        'CRPP (unstable, loss of reduction, SH-I/II w/ NV compromise, or compartment syndrome concern) with 1–2 radial styloid pins proximal to physis (avoid dorsal sensory branch of radial nerve)',
        'ORIF for displaced SH-III/IV or irreducible fracture (periosteum or pronator quadratus block)',
      ],
      complications: [
        'Malunion (most common) and loss of reduction (poor cast index)',
        'Physeal arrest (distal ulnar physis most often)',
        'Thermal cast burn (>24°C water, >8 layers, resting on pillow, fiberglass over plaster) and cast saw injury',
        'Acute median nerve neurapraxia / carpal tunnel syndrome',
      ],
    },
  },
  {
    id: 'peds-femoral-shaft',
    name: 'Pediatric Femoral Shaft Fracture',
    region: 'Thigh / Femoral Shaft',
    patientGroup: 'pediatric',
    views: ['anterior', 'posterior'],
    orthobulletsUrl: 'https://www.orthobullets.com/pediatrics/4019/femoral-shaft-fractures--pediatric',
    summary:
      'Most common pediatric orthopedic injury requiring hospitalization. Classified descriptively by stability (stable transverse/short oblique vs unstable long spiral >2x bone diameter or comminuted). Managed by age & weight: <6 mo Pavlik/spica, 6 mo–5 yrs early spica, 5–11 yrs (<49 kg / 100 lbs) flexible IM nails or submuscular plating, >11 yrs (>49 kg) antegrade rigid IM nail.',
    epidemiology:
      'Bimodal distribution: toddlers (low-energy falls) and adolescents (high-energy MVCs or sports). Child abuse (NAI) is a major red flag in children <3 yrs (especially pre-ambulatory; transverse and metaphyseal corner fractures are more predictive of NAT than spiral/oblique). Also consider OI or tumor.',
    redFlags: {
      urgentConsult: [
        'NON-ACCIDENTAL TRAUMA (NAI) — MANDATORY child abuse screening & skeletal survey in children <3 yrs, especially pre-ambulatory infants (transverse & metaphyseal corner fx more predictive than spiral/oblique)',
        'Open femoral shaft fracture, vascular injury, or polytrauma/segmental injury (damage-control ex-fix)',
        'Pavlik harness femoral nerve compression (watch for loss of active knee extension in infants)',
        'Suspected pathologic fracture (OI / tumor) or ipsilateral femoral neck fracture',
      ],
      neurovascularExam: [
        'Check dorsalis pedis/posterior tibial pulses, capillary refill, and ankle/toe motor-sensory function (sciatic/peroneal/tibial nerves)',
        'Monitor thigh compartments and hemodynamic status (closed femur fracture can bleed 15–20% of pediatric blood volume)',
      ],
      compartmentRisk: 'moderate',
      openFxNote:
        'Open femur fractures require urgent IV antibiotics, thorough debridement, and stable surgical fixation (external fixator, TENs, or submuscular plate).',
    },
    classificationSystem: 'Descriptive Stability (Stable vs Unstable) & Age/Weight Algorithm (49 kg / 100 lb cutoff)',
    subtypes: [
      {
        id: 'peds-fem-infant',
        name: 'Infant (< 6 Months)',
        shortLabel: '< 6 Months',
        description:
          'Birth or infant femoral shaft fracture with rapid callus healing (2–3 weeks) and immense remodeling capacity.',
        mechanism: 'Difficult delivery (breech) or low-energy fall; high index of suspicion for NAI!',
        diagramKey: 'peds-femoral-shaft-0',
        defaultManagement: 'non-operative',
        keyFeatures: [
          'First-line treatment: Pavlik harness (prevents skin breakdown vs spica cast)',
          'Heals rapidly within 2–3 weeks; massive remodeling of angulation and shortening',
          'Mandatory NAI / child protection screening and skeletal survey if non-traumatic or unwitnessed',
        ],
      },
      {
        id: 'peds-fem-toddler',
        name: 'Young Child / Toddler (6 Months – 5 Years)',
        shortLabel: '6m – 5y',
        description:
          'Isolated closed diaphyseal fracture in toddlers and preschool children, classically spiral or transverse.',
        mechanism: 'Low-energy fall, twisting play injury, or NAI if non-ambulatory/inconsistent history.',
        diagramKey: 'peds-femoral-shaft-1',
        defaultManagement: 'non-operative',
        keyFeatures: [
          'First-line treatment: early/immediate single-leg or bilateral hip spica cast (if <2 cm initial shortening)',
          'Expect overgrowth phenomenon (~1–1.5 cm stimulated growth over 1–2 years), so slight bayonet shortening (1–2 cm) is ideal!',
          'Avoid excessive traction/flexion in spica (>90/90) to prevent Volkmann ischemia / compartment syndrome of the leg',
        ],
      },
      {
        id: 'peds-fem-school',
        name: 'School-Age Child (5 – 11 Years, < 50 kg)',
        shortLabel: '5 – 11y',
        description:
          'Diaphyseal fracture in a child too large for comfortable spica casting but still with widely open physes.',
        mechanism: 'Higher-energy fall, bicycle crash, or pedestrian-vs-auto.',
        diagramKey: 'peds-femoral-shaft-2',
        defaultManagement: 'operative',
        keyFeatures: [
          'Length-stable (transverse/short oblique) fracture: retrograde flexible titanium elastic nails (TENs / ESIN)',
          'Length-unstable (long oblique/spiral/comminuted) or heavier child (~40–50 kg): submuscular bridge plating',
          'TENs avoid the proximal femoral blood supply and open physes',
        ],
      },
      {
        id: 'peds-fem-teen',
        name: 'Adolescent (> 11 Years or > 50 kg)',
        shortLabel: '> 11y / > 50 kg',
        description:
          'Skeletally immature or near-mature adolescent fracture requiring load-bearing rigid stabilization.',
        mechanism: 'High-energy trauma (MVC, ATV, collision sports).',
        diagramKey: 'peds-femoral-shaft-3',
        defaultManagement: 'operative',
        keyFeatures: [
          'First-line treatment: rigid lateral trochanteric-entry locked intramedullary nail',
          'CRITICAL BOARD PEARL: AVOID piriformis fossa entry in growing patients — risks damaging the ascending branch of the medial femoral circumflex artery (MFCA) causing femoral head AVN!',
          'Submuscular plating is an alternative for very small canals or proximal/distal extension',
        ],
      },
    ],
    imaging: {
      standardViews: [
        'AP and lateral radiographs of the ENTIRE femur (must include BOTH hip and knee joints)',
      ],
      specialViews: [
        'Dedicated AP pelvis / hip view to exclude ipsilateral femoral neck fracture',
        'Full skeletal survey + head CT/fundoscopy if NAI is suspected (<1–2 years or inconsistent story)',
      ],
      advancedImaging: [
        'CT scan (or rapid MRI) only for polytrauma/ATLS workup or suspected occult ipsilateral femoral neck fracture',
      ],
      radiographicParameters: [
        {
          name: 'Acceptable Shortening (Overgrowth Allowance)',
          normalValue: '0 mm',
          acceptableLimit: '< 2 cm goal (< 2–3 cm tolerated in young children due to 0.7–2 cm overgrowth)',
          clinicalSignificance:
            'Overgrowth of 0.7–2 cm is common in patients <10 years (typically within 2 years of injury); shortening >2–3 cm can be symptomatic.',
        },
        {
          name: 'Acceptable Angulation & Rotation (Orthobullets Reduction Goal)',
          normalValue: '0°',
          acceptableLimit: '< 10° coronal (varus/valgus), < 20° sagittal (AP), ≤ 10° rotation',
          clinicalSignificance:
            'Remodeling is greatest in the sagittal plane (AP); rotational malalignment does NOT remodel.',
        },
        {
          name: 'Flexible IM Nail Sizing & Weight Cutoff',
          normalValue: 'Isthmus × 0.4',
          acceptableLimit: 'Goal 80% canal fill; < 49 kg (100–108 lb) & ≤ 11 yrs; < 25 mm protrusion',
          clinicalSignificance:
            'Patients >11 yrs or >49 kg have nearly 50% malalignment rate with flexible nails (typical varus + distal flexion deformity).',
        },
      ],
    },
    decisionCriteria: [
      {
        id: 'peds-fem-open-poly',
        label: 'Open fracture, vascular injury, floating knee, or polytrauma',
        category: 'absolute-op',
        rationale:
          'Emergent surgical stabilization (ex-fix, TENs, plate, or nail) enables resuscitation, wound care, and limb salvage.',
      },
      {
        id: 'peds-fem-school-op',
        label: 'Age 5–11 years (<50 kg) isolated closed shaft fracture',
        category: 'absolute-op',
        rationale:
          'Flexible IM nails (TENs) for length-stable or submuscular plate for length-unstable patterns outperform prolonged spica casting.',
      },
      {
        id: 'peds-fem-teen-op',
        label: 'Age >11 years or weight >50 kg',
        category: 'absolute-op',
        rationale:
          'Rigid lateral trochanteric-entry IM nail (avoiding piriformis fossa!) provides reliable load-sharing stability.',
      },
      {
        id: 'peds-fem-spica-fail',
        label: 'Loss of reduction / >2.5 cm shortening in spica cast',
        category: 'relative-op',
        rationale:
          'Wedges or conversion to flexible nailing/submuscular plating restore acceptable length and alignment.',
      },
      {
        id: 'peds-fem-infant-nonop',
        label: 'Age <6 months (isolated closed fracture)',
        category: 'non-op-favored',
        rationale: 'Pavlik harness heals rapidly (2–3 weeks) with minimal skin risk and complete remodeling.',
      },
      {
        id: 'peds-fem-toddler-nonop',
        label: 'Age 6 months – 5 years (<2 cm initial shortening)',
        category: 'non-op-favored',
        rationale: 'Immediate hip spica cast (avoiding 90/90 hyperflexion) is the AAOS-recommended standard of care.',
      },
    ],
    indications: {
      nonOperative: [
        'Infants <6 months (Pavlik harness)',
        'Children 6 months – 5 years with isolated closed fracture and <2 cm initial shortening (hip spica cast)',
      ],
      operativeAbsolute: [
        'Age 5–11 years (TENs for length-stable; submuscular plating for length-unstable or heavier patients)',
        'Age >11 years or weight >50 kg (rigid lateral trochanteric-entry IM nail)',
        'Open femoral shaft fracture or vascular injury',
        'Polytrauma, closed head injury (spasticity), or floating knee',
      ],
      operativeRelative: [
        'Children 4–5 years old with >2–2.5 cm shortening or social/family barriers to spica cast care',
        'Pathologic fractures requiring biopsy and internal stabilization',
      ],
    },
    management: {
      erInitial: [
        'ATLS primary survey (hemodynamic stability, check head/chest/abdomen in high-energy trauma)',
        'Screen for NAI in ALL non-ambulatory infants (<1y) or suspicious injuries (mandatory child protective services consult + skeletal survey)',
        'Apply gentle skin traction or Hare/Thomas splint for comfort; obtain full-length femur + pelvis X-rays',
      ],
      nonOperativeProtocol: [
        'Pavlik harness (<6 mo): avoids anesthesia; caution for femoral nerve compression if excessive hip flexion with a swollen thigh (check quadriceps function)',
        'Immediate spica cast (6 mo–5 yrs): single-leg or 1.5 spica, hips 60–90° flexion, ~30° abduction, ER to match rotation; mold recurvatum & valgus; DO NOT flex knee >90° (compartment syndrome risk); heals 4–8 wks',
        'Traction + delayed spica (rare): distal femoral pin proximal to physis (avoid proximal tibial traction -> recurvatum) x 2–3 wks until early callus',
      ],
      operativeOptions: [
        '5–11 yrs length-stable & <49 kg: flexible titanium IM nails (isthmus × 0.4, 80% canal fill, <25 mm protrusion; union 10–12 wks, remove at 1 yr)',
        '5–11 yrs length-unstable / prox or distal: submuscular bridge plating (12–16 hole 4.5 mm narrow LC-DCP, 3 screws prox & 3 distal) or Ender nails / ex-fix',
        '>11 yrs or >49 kg: antegrade rigid trochanteric/lateral entry IM nail (NEVER piriformis entry in open physis — 1–2% AVN risk!)',
        'Polytrauma, open, vascular, or segmental: lateral external fixation (10–16 wks to union; early <24–48h stabilization reduces LOS in closed head injury)',
      ],
      complications: [
        'Leg-length discrepancy / overgrowth (most common in younger pts: 0.7–2 cm common <10 yrs within 2 yrs; >2–3 cm shortening symptomatic)',
        'Insertion-site pain near knee (most common complication of flexible IM nails, up to 40%)',
        'Osteonecrosis/AVN of femoral head (1–2% with piriformis entry via MFCA; GT entry risks coxa valga/neck narrowing)',
        'Pin tract infection (up to 50% of ex-fix complications), refracture (1.5–21% post-ex-fix / plate removal), and nonunion/malunion (nearly 50% 15° malalignment if flexible nail >11 yrs/>49 kg)',
        'Spica compartment syndrome (knee >90° / excessive traction) and Pavlik femoral nerve palsy',
      ],
    },
  },
  {
    id: 'peds-tibia-ankle',
    name: 'Pediatric Tibia & Transitional Ankle Fractures',
    region: 'Lower Leg / Ankle',
    patientGroup: 'pediatric',
    views: ['anterior', 'posterior'],
    zoomRegion: 'foot-ankle',
    orthobulletsUrl: 'https://www.orthobullets.com/pediatrics/4026/tibial-shaft-fractures--pediatric',
    summary:
      'Encompasses core Orthobullets pediatric lower-leg & transitional ankle injuries: Tibial Shaft & Toddler\'s fracture (4026), Proximal Tibia Metaphyseal / Cozen\'s phenomenon (4025), Juvenile Tillaux SH III (4028), and Triplane SH IV (4029). CT governs >2 mm intra-articular step-off.',
    epidemiology:
      'Tibial shaft is the 2nd most common bone fractured in NAI; midshaft accounts for 39% and ipsilateral fibula fracture occurs in 30%. Distal tibial physis closes asymmetrically: central → anteromedial → posteromedial → lateral. Triplane (5–15% peds ankle fx, M>F, avg 13 yrs) occurs slightly younger than Tillaux (3–5%, F>M, 12–14 yrs).',
    redFlags: {
      urgentConsult: [
        'Open tibia/ankle fracture or gross skin tenting over distal tibia',
        'Acute lower-leg compartment syndrome (3 As in children: analgesia, anxiety, agitation; emergent fasciotomy)',
        'Anterior tibial artery injury (vulnerable passing through interosseous membrane) or neurovascular deficit',
        'Non-accidental trauma (NAI): tibial shaft is the 2nd most common fractured bone in child abuse (screen non-ambulatory infants!)',
      ],
      neurovascularExam: [
        'Check dorsalis pedis / posterior tibial pulses, capillary refill, and superficial/deep peroneal and tibial nerve function',
        'Monitor for compartment syndrome (3 As: increasing analgesia requirement, anxiety, agitation)',
        'Screen skin over medial tibia and check for associated fibular fx (50% in Triplane) or ipsilateral tibial shaft fx',
      ],
      compartmentRisk: 'high',
      openFxNote:
        'Open pediatric tibial fractures carry a ~25% delayed/nonunion rate and require urgent IV antibiotics, I&D, and stable fixation (external fixator, flexible nails, or plating).',
    },
    classificationSystem: 'Tibial Shaft / Cozen / Tillaux (SH III) / Triplane (SH IV) — Orthobullets 4025, 4026, 4028, 4029',
    subtypes: [
      {
        id: 'peds-ta-toddler',
        name: "Tibial Shaft & Toddler's Fracture (orthobullets.com/pediatrics/4026)",
        shortLabel: "Shaft / Toddler's",
        description:
          'Classified by location (proximal, midshaft 39%, distal) and pattern: incomplete (greenstick), complete (+/- fibula fx 30%), or Toddler\'s fracture (nondisplaced spiral tibia with intact fibula in children <2.5 yrs).',
        mechanism: 'Low-energy twisting fall (Toddler\'s) or higher-energy trauma; 2nd most common bone in NAI.',
        diagramKey: 'peds-tibia-ankle-0',
        defaultManagement: 'non-operative',
        keyFeatures: [
          'Acceptable CR limits: 50% translation, <1 cm shortening, <5–10° angulation (sagittal & coronal)',
          'Intact fibula tends to fall into VARUS; fractured fibula tends to fall into VALGUS and recurvatum',
          'Toddler\'s X-rays may be normal initially — repeat XR at 2 wks for callus; heals in 3–4 wks (others 6–8 wks)',
        ],
      },
      {
        id: 'peds-ta-cozen',
        name: "Cozen's Fracture (Proximal Tibial Metaphyseal — /4025)",
        shortLabel: "Cozen's Fx",
        description:
          'Incomplete (greenstick/torus) or complete fracture of the proximal tibial metaphysis (peak age 3–6 yrs) associated with late valgus deformity (Cozen\'s phenomenon, 50–90% incidence).',
        mechanism: 'Classic mechanism: child going down a slide in an adult\'s lap with leg extended (or direct valgus blow).',
        diagramKey: 'peds-tibia-ankle-1',
        defaultManagement: 'non-operative',
        keyFeatures: [
          'Cozen\'s phenomenon develops 5–15 mo post-injury, peaks at 12–18 mo (avg 18° valgus), resolves by 3 yrs (avg residual 6°)',
          'Complete an angulated greenstick fracture under sedation; long-leg cast in near-full extension with 3-point varus mold (4–6 wks)',
          'Observe 12–24 mo (spontaneous correction); guided growth or osteotomy reserved for >15–20° near maturity',
        ],
      },
      {
        id: 'peds-ta-tillaux',
        name: 'Juvenile Tillaux Fracture (SH III — /4028)',
        shortLabel: 'Tillaux (SH III)',
        description:
          'Salter-Harris III avulsion of the anterolateral distal tibial epiphysis (Chaput tubercle) by the AITFL (3–5% of peds ankle fx, F>M, age 12–14 yrs). Lacks posterior metaphyseal component (unlike Triplane).',
        mechanism: 'Supination-external rotation (SER) within ~1 year of complete distal tibial physeal closure.',
        diagramKey: 'peds-tibia-ankle-2',
        defaultManagement: 'depends',
        keyFeatures: [
          'Mortise view best visualizes fracture; CT confirms <2 mm displacement post-reduction',
          'Closed reduction (internal rotation) + LLC 3–4 wks then SLC/boot 2–4 wks ONLY if <2 mm residual displacement',
          '>2 mm: CRPP (K-wire joystick / cannulated screw) or ORIF (anterolateral approach)',
        ],
      },
      {
        id: 'peds-ta-triplane',
        name: 'Triplane Fracture (SH IV Multiplanar — /4029)',
        shortLabel: 'Triplane (SH IV)',
        description:
          'Complex 2-, 3-, or 4-part SH IV fracture in all 3 planes (5–15% of peds ankle fx, M>F, avg age 13 yrs). Lateral (most common, SER): sagittal epiphysis (AP = SH III), axial physis, coronal posterior metaphysis (lat = SH II).',
        mechanism: 'External rotation (lateral triplane) or adduction (medial triplane); 50% have an associated spiral fibular fracture.',
        diagramKey: 'peds-tibia-ankle-3',
        defaultManagement: 'depends',
        keyFeatures: [
          'CT usually required to map 2/3/4-part pattern ("Mercedes-Benz sign") and verify <2 mm step-off',
          '<2 mm: reduce fibula first if fractured, IR (lateral) or eversion (medial), LLC 3–4 wks then SLC/boot 2–4 wks',
          '>2 mm: CRPP or ORIF (epiphyseal screws parallel to physis + metaphyseal fixation; fix unstable fibula)',
        ],
      },
    ],
    imaging: {
      standardViews: [
        'AP and lateral tibia/fibula (include ipsilateral knee & ankle) for shaft/Cozen; AP, lateral, and mortise (best view) for Tillaux/Triplane',
      ],
      specialViews: [
        'Repeat XR at 2 weeks for callus if equivocal Toddler\'s fracture; optional contralateral leg views',
      ],
      advancedImaging: [
        'CT scan: required for Tillaux/Triplane (map 2/3/4-part "Mercedes-Benz sign" & confirm <2 mm step-off) and shaft physeal/articular extension',
        'MRI / Bone scan: rule out occult, pathologic, or stress fracture',
      ],
      radiographicParameters: [
        {
          name: 'Tibial Shaft Acceptable Alignment',
          normalValue: '0° / 0 mm',
          acceptableLimit: '50% translation, < 1 cm shortening, < 5–10° angulation (sagittal & coronal)',
          clinicalSignificance:
            'Intact fibula tends to fall into varus; fractured fibula tends to fall into valgus and recurvatum.',
        },
        {
          name: 'Intra-Articular Step-Off (Tillaux & Triplane)',
          normalValue: '0 mm',
          acceptableLimit: '≤ 2 mm on CT scan (good outcomes < 2.5 mm)',
          clinicalSignificance:
            'Growth arrest occurs in 7–21% of Triplane fractures (rare in Tillaux); residual >2 mm increases arthritis risk.',
        },
        {
          name: 'Cozen\'s Phenomenon Timeline (Proximal Metaphyseal)',
          normalValue: 'Symmetric tibiofemoral angle',
          acceptableLimit: '50–90% incidence; peaks 12–18 mo (avg 18° valgus); resolves by 3 yrs (avg 6°)',
          clinicalSignificance:
            'Affected tibia averages 9 mm longer (rarely needs intervention). Observe 12–24 mo; intervene only if >15–20° near maturity.',
        },
      ],
    },
    decisionCriteria: [
      {
        id: 'peds-ta-stepoff',
        label: 'Tillaux or Triplane intra-articular gap/step-off >2 mm on CT',
        category: 'absolute-op',
        rationale:
          'Anatomic reduction and cannulated screw fixation parallel to the physis restore ankle plafond congruity.',
      },
      {
        id: 'peds-ta-open-comp',
        label: 'Open fracture or acute lower-leg compartment syndrome',
        category: 'absolute-op',
        rationale:
          'Emergent surgical debridement, fasciotomy (if compartment syndrome), and skeletal stabilization.',
      },
      {
        id: 'peds-ta-shaft-unstable',
        label: 'Displaced unstable tibial shaft fracture in older child/adolescent',
        category: 'relative-op',
        rationale:
          'Flexible nails (TENs) or rigid IM nail (closed physis) maintain alignment if cast reduction fails.',
      },
      {
        id: 'peds-ta-toddler-nonop',
        label: "Toddler's fracture (nondisplaced spiral tibia, intact fibula)",
        category: 'non-op-favored',
        rationale:
          'Short-leg walking cast or controlled ankle motion (CAM) boot for 2–4 weeks yields 100% healing.',
      },
      {
        id: 'peds-ta-cozen-nonop',
        label: "Cozen's proximal tibial metaphyseal fracture",
        category: 'non-op-favored',
        rationale:
          'Long-leg cast molded in slight varus + parental counseling about delayed self-limiting valgus overgrowth (no early surgery).',
      },
      {
        id: 'peds-ta-trans-min',
        label: 'Tillaux or Triplane with <2 mm displacement after gentle closed reduction',
        category: 'non-op-favored',
        rationale:
          'Long-leg cast with foot internally rotated and knee flexed (6 weeks) achieves reliable union.',
      },
    ],
    indications: {
      nonOperative: [
        "All Toddler's fractures (CAM boot or short-leg cast)",
        "Cozen's proximal tibial metaphyseal fractures (long-leg cast molded in varus + observation)",
        'Tillaux and Triplane fractures with <2 mm articular gap/step-off on CT (pre- or post-reduction)',
      ],
      operativeAbsolute: [
        'Tillaux or Triplane fracture with >2 mm residual articular step-off/gap on CT',
        'Open tibia/ankle fracture',
        'Acute compartment syndrome of the lower leg',
        'Neurovascular injury',
      ],
      operativeRelative: [
        'Failed closed reduction or loss of reduction in tibial shaft fractures (>5–10° angulation or >10° malrotation)',
        'Polytrauma requiring stable fixation for mobilization',
      ],
    },
    management: {
      erInitial: [
        'Perform neurovascular and compartment exam; evaluate ambulatory status for NAI screening in infants (<1y)',
        'Toddler\'s fracture: apply CAM boot or padded short-leg posterior splint',
        'Displaced Tillaux/Triplane: gentle closed reduction with internal rotation/plantarflexion maneuver, immobilize in long-leg slab, and obtain CT scan',
      ],
      nonOperativeProtocol: [
        "Toddler's & greenstick shaft: LLC (Toddler's heals 3–4 wks; others 6–8 wks); repeat XR at 2 wks if equivocal; early WB safe ~1 wk",
        "Displaced tibial shaft: CR + LLC to groin (knee flexed 30°; bivalve if swollen; cast wedging for loss of reduction; varus mold if fibula fractured)",
        "Cozen's: complete greenstick under sedation + LLC in near-full extension with 3-point varus mold 4–6 wks (WB at 2–3 wks); observe 12–24 mo",
        'Tillaux/Triplane (<2 mm on CT): IR maneuver (eversion for medial triplane) + LLC 3–4 wks -> SLC/boot 2–4 wks',
      ],
      operativeOptions: [
        'Tibial shaft: ExFix (extensive soft tissue/length-unstable/polytrauma), flexible IM nails (immature/floating knee), percutaneous pins (oblique), rigid IMN (near maturity), plating (physeal/articular)',
        "Cozen's (rare): small medial open reduction for soft tissue interposition (periosteum/pes/MCL); guided growth/osteotomy only if >15–20° near maturity",
        'Tillaux/Triplane (>2 mm): CRPP or ORIF (anterolateral; anteromedial for medial triplane) with K-wires/cannulated screws parallel to physis + fix unstable fibula (50% in Triplane); LLC 3–4 wks -> SLC 2 wks',
      ],
      complications: [
        "Cozen's phenomenon (50–90% valgus peaking 12–18 mo; avg 9 mm longer tibia)",
        'Growth arrest (7–21% in Triplane; rare in Tillaux) and post-traumatic arthritis (>2 mm step-off)',
        'Delayed/nonunion (25% open tibial shaft; ~2% ex-fix; ~10% flexible nails), angular/rotational malunion, LLD (overgrowth <10 yrs)',
        'Lower-leg compartment syndrome (emergent fasciotomy)',
      ],
    },
  },
];
