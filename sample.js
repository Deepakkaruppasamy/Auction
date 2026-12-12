// Sample data loaded into every new room. Edit freely in the Setup screen.

exports.TEAMS = `Chennai Kings, CHE, #f9cd05
Mumbai Indians, MUM, #004ba0
Bengaluru Challengers, BLR, #d1171b
Kolkata Riders, KOL, #6a3fb5
Delhi Capitals, DEL, #17479e
Punjab Kings, PUN, #ed1b24
Rajasthan Royals, RAJ, #ea1a85
Hyderabad Risers, HYD, #f26522
Lucknow Giants, LKO, #00a6e0
Gujarat Titans, GUJ, #1c6b8f`;

// name, role, country, base (lakhs), set, prevTeam (team code, used for RTM), photo, photo credit, then stat columns.
// Stats are IPL career figures up to the end of IPL 2026, calculated from Cricsheet ball-by-ball data (cricsheet.org, ODC-By).
// Photos are from Wikimedia Commons; see PHOTO-CREDITS.md for authors and licences.
exports.PLAYERS = `name,role,country,base,set,prevTeam,photo,credit,Matches,Runs,HS,SR,Wkts,Econ
Virat Kohli,Batter,India,200,Marquee,BLR,/players/virat-kohli.jpg,"Prime Minister's Office, GODL-India, via Wikimedia Commons",282,9336,113*,134.8,4,8.80
Rohit Sharma,Batter,India,200,Marquee,MUM,/players/rohit-sharma.jpg,"Prime Minister's Office, GODL-India, via Wikimedia Commons",281,7329,109*,132.9,15,8.02
Jasprit Bumrah,Bowler,India,200,Marquee,MUM,/players/jasprit-bumrah.jpg,"Prime Minister's Office, GODL-India, via Wikimedia Commons",158,75,16*,87.2,187,7.34
Rishabh Pant,Wicketkeeper,India,200,Marquee,DEL,/players/rishabh-pant.jpg,"Prime Minister's Office, GODL-India, via Wikimedia Commons",139,3865,128*,146.8,,
Pat Cummins,Bowler,Australia,200,Marquee,HYD,/players/pat-cummins.jpg,"EGilham, CC BY-SA 4.0, via Wikimedia Commons",80,642,66*,152.5,87,8.89
Jos Buttler,Wicketkeeper,England,200,Marquee,RAJ,/players/jos-buttler.jpg,"Number 10, CC BY 2.0, via Wikimedia Commons",138,4646,124,149.7,,
Rashid Khan,Bowler,Afghanistan,200,Marquee,GUJ,/players/rashid-khan.jpg,"Afghanistan Cricket Board, CC BY 3.0, via Wikimedia Commons",153,635,79*,156.4,179,7.28
Hardik Pandya,All-rounder,India,200,Marquee,MUM,/players/hardik-pandya.jpg,"Prime Minister's Office, GODL-India, via Wikimedia Commons",162,2955,91,146.3,82,9.36
Shubman Gill,Batter,India,200,Batters,GUJ,/players/shubman-gill.jpg,"Bollywood Hungama, CC BY 3.0, via Wikimedia Commons",134,4598,129,142.1,,
Suryakumar Yadav,Batter,India,200,Batters,MUM,/players/suryakumar-yadav.jpg,"Prime Minister's Office, GODL-India, via Wikimedia Commons",179,4581,103*,148.6,0,8.00
Yashasvi Jaiswal,Batter,India,200,Batters,RAJ,/players/yashasvi-jaiswal.jpg,"Prime Minister's Office, GODL-India, via Wikimedia Commons",82,2593,124,152.8,0,36.00
Travis Head,Batter,Australia,200,Batters,HYD,/players/travis-head.jpg,"EGilham, CC BY 4.0, via Wikimedia Commons, cropped",53,1556,102,170.1,3,11.25
David Miller,Batter,South Africa,150,Batters,GUJ,/players/david-miller.jpg,"Michael Sherman, CC BY 4.0, via Wikimedia Commons",152,3288,101*,139.5,,
Faf du Plessis,Batter,South Africa,100,Batters,BLR,/players/faf-du-plessis.jpg,"Dave Morton, Public domain, via Wikimedia Commons, cropped",154,4773,96,135.8,0,16.00
Ruturaj Gaikwad,Batter,India,150,Batters,CHE,/players/ruturaj-gaikwad.jpg,"Prime Minister's Office, GODL-India, via Wikimedia Commons",85,2839,108*,135.6,,
Shreyas Iyer,Batter,India,200,Batters,KOL,/players/shreyas-iyer.jpg,"bollywoodhungama.com, CC BY 3.0, via Wikimedia Commons",147,4229,101*,136.7,0,7.00
Ravindra Jadeja,All-rounder,India,200,All-rounders,CHE,/players/ravindra-jadeja.jpg,"Prime Minister's Office, GODL-India, via Wikimedia Commons",267,3526,77*,130.6,180,7.71
Glenn Maxwell,All-rounder,Australia,200,All-rounders,BLR,/players/glenn-maxwell.jpg,"Storm machine, CC0, via Wikimedia Commons",141,2819,95,155.1,41,8.30
Andre Russell,All-rounder,West Indies,200,All-rounders,KOL,/players/andre-russell.jpg,"Kolkata Knight Riders - Official, CC BY 3.0, via Wikimedia Commons",139,2651,88*,174.2,123,9.51
Axar Patel,All-rounder,India,150,All-rounders,DEL,/players/axar-patel.jpg,"Prime Minister's Office, GODL-India, via Wikimedia Commons",177,2089,66,133.7,139,7.43
Sam Curran,All-rounder,England,200,All-rounders,PUN,/players/sam-curran.jpg,"Number 10, CC BY 2.0, via Wikimedia Commons",64,997,88,136.4,59,9.74
Marcus Stoinis,All-rounder,Australia,150,All-rounders,LKO,/players/marcus-stoinis.jpg,"www.davidmolloyphotography.com from Sydney, Australia, CC BY 2.0, via Wikimedia Commons",123,2242,124*,147.5,46,9.93
Washington Sundar,All-rounder,India,100,All-rounders,HYD,/players/washington-sundar.jpg,"Dee03, CC BY-SA 4.0, via Wikimedia Commons, cropped",83,888,55,135.4,40,7.77
Sunil Narine,All-rounder,West Indies,150,All-rounders,KOL,/players/sunil-narine.jpg,"Kolkata Knight Riders - Official, CC BY 3.0, via Wikimedia Commons",201,1820,109,165.3,207,6.79
KL Rahul,Wicketkeeper,India,200,Wicketkeepers,LKO,/players/kl-rahul.jpg,"Bollywood Hungama, CC BY 3.0, via Wikimedia Commons",160,5815,152*,139.1,,
Sanju Samson,Wicketkeeper,India,200,Wicketkeepers,RAJ,/players/sanju-samson.jpg,"Prime Minister's Office, GODL-India, via Wikimedia Commons",190,5181,119,141.1,,
Heinrich Klaasen,Wicketkeeper,South Africa,200,Wicketkeepers,HYD,,,64,2104,105*,166.7,,
Quinton de Kock,Wicketkeeper,South Africa,200,Wicketkeepers,LKO,/players/quinton-de-kock.jpg,"NAPARAZZI, CC BY-SA 2.0, via Wikimedia Commons",118,3441,140*,134.9,,
Ishan Kishan,Wicketkeeper,India,150,Wicketkeepers,MUM,/players/ishan-kishan.jpg,"Tata Ipl 2022, CC BY 3.0, via Wikimedia Commons",134,3600,106*,143.5,0,24.00
Phil Salt,Wicketkeeper,England,150,Wicketkeepers,KOL,/players/phil-salt.jpg,"Dave Morton, Public domain, via Wikimedia Commons, cropped",40,1258,89*,174.5,,
Mohammed Shami,Bowler,India,200,Bowlers,GUJ,/players/mohammed-shami.jpg,"President's Secretariat, GODL-India, via Wikimedia Commons",132,115,21,103.6,145,8.67
Mohammed Siraj,Bowler,India,200,Bowlers,BLR,/players/mohammed-siraj.jpg,"Prime Minister's Office, GODL-India, via Wikimedia Commons",125,117,14*,84.2,128,8.78
Arshdeep Singh,Bowler,India,200,Bowlers,PUN,/players/arshdeep-singh.jpg,"Prime Minister's Office, GODL-India, via Wikimedia Commons",97,32,10*,68.1,111,9.19
Yuzvendra Chahal,Bowler,India,200,Bowlers,RAJ,/players/yuzvendra-chahal.jpg,"Prime Minister's Office, GODL-India, via Wikimedia Commons",189,37,8*,43.0,233,8.05
Kuldeep Yadav,Bowler,India,200,Bowlers,DEL,/players/kuldeep-yadav.jpg,"Prime Minister's Office, GODL-India, via Wikimedia Commons",111,210,35*,83.0,112,8.29
Trent Boult,Bowler,New Zealand,200,Bowlers,RAJ,/players/trent-boult.jpg,"www.davidmolloyphotography.com from Sydney, Australia, CC BY 2.0, via Wikimedia Commons",124,93,17*,109.4,145,8.49
Mitchell Starc,Bowler,Australia,200,Bowlers,KOL,/players/mitchell-starc.jpg,"EGilham, CC BY-SA 4.0, via Wikimedia Commons",58,111,29,91.7,76,8.82
Kagiso Rabada,Bowler,South Africa,200,Bowlers,PUN,/players/kagiso-rabada.jpg,"EGilham, CC BY-SA 4.0, via Wikimedia Commons, cropped",101,262,44,109.6,148,8.80
Bhuvneshwar Kumar,Bowler,India,150,Bowlers,HYD,/players/bhuvneshwar-kumar.jpg,"Akshayparmar.gu, CC BY-SA 4.0, via Wikimedia Commons",206,354,27,93.9,226,7.71
Josh Hazlewood,Bowler,Australia,200,Bowlers,,/players/josh-hazlewood.jpg,"EGilham, CC BY-SA 4.0, via Wikimedia Commons",52,19,7*,63.3,72,8.62
Tilak Varma,Batter,India,75,Emerging,MUM,/players/tilak-varma.jpg,"Buchi Babu Sana, CC BY 4.0, via Wikimedia Commons",68,1858,101*,144.7,0,7.64
Rinku Singh,Batter,India,75,Emerging,KOL,/players/rinku-singh.jpg,"Unknown author, CC0, via Wikimedia Commons",72,1394,83*,146.0,,
Abhishek Sharma,All-rounder,India,75,Emerging,HYD,,,92,2379,141,171.3,11,9.04
Riyan Parag,All-rounder,India,50,Emerging,RAJ,,,97,1875,95,144.2,9,9.69
Mayank Yadav,Bowler,India,30,Emerging,LKO,,,10,5,5,100.0,9,10.15
Harshit Rana,Bowler,India,30,Emerging,KOL,,,33,59,34,105.4,40,9.51
Nitish Kumar Reddy,All-rounder,India,30,Emerging,HYD,/players/nitish-kumar-reddy.jpg,"WikiWanderer261, CC0, via Wikimedia Commons, cropped",42,787,76*,145.5,13,10.65
Ravi Bishnoi,Bowler,India,50,Emerging,LKO,,,86,45,13,65.2,83,8.36`;
