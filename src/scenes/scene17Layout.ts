/**
 * 场景 17 · Weltraumsegment：GPS III SV01 „Vespucci“.
 *
 * 这一场只讲一颗卫星：总览 → 移到详情 → 翻到实拍 → 参数 → 五个部件。
 * 右侧每一行都提前占好高度，部件逐条出现时整列不会跳。
 */
import gpsIiiPhoto from "../assets/gps-iii-reinraum.webp";

export type Spec = {
  label: string;
  value: string;
  qualifier: string;
};

export type Part = {
  name: string;
  detail: string;
};

export type SourceLink = {
  href: string;
  label: string;
};

export type SourceEntry = {
  topic: string;
  detail: string;
  links: readonly SourceLink[];
};

export type Photo = {
  src: string;
  alt: string;
  caption: string;
  credit: string;
  creditHref: string;
};

/**
 * 1600×900 舞台。
 * 卫星图标在舞台正中 (800, 430)；详情卡片在左半区，右栏从 x = 792 开始。
 */
export const L17 = {
  header: { x: 122, labelY: 62, titleY: 84, ruleY: 184 },
  overview: { x: 800, y: 430, iconSize: 340, labelY: 560 },
  card: { x: 150, y: 200, w: 500, h: 488, cx: 400, cy: 444 },
  right: { x: 792, w: 680, nameY: 88, modelY: 138, metaY: 166 },
  params: { top: 200, row: 57, labelW: 150 },
  parts: { labelY: 386, top: 406, step: 82 },
  caption: { x: 122, y: 746, w: 680 },
  source: { x: 792, y: 842 },
} as const;

export const SAT = {
  name: "GPS-Satellit",
  model: "GPS III SV01 „Vespucci“",
  meta: "Erster GPS-III-Satellit · Start 23. Dezember 2018",
  specs: [
    {
      label: "Beschaffungskosten",
      value: "ca. 270 Mio. US-Dollar",
      qualifier: "Geschätzter Durchschnitt für acht GPS-III-Seriensatelliten, Bericht von 2018",
    },
    {
      label: "Startkosten",
      value: "89,4 Mio. US-Dollar",
      qualifier: "Falcon-9-Start von SV01, Dezember 2018",
    },
    {
      label: "Ausgelegte Lebensdauer",
      value: "15 Jahre",
      qualifier: "GPS III, Designvorgabe",
    },
  ] as readonly Spec[],
  parts: [
    {
      name: "S-Band-Antenne",
      detail: "Über eine Funkverbindung im S-Band empfängt sie Navigationsdaten und Befehle vom Boden und sendet Zustandsdaten zurück.",
    },
    {
      name: "Rubidium-Atomuhr",
      detail: "Die Resonanz von Rubidiumatomen stabilisiert einen Quarzoszillator. So hat das Navigationssignal eine präzise Zeitbasis.",
    },
    {
      name: "Navigationsprozessor (MDU)",
      detail:
        "Er erzeugt aus dem Uhrentakt den Messcode und kombiniert ihn mit der Navigationsnachricht. Der Empfänger kann damit die Signallaufzeit bestimmen und Bahndaten auslesen.",
    },
    {
      name: "L-Band-Sendeantenne",
      detail:
        "Mehrere Antennenelemente strahlen das Navigationssignal zur Erde ab. Dort kann es zum Beispiel die Antenne im Auto empfangen.",
    },
    {
      name: "Solarzellenflügel",
      detail: "Solarzellen wandeln Sonnenlicht in Strom um und versorgen damit die Bordelektronik.",
    },
  ] as readonly Part[],
  photo: {
    src: gpsIiiPhoto,
    alt: "Ein GPS-III-Satellit und ein großflächiger Solarzellenflügel im Reinraum.",
    caption: "GPS-III-Satellit mit Solarzellenflügel im Reinraum",
    credit: "U.S. Space Force · GPS-Programmübersicht, S. 4",
    creditHref: "https://www.gps.gov/sites/default/files/2025-06/CGSICMeetings_Menschner_Sept2023.pdf#page=4",
  } satisfies Photo,
} as const;

export const CAPTIONS = [
  "Ein Satellit dazwischen.",
  "GPS III SV01 „Vespucci“.",
  "Das ist die Hardware.",
  "Die Zahlen sind Vergleichswerte.",
  "Vom S-Band zum L-Band.",
  "Das Signal ist unterwegs.",
] as const;

export const SOURCE_ENTRIES: readonly SourceEntry[] = [
  {
    topic: "Beschaffungskosten",
    detail:
      "ca. 270 Mio. US-Dollar: geschätzter Durchschnittspreis für acht GPS-III-Seriensatelliten im Selected Acquisition Report 2018 (Unit Cost). Ein separat belastbarer Einzelpreis für SV01 ist nicht öffentlich.",
    links: [
      {
        href: "https://www.esd.whs.mil/Portals/54/Documents/FOID/Reading%20Room/Selected_Acquisition_Reports/FY_2018_SARS/19-F-1098_DOC_35_GPS_III_SAR_Dec_2018.pdf#page=9",
        label: "SAR 2018, Unit Cost",
      },
    ],
  },
  {
    topic: "Startkosten",
    detail:
      "89,4 Mio. US-Dollar: tatsächliche Startkosten der Falcon-9-Mission von SV01 im Dezember 2018 nach RAND (S. 147). Der ursprüngliche Auftrag von 2016 lag bei 82,7 Mio. US-Dollar.",
    links: [
      {
        href: "https://www.rand.org/content/dam/rand/pubs/research_reports/RRA1500/RRA1524-2/RAND_RRA1524-2.pdf#page=147",
        label: "RAND, S. 147",
      },
      {
        href: "https://www.war.gov/News/Contracts/Contract/Article/744434/contracts-for-apr-27-2016/",
        label: "Ursprüngliche Vergabe 2016",
      },
    ],
  },
  {
    topic: "Ausgelegte Lebensdauer",
    detail: "15 Jahre: Designvorgabe für die GPS-III-Serie. Die tatsächliche Einsatzdauer von SV01 ist damit nicht garantiert.",
    links: [
      {
        href: "https://web.stanford.edu/group/scpnt/pnt/PNT21/presentation_files/Day1-3-Ladwig.pdf#page=5",
        label: "GPS III, PNT 2021, S. 5",
      },
      {
        href: "https://insidegnss.com/wp-content/uploads/2018/01/sepoct11-Marquis.pdf#page=5",
        label: "Inside GNSS, GPS III",
      },
    ],
  },
  {
    topic: "Bauteile",
    detail:
      "S-Band-Antenne, Rubidium-Atomuhren, Navigationsprozessor (MDU), L-Band-Sendeantenne und Solarzellenflügel: GPS-III-Subsysteme und USNO-Referenz zur Zeitübertragung.",
    links: [
      {
        href: "https://insidegnss.com/wp-content/uploads/2018/01/sepoct11-Marquis.pdf#page=5",
        label: "Inside GNSS, Subsysteme",
      },
      {
        href: "https://www.cnmoc.usff.navy.mil/Our-Commands/United-States-Naval-Observatory/Precise-Time-Department/Global-Positioning-System/USNO-GPS-Time-Transfer/",
        label: "USNO, GPS-Zeit",
      },
    ],
  },
  {
    topic: "Vespucci",
    detail:
      "Start am 23. Dezember 2018 mit einer Falcon 9; SV01 ist der erste GPS-III-Satellit. Untersuchungen zur Signalqualität im Orbit begleiten die Mission.",
    links: [
      {
        href: "https://www.af.mil/News/Features/Article/1722633/first-gps-iii-satellite-successfully-launched/",
        label: "U.S. Air Force, Startmeldung",
      },
      {
        href: "https://elib.dlr.de/134969/1/1-s2.0-S0273117720301988-main%5B1%5D.pdf",
        label: "DLR, Vespucci-Studie",
      },
    ],
  },
] as const;

export const SOURCE_NOTE =
  "Die Kostenangaben sind Serien- bzw. Missionskosten. Sie sind keine vollständige Einzelstückrechnung des Satelliten.";
