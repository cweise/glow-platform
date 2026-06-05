export const ROUTES = {
  PHYSICIAN_LOGIN: "/physician/login",
  PHYSICIAN_DASHBOARD: "/physician",
  PHYSICIAN_CASES: "/physician/cases",
  PATIENT_DASHBOARD: "/",
  PATIENT_LOGIN: "/login",
  PATIENT_FORM: "/form",
  PATIENT_CASES: "/cases",
}

export const AUTH_ROLES = {
  physician: "physician",
  assistant: "assistant",
}

export const ANAMNESIS = {
  step1: {
    cosmeticProductsWithConsultation: "Kosmetikprodukte mit Beratung",
    cosmeticSkinStructureImprovement:
      "Kosmetische Hautstrukturverbesserung (z.B. HydraFacial, Aerojet, Microneedling, Clear and brilliant Laser, HydraBrilliant Laser)",
    skinStructureImprovementAndTherapy:
      "Hautstrukturverbesserung und Therapie oberflächlicher Falten (z.B. Radiofrequenz-Mikroneedling Potenza, Fraktionierter CO2 Laser)",
    ablativeLaser:
      "Ablative Laser / CO2 oder Erbium zur Entfernung von Alterswarzen oder ähnlichem",
    laserForSkinImprovement:
      "Laser zur Verbesserung des Hautbildes / Entfernung von Rötungen, Pigmentflecken",
    injectableBio:
      "Injektionsbehandlung mit Biostimulator (z.B. Sculptra®, HArmonyCa™)",
    injectableBotox: "Behandlung kleiner Falten mit Botox",
    injectableHyaluron: "Injektionsbehandlung mit Hyaluronfillern",
    skinRefreshment: "Hauterfrischung mit Polynukleotiden (PolyPhil) oder PRP",
    eyelidTightening: "Lidstraffung",
    lipolysisDoubleChin: "Lipolyse bei Hängebäckchen/Doppelkinn",
    lipolysisContouring: "Konturierung von Bauch/Hüfte mittels Lipolyse",
  },
  step3: {
    rheuma: "Rheuma",
    autoimmuneDiseases: "Autoimmune Erkrankungen",
    pregnancyOrBreastfeeding: "Schwangerschaft / Stillzeit",
    thyroidDiseases: "Schilddrüsenerkrankungen",
    coagulationDisorders: "Gerinnungsstörungen",
    diabetes: "Diabetes",
    bloodThinning: "Einnahme von blutverdünnenden Medikamenten",
    allergies: "Allergien (z.B Wespengift, Sojaprotein)",
  },
}
