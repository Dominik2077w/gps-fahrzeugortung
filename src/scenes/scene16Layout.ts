/**
 * 场景 16 · Bodensegment：三种地面设施如何配合。
 *
 * 这一场只有两种画面状态：三列总览，以及单个设备的详情。
 * 详情页的每个字段都提前排好位置 —— 逐条出现时不会把整列往下推。
 * 照片来自三个不同的公开来源，图注、署名和许可写在每张卡片的背面。
 */
import monitorPhoto from "../assets/monitorstation.webp";
import controlPhoto from "../assets/kontrollraum.webp";
import uplinkPhoto from "../assets/uplink-radom.webp";

export type DeviceKey = "monitor" | "haupt" | "uplink";

export type Spec = {
  label: "Kosten" | "Nutzungsdauer" | "Elektrische Leistung";
  value: string;
  qualifier: string;
};

export type Source = {
  topic: string;
  detail: string;
  href: string;
  link: string;
};

export type Device = {
  key: DeviceKey;
  index: number;
  name: string;
  role: string;
  facts: readonly [string, string, string];
  specs: readonly [Spec, Spec, Spec];
  photo: {
    src: string;
    alt: string;
    caption: string;
    credit: string;
    creditHref: string;
    license?: string;
    licenseHref?: string;
    position: string;
  };
  sources: readonly Source[];
  sourceNote?: string;
};

/**
 * 版式：1600×900 的舞台。
 * 三个总览图标在 y = 404；详情卡片占左半区，右栏从 x = 842 开始。
 */
export const L16 = {
  header: { x: 122, labelY: 62, titleY: 84, ruleY: 184 },
  overview: {
    cols: [330, 800, 1270],
    iconY: 404,
    iconSize: 190,
    nameY: 528,
    roleY: 563,
    arrowY: 404,
  },
  card: { x: 150, y: 218, w: 500, h: 372, cx: 400, cy: 404 },
  name: { x: 842, y: 112, size: 40 },
  panel: { x: 842, top: 238, w: 620 },
  facts: { top: 238, step: 106 },
  specs: { top: 606, row: 68 },
  caption: { x: 122, y: 690 },
  source: { x: 842, y: 826 },
} as const;

export const CAPTIONS = [
  "Drei Einrichtungen am Boden.",
  "Die Monitorstationen messen.",
  "Berechnen und vorhersagen.",
  "Die Uplink-Antennen laden hoch.",
  "Messen. Berechnen. Hochladen.",
] as const;

export const DEVICES: readonly Device[] = [
  {
    key: "monitor",
    index: 1,
    name: "Monitorstation",
    role: "Messen",
    facts: [
      "Weltweit verteilte Stationen empfangen GPS-Signale aus verschiedenen Blickwinkeln.",
      "Die Koordinaten jeder Empfangsantenne sind präzise vermessen.",
      "Die Stationen leiten ihre Messdaten laufend an die Hauptkontrollstation weiter.",
    ],
    specs: [
      {
        label: "Kosten",
        value: "ca. 27.000 US-Dollar",
        qualifier: "Kostenschätzung für eine zivile GNSS-Referenzstation",
      },
      {
        label: "Nutzungsdauer",
        value: "23 Jahre",
        qualifier: "historisches GPS-Beispiel, Cape Canaveral, 1984–2007",
      },
      {
        label: "Elektrische Leistung",
        value: "ca. 1–20 W",
        qualifier: "Auslegung einer kleinen GNSS-Messstation",
      },
    ],
    photo: {
      src: monitorPhoto,
      alt: "Historische GPS-Monitorstation in Cape Canaveral: eine weiße Radomkugel mit einer kleinen Tür, davor zwei Hinweistafeln.",
      caption: "Historische GPS-Monitorstation · Cape Canaveral",
      credit: "Jud McCranie",
      creditHref: "https://commons.wikimedia.org/wiki/File:GPS_monitor_station.jpg",
      license: "CC BY-SA 3.0",
      licenseHref: "https://creativecommons.org/licenses/by-sa/3.0/",
      position: "50% 56%",
    },
    sources: [
      {
        topic: "Kosten",
        detail:
          "27.000 US-Dollar: Kostenschätzung für den Ausbau einer zivilen GNSS-Referenzstation in Florida, erfasst im Caltrans-Bericht (S. 35).",
        href: "https://dot.ca.gov/-/media/dot-media/programs/research-innovation-system-information/documents/preliminary-investigations/pi-0349-final-file-8-20-25-a11y.pdf#page=35",
        link: "Caltrans-Bericht, S. 35",
      },
      {
        topic: "Nutzungsdauer",
        detail: "1984–2007: belegte Einsatzzeit der historischen GPS-Monitorstation in Cape Canaveral im Fotoarchiv.",
        href: "https://commons.wikimedia.org/wiki/File:GPS_monitor_station.jpg",
        link: "Cape Canaveral, Fotoarchiv",
      },
      {
        topic: "Elektrische Leistung",
        detail: "1–20 W: Designbereich der Stromversorgung einer kleinen GNSS-Messstation nach EarthScope (S. 27).",
        href: "https://www.earthscope.org/app/uploads/2024/10/CSP-Technical-Design_V1.0_2024_09.pdf#page=27",
        link: "EarthScope, Design, S. 27",
      },
    ],
    sourceNote:
      "Die drei Angaben beschreiben unterschiedliche Referenzen: eine Kostenprojektion, ein historisches Gerät und eine Auslegung für kleine Messstationen.",
  },
  {
    key: "haupt",
    index: 2,
    name: "Hauptkontrollstation",
    role: "Berechnen",
    facts: [
      "Sie führt die Messdaten der Monitorstationen zusammen.",
      "Sie schätzt die Satellitenbahnen und die Abweichungen der Satellitenuhren.",
      "Sie erstellt aktualisierte Navigationsdaten und gibt sie an die Uplink-Stationen weiter.",
    ],
    specs: [
      {
        label: "Kosten",
        value: "ca. 16 Mio. €",
        qualifier: "Galileo-Kontrollzentrum als Vergleich, 2006",
      },
      {
        label: "Nutzungsdauer",
        value: "ca. 4–6 Jahre",
        qualifier: "Richtwert für Server- und Netzwerktechnik",
      },
      {
        label: "Elektrische Leistung",
        value: "ca. 5 kW",
        qualifier: "Rechenbeispiel mit zehn Servern, ohne Kühlung",
      },
    ],
    photo: {
      src: controlPhoto,
      alt: "Weitwinkelaufnahme der GPS-Hauptkontrollstation in Schriever mit mehreren Reihen besetzter Arbeitsplätze.",
      caption: "GPS-Kontrollraum · Schriever, Colorado",
      credit: "U.S. Air Force / William Tracy",
      creditHref: "https://nara.getarchive.net/media/the-2nd-space-operations-squadron-operations-floor-650e88",
      license: "Public Domain",
      licenseHref: "https://nara.getarchive.net/media/the-2nd-space-operations-squadron-operations-floor-650e88",
      position: "50% 50%",
    },
    sources: [
      {
        topic: "Kosten",
        detail: "16 Mio. €: Investition in das Galileo-Kontrollzentrum in Oberpfaffenhofen, veröffentlicht vom DLR im Jahr 2006.",
        href: "https://www.dlr.de/en/latest/news/2006/20061108_control-centre-for-europe-s-galileo-satellite-navigation-system-established-at-dlr-oberpfaffenhofen_5745/@@download/file",
        link: "DLR, Investitionsmeldung 2006",
      },
      {
        topic: "Nutzungsdauer",
        detail: "4–6 Jahre: Richtwert für die erwartete Nutzungsdauer von Servern und Netzwerktechnik nach Microsoft.",
        href: "https://www.microsoft.com/investor/reports/ar22/",
        link: "Microsoft, Annual Report 2022",
      },
      {
        topic: "Elektrische Leistung",
        detail: "ca. 5 kW: Rechenbeispiel mit zehn Servern; Referenz sind rund 461 W pro Server bei halber Last nach SPEC.",
        href: "https://www.spec.org/power_ssj2008/results/res2026q2/power_ssj2008-20260406-01564.html",
        link: "SPEC, Leistungsmessung",
      },
    ],
    sourceNote:
      "Die Kosten beziehen sich auf ein anderes Satellitensystem. Nutzungsdauer und Leistung sind typische Rechenwerte für die Rechentechnik, nicht für das ganze Gebäude.",
  },
  {
    key: "uplink",
    index: 3,
    name: "Uplink-Antenne",
    role: "Hochladen",
    facts: [
      "Die Uplink-Station erhält Navigationsdaten und Befehle von der Hauptkontrollstation.",
      "Die Antenne sendet im S-Band und empfängt Telemetrie von den Satelliten.",
      "Bei Funkkontakt lädt sie die neuen Daten hoch. Der Satellit sendet sie anschließend im GPS-Signal aus.",
    ],
    specs: [
      {
        label: "Kosten",
        value: "ca. 6 Mio. €",
        qualifier: "ESA-Vergleichsprojekt mit Antenne und Stationsumbau, 2016",
      },
      {
        label: "Nutzungsdauer",
        value: "rund 14 Jahre",
        qualifier: "GPS-Antenne AN/TRC-202, vom Abnahmetest bis zum Ausmusterungsbeschluss",
      },
      {
        label: "Elektrische Leistung",
        value: "ca. 5–20 kW",
        qualifier: "vergleichbare S-Band-Station, einschließlich Antrieb und Klimatisierung",
      },
    ],
    photo: {
      src: uplinkPhoto,
      alt: "Weiße kuppelförmige GPS-Bodenantenne unter einem Radom auf einem Betonsockel.",
      caption: "GPS-Bodenantenne unter einem Radom",
      credit: "GPS.gov / U.S. Air Force",
      creditHref: "https://archive.gps.gov/multimedia/presentations/2012/02/APEC/eisenstadt-1.pdf#page=19",
      position: "50% 48%",
    },
    sources: [
      {
        topic: "Kosten",
        detail:
          "6 Mio. €: öffentliche Summe für das ESA-Projekt New Norcia, inklusive Antenne, Infrastruktur und Umbau des bestehenden Standorts (2016).",
        href: "https://www.esa.int/Enabling_Support/Operations/ESA_Ground_Stations/New_antenna_ready_for_business",
        link: "ESA, New Norcia",
      },
      {
        topic: "Nutzungsdauer",
        detail:
          "AN/TRC-202: Abnahmetest 1992 bis zum Ausmusterungsbeschluss 2006; die historische Antenne ist nicht die abgebildete GPS-Bodenantenne.",
        href: "https://ccspacemuseum.org/artifacts/gps-transportable-ground-antenna/",
        link: "Cape Canaveral Space Museum, AN/TRC-202",
      },
      {
        topic: "Elektrische Leistung",
        detail: "5–20 kW: Designreferenz einer vergleichbaren S-Band-Station, einschließlich Antrieb und Klimatisierung.",
        href: "https://www.satellize.com/our-offerings/space-stack/components/s-band-ttc-station/",
        link: "Satellize, S-Band-Station",
      },
    ],
    sourceNote:
      "Das Museum nennt für die AN/TRC-202 zusätzlich 2,1 kW Sendeleistung. Das ist die Radiofrequenz-Leistung (RF), nicht die elektrische Leistungsaufnahme der Station.",
  },
] as const;
