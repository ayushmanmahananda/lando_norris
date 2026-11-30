export default function TopographicBackground() {
  return (
    <div className="topo-bg" aria-hidden="true">
      <div className="organic organic-one" />
      <div className="organic organic-two" />
      <div className="organic organic-three" />
      <svg className="contours contours-a" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
        <g fill="none" stroke="currentColor" strokeWidth="1.15">
          <path d="M-80 170 C100 30 210 70 240 210 S150 430 320 470 480 380 510 210 650 40 770 110 860 330 1010 290 1130 80 1280 100 1450 260 1690 110"/>
          <path d="M-100 230 C80 90 190 130 205 250 S135 460 300 510 510 420 545 250 670 90 790 160 885 375 1035 340 1150 130 1300 150 1470 310 1710 165"/>
          <path d="M-120 290 C60 150 170 190 170 290 S120 500 280 550 540 460 580 290 690 140 810 210 910 420 1060 390 1170 180 1320 200 1490 360 1730 220"/>
          <path d="M-90 680 C90 540 220 560 290 670 S390 830 530 780 690 590 830 620 990 820 1120 770 1250 550 1400 590 1550 760 1690 680"/>
          <path d="M-110 740 C70 600 200 620 270 730 S370 890 510 840 670 650 810 680 970 880 1100 830 1230 610 1380 650 1530 820 1670 740"/>
          <path d="M-130 800 C50 660 180 680 250 790 S350 950 490 900 650 710 790 740 950 940 1080 890 1210 670 1360 710 1510 880 1650 800"/>
        </g>
      </svg>
      <svg className="contours contours-b" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
        <g fill="none" stroke="currentColor" strokeWidth="1">
          <path d="M1220 -80 C1050 20 1090 170 1240 190 S1490 120 1510 290 1350 440 1410 560 1580 650 1660 580"/>
          <path d="M1270 -100 C1100 0 1140 150 1290 170 S1540 100 1560 270 1400 420 1460 540 1630 630 1710 560"/>
          <path d="M1320 -120 C1150 -20 1190 130 1340 150 S1590 80 1610 250 1450 400 1510 520 1680 610 1760 540"/>
          <path d="M250 0 C340 110 340 200 270 270 S120 380 180 490 360 560 380 680"/>
          <path d="M300 -30 C390 80 390 170 320 240 S170 350 230 460 410 530 430 650"/>
        </g>
      </svg>
    </div>
  );
}