"use client";

import * as React from "react";

export type IconName =
  | "inicio"
  | "relatorio"
  | "missoes"
  | "loja"
  | "perfil"
  | "alerta"
  | "xp"
  | "cadeado"
  | "check"
  | "seta"
  | "lupa"
  | "foco"
  | "patente"
  | "produtos"
  | "censura";

export interface NavItem {
  id: string;
  icon: IconName;
  label: string;
  dot?: boolean;
  badge?: number;
}

const ICONS: Record<IconName, string> = {
  inicio: '<path d="M3 11 12 4l9 7v9h-6v-6H9v6H3z"/>',
  relatorio: '<path d="M3 5h6l2 2h10v13H3z"/><path d="M7 12h10M7 16h6"/>',
  missoes:
    '<circle cx="12" cy="12" r="7"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5"/><path d="M12 11.5v1"/>',
  loja: '<path d="M3 8h18v12H3z"/><path d="M9 8V4h6v4M3 13h18"/><path d="M11 13v2h2v-2"/>',
  perfil: '<path d="M4 3h16v18H4z"/><circle cx="12" cy="10" r="3"/><path d="M8 17h8"/>',
  alerta: '<path d="M6 17v-6a6 6 0 0 1 12 0v6l2 2H4z"/><path d="M10 22h4"/>',
  xp: '<path d="M13 2 4 14h7l-1 8 10-13h-7z"/>',
  cadeado: '<path d="M5 11h14v10H5z"/><path d="M8 11V7a4 4 0 0 1 8 0v4M12 15v2"/>',
  check: '<path d="m4 12 6 6L20 6"/>',
  seta: '<path d="M4 12h16M14 6l6 6-6 6"/>',
  lupa: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5.5 5.5"/>',
  foco: '<path d="M3 8V3h5M16 3h5v5M21 16v5h-5M8 21H3v-5"/><path d="M12 10v4M10 12h4"/>',
  patente: '<path d="m6 7 6-4 6 4M6 13l6-4 6 4M6 19l6-4 6 4"/>',
  produtos: '<path d="M3 7 12 3l9 4v10l-9 4-9-4z"/><path d="m3 7 9 4 9-4M12 11v10"/>',
  censura: '<path d="M3 6h18v4H3zM3 14h11v4H3z"/><path d="M17 14h4v4h-4z"/>',
};

export const iconNames = Object.keys(ICONS) as IconName[];

const LOGO_D =
  "M1130.5 1527.4C1117.6 1524.3 1068.0 1512.8 986.0 1494.0C950.0 1485.7 902.3 1474.6 880.0 1469.4C857.7 1464.2 819.9 1455.4 796.0 1449.9C728.1 1434.1 663.9 1419.0 659.9 1418.0L656.2 1417.0L655.2 1410.7C654.6 1407.3 650.7 1383.3 646.5 1357.5C636.7 1297.1 598.3 1065.2 597.0 1058.1C595.7 1051.3 595.7 1049.0 597.0 1049.0C597.5 1049.0 617.8 1058.7 642.1 1070.5C666.4 1082.3 686.9 1092.0 687.6 1092.0L689.0 1092.0L689.0 952.6L689.0 813.2L687.8 812.3C687.1 811.8 677.5 808.8 666.5 805.7C655.5 802.6 626.9 794.4 603.0 787.5C537.4 768.6 376.8 722.8 357.5 717.5C348.1 715.0 340.1 712.4 339.5 711.9L338.6 711.0L353.0 711.0C361.0 710.9 439.0 710.9 526.5 711.0C616.2 711.0 686.1 710.6 686.9 710.1C688.7 708.9 689.1 707.3 704.9 627.5C724.2 531.0 726.1 521.7 727.2 520.2L728.2 519.0L930.4 519.2L1132.5 519.5L1134.3 523.0C1135.3 524.9 1144.6 544.5 1155.1 566.5C1165.6 588.5 1181.5 621.8 1190.5 640.5C1199.5 659.2 1211.3 684.0 1216.8 695.5C1244.0 752.6 1254.1 773.6 1255.3 774.7C1255.9 775.3 1264.8 778.2 1275.0 781.0C1290.0 785.2 1372.1 808.5 1423.0 823.1C1503.6 846.2 1620.0 879.5 1636.0 884.0C1669.3 893.4 1699.1 902.0 1704.5 903.7L1709.5 905.3L1707.5 906.1C1706.4 906.5 1618.8 906.9 1512.8 906.9C1406.8 907.0 1319.9 907.3 1319.6 907.8C1319.4 908.2 1323.6 917.8 1329.0 929.0C1363.9 1002.1 1376.0 1028.1 1375.5 1029.0L1374.9 1030.0L1255.4 1030.0C1189.7 1030.0 1136.0 1030.3 1136.0 1030.6C1136.0 1030.9 1141.3 1036.7 1147.8 1043.4C1154.2 1050.2 1174.3 1071.2 1192.4 1090.1C1210.6 1109.0 1229.4 1128.6 1234.3 1133.7C1239.2 1138.8 1242.9 1143.4 1242.5 1144.0L1241.9 1145.0L1171.1 1145.0L1100.3 1145.0L1087.9 1137.2C1081.1 1132.9 1070.4 1126.1 1064.1 1122.1L1052.8 1114.9L1029.6 1127.3C1016.9 1134.2 1004.2 1140.9 1001.3 1142.4L996.1 1145.0L898.5 1145.0C844.9 1145.0 801.0 1145.4 801.0 1145.8C801.0 1146.3 810.3 1151.2 821.8 1156.7C908.9 1199.1 964.0 1225.7 1017.9 1251.6C1089.3 1285.8 1113.1 1297.5 1113.3 1298.5C1113.6 1299.8 1060.5 1320.7 979.0 1351.6C965.0 1356.9 953.0 1361.7 952.5 1362.2L951.5 1363.3L970.5 1362.6C991.6 1361.9 1132.1 1355.6 1161.0 1354.0C1171.2 1353.5 1188.8 1352.8 1200.2 1352.4L1221.0 1351.7L1221.0 1352.6C1221.0 1353.6 1216.0 1365.1 1195.5 1411.5C1178.5 1449.8 1157.9 1496.7 1150.5 1514.0C1147.3 1521.4 1144.2 1528.1 1143.7 1528.8C1142.5 1530.3 1142.7 1530.3 1130.5 1527.4ZM1375.0 1516.7C1375.0 1516.0 1382.8 1507.1 1392.4 1496.9L1409.8 1478.3L1415.1 1476.8C1436.5 1470.7 1459.0 1463.4 1459.0 1462.5C1459.0 1461.9 1452.8 1457.2 1445.2 1452.0C1420.4 1435.1 1409.0 1426.9 1409.0 1425.9C1409.0 1423.5 1414.4 1412.0 1415.5 1412.0C1416.2 1412.0 1427.3 1414.2 1440.2 1416.9C1453.0 1419.5 1465.1 1422.0 1467.0 1422.4L1470.4 1423.0L1469.4 1422.0C1468.6 1421.2 1429.1 1403.7 1406.2 1394.0C1405.0 1393.5 1403.7 1392.4 1403.4 1391.7C1402.8 1390.0 1412.9 1364.0 1414.5 1363.4C1415.6 1362.9 1433.3 1367.0 1484.7 1379.6C1494.7 1382.0 1503.2 1384.0 1503.5 1384.0C1505.4 1384.0 1501.5 1381.4 1487.8 1373.2L1472.5 1364.1L1439.0 1354.0C1420.6 1348.4 1405.1 1343.5 1404.6 1343.0C1403.7 1342.1 1413.5 1317.7 1415.4 1316.1L1416.6 1315.1L1452.0 1318.1L1487.5 1321.1L1499.0 1326.6C1505.3 1329.7 1517.2 1335.8 1525.3 1340.2C1533.5 1344.6 1540.4 1347.9 1540.7 1347.6C1541.0 1347.3 1537.0 1341.3 1531.8 1334.3C1522.8 1322.1 1489.2 1275.8 1482.0 1265.8L1478.7 1261.0L1481.5 1253.8C1485.9 1242.5 1490.8 1232.0 1491.7 1232.0C1492.1 1232.0 1500.6 1239.1 1510.5 1247.6C1520.4 1256.2 1539.1 1272.3 1552.0 1283.4C1580.6 1308.1 1593.4 1319.7 1593.8 1321.5C1594.0 1322.2 1588.0 1332.8 1580.6 1345.1L1567.0 1367.4L1567.0 1385.7L1567.0 1404.0L1555.7 1412.3L1544.4 1420.7L1540.5 1435.0L1536.5 1449.3L1533.0 1452.6C1531.1 1454.3 1523.4 1460.9 1515.9 1467.1C1508.5 1473.4 1498.3 1481.9 1493.4 1486.0C1488.5 1490.1 1483.8 1494.1 1482.9 1494.7C1482.1 1495.4 1461.8 1500.0 1437.9 1505.0C1414.1 1510.0 1390.3 1514.9 1385.3 1516.0C1374.3 1518.4 1375.0 1518.3 1375.0 1516.7ZM1250.5 1461.6L1247.5 1460.3L1239.8 1449.3L1232.1 1438.4L1231.2 1434.3C1229.8 1428.1 1231.2 1422.7 1238.6 1406.3C1242.2 1398.2 1249.1 1382.5 1254.0 1371.5C1258.8 1360.5 1273.4 1327.4 1286.5 1298.0C1299.6 1268.6 1316.9 1229.4 1325.0 1211.0C1333.1 1192.6 1347.2 1160.6 1356.2 1140.0C1382.0 1081.3 1383.5 1078.9 1395.0 1073.2L1400.5 1070.5L1496.0 1070.2C1548.5 1070.0 1593.8 1070.2 1596.7 1070.5C1599.6 1070.9 1603.4 1072.1 1605.2 1073.3C1609.1 1076.0 1622.3 1091.9 1625.2 1097.4L1627.2 1101.3L1626.7 1104.4C1626.4 1106.1 1621.2 1118.8 1615.0 1132.5C1594.9 1177.2 1574.0 1224.1 1564.8 1244.8L1555.8 1265.0L1554.1 1265.0C1553.2 1264.9 1543.5 1257.0 1532.5 1247.4C1501.4 1220.1 1486.2 1207.0 1485.5 1207.0C1484.7 1207.0 1481.0 1215.4 1470.6 1240.9L1461.8 1262.3L1466.7 1269.1C1469.3 1272.8 1476.2 1282.5 1481.9 1290.5C1487.7 1298.7 1491.9 1305.5 1491.4 1306.0C1490.9 1306.5 1475.4 1305.3 1457.0 1303.5C1438.6 1301.6 1419.4 1299.8 1414.4 1299.4L1405.4 1298.8L1399.8 1312.1C1390.9 1333.2 1384.9 1349.3 1385.4 1350.5C1385.6 1351.2 1388.8 1353.0 1392.4 1354.5C1396.0 1356.0 1399.0 1357.9 1399.0 1358.6C1399.0 1359.4 1397.6 1363.4 1395.9 1367.7C1390.3 1381.9 1385.0 1396.7 1385.0 1398.4L1385.0 1400.0L1391.4 1402.9C1394.9 1404.5 1398.0 1406.2 1398.3 1406.7C1398.7 1407.3 1396.9 1412.7 1394.5 1418.8C1392.0 1425.0 1390.0 1430.4 1390.0 1430.9C1390.0 1431.5 1397.9 1437.2 1407.5 1443.7L1425.0 1455.5L1424.8 1457.0C1424.6 1457.8 1422.0 1459.4 1419.0 1460.5L1413.5 1462.5L1333.5 1462.7L1253.5 1462.9L1250.5 1461.6ZM1267.7 1413.7C1273.9 1399.8 1283.0 1379.5 1287.8 1368.5C1299.1 1343.1 1311.3 1316.0 1325.0 1285.5C1341.2 1249.7 1368.8 1187.9 1381.5 1159.0C1387.7 1145.0 1395.0 1128.7 1397.8 1122.8L1402.8 1112.1L1407.7 1107.2C1410.3 1104.6 1414.8 1101.3 1417.5 1100.0L1422.5 1097.5L1513.2 1097.2C1563.2 1097.1 1604.0 1096.6 1604.0 1096.3C1604.0 1095.9 1601.9 1093.4 1599.3 1090.8L1594.6 1086.0L1502.6 1086.0L1410.6 1086.0L1406.4 1088.1C1400.4 1091.0 1394.2 1097.3 1391.5 1103.3C1390.2 1106.2 1381.2 1126.5 1371.5 1148.5C1361.8 1170.5 1347.1 1203.6 1339.0 1222.0C1330.8 1240.4 1320.1 1264.7 1315.2 1276.0C1310.2 1287.3 1297.7 1315.6 1287.4 1339.0C1252.1 1419.2 1249.0 1426.4 1249.0 1429.0C1249.0 1431.9 1253.5 1439.0 1255.3 1439.0C1256.0 1439.0 1261.6 1427.6 1267.7 1413.7ZM1434.8 1147.8L1439.4 1146.7L1443.6 1142.4L1447.9 1138.2L1449.0 1134.0L1450.1 1129.9L1449.0 1126.5C1448.4 1124.7 1446.8 1122.5 1445.5 1121.6C1440.3 1118.2 1429.6 1120.5 1424.3 1126.2C1421.7 1128.9 1419.0 1135.0 1419.0 1138.0C1419.0 1141.6 1422.0 1146.1 1425.3 1147.5C1429.3 1149.3 1429.1 1149.2 1434.8 1147.8ZM1478.5 1138.5L1481.0 1136.1L1481.0 1132.7C1481.0 1130.9 1480.5 1128.9 1479.8 1128.2C1479.1 1127.5 1477.1 1127.0 1475.3 1127.0L1471.9 1127.0L1469.5 1129.5C1464.9 1134.0 1467.2 1141.0 1473.2 1141.0L1476.1 1141.0L1478.5 1138.5ZM1151.6 1083.2C1151.3 1082.7 1143.0 1077.2 1133.0 1070.9C1123.1 1064.6 1104.1 1052.6 1090.8 1044.2C1077.6 1035.8 1065.4 1028.2 1063.7 1027.4L1060.8 1025.8L1059.5 1027.2C1056.9 1029.9 1050.7 1043.1 1051.6 1043.9C1052.1 1044.4 1072.1 1052.6 1096.0 1062.3C1152.1 1084.8 1152.8 1085.1 1151.6 1083.2ZM944.6 1074.6C956.7 1070.0 977.5 1061.8 991.0 1056.5C1004.5 1051.2 1016.7 1046.4 1018.2 1045.8C1019.8 1045.3 1021.0 1044.2 1021.0 1043.4C1021.0 1040.9 1012.9 1027.0 1011.4 1027.0C1009.7 1027.0 929.2 1076.3 922.5 1081.4C918.8 1084.2 922.6 1083.1 944.6 1074.6ZM904.0 980.5C956.4 972.5 995.7 949.1 1006.0 919.7C1007.0 916.9 1008.0 912.9 1008.2 911.0L1008.5 907.5L928.4 907.2L848.4 907.0L847.2 913.2C844.7 926.4 837.3 936.3 825.4 942.1L818.5 945.5L807.0 945.5L795.5 945.5L790.0 942.8C778.4 937.1 771.5 928.3 768.1 915.0L766.2 907.5L747.6 907.2L729.0 907.0L729.0 909.7C729.1 918.6 738.7 935.9 748.8 945.1C769.6 964.1 800.5 976.4 840.4 981.5L851.5 982.9L872.5 982.5C884.6 982.3 897.9 981.5 904.0 980.5ZM1204.5 963.5C1231.1 959.3 1254.0 951.2 1271.2 939.7C1282.6 932.1 1294.0 917.0 1294.0 909.6L1294.0 907.0L1231.3 907.2L1168.7 907.5L1167.4 913.8C1164.2 929.7 1154.7 940.1 1139.5 944.5L1133.6 946.3L1125.4 945.7L1117.3 945.2L1110.8 942.1C1099.2 936.6 1092.5 928.1 1089.1 914.9L1087.2 907.5L1068.6 907.2L1050.0 907.0L1050.0 909.2C1050.0 910.5 1051.4 914.4 1053.1 918.0L1056.1 924.4L1063.8 932.0L1071.5 939.5L1081.6 944.7C1100.7 954.7 1122.3 961.3 1143.5 963.9C1148.5 964.5 1153.8 965.2 1155.5 965.4C1161.8 966.3 1194.9 965.0 1204.5 963.5ZM1239.5 772.1C1238.9 771.6 1230.0 768.7 1219.5 765.7C1209.0 762.7 1176.3 753.2 1146.6 744.6C1117.0 736.0 1080.6 725.6 1065.6 721.4C1050.7 717.3 1023.0 709.4 1004.0 704.0C973.1 695.2 927.1 682.1 802.5 646.9C781.0 640.8 756.5 633.9 747.9 631.4C739.3 629.0 731.4 627.0 730.3 627.0L728.3 627.0L725.2 642.2C718.6 674.2 713.0 704.3 712.7 708.8L712.5 713.5L719.5 714.2C746.8 717.2 833.2 726.9 865.5 730.6C942.0 739.4 1001.3 746.2 1057.5 752.5C1149.5 762.8 1229.4 772.0 1231.0 772.4C1231.8 772.6 1234.3 772.8 1236.5 772.9L1240.4 773.0L1239.5 772.1Z";

function cx(...args: (string | false | null | undefined)[]) {
  return args.filter(Boolean).join(" ");
}

export function pad2(n: number | string) {
  const s = String(n);
  return s.length < 2 ? `0${s}` : s;
}

export function fmtBR(n: number) {
  return Number(n).toLocaleString("pt-BR");
}

export function Icon({
  name,
  size = 20,
  stroke = 2,
  color,
  title,
  className,
}: {
  name: IconName;
  size?: number;
  stroke?: number;
  color?: string;
  title?: string;
  className?: string;
}) {
  return (
    <svg
      className={cx("zl-icon", className)}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={stroke}
      strokeLinecap="square"
      strokeLinejoin="miter"
      style={color ? { color } : undefined}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
      dangerouslySetInnerHTML={{ __html: ICONS[name] ?? "" }}
    />
  );
}

export function Mark({
  size = 28,
  label,
  className,
}: {
  size?: number;
  label?: string;
  className?: string;
}) {
  return (
    <svg
      className={cx("zl-mark", className)}
      viewBox="327 507 1393 1034"
      height={size}
      width={Math.round(size * 1.347)}
      role={label === "" ? undefined : "img"}
      aria-hidden={label === "" ? true : undefined}
      aria-label={label === "" ? undefined : label || "ZapLens"}
    >
      <path fill="currentColor" fillRule="evenodd" d={LOGO_D} />
    </svg>
  );
}

export function Logo({
  variant = "lockup",
  size = 28,
}: {
  variant?: "lockup" | "mark";
  size?: number;
}) {
  if (variant === "mark") {
    return (
      <span className="zl-logo">
        <Mark size={size} />
      </span>
    );
  }
  return (
    <span
      className="zl-logo"
      style={{ "--zl-logo-h": `${size}px` } as React.CSSProperties}
    >
      <Mark size={size} label="" />
      <span className="zl-logo-word zl-cond">
        Zap<span>Lens</span>
      </span>
    </span>
  );
}

export function Brackets({
  color,
  size,
  inset,
}: {
  color?: string;
  size?: number;
  inset?: number;
} = {}) {
  const style: React.CSSProperties | undefined =
    color || size || inset !== undefined
      ? {
          ...(color ? { borderColor: color } : {}),
          ...(size ? { width: size, height: size } : {}),
          ...(inset !== undefined ? { margin: inset } : {}),
        }
      : undefined;
  return (
    <>
      {(["tl", "tr", "bl", "br"] as const).map((k) => (
        <span
          key={k}
          className={`zl-brk zl-brk-${k}`}
          style={style}
          aria-hidden="true"
        />
      ))}
    </>
  );
}

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  icon?: IconName;
  iconRight?: IconName;
  block?: boolean;
  as?: "button" | "a";
  href?: string;
  target?: string;
  rel?: string;
}

export function Button({
  variant = "primary",
  size = "md",
  icon,
  iconRight,
  block,
  children,
  className,
  as = "button",
  ...rest
}: ButtonProps) {
  const cls = cx(
    "zl-btn",
    `zl-btn-${variant}`,
    `zl-btn-${size}`,
    block && "zl-btn-block",
    !children && "zl-btn-icon",
    className
  );
  const isz = size === "sm" ? 16 : 18;
  const content = (
    <>
      {icon ? <Icon name={icon} size={isz} /> : null}
      {children ? <span>{children}</span> : null}
      {iconRight ? <Icon name={iconRight} size={isz} /> : null}
    </>
  );

  if (as === "a") {
    const { href, target, rel, onClick, ...other } = rest as React.AnchorHTMLAttributes<HTMLAnchorElement>;
    return (
      <a className={cls} href={href} target={target} rel={rel} onClick={onClick} {...other}>
        {content}
      </a>
    );
  }

  return (
    <button type={rest.type ?? "button"} className={cls} {...rest}>
      {content}
    </button>
  );
}

export function Tag({
  tone = "neutral",
  icon,
  dot,
  carimbo,
  className,
  children,
}: {
  tone?: "neutral" | "signal" | "stamp" | "trace";
  icon?: IconName;
  dot?: boolean;
  carimbo?: boolean;
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <span
      className={cx(
        "zl-tag",
        `zl-tag-${tone}`,
        carimbo && "zl-tag-carimbo",
        className
      )}
    >
      {dot ? <i className="zl-dot" aria-hidden="true" /> : null}
      {icon ? <Icon name={icon} size={12} stroke={2.5} /> : null}
      {children}
    </span>
  );
}

export function RankChip({
  level,
  xp,
  compact,
  className,
  onClick,
}: {
  level: number;
  xp: number;
  compact?: boolean;
  className?: string;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cx("zl-rank", className)}
      aria-label={`Nível ${level}, ${fmtBR(xp)} XP`}
    >
      <span className="zl-rank-lv">
        <Icon name="patente" size={14} stroke={2.5} />
        NV.{pad2(level)}
      </span>
      {compact ? null : <span className="zl-rank-xp">{fmtBR(xp)} XP</span>}
    </button>
  );
}

export function XPMeter({
  value,
  max,
  segments = 10,
  label,
  unit,
  level,
  rank,
  xp,
  nextXp,
  nextRank,
  className,
}: {
  value?: number;
  max?: number;
  segments?: number;
  label?: string;
  unit?: string;
  level?: number;
  rank?: string;
  xp?: number;
  nextXp?: number;
  nextRank?: string;
  className?: string;
}) {
  const resolvedValue = value ?? xp ?? 0;
  const resolvedMax = Math.max(1, max ?? nextXp ?? (resolvedValue || 100));
  const resolvedLabel =
    label ??
    (level !== undefined
      ? `NV.${pad2(level)}${rank ? ` · ${rank}` : ""}${nextRank ? ` → ${nextRank}` : ""}`
      : "Progresso");
  const resolvedUnit = unit ?? (xp !== undefined ? "XP" : undefined);
  const val = Math.max(0, Math.min(resolvedValue, resolvedMax));
  const per = resolvedMax / segments;

  return (
    <div
      className={cx("zl-meter", className)}
      role="meter"
      aria-valuemin={0}
      aria-valuemax={resolvedMax}
      aria-valuenow={val}
      aria-label={resolvedLabel}
    >
      <div className="zl-meter-head">
        <span>{resolvedLabel}</span>
        <span>
          <b>{fmtBR(val)}</b> / {fmtBR(resolvedMax)}
          {resolvedUnit ? ` ${resolvedUnit}` : ""}
        </span>
      </div>
      <div
        className="zl-meter-track"
        style={{ "--n": segments } as React.CSSProperties}
      >
        {Array.from({ length: segments }).map((_, i) => {
          const fill = Math.max(0, Math.min(1, (val - i * per) / per));
          const cls =
            fill >= 1
              ? "zl-meter-seg on"
              : fill > 0
                ? "zl-meter-seg part"
                : "zl-meter-seg";
          return (
            <span
              key={i}
              className={cls}
              style={
                fill > 0 && fill < 1
                  ? ({ "--p": `${Math.round(fill * 100)}%` } as React.CSSProperties)
                  : undefined
              }
            />
          );
        })}
      </div>
    </div>
  );
}

export function CaseTimeline({
  days = 7,
  current = 1,
  className,
  onDayClick,
}: {
  days?: number | { day: number; state: "done" | "current" | "locked" }[];
  current?: number;
  className?: string;
  onDayClick?: (day: number) => void;
}) {
  const list: { day: number; state: "done" | "now" | "next" }[] = Array.isArray(days)
    ? days.map((item) => ({
        day: item.day,
        state:
          item.state === "done"
            ? "done"
            : item.state === "current"
              ? "now"
              : "next",
      }))
    : Array.from({ length: days }, (_, idx) => {
        const d = idx + 1;
        return {
          day: d,
          state: d < current ? "done" : d === current ? "now" : "next",
        };
      });

  const nodes: React.ReactNode[] = [];
  list.forEach(({ day: d, state }, idx) => {
    if (idx > 0) {
      const linkOn = state === "done" || state === "now";
      nodes.push(
        <span
          key={`l${d}`}
          className={cx("zl-tl-link", linkOn && "on")}
          aria-hidden="true"
        />
      );
    }
    nodes.push(
      <button
        key={d}
        type="button"
        onClick={() => onDayClick?.(d)}
        className={`zl-tl-step zl-tl-${state}`}
        aria-current={state === "now" ? "step" : undefined}
      >
        <span className="zl-tl-node">
          {state === "done" ? (
            <Icon
              name="check"
              size={14}
              stroke={3}
              title={`Dia ${d} concluído`}
            />
          ) : (
            pad2(d)
          )}
          {state === "now" ? <Brackets /> : null}
        </span>
        <span className="zl-tl-label">
          {state === "now" ? "HOJE" : `D${d}`}
        </span>
      </button>
    );
  });
  return (
    <div className={cx("zl-tl", className)} role="list">
      {nodes}
    </div>
  );
}

export function MissionItem({
  status = "todo",
  title,
  meta,
  progress,
  total,
  xp,
  action,
  onClick,
  className,
}: {
  status?: "todo" | "active" | "done";
  title: string;
  meta?: string;
  progress?: number;
  total?: number;
  xp: number;
  action?: React.ReactNode;
  onClick?: () => void;
  className?: string;
}) {
  const resolvedMeta =
    meta ??
    (progress !== undefined && total !== undefined
      ? `${status === "done" ? "CONCLUÍDA" : "EM ANDAMENTO"} · ${progress}/${total}`
      : undefined);

  return (
    <div
      className={cx("zl-mission", `zl-mission-${status}`, className)}
      onClick={onClick}
      style={onClick ? { cursor: "pointer" } : undefined}
    >
      <span className="zl-mission-box" aria-hidden="true">
        {status === "done" ? <Icon name="check" size={12} stroke={3} /> : null}
      </span>
      <span className="zl-mission-text">
        <span className="zl-mission-title">{title}</span>
        {resolvedMeta ? (
          <span className="zl-mission-meta">{resolvedMeta}</span>
        ) : null}
      </span>
      {action ?? (
        <span className="zl-mission-xp">
          {status === "done" ? "OK" : `+${xp} XP`}
        </span>
      )}
    </div>
  );
}

export function Redacted({
  lines = 3,
  label,
  text,
  width,
  className,
}: {
  lines?: number;
  label?: string;
  text?: string;
  width?: string;
  className?: string;
}) {
  if (text || width) {
    return (
      <span
        className="zl-redact-inline"
        style={width ? { display: "inline-block", width, verticalAlign: "middle" } : undefined}
        aria-label="Conteúdo bloqueado"
      >
        {text ?? "\u00A0"}
      </span>
    );
  }
  const widths = [100, 86, 64, 92, 72, 54];
  return (
    <div className={cx("zl-redact", className)} aria-label="Conteúdo bloqueado">
      {Array.from({ length: lines }).map((_, i) => (
        <span
          key={i}
          className="zl-redact-bar"
          style={{ width: `${widths[i % widths.length]}%` }}
        />
      ))}
      {label ? (
        <span className="zl-redact-label">
          <Icon name="cadeado" size={12} stroke={2.5} />
          {label}
        </span>
      ) : null}
    </div>
  );
}

export function Card({
  tone = "default",
  eyebrow,
  title,
  subtitle,
  titleAs = "h3",
  aside,
  brackets,
  style,
  className,
  children,
}: {
  tone?: "default" | "hero" | "paper";
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  titleAs?: "h1" | "h2" | "h3" | "h4";
  aside?: React.ReactNode;
  brackets?: boolean;
  style?: React.CSSProperties;
  className?: string;
  children?: React.ReactNode;
}) {
  const TitleTag = titleAs;
  return (
    <section
      className={cx("zl-card", `zl-card-${tone}`, className)}
      style={style}
    >
      {brackets ? <Brackets /> : null}
      {eyebrow || title || subtitle || aside ? (
        <header className="zl-card-head">
          <div>
            {eyebrow ? <div className="zl-eyebrow">{eyebrow}</div> : null}
            {title ? (
              <TitleTag
                className={cx("zl-card-title", tone === "hero" && "zl-cond")}
              >
                {title}
              </TitleTag>
            ) : null}
            {subtitle ? (
              <p
                className="small"
                style={{
                  margin: "4px 0 0",
                  color:
                    tone === "paper" ? "var(--paper-muted)" : "var(--ink-muted)",
                }}
              >
                {subtitle}
              </p>
            ) : null}
          </div>
          {aside ?? null}
        </header>
      ) : null}
      {children}
    </section>
  );
}

export function AgentId({
  name,
  meta,
  src,
  online = true,
  className,
}: {
  name: string;
  meta?: string;
  src?: string;
  online?: boolean;
  className?: string;
}) {
  return (
    <div className={cx("zl-agent", className)}>
      <span className="zl-agent-photo">
        {src ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={src} alt="" />
        ) : (
          <Mark size={26} label="" />
        )}
        <Brackets />
      </span>
      <span className="zl-agent-text">
        <span className="zl-agent-name">{name}</span>
        {meta ? (
          <span className="zl-agent-meta">
            {online ? <i className="zl-dot" aria-hidden="true" /> : null}
            {meta}
          </span>
        ) : null}
      </span>
    </div>
  );
}

export function QuickTile({
  icon,
  label,
  index,
  badge,
  locked,
  active,
  className,
  onClick,
}: {
  icon: IconName;
  label: string;
  index?: string;
  badge?: string;
  locked?: boolean;
  active?: boolean;
  className?: string;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      className={cx(
        "zl-tile",
        locked && "zl-tile-locked",
        active && "on",
        className
      )}
      onClick={onClick}
      aria-label={locked ? `${label} (bloqueado)` : undefined}
    >
      <span className="zl-tile-ico">
        <Icon name={locked ? "cadeado" : icon} size={22} />
      </span>
      {badge ? (
        <span className="zl-tile-badge">{badge}</span>
      ) : index ? (
        <span className="zl-tile-idx">{index}</span>
      ) : null}
      <span className="zl-tile-label">{label}</span>
    </button>
  );
}

export function UnlockCard({
  title,
  tag,
  desc,
  subtitle,
  price,
  oldPrice,
  note,
  cta = "Liberar",
  icon = "cadeado",
  highlight,
  layout = "row",
  className,
  onClick,
  onAction,
  href,
}: {
  title: string;
  tag?: string;
  desc?: string;
  subtitle?: string;
  price?: string;
  oldPrice?: string;
  note?: string;
  cta?: string;
  icon?: IconName;
  highlight?: boolean;
  layout?: "row" | "stack";
  className?: string;
  onClick?: () => void;
  onAction?: () => void;
  href?: string;
}) {
  const resolvedDesc = desc ?? subtitle;
  const resolvedClick = onClick ?? onAction;
  return (
    <article
      className={cx(
        "zl-offer",
        highlight && "zl-offer-hl",
        layout === "stack" && "zl-offer-stack",
        className
      )}
    >
      {highlight ? <Brackets /> : null}
      <span className="zl-offer-ico">
        <Icon name={icon} size={22} />
      </span>
      <div className="zl-offer-body">
        <div className="zl-offer-top">
          <h4 className="zl-offer-title">{title}</h4>
          {tag ? <Tag tone="signal">{tag}</Tag> : null}
        </div>
        {resolvedDesc ? <p className="zl-offer-desc">{resolvedDesc}</p> : null}
        {price || oldPrice || note ? (
          <div className="zl-offer-meta">
            {oldPrice ? <s>{oldPrice}</s> : null}
            {price ? <span className="zl-offer-price">{price}</span> : null}
            {note ? <span>{note}</span> : null}
          </div>
        ) : null}
      </div>
      {href ? (
        <Button
          as="a"
          href={href}
          variant={highlight ? "primary" : "secondary"}
          size="md"
          iconRight="seta"
        >
          {cta}
        </Button>
      ) : (
        <Button
          variant={highlight ? "primary" : "secondary"}
          size="md"
          iconRight="seta"
          onClick={resolvedClick}
        >
          {cta}
        </Button>
      )}
    </article>
  );
}

export function TopNav({
  items,
  active,
  level,
  xp,
  className,
  onSelect,
  onRankClick,
}: {
  items: NavItem[];
  active: string;
  level?: number;
  xp?: number;
  className?: string;
  onSelect?: (id: string) => void;
  onRankClick?: () => void;
}) {
  return (
    <nav className={cx("zl-topnav", className)}>
      <Logo size={24} />
      <div className="zl-topnav-links">
        {items.map((it) => (
          <button
            key={it.id}
            type="button"
            onClick={() => onSelect?.(it.id)}
            className={cx("zl-navlink", it.id === active && "on")}
            aria-current={it.id === active ? "page" : undefined}
          >
            <Icon name={it.icon} size={18} />
            {it.label}
            {it.dot || (it.badge && it.badge > 0) ? (
              <i className="zl-dot zl-dot-stamp" aria-label="novidade" />
            ) : null}
          </button>
        ))}
      </div>
      {level !== undefined && xp !== undefined ? (
        <RankChip level={level} xp={xp} onClick={onRankClick} />
      ) : null}
    </nav>
  );
}

export function TabBar({
  items,
  active,
  className,
  onSelect,
}: {
  items: NavItem[];
  active: string;
  className?: string;
  onSelect?: (id: string) => void;
}) {
  return (
    <nav
      className={cx("zl-tabbar", className)}
      style={{ "--n": items.length } as React.CSSProperties}
    >
      {items.map((it) => (
        <button
          key={it.id}
          type="button"
          onClick={() => onSelect?.(it.id)}
          className={cx("zl-tab", it.id === active && "on")}
          aria-current={it.id === active ? "page" : undefined}
        >
          <Icon name={it.icon} size={22} />
          <span>{it.label}</span>
          {it.dot || (it.badge && it.badge > 0) ? (
            <i
              className="zl-dot zl-dot-stamp zl-tab-dot"
              aria-label="novidade"
            />
          ) : null}
        </button>
      ))}
    </nav>
  );
}
