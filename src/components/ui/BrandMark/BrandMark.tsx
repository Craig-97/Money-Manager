import { cn } from '~/lib/cn';

// The M, drawn in the same space as public/favicon.svg so the two match
const M =
  'M1057 592 L1055 586 L1055 360 C1055 330 1080 307 1115 307 C1132 307 1145 312 1155 322 L1256.5 412.5 L1375 312.5 C1395 295.6 1425 293 1442 312 C1450 320 1455 330 1454 337 L1452 340 L1268 500 C1262 505.5 1253 506 1247 502 L1135 403 C1133.5 402 1132.5 403 1132.5 405 L1132.5 525 C1132.5 550 1115 568 1095 577 L1062 592.5 C1060 593.5 1058 593 1057 592 Z';

// The three rising bars beside it
const BARS = [
  'M1268.5 538.7 Q1268.5 528.7 1276.3 522.5 L1321.5 486.8 Q1332.5 478.1 1332.5 492.1 L1332.5 584 Q1332.5 590 1326.5 590 L1274.5 590 Q1268.5 590 1268.5 584 Z',
  'M1351.5 469.6 Q1351.5 459.6 1360 454.4 L1403 428.2 Q1415 420.9 1415 434.9 L1415 584 Q1415 590 1409 590 L1357.5 590 Q1351.5 590 1351.5 584 Z',
  'M1431.5 408.1 Q1431.5 394.1 1444.3 388.4 L1481.2 372 Q1494 366.3 1494 380.3 L1494 560 Q1494 590 1464 590 L1437.5 590 Q1431.5 590 1431.5 584 Z'
];

/* The logo: the app icon's M and bars on its dark tile, the same in either theme. 32px unless sized. */
export const BrandMark = ({ className }: { className?: string }) => (
  <svg aria-hidden="true" viewBox="965 130 600 600" className={cn('size-8 shrink-0', className)}>
    <rect x="965" y="130" width="600" height="600" rx="125" fill="#171721" />
    <path d={M} fill="#FFFFFF" />
    {BARS.map(bar => (
      <path key={bar} d={bar} fill="#7322FE" />
    ))}
  </svg>
);
