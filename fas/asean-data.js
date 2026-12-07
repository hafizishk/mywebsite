/* The Lions' regional tournaments, for the app's international screen. Read on 7 December 2026. Sources and what
   could not be confirmed: docs/ASEAN.md.
     Group tables, ASEAN Hyundai Cup 2026: https://aseanutdfc.com/asean-championship/standings (the organiser's page)
     Matches, ASEAN Hyundai Cup 2026: https://en.wikipedia.org/wiki/2026_ASEAN_Championship, which copies the organiser's
       match pages (aseanutdfc.com/asean-championship/match/...); every score was checked against the organiser's table.
     FIFA ASEAN Cup 2026: FIFA's release of 10 September 2026 (dates, hosts, teams, format); tables and matches from
       https://en.wikipedia.org/wiki/2026_FIFA_ASEAN_Cup, which copies FIFA's match centre (fifa.com, competition 10013).
       FIFA's own match centre could not be read by this tool, so its figures are SECOND-HAND until someone opens it.
     Singapore's results in both: fas.org.sg match reports.
   TOP.asean = {read, comps: [...]}; each entry is shaped like the entries in comps-data.js:
     {id, name, short, cat, season, from, to, status, page, hosts, champion, note,
      teams: [{id, name, flag, guest}]   id is the FIFA three-letter code; flag is the official file under assets/, or
                                         null where there is no file yet (the app then shows the code in a plain chip)
      tables: [{name, rows: [[team id, P, W, D, L, GF, GA, GD, Pts]]}]
      matches: [{date, time, round, group, home, away, score, venue, tie, leg, aet, pens}]}   oldest first
   date and time are Singapore time (the sources give local time; converted here). time is null where the source's
   figure looked like the actual whistle rather than the scheduled kick-off. round for a group match is the matchday,
   counted from the dates (the organisers do not number them on the pages read). tie links the legs of a knockout tie. */
var TOP = window.TOP || (window.TOP = {});
TOP.asean = {
read: '2026-12-07',
comps: [
{"id":"ahc26","name":"ASEAN Hyundai Cup 2026","short":"ASEAN Hyundai Cup","cat":"ASEAN Championship","season":"2026","from":"2026-07-24","to":"2026-08-26","status":"finished",
 "page":"https://aseanutdfc.com/asean-championship/standings","hosts":"Home and away across the region","champion":"VIE",
 "format":"Two groups of five; each nation plays the other four once, two at home and two away. The top two of each group go to two-legged semi-finals, then a two-legged final.",
 "teams":[
  {"id":"VIE","name":"Vietnam","flag":null},
  {"id":"SGP","name":"Singapore","flag":"flags/SGP.png"},
  {"id":"IDN","name":"Indonesia","flag":"flags/IDN.png"},
  {"id":"CAM","name":"Cambodia","flag":"flags/KHM.png"},
  {"id":"TLS","name":"Timor-Leste","flag":null},
  {"id":"THA","name":"Thailand","flag":"flags/THA.png"},
  {"id":"MAS","name":"Malaysia","flag":"flags/MAS.png"},
  {"id":"MYA","name":"Myanmar","flag":"flags/MYA.png"},
  {"id":"PHI","name":"Philippines","flag":null},
  {"id":"LAO","name":"Laos","flag":"flags/LAO.png"}],
 "tables":[
  {"name":"Group A","through":2,"rows":[["VIE",4,3,1,0,13,1,12,10],["SGP",4,2,2,0,5,2,3,8],["IDN",4,2,1,1,9,5,4,7],["CAM",4,1,0,3,6,10,-4,3],["TLS",4,0,0,4,0,15,-15,0]]},
  {"name":"Group B","through":2,"rows":[["THA",4,4,0,0,10,0,10,12],["MAS",4,3,0,1,7,3,4,9],["MYA",4,2,0,2,12,7,5,6],["PHI",4,1,0,3,5,7,-2,3],["LAO",4,0,0,4,3,20,-17,0]]}],
 "matches":[
  {"date":"2026-07-24","time":"20:00","round":"Matchday 1","group":"Group A","home":"CAM","away":"SGP","score":[1,2],"venue":"Morodok Techo National Stadium, Phnom Penh"},
  {"date":"2026-07-24","time":"21:30","round":"Matchday 1","group":"Group A","home":"TLS","away":"VIE","score":[0,7],"venue":"Chonburi Stadium, Chonburi"},
  {"date":"2026-07-25","time":"18:00","round":"Matchday 1","group":"Group B","home":"MYA","away":"MAS","score":[1,2],"venue":"Thuwunna Stadium, Yangon"},
  {"date":"2026-07-25","time":"21:00","round":"Matchday 1","group":"Group B","home":"LAO","away":"THA","score":[0,5],"venue":"New Laos National Stadium, Vientiane"},
  {"date":"2026-07-27","time":"19:00","round":"Matchday 2","group":"Group A","home":"SGP","away":"TLS","score":[2,0],"venue":"Jalan Besar Stadium"},
  {"date":"2026-07-27","time":"21:30","round":"Matchday 2","group":"Group A","home":"IDN","away":"CAM","score":[5,1],"venue":"Pakansari Stadium, Bogor"},
  {"date":"2026-07-28","time":"18:00","round":"Matchday 2","group":"Group B","home":"PHI","away":"MYA","score":[1,4],"venue":"New Clark City Athletics Stadium, Capas"},
  {"date":"2026-07-28","time":"21:00","round":"Matchday 2","group":"Group B","home":"MAS","away":"LAO","score":[4,0],"venue":"Kuala Lumpur Stadium"},
  {"date":"2026-07-31","time":"18:00","round":"Matchday 3","group":"Group A","home":"TLS","away":"IDN","score":[0,3],"venue":"Chonburi Stadium, Chonburi"},
  {"date":"2026-07-31","time":"21:00","round":"Matchday 3","group":"Group A","home":"VIE","away":"SGP","score":[0,0],"venue":"Mỹ Đình National Stadium, Hanoi"},
  {"date":"2026-08-01","time":"18:00","round":"Matchday 3","group":"Group B","home":"LAO","away":"PHI","score":[1,4],"venue":"New Laos National Stadium, Vientiane"},
  {"date":"2026-08-01","time":"21:00","round":"Matchday 3","group":"Group B","home":"THA","away":"MAS","score":[2,0],"venue":"Rajamangala Stadium, Bangkok"},
  {"date":"2026-08-03","time":"18:30","round":"Matchday 4","group":"Group A","home":"CAM","away":"TLS","score":[3,0],"venue":"Morodok Techo National Stadium, Phnom Penh"},
  {"date":"2026-08-03","time":"21:30","round":"Matchday 4","group":"Group A","home":"IDN","away":"VIE","score":[0,3],"venue":"Pakansari Stadium, Bogor"},
  {"date":"2026-08-04","time":"18:00","round":"Matchday 4","group":"Group B","home":"MYA","away":"LAO","score":[7,2],"venue":"Thuwunna Stadium, Yangon"},
  {"date":"2026-08-04","time":"21:00","round":"Matchday 4","group":"Group B","home":"PHI","away":"THA","score":[0,1],"venue":"New Clark City Athletics Stadium, Capas"},
  {"date":"2026-08-07","time":"21:00","round":"Matchday 5","group":"Group A","home":"VIE","away":"CAM","score":[3,1],"venue":"Mỹ Đình National Stadium, Hanoi"},
  {"date":"2026-08-07","time":"21:00","round":"Matchday 5","group":"Group A","home":"SGP","away":"IDN","score":[1,1],"venue":"Jalan Besar Stadium"},
  {"date":"2026-08-08","time":"21:00","round":"Matchday 5","group":"Group B","home":"THA","away":"MYA","score":[2,0],"venue":"Rajamangala Stadium, Bangkok"},
  {"date":"2026-08-08","time":"21:00","round":"Matchday 5","group":"Group B","home":"MAS","away":"PHI","score":[1,0],"venue":"Kuala Lumpur Stadium"},
  {"date":"2026-08-15","time":"21:00","round":"Semi-finals","tie":"sf1","leg":1,"home":"SGP","away":"THA","score":[1,3],"venue":"Jalan Besar Stadium"},
  {"date":"2026-08-16","time":"21:00","round":"Semi-finals","tie":"sf2","leg":1,"home":"MAS","away":"VIE","score":[0,2],"venue":"Kuala Lumpur Stadium"},
  {"date":"2026-08-18","time":"21:00","round":"Semi-finals","tie":"sf1","leg":2,"home":"THA","away":"SGP","score":[1,2],"venue":"Rajamangala Stadium, Bangkok"},
  {"date":"2026-08-19","time":"21:00","round":"Semi-finals","tie":"sf2","leg":2,"home":"VIE","away":"MAS","score":[2,0],"venue":"Mỹ Đình National Stadium, Hanoi"},
  {"date":"2026-08-22","time":"21:00","round":"Final","tie":"f","leg":1,"home":"THA","away":"VIE","score":[0,2],"venue":"Rajamangala Stadium, Bangkok"},
  {"date":"2026-08-26","time":"21:00","round":"Final","tie":"f","leg":2,"home":"VIE","away":"THA","score":[2,2],"venue":"Mỹ Đình National Stadium, Hanoi"}]},

{"id":"fac26","name":"FIFA ASEAN Cup 2026","short":"FIFA ASEAN Cup","cat":"FIFA","season":"2026","from":"2026-09-25","to":"2026-10-05","status":"finished",
 "page":"https://www.fifa.com/en/tournaments/mens/asean-cup/2026","hosts":"Indonesia: Jakarta and Bandung","champion":"IDN",
 "format":"Two groups of four; each nation plays the other three once. The group winners meet in the final and the runners-up in the bronze final.",
 "note":"The first edition. Its second tier, the FIFA ASEAN Challenge Cup (Brunei Darussalam, Cambodia, Laos, Myanmar, Timor-Leste and Hong Kong, China), was played in Hong Kong from 24 September to 3 October.",
 "teams":[
  {"id":"IDN","name":"Indonesia","flag":"flags/IDN.png"},
  {"id":"MAS","name":"Malaysia","flag":"flags/MAS.png"},
  {"id":"SGP","name":"Singapore","flag":"flags/SGP.png"},
  {"id":"BAN","name":"Bangladesh","flag":"flags/BAN.png","guest":true},
  {"id":"THA","name":"Thailand","flag":"flags/THA.png"},
  {"id":"VIE","name":"Vietnam","flag":null},
  {"id":"PHI","name":"Philippines","flag":null},
  {"id":"PAK","name":"Pakistan","flag":null,"guest":true}],
 "tables":[
  {"name":"Group A","through":1,"rows":[["IDN",3,2,1,0,11,2,9,7],["MAS",3,2,1,0,9,0,9,7],["SGP",3,1,0,2,1,8,-7,3],["BAN",3,0,0,3,2,13,-11,0]]},
  {"name":"Group B","through":1,"rows":[["THA",3,2,0,1,7,2,5,6],["VIE",3,2,0,1,5,4,1,6],["PHI",3,1,1,1,4,4,0,4],["PAK",3,0,1,2,4,10,-6,1]]}],
 "matches":[
  {"date":"2026-09-25","time":"17:00","round":"Matchday 1","group":"Group A","home":"BAN","away":"MAS","score":[0,3],"venue":"Gelora Bung Karno Stadium, Jakarta"},
  {"date":"2026-09-25","time":"21:00","round":"Matchday 1","group":"Group A","home":"IDN","away":"SGP","score":[2,0],"venue":"Gelora Bung Karno Stadium, Jakarta"},
  {"date":"2026-09-26","time":"17:00","round":"Matchday 1","group":"Group B","home":"PAK","away":"THA","score":[0,4],"venue":"Si Jalak Harupat Stadium, Bandung"},
  {"date":"2026-09-26","time":null,"round":"Matchday 1","group":"Group B","home":"VIE","away":"PHI","score":[1,0],"venue":"Si Jalak Harupat Stadium, Bandung"},
  {"date":"2026-09-28","time":"17:00","round":"Matchday 2","group":"Group A","home":"SGP","away":"BAN","score":[1,0],"venue":"Gelora Bung Karno Stadium, Jakarta"},
  {"date":"2026-09-28","time":"20:30","round":"Matchday 2","group":"Group A","home":"MAS","away":"IDN","score":[0,0],"venue":"Gelora Bung Karno Stadium, Jakarta"},
  {"date":"2026-09-29","time":"17:00","round":"Matchday 2","group":"Group B","home":"PHI","away":"PAK","score":[2,2],"venue":"Si Jalak Harupat Stadium, Bandung"},
  {"date":"2026-09-29","time":"20:30","round":"Matchday 2","group":"Group B","home":"THA","away":"VIE","score":[2,0],"venue":"Si Jalak Harupat Stadium, Bandung"},
  {"date":"2026-10-01","time":"20:30","round":"Matchday 3","group":"Group A","home":"IDN","away":"BAN","score":[9,2],"venue":"Gelora Bung Karno Stadium, Jakarta"},
  {"date":"2026-10-01","time":"20:30","round":"Matchday 3","group":"Group A","home":"MAS","away":"SGP","score":[6,0],"venue":"Si Jalak Harupat Stadium, Bandung"},
  {"date":"2026-10-02","time":"17:00","round":"Matchday 3","group":"Group B","home":"VIE","away":"PAK","score":[4,2],"venue":"Gelora Bung Karno Stadium, Jakarta"},
  {"date":"2026-10-02","time":null,"round":"Matchday 3","group":"Group B","home":"THA","away":"PHI","score":[1,2],"venue":"Si Jalak Harupat Stadium, Bandung"},
  {"date":"2026-10-05","time":"17:00","round":"Bronze final","tie":"b","leg":0,"home":"MAS","away":"VIE","score":[1,0],"venue":"Gelora Bung Karno Stadium, Jakarta"},
  {"date":"2026-10-05","time":"21:00","round":"Final","tie":"f","leg":0,"home":"IDN","away":"THA","score":[2,2],"aet":true,"pens":[4,2],"venue":"Gelora Bung Karno Stadium, Jakarta"}]},

{"id":"facc26","name":"FIFA ASEAN Challenge Cup 2026","short":"Challenge Cup","cat":"FIFA","season":"2026","from":"2026-09-24","to":"2026-10-03","status":"finished",
 "page":"https://www.fifa.com/en/tournaments/mens/asean-cup/2026","hosts":"Hong Kong, China","champion":"HKG",
 "format":"Two groups of three; the group winners meet in the final. Singapore did not play in it.",
 "teams":[
  {"id":"HKG","name":"Hong Kong, China","flag":"flags/HKG.png","guest":true},
  {"id":"LAO","name":"Laos","flag":"flags/LAO.png"},
  {"id":"BRU","name":"Brunei Darussalam","flag":null},
  {"id":"CAM","name":"Cambodia","flag":"flags/KHM.png"},
  {"id":"MYA","name":"Myanmar","flag":"flags/MYA.png"},
  {"id":"TLS","name":"Timor-Leste","flag":null}],
 "tables":[
  {"name":"Group A","through":1,"rows":[["HKG",2,2,0,0,6,0,6,6],["LAO",2,1,0,1,3,5,-2,3],["BRU",2,0,0,2,1,5,-4,0]]},
  {"name":"Group B","through":1,"rows":[["CAM",2,1,1,0,3,2,1,4],["MYA",2,1,0,1,2,1,1,3],["TLS",2,0,1,1,2,4,-2,1]]}],
 "matches":[
  {"date":"2026-09-24","time":"17:00","round":"Matchday 1","group":"Group A","home":"LAO","away":"BRU","score":[3,1],"venue":"Mong Kok Stadium, Hong Kong"},
  {"date":"2026-09-24","time":"20:00","round":"Matchday 1","group":"Group B","home":"MYA","away":"TLS","score":[2,0],"venue":"Mong Kok Stadium, Hong Kong"},
  {"date":"2026-09-27","time":"15:00","round":"Matchday 2","group":"Group A","home":"HKG","away":"LAO","score":[4,0],"venue":"Kai Tak Stadium, Hong Kong"},
  {"date":"2026-09-27","time":"18:00","round":"Matchday 2","group":"Group B","home":"CAM","away":"MYA","score":[1,0],"venue":"Kai Tak Stadium, Hong Kong"},
  {"date":"2026-09-30","time":"17:00","round":"Matchday 3","group":"Group B","home":"TLS","away":"CAM","score":[2,2],"venue":"Kai Tak Stadium, Hong Kong"},
  {"date":"2026-09-30","time":"20:00","round":"Matchday 3","group":"Group A","home":"BRU","away":"HKG","score":[0,2],"venue":"Kai Tak Stadium, Hong Kong"},
  {"date":"2026-10-03","time":"18:00","round":"Final","tie":"f","leg":0,"home":"HKG","away":"CAM","score":[2,0],"venue":"Kai Tak Stadium, Hong Kong"}]}
]};
