'use strict';
// Reduce only the opening wave of the first calendar night. Later waves keep
// their existing counts, HP and contact damage, including injury recovery nights.
EW.openingWaveCount=(s,wave,count)=>s.player.nights===0&&s.daynight.day===1&&!(s.curses?.deaths)&&wave===1?count-1:count;
