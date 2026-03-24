/* ───────────────────────────────────────────────────────
   Smart Lab – Baking Soda Volcano Experiment Data
   Complete experiment definition with materials,
   steps, reactions, and RAG knowledge base
   ─────────────────────────────────────────────────────── */

import type { Experiment, Material, ExperimentStep, RAGDocument, ReactionStep } from '../../types';

// ── Materials ──────────────────────────────────────────
const MATERIALS: Material[] = [
  {
    id: 'volcano-model',
    name: 'Volcano Model (Container)',
    emoji: '🌋',
    category: 'other',
    description: 'A cone-shaped container or clay model to hold the eruption mixture',
    properties: [
      { name: 'Height', value: 25, unit: 'cm', description: 'Height of the model' },
      { name: 'Opening', value: 5, unit: 'cm', description: 'Diameter of the crater opening' },
      { name: 'Volume', value: 300, unit: 'mL', description: 'Internal reservoir capacity' },
      { name: 'Material', value: 'Clay/Plastic', unit: '', description: 'Model construction' },
    ],
    color: '#8B4513',
    secondaryColor: '#654321',
    shape: 'custom',
    width: 120,
    height: 100,
  },
  {
    id: 'baking-soda',
    name: 'Baking Soda (NaHCO₃)',
    emoji: '🧂',
    category: 'other',
    description: 'Sodium bicarbonate — the base that reacts with vinegar to produce CO₂ gas',
    properties: [
      { name: 'Amount', value: 30, unit: 'g', description: 'Two tablespoons' },
      { name: 'Molar Mass', value: 84.01, unit: 'g/mol', description: 'NaHCO₃ molecular weight' },
      { name: 'pH', value: 8.3, unit: '', description: 'Mildly basic in solution' },
      { name: 'Solubility', value: 96, unit: 'g/L', description: 'Solubility in water at 25°C' },
      { name: 'Color', value: 'White', unit: '', description: 'Fine white powder' },
    ],
    color: '#F5F5F5',
    secondaryColor: '#E0E0E0',
    shape: 'rect',
    width: 40,
    height: 30,
  },
  {
    id: 'vinegar',
    name: 'Vinegar (CH₃COOH)',
    emoji: '🫗',
    category: 'other',
    description: 'Acetic acid solution (~5%) — the acid that reacts with baking soda',
    properties: [
      { name: 'Volume', value: 100, unit: 'mL', description: 'About half a cup' },
      { name: 'Concentration', value: 5, unit: '%', description: 'Acetic acid by volume' },
      { name: 'pH', value: 2.5, unit: '', description: 'Acidic solution' },
      { name: 'Molar Mass', value: 60.05, unit: 'g/mol', description: 'CH₃COOH molecular weight' },
      { name: 'Color', value: 'Clear', unit: '', description: 'Transparent liquid' },
    ],
    color: '#E8D5B7',
    secondaryColor: '#D4C4A8',
    shape: 'custom',
    width: 25,
    height: 50,
  },
  {
    id: 'dish-soap',
    name: 'Dish Soap',
    emoji: '🧴',
    category: 'other',
    description: 'A few drops of dish soap to trap CO₂ and create foamy lava effect',
    properties: [
      { name: 'Amount', value: 5, unit: 'mL', description: 'A small squirt' },
      { name: 'Purpose', value: 'Foaming', unit: '', description: 'Creates bubbles that trap CO₂ gas' },
      { name: 'Color', value: 'Green', unit: '', description: 'Typical dish soap color' },
    ],
    color: '#4CAF50',
    secondaryColor: '#388E3C',
    shape: 'custom',
    width: 20,
    height: 45,
  },
  {
    id: 'food-coloring',
    name: 'Red Food Coloring',
    emoji: '🔴',
    category: 'other',
    description: 'Red food dye to make the eruption look like real lava',
    properties: [
      { name: 'Drops', value: 5, unit: 'drops', description: 'Amount to add' },
      { name: 'Color', value: 'Red', unit: '', description: 'Simulates lava color' },
      { name: 'Purpose', value: 'Visual', unit: '', description: 'Purely aesthetic effect' },
    ],
    color: '#FF1744',
    secondaryColor: '#D50000',
    shape: 'custom',
    width: 15,
    height: 35,
  },
  {
    id: 'warm-water',
    name: 'Warm Water',
    emoji: '💧',
    category: 'other',
    description: 'Warm water to dissolve the baking soda and speed up the reaction',
    properties: [
      { name: 'Volume', value: 50, unit: 'mL', description: 'About a quarter cup' },
      { name: 'Temperature', value: 40, unit: '°C', description: 'Warm, not boiling' },
      { name: 'Purpose', value: 'Dissolving', unit: '', description: 'Helps dissolve baking soda' },
    ],
    color: '#81D4FA',
    secondaryColor: '#4FC3F7',
    shape: 'custom',
    width: 30,
    height: 25,
  },
];

// ── Steps ──────────────────────────────────────────────
const STEPS: ExperimentStep[] = [
  {
    id: 1,
    title: 'Set Up the Volcano',
    instructions: [
      'Place the volcano model on a tray or large plate to catch overflow.',
      'Make sure the container is stable and upright.',
    ],
    requiredMaterials: ['volcano-model'],
    expectedActions: ['ADD_MATERIAL:volcano-model'],
    explanation: 'The volcano model provides a funnel shape that concentrates and directs the foamy eruption upward, simulating a volcanic eruption. The tray catches overflow.',
    completed: false,
  },
  {
    id: 2,
    title: 'Add Baking Soda & Water',
    instructions: [
      'Pour warm water into the volcano crater.',
      'Add 2 tablespoons of baking soda to the warm water.',
      'Stir gently to dissolve the baking soda.',
    ],
    requiredMaterials: ['baking-soda', 'warm-water'],
    expectedActions: ['ADD_MATERIAL:warm-water', 'ADD_MATERIAL:baking-soda', 'ADD_BAKING_SODA'],
    explanation: 'Warm water helps dissolve the sodium bicarbonate (NaHCO₃), making the molecules more available for reaction. The dissolved NaHCO₃ dissociates into Na⁺ and HCO₃⁻ ions in solution.',
    completed: false,
  },
  {
    id: 3,
    title: 'Add Soap & Coloring',
    instructions: [
      'Add a squirt of dish soap to the mixture.',
      'Add 5 drops of red food coloring.',
      'The soap will create foam, and the coloring makes it look like lava!',
    ],
    requiredMaterials: ['dish-soap', 'food-coloring'],
    expectedActions: ['ADD_MATERIAL:dish-soap', 'ADD_MATERIAL:food-coloring', 'ADD_SOAP', 'ADD_COLORING'],
    explanation: 'Dish soap contains surfactants that reduce surface tension, trapping CO₂ gas in bubbles. This creates the thick, foamy "lava" effect. Without soap, the CO₂ would just fizz and pop quickly. Food coloring is purely aesthetic but makes the demonstration more dramatic.',
    completed: false,
  },
  {
    id: 4,
    title: 'Pour the Vinegar — Eruption!',
    instructions: [
      'Quickly pour the vinegar into the volcano crater.',
      'Stand back and watch the eruption!',
      'The mixture will fizz, foam, and overflow like lava!',
    ],
    requiredMaterials: ['vinegar'],
    expectedActions: ['ADD_MATERIAL:vinegar', 'POUR_VINEGAR'],
    explanation: 'Acetic acid (CH₃COOH) reacts with sodium bicarbonate (NaHCO₃) in an acid-base neutralization reaction: CH₃COOH + NaHCO₃ → CH₃COONa + H₂O + CO₂↑. The CO₂ gas is trapped by the soap creating foam. This is an exothermic reaction that happens rapidly, producing the dramatic eruption effect.',
    completed: false,
  },
  {
    id: 5,
    title: 'Observe & Analyze',
    instructions: [
      'Observe the fizzing and foaming — that\'s CO₂ gas being produced!',
      'Notice the temperature change — the mixture may feel slightly warm.',
      'Think about: What type of reaction is this? (Acid-Base neutralization)',
    ],
    requiredMaterials: [],
    expectedActions: ['SHOW_REACTION'],
    explanation: 'The reaction produces carbon dioxide gas (CO₂), water (H₂O), and sodium acetate (CH₃COONa). The CO₂ gas escaping from the liquid causes the fizzing. The soap traps the gas into bubbles, creating the foam. This is an ACID-BASE reaction, not a redox reaction like the lemon battery.',
    completed: false,
  },
];

// ── Reactions ──────────────────────────────────────────
const REACTIONS: ReactionStep[] = [
  {
    equation: 'CH₃COOH(aq) → CH₃COO⁻(aq) + H⁺(aq)',
    description: 'Acetic acid (vinegar) dissociates in water, releasing hydrogen ions (H⁺). Vinegar is a weak acid (~5% acetic acid), so only partial dissociation occurs. The H⁺ ions are what attack the bicarbonate.',
    type: 'oxidation', // using 'oxidation' as acid step
    deltaG: -27.1,
  },
  {
    equation: 'NaHCO₃(aq) → Na⁺(aq) + HCO₃⁻(aq)',
    description: 'Sodium bicarbonate (baking soda) dissolves in warm water, dissociating into sodium ions and bicarbonate ions. The HCO₃⁻ ion is amphoteric — it can act as both acid and base.',
    type: 'reduction', // using 'reduction' as base step
    deltaG: -15.4,
  },
  {
    equation: 'CH₃COOH + NaHCO₃ → CH₃COONa + H₂O + CO₂↑',
    description: 'OVERALL: Acetic acid reacts with sodium bicarbonate to produce sodium acetate (a salt), water, and carbon dioxide gas. The rapid CO₂ production is what drives the foamy eruption. This is an irreversible acid-base neutralization reaction.',
    type: 'overall',
    deltaG: -48.2,
  },
];

// ── RAG Documents ──────────────────────────────────────
const RAG_DOCUMENTS: RAGDocument[] = [
  {
    id: 'rag-volcano-overview',
    title: 'Baking Soda Volcano Experiment Overview',
    content: `The baking soda volcano is a classic chemistry demonstration that shows an acid-base reaction in a dramatic, visual way. When vinegar (acetic acid, CH₃COOH) is combined with baking soda (sodium bicarbonate, NaHCO₃), they undergo a neutralization reaction that produces carbon dioxide gas (CO₂), water (H₂O), and sodium acetate (CH₃COONa). The CO₂ gas creates fizzing and bubbling. Adding dish soap traps the gas in bubbles, creating a thick foam that overflows like volcanic lava. Food coloring makes it look realistic. This experiment teaches acid-base chemistry, gas production, and chemical reactions without any dangerous chemicals.`,
    metadata: { type: 'overview', difficulty: 'beginner' },
    tags: ['overview', 'introduction', 'acid-base', 'volcano', 'eruption'],
  },
  {
    id: 'rag-baking-soda-properties',
    title: 'Baking Soda (Sodium Bicarbonate) Properties',
    content: `Sodium bicarbonate (NaHCO₃), commonly known as baking soda, is a white crystalline powder with a molar mass of 84.01 g/mol. It is mildly alkaline with a pH of approximately 8.3 in solution. It decomposes at 50°C (122°F) releasing CO₂ and water. In the volcano experiment, NaHCO₃ acts as the BASE. When dissolved in water, it dissociates: NaHCO₃ → Na⁺ + HCO₃⁻. The bicarbonate ion (HCO₃⁻) is amphoteric — it can act as both an acid and a base. In this experiment, it acts as a base, accepting H⁺ from acetic acid. Baking soda is used in baking (it reacts with acidic ingredients to produce CO₂ for leavening), as an antacid, and in cleaning. It is safe, non-toxic, and food-grade.`,
    metadata: { type: 'material', material: 'baking-soda' },
    tags: ['baking soda', 'sodium bicarbonate', 'NaHCO3', 'base', 'properties', 'pH'],
  },
  {
    id: 'rag-vinegar-properties',
    title: 'Vinegar (Acetic Acid) Properties',
    content: `Vinegar is a dilute solution of acetic acid (CH₃COOH) in water, typically 4-8% concentration by volume. Household white vinegar is about 5% acetic acid. The molar mass of acetic acid is 60.05 g/mol. It has a pH of approximately 2.4-3.0. Acetic acid is a weak acid — it does not fully dissociate in water. The dissociation equilibrium is: CH₃COOH ⇌ CH₃COO⁻ + H⁺, with Ka = 1.8 × 10⁻⁵. In the volcano experiment, vinegar provides the H⁺ ions that react with the bicarbonate ions from baking soda. More vinegar = more CO₂ = bigger eruption. Warm vinegar reacts faster because higher temperature increases molecular kinetic energy and collision frequency.`,
    metadata: { type: 'material', material: 'vinegar' },
    tags: ['vinegar', 'acetic acid', 'CH3COOH', 'acid', 'properties', 'pH', 'concentration'],
  },
  {
    id: 'rag-dish-soap-purpose',
    title: 'Why Dish Soap Creates Foamy Lava',
    content: `Dish soap (liquid detergent) contains surfactants — molecules with a hydrophilic (water-loving) head and hydrophobic (water-repelling) tail. When CO₂ gas is produced by the acid-base reaction, the surfactant molecules arrange themselves around the gas bubbles, reducing surface tension and stabilizing the bubbles. This prevents the bubbles from popping immediately, creating a thick, long-lasting foam that cascades over the volcano rim like lava. Without dish soap, the CO₂ would escape as rapid fizzing that dissipates quickly. The soap acts purely as a physical trapping agent and does not participate in the chemical reaction. More soap = thicker, longer-lasting foam. Too much soap can slow down the eruption by making the mixture too viscous.`,
    metadata: { type: 'material', material: 'dish-soap' },
    tags: ['dish soap', 'surfactant', 'foam', 'bubbles', 'lava', 'surface tension'],
  },
  {
    id: 'rag-co2-gas-production',
    title: 'Carbon Dioxide (CO₂) Gas Production',
    content: `Carbon dioxide (CO₂) is the gas responsible for the eruption effect. It is produced by the decomposition of carbonic acid (H₂CO₃), which forms transiently during the acid-base reaction: H⁺ + HCO₃⁻ → H₂CO₃ → H₂O + CO₂↑. CO₂ is a colorless, odorless gas that is denser than air (molecular weight 44.01 g/mol). In the volcano experiment, approximately 0.36 mol of NaHCO₃ (30g) produces about 0.36 mol of CO₂, which occupies ~8.8 liters at standard temperature and pressure. This large volume of gas is what drives the dramatic eruption. CO₂ is the same gas in carbonated beverages and what we exhale. It is non-toxic in small amounts but displaces oxygen.`,
    metadata: { type: 'theory', topic: 'gas-production' },
    tags: ['CO2', 'carbon dioxide', 'gas', 'production', 'eruption', 'carbonic acid'],
  },
  {
    id: 'rag-acid-base-chemistry',
    title: 'Acid-Base Chemistry Fundamentals',
    content: `Acid-base reactions (also called neutralization reactions) occur when an acid (proton donor) reacts with a base (proton acceptor). In the Brønsted-Lowry definition: acids donate H⁺ ions, bases accept H⁺ ions. In this experiment: Acetic acid (CH₃COOH) is the ACID – it donates H⁺. Bicarbonate ion (HCO₃⁻) is the BASE – it accepts H⁺. The products are: water (H₂O), a salt (sodium acetate, CH₃COONa), and a gas (CO₂). This differs from REDOX reactions (like the lemon battery) where electrons are transferred between species. In acid-base reactions, PROTONS (H⁺) are transferred, not electrons. The reaction is spontaneous because the products are more stable (lower energy) than the reactants. The ΔG is negative, meaning energy is released.`,
    metadata: { type: 'theory', topic: 'acid-base' },
    tags: ['acid', 'base', 'neutralization', 'proton', 'transfer', 'Bronsted', 'Lowry'],
  },
  {
    id: 'rag-reaction-stoichiometry',
    title: 'Reaction Stoichiometry and Calculations',
    content: `The balanced equation is: CH₃COOH + NaHCO₃ → CH₃COONa + H₂O + CO₂. This is a 1:1 molar ratio. With 30g of NaHCO₃ (0.357 mol) and 100mL of 5% vinegar (~0.083 mol acetic acid), vinegar is the limiting reagent. Therefore: CO₂ produced = 0.083 mol = 3.66g = ~2.0 liters at room temperature. To use all the baking soda, you would need about 430mL of 5% vinegar. For maximum eruption with 30g baking soda, use at least 200mL of vinegar. The reaction rate depends on: concentration of reactants, temperature (higher = faster), surface area of baking soda (finer powder = faster), and stirring/mixing. The reaction is essentially complete within 30-60 seconds.`,
    metadata: { type: 'theory', topic: 'stoichiometry' },
    tags: ['stoichiometry', 'calculation', 'moles', 'limiting reagent', 'ratio', 'CO2 volume'],
  },
  {
    id: 'rag-temperature-effects',
    title: 'Temperature Effects on the Reaction',
    content: `Temperature significantly affects the rate of the acid-base reaction. Using warm water (40°C) instead of cold water (20°C) approximately doubles the reaction rate. This is explained by the Arrhenius equation: k = A·e^(-Ea/RT), where k is the rate constant, Ea is activation energy, R is the gas constant, and T is temperature in Kelvin. Higher temperature means molecules move faster, collide more frequently, and have more energy per collision. This means: faster CO₂ production, more vigorous initial eruption, and the reaction completing sooner. However, CO₂ is less soluble in warm water (Henry's law), so more gas escapes immediately rather than dissolving, making the eruption more dramatic. For the best visual effect, use warm (not hot) water around 40-50°C.`,
    metadata: { type: 'theory', topic: 'temperature' },
    tags: ['temperature', 'rate', 'Arrhenius', 'warm water', 'kinetics', 'reaction rate'],
  },
  {
    id: 'rag-step1-setup',
    title: 'Step 1: Setting Up the Volcano Model',
    content: `The volcano model serves as the reaction vessel and visual aid. Any cone-shaped container works: a plastic bottle cut and shaped, clay molded around a bottle, papier-mâché, or a commercial kit. The crater (opening) should be 3-6 cm in diameter. Place the model on a large tray, baking sheet, or in a sink, because the eruption will overflow! The overflow is part of the fun but needs containment. A good model holds 200-400mL of liquid. If you want to make it realistic, paint the outside brown and add "rocks" around the base. For repeated use, ensure the model can be rinsed and reused. The model itself does not participate in the chemistry — it is purely for containment and visual effect.`,
    metadata: { type: 'step', step: 1 },
    tags: ['setup', 'volcano', 'model', 'container', 'preparation', 'step1'],
  },
  {
    id: 'rag-step2-baking-soda',
    title: 'Step 2: Adding Baking Soda and Water',
    content: `Add warm water (about 50mL, 40°C) to the volcano first, then add 2 tablespoons (~30g) of baking soda. Stir gently until dissolved. The warm water helps dissolve the baking soda more completely — NaHCO₃ has greater solubility in warm water. Dissolving it first ensures a more uniform reaction when vinegar is added. If baking soda remains undissolved as a lump, the reaction will be slower and less dramatic. You can also add the baking soda dry and let the vinegar dissolve it, but pre-dissolving gives a better eruption. The solution will be slightly cloudy and mildly basic (pH ~8.3).`,
    metadata: { type: 'step', step: 2 },
    tags: ['baking soda', 'water', 'dissolve', 'warm', 'preparation', 'step2'],
  },
  {
    id: 'rag-step3-soap-coloring',
    title: 'Step 3: Adding Soap and Food Coloring',
    content: `Add a generous squirt (about 5mL or 1 teaspoon) of liquid dish soap to the baking soda solution. Then add 5-8 drops of red food coloring. Orange food coloring also works well for a lava effect. You can mix red and yellow for a more realistic orange-red lava color. The soap and coloring are added BEFORE the vinegar so they are well mixed in the solution. The soap molecules position themselves at the air-liquid interface, ready to stabilize CO₂ bubbles when they form. You can experiment with different colored "lavas" by using different food colors — yellow and red give the most realistic volcanic appearance.`,
    metadata: { type: 'step', step: 3 },
    tags: ['soap', 'food coloring', 'dye', 'lava', 'foam', 'step3', 'preparation'],
  },
  {
    id: 'rag-step4-eruption',
    title: 'Step 4: The Eruption — Pouring Vinegar',
    content: `This is the exciting moment! Pour the vinegar quickly into the volcano crater. Pour it all at once for a dramatic eruption, or slowly for a more sustained flow. Immediately the acid-base reaction begins: CH₃COOH + NaHCO₃ → CH₃COONa + H₂O + CO₂↑. The CO₂ gas is produced rapidly, creating vigorous fizzing. The dish soap traps the gas into red-tinted bubbles that cascade over the volcano rim like lava. The eruption typically lasts 30-60 seconds. For a second eruption, add more baking soda and vinegar. The reaction is exothermic — you may notice the mixture becoming slightly warm. The foam is safe to touch (it's just soapy water with CO₂).`,
    metadata: { type: 'step', step: 4 },
    tags: ['eruption', 'vinegar', 'pour', 'reaction', 'fizz', 'foam', 'lava', 'step4'],
  },
  {
    id: 'rag-sodium-acetate',
    title: 'Sodium Acetate — The Product Salt',
    content: `Sodium acetate (CH₃COONa) is the salt produced by the neutralization reaction. It has a molar mass of 82.03 g/mol. In solution, it dissociates completely: CH₃COONa → Na⁺ + CH₃COO⁻. The acetate ion (CH₃COO⁻) is the conjugate base of acetic acid. A solution of sodium acetate is slightly basic (pH ~8.3) because the acetate ion hydrolyzes: CH₃COO⁻ + H₂O ⇌ CH₃COOH + OH⁻. Sodium acetate is non-toxic and is actually used in food as a flavoring (it gives salt-and-vinegar chips their tangy taste). It is also used in hot packs for hand warmers — supersaturated sodium acetate crystallizes exothermically.`,
    metadata: { type: 'theory', topic: 'product' },
    tags: ['sodium acetate', 'product', 'salt', 'neutralization', 'CH3COONa'],
  },
  {
    id: 'rag-safety-volcano',
    title: 'Safety Guidelines for Volcano Experiment',
    content: `Safety precautions for the baking soda volcano experiment: 1) All materials are non-toxic and food-safe — baking soda, vinegar, dish soap, and food coloring are household items. 2) The eruption is NOT hot (unlike a real volcano) — the mixture is safe to touch. 3) Food coloring can stain clothes, countertops, and skin temporarily. Wear old clothes or an apron. 4) Do the experiment on a tray or in a sink to contain the overflow. 5) Vinegar has a strong smell — do the experiment in a well-ventilated area. 6) Don't taste the mixture — while non-toxic, it will taste awful (salty, soapy, vinegary). 7) Clean up promptly as the mixture can be slippery. 8) This experiment is safe for all ages with minimal supervision.`,
    metadata: { type: 'safety' },
    tags: ['safety', 'precautions', 'guidelines', 'non-toxic', 'food-safe'],
  },
  {
    id: 'rag-real-volcanoes',
    title: 'How Real Volcanoes Work (Comparison)',
    content: `Real volcanic eruptions are fundamentally different from the baking soda model. Real volcanoes erupt when molten rock (magma) from the Earth's mantle forces its way to the surface under extreme pressure. Magma temperatures range from 700-1300°C. Volcanic eruptions involve silicate melts, dissolved gases (H₂O, CO₂, SO₂), and enormous pressures. The baking soda volcano only demonstrates the visual APPEARANCE of an eruption, not the actual chemistry or physics. Real volcanic "lava" is molten rock, while our "lava" is soap foam with CO₂. However, both involve gas-driven eruptions: real volcanoes release dissolved gases from magma under pressure, while our model releases CO₂ from an acid-base reaction. Both demonstrate how gas production drives material upward and outward.`,
    metadata: { type: 'guide', topic: 'real-volcanoes' },
    tags: ['real volcano', 'comparison', 'magma', 'eruption', 'geology', 'earth science'],
  },
];

// ── Full Experiment Definition ─────────────────────────
export const VOLCANO_ERUPTION_EXPERIMENT: Experiment = {
  id: 'volcano-eruption',
  name: 'Baking Soda Volcano',
  emoji: '🌋🧪',
  description: 'Create a dramatic volcanic eruption using baking soda and vinegar — learn about acid-base reactions, CO₂ gas production, and neutralization chemistry!',
  category: 'Acid-Base Chemistry',
  difficulty: 'beginner',
  materials: MATERIALS,
  steps: STEPS,
  reactions: REACTIONS,
  ragDocuments: RAG_DOCUMENTS,
  scientificBackground: `This experiment demonstrates an acid-base neutralization reaction. When acetic acid (CH₃COOH, from vinegar) reacts with sodium bicarbonate (NaHCO₃, baking soda), they produce sodium acetate (CH₃COONa), water (H₂O), and carbon dioxide gas (CO₂). The rapid CO₂ production creates fizzing and bubbling. Dish soap traps the gas into a cascade of colored foam that simulates volcanic lava. Unlike redox reactions (where electrons transfer), acid-base reactions involve proton (H⁺) transfer. The overall enthalpy change is ΔH ≈ −48 kJ/mol, making this an exothermic reaction.`,
};

export default VOLCANO_ERUPTION_EXPERIMENT;
