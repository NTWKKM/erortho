import type { RawFractureTopic } from '../types/fracture';

export const ADULT_LOWER_TOPICS: RawFractureTopic[] = [
  {
    id: 'adult-spine',
    name: 'Thoracolumbar & Cervical Spine Trauma',
    region: 'Spine',
    patientGroup: 'adult',
    views: ['posterior', 'anterior'],
    zoomRegion: 'spine',
    orthobulletsUrl: 'https://www.orthobullets.com/spine/2022/thoracolumbar-burst-fractures',
    summary:
      'High-energy axial, flexion-distraction, or shear injuries of the cervical and thoracolumbar spine, as well as low-energy osteoporotic compression fractures. Evaluation prioritizes spinal precautions, distinguishing spinal shock from neurogenic shock, ASIA neurological grading, and stability assessment via TLICS and AO Spine / Denis 3-column frameworks.',
    epidemiology:
      'Approximately 60% of thoracolumbar fractures occur at the thoracolumbar junction (T11–L2), where the rigid kyphotic thoracic spine transitions to the mobile lordotic lumbar spine. Concomitant non-contiguous spine fractures occur in ~20% of patients, mandating whole-spine imaging in high-energy trauma.',
    redFlags: {
      urgentConsult: [
        'Progressive or complete neurological deficit (motor weakness, sensory level, bowel/bladder dysfunction, saddle anesthesia)',
        'Neurogenic shock (hypotension with relative bradycardia, warm flushed extremities) requiring vasopressors (norepinephrine) and cautious fluids',
        'Fracture-dislocation or jumped/perched cervical facets (urgent closed reduction or surgical decompression)',
        'TLICS score >= 5 or unstable 3-column injury (Chance/flexion-distraction, translational/shear)',
        'Ankylosing spondylitis or DISH ("chalk-stick" fracture — extremely unstable with high epidural hematoma risk)',
      ],
      neurovascularExam: [
        'Perform complete ASIA Impairment Scale exam (Grades A–E): motor strength (C5–T1, L2–S1, 0–5), light touch/pinprick dermatomes, rectal tone, perianal sensation, and voluntary anal contraction',
        'Test bulbocavernosus reflex (S2–S4): absence indicates spinal shock; return signals resolution of spinal shock and allows true prognosis of complete vs incomplete injury',
        'Assess vertebral artery injury risk in cervical facet dislocations or transverse foramen fractures (CTA neck)',
        'Evaluate for priapism (sympathetic disruption) and diaphragmatic breathing (C3–C5 injury)',
      ],
      compartmentRisk: 'low',
    },
    classificationSystem:
      'TLICS (Thoracolumbar Injury Classification & Severity Scale) + Denis (Types A–E / 3-Column) & AO Spine',
    subtypes: [
      {
        id: 'compression',
        name: 'Compression Fracture (AO A1)',
        shortLabel: 'Compression',
        description:
          'Isolated failure of the anterior column (anterior vertebral body cortex) with an intact middle column and posterior ligamentous complex (PLC). Common in osteoporotic elderly patients.',
        mechanism: 'Axial load with flexion force; low-energy fall in osteoporosis or moderate trauma.',
        diagramKey: 'adult-spine-0',
        defaultManagement: 'non-operative',
        keyFeatures: [
          'Denis anterior column only; middle column height preserved',
          'No canal retropulsion or neurologic deficit',
          'TLICS typically 1 (non-operative)',
          'Height loss >50% or kyphosis >25–30 deg may prompt closer scrutiny for PLC injury',
        ],
      },
      {
        id: 'burst',
        name: 'Burst Fracture (AO A3 / A4)',
        shortLabel: 'Burst',
        description:
          'Failure of both anterior and middle columns under axial load with retropulsion of posterior vertebral body cortex into the spinal canal. MRI assesses PLC integrity.',
        mechanism: 'High-energy vertical axial compression (fall from height, MVC).',
        diagramKey: 'adult-spine-1',
        defaultManagement: 'depends',
        keyFeatures: [
          'Loss of anterior AND posterior vertebral body height on lateral view',
          'Interpedicular widening on AP view and retropulsed bone fragment on CT',
          'TLICS 2 (morphology) + PLC status (0–3) + neuro status (0–3) dictates care',
          'High association with calcaneus fractures after fall from height',
        ],
      },
      {
        id: 'chance',
        name: 'Flexion-Distraction / Chance Fracture (AO B1 / B2)',
        shortLabel: 'Chance (Flex-Dist)',
        description:
          'Tensile failure of the posterior and middle columns with a fulcrum at the anterior longitudinal ligament ("seatbelt injury"). Bony Chance (B1) may heal in extension cast; ligamentous (B2) requires surgery.',
        mechanism: 'Lap-belt deceleration causing hyperflexion over an anterior fulcrum.',
        diagramKey: 'adult-spine-2',
        defaultManagement: 'operative',
        keyFeatures: [
          'Horizontal splitting through posterior elements/spinous process or PLC rupture',
          'Up to 50% associated with intra-abdominal injury (hollow viscus, mesentery, pancreas)',
          'Interspinous widening ("empty facet" or splayed spinous processes) on AP/sagittal CT',
          'TLICS >= 4–7; ligamentous disruption will not heal non-operatively',
        ],
      },
      {
        id: 'fracture-dislocation',
        name: 'Translational / Fracture-Dislocation (AO C)',
        shortLabel: 'Fx-Dislocation',
        description:
          'Complete failure of all three columns with translation, rotation, or shear displacement. Highest instability and highest rate of complete spinal cord injury.',
        mechanism: 'Severe high-energy shear, torsion, or combined flexion-rotation.',
        diagramKey: 'adult-spine-3',
        defaultManagement: 'operative',
        keyFeatures: [
          'Disrupted anterior, middle, and posterior columns with subluxation/dislocation',
          'TLICS >= 6; mandatory surgical stabilization and decompression',
          'Frequently accompanied by thoracic/abdominal visceral or vascular trauma',
          'Strict log-roll precautions until definitively instrumented',
        ],
      },
      {
        id: 'cervical-facet',
        name: 'Cervical Facet Dislocation / Subaxial Injury',
        shortLabel: 'Cervical Facet',
        description:
          'Unilateral (rotatory) or bilateral (hyperflexion) jumped/perched facets. Bilateral dislocations carry high risk of complete SCI and vertebral artery injury.',
        mechanism: 'Flexion-distraction or flexion-rotation injury to the subaxial cervical spine.',
        diagramKey: 'adult-spine-4',
        defaultManagement: 'operative',
        keyFeatures: [
          'Unilateral: ~25% anterior translation, "bow-tie" sign on lateral X-ray',
          'Bilateral: >=50% anterior translation, severe cord compression risk',
          'SLIC score >= 4 directs operative stabilization',
          'Screen vertebral arteries with CTA neck',
        ],
      },
    ],
    imaging: {
      standardViews: [
        'AP and Lateral spine radiographs (if CT unavailable; C1–T1 junction must be visualized)',
        'Open-mouth odontoid view (for cervical spine evaluation when plain films used)',
        'Note: CT is the preferred initial screening modality in high-energy adult trauma (ATLS/NEXUS)',
      ],
      specialViews: [
        'Full-length spine scout / trauma CT CAP to detect concomitant spine injuries (~20% incidence)',
        'Flexion/extension lateral radiographs once acutely stabilized (to evaluate occult PLC instability)',
        'Upright AP/lateral radiographs in brace before discharge for stable compression/burst fractures',
      ],
      advancedImaging: [
        'CT whole spine with coronal & sagittal reconstructions (gold standard for bony morphology, retropulsion, pedicle widening)',
        'MRI spine (sagittal T2/STIR sequence) for any neuro deficit and to evaluate PLC integrity, conus medullaris (L1–L2), cord edema vs hematoma, disc herniation, or epidural hematoma',
        'CTA neck for cervical spine injuries involving transverse foramen, facet dislocation, or high-energy C1–C3 fractures',
      ],
      radiographicParameters: [
        {
          name: 'TLICS Score',
          normalValue: '0',
          acceptableLimit: '< 4: non-op | = 4: either | > 4: operative',
          clinicalSignificance:
            'Morphology (Comp +1, Burst +2, Rot/Trans +3, Distraction +4) + Neuro (Intact 0, Root +2, Incomplete SCI/Conus +3, Complete SCI/Conus +2, Cauda equina +3) + PLC (Intact 0, Suspected +2, Disrupted +3).',
        },
        {
          name: 'Anterior Body Height Loss',
          normalValue: '0%',
          acceptableLimit: '< 50% (in neurologically intact, PLC-intact compression fx)',
          clinicalSignificance:
            'Loss >=50% suggests possible middle column or PLC attenuation and progressive kyphotic collapse.',
        },
        {
          name: 'Local Kyphotic Angle (Cobb)',
          normalValue: 'Lordotic/neutral at thoracolumbar junction',
          acceptableLimit: '< 25–30 deg without PLC disruption',
          clinicalSignificance:
            'Progressive kyphosis on upright films implies instability or occult PLC failure.',
        },
        {
          name: 'Interpedicular Distance',
          normalValue: 'Symmetric with adjacent levels',
          acceptableLimit: '< 2 mm widening vs adjacent intact levels',
          clinicalSignificance:
            'Widening indicates middle column failure (burst fracture) and potential lamina fracture with dural tear.',
        },
      ],
    },
    decisionCriteria: [
      {
        id: 'sp-1',
        label: 'TLICS score >= 5 or unstable 3-column fracture-dislocation',
        category: 'absolute-op',
        rationale:
          'Translational injuries, ligamentous Chance fractures, and deficits with instability require surgical stabilization and decompression.',
      },
      {
        id: 'sp-2',
        label: 'Incomplete or progressive neurological deficit (ASIA B–D)',
        category: 'absolute-op',
        rationale:
          'Urgent decompression (<24h) and stabilization optimize neurological recovery and prevent secondary cord injury.',
      },
      {
        id: 'sp-3',
        label: 'Ankylosing spondylitis / DISH transdiscal or transosseous fracture',
        category: 'absolute-op',
        rationale:
          'Long lever arms create extreme instability and high risk of delayed epidural hematoma and displacement.',
      },
      {
        id: 'sp-4',
        label: 'TLICS = 4 (e.g., burst fx with indeterminate PLC, intact neuro)',
        category: 'relative-op',
        rationale:
          'Either operative stabilization or closely monitored upright bracing; obtain MRI STIR to clarify PLC status.',
      },
      {
        id: 'sp-5',
        label: 'Neurologically intact compression fracture or bony Chance (TLICS <= 3)',
        category: 'non-op-favored',
        rationale:
          'Stable anterior column or bony posterior tension band injuries heal reliably in a TLSO or hyperextension brace.',
      },
    ],
    indications: {
      nonOperative: [
        'TLICS <= 3 (isolated compression fracture, stable burst fracture with intact PLC and intact neurology)',
        'Pure bony Chance fracture (AO B1) reducible in extension with intact neurology (select cases)',
        'Low-energy osteoporotic compression fractures without neurological deficit',
      ],
      operativeAbsolute: [
        'TLICS >= 5 (all AO Type C fracture-dislocations, ligamentous Chance/PLC rupture)',
        'Incomplete or progressive neurological deficit with ongoing neural compression',
        'Cauda equina syndrome',
        'Unstable cervical facet dislocation or ankylosing spondylitis/DISH fracture',
      ],
      operativeRelative: [
        'TLICS = 4 (grey zone — depends on PLC MRI findings, patient comorbidities, kyphosis)',
        'Kyphosis >25–30 deg or anterior height loss >50% in burst fractures',
        'Severe polytrauma needing early mobilization or inability to tolerate bracing',
      ],
    },
    management: {
      erInitial: [
        'Immediate rigid cervical collar (C-collar) and strict log-roll precautions until spine is cleared',
        'ATLS primary survey: maintain airway (jaw thrust if C-spine uncleared), assess breathing (diaphragmatic paralysis), treat shock',
        'Differentiate Neurogenic shock (hypotension + bradycardia, warm skin -> MAP 85–90 mmHg with norepinephrine/phenylephrine) from Spinal shock (areflexia, flaccidity, absent bulbocavernosus reflex) and Hemorrhagic shock (hypotension + tachycardia)',
        'Document baseline ASIA motor/sensory exam, rectal tone, and bulbocavernosus reflex with timestamp',
        'Rule out intra-abdominal injury (CT abdomen/pelvis) in seatbelt/Chance fractures and calcaneus fractures in axial burst injuries',
      ],
      nonOperativeProtocol: [
        'Pain control, DVT prophylaxis, and early activity/mobilization as tolerated (avoid prolonged bedrest)',
        'Optional TLSO or Jewett hyperextension brace (no clear outcome advantage over activity as tolerated in stable burst/compression fractures)',
        'Obtain standing AP/lateral X-rays before discharge to confirm no collapse/progressive kyphosis',
        'Serial neurological checks and outpatient radiographs at 2, 6, and 12 weeks',
      ],
      operativeOptions: [
        'Posterior pedicle screw-rod instrumented fusion/stabilization ("fuse short, instrument long"; ligamentotaxis effective <4–5 days post-injury)',
        'Posterior decompression below the conus medullaris (L2 and distal)',
        'Anterior/lateral corpectomy + cage reconstruction (+/- posterior fixation) above the conus (L1–L2) or >4–5 days post-injury when ligamentotaxis fails',
        'Urgent closed traction reduction (Gardner-Wells tongs in awake, alert patient) or open reduction for jumped cervical facets',
        'Vertebroplasty / kyphoplasty (reserved for refractory pain in subacute osteoporotic compression fractures)',
      ],
      complications: [
        'Permanent neurological deficit, paraplegia, or quadriplegia; iatrogenic neuro injury (~1%)',
        'Missed concomitant spine fracture (~20%) or missed abdominal hollow viscus injury (Chance fx)',
        'Progressive post-traumatic kyphosis and chronic axial back pain',
        'Dural tear / CSF leak (associated with lamina fractures in burst injuries); spinal shock lasts <=72h',
        'Surgical site infection (up to 10%), hardware failure, pseudarthrosis, or VTE',
      ],
    },
  },
  {
    id: 'adult-pelvic-ring',
    name: 'Pelvic Ring Injury',
    region: 'Pelvis',
    patientGroup: 'adult',
    views: ['anterior', 'posterior'],
    orthobulletsUrl: 'https://www.orthobullets.com/trauma/1030/pelvic-ring-fractures',
    summary:
      'High-energy disruptions of the pelvic girdle carrying life-threatening hemorrhage risk (primarily from the presacral venous plexus and cancellous bone). Emergency priorities are rapid hemodynamic resuscitation, pelvic binder placement centered over the greater trochanters, ruling out urethral/open injuries, and classifying stability using Young-Burgess and Tile A/B/C.',
    epidemiology:
      'High-energy pelvic ring fractures (MVC, pedestrian struck, fall from height) carry 1–15% mortality for closed injuries and up to 50% for open pelvic wounds. Vertical Shear (VS) carries the highest shock (63%) and mortality (25%) among Young-Burgess patterns. Low-energy fragility fractures of the pubic rami are common in elderly patients.',
    redFlags: {
      urgentConsult: [
        'Hemodynamic instability (hypotension, tachycardia, lactate >4) — activate massive transfusion protocol (MTP) and trauma/ortho immediately',
        'Open pelvic fracture (perineal, vaginal, or rectal laceration — "open into a cavity" requires diverting colostomy consideration)',
        'Blood at urethral meatus, high-riding prostate, or perineal/scrotal hematoma (do NOT blindly insert Foley — perform retrograde urethrogram first)',
        'Vertical shear (VS) or APC III complete posterior disruption requiring emergency stabilization and/or angioembolization',
        'Lower extremity neurological deficit (L5/S1 nerve root injury in Denis Zone II/III sacral fractures)',
      ],
      neurovascularExam: [
        'Evaluate lumbosacral plexus roots: L4 (tibialis anterior), L5 (EHL / great toe extension — most commonly injured), S1 (gastrocnemius/soleus)',
        'Check bilateral femoral, popliteal, DP, and PT pulses with ABI if asymmetric',
        'Perform rectal and vaginal (in females) exams to rule out occult open fracture',
        'Inspect urethral meatus for blood before attempting urinary catheterization',
      ],
      compartmentRisk: 'low',
      openFxNote:
        'Open pelvic fractures involving the rectum, vagina, or perineum carry extreme sepsis and hemorrhage mortality; immediate IV broad-spectrum antibiotics, packing, and general surgery consult for fecal diversion are mandatory.',
    },
    classificationSystem: 'Young-Burgess (LC I–III, APC I–III, VS, CM) & Tile (A/B/C)',
    subtypes: [
      {
        id: 'lc-1',
        name: 'Lateral Compression I (LC I)',
        shortLabel: 'LC I',
        description:
          'Most common Young-Burgess pattern (~50%). Oblique/transverse pubic rami fracture with ipsilateral sacral compression/impaction. Usually rotationally and vertically stable.',
        mechanism: 'Lateral impact to the iliac wing or greater trochanter.',
        diagramKey: 'adult-pelvic-ring-0',
        defaultManagement: 'non-operative',
        keyFeatures: [
          'Anterior transverse/oblique rami fractures + sacral impaction',
          'Posterior SI ligaments remain intact',
          'Low risk of severe hemorrhage compared to APC/VS',
          'Stress exam (EUA) used if occult instability is suspected (complete sacral fracture)',
        ],
      },
      {
        id: 'lc-2',
        name: 'Lateral Compression II (LC II)',
        shortLabel: 'LC II',
        description:
          'Ipsilateral pubic rami fracture with posterior iliac wing crescent fracture (Day fracture). Rotationally unstable but typically vertically stable.',
        mechanism: 'Greater lateral force causing internal rotation of the hemipelvis.',
        diagramKey: 'adult-pelvic-ring-1',
        defaultManagement: 'operative',
        keyFeatures: [
          'Crescent fracture extending from SI joint through posterior ilium',
          'Posterior segment remains attached to sacrum via intact posterior SI ligaments',
          'Moderate risk of internal organ/bladder injury',
          'Usually requires ORIF of crescent fracture +/- anterior stabilization',
        ],
      },
      {
        id: 'lc-3',
        name: 'Lateral Compression III (LC III / Windswept)',
        shortLabel: 'LC III',
        description:
          'LC I or II on the ipsilateral side with an APC (open-book) injury on the contralateral side ("windswept pelvis"). Globally unstable.',
        mechanism: 'Severe lateral crush injury (e.g., rollover MVC, pedestrian struck).',
        diagramKey: 'adult-pelvic-ring-2',
        defaultManagement: 'operative',
        keyFeatures: [
          'Internal rotation on impacted side, external rotation on opposite side',
          'High risk of severe hemorrhage and associated visceral trauma',
          'Requires combined anterior and posterior pelvic fixation',
        ],
      },
      {
        id: 'apc-1-2',
        name: 'APC I & APC II (Open-Book)',
        shortLabel: 'APC I / II',
        description:
          'APC I: pubic symphysis diastasis <2.5 cm (stable). APC II: diastasis >2.5 cm with disrupted anterior SI, sacrospinous, and sacrotuberous ligaments, intact posterior SI ligaments (rotationally unstable).',
        mechanism: 'Anterior-posterior crush or straddle/motorcycle collision.',
        diagramKey: 'adult-pelvic-ring-3',
        defaultManagement: 'depends',
        keyFeatures: [
          'APC I (<2.5 cm widening): non-operative',
          'APC II (>2.5 cm widening): "open-book" — increased pelvic volume & bleeding',
          'Intact posterior SI ligaments prevent vertical displacement in APC II',
          'APC II managed with symphyseal plating + posterior SI screw if needed',
        ],
      },
      {
        id: 'apc-3',
        name: 'APC III (Complete Disruption)',
        shortLabel: 'APC III',
        description:
          'Complete disruption of anterior AND posterior SI ligaments without vertical displacement. Highest risk of catastrophic arterial/venous hemorrhage.',
        mechanism: 'Massive anterior-posterior external rotation force.',
        diagramKey: 'adult-pelvic-ring-4',
        defaultManagement: 'operative',
        keyFeatures: [
          'Total SI joint separation; pelvic volume dramatically enlarged',
          'Highest mortality and arterial hemorrhage rate (superior gluteal/internal pudendal)',
          'Emergency pelvic binder over greater trochanters is life-saving',
          'Requires dual anterior + posterior fixation after resuscitation',
        ],
      },
      {
        id: 'vs-cm',
        name: 'Vertical Shear (VS) / Combined Mechanism (CM)',
        shortLabel: 'VS / CM',
        description:
          'Complete anterior and posterior ligamentous/bony failure with cephalad (vertical) hemipelvis translation. Globally unstable.',
        mechanism: 'Axial load through extended lower extremity (fall from height, landing on feet).',
        diagramKey: 'adult-pelvic-ring-5',
        defaultManagement: 'operative',
        keyFeatures: [
          'Superior migration of hemipelvis >1 cm on AP/outlet view',
          'Avulsion of L5 transverse process or ischial spine signals vertical instability',
          'High incidence of L5/S1 nerve injury and massive hemorrhage',
          'Distal femoral skeletal traction temporarily reduces vertical shear in ER',
        ],
      },
    ],
    imaging: {
      standardViews: [
        'AP pelvis (screening trauma film — check symphysis, rami, SI joints, L5 TP; test iliac crest stability ONCE)',
        'Pelvic Inlet view (40° caudad tilt; S1 overlaps S2 — evaluates AP translation, internal/external rotation)',
        'Pelvic Outlet view (~40° cephalad tilt; symphysis over S2 — evaluates vertical displacement, sacral foramina)',
      ],
      specialViews: [
        'Flamingo (single-leg stance) views or EUA under fluoroscopy for occult instability',
        'Retrograde urethrogram (RUG) if blood at meatus, gross hematuria, high-riding prostate, or perineal hematoma (bladder rupture carries 22–34% mortality)',
        'CT cystogram if gross hematuria or displaced anterior rami fractures (extraperitoneal vs intraperitoneal bladder rupture)',
      ],
      advancedImaging: [
        'CT pelvis routinely with 2D/3D reconstructions (evaluate posterior ring, sacral dysmorphism, and Morel-Lavallée degloving lesion)',
        'CT angiography / IR angiogram for active arterial extravasation (98–100% NPV on CT for arterial bleed)',
      ],
      radiographicParameters: [
        {
          name: 'Pubic Symphysis Diastasis',
          normalValue: '< 5 mm',
          acceptableLimit: '< 2.5 cm (APC I stable vs APC II unstable)',
          clinicalSignificance:
            'Widening >2.5 cm indicates disruption of anterior SI and sacrospinous/sacrotuberous ligaments ("open-book" injury).',
        },
        {
          name: 'SI Joint Widening / Posterior Displacement',
          normalValue: 'Symmetric, 2–4 mm',
          acceptableLimit: '< 1 cm residual displacement',
          clinicalSignificance:
            'Asymmetry >5 mm or widening implies posterior ligamentous disruption and rotational/vertical instability.',
        },
        {
          name: 'Vertical Hemipelvis Translation',
          normalValue: '0 mm',
          acceptableLimit: '< 1 cm on outlet view',
          clinicalSignificance:
            'Superior migration indicates Vertical Shear (VS) injury with high risk of L5 root palsy and hemorrhage.',
        },
        {
          name: 'L5 Transverse Process Avulsion',
          normalValue: 'Intact',
          acceptableLimit: 'N/A (sentinel finding)',
          clinicalSignificance:
            'Strongly correlates with iliolumbar ligament avulsion and unstable vertical/posterior pelvic ring disruption.',
        },
      ],
    },
    decisionCriteria: [
      {
        id: 'pr-1',
        label: 'APC II / APC III (pubic diastasis >2.5 cm or SI disruption)',
        category: 'absolute-op',
        rationale:
          'Disrupted anterior/posterior tension bands require anatomic reduction and internal fixation to restore ring stability.',
      },
      {
        id: 'pr-2',
        label: 'Vertical Shear (VS), LC III, or LC II crescent fracture',
        category: 'absolute-op',
        rationale:
          'Rotationally or vertically unstable pelvic rings lead to malunion, leg-length discrepancy, and chronic posterior pain if untreated.',
      },
      {
        id: 'pr-3',
        label: 'Open pelvic fracture or hemodynamic instability failing binder',
        category: 'absolute-op',
        rationale:
          'Emergent external fixation / pelvic packing / IR angioembolization and soft tissue debridement save lives.',
      },
      {
        id: 'pr-4',
        label: 'LC I with complete sacral fracture & displacement on EUA/mobilization',
        category: 'relative-op',
        rationale:
          'Occult instability may warrant percutaneous iliosacral screw fixation for earlier pain relief and mobilization.',
      },
      {
        id: 'pr-5',
        label: 'APC I (<2.5 cm diastasis) or stable LC I / low-energy rami fx',
        category: 'non-op-favored',
        rationale:
          'Posterior ring remains intact; safe for weight-bearing as tolerated (WBAT) with serial radiographs.',
      },
    ],
    indications: {
      nonOperative: [
        'APC I (<2.5 cm pubic symphysis diastasis)',
        'Stable LC I (incomplete sacral impaction, stable under mobilization)',
        'Low-energy geriatric osteoporotic pubic rami fractures',
      ],
      operativeAbsolute: [
        'APC II (>2.5 cm widening) and APC III',
        'Vertical Shear (VS), LC II (crescent fracture), and LC III (windswept)',
        'Open pelvic fracture or severe displacement >1 cm',
        'Hemodynamically unstable patient requiring temporary external fixation or C-clamp',
      ],
      operativeRelative: [
        'LC I with complete sacral fracture failing mobilization due to severe pain',
        'Intra-abdominal bladder rupture or urethral tear requiring concurrent repair',
      ],
    },
    management: {
      erInitial: [
        'Place circumferential pelvic binder/sheet centered at the GREATER TROCHANTERS (NOT the iliac crests!) with internal rotation of legs/feet taped together',
        'Note: Do NOT remove pelvic binder until imaging is reviewed and resuscitation/ortho team is ready; verify reduction on repeat AP pelvis',
        'Activate MTP (1:1:1 pRBC:FFP:platelets) and give IV TXA if within 3h of injury',
        'Perform FAST exam and rule out intraperitoneal hemorrhage; persistent instability after binder warrants IR angioembolization or preperitoneal pelvic packing',
        'Apply distal femoral skeletal traction (15–20 lbs) if vertical shear displacement is present',
      ],
      nonOperativeProtocol: [
        'WBAT (LC I / rami) or TTWB/PWB on injured side for 6–8 weeks depending on posterior ring stability',
        'DVT prophylaxis (LMWH), multimodal analgesia, and early mobilization with PT',
        'Repeat AP, inlet, and outlet radiographs at 1–2 weeks to verify no late displacement',
      ],
      operativeOptions: [
        'Temporary anterior supra-acetabular external fixator (place BEFORE laparotomy) or posterior C-clamp (damage control)',
        'Symphyseal ORIF with anterior superior plating (for APC II/III) or subcutaneous anterior internal fixator (INFIX)',
        'Percutaneous iliosacral (IS) or trans-sacral screws (S1 safe zone; use S2 corridor if sacral dysmorphism present)',
        'ORIF of posterior iliac crescent fracture (LC II) or lumbopelvic fixation for H/U-type sacral fractures; diverting colostomy for perineal/rectal open fractures',
      ],
      complications: [
        'Life-threatening hemorrhage (80% venous plexus/cancellous bone, 10–20% arterial — superior gluteal artery in APC, internal pudendal/obturator in LC)',
        'Mortality: 1–15% closed, up to 50% open; bladder rupture 22–34% mortality',
        'Lumbosacral plexus injury (10–15%, L5/S1 roots), LFCN injury, Morel-Lavallée lesion, and chronic posterior SI joint pain',
        'Deep vein thrombosis (~60% untreated) / pulmonary embolism (~27%) — universal chemoprophylaxis required',
        'Malunion, leg-length discrepancy, sitting imbalance, or implant failure',
      ],
    },
  },
  {
    id: 'adult-acetabulum',
    name: 'Acetabular Fracture',
    region: 'Pelvis / Hip',
    patientGroup: 'adult',
    views: ['anterior', 'posterior'],
    orthobulletsUrl: 'https://www.orthobullets.com/trauma/1034/acetabular-fractures',
    summary:
      'Intra-articular fractures of the hip socket requiring anatomic reduction (<2 mm step-off) to prevent rapid post-traumatic osteoarthritis. Classified by Letournel-Judet into 5 elementary and 5 associated patterns using AP pelvis, 45° Judet oblique views, and CT reconstructions.',
    epidemiology:
      'Bimodal distribution: high-energy dashboard injuries or lateral blows in young adults (frequently with hip dislocation and sciatic nerve injury), and low-energy falls in elderly osteoporotic patients (often anterior column/both-column patterns).',
    redFlags: {
      urgentConsult: [
        'Associated hip dislocation — emergent closed reduction within 12 hours (ideally <6h) to minimize femoral head AVN',
        'Sciatic nerve palsy (especially peroneal division — foot drop) before or after hip reduction',
        'Irreducible hip dislocation or incarcerated intra-articular osteochondral fragment blocking reduction',
        'Open acetabular fracture or associated unstable pelvic ring injury with hemorrhage',
      ],
      neurovascularExam: [
        'Document complete sciatic nerve exam pre- and post-reduction: tibial (ankle plantarflexion, sole sensation) and common peroneal (EHL, ankle dorsiflexion, first dorsal web space)',
        'Evaluate femoral nerve (quadriceps, medial leg) in anterior column/anterior wall fractures',
        'Check distal pulses (DP/PT) and evaluate for ipsilateral knee injury (PCL/patella in dashboard mechanism)',
      ],
      compartmentRisk: 'low',
    },
    classificationSystem: 'Letournel-Judet Classification (5 Elementary + 5 Associated Patterns)',
    subtypes: [
      {
        id: 'posterior-wall',
        name: 'Posterior Wall (Elementary — Most Common)',
        shortLabel: 'Post Wall',
        description:
          'Most common acetabular fracture overall (~25–30%). Often associated with posterior hip dislocation and sciatic nerve palsy.',
        mechanism: 'Axial load through a flexed knee and hip ("dashboard injury").',
        diagramKey: 'adult-acetabulum-0',
        defaultManagement: 'operative',
        keyFeatures: [
          'Disrupted posterior rim on obturator oblique view',
          'Ilioischial and iliopectineal lines remain intact',
          'High risk of marginal impaction and posterior hip instability',
          'Stability tested by EUA if fragment <20–25% of wall',
        ],
      },
      {
        id: 'anterior-column',
        name: 'Anterior Column / Anterior Wall (Elementary)',
        shortLabel: 'Ant Column/Wall',
        description:
          'Disruption of the iliopectineal (iliopubic) line and anterior roof/ramus. Common in elderly low-energy falls with central femoral head protrusion.',
        mechanism: 'Lateral impact to greater trochanter with hip externally rotated.',
        diagramKey: 'adult-acetabulum-1',
        defaultManagement: 'depends',
        keyFeatures: [
          'Disrupted iliopectineal line on AP and obturator oblique views',
          'May show "gull sign" (dome impaction) in elderly — predicts poor outcome with ORIF',
          'Intact ilioischial line unless associated with posterior hemitransverse',
        ],
      },
      {
        id: 'transverse',
        name: 'Transverse (Elementary)',
        shortLabel: 'Transverse',
        description:
          'Single fracture line dividing the innominate bone into a superior iliac segment and inferior ischiopubic segment, crossing both columns.',
        mechanism: 'Lateral impact or axial load depending on hip position.',
        diagramKey: 'adult-acetabulum-2',
        defaultManagement: 'operative',
        keyFeatures: [
          'Disrupts BOTH iliopectineal and ilioischial lines',
          'Obturator ring (inferior/superior ramus) remains intact (distinguishes from T-type)',
          'Subdivided by roof involvement: infratectal, juxtatectal, transtectal',
        ],
      },
      {
        id: 'associated-both-column',
        name: 'Associated Both-Column (ABC)',
        shortLabel: 'Both-Column',
        description:
          'Complete separation of both anterior and posterior columns from the axial skeleton (no articular segment remains attached to the ilium). "Secondary congruence" may occur.',
        mechanism: 'High-energy lateral impact.',
        diagramKey: 'adult-acetabulum-3',
        defaultManagement: 'operative',
        keyFeatures: [
          'Pathognomonic "spur sign" on obturator oblique view (free posterior iliac strut)',
          'All radiographic lines disrupted (iliopectineal, ilioischial, anterior/posterior walls)',
          'Elderly low-demand patients with secondary congruence may be managed non-operatively',
        ],
      },
      {
        id: 'transverse-pw-t-type',
        name: 'T-Type & Transverse + Posterior Wall (Associated)',
        shortLabel: 'T-Type / T+PW',
        description:
          'Transverse + posterior wall (common associated pattern) or T-type (transverse line plus vertical stem splitting the obturator ring).',
        mechanism: 'High-energy combined axial and lateral trauma.',
        diagramKey: 'adult-acetabulum-4',
        defaultManagement: 'operative',
        keyFeatures: [
          'T-type splits the obturator foramen, disrupting iliopectineal, ilioischial, and inferior ramus',
          'Transverse + posterior wall frequently presents with posterior dislocation',
          'Poorer prognosis due to high-energy articular comminution and dual-column involvement',
        ],
      },
    ],
    imaging: {
      standardViews: [
        'AP pelvis — assess 6 landmarks: iliopectineal line, ilioischial line, teardrop, roof (sourcil), anterior wall, posterior wall',
        'Judet 45° Iliac Oblique view — best visualizes posterior column (ilioischial line) and anterior wall',
        'Judet 45° Obturator Oblique view — best visualizes anterior column (iliopectineal line), posterior wall, and "spur sign"',
      ],
      specialViews: [
        'Stress examination under anesthesia (EUA) for small/borderline posterior wall fractures (<20–40%) to check hip stability in flexion/adduction/IR',
      ],
      advancedImaging: [
        'Thin-cut CT pelvis (<2 mm slices) with 3D reconstructions — mandatory for marginal impaction, loose intra-articular bodies, and preoperative planning',
        'Post-reduction CT after every closed hip reduction to confirm concentricity and rule out incarcerated fragments',
      ],
      radiographicParameters: [
        {
          name: 'Roof-Arc Angles (Matta)',
          normalValue: '> 45 deg (medial, anterior, posterior)',
          acceptableLimit: '> 45 deg on all 3 views (AP + both Judet)',
          clinicalSignificance:
            'Angles <45 deg indicate fracture involvement of the weight-bearing dome and require surgical fixation (not applicable to both-column or posterior wall alone).',
        },
        {
          name: 'Articular Step-off / Gap',
          normalValue: '0 mm',
          acceptableLimit: '< 2 mm',
          clinicalSignificance:
            'Displacement >2 mm in the weight-bearing dome rapidly leads to post-traumatic hip arthritis.',
        },
        {
          name: 'Subchondral CT Arc',
          normalValue: 'Intact upper 10 mm of acetabulum',
          acceptableLimit: 'Intact >= 10 mm on axial CT',
          clinicalSignificance:
            'Fracture line entering the upper 10 mm confirms weight-bearing dome disruption requiring ORIF.',
        },
        {
          name: 'Posterior Wall Stability',
          normalValue: '100% wall intact',
          acceptableLimit: '< 20% wall (usually stable) vs > 40–50% (unstable)',
          clinicalSignificance:
            'Borderline 20–40% fractures require EUA; instability dictates posterior buttress/spring plate ORIF.',
        },
      ],
    },
    decisionCriteria: [
      {
        id: 'ac-1',
        label: 'Weight-bearing dome displacement >2 mm or Roof-Arc angle <45 deg',
        category: 'absolute-op',
        rationale:
          'Anatomic articular restoration is critical to prevent rapid post-traumatic osteoarthritis.',
      },
      {
        id: 'ac-2',
        label: 'Posterior wall instability or fracture >40–50% of wall',
        category: 'absolute-op',
        rationale:
          'Unstable hip joint will recurrently dislocate without posterior wall buttress fixation.',
      },
      {
        id: 'ac-3',
        label: 'Incarcerated intra-articular fragment or irreducible dislocation',
        category: 'absolute-op',
        rationale:
          'Requires urgent open arthrotomy, fragment removal, and anatomic reduction to preserve cartilage.',
      },
      {
        id: 'ac-4',
        label: 'Elderly patient with severe dome impaction ("gull sign") / comminution',
        category: 'relative-op',
        rationale:
          'ORIF alone has high failure; consider acute ORIF + Total Hip Arthroplasty ("fix and replace").',
      },
      {
        id: 'ac-5',
        label: 'Minimally displaced (<2 mm), Roof-Arc >45 deg, or both-column secondary congruence (elderly)',
        category: 'non-op-favored',
        rationale:
          'Preserves hip congruency with protected weight-bearing and avoids high-morbidity surgical exposure.',
      },
    ],
    indications: {
      nonOperative: [
        'Minimally displaced (<2 mm) fracture with concentric hip reduction',
        'Roof-arc angles >45 deg on AP, iliac, and obturator oblique views (with intact upper 10 mm CT dome)',
        'Small posterior wall (<20%) stable on dynamic EUA',
        'Elderly/low-demand both-column fracture demonstrating secondary congruence',
      ],
      operativeAbsolute: [
        'Weight-bearing dome displacement >2 mm or roof-arc <45 deg',
        'Unstable posterior wall fracture or recurrent subluxation/dislocation',
        'Incarcerated intra-articular loose body or marginal impaction',
        'Open fracture or non-congruent joint reduction',
      ],
      operativeRelative: [
        'Acute ORIF + THA in elderly patients with osteoporosis, "gull sign", or femoral head impaction',
        'High-demand patients with borderline displacement or marginal wall fractures',
      ],
    },
    management: {
      erInitial: [
        'Emergent closed reduction of associated hip dislocation (<12h, ideally <6h) under conscious sedation; verify concentricity with post-reduction CT',
        'Place distal femoral skeletal traction (15–20 lbs) if unstable/subluxating to offload femoral head cartilage',
        'Document complete sciatic (13% nerve palsy at presentation) and femoral nerve exam pre- and post-reduction',
        'Assess for ipsilateral knee injury (dashboard PCL tear, patella fracture) and femoral shaft fracture',
      ],
      nonOperativeProtocol: [
        'Touch-down / toe-touch weight-bearing (TTWB) for 6–8 weeks (also appropriate for unfit patients or late presentations >3 wks)',
        'Avoid excessive hip flexion/internal rotation if posterior wall involved',
        'DVT prophylaxis (LMWH) and serial radiographs at 1, 2, 6, and 12 weeks to verify no secondary displacement',
      ],
      operativeOptions: [
        'ORIF (<2 mm goal) via Kocher-Langenbeck approach (posterior wall, posterior column, transverse +/- PW) — protect sciatic nerve',
        'ORIF via Modified Stoppa (anterior intrapelvic; watch/ligate corona mortis in 10–15%), Ilioinguinal, or Extended Iliofemoral approach',
        'Percutaneous column screw fixation (minimally displaced fractures in suitable anatomy)',
        'Acute or delayed THA in select elderly osteoporotic fractures with poor bone, severe comminution/dome impaction, or preexisting DJD',
      ],
      complications: [
        'Post-traumatic osteoarthritis (most common; ~80% 20-year hip survival s/p anatomic ORIF)',
        'Sciatic nerve injury (13% at presentation, peroneal division most common; 2–10% iatrogenic KL)',
        'Heterotopic ossification (highest with extensile iliofemoral / Kocher-Langenbeck; prophylaxis with indomethacin x1 wk or XRT)',
        'Avascular necrosis (AVN) of femoral head (6–7% overall; up to 18% posterior dislocation)',
        'Corona mortis hemorrhage (10–15% in ilioinguinal/Stoppa) and DVT/PE',
      ],
    },
  },
  {
    id: 'adult-femoral-neck',
    name: 'Femoral Neck Fracture',
    region: 'Hip / Proximal Femur',
    patientGroup: 'adult',
    views: ['anterior'],
    orthobulletsUrl: 'https://www.orthobullets.com/trauma/1037/femoral-neck-fractures',
    summary:
      'Intracapsular fracture of the proximal femur threatening the retrograde blood supply (medial femoral circumflex artery / retinacular vessels). Management pivots on physiological age and displacement: young patients require urgent anatomic reduction and internal fixation (ORIF/CRPP), while displaced fractures in elderly patients are treated with hemiarthroplasty or THA.',
    epidemiology:
      'High incidence in elderly osteoporotic women after low-energy ground-level falls; high-energy axial/dashboard mechanisms in young adults. Displaced intracapsular fractures carry a 15–30% risk of AVN and nonunion if treated with internal fixation.',
    redFlags: {
      urgentConsult: [
        'Displaced femoral neck fracture in a young/physiologically active adult — urgent anatomic reduction and fixation (<12–24h) to protect blood supply',
        'Ipsilateral femoral shaft + femoral neck fracture (6–9% incidence — fix neck first; screen with dedicated hip CT)',
        'Elderly hip fracture — target medical optimization and surgery within 24–48 hours to lower 1-year mortality',
        'Pathologic fracture (consider biopsy and cemented reconstruction)',
      ],
      neurovascularExam: [
        'Examine sciatic and femoral nerve function and check DP/PT pulses',
        'Inspect skin for bruising/abrasions; assess limb shortening and external rotation deformity',
        'Screen for occult pelvic rami or ipsilateral distal radius/proximal humerus fractures in elderly fallers',
      ],
      compartmentRisk: 'low',
    },
    classificationSystem: 'Garden Classification (I–IV) & Pauwels Angle (I–III)',
    subtypes: [
      {
        id: 'garden-1',
        name: 'Garden I (Incomplete / Valgus Impacted)',
        shortLabel: 'Garden I',
        description:
          'Incomplete fracture with valgus impaction of the femoral head. Trabeculae are angulated but laterally intact. Considered nondisplaced/stable.',
        mechanism: 'Low-energy fall onto greater trochanter in osteoporotic bone.',
        diagramKey: 'adult-femoral-neck-0',
        defaultManagement: 'operative',
        keyFeatures: [
          'Apparent lateral cortex integrity with valgus tilt',
          'Lower AVN risk (<5–10%) compared to displaced types',
          'Typically fixed in situ with 3 cannulated screws (prevents secondary displacement)',
          'Check lateral view for occult posterior tilt >20° (predicts fixation failure)',
        ],
      },
      {
        id: 'garden-2',
        name: 'Garden II (Complete, Nondisplaced)',
        shortLabel: 'Garden II',
        description:
          'Complete fracture line across the femoral neck without displacement; trabeculae remain aligned.',
        mechanism: 'Low-energy fall or stress fracture progression.',
        diagramKey: 'adult-femoral-neck-1',
        defaultManagement: 'operative',
        keyFeatures: [
          'Complete cortex disruption, intact alignment',
          'In-situ pinning (3 inverted triangle screws) preserves head and allows WBAT',
          'Non-operative treatment carries high (~30%) risk of displacement and nonunion',
        ],
      },
      {
        id: 'garden-3',
        name: 'Garden III (Complete, Partially Displaced)',
        shortLabel: 'Garden III',
        description:
          'Complete fracture with partial displacement (varus tilt); retinacular vessels partially intact/stretched. High risk of AVN and nonunion in elderly.',
        mechanism: 'Ground-level fall in elderly or high-energy trauma in young adults.',
        diagramKey: 'adult-femoral-neck-2',
        defaultManagement: 'operative',
        keyFeatures: [
          'Medial trabeculae misaligned; femoral head in varus',
          'Young: urgent anatomic CRPP or ORIF',
          'Elderly: hemiarthroplasty or THA (lower reoperation than IF)',
        ],
      },
      {
        id: 'garden-4',
        name: 'Garden IV (Complete, Fully Displaced)',
        shortLabel: 'Garden IV',
        description:
          'Complete displacement with no contact between fracture fragments; femoral head resumes normal orientation in acetabulum while shaft migrates proximally.',
        mechanism: 'Fall onto hip or high-energy axial trauma.',
        diagramKey: 'adult-femoral-neck-3',
        defaultManagement: 'operative',
        keyFeatures: [
          'Highest risk of AVN (20–30%) and nonunion',
          'Retrograde MFCA vessels disrupted',
          'Elderly independent: THA; elderly low-demand: cemented hemiarthroplasty',
        ],
      },
      {
        id: 'pauwels-3',
        name: 'Pauwels Type III (Vertical Shear, >50 deg)',
        shortLabel: 'Pauwels III',
        description:
          'High-angle (>50° from horizontal) vertical shear fracture typical of young high-energy trauma. High biomechanical shear force and failure rate with cannulated screws alone.',
        mechanism: 'High-energy axial load (MVC, fall from height) in young adults.',
        diagramKey: 'adult-femoral-neck-4',
        defaultManagement: 'operative',
        keyFeatures: [
          'Fracture line angle >50° to horizontal plane',
          'Fixed-angle device (SHS/DHS + derotation screw or medial buttress plate) outperforms parallel screws',
          'Requires anatomic reduction (zero varus malreduction)',
        ],
      },
    ],
    imaging: {
      standardViews: [
        'AP pelvis (with gentle internal rotation of unaffected hip for templating)',
        'AP and cross-table lateral of the injured hip (true neck-shaft angle & posterior tilt)',
      ],
      specialViews: [
        'Full-length femur AP/lateral if high-energy mechanism (rule out shaft fx)',
        'Traction-internal rotation view (rarely used; better defines fracture pattern if CT unavailable)',
      ],
      advancedImaging: [
        'MRI hip (gold standard, ~99% sensitive) for occult nondisplaced femoral neck fracture when X-rays are negative and patient cannot bear weight',
        'CT hip to evaluate comminution, posterior tilt, and screen for ipsilateral femoral neck fx in femoral shaft fractures',
      ],
      radiographicParameters: [
        {
          name: 'Pauwels Angle',
          normalValue: 'N/A',
          acceptableLimit: '<30° (I) | 30–50° (II) | >50° (III)',
          clinicalSignificance:
            'Higher angles create greater shear stress, favoring fixed-angle implants (DHS + derotation screw) over parallel cannulated screws.',
        },
        {
          name: 'Posterior Tilt (Lateral View)',
          normalValue: '0 deg',
          acceptableLimit: '< 20 deg in Garden I/II elderly fractures',
          clinicalSignificance:
            'Posterior tilt >20° strongly predicts internal fixation failure and favors arthroplasty in elderly patients.',
        },
        {
          name: 'Garden Alignment Index',
          normalValue: '160° AP / 180° Lateral',
          acceptableLimit: 'AP 155–180°; Lateral 165–185°',
          clinicalSignificance:
            'Quantifies anatomic reduction quality; varus malreduction dramatically increases nonunion and AVN risk.',
        },
        {
          name: 'Neck-Shaft Angle & Anteversion',
          normalValue: 'NSA 130 ± 7° | Anteversion 10 ± 7°',
          acceptableLimit: 'Restore anatomic NSA (avoid varus); displacement >5 mm raises AVN/nonunion',
          clinicalSignificance:
            'Displacement >5 mm and varus malreduction significantly increase AVN (10–45%) and nonunion (5–30%).',
        },
      ],
    },
    decisionCriteria: [
      {
        id: 'fn-1',
        label: 'Young / physiologically active adult (displaced or nondisplaced)',
        category: 'absolute-op',
        rationale:
          'Joint preservation with urgent anatomic reduction + CRPP/ORIF (cannulated screws or DHS + derotation screw).',
      },
      {
        id: 'fn-2',
        label: 'Elderly displaced fracture (Garden III/IV) — active/independent',
        category: 'absolute-op',
        rationale:
          'Total Hip Arthroplasty (THA) provides superior functional scores and lower revision rates than hemiarthroplasty in community ambulators.',
      },
      {
        id: 'fn-3',
        label: 'Elderly displaced fracture (Garden III/IV) — low-demand / frail / cognitive impairment',
        category: 'absolute-op',
        rationale:
          'Cemented hemiarthroplasty lowers dislocation risk, intraoperative blood loss, and surgical time compared to THA.',
      },
      {
        id: 'fn-4',
        label: 'Elderly nondisplaced / valgus-impacted (Garden I/II) with posterior tilt <20 deg',
        category: 'relative-op',
        rationale:
          'In-situ percutaneous cannulated screw fixation (3 parallel inverted triangle screws); consider arthroplasty if posterior tilt >20 deg.',
      },
      {
        id: 'fn-5',
        label: 'Non-ambulatory, moribund patient with prohibitive surgical risk',
        category: 'non-op-favored',
        rationale:
          'Reserved only for bedbound/hospice patients where comfort-focused pain control outweighs operative benefits.',
      },
    ],
    indications: {
      nonOperative: [
        'Strictly non-ambulatory / bedbound or end-of-life patients where anesthesia risk is prohibitive',
        'Incomplete compression-side stress fractures (<50% neck width) — protected weight-bearing only',
      ],
      operativeAbsolute: [
        'Virtually all displaced femoral neck fractures (Garden III/IV)',
        'All tension-side femoral neck stress fractures',
        'All Garden I/II fractures in ambulatory adults (prevent secondary displacement)',
      ],
      operativeRelative: [
        'Garden I/II with posterior tilt >20° in elderly (consider arthroplasty vs in-situ pinning)',
        'Basicervical pattern (often treated like IT fracture with DHS/CMN)',
      ],
    },
    management: {
      erInitial: [
        'Confirm diagnosis with AP pelvis + AP/lateral hip; if negative with persistent inability to bear weight, order MRI hip',
        'Provide effective analgesia (fascia iliaca nerve block recommended to reduce opioid delirium in elderly)',
        'Initiate medical optimization (coags, ECG, labs, echocardiography only if strictly indicated) for surgery within 24–48h',
        'DO NOT place Buck traction routinely (no proven benefit, causes skin breakdown and discomfort)',
        'Initiate DVT prophylaxis protocol and fall/osteoporosis evaluation',
      ],
      nonOperativeProtocol: [
        'Comfort-focused care, pressure ulcer prevention, and adequate analgesia for non-ambulatory hospice patients',
        'Compression-side stress fractures: TTWB on crutches with biweekly X-rays until healed',
      ],
      operativeOptions: [
        'CRPP with 3 parallel cannulated screws (inverted triangle) — Garden I/II elderly or anatomic young (<50 yrs)',
        'ORIF (Smith-Petersen or Watson-Jones approach) if failed closed reduction in young adults (avoid multiple CR attempts)',
        'Fixed-angle Sliding Hip Screw (DHS) +/- anti-rotation screw — basicervical or Pauwels III in young adults',
        'Cemented Hemiarthroplasty (superior in elderly) — debilitated/low-demand displaced fractures',
        'Total Hip Arthroplasty (THA) — active older Garden III–IV (<85 yrs) or preexisting osteoarthritis',
      ],
      complications: [
        'Avascular necrosis (AVN) of femoral head (10–45%; multiple CR attempts increase risk)',
        'Nonunion (5–30%) / fixation failure (46% vs 8% arthroplasty in >70 yrs displaced)',
        'Periprosthetic joint infection, dislocation (~10% THA), periprosthetic fracture',
        'DVT / PE, delirium, pneumonia, and 1-year mortality 25–30%',
      ],
    },
  },
  {
    id: 'adult-intertrochanteric',
    name: 'Intertrochanteric Hip Fracture',
    region: 'Hip / Proximal Femur',
    patientGroup: 'adult',
    views: ['anterior'],
    orthobulletsUrl: 'https://www.orthobullets.com/trauma/1038/intertrochanteric-fractures',
    summary:
      'Extracapsular fracture occurring between the greater and lesser trochanters with rich cancellous blood supply (very low AVN risk). Implant selection depends on fracture stability: stable patterns do well with a Sliding Hip Screw (SHS/DHS) or cephalomedullary nail (CMN), while unstable/reverse obliquity patterns mandate a CMN. Target Tip-Apex Distance (TAD) <25 mm and mobilize within 24–48 hours.',
    epidemiology:
      'Primarily affects elderly osteoporotic patients (female-to-male ~3:1) after low-energy ground-level falls. Carries substantial blood loss (up to 1–1.5 L occult hematoma) and ~20–30% 1-year mortality, reduced by early surgery (<24–48h) and immediate mobilization.',
    redFlags: {
      urgentConsult: [
        'Hemodynamic drop / acute anemia from occult intertrochanteric blood loss (check serial hemoglobin)',
        'Subtrochanteric extension or reverse obliquity pattern (high mechanical failure if treated with SHS)',
        'Elderly hip fracture — prioritize surgical stabilization within 24–48 hours of admission',
        'Pathologic lesion or atypical bisphosphonate-associated fracture pattern',
      ],
      neurovascularExam: [
        'Assess distal pulses (DP/PT) and capillary refill',
        'Check sciatic, femoral, and peroneal nerve motor/sensory status',
        'Evaluate for shortened, externally rotated lower extremity and ipsilateral knee/wrist trauma',
      ],
      compartmentRisk: 'low',
    },
    classificationSystem: 'AO/OTA 31A (A1–A3), Evans & Stability (Lateral Wall / Reverse Obliquity)',
    subtypes: [
      {
        id: 'stable-31a1',
        name: 'Stable Two-Part IT Fracture (AO 31A1)',
        shortLabel: 'Stable (31A1)',
        description:
          'Simple oblique fracture running from greater to lesser trochanter with intact posteromedial cortex (calcar femorale) and intact lateral femoral wall.',
        mechanism: 'Low-energy fall onto hip in osteoporotic bone.',
        diagramKey: 'adult-intertrochanteric-0',
        defaultManagement: 'operative',
        keyFeatures: [
          'Intact lesser trochanter / posteromedial calcar',
          'Intact lateral wall (>20.5 mm thickness)',
          'Low collapse risk; resists varus stress once reduced',
          'Equal outcomes with SHS (DHS) or short CMN (SHS lower cost)',
        ],
      },
      {
        id: 'unstable-31a2',
        name: 'Unstable Multi-Fragmentary IT (AO 31A2)',
        shortLabel: 'Unstable (31A2)',
        description:
          'Comminuted fracture with disruption of the posteromedial cortex (displaced lesser trochanter) and/or compromised lateral wall.',
        mechanism: 'Low- or moderate-energy fall with osteoporotic comminution.',
        diagramKey: 'adult-intertrochanteric-1',
        defaultManagement: 'operative',
        keyFeatures: [
          'Detached/comminuted lesser trochanter (posteromedial buttress lost)',
          'Lateral wall thickness often <20.5 mm (risk of lateral wall blowout with SHS)',
          'Cephalomedullary nail (CMN) acts as intramedullary lateral wall buttress',
        ],
      },
      {
        id: 'reverse-obliquity-31a3',
        name: 'Reverse Obliquity / Transverse (AO 31A3)',
        shortLabel: 'Rev Obliquity',
        description:
          'Fracture line exits the lateral cortex BELOW the vastus ridge, running inferiorly-laterally to superiorly-medially. SHS/DHS is strictly contraindicated.',
        mechanism: 'Higher-energy fall or axial loading across the trochanteric region.',
        diagramKey: 'adult-intertrochanteric-2',
        defaultManagement: 'operative',
        keyFeatures: [
          'Fracture plane parallels the lag screw of an SHS, allowing catastrophic medialization of the shaft',
          'Requires cephalomedullary nail (CMN) — short or long depending on subtrochanteric extension',
          'High mechanical stress; anatomic reduction prior to reaming is critical',
        ],
      },
      {
        id: 'subtroch-extension',
        name: 'IT with Subtrochanteric Extension',
        shortLabel: 'Subtroch Ext',
        description:
          'Intertrochanteric fracture propagating distal to the lesser trochanter (within 5 cm). Deforming forces flex, abduct, and externally rotate the proximal fragment.',
        mechanism: 'Moderate-to-high energy fall or atypical bisphosphonate fracture.',
        diagramKey: 'adult-intertrochanteric-3',
        defaultManagement: 'operative',
        keyFeatures: [
          'Proximal fragment: flexed (iliopsoas), abducted (gluteus med/min), externally rotated (short rotators)',
          'Distal fragment: adducted (adductors) and shortened',
          'Requires LONG cephalomedullary nail for distal span and stability',
        ],
      },
    ],
    imaging: {
      standardViews: [
        'AP pelvis (assess contralateral neck-shaft angle for reduction templating)',
        'AP and cross-table lateral of injured hip',
        'Full-length femur AP/lateral if subtrochanteric extension or pathologic/atypical fracture suspected',
      ],
      specialViews: [
        'Internal rotation traction AP view (helps visualize lesser trochanter and fracture geometry)',
      ],
      advancedImaging: [
        'MRI hip if plain radiographs are negative with high clinical suspicion (occult trochanteric fracture)',
        'CT hip if severe comminution, lateral wall compromise, or atypical/pathologic morphology needs mapping',
      ],
      radiographicParameters: [
        {
          name: 'Tip-Apex Distance (TAD)',
          normalValue: 'Sum of AP + Lateral distance from lag screw tip to femoral head apex',
          acceptableLimit: '< 25 mm (TAD >45 mm = ~60% failure)',
          clinicalSignificance:
            'Strongest predictor of lag screw cutout! TAD >25 mm dramatically increases mechanical failure and reoperation.',
        },
        {
          name: 'Lateral Femoral Wall Thickness',
          normalValue: '> 20.5 mm',
          acceptableLimit: '< 20.5 mm favors CMN over SHS',
          clinicalSignificance:
            'Thin lateral wall fractures under SHS compression, leading to shaft medialization and fixation failure.',
        },
        {
          name: 'Neck-Shaft Angle',
          normalValue: '125–135 deg',
          acceptableLimit: 'Neutral or slight valgus vs contralateral side (avoid varus)',
          clinicalSignificance:
            'Varus malreduction increases bending moment across implant and causes cutout.',
        },
        {
          name: 'Lag Screw Position (Cleveland Zones)',
          normalValue: 'Center-Center (AP & Lateral)',
          acceptableLimit: 'Center-Center or Inferior-Center (never Superior-Anterior)',
          clinicalSignificance:
            'Superior or anterior screw placement predisposes to cutout through osteoporotic femoral head bone.',
        },
      ],
    },
    decisionCriteria: [
      {
        id: 'it-1',
        label: 'Reverse obliquity (AO 31A3) or subtrochanteric extension',
        category: 'absolute-op',
        rationale:
          'Mandatory cephalomedullary nail (CMN); Sliding Hip Screw (SHS) fails by medial shaft sliding.',
      },
      {
        id: 'it-2',
        label: 'Unstable IT fracture (AO 31A2, lateral wall <20.5 mm, posteromedial comminution)',
        category: 'absolute-op',
        rationale:
          'Cephalomedullary nail (short or long) provides intramedullary buttress and superior load-sharing.',
      },
      {
        id: 'it-3',
        label: 'Stable IT fracture (AO 31A1, intact calcar and lateral wall)',
        category: 'absolute-op',
        rationale:
          'Operative stabilization within 24–48h with either SHS/DHS (cost-effective) or short CMN allows immediate WBAT.',
      },
      {
        id: 'it-4',
        label: 'Severe osteoporosis or comminuted unstable IT with failed fixation',
        category: 'relative-op',
        rationale:
          'Salvage arthroplasty (calcar-replacing stem) may be required when bone stock cannot hold internal fixation.',
      },
      {
        id: 'it-5',
        label: 'Bedbound, non-ambulatory patient with prohibitive anesthesia risk',
        category: 'non-op-favored',
        rationale:
          'Non-operative pain control only for hospice/moribund patients; otherwise operative mortality is lower than prolonged bedrest.',
      },
    ],
    indications: {
      nonOperative: [
        'Strictly non-ambulatory, bedbound, or end-of-life patients with prohibitive perioperative risk',
        'Isolated greater trochanteric avulsion fracture (rare; stable, protected WB)',
      ],
      operativeAbsolute: [
        'Nearly all intertrochanteric hip fractures in ambulatory patients (target surgery <24–48h)',
        'All reverse obliquity (31A3) and subtrochanteric-extension fractures (CMN mandatory)',
      ],
      operativeRelative: [
        'Primary arthroplasty (rarely indicated acutely except severe ipsilateral OA or failed fixation)',
      ],
    },
    management: {
      erInitial: [
        'Pain control with fascia iliaca compartment block (reduces delirium and systemic opioids)',
        'Monitor Hgb/Hct (transfuse <=8 g/dL threshold), review anticoagulation, consider IV TXA',
        'Medical optimization targeting OR <24–48h — avoid unnecessary echocardiograms that delay surgery past 48h',
        'DVT prophylaxis planning and baseline cognitive/delirium screening',
      ],
      nonOperativeProtocol: [
        'Reserved for non-ambulatory/hospice patients or incomplete fractures: multimodal analgesia, repositioning to prevent pressure ulcers, DVT prophylaxis',
      ],
      operativeOptions: [
        'Sliding Hip Screw / Dynamic Hip Screw (SHS/DHS) — AAOS strong rec for stable 31A1 fractures (equal outcome, lower cost)',
        'Short Cephalomedullary Nail (CMN) — AAOS strong rec for unstable 31A2, lateral wall <20.5 mm, reverse obliquity 31A3 (56% SHS failure)',
        'Long Cephalomedullary Nail — subtrochanteric extension, severe osteoporosis, pathologic fracture (watch bow mismatch)',
        'Key intraoperative target: neutral/slight valgus reduction + Center-Center lag screw + TAD <25 mm',
      ],
      complications: [
        'Lag screw cutout (4–20%; prevent with TAD <25 mm and center-center position)',
        'Lateral wall blowout / excessive medialization of shaft (56% SHS failure in reverse obliquity)',
        'Varus malreduction, peri-implant fracture (1–3%), anterior distal cortex perforation (long CMN bow mismatch)',
        'DVT / PE, delirium, pneumonia, pressure injuries, and 1-year mortality 15–30%',
      ],
    },
  },
  {
    id: 'adult-femoral-shaft',
    name: 'Femoral Shaft Fracture',
    region: 'Thigh / Femur',
    patientGroup: 'adult',
    views: ['anterior', 'posterior'],
    orthobulletsUrl: 'https://www.orthobullets.com/trauma/1040/femoral-shaft-fractures',
    summary:
      'High-energy diaphyseal fractures carrying major blood loss (1–1.5 L), risk of fat embolism syndrome (FES), ARDS, and a 2–6% rate of missed ipsilateral femoral neck fracture. Standard treatment is locked intramedullary (IM) nailing — applying Early Total Care (ETC) in stable patients and Damage Control Orthopedics (DCO) external fixation in unstable/borderline polytrauma.',
    epidemiology:
      'Bimodal: high-energy MVC/motorcycle trauma in young males, and low-energy falls or atypical bisphosphonate fractures in elderly females. Bilateral femoral shaft fractures dramatically increase pulmonary morbidity and mortality.',
    redFlags: {
      urgentConsult: [
        'Hemodynamic instability or polytrauma ("borderline/in extremis": lactate >2.5–4, hypothermia, coagulopathy) — DCO spanning ex-fix',
        'Fat Embolism Syndrome (hypoxemia, petechial rash, altered mental status 24–72h post-injury)',
        'Open femoral shaft fracture (emergent antibiotics, tetanus, urgent I&D)',
        'Vascular injury (absent distal pulses, expanding thigh hematoma, ABI <0.9)',
        'Floating knee (ipsilateral femur + tibia fracture) or missed ipsilateral femoral neck fracture',
      ],
      neurovascularExam: [
        'Check femoral, popliteal, DP, and PT pulses with ABI (<0.9 warrants CTA lower extremity)',
        'Evaluate sciatic, tibial, and common peroneal nerve function',
        'Always inspect and image the hip AND knee joints to rule out ipsilateral femoral neck fx (2–6%) or ligamentous knee injury',
      ],
      compartmentRisk: 'moderate',
      openFxNote:
        'Open femoral shaft fractures require immediate IV antibiotics (cefazolin; add gentamicin/ceftriaxone for Gustilo III), tetanus booster, and urgent surgical debridement with temporary ex-fix or primary IM nailing based on contamination.',
    },
    classificationSystem: 'Winquist-Hansen (Types 0–IV) & AO/OTA 32 (A/B/C)',
    subtypes: [
      {
        id: 'wh-0-1',
        name: 'Winquist-Hansen Type 0 & I (Minimal Comminution)',
        shortLabel: 'WH 0 / I',
        description:
          'Type 0: no comminution (simple transverse/oblique). Type I: small butterfly fragment (<25% of diaphyseal width). Axially and rotationally stable after nail placement.',
        mechanism: 'Direct blow or bending/torsional force.',
        diagramKey: 'adult-femoral-shaft-0',
        defaultManagement: 'operative',
        keyFeatures: [
          'Intact cortical contact >75% of shaft width',
          'Resists shortening around IM nail',
          'Reamed antegrade or retrograde locked IM nail yields >95% union',
        ],
      },
      {
        id: 'wh-2',
        name: 'Winquist-Hansen Type II (25–50% Comminution)',
        shortLabel: 'WH II',
        description:
          'Larger butterfly fragment involving 25–50% of cortical width; at least 50% of cortical contact remains to help control length.',
        mechanism: 'High-energy bending force.',
        diagramKey: 'adult-femoral-shaft-1',
        defaultManagement: 'operative',
        keyFeatures: [
          '50–75% intact cortical abutment',
          'Statically locked IM nail prevents rotation and shortening',
          'Verify rotational alignment via lesser trochanter profile vs contralateral side',
        ],
      },
      {
        id: 'wh-3',
        name: 'Winquist-Hansen Type III (50–100% Comminution)',
        shortLabel: 'WH III',
        description:
          'Major comminution (50–100% of cortical width) with little inherent axial or rotational stability.',
        mechanism: 'High-energy MVC, ballistic, or crush trauma.',
        diagramKey: 'adult-femoral-shaft-2',
        defaultManagement: 'operative',
        keyFeatures: [
          '<50% cortical contact; high risk of shortening/malrotation',
          'Requires statically locked IM nail (proximal and distal interlocks)',
          'Use contralateral femur radiographs/scout to gauge true length',
        ],
      },
      {
        id: 'wh-4',
        name: 'Winquist-Hansen Type IV (Segmental / No Contact)',
        shortLabel: 'WH IV',
        description:
          'Complete circumferential comminution with NO cortical contact between proximal and distal major fragments.',
        mechanism: 'Severe high-energy axial/bending trauma.',
        diagramKey: 'adult-femoral-shaft-3',
        defaultManagement: 'operative',
        keyFeatures: [
          '0% cortical abutment; maximally unstable axially and rotationally',
          'Requires meticulous length & rotation templating (match contralateral lesser trochanter/patella)',
          'Statically locked IM nail; avoid excessive traction causing nerve stretch',
        ],
      },
      {
        id: 'ipsilateral-neck-shaft',
        name: 'Ipsilateral Femoral Neck + Shaft Fracture',
        shortLabel: 'Neck + Shaft',
        description:
          'High-energy combination (2–6% of shaft fractures; up to 30% missed on initial plain films). Usually presents as vertical, nondisplaced Pauwels III neck fracture.',
        mechanism: 'Dashboard axial load to flexed knee and hip.',
        diagramKey: 'adult-femoral-shaft-4',
        defaultManagement: 'operative',
        keyFeatures: [
          'MANDATORY thin-cut CT of hip in every high-energy femoral shaft fracture',
          'Prioritize anatomic reduction and fixation of femoral NECK first',
          'Common construct: cannulated screws/DHS for neck + retrograde IM nail for shaft (or cephalomedullary nail)',
        ],
      },
    ],
    imaging: {
      standardViews: [
        'AP and lateral full-length femur (include hip AND knee joints)',
        'AP pelvis (screen for ipsilateral femoral neck or pelvic ring fracture)',
        'Dedicated AP and lateral knee radiographs',
      ],
      specialViews: [
        'Contralateral femur radiographs (length & rotational templating for Winquist III/IV comminution)',
        'Intraoperative AP pelvis / lateral hip views post-nailing to verify no occult iatrogenic neck fracture',
      ],
      advancedImaging: [
        'Fine-cut 2 mm CT hip (routine rule-out for occult ipsilateral femoral neck fx: 2–6% incidence, 19–31% missed; check capsular sign >1 mm) + 10° IR AP hip, intraop fluoro, and postop OR hip films',
        'CTA lower extremity if asymmetric pulses, expanding hematoma, or ABI <0.9',
      ],
      radiographicParameters: [
        {
          name: 'Coronal Alignment (Varus/Valgus)',
          normalValue: 'Anatomic mechanical axis',
          acceptableLimit: '< 5 deg varus or valgus',
          clinicalSignificance:
            'Proximal third fractures tend to drift into flexion/abduction/ER; malalignment alters knee loading.',
        },
        {
          name: 'Sagittal Alignment (AP)',
          normalValue: 'Normal anterior femoral bow',
          acceptableLimit: '< 10–15 deg AP angulation',
          clinicalSignificance:
            'Excessive recurvatum/procurvatum alters gait mechanics and patellofemoral tracking.',
        },
        {
          name: 'Shortening / Length',
          normalValue: '0 cm discrepancy',
          acceptableLimit: '< 1–1.5 cm shortening',
          clinicalSignificance:
            'Winquist III/IV fractures risk significant shortening without static interlocking.',
        },
        {
          name: 'Rotational Alignment',
          normalValue: '10–15 deg femoral anteversion',
          acceptableLimit: '< 10–15 deg vs contralateral side',
          clinicalSignificance:
            'Malrotation is the most common preventable complication of IM nailing; compare lesser trochanter profile.',
        },
      ],
    },
    decisionCriteria: [
      {
        id: 'fs-1',
        label: 'Resuscitated / stable isolated or polytrauma femoral shaft fracture',
        category: 'absolute-op',
        rationale:
          'Early Total Care (ETC): reamed, statically locked IM nailing within 24h lowers ARDS, FES, and length of stay.',
      },
      {
        id: 'fs-2',
        label: 'Unstable / in-extremis polytrauma (lactate >2.5–4, hypothermia, coagulopathy)',
        category: 'absolute-op',
        rationale:
          'Damage Control Orthopedics (DCO): rapid spanning external fixator now; convert to IM nail once physiologically stable (usually 4–10 days).',
      },
      {
        id: 'fs-3',
        label: 'Ipsilateral femoral neck + shaft fracture',
        category: 'absolute-op',
        rationale:
          'Fix femoral neck anatomically first (screws/DHS) + retrograde IM nail for shaft to protect hip blood supply.',
      },
      {
        id: 'fs-4',
        label: 'Retrograde vs Antegrade IM nail selection',
        category: 'relative-op',
        rationale:
          'Retrograde favored in morbid obesity, bilateral femur fx, pregnancy, floating knee, ipsilateral acetabulum/pelvic/neck fx, or distal shaft.',
      },
      {
        id: 'fs-5',
        label: 'Severe medical instability prohibiting any anesthesia',
        category: 'non-op-favored',
        rationale:
          'Temporary skeletal traction only; adult femoral shaft fractures are virtually never treated definitively non-operatively.',
      },
    ],
    indications: {
      nonOperative: [
        'Extremely rare in adults — reserved only for moribund/non-operative patients via temporary skeletal traction',
      ],
      operativeAbsolute: [
        'Virtually all adult femoral shaft fractures',
        'Ipsilateral femoral neck + shaft ("fix neck first")',
        'Open fractures, vascular injury (shunt/ex-fix first or concurrent repair), floating knee',
      ],
      operativeRelative: [
        'DCO external fixation followed by staged conversion to IM nail in borderline/unstable polytrauma',
        'Bridge plating for select periprosthetic fractures or pediatric-sized/occluded canals',
      ],
    },
    management: {
      erInitial: [
        'Apply Hare/Sager traction splint for isolated midshaft femur fracture ONLY AFTER ruling out contraindications (open wound with bone protrusion, pelvic ring disruption, hip dislocation, ipsilateral tibia/ankle fracture, or vascular compromise)',
        'Fluid resuscitation and serial Hgb (1–1.5 L occult blood loss per femur!)',
        'Order thin-cut CT hip to rule out occult ipsilateral femoral neck fracture before going to OR',
        'Evaluate pulses/ABI, check compartments, and assess for early hypoxia (fat embolism baseline SpO2)',
      ],
      nonOperativeProtocol: [
        'Temporary skeletal traction (distal femur or proximal tibia pin, 10–15% body weight) while awaiting DCO or medical clearance',
      ],
      operativeOptions: [
        'Antegrade reamed IM nail (gold standard, 98–99% union, WBAT; overream 1.0–1.5 mm; bow radius 120 ± 36 cm)',
        'Retrograde locked IM nail (intercondylar notch) — ipsilateral neck/acetabular fx, floating knee, bilateral fx, obesity, pregnancy',
        'Temporary spanning external fixator (DCO when lactate >2.5, HR >100, SBP <100, UOP <0.5) — convert <2–3 weeks',
        'Submuscular bridge plating (occluded canal, severe proximal/distal extension)',
      ],
      complications: [
        'Fat Embolism Syndrome (FES) / ARDS (esp. bilateral); 1000–1500 mL blood loss (2x if open)',
        'Missed ipsilateral femoral neck fracture (2–6% incidence, missed 19–31%)',
        'Malrotation (<=15° tolerated; 30% proximal, 10% distal)',
        'Nonunion (<10%), heterotopic ossification (25% antegrade), infection (<1–2%)',
        'Pudendal nerve palsy (10% fracture table traction post pressure)',
      ],
    },
  },
  {
    id: 'adult-tibial-plateau',
    name: 'Tibial Plateau Fracture',
    region: 'Knee / Proximal Tibia',
    patientGroup: 'adult',
    views: ['anterior'],
    orthobulletsUrl: 'https://www.orthobullets.com/trauma/1044/tibial-plateau-fractures',
    summary:
      'Intra-articular fractures of the proximal tibia with bimodal epidemiology and high risk of compartment syndrome, soft-tissue blistering, meniscal/ligamentous injury, and popliteal artery injury (especially Schatzker IV–VI / fracture-dislocations). Joint depression >2–3 mm or widening >5 mm warrants fixation — typically staged with a spanning external fixator when soft tissue is swollen.',
    epidemiology:
      'Bimodal: high-energy MVC/bumper strikes in young adults (Schatzker IV–VI) and low-energy falls in elderly osteoporotic patients (Schatzker II–III). Lateral meniscus tears occur in ~50% of lateral plateau fractures; ACL/MCL tears are common in Schatzker IV.',
    redFlags: {
      urgentConsult: [
        'Compartment syndrome — highest risk in high-energy Schatzker IV–VI (pain out of proportion, pain with passive stretch, tense compartments; emergent 4-compartment fasciotomy)',
        'Popliteal artery injury — especially Schatzker IV (medial) and bicondylar/knee dislocation variants (check ABI; if <0.9 order CTA)',
        'Severe soft-tissue swelling / fracture blisters — requires immediate knee-spanning external fixator ("span-scan-plan")',
        'Open tibial plateau fracture (IV antibiotics + urgent I&D + spanning ex-fix)',
      ],
      neurovascularExam: [
        'Check bilateral DP and PT pulses and calculate Ankle-Brachial Index (ABI <0.9 requires urgent CTA)',
        'Evaluate common peroneal nerve (EHL, ankle dorsiflexion, first dorsal web space) — frequently injured with fibular head/lateral trauma',
        'Perform serial compartment checks (anterior, lateral, superficial/deep posterior) q2–4h in high-energy injuries',
        'Inspect skin for taut/shiny appearance, fracture blisters (hemorrhagic vs clear), or open wounds',
      ],
      compartmentRisk: 'high',
      openFxNote:
        'High-energy open tibial plateau fractures require immediate IV antibiotics, urgent surgical I&D, temporary knee-spanning ex-fix, and plastic surgery consideration if soft-tissue defect exists.',
    },
    classificationSystem: 'Schatzker (Types I–VI), Hohl-Moore & Three-Column Concept (Medial/Lateral/Posterior)',
    subtypes: [
      {
        id: 'schatzker-1',
        name: 'Schatzker I (Lateral Split)',
        shortLabel: 'Schatzker I',
        description:
          'Pure vertical split/wedge fracture of the lateral tibial plateau without articular depression. Seen in younger patients with dense subchondral bone.',
        mechanism: 'Valgus + axial load (classic "bumper fracture").',
        diagramKey: 'adult-tibial-plateau-0',
        defaultManagement: 'depends',
        keyFeatures: [
          'Lateral condyle wedge without central impaction',
          'Lateral meniscus frequently trapped in fracture line',
          'If displaced >2–3 mm or widening >5 mm: lag screws +/- lateral buttress plate',
        ],
      },
      {
        id: 'schatzker-2',
        name: 'Schatzker II (Lateral Split-Depression)',
        shortLabel: 'Schatzker II',
        description:
          'Most common Schatzker type overall (~25–35%). Lateral split wedge combined with depressed articular fragments.',
        mechanism: 'Valgus + axial load in slightly softer/older bone.',
        diagramKey: 'adult-tibial-plateau-1',
        defaultManagement: 'operative',
        keyFeatures: [
          'Highest association with lateral meniscus tear (~50%)',
          'Requires subchondral elevation + bone graft/substitute + lateral buttress plate',
          'Check for lipohemarthrosis on cross-table lateral X-ray',
        ],
      },
      {
        id: 'schatzker-3',
        name: 'Schatzker III (Pure Lateral Depression)',
        shortLabel: 'Schatzker III',
        description:
          'Isolated central depression of the lateral articular surface with an intact outer lateral cortical rim. Typical of elderly osteoporotic patients.',
        mechanism: 'Low-energy valgus/axial load onto osteoporotic bone.',
        diagramKey: 'adult-tibial-plateau-2',
        defaultManagement: 'depends',
        keyFeatures: [
          'Outer lateral cortex remains intact (no split)',
          'Evaluate joint stability in extension and slight flexion (varus/valgus stress)',
          'Operate if instability, depression >2–3 mm (active), or widening >5 mm',
        ],
      },
      {
        id: 'schatzker-4',
        name: 'Schatzker IV (Medial Plateau)',
        shortLabel: 'Schatzker IV',
        description:
          'Medial tibial plateau split or depression fracture. Represents a high-energy knee fracture-dislocation equivalent with HIGHEST neurovascular injury risk.',
        mechanism: 'High-energy varus + axial load.',
        diagramKey: 'adult-tibial-plateau-3',
        defaultManagement: 'operative',
        keyFeatures: [
          'Often involves tibial spines/ACL avulsion and lateral collateral ligament tear',
          'HIGH risk of popliteal artery & peroneal nerve injury (mandatory ABI +/- CTA)',
          'Requires medial/posteromedial antiglide buttress plating',
        ],
      },
      {
        id: 'schatzker-5',
        name: 'Schatzker V (Bicondylar)',
        shortLabel: 'Schatzker V',
        description:
          'Both medial and lateral tibial plateaus fractured, with intact continuity between the metaphysis and diaphysis.',
        mechanism: 'High-energy axial loading (fall from height, MVC).',
        diagramKey: 'adult-tibial-plateau-4',
        defaultManagement: 'operative',
        keyFeatures: [
          'Usually severe soft-tissue envelope injury',
          'Stage with knee-spanning external fixator until wrinkle sign returns (1–3 weeks)',
          'Definitive dual-incision (medial + lateral) ORIF to prevent varus collapse',
        ],
      },
      {
        id: 'schatzker-6',
        name: 'Schatzker VI (Metaphyseal-Diaphyseal Dissociation)',
        shortLabel: 'Schatzker VI',
        description:
          'Bicondylar/articular fracture PLUS transverse/oblique fracture separating the articular block from the tibial shaft. Highest compartment syndrome and soft-tissue risk.',
        mechanism: 'Extreme high-energy axial + bending trauma.',
        diagramKey: 'adult-tibial-plateau-5',
        defaultManagement: 'operative',
        keyFeatures: [
          'Complete loss of continuity between knee joint and tibial shaft',
          'Very high risk of compartment syndrome, blisters, and infection',
          'Mandatory staged spanning ex-fix ("span-scan-plan") followed by dual plating or ring fixator',
        ],
      },
    ],
    imaging: {
      standardViews: [
        'AP and cross-table lateral knee (look for lipohemarthrosis — fat-fluid level indicates intra-articular fracture)',
        'Full-length tibia/fibula views to rule out shaft extension',
      ],
      specialViews: [
        '40° internal and external oblique knee views (better profiles medial vs lateral condyles)',
        '10–15° caudal tilt plateau view (matches natural posterior tibial slope to measure true depression)',
      ],
      advancedImaging: [
        'CT knee with 2D/3D reconstructions — mandatory for surgical planning; in high-energy Schatzker IV–VI obtain AFTER spanning ex-fix traction ("span-scan-plan")',
        'CTA lower extremity if ABI <0.9, pulse deficit, or Schatzker IV/VI fracture-dislocation pattern',
        'MRI knee (select cases) to evaluate meniscal, ACL/PCL, and collateral ligament tears',
      ],
      radiographicParameters: [
        {
          name: 'Articular Step-off / Depression',
          normalValue: '0 mm',
          acceptableLimit: '< 2–3 mm (some low-demand tolerate up to 5–10 mm if stable)',
          clinicalSignificance:
            'Depression >2–3 mm alters contact pressure and promotes post-traumatic osteoarthritis and valgus/varus instability.',
        },
        {
          name: 'Condylar Widening',
          normalValue: 'Matches distal femoral condyle width',
          acceptableLimit: '< 5 mm widening',
          clinicalSignificance:
            'Widening >5 mm produces incongruence and meniscal instability requiring buttress reduction.',
        },
        {
          name: 'Posterior Tibial Slope & Mechanical Axis',
          normalValue: 'Slope 6–10° | Neutral mechanical axis',
          acceptableLimit: '< 5 deg mechanical axis deviation',
          clinicalSignificance:
            'Restoring posterior slope (6–10°) and mechanical axis (<5°) prevents instability and early arthritis.',
        },
        {
          name: 'Ankle-Brachial Index (ABI)',
          normalValue: '>= 0.9',
          acceptableLimit: '>= 0.9 (< 0.9 requires immediate CTA)',
          clinicalSignificance:
            'Screens for occult popliteal artery intimal tear or occlusion in Schatzker IV–VI and knee dislocation equivalents.',
        },
      ],
    },
    decisionCriteria: [
      {
        id: 'tp-1',
        label: 'Open fracture, compartment syndrome, or vascular injury',
        category: 'absolute-op',
        rationale:
          'Emergent surgical debridement, 4-compartment fasciotomy, vascular repair/shunt, and spanning external fixator.',
      },
      {
        id: 'tp-2',
        label: 'Schatzker IV (medial plateau), V (bicondylar), or VI (dissociation)',
        category: 'absolute-op',
        rationale:
          'High mechanical instability and varus collapse risk require anatomic dual-column or medial buttress plating (staged via ex-fix if swollen).',
      },
      {
        id: 'tp-3',
        label: 'Joint depression >2–3 mm, widening >5 mm, or varus/valgus instability >10 deg',
        category: 'absolute-op',
        rationale:
          'Restoring articular congruity and mechanical alignment prevents rapid post-traumatic osteoarthritis.',
      },
      {
        id: 'tp-4',
        label: 'Severe soft-tissue swelling or fracture blisters',
        category: 'relative-op',
        rationale:
          'Temporary knee-spanning external fixator allows soft tissues to recover (wrinkle sign) before definitive ORIF (1–3 weeks).',
      },
      {
        id: 'tp-5',
        label: 'Minimally displaced Schatzker I/III (<2 mm depression, <5 mm widening, stable knee)',
        category: 'non-op-favored',
        rationale:
          'Hinged knee brace with NWB 6–12 weeks and early gentle ROM yields excellent outcomes.',
      },
    ],
    indications: {
      nonOperative: [
        'Minimally displaced (<2–3 mm depression, <5 mm widening) stable lateral plateau fracture',
        'No varus/valgus instability (<10 deg) in extension',
        'Low-demand/medically fragile patient with stable Schatzker III fracture',
      ],
      operativeAbsolute: [
        'Articular step-off/depression >2–3 mm or condylar widening >5 mm',
        'All Schatzker IV (medial), V (bicondylar), and VI fractures',
        'Varus/valgus instability >10 deg in full extension',
        'Open fracture, compartment syndrome, or popliteal artery injury',
      ],
      operativeRelative: [
        'Meniscal tear requiring concurrent repair or extraction during ORIF',
        'Ipsilateral shaft fracture ("floating knee")',
      ],
    },
    management: {
      erInitial: [
        'Serial neurovascular and 4-compartment checks (DO NOT miss compartment syndrome)',
        'Measure bilateral ABI (if <0.9, order urgent CTA to rule out popliteal artery injury)',
        'Immobilize in well-padded knee immobilizer or posterior long-leg splint with elevation above heart',
        'Strict NPO if urgent spanning external fixator ("span-scan-plan") or fasciotomy is anticipated',
        'Avoid tight circumferential casts during acute swelling phase',
      ],
      nonOperativeProtocol: [
        'Hinged knee brace unlocked for early active-assisted ROM (0–90° -> full) to prevent arthrofibrosis',
        'Non-weight-bearing (NWB) for 6–12 weeks with serial radiographs at 1, 2, 6, and 12 weeks',
        'Gradual progression to WBAT once radiographic callus/consolidation is seen',
      ],
      operativeOptions: [
        'Staged knee-spanning external fixator (place pins outside definitive plating zone) for soft-tissue resuscitation (1–3 weeks)',
        'Lateral periarticular locking/buttress plate + subchondral raft/lag screws + void filler (Schatzker I–III)',
        'Posteromedial/medial antiglide buttress plate (Schatzker IV — mandatory for shear fragment)',
        'Dual-incision (anterolateral + posteromedial) ORIF or circular Ilizarov ring fixator (Schatzker V–VI); primary TKA option (>65 yrs osteoporotic)',
      ],
      complications: [
        'Acute compartment syndrome (7–20%; highest in Schatzker IV/VI)',
        'Post-traumatic osteoarthritis (25–35%), knee stiffness (10–25%), loss of reduction (5–30%)',
        'Deep surgical site infection (2–11%) and DVT (6–9%)',
        'Popliteal artery injury (ABI <0.9 -> arteriogram, esp. Schatzker IV), peroneal nerve palsy, ACL tear (25% IV/VI)',
      ],
    },
  },
  {
    id: 'adult-tibial-shaft',
    name: 'Tibial Shaft Fracture',
    region: 'Lower Leg / Tibia',
    patientGroup: 'adult',
    views: ['anterior'],
    orthobulletsUrl: 'https://www.orthobullets.com/trauma/1045/tibial-shaft-fractures',
    summary:
      'The most common long-bone fracture in adults. Because the anteromedial tibia is subcutaneous, open fractures and acute compartment syndrome are major risks. Closed stable fractures within strict alignment criteria (<5° varus/valgus, <10° AP, <1 cm shortening) may be casted; displaced or open fractures are treated with reamed locked intramedullary (IM) nailing.',
    epidemiology:
      'High-energy trauma (MVC, pedestrian struck, sports) in young males and low-energy torsional falls in older adults. Up to 25% of tibial shaft fractures are open; compartment syndrome occurs in 2–9% (more common in closed high-energy fractures than open).',
    redFlags: {
      urgentConsult: [
        'Acute compartment syndrome (anterior/deep posterior compartments most common) — pain out of proportion, pain with passive toe stretch, tense compartments; emergent 2-incision 4-compartment fasciotomy',
        'Open fracture (Gustilo-Anderson I–IIIC) — immediate IV antibiotics (<1–3h), tetanus, gross contaminant removal, sterile saline dressing, urgent OR I&D',
        'Vascular injury (Gustilo IIIC — absent pulses after reduction/realignment, ABI <0.9)',
        'Severe soft-tissue stripping / crush injury requiring early Plastic Surgery flap coordination',
      ],
      neurovascularExam: [
        'Check DP and PT pulses and calculate ABI if asymmetric or absent',
        'Test deep peroneal nerve (EHL, first dorsal web space), superficial peroneal (foot eversion, lateral dorsum), and tibial nerve (plantarflexion, sole)',
        'Serial compartment exams q2h in acute phase — remember: pain with passive stretch is earliest reliable sign; loss of pulse is a LATE sign',
        'Always inspect ENTIRE skin envelope (including posterior leg) for occult "poke-hole" open wounds',
      ],
      compartmentRisk: 'high',
      openFxNote:
        'Gustilo-Anderson Antibiotic Timing (give ASAP, ideally <1h of arrival): Type I/II = Cefazolin (1st-gen cephalosporin; clindamycin/vancomycin if beta-lactam allergic). Type III = Cefazolin + Gentamicin (or Ceftriaxone). Farm/soil/standing water contamination = ADD Penicillin or Piperacillin-Tazobactam/Metronidazole for Clostridium coverage.',
    },
    classificationSystem: 'Gustilo-Anderson Open (I–IIIC), Tscherne Closed (0–III) & AO/OTA 42 (A/B/C)',
    subtypes: [
      {
        id: 'closed-stable',
        name: 'Closed Stable / Minimally Displaced (AO 42A)',
        shortLabel: 'Closed Stable',
        description:
          'Closed low-energy spiral or transverse fracture meeting acceptable alignment criteria after closed reduction.',
        mechanism: 'Low-energy torsional injury or direct blow.',
        diagramKey: 'adult-tibial-shaft-0',
        defaultManagement: 'non-operative',
        keyFeatures: [
          '<5° varus/valgus, <10° anterior/posterior, <1 cm shortening, <5–10° rotation',
          'Can be managed in long-leg cast (4–6 wk) then Sarmiento patellar-tendon-bearing (PTB) functional brace',
          'Requires close weekly radiographic follow-up for first 3–4 weeks',
        ],
      },
      {
        id: 'gustilo-1',
        name: 'Gustilo-Anderson Type I',
        shortLabel: 'Gustilo I',
        description:
          'Open fracture with clean skin laceration <1 cm (typically "inside-out" spike), minimal soft-tissue damage, and simple fracture pattern.',
        mechanism: 'Low-energy bending/torsional trauma with sharp bone spike.',
        diagramKey: 'adult-tibial-shaft-1',
        defaultManagement: 'operative',
        keyFeatures: [
          'Wound <1 cm, clean, minimal stripping',
          'Antibiotics: Cefazolin x 24–48h after closure',
          'Definitive care: urgent I&D + primary reamed IM nailing',
        ],
      },
      {
        id: 'gustilo-2',
        name: 'Gustilo-Anderson Type II',
        shortLabel: 'Gustilo II',
        description:
          'Open fracture with laceration >1 cm (typically 1–10 cm) without extensive soft-tissue damage, flaps, or avulsions.',
        mechanism: 'Moderate-energy trauma.',
        diagramKey: 'adult-tibial-shaft-2',
        defaultManagement: 'operative',
        keyFeatures: [
          'Wound 1–10 cm, moderate soft-tissue contusion',
          'Antibiotics: Cefazolin',
          'Urgent I&D + primary IM nailing (or ex-fix if gross contamination)',
        ],
      },
      {
        id: 'gustilo-3a',
        name: 'Gustilo-Anderson Type IIIA',
        shortLabel: 'Gustilo IIIA',
        description:
          'High-energy open fracture (wound often >10 cm, severe comminution/contamination, or farm/ballistic) WITH adequate soft-tissue coverage of bone.',
        mechanism: 'High-energy MVC, crush, gunshot, or agricultural injury.',
        diagramKey: 'adult-tibial-shaft-3',
        defaultManagement: 'operative',
        keyFeatures: [
          'Bone can be covered primarily or with delayed primary closure (NO flap required)',
          'Antibiotics: Cefazolin + Gentamicin (or Ceftriaxone); add anaerobic coverage for soil/farm',
          'Definitive care: urgent serial I&D + IM nailing (or staged ex-fix)',
        ],
      },
      {
        id: 'gustilo-3b',
        name: 'Gustilo-Anderson Type IIIB',
        shortLabel: 'Gustilo IIIB',
        description:
          'High-energy open fracture with extensive periosteal stripping and soft-tissue loss requiring a local rotational or free FLAP for bone coverage.',
        mechanism: 'Severe high-energy crush or drag injury.',
        diagramKey: 'adult-tibial-shaft-4',
        defaultManagement: 'operative',
        keyFeatures: [
          'Exposed bone cannot be closed primarily — requires Plastic Surgery flap (<7 days ideally)',
          'Antibiotics: Cefazolin + Gentamicin (+ anaerobes if soil)',
          'Initial spanning ex-fix + serial I&D + wound VAC -> convert to nail + flap',
        ],
      },
      {
        id: 'gustilo-3c',
        name: 'Gustilo-Anderson Type IIIC',
        shortLabel: 'Gustilo IIIC',
        description:
          'Any open tibial shaft fracture with an associated ARTERIAL injury requiring vascular repair to save the limb.',
        mechanism: 'Catastrophic high-energy trauma / crush.',
        diagramKey: 'adult-tibial-shaft-5',
        defaultManagement: 'operative',
        keyFeatures: [
          'Absent distal pulses / ischemic limb (6-hour warm ischemia window)',
          'Emergent vascular shunt -> bony stabilization (ex-fix) -> definitive arterial repair + 4-compartment fasciotomy',
          'Assess Mess score / multidisciplinary discussion (salvage vs amputation)',
        ],
      },
    ],
    imaging: {
      standardViews: [
        'AP and lateral full-length tibia/fibula (must include knee AND ankle joints)',
        'Dedicated ankle views if spiral distal-third tibial fracture (screen for associated posterior malleolus fracture!)',
      ],
      specialViews: [
        'Post-reduction orthogonal views in splint/cast to verify alignment',
      ],
      advancedImaging: [
        'CT ankle if distal-third spiral tibia fracture (25–60% incidence of occult posterior malleolus fracture) or plateau/plafond extension',
        'CTA lower extremity if Gustilo IIIC / non-dopplerable pulses / ABI <0.9',
      ],
      radiographicParameters: [
        {
          name: 'Varus / Valgus Angulation',
          normalValue: '0 deg',
          acceptableLimit: '< 5 deg',
          clinicalSignificance:
            'Coronal malunion >5 deg alters tibiotalar and knee contact forces, accelerating arthritis.',
        },
        {
          name: 'Anterior / Posterior Angulation (Sagittal)',
          normalValue: '0 deg',
          acceptableLimit: '< 10 deg',
          clinicalSignificance:
            'Proximal third fractures tend to drift into apex-anterior (procurvatum) and valgus deformity during nailing.',
        },
        {
          name: 'Shortening / Distraction',
          normalValue: '0 cm',
          acceptableLimit: '< 1 cm shortening',
          clinicalSignificance:
            'Shortening >1 cm causes noticeable limp; distraction increases nonunion risk.',
        },
        {
          name: 'Rotational Alignment',
          normalValue: 'Symmetric to contralateral leg (10–20° external)',
          acceptableLimit: '< 5–10 deg difference',
          clinicalSignificance:
            'Assess clinically with foot-thigh angle compared to uninjured side.',
        },
      ],
    },
    decisionCriteria: [
      {
        id: 'ts-1',
        label: 'Open fracture (Gustilo I–IIIC) or compartment syndrome',
        category: 'absolute-op',
        rationale:
          'Emergent IV antibiotics, I&D, +/- fasciotomy, and operative stabilization (IM nail or spanning ex-fix).',
      },
      {
        id: 'ts-2',
        label: 'Unacceptable alignment (>=5° varus/valgus, >=10° AP, >=1 cm shortening)',
        category: 'absolute-op',
        rationale:
          'Locked IM nailing restores mechanical axis and prevents symptomatic malunion.',
      },
      {
        id: 'ts-3',
        label: 'Ipsilateral femur fracture ("floating knee"), segmental fx, or polytrauma',
        category: 'absolute-op',
        rationale:
          'Rigid fixation allows early mobilization, pulmonary care, and nursing.',
      },
      {
        id: 'ts-4',
        label: 'Distal or proximal third fracture with intra-articular extension',
        category: 'relative-op',
        rationale:
          'Suprapatellar IM nailing (with blocking/Poller screws) or MIPO plating helps prevent apex-anterior/valgus malreduction.',
      },
      {
        id: 'ts-5',
        label: 'Closed, low-energy, axially stable fracture meeting all alignment limits',
        category: 'non-op-favored',
        rationale:
          'Long-leg cast transitioning to Sarmiento PTB functional brace achieves high union rates without surgical morbidity.',
      },
    ],
    indications: {
      nonOperative: [
        'Closed, low-energy fracture meeting ALL alignment limits: <5° varus/valgus, <10° AP, <1 cm shortening, <5–10° rotation',
        'High surgical risk patient with reducible stable fracture',
      ],
      operativeAbsolute: [
        'Open fractures (Gustilo I–IIIC)',
        'Associated acute compartment syndrome or vascular injury',
        'Unacceptable alignment failing closed reduction',
        'Floating knee, segmental fracture, bilateral tibial shaft fractures',
      ],
      operativeRelative: [
        'High-demand athlete wanting earlier weight-bearing and return to function',
        'Distal/proximal metadiaphyseal fractures prone to loss of reduction in cast',
      ],
    },
    management: {
      erInitial: [
        'Open fracture: give IV antibiotics ASAP (<1h), update tetanus, remove gross debris, cover with sterile moist saline gauze (do NOT repeatedly probe or photograph unnecessarily), align limb, splint',
        'Document complete skin exam, DP/PT pulses (ABI), and peroneal/tibial nerve exam',
        'Perform serial compartment exams; avoid tight circumferential dressings/casts during swelling',
        'Keep leg elevated slightly (at heart level — NOT excessively high if compartment pressure is borderline!)',
      ],
      nonOperativeProtocol: [
        'Long-leg cast (knee flexed 0–5° to 10°) for 4–6 weeks, NWB/TTWB initially',
        'Transition to Sarmiento patellar-tendon-bearing (PTB) functional brace as pain/callus allow with progressive WBAT',
        'Weekly radiographs for first 3–4 weeks to detect early loss of alignment (requires conversion to IM nail)',
      ],
      operativeOptions: [
        'Reamed, statically locked IM nail (suprapatellar approach preferred for proximal-third & ease of imaging; infrapatellar alternative)',
        'Poller (blocking) screws for proximal/distal-third fractures to control alignment',
        'Temporary spanning external fixator (severe Gustilo IIIB/C, gross contamination, damage control)',
        'Minimally invasive plate osteosynthesis (MIPO) — select distal/proximal metadiaphyseal patterns',
      ],
      complications: [
        'Acute compartment syndrome (8.1% diaphyseal; range 1–9% — CAN occur in open fractures!)',
        'Anterior knee pain (>30–50% after IM nailing; lower with suprapatellar/semiextended approach)',
        'Malunion (8–10% overall; up to 50% valgus/procurvatum in proximal 1/3 fractures)',
        'Nonunion (2–10%; ~1% closed non-op), malrotation, deep infection (~5%)',
      ],
    },
  },
  {
    id: 'adult-ankle',
    name: 'Ankle Fracture',
    region: 'Ankle',
    patientGroup: 'adult',
    views: ['anterior', 'posterior'],
    zoomRegion: 'foot-ankle',
    orthobulletsUrl: 'https://www.orthobullets.com/trauma/1047/ankle-fractures',
    summary:
      'Rotational injuries disrupting the bony-ligamentous ankle mortise (medial/lateral/posterior malleoli, deltoid ligament, and tibiofibular syndesmosis). Treatment hinges strictly on mortise stability: isolated nondisplaced Weber A/B fractures with a normal medial clear space (<4 mm) heal in a boot/cast, while bimalleolar, bimalleolar-equivalent, trimalleolar, or syndesmotic injuries (Weber C / Maisonneuve) require ORIF.',
    epidemiology:
      'Among the most common adult fractures (~10% of all fractures). Supination-External Rotation (SER) is the most common Lauge-Hansen pattern (~40–75%). Diabetic patients with neuropathy have markedly higher rates of infection, Charcot neuroarthropathy, and fixation failure.',
    redFlags: {
      urgentConsult: [
        'Dislocated / subluxated ankle with tented, blanched skin — perform IMMEDIATE closed reduction in ER BEFORE obtaining X-rays to prevent skin necrosis',
        'Open ankle fracture (IV antibiotics + urgent I&D + spanning ex-fix or ORIF)',
        'Compromised vascular supply (absent DP/PT pulses) or compartment syndrome of the foot/leg',
        'Unstable Bosworth fracture-dislocation (fibula trapped behind posterior tibia — irreducible closed, needs urgent OR)',
      ],
      neurovascularExam: [
        'Check DP and PT pulses pre- and post-reduction (document capillary refill of toes)',
        'Inspect medial skin over medial malleolus for blanching/tenting (emergency reduction)',
        'Palpate PROXIMAL fibula (head/neck) on EVERY ankle injury with medial widening to rule out Maisonneuve fracture!',
        'Assess diabetic neuropathy (monofilament) — alters fixation strategy (stronger/longer constructs, prolonged NWB)',
      ],
      compartmentRisk: 'low',
      openFxNote:
        'Open ankle fractures require immediate IV antibiotics (cefazolin; add gentamicin for Gustilo III), tetanus, sterile moist dressing, immediate closed reduction, and urgent surgical debridement.',
    },
    classificationSystem: 'Danis-Weber / AO 44 (A/B/C) & Lauge-Hansen (SER / PER / SAD / PAB)',
    subtypes: [
      {
        id: 'weber-a',
        name: 'Danis-Weber A (Infrasyndesmotic / SAD)',
        shortLabel: 'Weber A',
        description:
          'Transverse avulsion fracture of the lateral malleolus BELOW the level of the tibiotalar joint/syndesmosis. Syndesmosis is always intact.',
        mechanism: 'Supination-Adduction (SAD) — inversion of a supinated foot.',
        diagramKey: 'adult-ankle-0',
        defaultManagement: 'non-operative',
        keyFeatures: [
          'Below the plafond; syndesmosis intact',
          'If isolated & nondisplaced: CAM boot / functional brace, WBAT',
          'Watch for associated vertical medial malleolar fracture (SAD Stage 2) — requires ORIF with antiglide buttress screws!',
        ],
      },
      {
        id: 'weber-b-stable',
        name: 'Danis-Weber B — Isolated Stable (SER II)',
        shortLabel: 'Weber B (Stable)',
        description:
          'Oblique/spiral distal fibular fracture starting AT the level of the syndesmosis (anteroinferior to posterosuperior) with an intact deep deltoid ligament.',
        mechanism: 'Supination-External Rotation (SER Stage 2).',
        diagramKey: 'adult-ankle-1',
        defaultManagement: 'non-operative',
        keyFeatures: [
          'Medial clear space <4 mm on gravity/external rotation stress or weight-bearing X-ray',
          'Treated non-operatively in short-leg cast or CAM boot, WBAT',
          'Check medial tenderness — poor predictor alone; confirm with stress view',
        ],
      },
      {
        id: 'weber-b-unstable',
        name: 'Danis-Weber B — Unstable (SER IV / Bimalleolar Equiv)',
        shortLabel: 'Weber B (Unstable)',
        description:
          'Weber B fibula fracture WITH either a medial malleolar fracture (bimalleolar) OR deep deltoid ligament tear (bimalleolar-equivalent), +/- posterior malleolus (trimalleolar).',
        mechanism: 'Supination-External Rotation (SER Stages 3–4).',
        diagramKey: 'adult-ankle-2',
        defaultManagement: 'operative',
        keyFeatures: [
          'Medial clear space >=4 mm (or >1 mm wider than superior clear space) = UNSTABLE mortise',
          '1 mm lateral talar shift reduces tibiotalar contact area by ~42%!',
          'Requires anatomic ORIF of lateral (and medial +/- posterior) malleolus',
        ],
      },
      {
        id: 'weber-c',
        name: 'Danis-Weber C (Suprasyndesmotic / PER)',
        shortLabel: 'Weber C',
        description:
          'Fibular fracture ABOVE the level of the syndesmosis. Always associated with syndesmotic disruption and high risk of talar shift/instability.',
        mechanism: 'Pronation-External Rotation (PER) or Pronation-Abduction (PAB).',
        diagramKey: 'adult-ankle-3',
        defaultManagement: 'operative',
        keyFeatures: [
          'High risk of syndesmosis instability (test intraoperatively with Cotton/hook test)',
          'Restores fibular length and mortise; requires syndesmotic screws or TightRope suture-button',
          'Include full-length tibia/fibula X-ray to confirm fracture level',
        ],
      },
      {
        id: 'maisonneuve',
        name: 'Maisonneuve Fracture (Proximal Fibula + Syndesmosis)',
        shortLabel: 'Maisonneuve',
        description:
          'Proximal third fibula fracture combined with complete interosseous membrane tear, syndesmotic disruption, and medial malleolar/deltoid injury. Classic missed injury!',
        mechanism: 'Pronation-External Rotation (PER Stage 3–4).',
        diagramKey: 'adult-ankle-4',
        defaultManagement: 'operative',
        keyFeatures: [
          'Tenderness at PROXIMAL fibular neck on ankle exam',
          'Ankle X-ray may show isolated medial widening with "normal" distal fibula',
          'DO NOT fix proximal fibula (risks peroneal nerve) — stabilize SYNDESMOSIS distally with screws/suture-button',
        ],
      },
    ],
    imaging: {
      standardViews: [
        'AP ankle (true AP)',
        'Mortise view (15–20° internal rotation — best view for medial clear space, talocrural angle, tibiofibular overlap)',
        'Lateral ankle (check talar dome congruity, posterior malleolus size)',
      ],
      specialViews: [
        'Gravity stress or manual external rotation stress mortise view (distinguishes stable SER II from unstable SER IV)',
        'Weight-bearing AP/mortise view (emerging gold standard for borderline isolated Weber B fractures)',
        'Full-length tibia/fibula AP/lateral if proximal fibular tenderness (Maisonneuve) or high Weber C',
      ],
      advancedImaging: [
        'CT ankle (when posterior malleolus fracture, pilon variant, or complex intra-articular impaction/comminution is suspected)',
      ],
      radiographicParameters: [
        {
          name: 'Medial Clear Space (Mortise)',
          normalValue: '<= 4 mm (within 1 mm of superior clear space)',
          acceptableLimit: '<= 4 mm (> 5 mm on ER stress = deltoid rupture)',
          clinicalSignificance:
            'Widening >4 mm (>5 mm on dynamic/gravity ER stress) indicates deep deltoid rupture and unstable mortise requiring ORIF.',
        },
        {
          name: 'Tibiofibular Clear Space (AP & Mortise)',
          normalValue: '< 6 mm (measured 1 cm above plafond)',
          acceptableLimit: '< 6 mm (> 5 mm AP = fix syndesmosis)',
          clinicalSignificance:
            'Widening >=6 mm (>5 mm AP) confirms syndesmotic disruption (Weber B: 40–50%; Weber C: >80%); verify Shenton line / Dime sign.',
        },
        {
          name: 'Tibiofibular Overlap',
          normalValue: '> 6 mm (AP) | > 1 mm (Mortise)',
          acceptableLimit: '>= 6 mm AP; >= 1 mm Mortise',
          clinicalSignificance:
            'Loss of overlap confirms syndesmosis separation or fibular displacement.',
        },
        {
          name: 'Talocrural Angle',
          normalValue: '83 deg +/- 4 deg (within 2–3 deg of contralateral)',
          acceptableLimit: '< 5 deg difference vs contralateral side',
          clinicalSignificance:
            'Measures fibular length; shortening/valgus tilt >2–3 mm causes talar shift and rapid arthritis.',
        },
      ],
    },
    decisionCriteria: [
      {
        id: 'ak-1',
        label: 'Ankle dislocation, open fracture, or Bosworth locked dislocation',
        category: 'absolute-op',
        rationale:
          'Immediate ER reduction for tented skin/dislocation; urgent OR for open wounds or irreducible Bosworth.',
      },
      {
        id: 'ak-2',
        label: 'Medial clear space >=4 mm, bimalleolar, trimalleolar, or Weber C / Maisonneuve',
        category: 'absolute-op',
        rationale:
          'Unstable mortise leads to talar shift (1 mm shift reduces contact area by 42%) and rapid post-traumatic arthritis.',
      },
      {
        id: 'ak-3',
        label: 'Posterior malleolus involving >25% of joint surface or syndesmotic instability',
        category: 'relative-op',
        rationale:
          'Fixing the posterior malleolus restores the posterior incisura/PITFL and often stabilizes the syndesmosis directly.',
      },
      {
        id: 'ak-4',
        label: 'Isolated nondisplaced Weber A or SER II Weber B (normal stress/WB mortise)',
        category: 'non-op-favored',
        rationale:
          'Intact deep deltoid maintains mortise congruity; CAM boot/cast with WBAT yields equivalent outcomes to surgery.',
      },
    ],
    indications: {
      nonOperative: [
        'Isolated nondisplaced Weber A (avulsion below plafond)',
        'Isolated Weber B (SER II) with intact deep deltoid (medial clear space <4 mm on gravity stress or weight-bearing X-ray)',
        'Nondisplaced isolated medial malleolar fracture (very rare; usually surgical)',
      ],
      operativeAbsolute: [
        'Any talar shift or medial clear space >=4 mm',
        'Bimalleolar, bimalleolar-equivalent, and trimalleolar fractures',
        'Weber C and Maisonneuve fractures with syndesmotic disruption',
        'Open fractures, irreducible dislocations (Bosworth), or vertical SAD medial shear fractures',
      ],
      operativeRelative: [
        'Posterior malleolus >25% articular surface (or smaller if syndesmosis/talar subluxation persists)',
        'Elderly diabetic/neuropathic patients (consider augmented fixation or fibular IM nail for lower wound complication)',
      ],
    },
    management: {
      erInitial: [
        'If dislocated or skin is tented/blanched: perform IMMEDIATE closed reduction under sedation BEFORE waiting for radiographs',
        'Apply well-padded sugar-tong/stirrup + posterior ("AO") short-leg splint in neutral dorsiflexion (90°)',
        'Palpate proximal fibula on EVERY ankle injury (rule out Maisonneuve!)',
        'Elevate above heart level, apply ice, and inspect skin for fracture blisters (delay ORIF if severe hemorrhagic blisters)',
      ],
      nonOperativeProtocol: [
        'CAM boot or short-leg walking cast for 6 weeks; WBAT as tolerated (SER II / Weber A)',
        'Repeat mortise X-rays at 1–2 weeks to verify zero delayed talar shift',
        'Transition to ankle brace + PT for ROM, proprioception, and peroneal strengthening',
      ],
      operativeOptions: [
        'Lateral malleolus: lag screw + neutralization plate (or posterior antiglide plate / IM nail) to restore exact length & rotation',
        'Medial malleolus: 2 partially threaded cancellous screws (or buttress plate for vertical SAD shear)',
        'Posterior malleolus (>25% or >2 mm stepoff): direct posterolateral antiglide plate or AP lag screws',
        'Syndesmosis (Weber C / Maisonneuve / positive Cotton hook test): 1–2 3.5/4.5 mm screws or TightRope suture-button, 2–4 cm above joint angled 20–30° PA',
        'Diabetic neuropathy: enhanced quadricortical fixation + prolonged NWB 8–12 weeks',
      ],
      complications: [
        'Superficial peroneal nerve (SPN) injury (10–15%) and peroneal tendonitis',
        'Symptomatic lateral hardware (~20%) and post-traumatic ankle osteoarthritis',
        'Wound breakdown / deep infection (1–2% baseline; up to 20% in diabetic neuropathy/PVD)',
        'Malunion (shortened/externally rotated fibula -> persistent talar shift) and open fracture (2%)',
      ],
    },
  },
  {
    id: 'adult-calcaneus',
    name: 'Calcaneus Fracture',
    region: 'Hindfoot / Calcaneus',
    patientGroup: 'adult',
    views: ['posterior'],
    zoomRegion: 'foot-ankle',
    orthobulletsUrl: 'https://www.orthobullets.com/trauma/1051/calcaneus-fractures',
    summary:
      'Most common tarsal bone fracture, typically resulting from high-energy axial load (fall from height). Always screen the lumbar spine (10–15% concurrent vertebral burst/compression fracture) and contralateral calcaneus. Key radiographic metrics are Böhler’s angle (20–40°) and Gissane’s angle (120–145°); Sanders CT classification guides surgery, performed ONLY after swelling subsides ("wrinkle sign" positive).',
    epidemiology:
      'Represents ~60% of all tarsal bone fractures and ~2% of all adult fractures. Classic "lover’s fracture" (fall from height landing on heels): ~10–15% have concurrent thoracolumbar spine fractures and ~5–10% are bilateral.',
    redFlags: {
      urgentConsult: [
        'Displaced posterior tuberosity avulsion ("tongue-type" fracture) tenting posterior heel skin — SURGICAL EMERGENCY (urgent reduction/fixation within hours to prevent full-thickness heel necrosis!)',
        'Open calcaneus fracture (especially medial plantar wound — high amputation/infection risk)',
        'Foot compartment syndrome (~10% incidence — deep central compartment; pain with passive toe stretch, plantar ecchymosis; emergent fasciotomy if diagnosed)',
        'Associated unstable thoracolumbar spine fracture (screen whole spine!)',
      ],
      neurovascularExam: [
        'Check DP and PT pulses and capillary refill to all toes',
        'Assess posterior tibial nerve (sole sensation, intrinsic toe flexion) and sural nerve (lateral foot)',
        'Inspect posterior heel skin for blanching/tenting (tongue-type avulsion emergency) and check for "wrinkle sign" over lateral hindfoot',
        'Evaluate for foot compartment syndrome (swollen, rock-hard plantar arch, pain on passive MTP stretch)',
      ],
      compartmentRisk: 'high',
      openFxNote:
        'Open calcaneus fractures (typically medial plantar laceration from sustentaculum/tuberosity exit) carry high rates of osteomyelitis and soft-tissue necrosis; immediate IV antibiotics, urgent I&D, and provisional K-wire alignment are mandatory.',
    },
    classificationSystem: 'Sanders CT (I–IV), Essex-Lopresti & Beavis Tuberosity (1 Sleeve / 2 Beak / 3 Infrabursal)',
    subtypes: [
      {
        id: 'sanders-1',
        name: 'Sanders Type I (Nondisplaced)',
        shortLabel: 'Sanders I',
        description:
          'All intra-articular fractures with <2 mm displacement of the posterior facet, regardless of number of fracture lines.',
        mechanism: 'Lower-energy axial heel load.',
        diagramKey: 'adult-calcaneus-0',
        defaultManagement: 'non-operative',
        keyFeatures: [
          'Posterior facet displacement <2 mm on semicoronal CT',
          'Maintains near-normal Böhler angle and heel width',
          'Managed non-operatively with early ROM and NWB 6–10 weeks',
        ],
      },
      {
        id: 'sanders-2',
        name: 'Sanders Type II (2-Part Posterior Facet)',
        shortLabel: 'Sanders II',
        description:
          'Single intra-articular fracture line through the posterior facet creating 2 displaced articular fragments (>2 mm). Subdivided A (lateral), B (central), C (medial).',
        mechanism: 'High-energy axial load (fall from height, MVC).',
        diagramKey: 'adult-calcaneus-1',
        defaultManagement: 'operative',
        keyFeatures: [
          'Displaced 2-part posterior facet with depressed Böhler angle',
          'Best surgical candidate for anatomic ORIF (sinus tarsi or extensile lateral approach)',
          'Subtalar joint congruity correlates strongly with functional outcome',
        ],
      },
      {
        id: 'sanders-3',
        name: 'Sanders Type III (3-Part Posterior Facet)',
        shortLabel: 'Sanders III',
        description:
          'Two intra-articular fracture lines creating 3 displaced articular fragments (includes a centrally depressed fragment). Subdivided AB, AC, BC.',
        mechanism: 'Severe high-energy axial compression.',
        diagramKey: 'adult-calcaneus-2',
        defaultManagement: 'operative',
        keyFeatures: [
          'Centrally impacted posterior facet fragment + widened/varus heel',
          'Operative ORIF improves hindfoot shape and reduces late shoe-wear problems',
          'Higher risk of late subtalar arthritis compared to Sanders II',
        ],
      },
      {
        id: 'sanders-4',
        name: 'Sanders Type IV (Comminuted, >=4 Parts)',
        shortLabel: 'Sanders IV',
        description:
          'Severely comminuted intra-articular fracture with >=3 fracture lines (>=4 displaced fragments) of the posterior facet. Highest subtalar arthritis risk.',
        mechanism: 'Extreme high-energy axial crush.',
        diagramKey: 'adult-calcaneus-3',
        defaultManagement: 'depends',
        keyFeatures: [
          'Articular reconstruction often impossible with high failure rate',
          'Primary ORIF + subtalar arthrodesis (fusion) OR non-op -> delayed fusion',
          'Wait for positive wrinkle sign; avoid extensile lateral in smokers/diabetics',
        ],
      },
      {
        id: 'tongue-type',
        name: 'Essex-Lopresti Tongue-Type (Avulsion Emergency)',
        shortLabel: 'Tongue-Type',
        description:
          'Secondary fracture line exits posteriorly through the calcaneal tuberosity. Achilles tendon pulls the superior fragment up, TENTING the posterior heel skin.',
        mechanism: 'Axial load with strong Achilles/triceps surae pull.',
        diagramKey: 'adult-calcaneus-4',
        defaultManagement: 'operative',
        keyFeatures: [
          'SKIN EMERGENCY: blanching/tenting over posterior Achilles skin progresses to necrosis within hours!',
          'Requires URGENT reduction (knee flexed, ankle plantarflexed) and percutaneous screw/pin fixation',
          'Do NOT wait 1–2 weeks for wrinkle sign in displaced tongue-type fractures',
        ],
      },
    ],
    imaging: {
      standardViews: [
        'Lateral foot/calcaneus (measure Böhler angle & Gissane angle; identify tongue-type vs joint-depression)',
        'Harris axial calcaneus view (evaluates varus/valgus, heel widening, medial/lateral wall blowout)',
        'AP foot (assess calcaneocuboid joint extension)',
      ],
      specialViews: [
        'Broden oblique views (intraoperative fluoroscopic check of posterior subtalar facet)',
        'Mandatory Lumbar/Thoracolumbar spine radiographs/CT (10–15% concurrent axial burst/compression fx!)',
        'Contralateral calcaneus view if symptomatic (5–10% bilateral)',
      ],
      advancedImaging: [
        'Thin-cut CT foot (2–3 mm, 30° semicoronal perpendicular to posterior facet, axial CC joint [63% involved], sagittal) — gold standard for Sanders classification',
        'MRI foot for occult calcaneal stress fracture',
      ],
      radiographicParameters: [
        {
          name: "Böhler's Angle (Tuber-Joint Angle)",
          normalValue: '20–40 deg',
          acceptableLimit: '> 20 deg (< 0 deg = poor prognosis)',
          clinicalSignificance:
            'Angle formed by highest point of anterior process, posterior facet, and tuberosity. Decreased/negative angle confirms posterior facet collapse; watch for double-density sign and talar declination <20°.',
        },
        {
          name: "Crucial Angle of Gissane",
          normalValue: '120–145 deg',
          acceptableLimit: '120–145 deg (increases with joint depression)',
          clinicalSignificance:
            'Formed by downward slope of posterior facet and upward slope of anterior process; widened angle reflects loss of talar lateral process seating.',
        },
        {
          name: 'Posterior Facet Step-off (CT)',
          normalValue: '0 mm',
          acceptableLimit: '< 2 mm',
          clinicalSignificance:
            'Step-off >=2 mm defines Sanders II–IV intra-articular displacement and predicts subtalar osteoarthritis.',
        },
        {
          name: 'Heel Width / Varus Alignment',
          normalValue: 'Symmetric (slight valgus 5°)',
          acceptableLimit: 'Restore normal width & eliminate varus',
          clinicalSignificance:
            'Residual lateral wall blowout traps peroneal tendons; varus heel causes painful lateral column overload.',
        },
      ],
    },
    decisionCriteria: [
      {
        id: 'ca-1',
        label: 'Displaced tongue-type fracture with posterior skin tenting or open fx',
        category: 'absolute-op',
        rationale:
          'SURGICAL EMERGENCY — urgent reduction and percutaneous fixation prevent full-thickness heel skin necrosis.',
      },
      {
        id: 'ca-2',
        label: 'Sanders II or III displaced intra-articular fx (>2 mm step-off) in good surgical host',
        category: 'absolute-op',
        rationale:
          'Restoring posterior facet, Böhler angle, height, and width once wrinkle sign returns reduces pain and facilitates shoe wear.',
      },
      {
        id: 'ca-3',
        label: 'Sanders IV severe comminution',
        category: 'relative-op',
        rationale:
          'Primary ORIF + subtalar arthrodesis vs non-operative treatment with late fusion for symptomatic arthritis.',
      },
      {
        id: 'ca-4',
        label: 'Active heavy smoker, uncontrolled diabetic, PVD, or non-compliant patient',
        category: 'non-op-favored',
        rationale:
          'Extensile lateral wound complication rates exceed 20–30%; strongly favor non-op care or minimally invasive sinus tarsi approach.',
      },
      {
        id: 'ca-5',
        label: 'Sanders I (<2 mm displacement) or nondisplaced extra-articular fx',
        category: 'non-op-favored',
        rationale:
          'Early subtalar ROM with NWB 6–10 weeks achieves reliable healing without wound morbidity.',
      },
    ],
    indications: {
      nonOperative: [
        'Sanders Type I (<2 mm posterior facet displacement)',
        'Nondisplaced extra-articular fractures (anterior process <25%)',
        'Heavy smokers, severe PVD, poorly controlled diabetes, or elderly low-demand patients (avoid extensile lateral wound necrosis)',
      ],
      operativeAbsolute: [
        'Displaced tongue-type fracture threatening posterior heel skin (EMERGENT)',
        'Open calcaneus fracture',
        'Displaced Sanders II–III fractures in physiologically suitable non-smoking hosts (delay until wrinkle sign!)',
        'Anterior process fracture >25% of calcaneocuboid joint or severe heel varus/lateral wall impingement',
      ],
      operativeRelative: [
        'Sanders IV comminution (consider primary ORIF + subtalar fusion)',
        'Minimally invasive sinus tarsi approach in borderline soft-tissue hosts',
      ],
    },
    management: {
      erInitial: [
        'Screen THORACOLUMBAR SPINE (10–15% concurrent axial load fracture) and check contralateral heel (5–10% bilateral)',
        'Inspect posterior heel skin immediately for tongue-type tenting/blanching (emergency reduction in plantarflexion if present!)',
        'Assess for foot compartment syndrome (swollen plantar arch, pain on passive toe stretch)',
        'Apply bulky well-padded Jones dressing + short-leg posterior splint (neutral, NOT tight), strict elevation above heart, and ice',
      ],
      nonOperativeProtocol: [
        'Stress fx: NWB short-leg cast 6 wks; Sanders I / extra-articular <1 cm / poor hosts (smoking/DM/PVD): NWB SLC 10–12 wks',
        'Begin early gentle subtalar/ankle ROM in removable boot once soft-tissue swelling subsides',
        'Smoking cessation counseling is mandatory if future surgery or fusion is considered',
      ],
      operativeOptions: [
        'URGENT reduction/fixation for displaced tongue-type or Beavis beak tuberosity (>1 cm) with threatened posterior skin (>20% necrosis risk; splint in 30° PF)!',
        'Otherwise wait 10–14 days for positive wrinkle sign before open surgery',
        'Sinus tarsi approach (lower wound risk) vs Extensile lateral L-approach (Sanders II–III, stepoff >2–3 mm, >10° varus/valgus, >25% CC)',
        'Percutaneous Essex-Lopresti pinning (poor soft tissue) or primary subtalar arthrodesis (Sanders IV)',
      ],
      complications: [
        'Overall ~40% complication rate: wound edge necrosis / dehiscence / infection (10–25% extensile lateral)',
        'Subtalar post-traumatic osteoarthritis (most common long-term pain cause) and malunion',
        'Peroneal tendon irritation / lateral wall blowout and sural nerve neuroma',
        'FHL tendon injury (runs directly under sustentaculum tali) and acute foot compartment syndrome (~10%)',
      ],
    },
  },
];
