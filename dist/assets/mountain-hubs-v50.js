// Approved overnight mountain hubs: coordinates are native logical pixels. Station footprints
// are schematic interpretations of the historical 2017–18 layout, not physical surveyed positions.
const SUNDANCE_HUBS={
  "redsBase": {
    "name": "Red’s Lift Base",
    "w": 384,
    "h": 240,
    "paths": [
      [
        7,
        5,
        18,
        12
      ],
      [
        1,
        6,
        8,
        8
      ],
      [
        17,
        8,
        24,
        10
      ],
      [
        11,
        11,
        15,
        15
      ],
      [
        4,
        1,
        6,
        7
      ],
      [
        19,
        1,
        21,
        9
      ],
      [
        10,
        4,
        15,
        7
      ],
      [
        7,
        3,
        9,
        7
      ],
      [
        13,
        3,
        15,
        7
      ]
    ],
    "spawn": {
      "x": 184,
      "y": 120
    },
    "mapAnchor": [
      159.064,
      108.352
    ],
    "art": [
      {
        "file": "mountain-v50/Rays-Back-Mountain-Arrival-Terminal-Draft.png",
        "x": 106,
        "y": 5,
        "w": 52,
        "h": 56,
        "block": [
          110,
          36,
          44,
          23
        ]
      },
      {
        "file": "mountain-v50/Reds-2017-Alpinstar-Bottom-Terminal.png",
        "x": 194,
        "y": 7,
        "w": 80,
        "h": 64,
        "block": [
          198,
          46,
          72,
          23
        ]
      },
      {
        "file": "mountain-v50/Reds-Lift-Monogram.png",
        "x": 150,
        "y": 34,
        "w": 48,
        "h": 24,
        "block": [
          171,
          51,
          6,
          7
        ]
      },
      {
        "file": "mountain-v50/Rays-Return-Monogram.png",
        "x": 101,
        "y": 65,
        "w": 48,
        "h": 24,
        "block": [
          122,
          82,
          6,
          7
        ]
      },
      {
        "file": "mountain-v50/Reds-Liftie.png",
        "x": 209,
        "y": 70,
        "w": 14,
        "h": 28,
        "block": [
          211,
          91,
          9,
          7
        ]
      },
      {
        "file": "mountain-v50/map-board.png",
        "x": 260,
        "y": 108,
        "w": 54,
        "h": 41,
        "block": [
          262,
          118,
          50,
          29
        ]
      },
      {
        "file": "mountain-v50/reds-shared-post.png",
        "x": 207,
        "y": 106,
        "w": 48,
        "h": 32,
        "block": [
          229,
          130,
          5,
          8
        ]
      },
      {
        "file": "mountain-v50/bench.png",
        "x": 215,
        "y": 152,
        "w": 30,
        "h": 14,
        "block": [
          216,
          159,
          28,
          7
        ]
      },
      {
        "file": "mountain-v50/Long-Hollow-Monogram.png",
        "x": 13,
        "y": 79,
        "w": 48,
        "h": 24,
        "block": [
          34,
          96,
          6,
          7
        ]
      },
      {
        "file": "mountain-v50/Sunnyside-Monogram.png",
        "x": 201,
        "y": 197,
        "w": 48,
        "h": 24,
        "block": [
          222,
          214,
          6,
          7
        ]
      }
    ],
    "landmarks": [
      {
        "type": "redsReturn",
        "name": "Ray’s return to summit",
        "x": 125,
        "y": 93
      },
      {
        "type": "mountainLift",
        "name": "Red’s Lift",
        "x": 234,
        "y": 75,
        "lift": "reds",
        "reach": 29,
        "anchors": [[174,64],[234,77],[254,76]]
      },
      {
        "type": "mountainLiftie",
        "name": "Red’s Liftie",
        "x": 216,
        "y": 100,
        "lift": "reds",
        "reach": 25
      },
      {
        "type": "board",
        "name": "Trail Map",
        "x": 287,
        "y": 151
      },
      {
        "type": "mountainDirections",
        "name": "Trail directions",
        "x": 232,
        "y": 142
      },
      {
        "type": "summitBench",
        "name": "Bench",
        "x": 230,
        "y": 170
      },
      {
        "route": "long-hollow",
        "name": "Long Hollow",
        "difficulty": "blue",
        "x": 37,
        "y": 106,
        "type": "mountainTrail",
        "routeSign": true
      },
      {
        "route": "sunnyside",
        "name": "Sunnyside Cat Track",
        "difficulty": "green",
        "x": 225,
        "y": 224,
        "type": "mountainTrail",
        "routeSign": true
      }
    ],
    "exits": [
      {
        "route": "long-hollow",
        "name": "Long Hollow",
        "difficulty": "blue",
        "side": "left",
        "x": 12,
        "y": 120,
        "edgeTile": [
          1,
          8
        ],
        "type": "mountainTrail"
      },
      {
        "route": "sunnyside",
        "name": "Sunnyside Cat Track",
        "difficulty": "green",
        "side": "down",
        "x": 200,
        "y": 232,
        "edgeTile": [
          13,
          15
        ],
        "type": "mountainTrail"
      }
    ],
    "arrivalLanes": [
      {
        "route": "diamondback",
        "difficulty": "blue",
        "side": "R",
        "edgeTile": [
          24,
          9
        ],
        "x": 352,
        "y": 136,
        "aliases": []
      },
      {
        "route": "bear-claw",
        "difficulty": "blue",
        "side": "U",
        "edgeTile": [
          20,
          1
        ],
        "x": 312,
        "y": 40,
        "aliases": [
          "wild-flower",
          "juniors",
          "hills-headwall"
        ]
      },
      {
        "route": "badlands",
        "difficulty": "black",
        "side": "U",
        "edgeTile": [
          5,
          1
        ],
        "x": 72,
        "y": 40,
        "aliases": []
      }
    ],
    "arrivals": {
      "diamondback": {
        "x": 352,
        "y": 136
      },
      "bear-claw": {
        "x": 312,
        "y": 40
      },
      "wild-flower": {
        "x": 312,
        "y": 40
      },
      "juniors": {
        "x": 312,
        "y": 40
      },
      "hills-headwall": {
        "x": 312,
        "y": 40
      },
      "badlands": {
        "x": 72,
        "y": 40
      }
    },
    "directions": [
      "← Long Hollow · Blue",
      "↓ Sunnyside · Green"
    ]
  },
  "redsSummit": {
    "name": "Red’s Summit / Bearclaw",
    "w": 384,
    "h": 240,
    "paths": [
      [
        6,
        4,
        19,
        12
      ],
      [
        1,
        5,
        8,
        7
      ],
      [
        18,
        4,
        24,
        6
      ],
      [
        18,
        10,
        24,
        12
      ],
      [
        11,
        1,
        15,
        5
      ],
      [
        4,
        5,
        7,
        8
      ],
      [
        11,
        11,
        15,
        15
      ]
    ],
    "spawn": {
      "x": 200,
      "y": 120
    },
    "mapAnchor": [
      177.608,
      34.45
    ],
    "art": [
      {
        "file": "mountain-v50/open_return.png",
        "x": 169,
        "y": 0,
        "w": 62,
        "h": 64,
        "block": [
          173,
          39,
          54,
          23
        ]
      },
      {
        "file": "mountain-v50/Draft-Bearclaw-Cabin-76x60.png",
        "x": 34,
        "y": 0,
        "w": 76,
        "h": 60,
        "block": [
          37,
          26,
          69,
          33
        ]
      },
      {
        "file": "mountain-v50/Draft-Bearclaw-Leaning-Skis-12x26.png",
        "x": 76,
        "y": 27,
        "w": 12,
        "h": 26
      },
      {
        "file": "mountain-v50/Draft-Bearclaw-Post-Sign-56x24.png",
        "x": 102,
        "y": 70,
        "w": 56,
        "h": 24,
        "block": [
          125,
          87,
          5,
          7
        ]
      },
      {
        "file": "mountain-v50/Draft-Bearclaw-Picnic-Table-28x18.png",
        "x": 103,
        "y": 34,
        "w": 28,
        "h": 18,
        "block": [
          105,
          43,
          24,
          8
        ]
      },
      {
        "file": "mountain-v50/Draft-Bearclaw-Picnic-Table-28x18.png",
        "x": 129,
        "y": 34,
        "w": 28,
        "h": 18,
        "block": [
          131,
          43,
          24,
          8
        ]
      },
      {
        "file": "mountain-v50/map-board.png",
        "x": 239,
        "y": 77,
        "w": 54,
        "h": 41,
        "block": [
          241,
          87,
          50,
          29
        ]
      },
      {
        "file": "mountain-v50/bench.png",
        "x": 251,
        "y": 128,
        "w": 30,
        "h": 14,
        "block": [
          252,
          135,
          28,
          7
        ]
      },
      {
        "file": "mountain-v50/reds-summit-bishops-bowl.png",
        "x": 16,
        "y": 80,
        "w": 68,
        "h": 31,
        "block": [
          47,
          103,
          6,
          8
        ]
      },
      {
        "file": "mountain-v50/reds-summit-amys-ridge-down.png",
        "x": 122,
        "y": 176,
        "w": 68,
        "h": 31,
        "block": [
          153,
          199,
          6,
          8
        ]
      },
      {
        "file": "mountain-v50/reds-summit-bear-claw.png",
        "x": 302,
        "y": 48,
        "w": 68,
        "h": 31,
        "block": [
          333,
          71,
          6,
          8
        ]
      },
      {
        "file": "mountain-v50/reds-summit-wild-flower.png",
        "x": 302,
        "y": 144,
        "w": 68,
        "h": 31,
        "block": [
          333,
          167,
          6,
          8
        ]
      },
      {
        "file": "mountain-v50/reds-summit-station.png",
        "x": 159,
        "y": 66,
        "w": 61,
        "h": 31,
        "block": [
          186,
          89,
          6,
          8
        ]
      }
    ],
    "landmarks": [
      {
        "type": "mountainCabin",
        "name": "Bearclaw Cabin",
        "x": 94,
        "y": 66
      },
      {
        "type": "board",
        "name": "Trail Map",
        "x": 266,
        "y": 120
      },
      {
        "type": "summitBench",
        "name": "Bench",
        "x": 266,
        "y": 144
      },
      {
        "type": "mountainInfo",
        "name": "Red’s Summit",
        "x": 190,
        "y": 100,
        "lines": [
          "Red’s Summit · 8,250 ft",
          "Bearclaw Cabin is open."
        ]
      },
      {
        "route": "bishops-bowl",
        "name": "Bishop’s Bowl",
        "difficulty": "black",
        "x": 50,
        "y": 114,
        "type": "mountainTrail",
        "routeSign": true
      },
      {
        "route": "amys-ridge",
        "name": "Amy’s Ridge",
        "difficulty": "blue",
        "x": 156,
        "y": 210,
        "type": "mountainTrail",
        "routeSign": true
      },
      {
        "route": "bear-claw",
        "name": "Bear Claw",
        "difficulty": "blue",
        "x": 336,
        "y": 82,
        "type": "mountainTrail",
        "routeSign": true
      },
      {
        "route": "wild-flower",
        "name": "Wild Flower",
        "difficulty": "blue",
        "x": 336,
        "y": 178,
        "type": "mountainTrail",
        "routeSign": true
      }
    ],
    "exits": [
      {
        "route": "bishops-bowl",
        "name": "Bishop’s Bowl",
        "difficulty": "black",
        "side": "left",
        "x": 12,
        "y": 88,
        "edgeTile": [
          1,
          6
        ],
        "type": "mountainTrail"
      },
      {
        "route": "amys-ridge",
        "name": "Amy’s Ridge",
        "difficulty": "blue",
        "side": "down",
        "x": 200,
        "y": 232,
        "edgeTile": [
          13,
          15
        ],
        "type": "mountainTrail"
      },
      {
        "route": "bear-claw",
        "name": "Bear Claw",
        "difficulty": "blue",
        "side": "right",
        "x": 372,
        "y": 72,
        "edgeTile": [
          24,
          5
        ],
        "type": "mountainTrail"
      },
      {
        "route": "wild-flower",
        "name": "Wild Flower",
        "difficulty": "blue",
        "side": "right",
        "x": 372,
        "y": 168,
        "edgeTile": [
          24,
          11
        ],
        "type": "mountainTrail"
      }
    ],
    "arrivalLanes": [],
    "arrivals": {}
  },
  "jakesUpper": {
    "name": "Jake’s Upper Station",
    "w": 384,
    "h": 240,
    "paths": [
      [
        7,
        4,
        18,
        12
      ],
      [
        1,
        6,
        8,
        8
      ],
      [
        17,
        4,
        24,
        6
      ],
      [
        17,
        9,
        24,
        11
      ],
      [
        8,
        11,
        11,
        15
      ],
      [
        14,
        11,
        17,
        15
      ],
      [
        10,
        1,
        15,
        5
      ]
    ],
    "spawn": {
      "x": 200,
      "y": 120
    },
    "mapAnchor": [
      104.648,
      120.342
    ],
    "art": [
      {
        "file": "mountain-v50/map-board.png",
        "x": 223,
        "y": 77,
        "w": 54,
        "h": 41,
        "block": [
          225,
          87,
          50,
          29
        ]
      },
      {
        "file": "mountain-v50/bench.png",
        "x": 235,
        "y": 127,
        "w": 30,
        "h": 14,
        "block": [
          236,
          134,
          28,
          7
        ]
      },
      {
        "file": "mountain-v50/jakes-upper-lone-pine.png",
        "x": 16,
        "y": 80,
        "w": 68,
        "h": 31,
        "block": [
          47,
          103,
          6,
          8
        ]
      },
      {
        "file": "mountain-v50/jakes-upper-outlaw-trail.png",
        "x": 82,
        "y": 176,
        "w": 68,
        "h": 31,
        "block": [
          113,
          199,
          6,
          8
        ]
      },
      {
        "file": "mountain-v50/jakes-upper-maverick.png",
        "x": 216,
        "y": 176,
        "w": 68,
        "h": 31,
        "block": [
          247,
          199,
          6,
          8
        ]
      },
      {
        "file": "mountain-v50/jakes-upper-station.png",
        "x": 143,
        "y": 66,
        "w": 61,
        "h": 31,
        "block": [
          170,
          89,
          6,
          8
        ]
      }
    ],
    "landmarks": [
      {
        "type": "board",
        "name": "Trail Map",
        "x": 250,
        "y": 120
      },
      {
        "type": "summitBench",
        "name": "Bench",
        "x": 250,
        "y": 143
      },
      {
        "type": "mountainInfo",
        "name": "Jake’s Upper Station",
        "x": 174,
        "y": 100,
        "lines": [
          "Jake’s Upper Station",
          "For the back mountain, take Lone Pine."
        ]
      },
      {
        "route": "lone-pine",
        "name": "Lone Pine",
        "difficulty": "blue",
        "x": 50,
        "y": 114,
        "type": "mountainTrail",
        "routeSign": true
      },
      {
        "route": "outlaw-upper",
        "name": "Outlaw Trail",
        "difficulty": "green",
        "x": 116,
        "y": 210,
        "type": "mountainTrail",
        "routeSign": true
      },
      {
        "route": "maverick",
        "name": "Maverick",
        "difficulty": "blue",
        "x": 250,
        "y": 210,
        "type": "mountainTrail",
        "routeSign": true
      }
    ],
    "exits": [
      {
        "route": "lone-pine",
        "name": "Lone Pine",
        "difficulty": "blue",
        "side": "left",
        "x": 12,
        "y": 104,
        "edgeTile": [
          1,
          7
        ],
        "type": "mountainTrail"
      },
      {
        "route": "outlaw-upper",
        "name": "Outlaw Trail",
        "difficulty": "green",
        "side": "down",
        "x": 136,
        "y": 232,
        "edgeTile": [
          9,
          15
        ],
        "type": "mountainTrail"
      },
      {
        "route": "maverick",
        "name": "Maverick",
        "difficulty": "blue",
        "side": "down",
        "x": 232,
        "y": 232,
        "edgeTile": [
          15,
          15
        ],
        "type": "mountainTrail"
      }
    ],
    "arrivalLanes": [
      {
        "route": "navajo-green",
        "difficulty": "green",
        "side": "R",
        "edgeTile": [
          24,
          5
        ],
        "x": 352,
        "y": 72,
        "aliases": [
          "navajo"
        ]
      },
      {
        "route": "navajo-blue",
        "difficulty": "blue",
        "side": "R",
        "edgeTile": [
          24,
          10
        ],
        "x": 352,
        "y": 152,
        "aliases": []
      }
    ],
    "arrivals": {
      "navajo-green": {
        "x": 352,
        "y": 72
      },
      "navajo": {
        "x": 352,
        "y": 72
      },
      "navajo-blue": {
        "x": 352,
        "y": 152
      }
    }
  },
  "jakesLower": {
    "name": "Jake’s Lower Station",
    "w": 384,
    "h": 240,
    "paths": [
      [
        5,
        1,
        15,
        6
      ],
      [
        5,
        5,
        20,
        6
      ],
      [
        16,
        1,
        24,
        4
      ],
      [
        14,
        3,
        18,
        6
      ],
      [
        13,
        7,
        14,
        8
      ],
      [
        5,
        8,
        19,
        9
      ],
      [
        5,
        9,
        10,
        12
      ],
      [
        8,
        8,
        19,
        15
      ],
      [
        2,
        11,
        10,
        13
      ]
    ],
    "spawn": {
      "x": 200,
      "y": 184
    },
    "mapAnchor": [
      72.424,
      173.534
    ],
    "art": [
      {
        "file": "mountain-v50/open_return.png",
        "x": 113,
        "y": 145,
        "w": 60,
        "h": 64,
        "block": [
          117,
          184,
          52,
          23
        ]
      },
      {
        "file": "mountain-v50/operator_hut.png",
        "x": 32,
        "y": 198,
        "w": 44,
        "h": 38,
        "block": [
          34,
          213,
          40,
          22
        ]
      },
      {
        "file": "mountain-v50/smo.png",
        "x": 283,
        "y": 165,
        "w": 76,
        "h": 60,
        "block": [
          288,
          183,
          66,
          39
        ]
      },
      {
        "file": "mountain-v50/map-board.png",
        "x": 260,
        "y": 46,
        "w": 54,
        "h": 41,
        "block": [
          262,
          56,
          50,
          29
        ]
      },
      {
        "file": "mountain-v50/bench.png",
        "x": 319,
        "y": 72,
        "w": 30,
        "h": 14,
        "block": [
          320,
          79,
          28,
          7
        ]
      },
      {
        "file": "mountain-v50/jakes-lower-base.png",
        "x": 184,
        "y": 140,
        "w": 68,
        "h": 31,
        "block": [
          215,
          163,
          6,
          8
        ]
      }
    ],
    "landmarks": [
      {
        "type": "mountainLift",
        "name": "Board Jake’s Lift – base",
        "x": 218,
        "y": 181,
        "lift": "jakes",
        "reach": 30,
        "anchors": [[218,154],[187,178],[174,208],[143,214],[145,137]]
      },
      {
        "type": "jakesLiftie",
        "name": "Jake’s lift operator",
        "x": 182,
        "y": 193,
        "lift": "jakes",
        "reach": 25
      },
      {
        "type": "smoEntrance",
        "name": "SMO 2.0",
        "x": 279,
        "y": 200,
        "lines": [
          "SMO 2.0 · Rentals and retail",
          "The main ski shop is in the village."
        ]
      },
      {
        "type": "board",
        "name": "Trail Map",
        "x": 287,
        "y": 90
      },
      {
        "type": "summitBench",
        "name": "Bench",
        "x": 334,
        "y": 91
      },
      {
        "type": "mountainInfo",
        "name": "Road crossing",
        "x": 232,
        "y": 105,
        "lines": [
          "Walk across the marked crossing.",
          "Look both ways!"
        ]
      }
    ],
    "exits": [],
    "arrivalLanes": [
      {
        "route": "maverick",
        "difficulty": "blue",
        "side": "R",
        "edgeTile": [
          24,
          2
        ],
        "x": 352,
        "y": 24,
        "aliases": [
          "sunnyside"
        ]
      }
    ],
    "arrivals": {
      "maverick": {
        "x": 352,
        "y": 24
      },
      "sunnyside": {
        "x": 352,
        "y": 24
      }
    },
    "road": true
  },
  "flatheadUpper": {
    "name": "Flathead Upper Station",
    "w": 384,
    "h": 240,
    "paths": [
      [
        6,
        4,
        19,
        12
      ],
      [
        1,
        4,
        8,
        6
      ],
      [
        17,
        4,
        24,
        6
      ],
      [
        17,
        9,
        24,
        11
      ],
      [
        8,
        11,
        11,
        15
      ],
      [
        14,
        11,
        17,
        15
      ],
      [
        10,
        1,
        15,
        5
      ]
    ],
    "spawn": {
      "x": 184,
      "y": 120
    },
    "mapAnchor": [
      149.64,
      63.444
    ],
    "art": [
      {
        "file": "mountain-v50/open_return.png",
        "x": 149,
        "y": 0,
        "w": 62,
        "h": 64,
        "block": [
          153,
          39,
          54,
          23
        ]
      },
      {
        "file": "mountain-v50/map-board.png",
        "x": 223,
        "y": 77,
        "w": 54,
        "h": 41,
        "block": [
          225,
          87,
          50,
          29
        ]
      },
      {
        "file": "mountain-v50/bench.png",
        "x": 235,
        "y": 127,
        "w": 30,
        "h": 14,
        "block": [
          236,
          134,
          28,
          7
        ]
      },
      {
        "file": "mountain-v50/flathead-upper-bishops-cat-track.png",
        "x": 16,
        "y": 48,
        "w": 68,
        "h": 31,
        "block": [
          47,
          71,
          6,
          8
        ]
      },
      {
        "file": "mountain-v50/flathead-upper-juniors.png",
        "x": 302,
        "y": 128,
        "w": 68,
        "h": 31,
        "block": [
          333,
          151,
          6,
          8
        ]
      },
      {
        "file": "mountain-v50/flathead-upper-grizzly-bowl.png",
        "x": 82,
        "y": 176,
        "w": 68,
        "h": 31,
        "block": [
          113,
          199,
          6,
          8
        ]
      },
      {
        "file": "mountain-v50/flathead-upper-grizzly-ridge.png",
        "x": 216,
        "y": 176,
        "w": 68,
        "h": 31,
        "block": [
          247,
          199,
          6,
          8
        ]
      },
      {
        "file": "mountain-v50/flathead-upper-station.png",
        "x": 143,
        "y": 66,
        "w": 61,
        "h": 31,
        "block": [
          170,
          89,
          6,
          8
        ]
      }
    ],
    "landmarks": [
      {
        "type": "board",
        "name": "Trail Map",
        "x": 250,
        "y": 120
      },
      {
        "type": "summitBench",
        "name": "Bench",
        "x": 250,
        "y": 143
      },
      {
        "type": "mountainInfo",
        "name": "Flathead Upper Station",
        "x": 174,
        "y": 100,
        "lines": [
          "Flathead Upper Station",
          "Most descents here are advanced."
        ]
      },
      {
        "route": "bishops-cat-track",
        "name": "Bishop’s Cat Track",
        "difficulty": "black",
        "x": 50,
        "y": 82,
        "type": "mountainTrail",
        "routeSign": true
      },
      {
        "route": "juniors",
        "name": "Junior’s",
        "difficulty": "black",
        "x": 336,
        "y": 162,
        "type": "mountainTrail",
        "routeSign": true
      },
      {
        "route": "grizzly-bowl",
        "name": "Grizzly Bowl",
        "difficulty": "black",
        "x": 116,
        "y": 210,
        "type": "mountainTrail",
        "routeSign": true
      },
      {
        "route": "grizzly-ridge",
        "name": "Grizzly Ridge",
        "difficulty": "black",
        "x": 250,
        "y": 210,
        "type": "mountainTrail",
        "routeSign": true
      }
    ],
    "exits": [
      {
        "route": "bishops-cat-track",
        "name": "Bishop’s Cat Track",
        "difficulty": "black",
        "side": "left",
        "x": 12,
        "y": 72,
        "edgeTile": [
          1,
          5
        ],
        "type": "mountainTrail"
      },
      {
        "route": "juniors",
        "name": "Junior’s",
        "difficulty": "black",
        "side": "right",
        "x": 372,
        "y": 152,
        "edgeTile": [
          24,
          10
        ],
        "type": "mountainTrail"
      },
      {
        "route": "grizzly-bowl",
        "name": "Grizzly Bowl",
        "difficulty": "black",
        "side": "down",
        "x": 136,
        "y": 232,
        "edgeTile": [
          9,
          15
        ],
        "type": "mountainTrail"
      },
      {
        "route": "grizzly-ridge",
        "name": "Grizzly Ridge",
        "difficulty": "black",
        "side": "down",
        "x": 232,
        "y": 232,
        "edgeTile": [
          15,
          15
        ],
        "type": "mountainTrail"
      }
    ],
    "arrivalLanes": [
      {
        "route": "amys-ridge",
        "difficulty": "blue",
        "side": "R",
        "edgeTile": [
          24,
          5
        ],
        "x": 352,
        "y": 72,
        "aliases": [
          "bishops-bowl"
        ]
      }
    ],
    "arrivals": {
      "amys-ridge": {
        "x": 352,
        "y": 72
      },
      "bishops-bowl": {
        "x": 352,
        "y": 72
      }
    }
  },
  "flatheadLower": {
    "name": "Flathead Lower Station",
    "w": 384,
    "h": 240,
    "paths": [
      [
        6,
        4,
        19,
        12
      ],
      [
        17,
        4,
        24,
        6
      ],
      [
        17,
        9,
        24,
        11
      ],
      [
        1,
        10,
        8,
        12
      ],
      [
        11,
        1,
        15,
        6
      ]
    ],
    "spawn": {
      "x": 200,
      "y": 120
    },
    "mapAnchor": [
      85.8,
      114.674
    ],
    "art": [
      {
        "file": "mountain-v50/open_drive.png",
        "x": 169,
        "y": 0,
        "w": 62,
        "h": 64,
        "block": [
          173,
          39,
          54,
          23
        ]
      },
      {
        "file": "mountain-v50/operator_hut.png",
        "x": 83,
        "y": 52,
        "w": 38,
        "h": 32,
        "block": [
          85,
          65,
          34,
          17
        ]
      },
      {
        "file": "mountain-v50/map-board.png",
        "x": 252,
        "y": 77,
        "w": 54,
        "h": 41,
        "block": [
          254,
          87,
          50,
          29
        ]
      },
      {
        "file": "mountain-v50/bench.png",
        "x": 264,
        "y": 128,
        "w": 30,
        "h": 14,
        "block": [
          265,
          135,
          28,
          7
        ]
      },
      {
        "file": "mountain-v50/flathead-lower-sunnyside.png",
        "x": 16,
        "y": 144,
        "w": 68,
        "h": 31,
        "block": [
          47,
          167,
          6,
          8
        ]
      },
      {
        "file": "mountain-v50/flathead-lower-lift.png",
        "x": 175,
        "y": 68,
        "w": 68,
        "h": 31,
        "block": [
          206,
          91,
          6,
          8
        ]
      }
    ],
    "landmarks": [
      {
        "type": "mountainLift",
        "name": "Flathead Lift",
        "x": 200,
        "y": 64,
        "lift": "flathead"
      },
      {
        "type": "board",
        "name": "Trail Map",
        "x": 279,
        "y": 120
      },
      {
        "type": "summitBench",
        "name": "Bench",
        "x": 279,
        "y": 144
      },
      {
        "type": "mountainInfo",
        "name": "Flathead operator",
        "x": 126,
        "y": 84,
        "lines": [
          "Flathead Lift.",
          "Take Sunnyside to return to the front mountain."
        ]
      },
      {
        "route": "sunnyside",
        "name": "Sunnyside Cat Track",
        "difficulty": "green",
        "x": 50,
        "y": 178,
        "type": "mountainTrail",
        "routeSign": true
      }
    ],
    "exits": [
      {
        "route": "sunnyside",
        "name": "Sunnyside Cat Track",
        "difficulty": "green",
        "side": "left",
        "x": 12,
        "y": 168,
        "edgeTile": [
          1,
          11
        ],
        "type": "mountainTrail"
      }
    ],
    "arrivalLanes": [
      {
        "route": "long-hollow",
        "difficulty": "blue",
        "side": "R",
        "edgeTile": [
          24,
          5
        ],
        "x": 352,
        "y": 72,
        "aliases": [
          "pipeline",
          "grizzly-bowl",
          "grizzly-ridge",
          "bishops-cat-track",
          "redfinger",
          "drop-out",
          "tombstone"
        ]
      },
      {
        "route": "lone-pine",
        "difficulty": "blue",
        "side": "R",
        "edgeTile": [
          24,
          10
        ],
        "x": 352,
        "y": 152,
        "aliases": []
      }
    ],
    "arrivals": {
      "long-hollow": {
        "x": 352,
        "y": 72
      },
      "pipeline": {
        "x": 352,
        "y": 72
      },
      "grizzly-bowl": {
        "x": 352,
        "y": 72
      },
      "grizzly-ridge": {
        "x": 352,
        "y": 72
      },
      "bishops-cat-track": {
        "x": 352,
        "y": 72
      },
      "redfinger": {
        "x": 352,
        "y": 72
      },
      "drop-out": {
        "x": 352,
        "y": 72
      },
      "tombstone": {
        "x": 352,
        "y": 72
      },
      "lone-pine": {
        "x": 352,
        "y": 152
      }
    }
  },
  "mandan": {
    "name": "Mandan Hike Landing",
    "w": 384,
    "h": 176,
    "paths": [
      [
        1,
        5,
        8,
        7
      ],
      [
        7,
        4,
        17,
        8
      ],
      [
        10,
        7,
        13,
        11
      ],
      [
        16,
        5,
        24,
        7
      ]
    ],
    "spawn": {
      "x": 120,
      "y": 88
    },
    "mapAnchor": [
      180.04,
      109.006
    ],
    "art": [
      {
        "file": "mountain-v50/mandan-return.png",
        "x": 16,
        "y": 58,
        "w": 56,
        "h": 28,
        "block": [
          41,
          79,
          6,
          7
        ]
      },
      {
        "file": "mountain-v50/Draft-Marmot-Gulch-56x28.png",
        "x": 86,
        "y": 140,
        "w": 56,
        "h": 28,
        "block": [
          111,
          161,
          6,
          7
        ]
      },
      {
        "file": "mountain-v50/Draft-Mandan-56x28.png",
        "x": 272,
        "y": 48,
        "w": 56,
        "h": 28,
        "block": [
          297,
          69,
          6,
          7
        ]
      }
    ],
    "landmarks": [
      {
        "type": "mountainWalk",
        "name": "Back to Ray’s Summit",
        "difficulty": "walk",
        "x": 44,
        "y": 89,
        "to": {
          "area": "raySummit",
          "x": 350,
          "y": 88
        },
        "routeSign": true
      },
      {
        "route": "marmot-gulch",
        "name": "Marmot Gulch",
        "difficulty": "black",
        "x": 114,
        "y": 169,
        "type": "mountainTrail",
        "routeSign": true
      },
      {
        "route": "mandan",
        "name": "Mandan",
        "difficulty": "blue",
        "x": 300,
        "y": 79,
        "type": "mountainTrail",
        "routeSign": true
      }
    ],
    "exits": [
      {
        "type": "mountainWalk",
        "name": "Back to Ray’s Summit",
        "difficulty": "walk",
        "side": "left",
        "x": 12,
        "y": 88,
        "edgeTile": [
          1,
          6
        ],
        "to": {
          "area": "raySummit",
          "x": 350,
          "y": 88
        }
      },
      {
        "route": "marmot-gulch",
        "name": "Marmot Gulch",
        "difficulty": "black",
        "side": "down",
        "x": 184,
        "y": 168,
        "edgeTile": [
          12,
          11
        ],
        "type": "mountainTrail"
      },
      {
        "route": "mandan",
        "name": "Mandan",
        "difficulty": "blue",
        "side": "right",
        "x": 372,
        "y": 88,
        "edgeTile": [
          24,
          6
        ],
        "type": "mountainTrail"
      }
    ],
    "arrivalLanes": [],
    "arrivals": {}
  }
};

// Build 53: distinct departure through Cassidy's Traverse and Sunnyside proper.
{
 const base=SUNDANCE_HUBS.redsBase;
 // User's compact Red's plaza: one visible lift, native-size map, bench beside post.
 base.art=base.art.filter(a=>!a.file.includes('Rays-Back-Mountain-Arrival-Terminal')&&!a.file.includes('Rays-Return-Monogram'));
 base.landmarks=base.landmarks.filter(e=>e.type!=='redsReturn');
 Object.assign(base.art.find(a=>a.file.endsWith('/map-board.png')),{x:266,y:103,w:68,h:52,block:[269,112,62,41]});
 Object.assign(base.landmarks.find(e=>e.type==='board'),{x:300,y:158});
 Object.assign(base.art.find(a=>a.file.endsWith('/reds-shared-post.png')),{x:184,y:103,w:72,h:48,block:[217,143,6,8]});
 Object.assign(base.landmarks.find(e=>e.type==='mountainDirections'),{x:220,y:154});
 Object.assign(base.art.find(a=>a.file.endsWith('/bench.png')),{x:145,y:135,block:[146,142,28,7]});
 Object.assign(base.landmarks.find(e=>e.type==='summitBench'),{x:160,y:151});
 base.spawn={x:184,y:164};
 const h=SUNDANCE_HUBS.flatheadUpper;
 h.art.push({file:'mountain-v53/cassidys-traverse-right.png',x:302,y:48,w:68,h:31,block:[333,71,6,8]});
 h.landmarks.push({route:'cassidys-traverse',name:'Cassidy’s Traverse',difficulty:'blue',x:336,y:82,type:'mountainTrail',routeSign:true});
 h.exits.push({route:'cassidys-traverse',name:'Cassidy’s Traverse',difficulty:'blue',side:'right',x:372,y:72,edgeTile:[24,5],type:'mountainTrail'});
 for(const e of [...SUNDANCE_HUBS.redsBase.exits,...SUNDANCE_HUBS.redsBase.landmarks])if(e.route==='sunnyside'){e.route='sunnyside-reds';e.name='Sunnyside'}
}
// Build 54: the second approach to the Mandan ridge is a real uphill connector.
{
 const mandan=SUNDANCE_HUBS.mandan;
 mandan.paths.push([16,7,23,10]);
 mandan.art.push({file:'mountain-v50/Draft-Boot-Hill-56x28.png',x:270,y:111,w:56,h:28,block:[295,131,6,8]});
 mandan.landmarks.push({type:'mountainTrail',route:'boot-hill',name:'Boot Hill',difficulty:'black',x:298,y:142,routeSign:true});
 SUNDANCE_HUBS.mandanHikeBase={
  name:'Roundup · Mandan Hike',w:192,h:144,paths:[[2,3,11,8]],spawn:{x:96,y:88},mapAnchor:[184,117],
  art:[{file:'mountain-v50/Draft-Mandan-Hike-56x28.png',x:68,y:32,w:56,h:28,block:[93,52,7,8]}],
  landmarks:[{type:'mountainWalk',name:'Start Mandan Hike',x:96,y:69,to:{area:'mandan',x:120,y:88},routeSign:true},{type:'mountainTrail',route:'roundup',name:'Roundup',difficulty:'blue',x:146,y:135,routeSign:true}],
  // There is no lift here: the way back is on down Roundup, by the sign or off the bottom edge.
  exits:[{route:'roundup',name:'Roundup',difficulty:'blue',side:'down',x:96,y:136,reach:80,edgeTile:[7,9],type:'mountainTrail'}],arrivalLanes:[],arrivals:{}
 };
 SUNDANCE_HUBS.mandanHikeBase.art.push({file:'mountain-v50/Draft-Roundup-56x28.png',x:118,y:110,w:56,h:28,block:[143,128,6,8]});
 const lift= SUNDANCE_HUBS.redsBase.art.find(a=>a.file.endsWith('/Reds-Liftie.png'));
 Object.assign(lift,{x:247,y:70,w:16,h:28});
}
// Jake’s upper-village parking: retain the established road, crossing, shuttle,
// lift approaches and return lanes. Reuse the established ticket booth art
// for the confirmed historical upper-lot ticket booth.
{
 const h=SUNDANCE_HUBS.jakesLower;
 const base=h.art.find(a=>a.file==='mountain-v50/open_return.png');
 Object.assign(base,{file:'mountain-v50/jakes-historic-base.png',x:111,y:141,w:65,h:68,block:[117,184,52,23]});
 h.art=h.art.filter(a=>a.file!=='mountain-v50/operator_hut.png');
 const upper=SUNDANCE_HUBS.jakesUpper;
 upper.art.push({file:'mountain-v50/jakes-historic-upper.png',x:143,y:5,w:76,h:60,block:[149,43,64,20]});
 // Plowed, salted and driven on all day: patchy slush along the road. It slows Blake and never blocks him.
 h.slush=[[60,120,46,6],[158,88,24,6],[208,91,20,6],[264,88,30,6],[340,90,30,5],[178,119,26,7],[208,104,15,8],[240,121,28,8],[306,119,30,6],[352,124,22,7]];
 h.parking=[{x:8,y:16,w:122,h:52,name:'Boneyard East'},{x:8,y:128,w:122,h:52,name:'Boneyard West'}];
 h.paths.push([1,2,9,5],[1,9,9,12],[9,2,13,5]);
 for(const [row,top] of [['east',26],['west',138]])for(let i=0;i<4;i++){
  const x=14+i*29;
  h.art.push({file:'car'+(i+1)+'.png',x,y:top,w:21,h:28,block:[x+3,top+3,15,23]});
 }
 h.art.push({file:'booth.png',x:153,y:16,w:40,h:46,block:[157,33,32,27]});
 h.landmarks.push({type:'ticket',name:'Jake’s Tickets',x:174,y:67,reach:21});
 h.art.push({file:'mountain-v50/midload.png',x:201,y:17,w:48,h:38,block:[204,35,42,17]});
 h.art.push({file:'mountain-v50/jakes-lower-mid-load.png',x:197,y:54,w:55,h:25,block:[221,72,6,6]});
 h.landmarks.push({type:'mountainLift',name:'Board Jake’s Lift – mid-load',x:224,y:85,lift:'jakes-mid',reach:25,anchors:[[224,58],[208,77],[240,77]]});
 h.landmarks.push({type:'jakesMidLiftie',name:'Mid-load lift operator',x:256,y:42,lift:'jakes-mid',reach:17});
}
// Separate game-scale patrol cabin at the documented Red’s Summit first-aid location.
{
 const h=SUNDANCE_HUBS.redsSummit;
 h.paths.push([15,2,19,6]);
 h.art.push({file:'lift-v35/ski-patrol-shack.png',x:239,y:8,w:65,h:43,block:[243,29,57,23]});
 h.landmarks.push({type:'summitPatrolDoor',name:'Ski Patrol first aid',x:271,y:59,reach:17});
 h.landmarks.push({type:'summitPatroller',name:'Ski Patrol',x:241,y:65,reach:16});
}
// Approved historical Flathead lower clearing; paths are schematic of the
// Ray’s-era map and the 2015 A-frame, operator hut and tension shed photographs.
{
 const h=SUNDANCE_HUBS.flatheadLower;
 h.paths=[[6,4,19,12],[17,2,24,7],[16,9,24,13],[1,9,11,13],[10,1,16,6],[10,8,14,11]];
 h.visualPaths=[{points:[[383,40],[342,61],[307,75],[269,104],[229,116]],width:38},{points:[[383,168],[348,170],[299,164],[268,142],[270,120],[229,116]],width:38},{points:[[194,123],[155,136],[102,159],[51,174],[0,190]],width:39},{points:[[205,136],[191,117],[183,94]],width:65}];
 h.visualClearing=[107,82,164,83];
 h.spawn={x:229,y:116};
 h.art=[
  {file:'mountain-v50/flathead-historic-terminal.png',x:141,y:17,w:86,h:86,block:[149,78,70,25]},
  {file:'mountain-v50/flathead-lower-lift.png',x:231,y:25,w:68,h:31,block:[262,48,6,8]},
  {file:'mountain-v50/flathead-historic-hut.png',x:92,y:59,w:42,h:36,block:[96,77,34,18]},
  {file:'mountain-v50/flathead-historic-shed.png',x:159,y:124,w:48,h:37,block:[163,144,40,17]},
  {file:'mountain-v50/map-board.png',x:279,y:120,w:43,h:33,block:[281,129,39,23]},
  {file:'mountain-v50/bench.png',x:286,y:183,w:30,h:14,block:[287,190,28,7]},
  {file:'mountain-v50/flathead-lower-sunnyside.png',x:16,y:144,w:68,h:31,block:[47,167,6,8]}
 ];
 h.cables=[[[178,99],[176,128]],[[184,99],[183,128]],[[190,99],[190,128]]];
 h.queueRope={x:219,y:133,posts:[219,239,259]};
 h.landmarks=[
  {type:'mountainLift',name:'Flathead Lift',x:229,y:108,lift:'flathead',reach:25,anchors:[[220,111],[237,120]]},
  {type:'flatheadLiftie',name:'Flathead lift operator',x:133,y:106,lift:'flathead',reach:18},
  {type:'mountainInfo',name:'Machinery shed',x:184,y:169,lines:['Staff only. The old lift’s cables run into this enclosure.']},
  {type:'board',name:'Trail Map',x:300,y:155},
  {type:'summitBench',name:'Bench',x:301,y:199},
  {route:'sunnyside',name:'Sunnyside Cat Track',difficulty:'green',x:50,y:178,type:'mountainTrail',routeSign:true}
 ];
 h.exits=[{...h.exits[0],x:12,y:184,edgeTile:[1,12]}];
 h.arrivalLanes=h.arrivalLanes.map(a=>a.route==='lone-pine'?{...a,edgeTile:[24,11],y:168}:{...a,edgeTile:[24,3],y:40});
 for(const [k,a] of Object.entries(h.arrivals))h.arrivals[k]={...a,y:k==='lone-pine'?168:40};
}
/* All coordinates remain at native game scale. Art is drawn at the designed sizes with
   interpolation disabled; loading is deferred until the host installs the scenes. */
const mountainHubImages = new Map();
// Summit operators stand beside the unload station: no uphill boarding prompt.
for(const [id,x,y] of [['jakesUpper',130,60],['flatheadUpper',221,60]])SUNDANCE_HUBS[id].landmarks.push({type:'summitLiftie',name:'Summit liftie',x,y,reach:16});
function installMountainHubs(){
 for (const [id,h] of Object.entries(SUNDANCE_HUBS)){
  // The source artwork uses one-based 16px tiles; inclusive path rectangles.
  const rects=h.paths.map(([x1,y1,x2,y2])=>[(x1-1)*16,(y1-1)*16,(x2-x1+1)*16,(y2-y1+1)*16]);
  scene(id,h.w,h.h,s=>{
   snow(s);
   if(h.visualPaths){ctx.save();ctx.strokeStyle='#d0e4ef';ctx.fillStyle='#d0e4ef';ctx.lineJoin='round';for(const line of h.visualPaths){ctx.lineWidth=line.width;ctx.beginPath();line.points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke()}if(h.visualClearing){let [x,y,w,ht]=h.visualClearing;ctx.beginPath();ctx.ellipse(x+w/2,y+ht/2,w/2,ht/2,0,0,Math.PI*2);ctx.fill()}ctx.restore()}else winterPaths(rects);
   // Inbound and outbound lanes erase the perimeter wall only where the
   // actual signed path crosses it. No lift cable becomes a walking portal.
   const lanes=[...h.exits,...h.arrivalLanes];
   s.obstacles=s.obstacles.filter(o=>!lanes.some(e=>{
    const side=({L:'left',R:'right',D:'down',U:'up'})[e.side]||e.side;
    const [tx,ty]=e.edgeTile||[];
    if(!tx)return false;
    const cx=(tx-1)*16+8,cy=(ty-1)*16+8;
    if(side==='left'||side==='right'){
     const edge=side==='left'?o.x<16:o.x+o.w>h.w-16;
     return edge&&o.y<cy+20&&o.y+o.h>cy-20;
    }
    const edge=side==='up'?o.y<16:o.y+o.h>h.h-16;
    return edge&&o.x<cx+20&&o.x+o.w>cx-20;
   }));
   // A few natural snow-covered trees frame the compact station without
   // encroaching on the approved clearing or signage.
   const grovePoints=[];
   for(let y=22;y<h.h-26;y+=28)for(let x=20;x<h.w-26;x+=32){
    if((x+3*y+id.length)%5>2)continue;
    const overlapsPath=rects.some(([a,b,w,k])=>x+17>a&&x-4<a+w&&y+23>b&&y-6<b+k);
    const overlapsArt=h.art.some(a=>x+18>a.x&&x-5<a.x+a.w&&y+24>a.y&&y-5<a.y+a.h);
    const shuttlePullout=id==='jakesLower'&&x-5<145&&x+18>0&&y-6<96&&y+24>48;
    if(!overlapsPath&&!overlapsArt&&!shuttlePullout)grovePoints.push([x,y]);
   }
   grove(s,id==='redsBase'?grovePoints.filter(([x,y])=>x!==340||y!==78):grovePoints);if(id==='redsBase')block(s,340,81,14,12);
   // Trees the road or pullout would slice are removed whole.
   if(h.road&&typeof clearCutTrees==='function')clearCutTrees(id==='jakesLower'?[[0,96,h.w,16],[0,48,145,48]]:[[0,96,h.w,16]],0);
   if(h.road){
    // Jake’s road crossing: walk through the marked gap only.
    ctx.fillStyle='#aaa79e';ctx.fillRect(0,96,h.w,16);
    ctx.fillStyle='#e9dfc5';for(let x=2;x<h.w;x+=14)ctx.fillRect(x,103,7,1);
    ctx.fillStyle='#ece7da';ctx.fillRect(192,96,32,16);
    ctx.fillStyle='#a5a197';for(let y=98;y<112;y+=4)ctx.fillRect(192,y,32,2);
    block(s,0,96,192,16);block(s,224,96,h.w-224,16);
   }
   if(h.slush)drawSlush(h.slush);
   if(h.cables){ctx.save();ctx.strokeStyle='#476d66';ctx.lineWidth=1;for(const [[x,y],[xx,yy]] of h.cables){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(xx,yy);ctx.stroke()}ctx.restore()}
   if(h.queueRope){const {x,y,posts}=h.queueRope;ctx.fillStyle='#745846';for(const a of posts)ctx.fillRect(a,y,2,9);ctx.fillStyle='#b77d95';ctx.fillRect(x+1,y+2,posts.at(-1)-x+1,1)}
   for(const lot of h.parking||[]){
    ctx.fillStyle='#c4d0ce';ctx.fillRect(lot.x,lot.y,lot.w,lot.h);
    ctx.fillStyle='#b1bebd';ctx.fillRect(lot.x+2,lot.y+2,lot.w-4,lot.h-4);
    ctx.fillStyle='#e7e8d6';for(let i=1;i<=3;i++)ctx.fillRect(lot.x+i*29,lot.y+9,1,29);
    label(s,lot.x+lot.w/2,lot.y+3,lot.name,66);
   }
   for(const a of h.art)if(a.block)block(s,...a.block);
   for(const e of [...h.landmarks,...h.exits]){
    add(s,e.x,e.y,e.type,e.name);
    Object.assign(s.entities.at(-1),e);
   }
   // Arrival arrows are deliberately distinct from departure arrows.
   // They identify traversable arrival snow, not gates to ski uphill.
   function laneArrow(e,inbound){
    const side=({L:'left',R:'right',D:'down',U:'up'})[e.side]||e.side;
    const [tx,ty]=e.edgeTile, cx=(tx-1)*16+8,cy=(ty-1)*16+8;
    let x=cx,y=cy;
    if(side==='left')x=14;if(side==='right')x=h.w-15;
    if(side==='up')y=12;if(side==='down')y=h.h-10;
    let [dx,dy]=({left:[-1,0],right:[1,0],up:[0,-1],down:[0,1]})[side];
    if(inbound){dx=-dx;dy=-dy;}
    ctx.fillStyle=({blue:'#397eae',black:'#3a404a',green:'#377b59',walk:'#5a7e80'})[e.difficulty]||'#397eae';
    for(let i=-5;i<=5;i++)ctx.fillRect(x+dx*i,y+dy*i,2,2);
    for(let j=1;j<=4;j++)for(const d of [-1,1])ctx.fillRect(x+dx*(5-j)+dy*j*d,y+dy*(5-j)+dx*j*d,2,2);
   }
   for(const e of h.exits)laneArrow(e,false);
   for(const a of h.arrivalLanes)laneArrow(a,true);
  });
  if(typeof Image!=='undefined')for(const a of h.art){
   if(mountainHubImages.has(a.file))continue;
   let im=new Image();im.src='assets/world/'+a.file;mountainHubImages.set(a.file,im);
  }
 }
}
function drawMountainHub(id){
 const h=SUNDANCE_HUBS[id];if(!h)return;
 ctx.imageSmoothingEnabled=false;
 for(const a of h.art){
  if(id==='redsBase'&&a.file.endsWith('/Reds-Liftie.png')&&typeof liftOpsAway==='function'&&liftOpsAway({type:'mountainLiftie'}))continue;
  const im=mountainHubImages.get(a.file);
  if(im&&im.complete&&im.naturalWidth){
   const kind=({'mountain-v50/jakes-lower-base.png':'base','mountain-v50/jakes-lower-mid-load.png':'mid','mountain-v50/jakes-upper-station.png':'upper'})[a.file];
   if(kind&&typeof SundanceLiftRide!=='undefined'&&SundanceLiftRide.drawJakeSign)SundanceLiftRide.drawJakeSign(ctx,im,a.x,a.y,a.w,a.h,kind);
   else ctx.drawImage(im,a.x,a.y,a.w,a.h);
  }
 }
}

// Flathead Upper shows no lift terminal.
SUNDANCE_HUBS.flatheadUpper.art=SUNDANCE_HUBS.flatheadUpper.art.filter(a=>a.file!=='mountain-v50/open_return.png');

// Slush is [center x, center y, half width, half height].
const slushNoise=(x,y)=>Math.abs(Math.sin(x*12.9898+y*78.233)*43758.5453)%1;
function hubSlush(id,x,y){return !!(typeof SUNDANCE_HUBS!=='undefined'&&SUNDANCE_HUBS[id]?.slush?.some(([a,b,w,h])=>((x-a)/w)**2+((y-b)/h)**2<=1))}
function drawSlush(patches){
 for(const [a,b,w,h] of patches)for(let y=b-h;y<=b+h;y+=2)for(let x=a-w;x<=a+w;x+=2){
  const d=((x-a)/w)**2+((y-b)/h)**2,n=slushNoise(x,y),m=slushNoise(Math.floor(x/8),Math.floor(y/4));
  if(d>1||n>1.35-d)continue;
  ctx.fillStyle=m>.72&&d<.6?(n>.5?'#8d959a':'#7f888e'):n>.86?'#f4f8f9':n>.62?'#b9bdbb':n>.12?'#cbd0cf':'#9c9384';ctx.fillRect(x,y,2,2)}
}
