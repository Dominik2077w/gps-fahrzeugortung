/**
 * 片尾 · 左半区的地球与汽车；右半区的来源、制作署名与致谢。
 *
 * 右栏只显示“机构/作者 · 资料简称”。原始链接仍保存在
 * scene16Layout.ts、scene17Layout.ts、scene18Layout.ts 的 Quellen 数据里。
 */

export const L19 = {
  /** 正中央的竖细线，也是右栏字幕窗口的左边界。 */
  dividerX: 800,
  sun: { x: 118, y: 104, radius: 19 },
  satellite: { x: 692, y: 104, scale: 1.2 },
  earth: { x: 400, y: 375, radius: 198 },
  credits: {
    window: { x: 800, y: 0, width: 800, height: 900 },
    x: 866,
    width: 636,
    signatureGap: 44,
    titleSize: 27,
    groupSize: 10.5,
    entrySize: 14.2,
  },
} as const;

/** 45 秒转一圈；负角度 = 屏幕上的逆时针。 */
export const EARTH_TURN_SECONDS = 45;

/** 20 秒绕地球一圈；与开场是同一辆车。 */
export const CAR_ORBIT_SECONDS = 20;

/** 字幕每秒移动的舞台像素数。 */
export const CREDIT_SPEED = 30;

export const CREDIT_GROUPS = [
  {
    title: "Bodensegment",
    entries: [
      "Caltrans · GNSS-Referenzstationen",
      "EarthScope · Technischer Stationsentwurf",
      "DLR · Galileo-Kontrollzentrum Oberpfaffenhofen",
      "Microsoft · Annual Report 2022",
      "SPEC · Server-Leistungsmessung",
      "ESA · Bodenstation New Norcia",
      "Cape Canaveral Space Force Museum · AN/TRC-202",
      "Satellize · S-Band-Bodenstationen",
      "Jud McCranie · Foto der GPS-Monitorstation · CC BY-SA 3.0",
      "U.S. Air Force / William Tracy · Foto des GPS-Kontrollraums",
      "GPS.gov / U.S. Air Force · Foto der GPS-Bodenantenne",
    ],
  },
  {
    title: "Weltraumsegment",
    entries: [
      "U.S. Department of Defense · GPS III Selected Acquisition Report 2018",
      "RAND · Startkosten der GPS-III-Mission",
      "U.S. Department of Defense · Startauftrag an SpaceX, 2016",
      "Lockheed Martin / Stanford PNT Symposium · GPS III, Designlebensdauer",
      "Inside GNSS · GPS-III-Subsysteme",
      "U.S. Naval Observatory · GPS-Zeitübertragung",
      "U.S. Air Force · Startmeldung zu GPS III SV01",
      "DLR · Vespucci-Studie",
      "U.S. Space Force · Foto eines GPS-III-Satelliten",
    ],
  },
  {
    title: "Fahrzeug",
    entries: [
      "DigiKey · Preis des GNSS-Empfängermoduls",
      "SparkFun · Preis der GPS-Antenne",
      "u-blox · Datenblatt NEO-M8L-06B",
      "SparkFun · Datenblatt der GPS-Antenne",
      "Monolithic Power Systems · Zuverlässigkeit von Kfz-Elektronik",
      "BMW Service Training · CIC Basic, Fotos und Bauteile",
    ],
  },
] as const;

/** 11 + 9 + 6 = 26。分组标题不计入条数。 */
export const CREDIT_ENTRY_COUNT = CREDIT_GROUPS.reduce((n, group) => n + group.entries.length, 0);
