import type { RawFractureTopic } from '../types/fracture';

export const ADULT_UPPER_TOPICS: RawFractureTopic[] = [
  {
    id: 'adult-clavicle',
    name: 'Clavicle Fracture',
    region: 'Shoulder Girdle',
    patientGroup: 'adult',
    views: ['anterior', 'posterior'],
    orthobulletsUrl: 'https://www.orthobullets.com/trauma/1011/clavicle-fractures--midshaft',
    summary:
      'Common shoulder-girdle injury occurring mostly in the middle third (75-80%). Management is driven by displacement (>100%), shortening >2 cm, skin tenting, neurovascular compromise, and distal-third coracoclavicular ligament integrity (companion distal: https://www.orthobullets.com/trauma/12770/clavicle-fractures--distal).',
    epidemiology:
      'Accounts for 2-5% of all adult fractures and ~35% of shoulder girdle injuries. Bimodal peak in young active males (sports, MVC) and elderly patients (low-energy falls). Middle-third fractures predominate because it is the thinnest segment lacking muscular/ligamentous protection.',
    redFlags: {
      urgentConsult: [
        'Open fracture or punctate laceration over fracture site',
        'Severe skin tenting with blanching or threatened skin necrosis',
        'Neurovascular deficit (brachial plexus palsy or subclavian/axillary vessel injury)',
        'Posteriorly displaced medial-third fracture or sternoclavicular dislocation (tracheal, esophageal, or great-vessel compression)',
        'Floating shoulder (ipsilateral clavicle and scapular neck fracture)',
      ],
      neurovascularExam: [
        'Distal radial and ulnar pulses; compare capillary refill and blood pressure bilaterally if subclavian injury suspected',
        'Upper trunk (C5-C6) and brachial plexus motor/sensory screen (axillary, musculocutaneous, median, radial, ulnar nerves)',
        'Inspect overlying skin carefully from front and top for tenting, ecchymosis, or pinhole open wounds',
        'Assess airway/dysphagia/dyspnea in medial clavicle or SC joint injuries',
      ],
      compartmentRisk: 'low',
      openFxNote:
        'Any breach in skin over the clavicle mandates urgent irrigation, IV antibiotics, tetanus prophylaxis, and operative debridement plus fixation.',
    },
    classificationSystem: 'Midshaft Neer / AO (A/B/C) & Distal Neer Types I–V',
    subtypes: [
      {
        id: 'allman-1-nondisplaced',
        name: 'Allman Group I — Midshaft Nondisplaced (Robinson 2A)',
        shortLabel: 'Midshaft Nondisp',
        description:
          'Fracture of the middle third with minimal displacement and intact cortical alignment.',
        mechanism: 'Direct blow to the shoulder or fall onto lateral shoulder/outstretched hand.',
        diagramKey: 'adult-clavicle-0',
        defaultManagement: 'non-operative',
        keyFeatures: [
          'Accounts for the majority of stable clavicle fractures',
          'Shortening <1.5-2 cm and no vertical displacement >100%',
          'Union rate >95% with simple sling immobilization',
        ],
      },
      {
        id: 'allman-1-displaced',
        name: 'Allman Group I — Midshaft Displaced / Comminuted (Robinson 2B)',
        shortLabel: 'Midshaft Disp',
        description:
          'Completely displaced (>100% translation), shortened (>2 cm), or comminuted midshaft fracture (often with a Z-shaped butterfly fragment).',
        mechanism: 'High-energy direct shoulder impact, cycling/motorcycle crash, or contact sports.',
        diagramKey: 'adult-clavicle-1',
        defaultManagement: 'depends',
        keyFeatures: [
          'SCM pulls medial fragment superiorly; weight of arm/pectoralis pulls lateral fragment inferiorly and medially',
          'Shortening >2 cm or >100% displacement increases nonunion (up to 15%) and symptomatic malunion risk',
          'ORIF improves early functional return and lowers nonunion compared with sling alone',
        ],
      },
      {
        id: 'allman-2-neer-2',
        name: 'Distal Third Unstable (Neer Types IIA, IIB & V)',
        shortLabel: 'Distal Unstable',
        description:
          'Lateral-third fracture medial to CC ligaments (IIA: up to 56% nonunion), between CC ligaments with conoid/both torn (IIB: 30-45% nonunion), or comminuted (Type V).',
        mechanism: 'Direct blow to the lateral shoulder with superior-inferior shear force.',
        diagramKey: 'adult-clavicle-2',
        defaultManagement: 'operative',
        keyFeatures: [
          'High nonunion rate (25-45%) when treated non-operatively',
          'Deforming forces mimic AC joint separation',
          'Typically fixed with distal clavicle locking plate, CC suture button/tightrope, or hook plate',
        ],
      },
      {
        id: 'allman-2-neer-1-3',
        name: 'Allman Group II — Distal Third Stable (Neer Types I & III)',
        shortLabel: 'Distal Stable',
        description:
          'Lateral-third fracture lateral to intact CC ligaments (Type I) or extending into the AC joint (Type III).',
        mechanism: 'Fall onto the point of the shoulder.',
        diagramKey: 'adult-clavicle-3',
        defaultManagement: 'non-operative',
        keyFeatures: [
          'Intact CC ligaments keep fragments minimally displaced',
          'Type III may cause late post-traumatic AC arthritis',
          'Sling immobilization for comfort with early ROM as tolerated',
        ],
      },
      {
        id: 'allman-3-medial',
        name: 'Allman Group III — Medial Third (Robinson Type 1)',
        shortLabel: 'Medial Third',
        description:
          'Rare (<5%) fracture of the medial third of the clavicle, often high-energy; posterior displacement risks mediastinal structures.',
        mechanism: 'High-energy direct blow to the chest or lateral shoulder compression.',
        diagramKey: 'adult-clavicle-4',
        defaultManagement: 'non-operative',
        keyFeatures: [
          'Obtain CT chest with IV contrast if posterior displacement or dysphagia/dyspnea is present',
          'Consider associated rib fractures, pneumothorax, or SC joint injury',
          'Anterior/nondisplaced fractures usually heal non-operatively',
        ],
      },
    ],
    imaging: {
      standardViews: [
        'Upright AP clavicle (supine underestimates displacement) + standard shoulder series',
        'Optional upright CXR (compare shortening, rule out pneumothorax)',
      ],
      specialViews: [
        'Zanca view (15° cephalic tilt) — best defines superior-inferior displacement and distal clavicle/AC joint',
        'Distal fractures: upright bilateral AP, axillary lateral, and Zanca views (+/- 5-10 lb weights)',
      ],
      advancedImaging: [
        'CT chest/clavicle with IV contrast — mandatory for posteriorly displaced medial clavicle or suspected subclavian vascular injury',
        'CT 3D reconstruction — useful for preoperative planning in comminuted or medial/distal intra-articular fractures',
      ],
      radiographicParameters: [
        {
          name: 'Clavicular Shortening',
          normalValue: '0 mm (symmetric to contralateral)',
          acceptableLimit: '<1.5-2.0 cm',
          clinicalSignificance:
            'Shortening >2 cm correlates with higher nonunion rates, decreased shoulder abduction strength/endurance, and scapular dyskinesis.',
        },
        {
          name: 'Superior-Inferior Displacement',
          normalValue: '0% cortical translation',
          acceptableLimit: '<100% displacement (cortical contact)',
          clinicalSignificance:
            'Complete displacement (>100%, no cortical contact) is an independent predictor of nonunion.',
        },
        {
          name: 'Coracoclavicular (CC) Distance',
          normalValue: '11-13 mm',
          acceptableLimit: '<25% increase vs contralateral side',
          clinicalSignificance:
            'Widening in distal-third fractures indicates disruption of the CC ligaments (Neer Type II unstable pattern).',
        },
      ],
    },
    decisionCriteria: [
      {
        id: 'clav-open',
        label: 'Open fracture',
        category: 'absolute-op',
        rationale: 'Requires urgent irrigation, debridement, IV antibiotics, and stable fixation.',
      },
      {
        id: 'clav-tenting',
        label: 'Skin tenting / threatened skin necrosis',
        category: 'absolute-op',
        rationale: 'Prominent bone spike risking imminent conversion to an open fracture.',
      },
      {
        id: 'clav-nv',
        label: 'Associated neurovascular injury',
        category: 'absolute-op',
        rationale: 'Subclavian vessel or brachial plexus compression requires urgent exploration and stabilization.',
      },
      {
        id: 'clav-floating',
        label: 'Floating shoulder (ipsilateral scapular neck fx)',
        category: 'absolute-op',
        rationale: 'Double disruption of the superior shoulder suspensory complex destabilizes the glenohumeral joint.',
      },
      {
        id: 'clav-shortening',
        label: 'Midshaft shortening >2 cm or >100% displacement',
        category: 'relative-op',
        rationale: 'ORIF reduces nonunion rate from ~15% to <2-3% and speeds return to sport/work.',
      },
      {
        id: 'clav-neer2',
        label: 'Unstable distal-third fracture (Neer Type II)',
        category: 'relative-op',
        rationale: 'High nonunion rate with non-operative care due to torn/bypassed CC ligaments.',
      },
      {
        id: 'clav-nondisp',
        label: 'Nondisplaced or minimally displaced (<2 cm shortening)',
        category: 'non-op-favored',
        rationale: 'Reliable union (>95%) and excellent functional outcomes with simple sling immobilization.',
      },
    ],
    indications: {
      nonOperative: [
        'Nondisplaced or minimally displaced midshaft fractures (<2 cm shortening, cortical contact intact)',
        'Stable distal-third fractures (Neer Types I and III)',
        'Minimally displaced medial-third fractures without mediastinal compromise',
        'Low-demand patients or medical contraindications to surgery',
      ],
      operativeAbsolute: [
        'Open clavicle fracture',
        'Severe skin tenting with blanching or impending perforation',
        'Associated subclavian vascular injury or progressive brachial plexus deficit',
        'Floating shoulder (ipsilateral clavicle + displaced scapular neck fracture)',
        'Posteriorly displaced medial-third fracture compressing mediastinal structures',
      ],
      operativeRelative: [
        'Complete displacement (>100%) or shortening >2 cm in active adults',
        'Unstable distal-third fracture (Neer Type II / V)',
        'Comminuted midshaft fracture with Z-deformity',
        'Bilateral clavicle fractures or polytrauma patient requiring upper extremity weight-bearing',
        'Symptomatic nonunion or malunion',
      ],
    },
    management: {
      erInitial: [
        'Simple arm sling for comfort (equivalent outcomes to figure-of-8 brace with fewer skin/nerve complications)',
        'Oral/IV analgesia and ice pack for acute swelling',
        'Confirm skin integrity and perform full distal neurovascular examination',
        'Check chest X-ray in high-energy trauma to exclude pneumothorax or scapular/rib injury',
      ],
      nonOperativeProtocol: [
        'Sling immobilization for 2-4 weeks (gentle elbow, wrist, and hand ROM immediately)',
        'Pendulum exercises and passive/active-assisted shoulder ROM at 1-2 weeks as pain allows',
        'Repeat AP/Zanca X-rays at 1-2 weeks to verify no interval displacement or skin tenting',
        'Avoid overhead lifting/resistance until clinical and radiographic union (typically 6-12 weeks)',
        'Return to contact sports generally after 3 months with full painless ROM and radiographic healing',
      ],
      operativeOptions: [
        'ORIF with superior or anteroinferior precontoured locking plate (minimum 6 cortices per side; gold standard for comminuted/shortened midshaft)',
        'Intramedullary nail/pin fixation (select simple transverse/short oblique midshaft fractures; lower hardware prominence)',
        'Distal clavicle locking plate with or without coracoclavicular suture-button/tightrope augmentation (Neer Type II)',
        'Hook plate fixation (alternative for very small lateral fragments; usually requires secondary removal)',
      ],
      complications: [
        'Hardware irritation/prominence (most common reason for reoperation, 15-25%)',
        'Infraclavicular/supraclavicular nerve numbness (anterior chest wall dysesthesia)',
        'Nonunion (higher with non-op displaced midshaft or Neer II distal third)',
        'Symptomatic malunion (shortening, drooping shoulder, weakness)',
        'Rare intraoperative subclavian vessel or pleural (pneumothorax) injury',
      ],
    },
  },
  {
    id: 'adult-proximal-humerus',
    name: 'Proximal Humerus Fracture',
    region: 'Shoulder',
    patientGroup: 'adult',
    views: ['anterior', 'posterior'],
    orthobulletsUrl: 'https://www.orthobullets.com/trauma/1015/proximal-humerus-fractures',
    summary:
      'Common fragility fracture in older adults classified by the Neer 4-segment system (displacement >1 cm or >45° angulation). Most 1-part fractures heal well in a sling; surgical choice depends on bone quality, head-split/AVN risk, and patient demand.',
    epidemiology:
      'Accounts for 4-6% of all adult fractures and is the third most common fragility fracture in patients >65 years (after distal radius and hip). Strongly associated with osteoporosis and female sex (2-3:1).',
    redFlags: {
      urgentConsult: [
        'Fracture-dislocation (especially anterior/posterior glenohumeral dislocation with surgical neck fracture)',
        'Open fracture or threatened skin',
        'Axillary artery injury (absent radial pulse, expanding hematoma, pale/cool arm)',
        'Head-split articular fracture in a young patient',
      ],
      neurovascularExam: [
        'Axillary nerve is MOST commonly injured — test lateral shoulder ("regimental badge") sensation and deltoid tone',
        'Document median, radial, ulnar, and musculocutaneous nerve function distally',
        'Palpate radial/ulnar pulses and assess capillary refill (intact pulse does not completely exclude intimal axillary artery injury if expanding hematoma present)',
      ],
      compartmentRisk: 'low',
      openFxNote:
        'Open proximal humerus fractures are rare but indicate high-energy trauma; require urgent debridement, IV antibiotics, and vascular/nerve evaluation.',
    },
    classificationSystem: 'Neer Classification (4-Segment Rule: >1 cm or >45° Displacement)',
    subtypes: [
      {
        id: 'neer-1-part',
        name: 'Neer 1-Part Fracture',
        shortLabel: '1-Part',
        description:
          'Any fracture involving 1 or more anatomical segments (greater tuberosity, lesser tuberosity, surgical neck, anatomical neck) where NO fragment is displaced >1 cm or angulated >45°.',
        mechanism: 'Low-energy fall onto outstretched hand or directly onto shoulder in osteoporotic bone.',
        diagramKey: 'adult-proximal-humerus-0',
        defaultManagement: 'non-operative',
        keyFeatures: [
          'Accounts for ~70-80% of all proximal humerus fractures',
          'Periosteal sleeve and rotator cuff keep fragments stable',
          'Excellent union rate with brief sling and early pendulum exercises',
        ],
      },
      {
        id: 'neer-2-part-surgical-neck',
        name: 'Neer 2-Part — Surgical Neck (or Isolated GT)',
        shortLabel: '2-Part',
        description:
          'One segment displaced >1 cm or >45°, most commonly the surgical neck (shaft pulled anteromedially by pectoralis major) or isolated greater tuberosity (pulled superiorly/posteriorly by supraspinatus).',
        mechanism: 'Fall on outstretched arm or high-energy direct blow; GT avulsion often accompanies anterior shoulder dislocation.',
        diagramKey: 'adult-proximal-humerus-1',
        defaultManagement: 'depends',
        keyFeatures: [
          'Displaced greater tuberosity >5 mm superiorly risks subacromial impingement and cuff weakness',
          'Low-demand elderly with minimally translated surgical neck often do well non-operatively',
          'Active patients with displaced 2-part fx typically treated with locking plate, IM nail, or tuberosity suture/screw fixation',
        ],
      },
      {
        id: 'neer-3-part',
        name: 'Neer 3-Part Fracture',
        shortLabel: '3-Part',
        description:
          'Two displaced segments, typically surgical neck plus either greater tuberosity (head rotated internally by subscapularis) or lesser tuberosity (head rotated externally).',
        mechanism: 'Moderate-to-high-energy fall or direct lateral impact.',
        diagramKey: 'adult-proximal-humerus-2',
        defaultManagement: 'operative',
        keyFeatures: [
          'Unbalanced rotator cuff forces cause marked humeral head rotation',
          'Moderate risk of avascular necrosis (AVN)',
          'ORIF (locking plate) in young/active patients; reverse TSA in low-demand elderly with poor bone stock',
        ],
      },
      {
        id: 'neer-4-part',
        name: 'Neer 4-Part Fracture',
        shortLabel: '4-Part',
        description:
          'All four segments displaced (head/anatomical neck, greater tuberosity, lesser tuberosity, and shaft).',
        mechanism: 'High-energy trauma in young adults or severe osteoporotic fall in elderly.',
        diagramKey: 'adult-proximal-humerus-3',
        defaultManagement: 'operative',
        keyFeatures: [
          'High risk of AVN (especially if medial hinge <8 mm, short calcar, or disrupted posterior humeral circumflex artery)',
          'Attempt ORIF in young healthy patients (<60-65 y)',
          'Reverse total shoulder arthroplasty (rTSA) preferred over hemiarthroplasty in most elderly 4-part fractures',
        ],
      },
      {
        id: 'neer-fx-dislocation',
        name: 'Fracture-Dislocation / Head-Split',
        shortLabel: 'Fx-Disloc',
        description:
          'Proximal humerus fracture combined with anterior or posterior glenohumeral dislocation, or an intra-articular split through the humeral head.',
        mechanism: 'High-energy trauma, seizure, or electrocution (posterior dislocation).',
        diagramKey: 'adult-proximal-humerus-4',
        defaultManagement: 'operative',
        keyFeatures: [
          'Posterior dislocation easily missed without axillary or scapular Y view',
          'DO NOT attempt forceful closed reduction of a displaced surgical neck fracture-dislocation in the ER (risk of iatrogenic displacement/neurovascular injury)',
          'Requires urgent orthopedic consultation for controlled reduction under GA/ORIF/arthroplasty',
        ],
      },
    ],
    imaging: {
      standardViews: [
        'True AP (Grashey view) — perpendicular to glenohumeral joint to assess joint space and head alignment',
        'Scapular Y view — confirms anterior vs posterior humeral head dislocation',
        'Axillary view (or Velpeau view if unable to abduct) — essential to rule out posterior dislocation and head-split',
      ],
      specialViews: [
        'Velpeau modified axillary view — patient leans back 20-30° in sling when acute pain prevents abduction',
      ],
      advancedImaging: [
        'CT shoulder with 3D reconstruction — defines tuberosity comminution, head-split, glenoid involvement, and surgical planning for 3-/4-part fractures',
        'CT angiography (CTA) — if axillary artery injury is suspected (absent pulse, expanding hematoma)',
      ],
      radiographicParameters: [
        {
          name: 'Neer Displacement Threshold',
          normalValue: 'Anatomic alignment',
          acceptableLimit: '<1 cm translation and <45° angulation',
          clinicalSignificance:
            'Defines a Neer "part"; greater tuberosity displacement >5 mm blocks abduction/external rotation.',
        },
        {
          name: 'Combined Cortical Thickness',
          normalValue: '>4 mm',
          acceptableLimit: '>4 mm favors plate pullout strength',
          clinicalSignificance:
            'Correlates directly with locking plate fixation purchase and bone quality.',
        },
        {
          name: 'Retroversion & HTD (Arthroplasty)',
          normalValue: 'HTD ~8 mm in hemiarthroplasty',
          acceptableLimit: 'Retroversion <=40°',
          clinicalSignificance:
            'Retroversion >40° predicts poor functional outcome; acute rTSA > delayed/salvage in elderly non-reconstructible fractures.',
        },
      ],
    },
    decisionCriteria: [
      {
        id: 'ph-fx-disloc',
        label: 'Fracture-dislocation or head-split',
        category: 'absolute-op',
        rationale: 'Requires urgent orthopedic management to restore glenohumeral congruence and protect neurovascular structures.',
      },
      {
        id: 'ph-open-nv',
        label: 'Open fracture or axillary artery injury',
        category: 'absolute-op',
        rationale: 'Limb-threatening emergency requiring urgent surgical exploration and stabilization.',
      },
      {
        id: 'ph-gt-disp',
        label: 'Greater tuberosity displaced >5 mm superiorly',
        category: 'relative-op',
        rationale: 'Causes subacromial impingement and loss of abduction/external rotation if left displaced.',
      },
      {
        id: 'ph-3-4-part',
        label: 'Displaced 3- or 4-part fracture',
        category: 'relative-op',
        rationale: 'Young/active patients benefit from ORIF; low-demand elderly patients often achieve more reliable function with rTSA.',
      },
      {
        id: 'ph-1-part',
        label: 'Neer 1-part (minimally displaced)',
        category: 'non-op-favored',
        rationale: 'Over 85-90% achieve good functional outcomes with sling and early pendulum motion.',
      },
    ],
    indications: {
      nonOperative: [
        'Neer 1-part fractures (70-80% of all proximal humerus fractures)',
        'Low-demand or medically frail elderly patients with minimally displaced 2-part surgical neck fractures (even with modest angulation)',
        'Greater tuberosity displacement <5 mm',
      ],
      operativeAbsolute: [
        'Open proximal humerus fracture',
        'Associated axillary artery injury',
        'Irreducible fracture-dislocation',
        'Displaced head-split fracture in a young patient',
      ],
      operativeRelative: [
        'Displaced 2-part surgical neck fracture in active/young patients',
        'Greater tuberosity displacement >5 mm superiorly or >10 mm posteriorly',
        'Displaced 3- and 4-part fractures (ORIF vs rTSA based on age, bone stock, and cuff status)',
        'Valgus-impacted fractures with severe head-shaft malalignment',
      ],
    },
    management: {
      erInitial: [
        'Sling or collar-and-cuff immobilization for comfort',
        'DO NOT apply traction or perform aggressive closed reduction for a surgical neck fracture-dislocation in the ER without ortho/GA',
        'Document axillary nerve sensation/deltoid tone and distal pulses carefully',
        'Ensure true AP, scapular Y, and axillary/Velpeau views are obtained before discharge',
      ],
      nonOperativeProtocol: [
        'Sling for 2-3 weeks (allow gravity-assisted hanging alignment in surgical neck fractures)',
        'Immediate elbow, wrist, and hand ROM exercises to prevent stiffness',
        'Pendulum exercises initiated at 1-2 weeks (especially critical in elderly to prevent frozen shoulder)',
        'Repeat X-rays at 1-2 weeks to rule out late displacement or varus collapse',
        'Active-assisted ROM at 4-6 weeks; strengthening at 8-12 weeks',
      ],
      operativeOptions: [
        'ORIF with proximal humeral locking plate (workhorse for reconstructable 2-/3-/young 4-part fractures; restore medial calcar with inferomedial screw or fibular strut graft)',
        'Intramedullary locking nail (select 2-part surgical neck fractures; avoids extensive soft tissue stripping)',
        'Reverse total shoulder arthroplasty (rTSA — preferred in elderly >65-70 y with 3-/4-part fractures, poor bone quality, or cuff tear)',
        'Hemiarthroplasty (younger non-reconstructable head-split/4-part with intact rotator cuff and good tuberosity healing potential)',
      ],
      complications: [
        'Avascular necrosis (AVN) of humeral head (highest in 4-part and anatomical neck fractures)',
        'Intra-articular screw penetration / varus collapse (most common complication after locking plate ORIF)',
        'Shoulder stiffness / adhesive capsulitis',
        'Axillary nerve injury (neuropraxia usually recovers)',
        'Tuberosity malunion or nonunion (leads to poor function after arthroplasty)',
      ],
    },
  },
  {
    id: 'adult-humeral-shaft',
    name: 'Humeral Shaft Fracture',
    region: 'Upper Arm',
    patientGroup: 'adult',
    views: ['anterior', 'posterior'],
    orthobulletsUrl: 'https://www.orthobullets.com/trauma/1016/humeral-shaft-fractures',
    summary:
      'Diaphyseal fracture located between the pectoralis major insertion and supracondylar ridge. Most heal reliably (>90%) with functional bracing (Sarmiento). Key exam pearl: radial nerve palsy occurs in ~12% and is most often a neuropraxia.',
    epidemiology:
      'Represents 1-3% of all adult fractures. Bimodal distribution: high-energy trauma in young males (MVC, fall from height) and low-energy falls in older females. Spiral distal-third fractures carry the classic Holstein-Lewis radial nerve association.',
    redFlags: {
      urgentConsult: [
        'Open fracture (Gustilo-Anderson type I-III)',
        'Vascular injury (brachial artery disruption — absent pulse, expanding hematoma)',
        'Floating elbow (ipsilateral humeral shaft + forearm both-bone fracture)',
        'Secondary radial nerve palsy immediately after closed manipulation',
        'Pathologic fracture or severe polytrauma requiring rapid stabilization',
      ],
      neurovascularExam: [
        'Radial nerve (most common injury, ~11-12%): test wrist extension (ECRL/ECRB), MCP/thumb extension (EPL/EDC), and dorsal first web space sensation',
        'Palpate brachial/radial pulses and measure ABI if pulse asymmetry exists',
        'Document exact baseline motor/sensory grade BEFORE and AFTER applying any splint or reduction',
        'Assess forearm compartments if high-energy or floating elbow injury',
      ],
      compartmentRisk: 'low',
      openFxNote:
        'Open humeral shaft fractures have a higher rate of true radial nerve laceration (requiring consideration of exploration during ORIF/debridement).',
    },
    classificationSystem: 'AO/OTA 12 / Descriptive & Holstein-Lewis Eponym',
    subtypes: [
      {
        id: 'hs-proximal-middle',
        name: 'Proximal / Middle-Third Shaft (Transverse or Oblique)',
        shortLabel: 'Prox / Mid',
        description:
          'Simple transverse or short oblique fracture of the proximal or mid-diaphysis; deforming forces depend on relation to pectoralis major and deltoid insertions.',
        mechanism: 'Direct blow or fall onto arm/elbow.',
        diagramKey: 'adult-humeral-shaft-0',
        defaultManagement: 'non-operative',
        keyFeatures: [
          'Proximal to pec major: abduction/ER of proximal fragment',
          'Between pec major and deltoid: medial pull of proximal fragment',
          'Distal to deltoid: abduction of proximal fragment; responds well to functional bracing',
        ],
      },
      {
        id: 'hs-holstein-lewis',
        name: 'Holstein-Lewis Fracture (Distal 1/3 Spiral)',
        shortLabel: 'Holstein-Lewis',
        description:
          'Oblique/spiral fracture of the distal third of the humeral shaft where the radial nerve exits the lateral intermuscular septum.',
        mechanism: 'Twisting fall onto outstretched hand or arm-wrestling torque.',
        diagramKey: 'adult-humeral-shaft-1',
        defaultManagement: 'depends',
        keyFeatures: [
          'Highest incidence of radial nerve palsy (~22%) due to nerve entrapment between bone fragments',
          'Acute closed radial nerve palsy is STILL initially observed (70-90% spontaneous recovery)',
          'If open or palsy develops after reduction, consider surgical exploration',
        ],
      },
      {
        id: 'hs-comminuted-segmental',
        name: 'Comminuted / Segmental Shaft (AO 12B / 12C)',
        shortLabel: 'Comminuted',
        description:
          'High-energy multifragmentary or segmental diaphyseal fracture with substantial soft-tissue stripping.',
        mechanism: 'MVC, motorcycle crash, crush injury, or ballistic trauma.',
        diagramKey: 'adult-humeral-shaft-2',
        defaultManagement: 'operative',
        keyFeatures: [
          'Higher nonunion rate in bracing due to loss of cortical contact and interfragmentary stability',
          'Often treated with bridge plating or intramedullary nailing',
          'Screen carefully for ipsilateral elbow, shoulder, or forearm injuries',
        ],
      },
      {
        id: 'hs-floating-elbow',
        name: 'Floating Elbow (Ipsilateral Humeral + Forearm Fx)',
        shortLabel: 'Floating Elbow',
        description:
          'Combined ipsilateral humeral shaft and both-bone forearm fractures isolating the elbow joint.',
        mechanism: 'High-energy blunt trauma (e.g., sideswipe MVC).',
        diagramKey: 'adult-humeral-shaft-3',
        defaultManagement: 'operative',
        keyFeatures: [
          'High risk of neurovascular injury and forearm compartment syndrome',
          'Absolute indication for rigid ORIF of BOTH humerus and forearm',
        ],
      },
    ],
    imaging: {
      standardViews: [
        'AP and lateral radiographs of the ENTIRE humerus',
        'Dedicated views of the shoulder and elbow joints (mandatory to exclude contiguous fractures/dislocations)',
      ],
      specialViews: [
        'Transthoracic lateral view if proximal fragment alignment is obscured and patient cannot move arm',
      ],
      advancedImaging: [
        'CT angiography — indicated for suspected brachial artery injury; CT for intra-articular extension',
        'EMG/NCS — ~2 months post-injury if NO radial nerve recovery (NOT ordered acutely)',
      ],
      radiographicParameters: [
        {
          name: 'Anterior-Posterior (AP) Angulation',
          normalValue: '0°',
          acceptableLimit: '<20° anterior angulation',
          clinicalSignificance:
            'Functional bracing tolerates up to 20° anterior angulation (union 93.5% at 10.7 weeks).',
        },
        {
          name: 'Varus / Valgus Angulation',
          normalValue: '0°',
          acceptableLimit: '<30° varus/valgus',
          clinicalSignificance:
            'Humerus tolerates up to 30° varus/valgus because the shoulder has wide compensatory ROM.',
        },
        {
          name: 'Shortening / Rotation',
          normalValue: '0 cm / 0°',
          acceptableLimit: '<3 cm shortening, <30° rotation',
          clinicalSignificance:
            'Well tolerated clinically thanks to arm muscle excursion and glenohumeral rotation.',
        },
        {
          name: 'RUSHU Score (at 6 weeks)',
          normalValue: 'Bridging callus',
          acceptableLimit: '>=8 (86% NPV for nonunion)',
          clinicalSignificance:
            'RUSHU <8 carries 65% PPV for nonunion; no callus + gross motion at 6 weeks carries 90-100% PPV for nonunion.',
        },
      ],
    },
    decisionCriteria: [
      {
        id: 'hs-open-vasc',
        label: 'Open fracture or brachial artery injury',
        category: 'absolute-op',
        rationale: 'Requires urgent debridement, vascular repair if needed, and rigid stabilization.',
      },
      {
        id: 'hs-floating',
        label: 'Floating elbow (ipsilateral forearm fx)',
        category: 'absolute-op',
        rationale: 'Unstable double-level injury requiring rigid fixation of both bones to allow early motion.',
      },
      {
        id: 'hs-secondary-rn',
        label: 'Radial nerve palsy AFTER closed reduction (secondary)',
        category: 'absolute-op',
        rationale: 'High likelihood of nerve entrapment within the fracture site during manipulation; warrants exploration.',
      },
      {
        id: 'hs-polytrauma-bilat',
        label: 'Bilateral fractures, polytrauma, or pathologic fx',
        category: 'relative-op',
        rationale: 'ORIF/IMN facilitates mobilization, weight-bearing with crutches, and immediate pain control.',
      },
      {
        id: 'hs-closed-rn',
        label: 'Primary closed radial nerve palsy (with acceptable alignment)',
        category: 'non-op-favored',
        rationale: '70-90% are neuropraxias that recover spontaneously within 3-4 months; observe with cock-up wrist splint.',
      },
      {
        id: 'hs-acceptable',
        label: 'Isolated closed fx within <20° AP, <30° varus, <3 cm short',
        category: 'non-op-favored',
        rationale: '>90% union rate with Sarmiento functional bracing and gravity alignment.',
      },
    ],
    indications: {
      nonOperative: [
        'Isolated closed humeral shaft fracture within acceptable alignment (<20° AP, <30° varus, <3 cm shortening)',
        'Primary closed radial nerve palsy (including Holstein-Lewis) — initial observation is standard',
      ],
      operativeAbsolute: [
        'Open fracture (especially high-energy Gustilo II-III)',
        'Vascular injury requiring repair',
        'Floating elbow (ipsilateral forearm shaft fracture)',
        'Progressive or iatrogenic radial nerve palsy immediately following closed reduction',
        'Failure to maintain acceptable alignment in functional brace',
      ],
      operativeRelative: [
        'Bilateral humeral shaft fractures',
        'Polytrauma patient requiring upper extremity weight-bearing',
        'Segmental or severely comminuted fractures',
        'Morbid obesity preventing effective functional bracing',
        'Pathologic fracture or established nonunion',
      ],
    },
    management: {
      erInitial: [
        'Apply well-padded coaptation splint (sugar-tong variant over deltoid/shoulder) with collar-and-cuff sling',
        'Avoid hanging-arm cast if risk of over-distraction (increases nonunion)',
        'Perform and document complete radial nerve motor/sensory exam before and after splinting',
        'If radial nerve palsy present, add resting wrist extension (cock-up) splint to prevent flexion contracture',
      ],
      nonOperativeProtocol: [
        'Transition from coaptation splint to Sarmiento functional brace at 7-14 days once acute swelling subsides',
        'Instruct patient to let elbow hang freely (gravity aligns fracture) and avoid resting elbow on armrest (causes varus)',
        'Repeat AP/lateral X-rays at 1-2 weeks and periodically until union',
        'Expect clinical/radiographic union in 8-12 weeks; discontinue brace when fracture site is nontender and callus bridges',
        'For radial nerve palsy: monitor clinically; obtain EMG/NCS at 6-12 weeks if no return of brachioradialis/ECRL function',
      ],
      operativeOptions: [
        'Compression plate ORIF (4.5 mm broad DCP/LCP, 6-8 cortices per side; posterior triceps-splitting or anterolateral approach — preferred for distal 1/3 and when nerve exploration needed)',
        'Intramedullary locking nail (useful in segmental, pathologic, or osteopenic midshaft fractures; higher risk of shoulder pain than plating)',
        'External fixation (temporizing damage control for mangled extremity or vascular injury)',
      ],
      complications: [
        'Radial nerve palsy (11-12% primary; monitor for brachioradialis recovery first)',
        'Nonunion (8-10% overall; higher in transverse/distracted fractures and smokers)',
        'Varus malunion (usually cosmetic rather than functional)',
        'Shoulder/elbow stiffness (shoulder pain higher after antegrade IM nail)',
        'Infection (rare in closed fractures; higher post-ORIF or open fx)',
      ],
    },
  },
  {
    id: 'adult-distal-humerus',
    name: 'Distal Humerus Fracture',
    region: 'Elbow',
    patientGroup: 'adult',
    views: ['anterior', 'posterior'],
    orthobulletsUrl: 'https://www.orthobullets.com/trauma/1017/distal-humerus-fractures',
    summary:
      'Complex intra-articular or extra-articular elbow fracture requiring anatomic reduction and rigid orthogonal (90-90) or parallel dual locking plates for early ROM (goal: 30-130° ORIF; 26-125° TEA). Key pearls: posterior approach options (Alonso-Llames, chevron olecranon osteotomy, Bryan-Morrey, TRAP) and in situ ulnar nerve release.',
    epidemiology:
      'Accounts for ~2% of all adult fractures (~30% of elbow fractures). Bimodal distribution: high-energy trauma in young adults and low-energy osteoporotic falls in elderly women.',
    redFlags: {
      urgentConsult: [
        'Open fracture (common posteriorly via olecranon/triceps region)',
        'Brachial artery injury (absent radial pulse, cold/pale hand)',
        'Acute ulnar, median, or radial nerve deficit',
        'Severe comminution/swelling at risk for forearm compartment syndrome',
      ],
      neurovascularExam: [
        'Ulnar nerve (most commonly affected pre- and post-op): test dorsal/volar 5th digit sensation and interosseous/first dorsal interosseous strength',
        'Median nerve/AIN: OK sign (FPL + FDP index)',
        'Radial nerve/PIN: wrist and thumb/MCP extension',
        'Radial pulse, capillary refill, and forearm compartment firmness',
      ],
      compartmentRisk: 'moderate',
      openFxNote:
        'Open distal humerus fractures require urgent IV antibiotics, debridement, and temporary spanning external fixation if soft tissues are severely contaminated.',
    },
    classificationSystem: 'AO/OTA 13 (A/B/C) / Milch (I–II) / Jupiter Two-Column',
    subtypes: [
      {
        id: 'dh-ao-13a',
        name: 'AO/OTA 13A — Extra-Articular (Supracondylar / Epicondylar)',
        shortLabel: '13A Extra-Artic',
        description:
          'Fracture proximal to the articular surface (supracondylar or isolated epicondylar avulsion); trochlea and capitellum remain intact.',
        mechanism: 'Fall onto outstretched hand (extension type) or direct blow to flexed elbow.',
        diagramKey: 'adult-distal-humerus-0',
        defaultManagement: 'operative',
        keyFeatures: [
          'Positive posterior fat-pad sign indicates occult intra-capsular effusion/fracture',
          'Displaced adult supracondylar fractures require dual-column ORIF for early ROM',
        ],
      },
      {
        id: 'dh-ao-13b',
        name: 'AO/OTA 13B — Partial Articular (Lateral / Medial Column / Capitellum)',
        shortLabel: '13B Partial',
        description:
          'Fracture involving part of the articular surface (lateral condyle, medial condyle, or coronal shear of capitellum/trochlea — Bryan-Morrey types).',
        mechanism: 'Axial load with varus/valgus stress or shear across the radiocapitellar joint.',
        diagramKey: 'adult-distal-humerus-1',
        defaultManagement: 'operative',
        keyFeatures: [
          'Coronal shear (capitellar) fracture creates classic "double-arc sign" on lateral X-ray',
          'Requires CT for preoperative mapping and headless compression screw ORIF',
        ],
      },
      {
        id: 'dh-ao-13c',
        name: 'AO/OTA 13C — Complete Articular (Intercondylar T / Y)',
        shortLabel: '13C Intercondylar',
        description:
          'Both columns and the articular surface are separated from the humeral shaft, with variable intercondylar/articular comminution (C1 simple, C2 metaphyseal comminuted, C3 multifragmentary).',
        mechanism: 'Direct axial blow to the olecranon driving it as a wedge between the medial and lateral columns.',
        diagramKey: 'adult-distal-humerus-2',
        defaultManagement: 'operative',
        keyFeatures: [
          'Most common adult distal humerus fracture pattern (~70%)',
          'Requires anatomic articular reconstruction and rigid orthogonal (90-90) or parallel dual locking plates',
          'Low-demand elderly with unreconstructable C3 osteoporotic fracture are candidates for total elbow arthroplasty (TEA)',
        ],
      },
    ],
    imaging: {
      standardViews: [
        'AP and true lateral radiographs of the elbow',
        'Assess anterior humeral line, radiocapitellar line, and anterior/posterior fat pads',
      ],
      specialViews: [
        'Traction AP/lateral views — clarify severe comminution in acute setting prior to CT',
        'Oblique views — detect occult capitellar or condylar fractures',
      ],
      advancedImaging: [
        'CT elbow with 3D reconstruction — essential for almost all 13B/13C fractures to plan column fixation vs TEA',
      ],
      radiographicParameters: [
        {
          name: 'Anterior Humeral Line',
          normalValue: 'Intersects middle 1/3 of capitellum',
          acceptableLimit: 'Within capitellum (restored anatomically)',
          clinicalSignificance: 'Posterior displacement of the capitellum indicates extension-type supracondylar/condylar injury.',
        },
        {
          name: 'Articular Step-Off',
          normalValue: '0 mm',
          acceptableLimit: '<1-2 mm',
          clinicalSignificance:
            'Incongruity >2 mm accelerates post-traumatic elbow arthritis and stiffness.',
        },
        {
          name: 'Fat-Pad Sign (Sail Sign)',
          normalValue: 'No posterior fat pad visible',
          acceptableLimit: 'Absent',
          clinicalSignificance:
            'Any visible posterior fat pad indicates hemarthrosis and an occult intra-articular fracture until proven otherwise.',
        },
      ],
    },
    decisionCriteria: [
      {
        id: 'dh-open-nv',
        label: 'Open fracture or vascular compromise',
        category: 'absolute-op',
        rationale: 'Requires urgent irrigation, debridement, neurovascular exploration, and stabilization.',
      },
      {
        id: 'dh-intra-disp',
        label: 'Displaced intra-articular fracture (13B / 13C)',
        category: 'absolute-op',
        rationale: 'Anatomic articular reduction + rigid dual-column fixation is mandatory to allow early motion and avoid stiff elbow.',
      },
      {
        id: 'dh-c3-elderly',
        label: 'Unreconstructable comminuted C3 in low-demand elderly',
        category: 'relative-op',
        rationale: 'Total elbow arthroplasty (TEA) yields faster pain relief and better functional ROM than fragile ORIF (lifelong 2-5 kg lifting limit).',
      },
      {
        id: 'dh-nondisp',
        label: 'Truly nondisplaced extra-articular / occult fat-pad fx',
        category: 'non-op-favored',
        rationale: 'Brief posterior slab immobilization (<2 weeks) followed by early protected ROM.',
      },
    ],
    indications: {
      nonOperative: [
        'Truly nondisplaced fractures in compliant patients',
        'Medically unstable patients unfit for surgery ("bag of bones" salvage rarely used)',
      ],
      operativeAbsolute: [
        'Open distal humerus fracture',
        'Brachial artery injury',
        'Displaced intra-articular fractures (13B/13C) or displaced bicolumnar 13A fractures',
      ],
      operativeRelative: [
        'Total elbow arthroplasty (TEA) for severely comminuted osteoporotic 13C3 in elderly (>65-70 y) low-demand patients',
      ],
    },
    management: {
      erInitial: [
        'Apply well-padded posterior long-arm splint with elbow flexed 70-90° (avoid tight circumferential wrap)',
        'Elevate limb above heart level and apply ice to limit swelling',
        'Document complete ulnar, median/AIN, radial/PIN motor/sensory exam and radial pulse',
        'Obtain CT elbow for preoperative planning once splinted',
      ],
      nonOperativeProtocol: [
        'Posterior long-arm splint for 1-2 weeks max for nondisplaced fractures',
        'Early active-assisted ROM as pain subsides to prevent severe elbow stiffness',
        'Serial radiographs at 1, 2, and 6 weeks',
      ],
      operativeOptions: [
        'Dual-column locking plate ORIF — orthogonal (90-90: medial + posterolateral) or parallel plating with equal biomechanical rigidity (gold standard)',
        'Surgical approach: olecranon osteotomy (best articular visualization for C3) vs triceps-sparing/Bryan-Morrey/triceps-reflecting (avoids osteotomy nonunion)',
        'Headless compression screws for coronal shear (capitellar/trochlear) fractures',
        'Total elbow arthroplasty (TEA) for unreconstructable elderly C3 fractures (strict lifelong lifting restriction ~5-10 lbs)',
      ],
      complications: [
        'Elbow stiffness / loss of terminal extension (most common; early ROM essential)',
        'Ulnar neuropathy (up to 10-20% post-op; handle/identify nerve carefully)',
        'Heterotopic ossification (consider prophylaxis only in high-risk head-injured/burn patients)',
        'Olecranon osteotomy nonunion or symptomatic hardware',
        'Post-traumatic arthritis and distal humerus nonunion',
      ],
    },
  },
  {
    id: 'adult-radial-head',
    name: 'Radial Head Fracture',
    region: 'Elbow',
    patientGroup: 'adult',
    views: ['anterior', 'posterior'],
    orthobulletsUrl: 'https://www.orthobullets.com/trauma/1019/radial-head-fractures',
    summary:
      'Most common adult elbow fracture (~33%). Management hinges on mechanical block to pronation/supination and ruling out associated instability: terrible triad (elbow dislocation + coronoid fx), Essex-Lopresti (interosseous membrane + DRUJ), and MCL/LCL tears.',
    epidemiology:
      'Accounts for one-third of all adult elbow fractures and 1.5-4% of all adult fractures. Typically affects adults aged 20-60 years following a fall onto an outstretched, slightly flexed, pronated arm.',
    redFlags: {
      urgentConsult: [
        'Terrible triad injury (radial head fx + coronoid fx + posterior elbow dislocation)',
        'Essex-Lopresti lesion (radial head fx + interosseous membrane tear + DRUJ disruption)',
        'Open fracture or acute neurovascular injury',
        'Mechanical block to pronation/supination (requires ORIF/excision/arthroplasty)',
      ],
      neurovascularExam: [
        'PIN (posterior interosseous nerve) lies adjacent to radial neck — check thumb/MCP extension',
        'ALWAYS palpate the ENTIRE forearm (interosseous membrane) AND distal radioulnar joint (DRUJ) for wrist tenderness or piano-key instability',
        'Test medial/lateral elbow tenderness and valgus/varus stability after hematoma aspiration/lidocaine block if needed',
      ],
      compartmentRisk: 'low',
    },
    classificationSystem: 'Mason Classification (Modified by Hotchkiss & Johnston)',
    subtypes: [
      {
        id: 'rh-mason-1',
        name: 'Mason Type I — Nondisplaced (<2 mm)',
        shortLabel: 'Mason I',
        description:
          'Marginal/hairline fracture with <2 mm displacement and NO mechanical block to forearm rotation.',
        mechanism: 'Low-energy fall onto outstretched pronated hand.',
        diagramKey: 'adult-radial-head-0',
        defaultManagement: 'non-operative',
        keyFeatures: [
          'May be occult on X-ray; look for posterior fat-pad ("sail") sign',
          'Test pronation/supination after intra-articular lidocaine hematoma block if pain limits motion',
          'Immediate early mobilization yields >90% good-to-excellent results',
        ],
      },
      {
        id: 'rh-mason-2',
        name: 'Mason Type II — Displaced (>=2 mm) or Angulated',
        shortLabel: 'Mason II',
        description:
          'Partial articular fracture displaced >=2 mm or involving >30% of articular surface; may produce mechanical block to pronation/supination.',
        mechanism: 'Moderate axial load + valgus stress against capitellum.',
        diagramKey: 'adult-radial-head-1',
        defaultManagement: 'depends',
        keyFeatures: [
          'Without mechanical block and stable elbow: non-operative early ROM may succeed',
          'WITH mechanical block to rotation or >=2 mm step-off in active patient: ORIF with headless/mini-fragment screws',
        ],
      },
      {
        id: 'rh-mason-3',
        name: 'Mason Type III — Comminuted Entire Radial Head',
        shortLabel: 'Mason III',
        description:
          'Severely comminuted, displaced fracture of the entire radial head that cannot be reliably reconstructed.',
        mechanism: 'High-energy axial load or valgus/posterolateral shear.',
        diagramKey: 'adult-radial-head-2',
        defaultManagement: 'operative',
        keyFeatures: [
          'Always evaluate for MCL, LCL, coronoid, and Essex-Lopresti injury',
          'Radial head arthroplasty (replacement) preferred if ANY associated ligament/DRUJ instability',
          'Isolated radial head excision ONLY for older, low-demand patients with completely stable elbow and intact IOM/DRUJ',
        ],
      },
      {
        id: 'rh-mason-4',
        name: 'Mason Type IV — Fracture with Elbow Dislocation (incl. Terrible Triad)',
        shortLabel: 'Mason IV',
        description:
          'Radial head fracture associated with acute elbow dislocation (terrible triad if coronoid fracture also present).',
        mechanism: 'Posterolateral rotatory fall onto extended/slightly flexed arm.',
        diagramKey: 'adult-radial-head-3',
        defaultManagement: 'operative',
        keyFeatures: [
          'Urgent closed reduction of elbow dislocation followed by CT scan',
          'NEVER perform isolated radial head excision in a terrible triad (causes catastrophic instability)',
          'Standard treatment: fix/replace radial head + repair LUCL + fix coronoid as indicated',
        ],
      },
    ],
    imaging: {
      standardViews: [
        'AP and true lateral radiographs of the elbow (inspect radiocapitellar line on EVERY view)',
        'AP and lateral WRIST radiographs if ANY forearm or wrist tenderness (rule out Essex-Lopresti)',
      ],
      specialViews: [
        'Greenspan (radiocapitellar oblique) view — beam angled 45° toward radial head to unmask subtle articular depression',
      ],
      advancedImaging: [
        'CT elbow — essential for Mason III/IV, terrible triad, or suspected coronoid/capitellar fracture',
        'MRI forearm — if clinically suspicious for acute interosseous membrane disruption (Essex-Lopresti)',
      ],
      radiographicParameters: [
        {
          name: 'Radiocapitellar Line',
          normalValue: 'Passes through center of capitellum on all views',
          acceptableLimit: 'Aligned',
          clinicalSignificance: 'Disruption indicates elbow dislocation or subluxation.',
        },
        {
          name: 'Articular Step-Off / Displacement',
          normalValue: '0 mm',
          acceptableLimit: '<2 mm without mechanical block',
          clinicalSignificance:
            'Displacement >=2 mm or mechanical block to rotation favors ORIF (typically in the "safe zone" posterolaterally).',
        },
        {
          name: 'Ulnar Variance (Wrist X-ray)',
          normalValue: 'Neutral (within ±1 mm of contralateral)',
          acceptableLimit: 'No acute positive variance',
          clinicalSignificance:
            'Acute proximal radial migration (positive ulnar variance) confirms Essex-Lopresti longitudinal radioulnar dissociation.',
        },
      ],
    },
    decisionCriteria: [
      {
        id: 'rh-block',
        label: 'Mechanical block to pronation/supination',
        category: 'absolute-op',
        rationale: 'True bony block (after hematoma aspiration + lidocaine test) will not improve with therapy.',
      },
      {
        id: 'rh-terrible-triad',
        label: 'Terrible triad or Mason IV dislocation',
        category: 'absolute-op',
        rationale: 'Radial head is a critical secondary valgus stabilizer; must be fixed or replaced along with LUCL/coronoid.',
      },
      {
        id: 'rh-essex',
        label: 'Essex-Lopresti lesion (DRUJ + IOM disruption)',
        category: 'absolute-op',
        rationale: 'Requires radial head ORIF or replacement (NEVER excision) plus DRUJ stabilization.',
      },
      {
        id: 'rh-mason2-noblock',
        label: 'Mason II (>=2 mm) without mechanical block',
        category: 'relative-op',
        rationale: 'ORIF considered in young, high-demand patients with large articular fragment (>30%).',
      },
      {
        id: 'rh-mason1',
        label: 'Mason I (<2 mm) with smooth rotation',
        category: 'non-op-favored',
        rationale: 'Immediate early ROM after brief sling comfort yields excellent outcomes (>90%).',
      },
    ],
    indications: {
      nonOperative: [
        'Mason Type I fractures (<2 mm displacement, no mechanical block)',
        'Selected Mason Type II fractures without mechanical block and with a stable elbow/DRUJ',
      ],
      operativeAbsolute: [
        'Mechanical block to forearm pronation or supination',
        'Mason Type III with elbow instability or Essex-Lopresti lesion',
        'Mason Type IV / Terrible triad injury',
        'Open fracture',
      ],
      operativeRelative: [
        'Mason Type II >=2 mm step-off or >30% articular involvement in active/high-demand patients',
        'Displaced radial neck fracture with angulation >30°',
      ],
    },
    management: {
      erInitial: [
        'Perform forearm/DRUJ palpation to screen for Essex-Lopresti lesion',
        'Consider sterile elbow hematoma aspiration + 1% lidocaine injection to reliably test for mechanical block',
        'If dislocated (Mason IV), perform urgent closed reduction under sedation and obtain post-reduction CT',
        'Brief sling immobilization for isolated Mason I; posterior splint at 90° for unstable/Mason IV injuries',
      ],
      nonOperativeProtocol: [
        'Sling for comfort only (typically 3-7 days maximum)',
        'Initiate active elbow flexion/extension and pronation/supination immediately (within 24-48 hours)',
        'Avoid prolonged immobilization >2 weeks (leading cause of permanent elbow stiffness)',
        'Repeat X-rays at 1-2 weeks for Mason II treated non-operatively',
      ],
      operativeOptions: [
        'ORIF with headless compression screws or low-profile plates placed in the posterolateral "safe zone" (between radial styloid and Lister tubercle arc)',
        'Radial head arthroplasty (metal spacer — preferred for unreconstructable Mason III with instability, terrible triad, or Essex-Lopresti; avoid overstuffing radiocapitellar joint)',
        'Radial head excision (ONLY isolated Mason III in low-demand older adults with verified intact MCL, LCL, IOM, and DRUJ)',
      ],
      complications: [
        'Elbow stiffness (loss of terminal 10-20° extension is most common)',
        'PIN injury during lateral/Kocher surgical approach (keep forearm pronated during dissection)',
        'Radiocapitellar overstuffing (causes lateral elbow pain and capitellar erosion after arthroplasty)',
        'Chronic wrist pain / proximal radial migration (missed Essex-Lopresti)',
        'Nonunion, hardware impingement, or heterotopic ossification',
      ],
    },
  },
  {
    id: 'adult-olecranon',
    name: 'Olecranon Fracture',
    region: 'Elbow',
    patientGroup: 'adult',
    views: ['posterior', 'anterior'],
    orthobulletsUrl: 'https://www.orthobullets.com/trauma/1022/olecranon-fractures',
    summary:
      'Subcutaneous intra-articular fracture of the proximal ulna disrupting the triceps extensor mechanism. Even small displacements (>2 mm) generally require operative fixation (tension-band wiring for simple transverse vs plate ORIF for comminuted/oblique).',
    epidemiology:
      'Represents ~10% of upper extremity fractures around the elbow. Occurs in younger adults from high-energy direct blows and in older adults from low-energy falls directly onto the flexed elbow.',
    redFlags: {
      urgentConsult: [
        'Open fracture (common due to thin subcutaneous soft-tissue envelope over olecranon)',
        'Loss of active elbow extension against gravity (complete extensor mechanism disruption)',
        'Anterior trans-olecranon fracture-dislocation (Mayo Type III)',
        'Ulnar nerve deficit',
      ],
      neurovascularExam: [
        'Active elbow extension against gravity — inability confirms triceps/extensor mechanism disruption',
        'Ulnar nerve motor and sensory check (passes immediately medial to olecranon in cubital tunnel)',
        'Inspect posterior skin for abrasions, bruising, or open wounds',
      ],
      compartmentRisk: 'low',
      openFxNote:
        'Because the olecranon lies immediately subcutaneously, carefully inspect any laceration over the posterior elbow for joint communication.',
    },
    classificationSystem: 'Mayo / Colton / Schatzker (A–F) / AO (A–C)',
    subtypes: [
      {
        id: 'olec-mayo-1',
        name: 'Mayo Type I — Undisplaced (<2 mm)',
        shortLabel: 'Mayo I',
        description:
          'Fracture displaced <2 mm with intact triceps aponeurosis and preserved active elbow extension (IA non-comminuted, IB comminuted).',
        mechanism: 'Direct low-energy blow onto flexed elbow.',
        diagramKey: 'adult-olecranon-0',
        defaultManagement: 'non-operative',
        keyFeatures: [
          'Patient can actively extend elbow against gravity',
          'Treated non-operatively with brief splinting and early protected ROM',
        ],
      },
      {
        id: 'olec-mayo-2a',
        name: 'Mayo Type IIA — Displaced, Non-Comminuted, Stable',
        shortLabel: 'Mayo IIA',
        description:
          'Simple transverse or short oblique fracture displaced >=2 mm with preserved ulnohumeral joint stability.',
        mechanism: 'Fall onto outstretched hand with forceful triceps contraction pulling proximal fragment.',
        diagramKey: 'adult-olecranon-1',
        defaultManagement: 'operative',
        keyFeatures: [
          'Classic indication for tension-band wiring (TBW) OR precontoured dorsal locking plate',
          'TBW converts posterior tensile force into articular compression, though higher rate of symptomatic hardware removal',
        ],
      },
      {
        id: 'olec-mayo-2b',
        name: 'Mayo Type IIB — Displaced, Comminuted, Stable',
        shortLabel: 'Mayo IIB',
        description:
          'Displaced olecranon fracture with articular/metaphyseal comminution but stable ulnohumeral alignment.',
        mechanism: 'Higher-energy direct impact onto posterior elbow.',
        diagramKey: 'adult-olecranon-2',
        defaultManagement: 'operative',
        keyFeatures: [
          'CONTRAINDICATION to TBW (risk of shortening/articular narrowing)',
          'Requires rigid dorsal locking plate fixation',
        ],
      },
      {
        id: 'olec-mayo-3',
        name: 'Mayo Type III — Unstable (Trans-Olecranon Fx-Dislocation)',
        shortLabel: 'Mayo III',
        description:
          'Olecranon fracture with ulnohumeral joint instability/subluxation (IIIA non-comminuted, IIIB comminuted); coronoid often involved.',
        mechanism: 'High-energy direct blow pushing forearm anteriorly relative to distal humerus.',
        diagramKey: 'adult-olecranon-3',
        defaultManagement: 'operative',
        keyFeatures: [
          'Unstable joint; requires anatomic rigid plate ORIF (never TBW)',
          'Restore ulnar length and coronoid stability to maintain congruent trochlear notch',
        ],
      },
    ],
    imaging: {
      standardViews: [
        'AP and true lateral elbow radiographs (lateral view is the primary diagnostic view)',
      ],
      specialViews: [
        'Radiographs of full forearm if Monteggia-equivalent or concomitant shaft fracture suspected',
      ],
      advancedImaging: [
        'CT elbow — reserved for Mayo IIB/III comminuted fractures or trans-olecranon fracture-dislocations to map coronoid fragments',
      ],
      radiographicParameters: [
        {
          name: 'Articular Step-Off / Gap',
          normalValue: '0 mm',
          acceptableLimit: '<2 mm',
          clinicalSignificance:
            'Displacement >=2 mm disrupts joint congruity and extensor mechanism tension, warranting ORIF.',
        },
        {
          name: 'Ulnohumeral Congruence',
          normalValue: 'Concentric trochlear notch',
          acceptableLimit: 'No subluxation',
          clinicalSignificance:
            'Anterior shift of radius/ulna relative to distal humerus defines Mayo Type III instability.',
        },
      ],
    },
    decisionCriteria: [
      {
        id: 'olec-extensor',
        label: 'Loss of active elbow extension (Mayo II / III)',
        category: 'absolute-op',
        rationale: 'Indicates disrupted extensor mechanism requiring surgical restoration.',
      },
      {
        id: 'olec-open',
        label: 'Open fracture',
        category: 'absolute-op',
        rationale: 'Subcutaneous intra-articular joint contamination requires urgent debridement and fixation.',
      },
      {
        id: 'olec-unstable',
        label: 'Comminuted or unstable (Mayo IIB / III)',
        category: 'absolute-op',
        rationale: 'Requires dorsal locking plate ORIF; tension-band wiring fails in comminuted/oblique patterns.',
      },
      {
        id: 'olec-elderly-low',
        label: 'Displaced simple fx in very frail, low-demand elderly',
        category: 'relative-op',
        rationale: 'Select non-ambulatory/frail patients may tolerate functional non-op care (accepted fibrous union) to avoid surgical/hardware risk.',
      },
      {
        id: 'olec-mayo1',
        label: 'Mayo Type I (<2 mm, intact extension)',
        category: 'non-op-favored',
        rationale: 'Heals reliably with short-term splint and early protected motion.',
      },
    ],
    indications: {
      nonOperative: [
        'Mayo Type I fractures (<2 mm displacement, intact active extension)',
        'Selected frail, very low-demand elderly patients unable to tolerate surgery',
      ],
      operativeAbsolute: [
        'Open olecranon fracture',
        'Displaced fracture >=2 mm with loss of extensor mechanism (Mayo II)',
        'Unstable / trans-olecranon fracture-dislocation (Mayo III)',
      ],
      operativeRelative: [
        'Fragment excision + triceps advancement (only rare elderly osteoporotic small proximal avulsion <50% of joint)',
      ],
    },
    management: {
      erInitial: [
        'Apply well-padded posterior long-arm splint at 45-60° flexion (avoid excessive flexion that pulls fragment apart)',
        'Test and document active elbow extension and ulnar nerve status',
        'Elevate elbow and administer analgesia',
      ],
      nonOperativeProtocol: [
        'Posterior splint or sling for 1-3 weeks (for Mayo I only)',
        'Repeat lateral X-ray at 7-10 days to ensure no interval displacement',
        'Begin gentle active ROM at 1-2 weeks; avoid resisted elbow extension until 6 weeks',
      ],
      operativeOptions: [
        'Tension-band wiring (TBW — two parallel K-wires + figure-of-8 wire; best for simple transverse Mayo IIA; higher rate of wire migration/hardware irritation)',
        'Precontoured dorsal locking plate ORIF (gold standard for comminuted IIB, oblique, distal to coronoid, and unstable III patterns; lower reoperation than TBW in many series)',
        'Intramedullary cancellous screw or suture anchor (select simple patterns)',
      ],
      complications: [
        'Symptomatic/prominent hardware (most common complication — up to 40-70% with TBW, 15-25% with plating)',
        'Loss of terminal elbow extension (10-15°)',
        'K-wire migration or loss of fixation',
        'Ulnar neuropathy',
        'Nonunion, post-traumatic arthritis, or anterior interosseous/median nerve injury (rare over-long anterior K-wire)',
      ],
    },
  },
  {
    id: 'adult-forearm',
    name: 'Forearm Shaft / Both-Bone Fracture',
    region: 'Forearm',
    patientGroup: 'adult',
    views: ['anterior', 'posterior'],
    orthobulletsUrl: 'https://www.orthobullets.com/trauma/1025/radius-and-ulnar-shaft-fractures',
    summary:
      'Adult diaphyseal fractures behave like intra-articular injuries requiring anatomic restoration of the radial bow (most important variable) and 6 cortices per side. Nearly all >=10 yrs are operative, including ALL adult Galeazzi cases (companions: Monteggia https://www.orthobullets.com/trauma/1024/monteggia-fractures, Galeazzi https://www.orthobullets.com/trauma/1029/galeazzi-fractures).',
    epidemiology:
      'Occurs primarily from high-energy trauma (MVC, falls from height, assault/"nightstick" injury). Isolated midshaft fractures without joint involvement are rare — always evaluate both the elbow (PRUJ) and wrist (DRUJ).',
    redFlags: {
      urgentConsult: [
        'Open fracture (very common due to subcutaneous ulna)',
        'Acute forearm compartment syndrome (pain out of proportion, pain with passive finger stretch, tense compartments)',
        'Monteggia or Galeazzi fracture-dislocation with unreduced joint',
        'Floating elbow (ipsilateral humeral shaft fracture)',
        'Neurovascular injury (especially PIN in Monteggia)',
      ],
      neurovascularExam: [
        'PIN (posterior interosseous nerve) — MOST common nerve injury in Monteggia; test thumb/MCP extension (EPL/EDC)',
        'Median/AIN and ulnar nerves (sensory + motor)',
        'Radial and ulnar artery pulses',
        'Serial forearm compartment checks (volar and dorsal compartments)',
      ],
      compartmentRisk: 'high',
      openFxNote:
        'High-energy open both-bone fractures require urgent IV antibiotics, irrigation/debridement, and rigid plate fixation (or staged ex-fix if gross contamination).',
    },
    classificationSystem: 'Monteggia (Bado I–IV) / Galeazzi / Both-Bone Diaphyseal',
    subtypes: [
      {
        id: 'fa-both-bone',
        name: 'Both-Bone Forearm Shaft Fracture',
        shortLabel: 'Both-Bone',
        description:
          'Combined fractures of both radial and ulnar diaphyses. Almost always unstable and considered an intra-articular equivalent requiring ORIF.',
        mechanism: 'High-energy fall onto outstretched hand or direct blunt trauma.',
        diagramKey: 'adult-forearm-0',
        defaultManagement: 'operative',
        keyFeatures: [
          'Must restore exact anatomic radial bow (magnitude ~15 mm at ~60% of radial length)',
          'Fixed with 3.5 mm compression plating (minimum 6 cortices per side per bone)',
          'Non-operative care leads to high rates of malunion, nonunion, and loss of rotation',
        ],
      },
      {
        id: 'fa-monteggia',
        name: 'Monteggia Fracture-Dislocation (Bado I–IV)',
        shortLabel: 'Monteggia',
        description:
          'Proximal/mid-ulnar shaft fracture with dislocation of the radial head (Bado I: anterior, most common ~60%; II: posterior; III: lateral; IV: both-bone + radial head dislocation).',
        mechanism: 'Direct blow to ulna or fall on hyperpronated/extended forearm.',
        diagramKey: 'adult-forearm-1',
        defaultManagement: 'operative',
        keyFeatures: [
          'Mnemonic: MUGR — Monteggia = Ulna fracture + Radial head dislocation',
          'Check radiocapitellar line on EVERY elbow X-ray view so dislocation is not missed',
          'Anatomic ORIF of the ulna typically reduces the radial head automatically; PIN palsy is most common associated nerve injury',
        ],
      },
      {
        id: 'fa-galeazzi',
        name: 'Galeazzi Fracture-Dislocation',
        shortLabel: 'Galeazzi',
        description:
          'Distal/middle-third radial shaft fracture combined with distal radioulnar joint (DRUJ) dislocation ("fracture of necessity").',
        mechanism: 'Fall onto outstretched hand with extreme pronation.',
        diagramKey: 'adult-forearm-2',
        defaultManagement: 'operative',
        keyFeatures: [
          'Mnemonic: GRIM — Galeazzi = Radius fracture + DRUJ instability',
          'Suspect if radial shortening >5 mm, ulnar styloid base fx, or DRUJ widening >2 mm on AP wrist',
          'Requires anatomic radial plate ORIF and intraoperative DRUJ stability check (pin in supination if unstable)',
        ],
      },
      {
        id: 'fa-nightstick',
        name: 'Isolated Ulnar Shaft ("Nightstick") Fracture',
        shortLabel: 'Nightstick',
        description:
          'Isolated mid- or distal-third ulnar shaft fracture caused by a direct blow defending the head/body.',
        mechanism: 'Direct blunt impact to the ulnar border of the forearm.',
        diagramKey: 'adult-forearm-3',
        defaultManagement: 'depends',
        keyFeatures: [
          'Nondisplaced (<50% translation, <10° angulation, distal 2/3, intact PRUJ/DRUJ): treat non-operatively in functional sleeve/short-arm cast',
          'Displaced (>50% translation or >10° angulation) or proximal 1/3: plate ORIF',
        ],
      },
    ],
    imaging: {
      standardViews: [
        'AP and lateral radiographs of the ENTIRE forearm',
        'Dedicated views of BOTH the elbow (PRUJ) and wrist (DRUJ) — mandatory rule of "joint above and joint below"',
      ],
      specialViews: [
        'True lateral wrist view — evaluates dorsal/volar subluxation of ulnar head in Galeazzi injuries',
      ],
      advancedImaging: [
        'CT wrist — rarely needed acutely unless DRUJ reduction remains equivocal after radial ORIF',
      ],
      radiographicParameters: [
        {
          name: 'Radial Bow',
          normalValue: '~15 mm max bow at ~60% distal from radial tuberosity',
          acceptableLimit: 'Anatomic restoration (match contralateral)',
          clinicalSignificance:
            'Loss of radial bow or malrotation >10° drastically reduces pronation/supination arc.',
        },
        {
          name: 'Radiocapitellar Line (Elbow)',
          normalValue: 'Bisects capitellum on ALL views',
          acceptableLimit: 'Aligned',
          clinicalSignificance:
            'Must be verified to rule out occult Monteggia radial head dislocation.',
        },
        {
          name: 'DRUJ Congruence (Wrist)',
          normalValue: '<2 mm widening, <5 mm radial shortening',
          acceptableLimit: 'Stable anatomic reduction',
          clinicalSignificance:
            'Radial shortening >5 mm or ulnar styloid base fracture strongly predicts Galeazzi DRUJ disruption.',
        },
        {
          name: 'Nightstick Angulation / Displacement',
          normalValue: '0° / 0%',
          acceptableLimit: '<10° angulation and <50% translation',
          clinicalSignificance:
            'Isolated ulnar shaft fractures exceeding these thresholds require ORIF to prevent nonunion.',
        },
      ],
    },
    decisionCriteria: [
      {
        id: 'fa-both-disp',
        label: 'Adult both-bone forearm fracture',
        category: 'absolute-op',
        rationale: 'Unstable intra-articular equivalent; requires rigid plate ORIF to restore radial bow and rotation.',
      },
      {
        id: 'fa-monteggia-galeazzi',
        label: 'Monteggia or Galeazzi fracture-dislocation',
        category: 'absolute-op',
        rationale: 'Non-operative management causes persistent joint dislocation, severe stiffness, and chronic pain.',
      },
      {
        id: 'fa-comp',
        label: 'Open fracture or suspected compartment syndrome',
        category: 'absolute-op',
        rationale: 'Surgical emergency requiring fasciotomy (if compartment syndrome), debridement, and fixation.',
      },
      {
        id: 'fa-nightstick-disp',
        label: 'Isolated ulna >10° angulation or >50% displacement',
        category: 'relative-op',
        rationale: 'Higher risk of nonunion and restricted forearm rotation without plating.',
      },
      {
        id: 'fa-nightstick-nondisp',
        label: 'Nondisplaced isolated ulnar ("nightstick") fracture',
        category: 'non-op-favored',
        rationale: 'Good union (>90%) with short-arm cast or functional sleeve bracing when PRUJ/DRUJ are intact.',
      },
    ],
    indications: {
      nonOperative: [
        'Nondisplaced isolated ulnar shaft ("nightstick") fracture (<50% translation, <10° angulation, intact PRUJ/DRUJ)',
      ],
      operativeAbsolute: [
        'Almost all adult both-bone forearm shaft fractures',
        'All Monteggia and Galeazzi fracture-dislocations',
        'Open forearm fractures',
        'Displaced isolated radial shaft fracture (high risk of nonunion/DRUJ dysfunction)',
      ],
      operativeRelative: [
        'Displaced isolated ulnar shaft fracture (>50% displacement or >10° angulation)',
      ],
    },
    management: {
      erInitial: [
        'Apply well-padded sugar-tong splint with elbow at 90° and neutral rotation (forearm compartment space maximized)',
        'Elevate above heart level; monitor aggressively for compartment syndrome',
        'Document PIN (thumb/MCP extension), median, ulnar nerve status and radial/ulnar pulses',
        'Verify elbow and wrist joints on X-rays so Monteggia/Galeazzi are never missed',
      ],
      nonOperativeProtocol: [
        'For nondisplaced nightstick fractures only: short-arm cast or functional brace for 4-6 weeks',
        'Repeat X-rays at 1-2 weeks to verify alignment and intact DRUJ/PRUJ',
        'Immediate finger, shoulder, and gentle elbow motion',
      ],
      operativeOptions: [
        'ORIF with 3.5 mm LC-DCP or locking compression plates via separate incisions (volar Henry approach for proximal/distal radius; subcutaneous ulnar border for ulna; avoid single-incision to reduce radioulnar synostosis risk)',
        'Minimum 6 cortices (3 bicortical screws) proximal and distal to each fracture site',
        'Intraoperative check of radial head (Monteggia) and DRUJ stability (Galeazzi — sugar-tong cast in supination or temporary DRUJ K-wires if unstable)',
      ],
      complications: [
        'Forearm compartment syndrome (catastrophic Volkmann contracture if missed)',
        'Radioulnar synostosis (highest risk with high-energy trauma, single incision, or head injury)',
        'Posterior interosseous nerve (PIN) injury (Monteggia or proximal radial approach)',
        'Refracture after premature plate removal (wait >=18-24 months if removed)',
        'Nonunion, malunion (loss of pronation/supination), and chronic DRUJ instability',
      ],
    },
  },
  {
    id: 'adult-distal-radius',
    name: 'Distal Radius Fracture',
    region: 'Wrist',
    patientGroup: 'adult',
    views: ['anterior', 'posterior'],
    zoomRegion: 'hand-wrist',
    orthobulletsUrl: 'https://www.orthobullets.com/trauma/1027/distal-radius-fractures',
    summary:
      'Most common adult fracture overall. Evaluate both classic eponyms (Colles, Smith, Barton, Chauffeur, Die-punch) and objective post-reduction radiographic parameters (radial height, radial inclination, volar tilt, articular step-off).',
    epidemiology:
      'Accounts for ~17-20% of all ER fractures. Bimodal distribution: high-energy injuries in young males and low-energy fragility falls onto an outstretched hand (FOOSH) in postmenopausal women.',
    redFlags: {
      urgentConsult: [
        'Open fracture',
        'Acute carpal tunnel syndrome (progressive median nerve paresthesias/motor loss after injury or reduction — urgent release + ORIF)',
        'Vascular compromise (dysvascular hand)',
        'Volar/dorsal Barton shear fracture-dislocation with unreduced carpus',
      ],
      neurovascularExam: [
        'Median nerve (most common injury, ~5-15%): test palmar thumb/index/middle/radial ring sensation and APB/OK sign; distinguish mild contusion from progressive acute carpal tunnel syndrome',
        'Radial and ulnar nerve sensory/motor check',
        'EPL tendon integrity (risk of delayed attritional rupture weeks later)',
        'Assess fingers for distal perfusion and swelling/tight cast pressure',
      ],
      compartmentRisk: 'low',
      openFxNote:
        'Even small volar puncture wounds from the proximal radial shaft spike represent open fractures requiring urgent irrigation, antibiotics, and operative debridement.',
    },
    classificationSystem: 'Eponyms & Fernandez Mechanism Classification (I–V)',
    subtypes: [
      {
        id: 'dr-colles',
        name: 'Colles Fracture (Extra-Articular, Dorsal Angulation)',
        shortLabel: 'Colles',
        description:
          'Classic dorsally displaced and dorsally angulated ("dinner-fork deformity") distal radius fracture with shortening and loss of radial inclination.',
        mechanism: 'Fall onto extended/dorsiflexed outstretched hand (FOOSH).',
        diagramKey: 'adult-distal-radius-0',
        defaultManagement: 'depends',
        keyFeatures: [
          'Most common distal radius fracture pattern (often Fernandez Type I bending)',
          'Non-operative closed reduction + sugar-tong splint/cast if post-reduction parameters remain acceptable',
          'ORIF favored if unstable (Lafontaine criteria: dorsal comminution >50%, >20° dorsal tilt, intra-articular, ulna fx, age >60)',
        ],
      },
      {
        id: 'dr-smith',
        name: 'Smith Fracture (Volar Angulation / Reverse Colles)',
        shortLabel: 'Smith',
        description:
          'Volarly displaced and volarly angulated ("garden-spade deformity") extra-articular distal radius fracture.',
        mechanism: 'Fall onto flexed wrist or direct blow to dorsal hand.',
        diagramKey: 'adult-distal-radius-1',
        defaultManagement: 'operative',
        keyFeatures: [
          'Inherently unstable in standard closed immobilization',
          'Typically treated with volar buttress/locking plate ORIF',
        ],
      },
      {
        id: 'dr-barton',
        name: 'Barton Fracture (Volar or Dorsal Rim Shear + Carpal Subluxation)',
        shortLabel: 'Barton',
        description:
          'Intra-articular shear fracture of the volar or dorsal rim of the distal radius accompanied by subluxation/dislocation of the radiocarpal joint (Fernandez Type II).',
        mechanism: 'High-energy shear force across the wrist joint.',
        diagramKey: 'adult-distal-radius-2',
        defaultManagement: 'operative',
        keyFeatures: [
          'Volar Barton is more common than dorsal Barton',
          'Almost ALWAYS unstable and requires buttress plate ORIF to restore joint stability',
        ],
      },
      {
        id: 'dr-chauffeur',
        name: 'Chauffeur / Hutchinson Fracture (Radial Styloid)',
        shortLabel: 'Chauffeur',
        description:
          'Oblique intra-articular avulsion or shear fracture of the radial styloid process.',
        mechanism: 'Direct blow to back of wrist/crank kickback or forced ulnar deviation.',
        diagramKey: 'adult-distal-radius-3',
        defaultManagement: 'depends',
        keyFeatures: [
          'High association with intercarpal ligament injuries (especially scapholunate dissociation)',
          'Displaced styloid (>2 mm) fixed with radial styloid screws or locking plate',
        ],
      },
      {
        id: 'dr-die-punch',
        name: 'Die-Punch Fracture (Lunate Fossa Depression)',
        shortLabel: 'Die-Punch',
        description:
          'Impacted intra-articular depression fracture of the lunate fossa caused by axial loading through the lunate (Fernandez Type III compression).',
        mechanism: 'High-energy axial load straight down the wrist.',
        diagramKey: 'adult-distal-radius-4',
        defaultManagement: 'operative',
        keyFeatures: [
          'May be subtle on plain AP; CT clarifies depth of articular step-off',
          'Requires disimpaction, subchondral rafting fixation, and possible bone graft if >2 mm step-off',
        ],
      },
    ],
    imaging: {
      standardViews: [
        'True PA, lateral, and oblique radiographs of the wrist',
        'Assess post-reduction PA/lateral radiographs inside splint to confirm parameters',
      ],
      specialViews: [
        '10-15° tilted lateral view — better visualizes articular step-off of the lunate fossa and volar/dorsal screw placement',
      ],
      advancedImaging: [
        'CT wrist — invaluable for comminuted intra-articular, die-punch, or Barton fractures to quantify step-off and plan fixation',
      ],
      radiographicParameters: [
        {
          name: 'Radial Height (Length)',
          normalValue: '13 mm',
          acceptableLimit: '<5 mm shortening (<3 mm non-op extra-articular)',
          clinicalSignificance:
            'Excessive shortening causes ulnar impaction syndrome, DRUJ dysfunction, and weak grip strength.',
        },
        {
          name: 'Radial Inclination',
          normalValue: '23°',
          acceptableLimit: '<5° change',
          clinicalSignificance:
            'Loss of inclination shifts load toward the ulnar carpus and disrupts wrist biomechanics.',
        },
        {
          name: 'Volar Tilt',
          normalValue: '11° volar',
          acceptableLimit: '<5° dorsal angulation (or within 20° of contralateral)',
          clinicalSignificance:
            'Dorsal angulation >10° is an operative indication in active adults; >20° is a LaFontaine instability predictor.',
        },
        {
          name: 'Articular Step-Off',
          normalValue: '0 mm',
          acceptableLimit: '<2 mm',
          clinicalSignificance:
            'Stepoff >1-2 mm leads to post-traumatic arthrosis in 90% of young adults.',
        },
      ],
    },
    decisionCriteria: [
      {
        id: 'dr-open-act',
        label: 'Open fracture or acute carpal tunnel syndrome',
        category: 'absolute-op',
        rationale: 'Requires urgent surgical debridement/carpal tunnel release and stable internal fixation.',
      },
      {
        id: 'dr-barton-smith',
        label: 'Barton shear fx-dislocation or displaced Smith fx',
        category: 'absolute-op',
        rationale: 'Inherently unstable intra-articular/volar shear injuries that redisplace without buttress plating.',
      },
      {
        id: 'dr-unacceptable',
        label: 'Post-reduction step-off >=2 mm, dorsal tilt >5-10°, or shortening >3-5 mm',
        category: 'relative-op',
        rationale: 'Exceeds acceptable alignment limits in active adults; volar locking plate ORIF restores anatomy and allows early motion.',
      },
      {
        id: 'dr-elderly-tol',
        label: 'Low-demand elderly (>65 y) with modest residual deformity',
        category: 'non-op-favored',
        rationale: 'Clinical outcomes at 1 year are often equivalent between casting and ORIF in low-demand older adults despite radiographic malunion.',
      },
      {
        id: 'dr-stable',
        label: 'Nondisplaced or stably reduced extra-articular fx',
        category: 'non-op-favored',
        rationale: 'Reliable healing in sugar-tong splint transitioned to short-arm cast for 5-6 weeks.',
      },
    ],
    indications: {
      nonOperative: [
        'Nondisplaced fractures',
        'Extra-articular fractures achieving and maintaining acceptable post-reduction alignment',
        'Low-demand elderly patients with moderate deformity where surgical risk outweighs cosmetic/radiographic gain',
      ],
      operativeAbsolute: [
        'Open distal radius fracture',
        'Acute progressive carpal tunnel syndrome',
        'Associated vascular injury',
        'Barton fracture-dislocation with carpal subluxation',
      ],
      operativeRelative: [
        'Post-reduction radial shortening >3-5 mm, dorsal tilt >5-10°, radial inclination <15°, or articular step-off >=2 mm',
        'Unstable Smith or displaced Chauffeur/die-punch fracture',
        'Bilateral wrist fractures or polytrauma',
        'Loss of reduction at 1-2 week follow-up',
      ],
    },
    management: {
      erInitial: [
        'Perform hematoma block (or procedural sedation) and perform closed reduction with longitudinal traction + reversal of deformity',
        'Apply well-molded sugar-tong splint with 3-point molding (leave MCP joints completely free to flex to 90° and avoid excessive wrist flexion — prevents acute CTS)',
        'Obtain post-reduction PA/lateral radiographs to verify parameters',
        'Document median nerve status BEFORE and AFTER reduction',
      ],
      nonOperativeProtocol: [
        'Sugar-tong splint for 1-2 weeks until acute swelling resolves, then transition to short-arm cast (total 5-6 weeks)',
        'Repeat PA/lateral X-rays at 1 and 2 weeks to catch early loss of reduction (most common in first 2 weeks)',
        'Immediate active finger, thumb, and shoulder ROM exercises ("keep fingers moving")',
      ],
      operativeOptions: [
        'Volar locking plate (VLP) via FCR approach (modern gold standard for most unstable extra- and intra-articular fractures; enables early wrist motion)',
        'Dorsal locking plate or fragment-specific fixation (for dorsal rim/die-punch comminution)',
        'Closed reduction + percutaneous K-wire pinning (select extra-articular or simple fractures with intact volar cortex)',
        'Spanning bridge plate or external fixation (severely comminuted high-energy or open fractures)',
      ],
      complications: [
        'Loss of reduction / malunion (most common non-operative complication)',
        'Median neuropathy / acute or delayed carpal tunnel syndrome',
        'EPL tendon rupture (occurs even in nondisplaced Colles fractures due to ischemia/Lister tubercle friction; treat with EIP transfer)',
        'FPL tendon rupture (from prominent volar plate distal to watershed line)',
        'Complex regional pain syndrome (CRPS) and stiff digits',
      ],
    },
  },
  {
    id: 'adult-scaphoid',
    name: 'Scaphoid Fracture',
    region: 'Wrist / Hand',
    patientGroup: 'adult',
    views: ['anterior', 'posterior'],
    zoomRegion: 'hand-wrist',
    orthobulletsUrl: 'https://www.orthobullets.com/hand/6034/scaphoid-fracture',
    summary:
      'Most common carpal bone fracture (~70%). Blood supply enters distally and flows RETROGRADE from the dorsal carpal branch of the radial artery — making waist and proximal pole fractures prone to nonunion and avascular necrosis (AVN). Never dismiss a normal initial X-ray in a patient with snuffbox tenderness.',
    epidemiology:
      'Accounts for 60-70% of all carpal fractures, peaking in active young males (15-40 years) after a fall onto an outstretched, hyperextended, radially deviated hand (FOOSH). Up to 20-25% are radiographically occult on initial plain films.',
    redFlags: {
      urgentConsult: [
        'Trans-scaphoid perilunate fracture-dislocation (disrupted Gilula arcs / spilled-teacup sign on lateral view)',
        'Open carpal fracture or acute median nerve compression',
        'Proximal pole fracture or displaced waist fracture (>1 mm) — high AVN/nonunion risk requiring ortho referral',
      ],
      neurovascularExam: [
        'Anatomic snuffbox tenderness (palpate between EPL and EPB/APL tendons) — high sensitivity',
        'Scaphoid tubercle tenderness (volar distal pole) and axial thumb compression pain',
        'Median nerve screen (mandatory if perilunate dislocation suspected)',
        'Inspect wrist swelling and screen for associated distal radius or radial styloid tenderness',
      ],
      compartmentRisk: 'low',
    },
    classificationSystem: 'Herbert & Fisher (A–D) / Mayo (I–V) / Russe',
    subtypes: [
      {
        id: 'scaph-tuberosity',
        name: 'Distal Pole / Tuberosity Fracture',
        shortLabel: 'Tuberosity',
        description:
          'Extra-articular avulsion or fracture of the distal scaphoid pole where rich arterial inflow enters.',
        mechanism: 'Direct blow or forced radial deviation.',
        diagramKey: 'adult-scaphoid-0',
        defaultManagement: 'non-operative',
        keyFeatures: [
          'Accounts for ~10-15% of scaphoid fractures',
          'Excellent blood supply; lowest AVN risk',
          'Union rate >95% with short-arm thumb spica cast (4-6 weeks)',
        ],
      },
      {
        id: 'scaph-waist-nondisp',
        name: 'Scaphoid Waist — Nondisplaced (<1 mm)',
        shortLabel: 'Waist Nondisp',
        description:
          'Most common location (~65-70%). Nondisplaced fracture (<1 mm step-off/gap) with intact intrascaphoid angle.',
        mechanism: 'Hyperextension FOOSH forcing scaphoid against dorsal lip of distal radius.',
        diagramKey: 'adult-scaphoid-1',
        defaultManagement: 'depends',
        keyFeatures: [
          'Can heal in short-arm thumb spica cast (8-12 weeks; ~90% union)',
          'Percutaneous headless compression screw offers faster return to sport/work and avoids prolonged casting',
        ],
      },
      {
        id: 'scaph-waist-disp',
        name: 'Scaphoid Waist — Displaced (>=1 mm) / Humpback',
        shortLabel: 'Waist Disp',
        description:
          'Unstable waist fracture with >=1 mm displacement, comminution, or volar "humpback" collapse (flexion of distal pole, extension of proximal pole/DISI).',
        mechanism: 'High-energy hyperextension wrist trauma.',
        diagramKey: 'adult-scaphoid-2',
        defaultManagement: 'operative',
        keyFeatures: [
          'Nonunion rate up to 50% if treated non-operatively',
          'Requires anatomic reduction (correcting humpback/DISI) + headless compression screw ORIF',
        ],
      },
      {
        id: 'scaph-proximal-pole',
        name: 'Proximal Pole Fracture',
        shortLabel: 'Proximal Pole',
        description:
          'Fracture in the proximal 20% of the scaphoid — completely isolated from the retrograde dorsal radial artery blood supply.',
        mechanism: 'High-energy hyperextension and ulnar/radial shear.',
        diagramKey: 'adult-scaphoid-3',
        defaultManagement: 'operative',
        keyFeatures: [
          'Highest risk of avascular necrosis (AVN ~30-40%+) and nonunion',
          'Surgical fixation with dorsal-approach headless compression screw strongly recommended even if minimally displaced',
        ],
      },
    ],
    imaging: {
      standardViews: [
        'PA, true lateral, and oblique radiographs of the wrist',
        'Assess Gilula carpal arcs and scapholunate angle on lateral view',
      ],
      specialViews: [
        'Ulnar-deviated PA ("scaphoid view", 20° ulnar deviation) — elongates scaphoid; repeat X-ray at 14-21 d if negative (27% initially occult)',
      ],
      advancedImaging: [
        'MRI wrist — most sensitive (~100% <24 hrs) and detects AVN on T1; Bone scan (72 hrs: 100% sens / 98% spec)',
        'CT wrist (1 mm cuts along scaphoid long axis) — best for fracture location, humpback deformity, and confirming union',
      ],
      radiographicParameters: [
        {
          name: 'Fragment Displacement / Gap',
          normalValue: '0 mm',
          acceptableLimit: '<=1 mm',
          clinicalSignificance:
            'Displacement >1 mm defines instability and warrants percutaneous headless screw or ORIF.',
        },
        {
          name: 'Radiolunate Angle (DISI) / Humpback',
          normalValue: 'Radiolunate <15°, Humpback <15°',
          acceptableLimit: 'DISI <=15°, Humpback <15°',
          clinicalSignificance:
            'Humpback >=15° or radiolunate >15° (DISI) mandates open reduction and internal fixation.',
        },
        {
          name: 'Lateral Intrascaphoid Angle',
          normalValue: '<35°',
          acceptableLimit: '<=35°',
          clinicalSignificance:
            'Angle >35° indicates humpback deformity requiring volar FCR ORIF and bone graft.',
        },
      ],
    },
    decisionCriteria: [
      {
        id: 'scaph-perilunate',
        label: 'Trans-scaphoid perilunate fracture-dislocation',
        category: 'absolute-op',
        rationale: 'Orthopedic emergency requiring urgent closed reduction and surgical ligament + scaphoid fixation.',
      },
      {
        id: 'scaph-disp',
        label: 'Displaced waist fracture (>=1 mm) or humpback/DISI',
        category: 'absolute-op',
        rationale: 'High nonunion rate (~50%) non-operatively; requires reduction and headless compression screw ORIF.',
      },
      {
        id: 'scaph-prox',
        label: 'Proximal pole fracture (any displacement)',
        category: 'relative-op',
        rationale: 'Retrograde blood supply produces very high AVN and nonunion risk; dorsal headless screw fixation favored.',
      },
      {
        id: 'scaph-waist-athlete',
        label: 'Nondisplaced waist fx in athlete / manual worker',
        category: 'relative-op',
        rationale: 'Percutaneous headless screw allows much faster return to play/work vs 8-12 weeks in cast.',
      },
      {
        id: 'scaph-tub-occult',
        label: 'Tuberosity fx or nondisplaced waist fx (<1 mm)',
        category: 'non-op-favored',
        rationale: 'High union rate (>90-95%) with short-arm thumb spica cast.',
      },
    ],
    indications: {
      nonOperative: [
        'Tuberosity / distal pole fractures',
        'Nondisplaced (<1 mm), stable scaphoid waist fractures in patients willing to wear cast 8-12 weeks',
        'Suspected occult fracture pending repeat X-ray (2 weeks) or MRI',
      ],
      operativeAbsolute: [
        'Displaced fracture >=1 mm or fracture gap >1 mm',
        'Trans-scaphoid perilunate fracture-dislocation',
        'Humpback deformity (intrascaphoid angle >35°) or DISI (SL angle >60°)',
        'Open fracture',
      ],
      operativeRelative: [
        'Proximal pole fractures (even nondisplaced, due to high AVN/nonunion risk)',
        'Nondisplaced waist fractures in high-demand athletes or laborers desiring earlier mobilization',
        'Delayed presentation (>4 weeks) or established nonunion',
      ],
    },
    management: {
      erInitial: [
        'If snuffbox tenderness + NORMAL initial X-ray: ALWAYS immobilize in a thumb spica splint/cast as a presumed occult scaphoid fracture',
        'Arrange follow-up at 10-14 days for repeat exam + scaphoid views OR early MRI (most cost-effective for rapid clearance)',
        'For confirmed fractures, apply thumb spica splint and arrange timely orthopedic referral (especially proximal pole/displaced)',
      ],
      nonOperativeProtocol: [
        'Short-arm thumb spica cast (leaves thumb IP joint free; long-arm offers no proven advantage for union in nondisplaced waist fx)',
        'Duration: tuberosity 4-6 weeks; waist 8-12 weeks; proximal pole 12-16+ weeks if managed non-operatively',
        'Confirm bony bridging with CT before discontinuing cast/returning to contact sports if radiographic union is uncertain',
      ],
      operativeOptions: [
        'Headless compression screw (Herbert / Acutrak screw) — percutaneous or open volar approach for waist fractures; dorsal approach for proximal pole fractures (provides more central screw axis)',
        'Open reduction + structural volar wedge bone graft (for humpback deformity or chronic nonunion)',
        'Vascularized bone graft (e.g., 1,2-ICSRA distal radius graft) for nonunion with proximal pole AVN',
      ],
      complications: [
        'Nonunion (leads to predictable scaphoid nonunion advanced collapse — SNAC wrist arthritis)',
        'Avascular necrosis (AVN) of the proximal pole (retrograde blood supply)',
        'Humpback malunion / DISI carpal collapse',
        'Hardware prominence or STT joint arthritis',
      ],
    },
  },
];
