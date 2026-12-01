/**
 * 场景 18 · Fahrzeug：BMW CIC Basic 里的 GPS-Empfang und Ortung.
 *
 * 左侧一张卡片由主板俯视图和背面接口局部图组成；右侧是三条部件说明。
 * 引线端点用 0–1 的归一化坐标定义，图片的实际显示框一改，端点跟着走。
 */
import boardPhoto from "../assets/cic-board.webp";
import rearPhoto from "../assets/cic-rear-gps.webp";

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

export const L18 = {
  header: { x: 122, labelY: 62, titleY: 84, ruleY: 184 },
  overview: { x: 800, y: 430, iconSize: 380, labelY: 560 },
  card: { x: 150, y: 200, w: 500, h: 460, cx: 400, cy: 430, mainH: 300, captionH: 80 },
  inset: { x: 16, y: 246, w: 220, h: 134, border: 4 },
  right: { x: 792, w: 680, nameY: 88, subY: 138 },
  paramsLabelY: 196,
  params: { top: 214, row: 56, labelW: 150 },
  parts: { labelY: 400, top: 420, step: 104 },
  caption: { x: 122, y: 746, w: 680 },
  source: { x: 792, y: 842 },
} as const;

/** 主板图上两个手册点位的归一化位置（以主板图片显示框为 0–1）。 */
export const BOARD_POINTS = {
  gpsModule: { x: 0.918, y: 0.075 },
  gyro: { x: 0.918, y: 0.61 },
} as const;

/** 背面局部图中蓝色 GPS 接口的归一化位置（以局部图内容框为 0–1）。 */
export const INSET_POINT = { x: 0.43, y: 0.63 } as const;

export const SPECS: readonly Spec[] = [
  {
    label: "Hardwarekosten gesamt",
    value: "ca. 85–100 US-Dollar",
    qualifier: "Schätzung aus Einzelpreisen für Antenne, Empfänger mit Sensoren und Versorgung",
  },
  {
    label: "Leistungsaufnahme gesamt",
    value: "ca. 0,12–0,16 W",
    qualifier: "Schätzung im laufenden Empfang, einschließlich Spannungswandlung",
  },
  {
    label: "Nutzungsdauer",
    value: "ca. 15 Jahre",
    qualifier: "Auslegungsrichtwert für Kfz-Elektronik",
  },
] as const;

export const PARTS: readonly Part[] = [
  {
    name: "GPS-Antenneneingang",
    detail: "Die Fahrzeugantenne nimmt die Funksignale der Satelliten auf. Ein Koaxialkabel führt sie über diesen Anschluss zum Empfänger.",
  },
  {
    name: "GPS-Empfängermodul",
    detail:
      "Der Empfänger vergleicht die empfangenen Satellitencodes mit lokal erzeugten Codes. Aus den Laufzeitmessungen berechnet er die Fahrzeugposition.",
  },
  {
    name: "Gierratensensor",
    detail:
      "Er misst, wie schnell sich das Auto um seine Hochachse dreht. Zusammen mit der Fahrzeuggeschwindigkeit kann das Navi die Bewegung bei kurzen GPS-Ausfällen abschätzen.",
  },
] as const;

export const CAPTIONS = [
  "Was passiert im Auto?",
  "GPS-Empfang und Ortung.",
  "Geöffnet und von hinten.",
  "Ortungshardware im Vergleich.",
  "Antenne, Empfänger, Sensor.",
  "Die Kette ist vollständig.",
] as const;

export const PHOTO = {
  board: {
    src: boardPhoto,
    alt: "Geöffnete BMW CIC-Basic-Navigationseinheit von oben: Hauptplatine mit GPS-Empfängermodul und Gierratensensor.",
  },
  rear: {
    src: rearPhoto,
    alt: "Rückseite des BMW CIC Basic mit blauem GPS-Antennenanschluss.",
  },
  caption: "BMW CIC Basic · Geöffnete Navigationseinheit und GPS-Anschluss",
  credit: "BMW Service Training",
  creditHref: "https://bmwpost.ru/filez/www.bmwpost.ru_Cic.pdf#page=66",
  rearHref: "https://bmwpost.ru/filez/www.bmwpost.ru_Cic.pdf#page=60",
} as const;

export const SOURCE_ENTRIES: readonly SourceEntry[] = [
  {
    topic: "Hardwarekosten",
    detail:
      "ca. 85–100 US-Dollar: u-blox NEO-M8L-06B (60 US-Dollar, GNSS-Empfänger mit Inertialsensorik) + SparkFun-Antenne inklusive Kabel (16,50 US-Dollar) + ca. 10–20 US-Dollar für Platine, Stecker und Versorgung.",
    links: [
      {
        href: "https://www.digikey.com/en/products/detail/u-blox/NEO-M8L-06B/13907077",
        label: "DigiKey, NEO-M8L-06B",
      },
      {
        href: "https://www.sparkfun.com/gps-gnss-magnetic-mount-antenna-3m-sma.html",
        label: "SparkFun, GPS-Antenne",
      },
    ],
  },
  {
    topic: "Leistungsaufnahme",
    detail:
      "ca. 0,12–0,16 W: 23–29 mA bei 3 V im Continuous-Tracking (ca. 0,07–0,09 W), dazu ca. 10 mA für den Antennenverstärker. Die Summe liegt bei etwa 0,10–0,12 W; mit 75–85 % Wandlungswirkungsgrad auf der Fahrzeugseite ergibt sich die angegebene Spanne.",
    links: [
      {
        href: "https://content.u-blox.com/sites/default/files/NEO-M8L-06B-ADR450_DataSheet_UBX-20058645.pdf#page=18",
        label: "u-blox, Datenblatt S. 18",
      },
      {
        href: "https://mm.digikey.com/Volume0/opasdata/d220001/medias/docus/778/GPS-14986_Web.pdf",
        label: "Antennen-Datenblatt",
      },
    ],
  },
  {
    topic: "Nutzungsdauer",
    detail:
      "ca. 15 Jahre: Auslegungsrichtwert für Kfz-Elektronik. Die tatsächliche Lebensdauer hängt von Temperatur, Vibration und Betriebsbedingungen ab.",
    links: [
      {
        href: "https://www.monolithicpower.com/en/learning/resources/automotive-electronics-reliability-testing-starts-and-ends-with-the-mission-profile",
        label: "MPS, Automotive Reliability",
      },
    ],
  },
  {
    topic: "Fotos und Bauteile",
    detail:
      "BMW Service Training, CIC Basic: PDF S. 60 (gedruckt 56) zeigt die Rückansicht mit GPS-Anschluss 10; PDF S. 66 (gedruckt 62) zeigt die geöffnete Einheit mit GPS-Empfängermodul 3 und Gierratensensor 6.",
    links: [
      {
        href: "https://bmwpost.ru/filez/www.bmwpost.ru_Cic.pdf#page=60",
        label: "CIC, S. 60",
      },
      {
        href: "https://bmwpost.ru/filez/www.bmwpost.ru_Cic.pdf#page=66",
        label: "CIC, S. 66",
      },
    ],
  },
] as const;

export const SOURCE_NOTE =
  "Die Parameter beschreiben einen vergleichbaren Ortungsaufbau. Display, Audio und die übrige CIC-Elektronik sind nicht enthalten.";
