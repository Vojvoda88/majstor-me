/**
 * Engleski prevod sadržaja cjenovnika (lib/price-guide.ts).
 * Koristi se za sve jezike osim srpskog (en, ru, tr) — cijene i količine ostaju iz price-guide.ts.
 * Ključ je slug vodiča; stavke se vežu po `id`.
 */

export type PriceGuideTranslation = {
  name: string;
  headlineText: string;
  intro: string;
  items: Record<string, { label: string; note?: string }>;
  factors: string[];
  faqs: { q: string; a: string }[];
};

export const PRICE_GUIDES_EN: Record<string, PriceGuideTranslation> = {
  "renoviranje-kupatila": {
    name: "Bathroom renovation",
    headlineText: "complete 4–6 m² bathroom, labour and mid-range materials",
    intro:
      "A complete bathroom renovation is one of the most expensive jobs in a flat, because it covers demolition, plumbing and electrics, waterproofing, tiles and sanitary ware. The price per m² is higher for small bathrooms than for large ones, because the same work (plumbing, fixtures) has to be paid regardless of size.",
    items: {
      demontaza: { label: "Removing old fixtures (toilet, sink, bathtub/shower)" },
      rusenje: { label: "Removing old tiles (floor and walls)" },
      voda: { label: "New water supply and drainage for the bathroom", note: "with pipes and fittings" },
      hidro: { label: "Waterproofing (floor and shower area)", note: "with materials" },
      "plocice-rad": { label: "Tiling — labour" },
      "plocice-mat": { label: "Tiles and adhesive — mid-range materials" },
      sanitarije: { label: "Sanitary ware and taps (toilet, sink, shower set) — mid-range" },
      montaza: { label: "Installing fixtures and accessories" },
      sut: { label: "Debris removal" },
    },
    factors: [
      "Floor area and the height of the walls being tiled.",
      "Quality of tiles and fixtures — the gap between budget and premium can be several thousand euros.",
      "Whether pipes and wiring are replaced or only the finishes.",
      "A walk-in shower with a floor drain costs more than a bathtub.",
      "The coast and the summer season are usually more expensive than inland Montenegro.",
    ],
    faqs: [
      {
        q: "How long does a bathroom renovation take?",
        a: "A complete bathroom usually takes 7–15 working days, depending on size, waterproofing drying time and material availability.",
      },
      {
        q: "Can new tiles be laid over old ones?",
        a: "Sometimes, if the old tiles are solid and flat, but you lose height and cannot see the pipes underneath. Most tradesmen recommend stripping back to the wall.",
      },
      {
        q: "Is the price per m² or per bathroom?",
        a: "Tiling is usually charged per m², while plumbing and fitting are charged per piece or as a flat fee. That is why it is best to ask for a quote for the whole bathroom.",
      },
    ],
  },
  "postavljanje-plocica": {
    name: "Tiling",
    headlineText: "per m², tiler's labour only",
    intro:
      "The cost of tiling depends on the tile format, the surface and whether it is a floor or a wall. Large formats (60×120 and up) and mosaics take more time, so they cost more per m².",
    items: {
      pod: { label: "Laying floor tiles — labour" },
      zid: { label: "Laying wall tiles — labour" },
      veliki: { label: "Surcharge for large format (60×120 and up)" },
      lajsne: { label: "Tile skirting" },
      izravnavanje: { label: "Levelling the surface (self-levelling compound)", note: "with materials" },
      ljepak: { label: "Tile adhesive and grout" },
    },
    factors: [
      "Tile format — very small and very large tiles cost more to lay.",
      "How flat the surface is — levelling is charged separately.",
      "Diagonal laying and cutting around many corners increase the price.",
    ],
    faqs: [
      {
        q: "Is grouting included?",
        a: "With most tilers it is, but check the quote — some charge grouting and silicone sealing separately.",
      },
      {
        q: "How many extra tiles should I buy?",
        a: "Usually 5–10% more than the area, and up to 15% for diagonal laying, because of cutting and breakage.",
      },
    ],
  },
  "krecenje-stana": {
    name: "Painting a flat",
    headlineText: "50–60 m² flat in white (walls and ceilings), with materials",
    intro:
      "Painting is priced per m² of wall surface (walls + ceilings), not per floor area of the flat. For a 50 m² flat that is roughly 125–175 m² to paint. Painting companies in Podgorica advertise white painting with materials at around €1.20–1.50 per m².",
    items: {
      bijelo: { label: "White paint, 2 coats (labour + paint)" },
      ton: { label: "Coloured paint (labour + paint)" },
      gletovanje: { label: "Skim coating (smoothing walls)", note: "depends on wall condition" },
      pukotine: { label: "Repairing cracks and damage" },
      zastita: { label: "Protecting floors and furniture (plastic sheeting, tape)", note: "included by many painters" },
    },
    factors: [
      "Whether the flat is empty or furnished — moving and covering furniture takes time.",
      "Wall condition — damp, mould and cracks are repaired before painting.",
      "Dark colours and wallpaper need extra coats.",
    ],
    faqs: [
      {
        q: "How long does it take to paint a flat?",
        a: "An empty 50–60 m² flat usually takes 2–4 days. A furnished flat and skim coating make the job longer.",
      },
      {
        q: "How do I calculate the wall area?",
        a: "Room perimeter × wall height, plus the ceiling, minus windows and doors. For a quick estimate, multiply the floor area of the flat by 3.",
      },
    ],
  },
  "gipsani-radovi": {
    name: "Drywall work (suspended ceilings, partition walls)",
    headlineText: "per m² of suspended ceiling or partition wall, with materials",
    intro:
      "Plasterboard is used for suspended ceilings, partition walls and wall linings. The price usually includes the frame, boards and joint taping, while skim coating and painting are charged separately.",
    items: {
      plafon: { label: "Suspended ceiling (frame + boards + joint taping)" },
      zid: { label: "Partition wall with insulation" },
      obloga: { label: "Lining a wall with plasterboard" },
      led: { label: "Recess / channel for LED strip" },
      glet: { label: "Skim coating plasterboard" },
    },
    factors: [
      "Multiple levels, recesses and LED lighting increase the price.",
      "Moisture-resistant boards (for bathrooms) cost more than standard ones.",
      "Room height — working from scaffolding is slower.",
    ],
    faqs: [
      {
        q: "Is a suspended ceiling more expensive than painting?",
        a: "Yes, but it fixes uneven ceilings, hides installations and allows recessed lighting.",
      },
    ],
  },
  elektroinstalacije: {
    name: "Electrical installation",
    headlineText: "per m² of flat for a complete new installation",
    intro:
      "A complete new electrical installation is usually priced per m², while small jobs are charged per piece or per call-out. The price depends on the number of points (sockets, switches, lights) and whether walls have to be chased.",
    items: {
      kompletno: { label: "Complete new installation for a flat (chasing, cables, boxes)" },
      tabla: { label: "New fuse board with breakers and RCD" },
      uticnica: { label: "New socket or switch (installation)" },
      rasvjeta: { label: "Installing a chandelier / light fitting" },
      izlazak: { label: "Call-out and fault diagnosis" },
    },
    factors: [
      "Number of points — every socket, switch and light counts.",
      "Chasing concrete walls is slower than plasterboard.",
      "Smart installations (smart switches, video intercom) cost more.",
    ],
    faqs: [
      {
        q: "When should the wiring be replaced?",
        a: "If the installation is older than 30–40 years, uses aluminium wiring, or the breakers trip often, replacement is recommended for safety.",
      },
    ],
  },
  "vodoinstalaterske-usluge": {
    name: "Plumbing services",
    headlineText: "for a typical job (call-out + labour), parts not included",
    intro:
      "Plumbers usually charge small jobs per call-out, and larger work (a new bathroom or kitchen installation) as a flat fee. Emergency call-outs at night and at weekends cost more.",
    items: {
      izlazak: { label: "Call-out and inspection" },
      slavina: { label: "Replacing a tap / mixer" },
      odgusenje: { label: "Unblocking a drain / sewer" },
      wc: { label: "Replacing a toilet or cistern" },
      bojler: { label: "Installing a water heater" },
      curenje: { label: "Finding and fixing a leak" },
    },
    factors: [
      "Emergency jobs at night, at weekends and on holidays can cost up to double.",
      "Access to pipes — if a wall or floor has to be opened, the price goes up.",
      "Parts (tap, valve, trap) are paid separately.",
    ],
    faqs: [
      {
        q: "How much does an emergency plumber cost?",
        a: "An emergency call-out outside working hours is usually €30–60 plus labour, depending on the town and time of day.",
      },
    ],
  },
  "ugradnja-klime": {
    name: "Air conditioner installation and service",
    headlineText: "standard split AC installation (up to 3 m of piping), unit not included",
    intro:
      "A standard installation usually includes up to 3 metres of copper piping, brackets and drilling one hole. Every extra metre, cable trunking and work at height are charged separately. Before summer the schedules fill up, so it is smart to book early.",
    items: {
      "ugradnja-12": { label: "Installing a 9–12k BTU split AC" },
      "ugradnja-24": { label: "Installing an 18–24k BTU split AC" },
      cijev: { label: "Extra metre of installation (pipes, cable, insulation)" },
      servis: { label: "Service and deep cleaning" },
      freon: { label: "Refrigerant top-up" },
      demontaza: { label: "Removing an old AC unit" },
    },
    factors: [
      "Length of the line between the indoor and outdoor units.",
      "Work at height (rope access, lift platform) on upper floors.",
      "Season — in May and June demand and prices are higher.",
    ],
    faqs: [
      {
        q: "How often should an AC be serviced?",
        a: "Once a year before the cooling season is recommended, or twice a year with heavy use.",
      },
    ],
  },
  "servis-bojlera": {
    name: "Water heater service",
    headlineText: "descaling and inspection, parts not included",
    intro:
      "A water heater service usually means draining it, removing limescale, checking the heating element and replacing the anode. On the coast the water is hard, so limescale builds up faster.",
    items: {
      ciscenje: { label: "Descaling and service" },
      grijac: { label: "Replacing the heating element (labour)" },
      anoda: { label: "Replacing the anode (part included)" },
      termostat: { label: "Replacing the thermostat (part included)" },
    },
    factors: ["Size of the water heater and amount of limescale.", "Whether the heater is hard to reach (above the toilet, in the ceiling)."],
    faqs: [
      {
        q: "How often should a water heater be cleaned?",
        a: "Every 1–2 years on the coast, and every 2–3 years inland.",
      },
    ],
  },
  "parket-i-laminat": {
    name: "Parquet and laminate flooring",
    headlineText: "per m² for installation, labour only",
    intro:
      "Laminate is faster and cheaper to install than parquet. With old parquet, sanding and varnishing is often worth it instead of replacing it.",
    items: {
      laminat: { label: "Laying laminate (with underlay)" },
      parket: { label: "Laying parquet (glued)" },
      hoblovanje: { label: "Sanding and varnishing parquet (varnish included)" },
      lajsne: { label: "Fitting skirting boards" },
      skidanje: { label: "Removing old flooring" },
    },
    factors: ["How flat the subfloor is.", "Laying pattern (herringbone costs more).", "Number of transitions and thresholds between rooms."],
    faqs: [
      {
        q: "Laminate or parquet?",
        a: "Laminate is cheaper and more scratch-resistant, while parquet lasts for decades and can be renewed by sanding several times.",
      },
    ],
  },
  fasada: {
    name: "Facade and insulation",
    headlineText: "per m² of ETICS facade with materials (5–10 cm EPS)",
    intro:
      "An insulated facade (ETICS) is priced per m² and usually includes polystyrene or mineral wool, mesh, adhesive and the finishing render. Scaffolding is often paid separately.",
    items: {
      demit: { label: "ETICS facade with polystyrene (complete, with materials)" },
      vuna: { label: "Surcharge for mineral wool instead of polystyrene" },
      bavalit: { label: "Finishing render only on an existing facade" },
      skela: { label: "Scaffolding (erection and hire)" },
      spalete: { label: "Finishing window reveals" },
    },
    factors: ["Thickness and type of insulation.", "Building height and scaffolding access.", "Number of windows and corners (reveals)."],
    faqs: [
      {
        q: "How much does an insulated facade save on heating?",
        a: "Depending on the building, usually 20–40% of heating and cooling costs.",
      },
    ],
  },
  "pvc-prozori": {
    name: "PVC windows and doors",
    headlineText: "standard PVC window ~100×140 cm, installation included",
    intro:
      "The price of PVC windows depends on the profile (number of chambers), glazing (double or triple), hardware and shutters. A complete price with installation is usually given.",
    items: {
      prozor: { label: "PVC window ~100×140 cm with installation" },
      balkonska: { label: "Balcony door ~80×220 cm with installation" },
      roletna: { label: "Roller shutter (external, PVC slats)" },
      komarnik: { label: "Insect screen" },
      demontaza: { label: "Removing and disposing of the old window" },
    },
    factors: [
      "Number of profile chambers and type of glass.",
      "Size and opening type (tilt-and-turn costs more than fixed).",
      "Profile colour — wood effect costs more than white.",
    ],
    faqs: [
      {
        q: "How long does PVC window installation take?",
        a: "Manufacturing takes 1–3 weeks, and installing one window takes 1–3 hours.",
      },
    ],
  },
  krov: {
    name: "Roofing work",
    headlineText: "per m² of roof, depending on the type of work",
    intro:
      "Roofing work is priced per m² of roof area. Re-roofing an existing roof is cheaper than a new structure, while metal flashing and gutters are charged separately.",
    items: {
      prepokrivanje: { label: "Re-roofing with tiles — labour" },
      crijep: { label: "Roof tiles (materials)" },
      lim: { label: "Metal roof (panels / trapezoidal sheet) with materials" },
      oluci: { label: "Gutters and downpipes with materials" },
      folija: { label: "Waterproof roofing membrane" },
    },
    factors: ["Roof pitch and complexity.", "Condition of the timber structure.", "Building height and the need for scaffolding."],
    faqs: [
      {
        q: "When is the best time for roof work?",
        a: "From spring to autumn, in dry weather. Emergency leak repairs are done all year round.",
      },
    ],
  },
  "bravarski-radovi": {
    name: "Metalwork (gates, fences, railings)",
    headlineText: "per m² of gate or fence, with materials and painting",
    intro:
      "Metalwork is priced per m² or per running metre, depending on the product. The price depends mostly on the profile (size and thickness), the infill, the protection (paint or powder coating) and automation.",
    items: {
      kapija: { label: "Sliding or swing gate (profile + infill, painted)" },
      ograda: { label: "Fence from steel profiles (painted)" },
      gelender: { label: "Railing for stairs / terrace" },
      nadstresnica: { label: "Metal canopy (without covering)" },
      plastifikacija: { label: "Surcharge for powder coating instead of paint" },
      automatika: { label: "Automation for a sliding gate (with installation)" },
    },
    factors: [
      "Profile size and thickness.",
      "Density and type of infill (profiles, sheet metal, wrought elements).",
      "Painting or powder coating and galvanising.",
    ],
    faqs: [
      {
        q: "Paint or powder coating?",
        a: "Powder coating costs more, but lasts much longer and does not need repainting every few years.",
      },
    ],
  },
  "stolarija-po-mjeri": {
    name: "Custom furniture and joinery",
    headlineText: "per running metre of kitchen (base + wall units), with installation",
    intro:
      "Custom kitchens and wardrobes are usually priced per running metre or per m² of front. The price depends on the material (chipboard, MDF, veneer), hardware and worktop.",
    items: {
      kuhinja: { label: "Custom kitchen (base + wall units)" },
      plakar: { label: "Built-in wardrobe" },
      vrata: { label: "Interior door with frame and installation" },
      ploca: { label: "Worktop (chipboard / compact)" },
    },
    factors: [
      "Front material (chipboard is cheaper than painted MDF).",
      "Quality of hardware (soft-close drawers).",
      "Built-in appliances and complex corners.",
    ],
    faqs: [
      {
        q: "How long does it take to make a custom kitchen?",
        a: "Usually 2–5 weeks from measuring to installation.",
      },
    ],
  },
  "gradjevinski-radovi": {
    name: "Construction work",
    headlineText: "per m², depending on the type of work",
    intro:
      "Construction work (blockwork, plastering, concreting, demolition) is usually priced per m² or m³. Materials are often bought separately, so check whether they are included in the price.",
    items: {
      zidanje: { label: "Blockwork — labour" },
      malter: { label: "Machine plastering with materials" },
      kosuljica: { label: "Cement screed with materials" },
      betonska: { label: "Concrete slab (yard, foundation) with materials" },
      rusenje: { label: "Wall demolition and debris removal" },
    },
    factors: ["Site access for a mixer and truck.", "Quantity — larger jobs are cheaper per m².", "Whether materials are included."],
    faqs: [
      {
        q: "Do I need a permit for construction work?",
        a: "Changes to load-bearing walls and extensions require documentation. Check with the municipality before starting work.",
      },
    ],
  },
  selidbe: {
    name: "Moving services",
    headlineText: "moving a 50–60 m² flat within the same town",
    intro:
      "Moving is charged per hour (van + workers) or as a flat fee for the whole job. Floors without a lift, furniture dismantling and distance increase the price.",
    items: {
      sat: { label: "Van + 2 workers" },
      sprat: { label: "Surcharge per floor without a lift" },
      montaza: { label: "Dismantling and assembling furniture" },
      km: { label: "Transport outside the town" },
    },
    factors: ["Amount of belongings and number of trips.", "Floor and lift.", "Distance between the addresses."],
    faqs: [
      {
        q: "Is packing included?",
        a: "Usually not — boxes, wrapping and packing are agreed separately.",
      },
    ],
  },
  ciscenje: {
    name: "House and flat cleaning",
    headlineText: "per m² for a deep clean",
    intro:
      "A deep clean is usually priced per m², and regular cleaning per hour. Cleaning after renovation costs more because of dust and leftover materials.",
    items: {
      generalno: { label: "Deep clean of a flat" },
      renoviranje: { label: "Post-renovation cleaning" },
      prozori: { label: "Window cleaning (both sides)" },
      sat: { label: "Regular cleaning" },
    },
    factors: [
      "Condition of the property.",
      "Cleaning products and equipment — whether the company brings them.",
      "Holiday apartments between guests are often contracted monthly.",
    ],
    faqs: [
      {
        q: "How long does a deep clean of a flat take?",
        a: "A 50–60 m² flat usually takes 4–7 hours for two people.",
      },
    ],
  },
  "dvoriste-i-basta": {
    name: "Yard and garden",
    headlineText: "for typical upkeep of a small yard",
    intro:
      "Mowing and yard maintenance are charged per visit, per hour or per m². Seasonal maintenance is often contracted monthly.",
    items: {
      kosenje: { label: "Lawn mowing" },
      orezivanje: { label: "Hedge trimming" },
      drvo: { label: "Tree pruning / felling" },
      odvoz: { label: "Green waste removal" },
    },
    factors: ["How overgrown the area is.", "Slope and access.", "Waste removal."],
    faqs: [
      {
        q: "How often should the lawn be mowed?",
        a: "Usually every 7–14 days during the growing season.",
      },
    ],
  },
  "sitni-kucni-poslovi": {
    name: "Small home repairs (handyman)",
    headlineText: "per hour of handyman work for small jobs",
    intro:
      "For small jobs (assembling furniture, mounting shelves, TVs and curtain rails, minor repairs) handymen usually charge per hour or per piece, with a minimum call-out price.",
    items: {
      sat: { label: "Handyman labour" },
      namjestaj: { label: "Furniture assembly (wardrobe, bed, chest of drawers)" },
      tv: { label: "Wall-mounting a TV" },
      karnise: { label: "Mounting a curtain rail / shelf" },
    },
    factors: ["Minimum call-out charge (often 1 hour).", "Wall type (concrete, brick, plasterboard)."],
    faqs: [
      {
        q: "Is the call-out charged?",
        a: "Usually a minimum of one hour is charged, which includes the call-out.",
      },
    ],
  },
};
