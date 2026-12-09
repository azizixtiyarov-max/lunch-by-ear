/* Published coordinates checked in December 2026. Restaurant pins identify provider listings,
   not a surveyed entrance. Raw Gaode/GCJ-02 coordinates are retained for auditability.
   WGS84 values were calculated using coordtransform 2.1.2 (MIT), vendored in assets/vendor.
   No pins are supplied for venues whose precise location could not be sourced. */
window.LUNCH_PLACE_EVIDENCE = {
  'kunchef': {
    lat:31.4136349422, lon:120.8929647039, scope:'venue',
    rawCoordinates:{lat:31.411489,lon:120.8971327,crs:'GCJ-02'},
    sourceUrl:'https://you.ctrip.com/food/77/22709575.html',
    sourceLabel:'Ctrip branch listing · gaodeCoord', checkedOn:'2026-12-01', photos:[]
  },
  'goobne': {
    lat:31.4131460136, lon:120.8926828059, scope:'venue',
    rawCoordinates:{lat:31.411,lon:120.8968508,crs:'GCJ-02'},
    sourceUrl:'https://kr.trip.com/restaurant/china/kunshan/detail/restaurant-57384911/',
    sourceLabel:'Trip.com branch listing · gdlat/gdlon', checkedOn:'2026-12-01', photos:[]
  },
  'huaer-hutong': {
    lat:31.4137051474, lon:120.8930860133, scope:'venue',
    rawCoordinates:{lat:31.4115592,lon:120.897254,crs:'GCJ-02'},
    sourceUrl:'https://sg.trip.com/restaurant/china/kunshan/detail/restaurant-57385040/',
    sourceLabel:'Trip.com branch listing · gdlat/gdlon', checkedOn:'2026-12-01', photos:[]
  },
  'aozao-tinglin': {
    lat:31.3877620297, lon:120.9512335177, scope:'venue',
    rawCoordinates:{lat:31.3856717,lon:120.9554797,crs:'GCJ-02'},
    sourceUrl:'https://you.ctrip.com/food/kunshan77/136194192.html',
    sourceLabel:'Ctrip branch listing · gaodeCoord', checkedOn:'2026-12-03'
  },
  'tai-shang-huang': {
    lat:31.383060668, lon:120.977481950, scope:'venue',
    rawCoordinates:{lat:31.3810379,lon:120.9818119,crs:'GCJ-02'},
    sourceUrl:'https://you.ctrip.com/food/kunshan77/8001339.html',
    sourceLabel:'Ctrip branch listing · gaodeCoord', checkedOn:'2026-12-03'
  },
  'maru-ramen': {
    lat:31.383979775, lon:120.970548158, scope:'venue',
    rawCoordinates:{lat:31.3819375,lon:120.9748541,crs:'GCJ-02'},
    sourceUrl:'https://you.ctrip.com/food/77/130100195.html',
    sourceLabel:'Ctrip branch listing · gaodeCoord', checkedOn:'2026-12-03'
  },
  'yijia-huaqiao': {
    lat:31.303936277, lon:121.089846340, scope:'venue',
    rawCoordinates:{lat:31.3021269,lon:121.0944683,crs:'GCJ-02'},
    sourceUrl:'https://you.ctrip.com/food/77/11118274.html',
    sourceLabel:'Ctrip branch listing · gaodeCoord', checkedOn:'2026-12-03'
  },
  'haidilao-wanda': {
    lat:31.356641688, lon:120.969653873, scope:'venue',
    rawCoordinates:{lat:31.3545883,lon:120.9739545,crs:'GCJ-02'},
    sourceUrl:'https://you.ctrip.com/food/kunshan77/119404105.html',
    sourceLabel:'Ctrip branch listing · gaodeCoord', checkedOn:'2026-12-03'
  },
  'hexiangzhai-jinxi': {
    lat:31.1741910357, lon:120.8971806393, scope:'venue',
    rawCoordinates:{lat:31.1719497,lon:120.901329,crs:'GCJ-02'},
    sourceUrl:'https://you.ctrip.com/food/77/119400067.html',
    sourceLabel:'Ctrip branch listing · gaodeCoord', checkedOn:'2026-12-03'
  },
  'baisheng-xiemaqiao': {
    lat:31.2256951708, lon:121.0527314810, scope:'venue',
    rawCoordinates:{lat:31.2238151,lon:121.0572974,crs:'GCJ-02'},
    sourceUrl:'https://you.ctrip.com/food/77/136623752.html',
    sourceLabel:'Ctrip branch listing · gaodeCoord', checkedOn:'2026-12-03'
  },
  'shanshui-bacheng': {
    lat:31.4424201751, lon:120.8499820517, scope:'venue',
    rawCoordinates:{lat:31.4403238,lon:120.8541983,crs:'GCJ-02'},
    sourceUrl:'https://you.ctrip.com/food/77/17051238.html',
    sourceLabel:'Ctrip branch listing · gaodeCoord', checkedOn:'2026-12-03'
  }
};
window.LUNCH_MAP_ANCHORS = [{
  id:'dku-campus', name:'Duke Kunshan University', cn:'昆山杜克大学',
  lat:31.41768611,lon:120.89332222,scope:'campus',
  sourceUrl:'https://commons.wikimedia.org/wiki/Category:Duke_Kunshan_University'
}];
window.LUNCH_CAMPUS_PHOTO = {
  src:'assets/dku-campus-real.jpg', kind:'campus',
  caption:'DKU campus · September 2023',captionZh:'昆山杜克大学校园 · 2023年9月',
  credit:'Sun Jiao (Interaccoonale)',
  sourceUrl:'https://commons.wikimedia.org/wiki/File:Duke_Kunshan_University_2023_02.jpg',
  license:'CC BY 4.0',licenseUrl:'https://creativecommons.org/licenses/by/4.0/',
  changes:'Wikimedia thumbnail; displayed at a smaller size. No content changes.'
};
