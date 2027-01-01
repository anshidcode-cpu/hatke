import * as THREE from 'three';

export interface Product3DPartSpec {
  id: string;
  name: string;
  nameMl: string;
  material: string;
  dimensions: string;
  description: string;
  descriptionMl: string;
  explodeOffset: [number, number, number];
  pinLocal: [number, number, number];
  swatch: string;
}

export interface Product3DRuntimePart {
  spec: Product3DPartSpec;
  group: THREE.Group;
  basePos: THREE.Vector3;
  explodeVec: THREE.Vector3;
  pinLocal: THREE.Vector3;
  meshes: THREE.Mesh[];
}

export interface BuiltProduct3D {
  root: THREE.Group;
  parts: Product3DRuntimePart[];
  defaultDistance: number;
  centerY: number;
}

const CATALOG_PARTS: Record<string, Product3DPartSpec[]> = {
  'prod-masala-dabba': [
    {
      id: 'outer-drum',
      name: '304 Steel Outer Body',
      nameMl: 'സ്റ്റെയിൻലെസ്സ് സ്റ്റീൽ ബോഡി',
      material: '22-Gauge 304 Food-Grade Stainless Steel',
      dimensions: '21.5 cm Ø × 7.5 cm H',
      description: 'Deep-drawn seamless drum with rolled smooth rim that protects aromas from moisture and kitchen steam.',
      descriptionMl: 'ഈർപ്പം കടക്കാത്ത രീതിയിൽ നിർമ്മിച്ച സ്റ്റീൽ ബോഡി.',
      explodeOffset: [0, -0.35, 0],
      pinLocal: [0.92, -0.05, 0.3],
      swatch: '#CBD5E1',
    },
    {
      id: 'spice-katoris',
      name: '7 Nested Spice Katoris',
      nameMl: '7 സുഗന്ധവ്യഞ്ജന കटोരികൾ',
      material: 'Mirrored Stainless Bowls (Haldi, Mirch, Jeera, Dhania, Elaichi, Rai, Garam Masala)',
      dimensions: '7 × 6.2 cm Ø Bowls',
      description: 'Seven tightly seated individual cups prevent spices from spilling across compartments even when tipped.',
      descriptionMl: 'സുഗന്ധവ്യഞ്ജനങ്ങൾ കലരാതെ സൂക്ഷിക്കുന്ന 7 കटोരികൾ.',
      explodeOffset: [0, 0.42, 0],
      pinLocal: [-0.55, 0.16, 0.52],
      swatch: '#F4A62A',
    },
    {
      id: 'inner-lid',
      name: 'Moisture-Lock Inner Shield',
      nameMl: 'ഉള്ളിലെ എയർടൈറ്റ് അടപ്പ്',
      material: 'Brushed Steel Compression Plate',
      dimensions: '20.4 cm Ø',
      description: 'Secondary flavor barrier resting directly above all seven katoris for Indian monsoon spice freshness.',
      descriptionMl: 'മഴക്കാലത്തും മസാലകൾ പുതുമയോടെ സൂക്ഷിക്കുന്ന ഉൾ അടപ്പ്.',
      explodeOffset: [0, 0.72, 0],
      pinLocal: [0.75, 0.32, -0.25],
      swatch: '#94A3B8',
    },
    {
      id: 'outer-lid',
      name: 'Clear-View Dome Outer Lid',
      nameMl: 'പുറത്തെ സുതാര്യമായ അടപ്പ്',
      material: 'Shatter-Safe Poly-Glass Inset + Rolled Steel Bezel',
      dimensions: '21.8 cm Ø × 1.8 cm',
      description: 'Snug-fit outer lid with central see-through window lets you spot whole spices without letting heat in.',
      descriptionMl: 'തുറക്കാതെ തന്നെ ഉള്ളിലെ സുഗന്ധവ്യഞ്ജനങ്ങൾ കാണാവുന്ന അടപ്പ്.',
      explodeOffset: [0, 1.05, 0],
      pinLocal: [-0.35, 0.45, 0.4],
      swatch: '#1F5C3A',
    },
    {
      id: 'spice-spoon',
      name: 'Forged Masala Taster Spoon',
      nameMl: 'മസാല സ്പൂൺ',
      material: 'One-Piece Forged Steel',
      dimensions: '11.5 cm Length (1/2 tsp)',
      description: 'Ergonomic flat-handle spoon sized cleanly to sit inside the closed dabba beside your katoris.',
      descriptionMl: 'ഡബ്ബയ്ക്കുള്ളിൽ തന്നെ വെക്കാവുന്ന കൃത്യമായ അളവ് സ്പൂൺ.',
      explodeOffset: [0.78, 0.85, 0.3],
      pinLocal: [0.45, 0.35, 0.65],
      swatch: '#D4A338',
    },
  ],
  'prod-chai-flask': [
    {
      id: 'outer-body',
      name: 'Forest Matte Powder Shell',
      nameMl: 'ഫോറസ്റ്റ് മാറ്റ് ഔട്ടർ ഷെൽ',
      material: 'Powder-Coated Leaf Green Stainless Steel',
      dimensions: '8.6 cm Ø × 26 cm',
      description: 'Sweat-free matte textured outer jacket in Shokh Leaf Green designed for steady stovetop & travel grip.',
      descriptionMl: 'തെന്നിപ്പോകാത്ത മാറ്റ് ഫിനിഷ് ഔട്ടർ ബോഡി.',
      explodeOffset: [0, -0.35, 0],
      pinLocal: [0.44, -0.25, 0.25],
      swatch: '#1F5C3A',
    },
    {
      id: 'vacuum-core',
      name: '12-Hour Vacuum Thermal Liner',
      nameMl: '12 മണിക്കൂർ തെർമൽ കോർ',
      material: '18/8 Food-Grade Steel + Copper Foil Insulation',
      dimensions: '1000 ml Capacity',
      description: 'Double-wall vacuum-sealed chamber keeps ginger cardamom chaya piping hot for 12+ hours.',
      descriptionMl: 'ചായ 12 മണിക്കൂർ വരെ ചൂടോടെ നിലനിർത്തുന്ന ഡബിൾ വാൾ കോർ.',
      explodeOffset: [0, 0.58, 0],
      pinLocal: [-0.36, 0.35, 0.25],
      swatch: '#E2E8F0',
    },
    {
      id: 'brass-collar',
      name: 'Precision Pour Spout & Collar',
      nameMl: 'പിച്ചള കോളറും സ്പൗട്ടും',
      material: 'Brushed Brass Trim + Silicone Gasket',
      dimensions: '5.4 cm Threaded Neck',
      description: 'One-touch click stopper pours cleanly into tall glass or chaya cups without dribbling along the lip.',
      descriptionMl: 'ചായ തൂവാതെ ഒഴിക്കാൻ സഹായിക്കുന്ന സീൽഡ് കോളർ.',
      explodeOffset: [0, 1.15, 0],
      pinLocal: [0.34, 0.92, 0.2],
      swatch: '#F4A62A',
    },
    {
      id: 'cup-cap',
      name: 'Detachable Twist-Off Chai Cup',
      nameMl: 'കൂടെയുള്ള ചായ കപ്പ്',
      material: 'Insulated Outer Cap with Inner Liner',
      dimensions: '180 ml Cup Volume',
      description: 'Doubles as an insulated thermal lock during transit and a comfortable chai glass wherever you pause.',
      descriptionMl: 'യാത്രയിൽ ചായ കുടിക്കാനും ഫ്ലാസ്ക് അടയ്ക്കാനും ഉപയോഗിക്കാം.',
      explodeOffset: [0, 1.72, 0],
      pinLocal: [-0.25, 1.25, 0.3],
      swatch: '#1F5C3A',
    },
  ],
  'prod-chaya-mug': [
    {
      id: 'terracotta-base',
      name: 'Hand-Thrown Stoneware Wall',
      nameMl: 'ടെറാക്കോട്ട ബോഡി',
      material: 'Kiln-Fired Iron-Rich Clay Stoneware',
      dimensions: '8.4 cm Ø × 9.6 cm H (280 ml)',
      description: 'Thick-walled clay retaining radiant warmth longer while keeping outer surfaces comfortable to palm.',
      descriptionMl: 'ചൂട് നിലനിർത്തുന്ന കട്ടിയുള്ള കളിമൺ ബോഡി.',
      explodeOffset: [0, 0, 0],
      pinLocal: [-0.45, -0.05, 0.3],
      swatch: '#B85D3B',
    },
    {
      id: 'cream-glaze',
      name: 'Food-Safe Coconut Rim Glaze',
      nameMl: 'ക്രീം ഗ്ലേസ് അരിക്',
      material: 'Lead-Free Matte Cream Enamel Glaze',
      dimensions: '3.2 cm Top Lip',
      description: 'Double-dipped vitreous cream glaze creates a silky non-porous sip lip safe for microwaves and dishwashers.',
      descriptionMl: 'മൃദുവായ കുടി അനുഭവം നൽകുന്ന വിട്രിയസ് ഗ്ലേസ്.',
      explodeOffset: [0, 0.65, 0],
      pinLocal: [0.32, 0.52, 0.35],
      swatch: '#F6F2E9',
    },
    {
      id: 'ergo-handle',
      name: 'Two-Finger Clay Grip Handle',
      nameMl: 'പിടിയുള്ള കൈപ്പിടി',
      material: 'Pulled Stoneware Ear Handle',
      dimensions: '3.8 cm Reach × 1.4 cm Width',
      description: 'Contoured thumb crest balances a full 280 ml mug of frothy filter coffee or hot masala chai effortlessly.',
      descriptionMl: 'കൈക്ക് സുഖപ്രദമായ ഗ്രിപ്പ് നൽകുന്ന ഡി-ഹാൻഡിൽ.',
      explodeOffset: [0.75, 0.1, 0],
      pinLocal: [0.76, 0.1, 0.1],
      swatch: '#D97757',
    },
    {
      id: 'kiln-foot',
      name: 'Turned Kiln Base Foot',
      nameMl: 'കിൽൻ ബേസ് റിംഗ്',
      material: 'Unfinished Smooth Clay Footring',
      dimensions: '6.4 cm Base Contact',
      description: 'Polished unglazed foot ring resists table scratches while dispersing hot vessel heat gently.',
      descriptionMl: 'മേശയിൽ പോറലുകൾ വീഴാതെ ഉറപ്പിക്കുന്ന അടിത്തറ.',
      explodeOffset: [0, -0.58, 0],
      pinLocal: [0.22, -0.56, 0.4],
      swatch: '#8C4327',
    },
  ],
  'prod-brass-diya': [
    {
      id: 'tiered-base',
      name: 'Weighted Stepped Pedestal Base',
      nameMl: 'ഭാരമേറിയ പിച്ചള അടിത്തറ',
      material: 'Heavy Sand-Cast Antique Brass',
      dimensions: '11.8 cm Ø Stepped Plinth',
      description: 'Low center-of-gravity stepped footing keeps the standing vilakku planted firmly on pooja mandirs.',
      descriptionMl: 'ഉറപ്പോടെ നിൽക്കുന്ന പരമ്പരാഗത സ്റ്റെപ്പ്ഡ് അടിത്തറ.',
      explodeOffset: [0, -0.55, 0],
      pinLocal: [0.58, -0.78, 0.3],
      swatch: '#B48322',
    },
    {
      id: 'fluted-stem',
      name: 'Lathe-Turned Nilavilakku Pillar',
      nameMl: 'കൊത്തുപണിയുള്ള തണ്ട്',
      material: 'Hand-Turned Solid Cast Brass',
      dimensions: '12 cm Carved Shaft',
      description: 'Traditional Kerala temple lathe rings diffuse warmth evenly so the oil dish stays cool to refill.',
      descriptionMl: 'കൈകൊണ്ട് കൊത്തിയെടുത്ത പിച്ചള തൂൺ.',
      explodeOffset: [0, 0, 0],
      pinLocal: [-0.26, -0.15, 0.25],
      swatch: '#D4A338',
    },
    {
      id: 'wick-bowl',
      name: '5-Spout Panchamuki Oil Dish',
      nameMl: '5 തിരിയിടാവുന്ന എണ്ണപ്പാത്രം',
      material: 'Fluted Deep Brass Oil Reservoir',
      dimensions: '13.5 cm Ø (5 Wick Grooves)',
      description: 'Deep hand-filed oil well holds 4+ hours of sesame or ghee fuel across five radial wick channels.',
      descriptionMl: '5 തിരികൾ കത്തിക്കാവുന്ന ആഴമുള്ള എണ്ണപ്പാത്രം.',
      explodeOffset: [0, 0.38, 0],
      pinLocal: [0.58, 0.42, 0.35],
      swatch: '#F4A62A',
    },
    {
      id: 'kalash-finial',
      name: 'Kumbha Kalash Crown Spire',
      nameMl: 'കുഭം മകുടം',
      material: 'Solid Polished Brass Spire & Sacred Wick Glow',
      dimensions: '6.8 cm Lotus Crown',
      description: 'Iconic Kerala-style kalash spire crowns the five-flame oil bowl with auspicious temple proportions.',
      descriptionMl: 'പരമ്പരാഗത കേരള വിളക്കുകളുടെ പ്രതീകമായ മകുടം.',
      explodeOffset: [0, 0.72, 0],
      pinLocal: [-0.2, 0.98, 0.2],
      swatch: '#FACC15',
    },
  ],
  'prod-desk-caddy': [
    {
      id: 'teak-base',
      name: 'Seasoned Malabar Teak Chassis',
      nameMl: 'തേക്ക് അടിത്തറ',
      material: 'Solid Hand-Rubbed Teak Timber',
      dimensions: '24 × 15 × 11 cm',
      description: 'Kiln-seasoned solid teak base finished in natural beeswax matte oil with zero MDF fillers.',
      descriptionMl: 'ശുദ്ധമായ തേക്ക് തടിയിൽ തീർത്ത ബേസ്.',
      explodeOffset: [0, -0.4, 0],
      pinLocal: [-0.75, -0.3, 0.55],
      swatch: '#8B5A2B',
    },
    {
      id: 'dividers',
      name: '5 Modular Finger-Joint Dividers',
      nameMl: '5 കമ്പാർട്ട്മെന്റുകൾ',
      material: 'Precision-Slotted Teak Partitions',
      dimensions: '5 Zones (Phones, Notebooks, Pens)',
      description: 'Interlocking wooden vanes separate taller diaries, fountain pens, sticky notes, and charging cables.',
      descriptionMl: 'പേനകളും നോട്ടുബുക്കുകളും അടുക്കി വെക്കാനുള്ള തട്ടുകൾ.',
      explodeOffset: [0, 0.55, 0],
      pinLocal: [0.45, 0.35, 0.25],
      swatch: '#A47148',
    },
    {
      id: 'brass-plate',
      name: 'Shokh Solid Brass Desk Crest',
      nameMl: 'പിച്ചള ലോഗോ പ്ലേറ്റ്',
      material: 'Brushed Brass Inlay Tag',
      dimensions: '4.5 × 1.6 cm',
      description: 'Flush-recessed solid brass medallion riveted cleanly along the front bevel.',
      descriptionMl: 'മുന്നിൽ ഉറപ്പിച്ച പിച്ചള ബാഡ്ജ്.',
      explodeOffset: [0, 0.1, 0.72],
      pinLocal: [0.05, -0.18, 0.72],
      swatch: '#F4A62A',
    },
  ],
  'prod-kitchen-rack': [
    {
      id: 'frame-pillars',
      name: 'Folding A-Frame Side Pillars',
      nameMl: 'ഫോൾഡിംഗ് സ്റ്റീൽ ഫ്രെയിം',
      material: 'Heavy Tubular 304 Stainless Steel',
      dimensions: '38 cm W × 35 cm H',
      description: 'Cross-braced stainless side frames collapse flat in seconds with zero wobble when loaded.',
      descriptionMl: 'മടക്കി വെക്കാവുന്ന ഉറപ്പുള്ള സ്റ്റീൽ ഫ്രെയിം.',
      explodeOffset: [-0.55, 0, 0],
      pinLocal: [-0.95, 0.2, 0.4],
      swatch: '#94A3B8',
    },
    {
      id: 'shelves',
      name: '2 Ventilated Wire Deck Shelves',
      nameMl: '2 സ്റ്റീൽ ഷെൽഫുകൾ',
      material: 'Electro-Polished Steel Rods',
      dimensions: '18 cm Clearance Between Tiers',
      description: 'Dual vented shelves hold heavy masala jars, cast-iron tadka pans, and dinner plates cleanly.',
      descriptionMl: 'ഭാരമുള്ള പാത്രങ്ങൾ വെക്കാവുന്ന 2 തട്ടുകൾ.',
      explodeOffset: [0, 0.6, 0],
      pinLocal: [0.25, 0.48, 0.3],
      swatch: '#CBD5E1',
    },
    {
      id: 'side-caddy',
      name: 'Clip-On Spoon & Knife Basket',
      nameMl: 'സ്പൂൺ ബാസ്കറ്റ്',
      material: 'Removable Perforated Steel Cage',
      dimensions: '14 × 7 × 12 cm',
      description: 'Hangs flush on either left or right rail to drain ladles, peelers, and kitchen shears.',
      descriptionMl: 'കത്തികളും സ്പൂണുകളും വെക്കാനുള്ള സൈഡ് ബാസ്കറ്റ്.',
      explodeOffset: [0.78, 0.35, 0],
      pinLocal: [1.18, 0.25, 0.1],
      swatch: '#1F5C3A',
    },
  ],
  'prod-woven-basket': [
    {
      id: 'jute-body',
      name: 'Spiraled Natural Golden Jute Shell',
      nameMl: 'ചണ നെയ്ത്ത് ബോഡി',
      material: 'Sun-Dried Hand-Twisted Bengal Jute',
      dimensions: '28 cm Ø × 24 cm H',
      description: 'Thick concentric braided coils sewn with lockstitch cotton cord hold tall upright cylinder shape.',
      descriptionMl: 'പ്രകൃതിദത്ത ചണം ഉപയോഗിച്ച് കൈകൊണ്ട് നെയ്തത്.',
      explodeOffset: [0, -0.25, 0],
      pinLocal: [0.72, -0.15, 0.45],
      swatch: '#C89E68',
    },
    {
      id: 'rim-collar',
      name: 'Double-Whipped Structural Rim',
      nameMl: 'ബലപ്പെടുത്തിയ വക്ക്',
      material: 'Twin-Bound Hemp & Leaf-Dyed Cord',
      dimensions: '2.2 cm Thick Rim',
      description: 'Reinforced top lip prevents slouching even when storing folded towels, throw blankets, or toys.',
      descriptionMl: 'ആകൃതി നഷ്ടപ്പെടാതിരിക്കാൻ ബലപ്പെടുത്തിയ മുകൾഭാഗം.',
      explodeOffset: [0, 0.65, 0],
      pinLocal: [-0.6, 0.45, 0.5],
      swatch: '#1F5C3A',
    },
    {
      id: 'handles',
      name: 'Triple-Knotted Carry Handles',
      nameMl: 'രണ്ട് കൈപ്പിടികൾ',
      material: 'Hand-Plied Cotton-Jute Rope',
      dimensions: '14 cm Arch Clearance',
      description: 'Soft rope loops anchored six rows deep into the basket wall easily lift 10 kg+ loads.',
      descriptionMl: 'ഭാരം എടുക്കാൻ കഴിയുന്ന ശക്തമായ ഹാൻഡിലുകൾ.',
      explodeOffset: [0, 1.05, 0],
      pinLocal: [0.82, 0.62, 0.05],
      swatch: '#A67843',
    },
  ],
  'prod-brass-hooks': [
    {
      id: 'wall-batten',
      name: 'Chamfered Solid Wood Wall Rail',
      nameMl: 'തടി ബേസ് പ്ലേറ്റ്',
      material: 'Stained Rosewood-Tone Hardboard Timber',
      dimensions: '38 cm L × 6.5 cm H',
      description: 'Pre-drilled concealed keyhole rail sits flush against plastered bedroom or entryway walls.',
      descriptionMl: 'ഭിത്തിയിൽ ഉറപ്പിക്കാനുള്ള തടി റെയിൽ.',
      explodeOffset: [0, 0, -0.45],
      pinLocal: [-0.85, 0.12, -0.05],
      swatch: '#5C3A21',
    },
    {
      id: 'brass-j-hooks',
      name: '4 Forged Heritage Brass J-Hooks',
      nameMl: '4 പിച്ചള ഹുക്കുകൾ',
      material: 'Lacquered Cast Brass',
      dimensions: 'Set of 4 Curved Prongs',
      description: 'Smooth rounded upper and lower hooks carry bags, umbrellas, towels, and house keys without snagging.',
      descriptionMl: 'ബാഗുകളും താക്കോലുകളും തൂക്കാൻ 4 പിച്ചള ഹുക്കുകൾ.',
      explodeOffset: [0, 0.15, 0.52],
      pinLocal: [0.3, -0.08, 0.35],
      swatch: '#F4A62A',
    },
    {
      id: 'ball-finials',
      name: 'Tactile Anti-Snag Ball Finials',
      nameMl: 'ബോൾ ഫിനിയലുകൾ',
      material: 'Turned Brass Tip Knobs',
      dimensions: '14 mm Spherical Tips',
      description: 'Polished spherical brass finials protect delicate handloom shawls and dupattas from tearing.',
      descriptionMl: 'വസ്ത്രങ്ങൾ കീറാതെ സംരക്ഷിക്കുന്ന ഉരുണ്ട അറ്റങ്ങൾ.',
      explodeOffset: [0, 0.55, 0.72],
      pinLocal: [0.95, 0.25, 0.42],
      swatch: '#D4A338',
    },
  ],
  'prod-spice-jars': [
    {
      id: 'borosilicate-jar',
      name: '6 Thick Borosilicate Spice Jars',
      nameMl: '6 ബോറോസിലിക്കേറ്റ് ഗ്ലാസ് ജാറുകൾ',
      material: 'Optical Clear Thick Glass (250 ml each)',
      dimensions: '6 × (6.8 cm Ø × 10.5 cm H)',
      description: 'Stain-proof thick kitchen glass lets whole cumin, cardamom, and tea leaves shine right through.',
      descriptionMl: 'കറ പിടിക്കാത്ത കട്ടിയുള്ള ഗ്ലാസ് ജാറുകൾ.',
      explodeOffset: [0, -0.25, 0],
      pinLocal: [-0.65, -0.1, 0.45],
      swatch: '#BAE6FD',
    },
    {
      id: 'gasket-seal',
      name: 'Monsoon Silicone Freshness Seals',
      nameMl: 'സിലിക്കൺ എയർടൈറ്റ് സീലുകൾ',
      material: 'BPA-Free Food-Grade Elastomer Rings',
      dimensions: '5.8 cm Hermetic Gasket',
      description: 'Compression ring locks out humidity so roasted spices stay aromatic even during Kerala rains.',
      descriptionMl: 'ഈർപ്പം കടക്കാതെ സുഗന്ധം നിലനിർത്തുന്ന സീൽ.',
      explodeOffset: [0, 0.52, 0],
      pinLocal: [0.55, 0.42, 0.42],
      swatch: '#F4A62A',
    },
    {
      id: 'steel-caps',
      name: 'Brushed Steel Knurled Screw Lids',
      nameMl: 'സ്റ്റെയിൻലെസ്സ് സ്റ്റീൽ അടപ്പുകൾ',
      material: 'Laser-Brushed 304 Steel',
      dimensions: 'Zero-Slip Twist Caps',
      description: 'Wide low-profile caps unscrew with one hand mid-tadka and stack cleanly inside spice drawers.',
      descriptionMl: 'ഒരു കൈകൊണ്ട് എളുപ്പത്തിൽ തുറക്കാവുന്ന സ്റ്റീൽ അടപ്പ്.',
      explodeOffset: [0, 1.08, 0],
      pinLocal: [0, 0.65, 0.45],
      swatch: '#CBD5E1',
    },
  ],
};

export function getProduct3DParts(productId: string, categorySlug: string): Product3DPartSpec[] {
  if (CATALOG_PARTS[productId]) return CATALOG_PARTS[productId];
  if (categorySlug === 'kitchen') return CATALOG_PARTS['prod-masala-dabba'];
  if (categorySlug === 'home') return CATALOG_PARTS['prod-desk-caddy'];
  return CATALOG_PARTS['prod-chaya-mug'];
}

function makePartGroup(
  spec: Product3DPartSpec,
  parts: Product3DRuntimePart[],
  root: THREE.Group,
  populate: (g: THREE.Group, collectMesh: (m: THREE.Mesh) => void) => void
) {
  const g = new THREE.Group();
  g.name = spec.id;
  const meshes: THREE.Mesh[] = [];
  const collectMesh = (m: THREE.Mesh) => {
    m.castShadow = true;
    m.receiveShadow = true;
    m.userData.partId = spec.id;
    meshes.push(m);
  };
  populate(g, collectMesh);
  root.add(g);
  parts.push({
    spec,
    group: g,
    basePos: g.position.clone(),
    explodeVec: new THREE.Vector3(...spec.explodeOffset),
    pinLocal: new THREE.Vector3(...spec.pinLocal),
    meshes,
  });
}

export function buildProduct3DModel(productId: string, categorySlug: string): BuiltProduct3D {
  const root = new THREE.Group();
  const parts: Product3DRuntimePart[] = [];
  const specs = getProduct3DParts(productId, categorySlug);

  const matSteel = new THREE.MeshStandardMaterial({ color: 0xdbe2ea, metalness: 0.84, roughness: 0.22 });
  const matSteelBrushed = new THREE.MeshStandardMaterial({ color: 0xc2cbd6, metalness: 0.78, roughness: 0.34 });
  const matBrass = new THREE.MeshStandardMaterial({ color: 0xd8a33a, metalness: 0.88, roughness: 0.24 });
  const matBrassDark = new THREE.MeshStandardMaterial({ color: 0xa6781f, metalness: 0.86, roughness: 0.30 });
  const matLeaf = new THREE.MeshStandardMaterial({ color: 0x1f5c3a, roughness: 0.48, metalness: 0.08 });
  const matMango = new THREE.MeshStandardMaterial({ color: 0xf4a62a, roughness: 0.42, metalness: 0.05 });
  const matCream = new THREE.MeshStandardMaterial({ color: 0xf6f2e9, roughness: 0.22, metalness: 0.04 });
  const matClay = new THREE.MeshStandardMaterial({ color: 0xb85d3b, roughness: 0.62, metalness: 0.02 });
  const matClayRaw = new THREE.MeshStandardMaterial({ color: 0x8f4528, roughness: 0.85, metalness: 0.0 });
  const matTeak = new THREE.MeshStandardMaterial({ color: 0x8a582b, roughness: 0.56, metalness: 0.04 });
  const matJute = new THREE.MeshStandardMaterial({ color: 0xc89e68, roughness: 0.88, metalness: 0.0 });
  const matGlass = new THREE.MeshPhysicalMaterial({
    color: 0xeff8ff,
    transmission: 0.72,
    opacity: 0.92,
    transparent: true,
    roughness: 0.08,
    thickness: 0.15,
    ior: 1.5,
  });

  const resolvedId = CATALOG_PARTS[productId]
    ? productId
    : categorySlug === 'kitchen'
    ? 'prod-masala-dabba'
    : categorySlug === 'home'
    ? 'prod-desk-caddy'
    : 'prod-chaya-mug';

  if (resolvedId === 'prod-masala-dabba') {
    makePartGroup(specs[0], parts, root, (g, add) => {
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.92, 0.56, 48, 1, true), matSteel);
      body.material = matSteel.clone();
      body.material.side = THREE.DoubleSide;
      g.add(body); add(body);
      const bottom = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.92, 0.04, 48), matSteelBrushed);
      bottom.position.y = -0.27; g.add(bottom); add(bottom);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.032, 16, 48), matSteel);
      rim.rotation.x = Math.PI / 2; rim.position.y = 0.28; g.add(rim); add(rim);
    });

    makePartGroup(specs[1], parts, root, (g, add) => {
      const spiceHex = [0xeab308, 0xb91c1c, 0x78350f, 0x84a93c, 0x4d7c0f, 0x292524, 0xc2410c];
      const positions: [number, number][] = [[0, 0]];
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        positions.push([Math.cos(a) * 0.56, Math.sin(a) * 0.56]);
      }
      positions.forEach(([kx, kz], idx) => {
        const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.24, 0.36, 28), matSteel);
        cup.position.set(kx, -0.02, kz);
        g.add(cup); add(cup);
        const spice = new THREE.Mesh(
          new THREE.SphereGeometry(0.23, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.45),
          new THREE.MeshStandardMaterial({ color: spiceHex[idx], roughness: 0.92 })
        );
        spice.scale.set(1, 0.42, 1);
        spice.position.set(kx, 0.14, kz);
        g.add(spice); add(spice);
      });
    });

    makePartGroup(specs[2], parts, root, (g, add) => {
      const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.89, 0.89, 0.024, 48), matSteelBrushed);
      plate.position.y = 0.24; g.add(plate); add(plate);
      const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.06, 20), matBrass);
      knob.position.y = 0.28; g.add(knob); add(knob);
    });

    makePartGroup(specs[3], parts, root, (g, add) => {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.96, 0.045, 16, 48), matSteel);
      ring.rotation.x = Math.PI / 2; ring.position.y = 0.34; g.add(ring); add(ring);
      const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.97, 0.97, 0.14, 48, 1, true), matLeaf);
      skirt.position.y = 0.29; g.add(skirt); add(skirt);
      const glassDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 0.88, 0.022, 48), matGlass);
      glassDisc.position.y = 0.36; g.add(glassDisc); add(glassDisc);
    });

    makePartGroup(specs[4], parts, root, (g, add) => {
      const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.11, 18, 12), matBrass);
      bowl.scale.set(1.25, 0.42, 0.85);
      bowl.position.set(-0.22, 0.28, 0.56); g.add(bowl); add(bowl);
      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.022, 0.048), matBrass);
      handle.position.set(0.06, 0.29, 0.56); handle.rotation.z = 0.08; g.add(handle); add(handle);
    });

    return { root, parts, defaultDistance: 3.7, centerY: 0.25 };
  }

  if (resolvedId === 'prod-chai-flask') {
    makePartGroup(specs[0], parts, root, (g, add) => {
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.44, 1.55, 40), matLeaf);
      body.position.y = -0.22; g.add(body); add(body);
      const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.445, 0.42, 0.08, 40), matBrassDark);
      foot.position.y = -0.98; g.add(foot); add(foot);
    });

    makePartGroup(specs[1], parts, root, (g, add) => {
      const core = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 1.46, 36), matSteel);
      core.position.y = -0.1; g.add(core); add(core);
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.36, 0.18, 36), matSteelBrushed);
      neck.position.y = 0.70; g.add(neck); add(neck);
    });

    makePartGroup(specs[2], parts, root, (g, add) => {
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.43, 0.22, 36), matBrass);
      collar.position.y = 0.76; g.add(collar); add(collar);
      const gasket = new THREE.Mesh(new THREE.TorusGeometry(0.31, 0.025, 12, 32), matMango);
      gasket.rotation.x = Math.PI / 2; gasket.position.y = 0.87; g.add(gasket); add(gasket);
    });

    makePartGroup(specs[3], parts, root, (g, add) => {
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.39, 0.50, 36), matLeaf);
      cap.position.y = 1.06; g.add(cap); add(cap);
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.022, 12, 36), matBrass);
      band.rotation.x = Math.PI / 2; band.position.y = 0.84; g.add(band); add(band);
    });

    return { root, parts, defaultDistance: 4.1, centerY: 0.2 };
  }

  if (resolvedId === 'prod-chaya-mug') {
    makePartGroup(specs[0], parts, root, (g, add) => {
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.50, 0.74, 40), matClay);
      body.position.y = -0.05; g.add(body); add(body);
    });

    makePartGroup(specs[1], parts, root, (g, add) => {
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.57, 0.38, 40, 1, true), matCream);
      collar.material = matCream.clone(); collar.material.side = THREE.DoubleSide;
      collar.position.y = 0.38; g.add(collar); add(collar);
      const lip = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.036, 16, 44), matCream);
      lip.rotation.x = Math.PI / 2; lip.position.y = 0.57; g.add(lip); add(lip);
      const tea = new THREE.Mesh(
        new THREE.CylinderGeometry(0.53, 0.53, 0.04, 36),
        new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.25 })
      );
      tea.position.y = 0.44; g.add(tea); add(tea);
    });

    makePartGroup(specs[2], parts, root, (g, add) => {
      const arc = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.068, 16, 32, Math.PI * 1.1), matClay);
      arc.rotation.z = -Math.PI * 0.55;
      arc.position.set(0.56, 0.12, 0); g.add(arc); add(arc);
    });

    makePartGroup(specs[3], parts, root, (g, add) => {
      const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.49, 0.44, 0.16, 36), matClayRaw);
      foot.position.y = -0.49; g.add(foot); add(foot);
    });

    return { root, parts, defaultDistance: 3.3, centerY: 0.1 };
  }

  if (resolvedId === 'prod-brass-diya') {
    makePartGroup(specs[0], parts, root, (g, add) => {
      const step1 = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.74, 0.14, 40), matBrassDark);
      step1.position.y = -0.92; g.add(step1); add(step1);
      const step2 = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.58, 0.14, 40), matBrass);
      step2.position.y = -0.78; g.add(step2); add(step2);
    });

    makePartGroup(specs[1], parts, root, (g, add) => {
      const pts = [
        new THREE.Vector2(0.24, -0.70),
        new THREE.Vector2(0.14, -0.45),
        new THREE.Vector2(0.22, -0.25),
        new THREE.Vector2(0.12, 0.0),
        new THREE.Vector2(0.20, 0.22),
        new THREE.Vector2(0.14, 0.36),
      ];
      const stem = new THREE.Mesh(new THREE.LatheGeometry(pts, 36), matBrass);
      g.add(stem); add(stem);
    });

    makePartGroup(specs[2], parts, root, (g, add) => {
      const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.28, 0.28, 36), matBrass);
      bowl.position.y = 0.48; g.add(bowl); add(bowl);
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        const spout = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.26, 12), matBrassDark);
        spout.rotation.z = -Math.PI * 0.42;
        spout.rotation.y = -a;
        spout.position.set(Math.cos(a) * 0.66, 0.56, Math.sin(a) * 0.66);
        g.add(spout); add(spout);
      }
    });

    makePartGroup(specs[3], parts, root, (g, add) => {
      const spire = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.55, 24), matBrass);
      spire.position.y = 0.88; g.add(spire); add(spire);
      const bud = new THREE.Mesh(new THREE.SphereGeometry(0.12, 20, 16), matMango);
      bud.position.y = 0.66; g.add(bud); add(bud);
    });

    return { root, parts, defaultDistance: 4.5, centerY: 0.15 };
  }

  if (resolvedId === 'prod-kitchen-rack') {
    makePartGroup(specs[0], parts, root, (g, add) => {
      for (const sx of [-1.05, 1.05]) {
        const postF = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.5, 16), matSteel);
        postF.position.set(sx, 0, 0.48); g.add(postF); add(postF);
        const postB = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.5, 16), matSteel);
        postB.position.set(sx, 0, -0.48); g.add(postB); add(postB);
        const sideBar = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.06, 0.98), matSteelBrushed);
        sideBar.position.set(sx, -0.68, 0); g.add(sideBar); add(sideBar);
      }
    });

    makePartGroup(specs[1], parts, root, (g, add) => {
      for (const sy of [-0.35, 0.45]) {
        const deck = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.06, 0.92), matSteel);
        deck.position.y = sy; g.add(deck); add(deck);
        const rail = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.14, 0.04), matSteelBrushed);
        rail.position.set(0, sy + 0.09, -0.46); g.add(rail); add(rail);
      }
    });

    makePartGroup(specs[2], parts, root, (g, add) => {
      const box = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.56, 0.46), matLeaf);
      box.position.set(1.24, 0.18, 0); g.add(box); add(box);
      const rim = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.05, 0.48), matBrass);
      rim.position.set(1.24, 0.46, 0); g.add(rim); add(rim);
    });

    return { root, parts, defaultDistance: 4.3, centerY: 0.08 };
  }

  if (resolvedId === 'prod-woven-basket') {
    makePartGroup(specs[0], parts, root, (g, add) => {
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.74, 0.68, 0.08, 36), matJute);
      base.position.y = -0.56; g.add(base); add(base);
      for (let i = 0; i < 8; i++) {
        const t = i / 7;
        const r = 0.69 + t * 0.13;
        const coil = new THREE.Mesh(new THREE.TorusGeometry(r, 0.072, 12, 40), matJute);
        coil.rotation.x = Math.PI / 2;
        coil.position.y = -0.46 + i * 0.13;
        g.add(coil); add(coil);
      }
    });

    makePartGroup(specs[1], parts, root, (g, add) => {
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.83, 0.085, 16, 44), matLeaf);
      rim.rotation.x = Math.PI / 2;
      rim.position.y = 0.55; g.add(rim); add(rim);
    });

    makePartGroup(specs[2], parts, root, (g, add) => {
      for (const sx of [-1, 1]) {
        const loop = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.048, 12, 24, Math.PI), matJute);
        loop.position.set(sx * 0.83, 0.55, 0);
        loop.rotation.y = Math.PI / 2;
        g.add(loop); add(loop);
      }
    });

    return { root, parts, defaultDistance: 3.6, centerY: 0.05 };
  }

  if (resolvedId === 'prod-brass-hooks') {
    makePartGroup(specs[0], parts, root, (g, add) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.42, 0.12), matTeak);
      g.add(rail); add(rail);
    });

    makePartGroup(specs[1], parts, root, (g, add) => {
      for (let i = 0; i < 4; i++) {
        const hx = -0.78 + i * 0.52;
        const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.05, 16), matBrassDark);
        plate.rotation.x = Math.PI / 2; plate.position.set(hx, 0, 0.08);
        g.add(plate); add(plate);
        const curve = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.032, 12, 24, Math.PI * 1.15), matBrass);
        curve.rotation.y = Math.PI / 2; curve.rotation.z = -Math.PI * 0.55;
        curve.position.set(hx, -0.14, 0.24);
        g.add(curve); add(curve);
      }
    });

    makePartGroup(specs[2], parts, root, (g, add) => {
      for (let i = 0; i < 4; i++) {
        const hx = -0.78 + i * 0.52;
        const knob = new THREE.Mesh(new THREE.SphereGeometry(0.068, 16, 12), matBrass);
        knob.position.set(hx, -0.02, 0.39);
        g.add(knob); add(knob);
      }
    });

    return { root, parts, defaultDistance: 3.8, centerY: 0 };
  }

  if (resolvedId === 'prod-spice-jars') {
    const offsets: [number, number][] = [
      [-0.75, -0.38], [0, -0.38], [0.75, -0.38],
      [-0.75,  0.38], [0,  0.38], [0.75,  0.38],
    ];
    const spices = [0xeab308, 0xb91c1c, 0x78350f, 0x65a30d, 0xd97706, 0x292524];

    makePartGroup(specs[0], parts, root, (g, add) => {
      offsets.forEach(([jx, jz], idx) => {
        const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.78, 28), matGlass);
        jar.position.set(jx, -0.06, jz); g.add(jar); add(jar);
        const fill = new THREE.Mesh(
          new THREE.CylinderGeometry(0.24, 0.24, 0.48, 24),
          new THREE.MeshStandardMaterial({ color: spices[idx], roughness: 0.9 })
        );
        fill.position.set(jx, -0.18, jz); g.add(fill); add(fill);
      });
    });

    makePartGroup(specs[1], parts, root, (g, add) => {
      offsets.forEach(([jx, jz]) => {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.028, 10, 24), matMango);
        ring.rotation.x = Math.PI / 2; ring.position.set(jx, 0.34, jz);
        g.add(ring); add(ring);
      });
    });

    makePartGroup(specs[2], parts, root, (g, add) => {
      offsets.forEach(([jx, jz]) => {
        const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.29, 0.14, 28), matSteel);
        lid.position.set(jx, 0.41, jz); g.add(lid); add(lid);
      });
    });

    return { root, parts, defaultDistance: 4.1, centerY: 0.12 };
  }

  // Default: Desk Caddy multi-part teak organizer
  makePartGroup(specs[0], parts, root, (g, add) => {
    const base = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.24, 1.15), matTeak);
    base.position.y = -0.34; g.add(base); add(base);
    const back = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.92, 0.10), matTeak);
    back.position.set(0, 0.12, -0.52); g.add(back); add(back);
  });

  makePartGroup(specs[1], parts, root, (g, add) => {
    for (const dx of [-0.88, -0.18, 0.42, 0.88]) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.68, 1.04), matTeak);
      slat.position.set(dx, 0.08, -0.02); g.add(slat); add(slat);
    }
    const frontLip = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.36, 0.08), matTeak);
    frontLip.position.set(0, -0.08, 0.54); g.add(frontLip); add(frontLip);
  });

  makePartGroup(specs[2], parts, root, (g, add) => {
    const plate = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.14, 0.04), matBrass);
    plate.position.set(0, -0.12, 0.59); g.add(plate); add(plate);
  });

  return { root, parts, defaultDistance: 3.8, centerY: 0.08 };
}
