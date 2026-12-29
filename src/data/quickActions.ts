import type { FractureId, QuickAction } from '../types/fracture';

/**
 * Curated <5-second ER bedside triage cards for all 29 fracture topics.
 * Derived directly from each topic's existing erInitial, redFlags, and indications data.
 */
export const TOPIC_QUICK_ACTIONS: Record<FractureId, QuickAction> = {
  // ── Adult Upper Extremity (9) ───────────────────────────────────────────
  'adult-clavicle': {
    splint: 'Simple arm sling for comfort (avoid figure-of-8 brace)',
    nvCheck: 'Radial/ulnar pulses, bilateral BP if subclavian concern, brachial plexus, skin tenting',
    consultTrigger: 'STAT: Open fx, skin tenting/blanching, vascular injury, or floating shoulder. Routine ortho f/u if >100% displaced or >2 cm shortened.',
    erPearl: 'Always inspect skin directly over sharp midshaft spikes and check posterior SC dislocation on medial injuries.',
  },
  'adult-proximal-humerus': {
    splint: 'Simple sling or collar-and-cuff for comfort',
    nvCheck: 'Axillary nerve (lateral deltoid "regimental badge" sensation) + distal radial/ulnar pulses',
    consultTrigger: 'STAT: Fracture-dislocation, open fx, or vascular injury. Urgent ortho if 3–4 part, head-split, or GT displaced >5 mm.',
    erPearl: 'Do NOT attempt aggressive closed reduction of a surgical neck fracture-dislocation in the ER without ortho/GA.',
  },
  'adult-humeral-shaft': {
    splint: 'Well-padded coaptation (U-shaped sugar-tong) splint + collar-and-cuff sling',
    nvCheck: 'Radial nerve (~11–12%): wrist extension, MCP/thumb extension, dorsal 1st web space sensation',
    consultTrigger: 'STAT: Open fx, vascular injury, floating elbow, or radial nerve palsy AFTER reduction. Outpatient ortho for isolated closed fx.',
    erPearl: 'Avoid heavy hanging-arm casts that distract the fracture; primary closed radial nerve palsy is usually neuropraxia.',
  },
  'adult-distal-humerus': {
    splint: 'Well-padded posterior long-arm splint at 70–90° flexion (no tight circumferential wrap)',
    nvCheck: 'Ulnar nerve (5th digit sensation, interossei), median/AIN, radial/PIN, and radial pulse',
    consultTrigger: 'STAT: Open fx, neurovascular deficit, or tense compartment. Urgent ortho for virtually all displaced intra-articular/supracondylar fx.',
    erPearl: 'Elevate above heart level unless compartment syndrome is suspected (keep at heart level and escalate emergently if suspected); nearly all adult displaced distal humerus fractures require ORIF.',
  },
  'adult-radial-head': {
    splint: 'Simple sling (isolated Mason I) or posterior long-arm splint at 90° (unstable/dislocated)',
    nvCheck: 'PIN (thumb/MCP extension), ulnar nerve, and palpate entire forearm + DRUJ for Essex-Lopresti',
    consultTrigger: 'STAT: Terrible triad (elbow dislocation + coronoid fx) or Essex-Lopresti. Urgent ortho if mechanical block to pronation/supination.',
    erPearl: 'Sterile elbow hematoma aspiration + 1% lidocaine differentiates pain guarding from true mechanical block.',
  },
  'adult-olecranon': {
    splint: 'Well-padded posterior long-arm splint at 45–60° flexion (avoid >90° pull on fragment)',
    nvCheck: 'Active elbow extension against gravity (extensor mechanism) + ulnar nerve exam',
    consultTrigger: 'STAT: Open fx or elbow fracture-dislocation (Mayo III). Urgent ortho if displaced >2 mm or extensor lag.',
    erPearl: 'Thin posterior subcutaneous skin makes open wounds common—inspect closely and avoid flexing past 60°.',
  },
  'adult-forearm': {
    splint: 'Well-padded sugar-tong splint with elbow at 90° and neutral forearm rotation',
    nvCheck: 'PIN (thumb/MCP extension — classic in Monteggia), median/AIN, ulnar nerve, radial/ulnar pulses',
    consultTrigger: 'STAT: Open fx, compartment syndrome, or Monteggia/Galeazzi. Urgent ortho for virtually all adult both-bone shaft fx.',
    erPearl: 'Always image BOTH elbow and wrist joints and verify radiocapitellar alignment + DRUJ stability.',
  },
  'adult-distal-radius': {
    splint: 'Minimally displaced without NV compromise: immobilize in neutral wrist/sugar-tong splint without reduction. Displaced/angulated: hematoma block + closed reduction -> 3-point molded sugar-tong splint (MCPs free, neutral wrist)',
    nvCheck: 'Median nerve (palmar thumb/index/middle sensation + OK sign) — watch for progressive acute CTS',
    consultTrigger: 'STAT: Open fx, acute progressive carpal tunnel syndrome, or vascular compromise. Ortho f/u if post-reduction alignment unacceptable.',
    erPearl: 'Never flex the wrist excessively in the splint (Cotton-Loder position spikes carpal tunnel pressure).',
  },
  'adult-scaphoid': {
    splint: 'Thumb spica splint (immobilize thumb IP free or included per local protocol)',
    nvCheck: 'Anatomic snuffbox tenderness, scaphoid tubercle tenderness, axial thumb load, median nerve',
    consultTrigger: 'STAT: Trans-scaphoid perilunate dislocation (disrupted Gilula arcs). Early ortho for proximal pole or >=1 mm displacement.',
    erPearl: 'Snuffbox tenderness + normal initial X-ray MUST still go in a thumb spica with 10–14 day repeat X-ray or early MRI.',
  },

  // ── Adult Spine, Pelvis & Lower Extremity (10) ──────────────────────────
  'adult-spine': {
    splint: 'Rigid cervical collar + strict log-roll / flat spinal precautions until cleared',
    nvCheck: 'Full ASIA motor (C5–T1, L2–S1), sensory level, rectal tone, perianal sensation, bulbocavernosus',
    consultTrigger: 'STAT: Any neurologic deficit, spinal cord injury, AO Type C/dislocation, cervical facet dislocation, or TLICS >=5.',
    erPearl: 'Differentiate neurogenic shock (hypotension + bradycardia -> MAP 85–90) from hemorrhagic shock before blaming trauma bleeding alone.',
  },
  'adult-pelvic-ring': {
    splint: 'Circumferential pelvic binder centered over GREATER TROCHANTERS (not iliac crests) + legs internally rotated',
    nvCheck: 'Lumbosacral plexus (L5 EHL great toe extension most common), distal pulses, perineal/rectal/vaginal exam',
    consultTrigger: 'STAT: Hemodynamic instability (activate MTP + TXA <3h), open pelvic fx, urologic injury, or APC II–III / VS / LC III.',
    erPearl: 'Do NOT remove the pelvic binder before imaging and ortho/trauma readiness; check urethral meatus before Foley.',
  },
  'adult-acetabulum': {
    splint: 'Emergent closed hip reduction (<6h) if dislocated -> distal femoral skeletal traction (15–20 lb) if unstable',
    nvCheck: 'Complete sciatic nerve exam (common peroneal EHL/dorsiflexion + tibial plantarflexion) pre- and post-reduction',
    consultTrigger: 'STAT: Associated hip dislocation, irreducible joint, or sciatic deficit. Urgent ortho for weight-bearing dome >2 mm or unstable wall.',
    erPearl: 'Always obtain post-reduction CT to verify concentric reduction and rule out incarcerated intra-articular fragments.',
  },
  'adult-femoral-neck': {
    splint: 'Bed rest with pillow under knee for comfort + fascia iliaca nerve block (no skin traction needed)',
    nvCheck: 'Sciatic/femoral nerve function, DP/PT pulses, and capillary refill',
    consultTrigger: 'STAT/Urgent (<12–24h): Displaced fx in young/active adult (AVN risk). Urgent (<24–48h): All displaced Garden III–IV, Pauwels III, and nondisplaced Garden I–II (including low Pauwels angle) femoral neck fractures.',
    erPearl: 'Persistent inability to bear weight with normal hip X-rays warrants MRI hip to catch occult nondisplaced femoral neck fx.',
  },
  'adult-intertrochanteric': {
    splint: 'Bed rest in position of comfort + fascia iliaca compartment block (minimizes delirium/opioids)',
    nvCheck: 'DP/PT pulses, capillary refill, distal motor/sensory, and serial Hgb (occult blood loss)',
    consultTrigger: 'Urgent ortho admission (target OR <24–48h) for virtually all ambulatory patients; reverse anticoagulants promptly.',
    erPearl: 'Intertrochanteric fractures bleed significantly into the thigh—check serial Hgb and avoid unnecessary echos that delay OR.',
  },
  'adult-femoral-shaft': {
    splint: 'Hare/Sager traction splint ONLY for isolated closed midshaft fx (contraindicated if open bone, pelvis/hip, or ipsi tibia fx)',
    nvCheck: 'Femoral/popliteal/DP/PT pulses + ABI (<0.9 -> CTA), sciatic/peroneal nerve, thigh compartments',
    consultTrigger: 'STAT: Hemodynamic instability/polytrauma (DCO), open fx, vascular injury, or ipsilateral femoral neck fx. Admit all adult femur fx.',
    erPearl: 'Expect 1–1.5 L occult blood loss per femur and order thin-cut CT hip to catch occult ipsilateral femoral neck fracture.',
  },
  'adult-tibial-plateau': {
    splint: 'Well-padded knee immobilizer or hinged knee brace locked in extension (avoid tight wraps)',
    nvCheck: 'Bilateral ABI (if <0.9 -> urgent CTA for popliteal artery!), common peroneal nerve (EHL/ankle DF), 4-compartment checks',
    consultTrigger: 'STAT: Compartment syndrome, vascular injury, knee dislocation/Schatzker IV–VI, or open fx. Urgent ortho if step-off >2–3 mm.',
    erPearl: 'High-energy Schatzker IV–VI carries high popliteal artery and acute compartment syndrome risk—re-examine serially.',
  },
  'adult-tibial-shaft': {
    splint: 'Well-padded long-leg posterior splint (or sugar-tong + posterior slab) after gross realignment',
    nvCheck: '4-compartment checks (pain out of proportion/passive toe stretch), DP/PT pulses + ABI, peroneal/tibial nerves',
    consultTrigger: 'STAT: Compartment syndrome, open fx (IV antibiotics <1h + tetanus!), or vascular compromise. Urgent ortho for unstable/displaced shaft.',
    erPearl: 'For open tibia fx, give IV antibiotics within 1 hour, cover with sterile moist saline gauze, and avoid repeated wound probing.',
  },
  'adult-ankle': {
    splint: 'Well-padded short-leg AO (posterior + stirrup) splint at 90° neutral dorsiflexion (REDUCE FIRST if dislocated!)',
    nvCheck: 'DP/PT pulses and toe capillary refill pre- and post-reduction + palpate proximal fibula (Maisonneuve)',
    consultTrigger: 'STAT: Dislocated ankle with tented/blanched skin (reduce BEFORE X-ray!), open fx, or NV deficit. Ortho if medial clear space >=4 mm.',
    erPearl: 'Never delay reducing a grossly dislocated, skin-tenting ankle to get pre-reduction X-rays; always palpate the proximal fibula.',
  },
  'adult-calcaneus': {
    splint: 'Bulky Jones cotton dressing + well-padded posterior short-leg splint in neutral (plantarflexed for tongue-type fractures to offload tuberosity!), strict elevation + ice',
    nvCheck: 'Posterior heel skin over tuberosity (tongue-type tenting!), DP/PT pulses, foot compartments, thoracolumbar spine',
    consultTrigger: 'STAT: Displaced tongue-type fx tenting posterior heel skin (surgical emergency!), open fx, or foot compartment syndrome.',
    erPearl: 'Screen the thoracolumbar spine (10–15% concurrent burst/compression fx) and inspect the contralateral heel (5–10% bilateral).',
  },

  // ── Pediatric Fractures (10) ────────────────────────────────────────────
  'peds-physeal': {
    splint: 'Well-padded slab/splint in neutral after gentle single-pass realignment only if threatened',
    nvCheck: 'Distal pulses, capillary refill, and joint-specific motor/sensory exam before and after splinting',
    consultTrigger: 'STAT: Open fx, pulseless limb, or compartment syndrome. Urgent ortho for SH III–IV with >2 mm step-off or irreducible physis.',
    erPearl: 'Never make repeated forceful closed reduction attempts (>1 pass) across an open physis—risks iatrogenic growth arrest.',
  },
  'peds-clavicle': {
    splint: 'Simple arm sling for comfort (avoid tight figure-of-8 straps)',
    nvCheck: 'Bilateral radial/ulnar pulses, capillary refill, distal motor/sensory, and skin tenting check',
    consultTrigger: 'STAT: Open fx, threatened skin tenting, posterior SC dislocation (airway/vessels), or NV deficit. Almost all others non-op.',
    erPearl: 'Pediatric clavicles remodel remarkably well; confirm no mediastinal compression on medial/SC physeal injuries.',
  },
  'peds-proximal-humerus': {
    splint: 'Sling and swathe or collar-and-cuff immobilization for comfort',
    nvCheck: 'Axillary nerve (lateral deltoid sensation) and distal pulses/motor before and after sling',
    consultTrigger: 'STAT: Open fx, skin buttonholing, or vascular deficit. Ortho review if adolescent near maturity with severe displacement.',
    erPearl: 'Proximal humerus physis supplies ~80% of humeral growth, giving massive remodeling potential in young children.',
  },
  'peds-supracondylar': {
    splint: 'Well-padded posterior long-arm slab at 20–40° flexion ONLY (NEVER flex >90° before pinning!)',
    nvCheck: 'AIN ("OK" sign — most common!), PIN (thumb up), median/ulnar sensory, radial pulse + pink vs white hand perfusion',
    consultTrigger: 'STAT: White/cold pulseless hand, absent radial pulse, sensory deficit, open fx, or compartment risk. Urgent ortho for ALL Gartland Type III/IV, displaced Type II, and displaced flexion-type fractures.',
    erPearl: 'Hyperflexing a swollen supracondylar elbow >90° compromises brachial artery flow and spikes compartment pressure.',
  },
  'peds-lateral-condyle': {
    splint: 'Well-padded long-arm posterior splint (forearm supinated, wrist extended to offload extensors)',
    nvCheck: 'Radial/PIN, median/AIN, ulnar motor/sensory, and distal perfusion',
    consultTrigger: 'STAT: Open fx or NV deficit. Urgent ortho for any displacement >=2 mm (Weiss 2/3) or rotated fragment; close 1-week ortho f/u for closed <2 mm.',
    erPearl: 'Always order an internal oblique elbow view—AP/lateral alone frequently underestimates true lateral condyle displacement.',
  },
  'peds-medial-epicondyle': {
    splint: 'Well-padded posterior long-arm splint at 90° (verify concentric joint first)',
    nvCheck: 'Meticulous ulnar nerve exam (small/ring finger sensation + interossei) BEFORE and AFTER elbow reduction',
    consultTrigger: 'STAT/Urgent: Irreducible elbow dislocation (failed closed reduction), incarcerated intra-articular fragment (~15% of dislocations), open fx, or ulnar nerve entrapment post-reduction.',
    erPearl: 'Check the CRITOE ossification sequence—an absent medial epicondyle on AP view may be trapped inside the elbow joint!',
  },
  'peds-forearm': {
    splint: 'Well-padded sugar-tong or long-arm splint at 90° flexion (after reduction if indicated)',
    nvCheck: 'PIN (thumb/MCP extension — Monteggia!), AIN (OK sign), median/ulnar sensory, and forearm compartments',
    consultTrigger: 'STAT: Open fx (check tiny poke-hole wounds!), compartment syndrome, or Monteggia/Galeazzi. Urgent ortho if irreducible.',
    erPearl: 'Always include elbow + wrist on forearm films and draw the radiocapitellar line on EVERY view to avoid missed Monteggia.',
  },
  'peds-distal-radius': {
    splint: 'Torus/buckle: removable wrist splint without reduction. Minimally displaced complete metaphyseal without NV compromise: molded cast + fracture-clinic review. Displaced/angulated needing reduction: closed reduction -> molded sugar-tong/long-arm splint (if delayed physeal fx >7–10 d, splint in situ and consult ortho—avoid forced reduction)',
    nvCheck: 'Median nerve (palmar thumb/index/middle sensation + OK sign), radial/ulnar pulses, open poke-hole check',
    consultTrigger: 'STAT: Open fx, acute median nerve compression, or threatened skin. Urgent ortho for displaced intra-articular SH III/IV (>2 mm step-off). Ortho f/u if displacement exceeds age-based remodeling limits.',
    erPearl: 'Simple stable torus (buckle) fractures heal reliably in a removable wrist splint—no heavy cast or routine repeat reduction needed.',
  },
  'peds-femoral-shaft': {
    splint: 'Gentle padded long-leg immobilization/traction per age + IV analgesia/fascia iliaca block + ATLS survey',
    nvCheck: 'DP/PT pulses, cap refill, sciatic/peroneal/tibial motor-sensory, thigh compartments, and NAI screening',
    consultTrigger: 'STAT: Polytrauma, open fx, vascular deficit, or suspected NAI (<3y / pre-ambulatory!). Admit virtually all peds femur fx to ortho.',
    erPearl: 'In any pre-ambulatory infant (<1y) or suspicious mechanism, initiate mandatory NAI evaluation + skeletal survey.',
  },
  'peds-tibia-ankle': {
    splint: 'Toddler fx: CAM boot or short-leg posterior splint. Shaft/ankle: well-padded long-leg or short-leg AO splint',
    nvCheck: 'DP/PT pulses, capillary refill, peroneal/tibial nerve, 4-compartment exam, and NAI screen if <1y',
    consultTrigger: 'STAT: Open fx, vascular compromise (absent/diminished distal pulse), compartment syndrome, or gross skin tenting. Urgent ortho for Tillaux/Triplane with >2 mm step-off (needs CT).',
    erPearl: 'Order CT for adolescent Tillaux and Triplane ankle fractures to measure true articular step-off (>2 mm requires orthopaedic assessment for reduction and fixation).',
  },
};
