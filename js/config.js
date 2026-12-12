// -- CONSTANTS --

// Canvas dimensiosn, gravity values, and floor pos.
const W = 1000;
const H = 800;
const G = 0.34;
const BALL_G = 0.34;
const FLOOR = 750;

//Entity dimensions for players, ball, net, arms.
const PW = 80;
const PH = 200;
const NW = 126;
const NH = 466;
const AW = 44;
const AL = 178;
const BR = 25;

// Assets Obj. 
const FILES = {
  ball: ["volleyball.png"],
  ballGold: ["volleyballGold.png"],
  net: ["net.png"],
  leftArrow: ["leftArrow.png"],
  rightArrow: ["rightArrow.png"],
  blueArm: ["blueArms.png", "blueArm.png"],
  redArm: ["redArms.png", "redArm.png"],
  blue1: ["blueP1.png"],
  blue2: ["blueP2.png"],
  blue3: ["blueP3.png"],
  red1: ["redP1.png"],
  red2: ["redP2.png"],
  red3: ["redP3.png"]
};

// -- SETUP -- 

// Starting positions, teams, keybinds, and assets by player count.
const CFGS = {
  2: [
    [220, "blue", "1", "blue1"],
    [W - 220, "red", "0", "red1"]
  ],
  4: [
    [160, "blue", "1", "blue1"],
    [300, "blue", "a", "blue2"],
    [W - 160, "red", "0", "red1"],
    [W - 300, "red", "l", "red1"]
  ],
  6: [
    [100, "blue", "1", "blue1"],
    [220, "blue", "a", "blue2"],
    [340, "blue", "c", "blue3"],
    [W - 100, "red", "0", "red1"],
    [W - 220, "red", "l", "red2"],
    [W - 340, "red", "b", "red3"]
  ]
};