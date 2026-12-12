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
// Every player who has played in the IPL, 2008 to 2026, in auction order (sets).
// Stats are IPL career figures calculated from Cricsheet ball-by-ball data (cricsheet.org, ODC-By).
// rank = all-time IPL impact rank; formRank = rank over IPL 2024-2026 (blank if the player did not play then);
// form = IPL 2024-2026 totals (recent form).
// Names and nationalities come from Wikidata; photos from Wikimedia Commons (credit column, PHOTO-CREDITS.md).
exports.PLAYERS = `name,role,country,base,set,prevTeam,capped,photo,credit,rank,formRank,form,Span,Matches,Runs,HS,Avg,SR,Wkts,Econ,Best,Bats,Bowls
Virat Kohli,Batter,India,200,Marquee 1,BLR,yes,/players/virat-kohli.jpg,"Prime Minister's Office, GODL-India, via Wikimedia Commons",1,2,"2024–2026: 46 matches · 2,073 runs at SR 154.7",2008–2026,282,9336,113*,40.4,134.8,4,8.80,2/25,RHB,RM
Sunil Narine,All-rounder,West Indies,200,Marquee 1,KOL,yes,/players/sunil-narine.jpg,"Kolkata Knight Riders - Official, CC BY 3.0, via Wikimedia Commons",2,1,2024–2026: 39 matches · 774 runs at SR 173.5 · 44 wkts at econ 7.01,2012–2026,201,1820,109,17.5,165.3,207,6.79,5/19,LHB,OB
Ravindra Jadeja,All-rounder,India,200,Marquee 1,RAJ,yes,/players/ravindra-jadeja.jpg,"Prime Minister's Office, GODL-India, via Wikimedia Commons",3,11,2024–2026: 42 matches · 834 runs at SR 137.6 · 28 wkts at econ 8.23,2008–2026,267,3526,77*,29.1,130.6,180,7.71,5/16,LHB,SLA
Rohit Sharma,Batter,India,200,Marquee 1,MUM,yes,/players/rohit-sharma.jpg,"Prime Minister's Office, GODL-India, via Wikimedia Commons",4,34,"2024–2026: 38 matches · 1,118 runs at SR 151.5",2008–2026,281,7329,109*,29.9,132.9,15,8.02,4/6,RHB,OB
Bhuvneshwar Kumar,Bowler,India,200,Marquee 1,BLR,yes,/players/bhuvneshwar-kumar.jpg,"Akshayparmar.gu, CC BY-SA 4.0, via Wikimedia Commons",5,17,2024–2026: 46 matches · 71 runs at SR 88.8 · 56 wkts at econ 8.82,2011–2026,206,354,27,9.3,93.9,226,7.71,5/19,RHB,RM
Ravichandran Ashwin,Bowler,India,200,Marquee 1,CHE,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/8/81/Ravi_Ashwin.jpg/330px-Ravi_Ashwin.jpg,"Dee03, CC BY-SA 3.0, via Wikimedia Commons",6,106,2024–2025: 23 matches · 119 runs at SR 114.4 · 16 wkts at econ 8.72,2009–2025,219,833,50,13.0,118.2,187,7.20,4/34,RHB,OB
Yuzvendra Chahal,Bowler,India,200,Marquee 2,PUN,yes,/players/yuzvendra-chahal.jpg,"Prime Minister's Office, GODL-India, via Wikimedia Commons",7,40,2024–2026: 44 matches · 46 wkts at econ 9.45,2013–2026,189,37,8*,5.3,43.0,233,8.05,5/40,RHB,LB
David Warner,Batter,Australia,200,Marquee 2,DEL,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/9/9a/David_Warner.jpg/330px-David_Warner.jpg,"YellowMonkey/Blnguyen, CC BY-SA 4.0, via Wikimedia Commons",8,192,2024: 8 matches · 168 runs at SR 134.4,2009–2024,184,6565,126,40.5,139.8,0,12.00,0/2,LHB,LB
Dwayne Bravo,All-rounder,West Indies,200,Marquee 2,CHE,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/0/0a/Dwayne_Bravo_2010.jpg/330px-Dwayne_Bravo_2010.jpg,"Helenabella, CC BY-SA 3.0, via Wikimedia Commons",9,,,2008–2022,160,1560,70*,22.6,129.6,183,8.38,4/22,RHB,RMF
Shane Watson,All-rounder,Australia,200,Marquee 2,CHE,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/d/dd/Shane_Watson.jpg/330px-Shane_Watson.jpg,"paddynapper, CC BY-SA 2.0, via Wikimedia Commons",10,,,2008–2020,145,3874,117*,31.0,137.9,92,7.93,4/29,RHB,RFM
Shikhar Dhawan,Batter,India,200,Marquee 2,PUN,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/3/3f/SHIKHAR_DHAWAN_%2816005494418%29.jpg/330px-SHIKHAR_DHAWAN_%2816005494418%29.jpg,"NAPARAZZI, CC BY-SA 2.0, via Wikimedia Commons",11,204,2024: 5 matches · 152 runs at SR 125.6,2008–2024,222,6769,106*,35.3,127.1,4,8.25,1/7,LHB,OB
Rashid Khan,Bowler,Afghanistan,200,Marquee 2,GUJ,yes,/players/rashid-khan.jpg,"Afghanistan Cricket Board, CC BY 3.0, via Wikimedia Commons",12,33,2024–2026: 44 matches · 192 runs at SR 137.1 · 40 wkts at econ 8.98,2017–2026,153,635,79*,13.8,156.4,179,7.28,4/24,RHB,LB
Suresh Raina,Batter,India,200,Batters 1,CHE,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/9/9a/Suresh_Raina_grace_the_%27Salaam_Sachin%27_conclave.jpg/330px-Suresh_Raina_grace_the_%27Salaam_Sachin%27_conclave.jpg,"Bollywood Hungama, CC BY 3.0, via Wikimedia Commons",14,,,2008–2021,204,5528,100*,32.5,136.7,25,7.39,2/0,LHB,OB
Chris Gayle,Batter,West Indies,200,Batters 1,PUN,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/1/12/ChrisGayle_Cropped.jpg/330px-ChrisGayle_Cropped.jpg,"Dannow at English Wikipedia, Public domain, via Wikimedia Commons",20,,,2009–2021,141,4965,175*,39.7,149.0,18,7.90,3/21,LHB,OB
AB de Villiers,Batter,South Africa,200,Batters 1,BLR,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/e/e8/AB_de_Villiers_glove.jpg/330px-AB_de_Villiers_glove.jpg,"YellowMonkey/Blnguyen, CC BY-SA 4.0, via Wikimedia Commons",21,,,2008–2021,183,5162,133*,39.7,151.7,,,,RHB,RM
Robin Uthappa,Batter,India,200,Batters 1,CHE,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/d/db/Robin_Uthappa_2.jpg/330px-Robin_Uthappa_2.jpg,"Blnguyen, CC BY-SA 3.0, via Wikimedia Commons",30,,,2008–2022,205,4952,88,27.5,130.4,,,,RHB,RM
Ajinkya Rahane,Batter,India,200,Batters 1,KOL,yes,https://upload.wikimedia.org/wikipedia/commons/b/b8/Ajinkya_Rahane.jpg,"Bollywood Hungama, CC BY 3.0, via Wikimedia Commons",32,55,2024–2026: 40 matches · 967 runs at SR 136.6,2008–2026,212,5367,105*,30.2,125.6,1,5.00,1/5,RHB,OB
Suryakumar Yadav,Batter,India,200,Batters 1,MUM,yes,/players/suryakumar-yadav.jpg,"Prime Minister's Office, GODL-India, via Wikimedia Commons",33,15,"2024–2026: 40 matches · 1,332 runs at SR 163.2",2012–2026,179,4581,103*,33.7,148.6,0,8.00,0/8,RHB,OB
Shubman Gill,Batter,India,200,Batters 1,GUJ,yes,/players/shubman-gill.jpg,"Bollywood Hungama, CC BY 3.0, via Wikimedia Commons",34,4,"2024–2026: 43 matches · 1,808 runs at SR 156.5",2018–2026,134,4598,129,40.3,142.1,,,,RHB,OB
Faf du Plessis,Batter,South Africa,200,Batters 1,DEL,yes,/players/faf-du-plessis.jpg,"Dave Morton, Public domain, via Wikimedia Commons, cropped",35,82,2024–2025: 25 matches · 640 runs at SR 147.5,2012–2025,154,4773,96,35.1,135.8,0,16.00,0/16,RHB,LB
Axar Patel,All-rounder,India,200,All-rounders 1,DEL,yes,/players/axar-patel.jpg,"Prime Minister's Office, GODL-India, via Wikimedia Commons",13,23,2024–2026: 41 matches · 671 runs at SR 140.4 · 27 wkts at econ 8.15,2014–2026,177,2089,66,21.8,133.7,139,7.43,4/21,LHB,SLA
Andre Russell,All-rounder,West Indies,200,All-rounders 1,KOL,yes,/players/andre-russell.jpg,"Kolkata Knight Riders - Official, CC BY 3.0, via Wikimedia Commons",15,46,2024–2025: 27 matches · 389 runs at SR 175.2 · 27 wkts at econ 10.78,2012–2025,139,2651,88*,28.2,174.2,123,9.51,5/15,RHB,RF
Kieron Pollard,All-rounder,West Indies,200,All-rounders 1,MUM,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/6/6d/Kieron_pollard_training.jpg/330px-Kieron_pollard_training.jpg,"Harrias, CC BY-SA 3.0, via Wikimedia Commons",25,,,2010–2022,189,3412,87*,28.7,147.3,69,8.79,4/44,RHB,RM
Krunal Pandya,All-rounder,India,200,All-rounders 1,BLR,yes,,,28,19,2024–2026: 45 matches · 468 runs at SR 135.3 · 37 wkts at econ 8.18,2016–2026,158,1982,86,23.3,133.8,107,7.57,4/45,LHB,SLA
Hardik Pandya,All-rounder,India,200,All-rounders 1,MUM,yes,/players/hardik-pandya.jpg,"Prime Minister's Office, GODL-India, via Wikimedia Commons",29,27,2024–2026: 39 matches · 646 runs at SR 147.8 · 29 wkts at econ 10.55,2015–2026,162,2955,91,27.9,146.3,82,9.36,5/36,RHB,RMF
Yusuf Pathan,All-rounder,India,200,All-rounders 1,HYD,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/b/b0/Yusuf_Pathan.jpg/330px-Yusuf_Pathan.jpg,"Dee03, CC BY-SA 3.0, via Wikimedia Commons",36,,,2008–2019,174,3204,100,29.1,143.0,42,7.40,3/20,RHB,OB
Glenn Maxwell,All-rounder,Australia,200,All-rounders 1,PUN,yes,/players/glenn-maxwell.jpg,"Storm machine, CC0, via Wikimedia Commons",39,138,2024–2025: 17 matches · 100 runs at SR 108.7 · 10 wkts at econ 8.24,2012–2025,141,2819,95,23.9,155.1,41,8.30,2/15,RHB,OB
Jacques Kallis,All-rounder,South Africa,200,All-rounders 1,KOL,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/7/7c/Jacques_Kallis_6.jpg/330px-Jacques_Kallis_6.jpg,"Kolkata Knight Riders - Official, CC BY 3.0, via Wikimedia Commons",49,,,2008–2014,98,2427,89*,28.6,109.2,65,7.90,3/13,RHB,RFM
MS Dhoni,Wicketkeeper,India,200,Wicketkeepers 1,CHE,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/7/76/Mahendra_Singh_Dhoni_receiving_Padma_Bhushan.jpg/330px-Mahendra_Singh_Dhoni_receiving_Padma_Bhushan.jpg,"President's Secretariat, GODL-India, via Wikimedia Commons",17,114,2024–2025: 28 matches · 357 runs at SR 163.8,2008–2025,277,5439,84*,38.3,137.5,,,,RHB,RM
KL Rahul,Wicketkeeper,India,200,Wicketkeepers 1,DEL,yes,/players/kl-rahul.jpg,"Bollywood Hungama, CC BY 3.0, via Wikimedia Commons",19,7,"2024–2026: 42 matches · 1,652 runs at SR 152.7",2013–2026,160,5815,152*,46.2,139.1,,,,RHB,
Sanju Samson,Wicketkeeper,India,200,Wicketkeepers 1,CHE,yes,/players/sanju-samson.jpg,"Prime Minister's Office, GODL-India, via Wikimedia Commons",26,22,"2024–2026: 38 matches · 1,293 runs at SR 154.5",2013–2026,190,5181,119,31.8,141.1,,,,RHB,OB
Dinesh Karthik,Wicketkeeper,India,200,Wicketkeepers 1,BLR,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/8/8b/Dinesh_Karthik_2.jpg/330px-Dinesh_Karthik_2.jpg,"Blnguyen, CC BY-SA 3.0, via Wikimedia Commons",27,132,2024: 15 matches · 326 runs at SR 187.4,2008–2024,257,4842,97*,26.3,135.4,,,,RHB,OB
Jos Buttler,Wicketkeeper,England,200,Wicketkeepers 1,GUJ,yes,/players/jos-buttler.jpg,"Number 10, CC BY 2.0, via Wikimedia Commons",31,13,"2024–2026: 42 matches · 1,423 runs at SR 153.0",2016–2026,138,4646,124,39.7,149.7,,,,RHB,
Rishabh Pant,Wicketkeeper,India,200,Wicketkeepers 1,LKO,yes,/players/rishabh-pant.jpg,"Prime Minister's Office, GODL-India, via Wikimedia Commons",38,42,"2024–2026: 41 matches · 1,027 runs at SR 143.6",2016–2026,139,3865,128*,33.6,146.8,,,,LHB,RM
Piyush Chawla,Bowler,India,200,Bowlers 1,MUM,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Piyush_Chawla.jpg/330px-Piyush_Chawla.jpg,"Blnguyen, CC BY-SA 3.0, via Wikimedia Commons",16,143,2024: 11 matches · 13 wkts at econ 8.91,2008–2024,192,624,24*,11.1,110.8,192,7.96,4/17,LHB,LB
Jasprit Bumrah,Bowler,India,200,Bowlers 1,MUM,yes,/players/jasprit-bumrah.jpg,"Prime Minister's Office, GODL-India, via Wikimedia Commons",18,25,2024–2026: 38 matches · 42 wkts at econ 7.17,2013–2026,158,75,16*,9.4,87.2,187,7.34,5/10,RHB,RF
Harbhajan Singh,Bowler,India,200,Bowlers 1,KOL,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/a/a6/Harbhajan_Singh%27s_Pepsi_promotional_event_%27Change_The_Game%27.jpg/330px-Harbhajan_Singh%27s_Pepsi_promotional_event_%27Change_The_Game%27.jpg,"Bollywood Hungama, CC BY 3.0, via Wikimedia Commons",22,,,2008–2021,163,833,64,15.7,137.9,150,7.08,5/18,RHB,OB
Amit Mishra,Bowler,India,200,Bowlers 1,LKO,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/7/73/Amit_Mishra.jpg/330px-Amit_Mishra.jpg,"Harrias, CC BY-SA 3.0, via Wikimedia Commons",23,261,2024: 1 match · 1 wkt at econ 10.00,2008–2024,162,381,31,11.9,90.9,174,7.38,5/17,RHB,LB
Lasith Malinga,Bowler,Sri Lanka,200,Bowlers 1,MUM,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/2/26/Lasith_Malinga_tossing_a_cricket_ball_at_practice.jpg/330px-Lasith_Malinga_tossing_a_cricket_ball_at_practice.jpg,"paddynapper, CC BY-SA 2.0, via Wikimedia Commons",24,,,2009–2019,122,88,17,5.5,88.9,170,7.14,5/13,RHB,RF
Sandeep Sharma,Bowler,India,200,Bowlers 1,RAJ,yes,,,37,87,2024–2026: 26 matches · 27 wkts at econ 9.52,2013–2026,142,60,9,10.0,80.0,151,8.16,5/18,RHB,RFM
Harshal Patel,Bowler,India,200,Bowlers 1,HYD,yes,,,41,56,2024–2026: 32 matches · 40 wkts at econ 9.91,2012–2026,123,280,36*,8.8,117.6,151,8.92,5/27,RHB,RFM
Umesh Yadav,Bowler,India,200,Bowlers 1,GUJ,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/9/9e/Umesh_Yadav.jpg/330px-Umesh_Yadav.jpg,"Dee03, CC BY-SA 3.0, via Wikimedia Commons",43,181,2024: 7 matches · 8 wkts at econ 10.00,2010–2024,148,208,24*,9.9,103.5,144,8.49,4/23,RHB,RF
Priyansh Arya,Batter,India,75,Uncapped Batters 1,PUN,no,,,207,41,2025–2026: 31 matches · 909 runs at SR 193.0,2025–2026,31,909,103,29.3,193.0,,,,,
Manan Vohra,Batter,India,75,Uncapped Batters 1,LKO,no,https://upload.wikimedia.org/wikipedia/commons/thumb/f/f1/MananVohra_Magic_book_of_record.jpg/330px-MananVohra_Magic_book_of_record.jpg,"Magic Book of Record, CC BY-SA 4.0, via Wikimedia Commons",217,,,2013–2023,56,1083,95,22.1,130.6,,,,RHB,RFM
Abdul Samad,Batter,India,75,Uncapped Batters 1,LKO,no,https://upload.wikimedia.org/wikipedia/commons/thumb/c/c0/Abdul_Samad.png/330px-Abdul_Samad.png,"SunrisersIPL, CC BY 3.0, via Wikimedia Commons",226,98,2024–2026: 37 matches · 462 runs at SR 159.9,2020–2026,71,857,45,19.5,148.8,2,13.16,1/9,RHB,LB
Angkrish Raghuvanshi,Batter,India,75,Uncapped Batters 1,KOL,no,,,234,58,2024–2026: 35 matches · 885 runs at SR 145.6,2024–2026,35,885,82*,34.0,145.6,,,,RHB,SLA
Shahrukh Khan,Batter,India,75,Uncapped Batters 1,GUJ,no,https://upload.wikimedia.org/wikipedia/commons/thumb/d/d7/Shahrukh_Khan.jpg/330px-Shahrukh_Khan.jpg,"Dee03, CC BY-SA 4.0, via Wikimedia Commons",238,118,2024–2026: 31 matches · 349 runs at SR 167.8,2021–2026,64,775,58,20.4,147.9,1,9.33,1/13,RHB,OB
Nehal Wadhera,Batter,India,75,Uncapped Batters 1,PUN,no,,,251,99,2024–2026: 31 matches · 543 runs at SR 137.8,2023–2026,45,784,70,23.8,140.0,0,7.76,0/9,LHB,LB
Tirumalasetti Suman,Batter,India,75,Uncapped Batters 1,,no,,,262,,,2009–2013,43,676,78*,21.1,117.6,6,7.88,2/14,RHB,OB
Ashutosh Sharma,Batter,India,75,Uncapped Batters 1,DEL,no,,,276,80,2024–2026: 32 matches · 564 runs at SR 168.9,2024–2026,32,564,66*,29.7,168.9,,,,RHB,RM
Rajat Bhatia,All-rounder,India,150,Uncapped All-rounders 1,,no,,,92,,,2008–2017,95,342,26*,11.4,120.4,71,7.41,4/15,RHB,RMF
Rahul Tewatia,All-rounder,India,150,Uncapped All-rounders 1,GUJ,no,,,108,102,2024–2026: 43 matches · 477 runs at SR 149.1,2014–2026,124,1302,68,23.7,138.1,32,7.91,3/18,LHB,LB
Shreyas Gopal,All-rounder,India,100,Uncapped All-rounders 1,MUM,no,https://upload.wikimedia.org/wikipedia/commons/thumb/1/12/Rajasthan_Royals_player_Shreyas_Gopal_in_a_post-match_presentation_during_2019_Indian_Premier_League.png/330px-Rajasthan_Royals_player_Shreyas_Gopal_in_a_post-match_presentation_during_2019_Indian_Premier_League.png,"CRICKETNEXT, CC BY 3.0, via Wikimedia Commons",151,225,2024: 3 matches · 3 wkts at econ 9.57,2014–2024,52,180,24,12.9,106.5,52,8.17,4/16,RHB,LB
Ayush Badoni,All-rounder,India,100,Uncapped All-rounders 1,LKO,no,,,181,64,2024–2026: 38 matches · 779 runs at SR 145.9 · 2 wkts at econ 11.14,2022–2026,66,1178,74,25.6,140.9,4,9.22,2/4,RHB,OB
Shashank Singh,All-rounder,India,100,Uncapped All-rounders 1,PUN,no,,,195,43,2024–2026: 44 matches · 836 runs at SR 163.0 · 5 wkts at econ 9.23,2022–2026,54,905,68*,36.2,161.6,5,9.33,2/20,RHB,RF
Kevon Cooper,All-rounder,India,75,Uncapped All-rounders 1,RAJ,no,,,212,,,2012–2014,25,116,32,12.9,170.6,33,7.89,4/26,RHB,RM
Laxmi Ratan Shukla,All-rounder,India,75,Uncapped All-rounders 1,DEL,no,,,261,,,2008–2014,47,405,48*,15.0,115.7,15,8.54,3/6,RHB,RMF
Ashish Reddy,All-rounder,India,75,Uncapped All-rounders 1,HYD,no,https://upload.wikimedia.org/wikipedia/commons/thumb/7/77/Ashish_Reddy_at_Jio_Cinema_Studio.jpg/330px-Ashish_Reddy_at_Jio_Cinema_Studio.jpg,"Msnlalithprem, CC0, via Wikimedia Commons",264,,,2012–2016,31,280,36*,18.7,145.1,18,9.07,3/25,RHB,RM
Prabhsimran Singh,Wicketkeeper,India,150,Uncapped Wicketkeepers 1,PUN,no,,,117,10,"2024–2026: 46 matches · 1,443 runs at SR 163.1",2019–2026,66,1865,103,29.6,156.9,,,,RHB,
Abishek Porel,Wicketkeeper,India,75,Uncapped Wicketkeepers 1,DEL,no,,,252,72,2024–2026: 32 matches · 736 runs at SR 147.8,2023–2026,36,769,65,25.6,145.4,,,,LHB,
Manvinder Bisla,Wicketkeeper,India,75,Uncapped Wicketkeepers 1,BLR,no,,,268,,,2010–2015,39,798,92,21.0,113.7,,,,RHB,
Aditya Tare,Wicketkeeper,India,50,Uncapped Wicketkeepers 1,DEL,no,https://upload.wikimedia.org/wikipedia/commons/thumb/6/64/Aditya_Tare.jpg/330px-Aditya_Tare.jpg,"Dee03, CC BY-SA 4.0, via Wikimedia Commons",361,,,2010–2017,35,339,59,14.1,124.2,,,,RHB,
Shreevats Goswami,Wicketkeeper,India,40,Uncapped Wicketkeepers 1,HYD,no,,,397,,,2008–2020,31,293,52,14.7,99.3,,,,LHB,RM
Anuj Rawat,Wicketkeeper,India,40,Uncapped Wicketkeepers 1,BLR,no,,,401,215,2024: 5 matches · 98 runs at SR 127.3,2021–2024,24,318,66,19.9,119.1,,,,LHB,
Siddharth Trivedi,Bowler,India,125,Uncapped Bowlers 1,RAJ,no,,,124,,,2008–2013,76,42,9,6.0,71.2,65,7.59,4/25,RHB,RFM
Shadab Jakati,Bowler,India,100,Uncapped Bowlers 1,,no,https://upload.wikimedia.org/wikipedia/commons/thumb/b/b5/Shadab_Jakati_in_2016_%2801%29.jpg/330px-Shadab_Jakati_in_2016_%2801%29.jpg,"Ady786776, CC BY-SA 4.0, via Wikimedia Commons",171,,,2009–2017,59,28,13,28.0,96.6,47,8.02,4/22,LHB,SLA
Iqbal Abdulla,Bowler,India,100,Uncapped Bowlers 1,BLR,no,,,178,,,2008–2017,49,88,33*,44.0,104.8,40,7.23,3/24,LHB,SLA
Harpreet Brar,Bowler,India,100,Uncapped Bowlers 1,PUN,no,,,188,91,2024–2026: 23 matches · 91 runs at SR 130.0 · 19 wkts at econ 8.13,2019–2026,51,249,29,20.8,120.9,37,8.00,4/30,LHB,SLA
Vaibhav Arora,Bowler,India,75,Uncapped Bowlers 1,KOL,no,,,206,63,2024–2026: 33 matches · 39 wkts at econ 9.92,2022–2026,43,10,2*,2.5,37.0,47,9.74,3/27,RHB,RMF
Mohsin Khan,Bowler,India,75,Uncapped Bowlers 1,LKO,no,,,218,108,2024–2026: 17 matches · 21 wkts at econ 9.29,2022–2026,31,25,13*,5.0,89.3,38,8.41,5/23,LHB,LMF
Murugan Ashwin,Bowler,India,75,Uncapped Bowlers 1,RAJ,no,https://upload.wikimedia.org/wikipedia/commons/thumb/f/f7/M_Ashwin.jpg/330px-M_Ashwin.jpg,"Dee03, CC BY-SA 4.0, via Wikimedia Commons",219,,,2016–2023,44,35,9,3.9,70.0,35,8.01,3/21,RHB,LB
Pradeep Sangwan,Bowler,India,75,Uncapped Bowlers 1,GUJ,no,,,221,,,2008–2022,42,26,6*,3.2,59.1,38,8.69,3/18,RHB,LM
Shreyas Iyer,Batter,India,200,Batters 2,PUN,yes,/players/shreyas-iyer.jpg,"bollywoodhungama.com, CC BY 3.0, via Wikimedia Commons",40,8,"2024–2026: 46 matches · 1,453 runs at SR 165.3",2015–2026,147,4229,101*,35.8,136.7,0,7.00,0/7,RHB,LB
Gautam Gambhir,Batter,India,200,Batters 2,DEL,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/e/e8/Gautam_Gambhir_3.jpg/330px-Gautam_Gambhir_3.jpg,"Blnguyen, CC BY-SA 3.0, via Wikimedia Commons",47,,,2008–2018,154,4217,93,31.0,123.9,,,,LHB,LB
Yuvraj Singh,Batter,India,200,Batters 2,MUM,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/8/81/Yuvraj_Singh_appointed_as_Ulysse_Nardin_watch_brand_ambassador.jpeg/330px-Yuvraj_Singh_appointed_as_Ulysse_Nardin_watch_brand_ambassador.jpeg,"Bollywood Hungama, CC BY 3.0, via Wikimedia Commons",50,,,2008–2019,132,2750,83,24.8,129.7,36,7.44,4/29,LHB,SLA
Manish Pandey,Batter,India,200,Batters 2,KOL,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/b/bb/Manish_Pandey_%281%29.jpg/330px-Manish_Pandey_%281%29.jpg,"Kolkata Knight Riders - Official, CC BY 3.0, via Wikimedia Commons",51,173,2024–2026: 10 matches · 204 runs at SR 140.7,2008–2026,180,4012,114*,29.5,121.8,,,,RHB,RM
David Miller,Batter,South Africa,200,Batters 2,DEL,yes,/players/david-miller.jpg,"Michael Sherman, CC BY 4.0, via Wikimedia Commons",57,92,2024–2026: 31 matches · 574 runs at SR 144.9,2012–2026,152,3288,101*,35.7,139.5,,,,LHB,OB
Virender Sehwag,Batter,India,200,Batters 2,PUN,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/f/f6/Virender_Sehwag_in_2008.jpg/330px-Virender_Sehwag_in_2008.jpg,"Flying Cloud, CC BY 2.0, via Wikimedia Commons",66,,,2008–2015,104,2728,122,27.6,155.4,6,10.37,2/18,RHB,OB
Yashasvi Jaiswal,Batter,India,200,Batters 2,RAJ,yes,/players/yashasvi-jaiswal.jpg,"Prime Minister's Office, GODL-India, via Wikimedia Commons",78,12,"2024–2026: 45 matches · 1,421 runs at SR 156.3",2020–2026,82,2593,124,33.7,152.8,0,36.00,0/6,LHB,LB
Brendon McCullum,Batter,New Zealand,200,Batters 2,BLR,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/5/56/England_vs._New_Zealand_2015_%283%29_%28McCullum_further_cropped%29.jpg/330px-England_vs._New_Zealand_2015_%283%29_%28McCullum_further_cropped%29.jpg,"Ben Sutherland from Crystal Palace, London, UK, CC BY 2.0, via Wikimedia Commons",80,,,2008–2018,109,2880,158*,27.7,131.7,,,,RHB,RM
Marcus Stoinis,All-rounder,Australia,200,All-rounders 2,PUN,yes,/players/marcus-stoinis.jpg,"www.davidmolloyphotography.com from Sydney, Australia, CC BY 2.0, via Wikimedia Commons",54,47,2024–2026: 41 matches · 764 runs at SR 162.9 · 7 wkts at econ 11.08,2016–2026,123,2242,124*,28.7,147.5,46,9.93,4/15,RHB,RM
Chris Morris,All-rounder,South Africa,200,All-rounders 2,RAJ,yes,,,56,,,2013–2021,81,618,82*,22.1,155.3,95,8.01,4/23,RHB,RFM
Irfan Pathan,All-rounder,India,200,All-rounders 2,,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/7/7f/Irfan_Pathan72.jpg/330px-Irfan_Pathan72.jpg,"Bollywood Hungama, CC BY 3.0, via Wikimedia Commons",58,,,2008–2017,103,1139,60,21.5,120.4,80,7.78,3/24,LHB,LMF
Albie Morkel,All-rounder,South Africa,200,All-rounders 2,,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/2/2c/Albie_Morkel_2.jpg/330px-Albie_Morkel_2.jpg,"YellowMonkey/Blnguyen, CC BY-SA 4.0, via Wikimedia Commons",59,,,2008–2016,90,974,73*,24.4,142.0,85,8.21,4/32,LHB,RMF
Nitish Rana,All-rounder,India,200,All-rounders 2,DEL,yes,,,61,105,2024–2026: 22 matches · 484 runs at SR 152.7 · 0 wkts at econ 12.17,2016–2026,127,3078,91,27.7,137.7,10,9.03,2/11,LHB,OB
Abhishek Sharma,All-rounder,India,200,All-rounders 2,HYD,yes,,,65,6,"2024–2026: 45 matches · 1,486 runs at SR 201.1 · 2 wkts at econ 9.28",2018–2026,92,2379,141,29.4,171.3,11,9.04,2/4,LHB,SLA
Dwayne Smith,All-rounder,West Indies,200,All-rounders 2,,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/f/f0/DWAYNE_SMITH.jpg/330px-DWAYNE_SMITH.jpg,"paddynapper, CC BY-SA 2.0, via Wikimedia Commons",74,,,2008–2017,91,2385,87*,28.4,135.2,26,9.02,4/8,RHB,RM
Mitchell Marsh,All-rounder,Australia,200,All-rounders 2,LKO,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/7/73/Mitchell_Marsh.jpg/330px-Mitchell_Marsh.jpg,"www.davidmolloyphotography.com, CC BY 2.0, via Wikimedia Commons",76,21,"2024–2026: 30 matches · 1,251 runs at SR 163.3 · 1 wkt at econ 12.88",2010–2026,68,1855,117,30.9,148.5,37,8.52,4/25,RHB,RM
Ambati Rayudu,Wicketkeeper,India,200,Wicketkeepers 2,CHE,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/5/51/Ambati_Rayudu.jpg/330px-Ambati_Rayudu.jpg,"Dee03, CC BY-SA 3.0, via Wikimedia Commons",42,,,2010–2023,204,4348,100*,28.2,127.5,,,,RHB,OB
Ishan Kishan,Wicketkeeper,India,200,Wicketkeepers 2,HYD,yes,/players/ishan-kishan.jpg,"Tata Ipl 2022, CC BY 3.0, via Wikimedia Commons",48,18,"2024–2026: 43 matches · 1,276 runs at SR 164.2",2016–2026,134,3600,106*,30.5,143.5,0,24.00,0/4,LHB,LB
Quinton de Kock,Wicketkeeper,South Africa,200,Wicketkeepers 2,MUM,yes,/players/quinton-de-kock.jpg,"NAPARAZZI, CC BY-SA 2.0, via Wikimedia Commons",53,103,2024–2026: 22 matches · 534 runs at SR 139.1,2013–2026,118,3441,140*,31.3,134.9,,,,LHB,
Wriddhiman Saha,Wicketkeeper,India,200,Wicketkeepers 2,GUJ,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/3/32/Wriddhiman_Saha.jpg/330px-Wriddhiman_Saha.jpg,"Harrias, CC BY-SA 3.0, via Wikimedia Commons",71,202,2024: 9 matches · 136 runs at SR 118.3,2008–2024,169,2934,115*,24.2,127.6,,,,RHB,OB
Nicholas Pooran,Wicketkeeper,West Indies,200,Wicketkeepers 2,LKO,yes,,,72,16,"2024–2026: 42 matches · 1,257 runs at SR 172.2",2019–2026,104,2527,87*,31.6,164.1,,,,LHB,OB
Parthiv Patel,Wicketkeeper,India,150,Wicketkeepers 2,BLR,yes,https://upload.wikimedia.org/wikipedia/commons/4/48/ParthivPatel.jpg,"Bollywood Hungama, CC BY 3.0, via Wikimedia Commons",85,,,2008–2019,139,2848,81,22.6,120.8,,,,LHB,
Kagiso Rabada,Bowler,South Africa,200,Bowlers 2,GUJ,yes,/players/kagiso-rabada.jpg,"EGilham, CC BY-SA 4.0, via Wikimedia Commons, cropped",44,45,2024–2026: 32 matches · 76 runs at SR 126.7 · 42 wkts at econ 9.61,2017–2026,101,262,44,13.1,109.6,148,8.80,4/21,LHB,RF
Trent Boult,Bowler,New Zealand,200,Bowlers 2,MUM,yes,/players/trent-boult.jpg,"www.davidmolloyphotography.com from Sydney, Australia, CC BY 2.0, via Wikimedia Commons",45,48,2024–2026: 36 matches · 40 wkts at econ 9.03,2015–2026,124,93,17*,9.3,109.4,145,8.49,4/18,RHB,LFM
Mohammed Shami,Bowler,India,200,Bowlers 2,LKO,yes,/players/mohammed-shami.jpg,"President's Secretariat, GODL-India, via Wikimedia Commons",46,120,2025–2026: 22 matches · 18 wkts at econ 9.83,2013–2026,132,115,21,6.1,103.6,145,8.67,4/11,RHB,RF
Mohit Sharma,Bowler,India,200,Bowlers 2,DEL,yes,,,52,145,2024–2025: 20 matches · 15 wkts at econ 10.66,2013–2025,120,125,21*,6.9,91.9,134,8.77,5/10,RHB,RFM
Mohammed Siraj,Bowler,India,200,Bowlers 2,GUJ,yes,/players/mohammed-siraj.jpg,"Prime Minister's Office, GODL-India, via Wikimedia Commons",55,30,2024–2026: 46 matches · 50 wkts at econ 9.16,2017–2026,125,117,14*,9.8,84.2,128,8.78,4/17,RHB,RF
Dale Steyn,Bowler,South Africa,200,Bowlers 2,BLR,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/6/6c/Dale_Steyn_YM.jpg/330px-Dale_Steyn_YM.jpg,"YellowMonkey/Blnguyen, CC BY-SA 4.0, via Wikimedia Commons",60,,,2008–2020,95,167,19*,7.6,104.4,97,6.92,3/8,RHB,RF
Varun Chakravarthy,Bowler,India,200,Bowlers 2,KOL,yes,,,62,24,2024–2026: 38 matches · 49 wkts at econ 8.12,2019–2026,94,31,10*,5.2,58.5,111,7.72,5/20,RHB,LB
Kuldeep Yadav,Bowler,India,200,Bowlers 2,DEL,yes,/players/kuldeep-yadav.jpg,"Prime Minister's Office, GODL-India, via Wikimedia Commons",63,37,2024–2026: 38 matches · 74 runs at SR 94.9 · 41 wkts at econ 8.59,2016–2026,111,210,35*,11.7,83.0,112,8.29,4/14,LHB,LWS
Paul Valthaty,Batter,India,50,Uncapped Batters 2,PUN,no,,,285,,,2009–2013,23,505,120*,23.0,120.8,7,8.15,4/29,RHB,OB
Ayush Mhatre,Batter,India,50,Uncapped Batters 2,CHE,no,,,311,104,2025–2026: 13 matches · 441 runs at SR 183.8,2025–2026,13,441,94,33.9,183.8,,,,RHB,OB
Sameer Rizvi,Batter,India,50,Uncapped Batters 2,DEL,no,,,342,123,2024–2026: 25 matches · 424 runs at SR 144.7,2024–2026,25,424,90,30.3,144.7,,,,RHB,OB
Swapnil Asnodkar,Batter,India,50,Uncapped Batters 2,RAJ,no,https://upload.wikimedia.org/wikipedia/commons/thumb/e/e4/Swapnil_Asnodkar_2009.jpg/330px-Swapnil_Asnodkar_2009.jpg,"Chris Brown, CC BY 2.0, via Wikimedia Commons",359,,,2008–2011,20,423,60,21.1,124.8,,,,RHB,OB
Aniket Verma,Batter,India,50,Uncapped Batters 2,HYD,no,,,363,134,2025–2026: 24 matches · 315 runs at SR 160.7,2025–2026,24,315,74,21.0,160.7,,,,RHB,RMF
Dwaraka Ravi Teja,Batter,India,50,Uncapped Batters 2,HYD,no,,,364,,,2008–2013,32,375,60,19.7,118.3,1,9.33,1/19,RHB,LB
Sunny Sohal,Batter,India,50,Uncapped Batters 2,,no,,,379,,,2008–2011,22,368,62,18.4,126.0,,,,RHB,LB
Atharva Taide,Batter,India,40,Uncapped Batters 2,HYD,no,,,415,222,2024–2025: 3 matches · 74 runs at SR 154.2,2023–2025,10,260,66,26.0,146.9,0,24.00,0/4,LHB,SLA
Bipul Sharma,All-rounder,India,75,Uncapped All-rounders 2,HYD,no,,,273,,,2010–2017,33,187,35*,23.4,152.0,17,8.06,2/13,LHB,SLA
Mahipal Lomror,All-rounder,India,50,Uncapped All-rounders 2,BLR,no,,,295,193,2024: 10 matches · 125 runs at SR 183.8 · 0 wkts at econ 18.00,2018–2024,40,527,54*,18.2,141.3,1,8.47,1/22,LHB,SLA
Jagadeesha Suchith,All-rounder,India,50,Uncapped All-rounders 2,HYD,no,,,300,,,2015–2022,22,70,34*,17.5,114.8,19,8.60,2/12,LHB,SLA
Yo Mahesh,All-rounder,India,50,Uncapped All-rounders 2,CHE,no,,,304,,,2008–2012,17,15,6*,7.5,55.6,21,8.83,4/36,RHB,RMF
Arshad Khan,All-rounder,India,50,Uncapped All-rounders 2,GUJ,no,,,309,125,2024–2026: 21 matches · 129 runs at SR 153.6 · 13 wkts at econ 10.37,2023–2026,27,147,58*,21.0,148.5,18,11.06,3/22,LHB,LM
Lalit Yadav,All-rounder,India,50,Uncapped All-rounders 2,DEL,no,,,322,286,2024: 2 matches · 10 runs at SR 83.3 · 0 wkts at econ 18.67,2021–2024,27,305,48*,19.1,105.2,10,8.85,2/11,RHB,OB
Anukul Roy,All-rounder,India,50,Uncapped All-rounders 2,KOL,no,,,336,155,2024–2026: 18 matches · 55 runs at SR 127.9 · 10 wkts at econ 9.45,2019–2026,25,78,29*,9.8,121.9,15,8.90,2/19,LHB,SLA
Mithun Manhas,All-rounder,India,50,Uncapped All-rounders 2,CHE,no,https://upload.wikimedia.org/wikipedia/commons/thumb/7/77/Mithun_manhas.jpg/330px-Mithun_manhas.jpg,"Akshayparmar.gu, CC BY-SA 4.0, via Wikimedia Commons",337,,,2008–2014,55,514,42*,22.3,109.4,0,6.00,0/9,RHB,OB
Debabrata Das,Wicketkeeper,India,40,Uncapped Wicketkeepers 2,KOL,no,,,404,,,2008–2013,31,304,35*,21.7,116.5,,,,RHB,
Kartik Sharma,Wicketkeeper,India,40,Uncapped Wicketkeepers 2,CHE,no,,,405,157,2026: 11 matches · 295 runs at SR 136.6,2026,11,295,71,32.8,136.6,,,,RHB,
Urvil Patel,Wicketkeeper,India,40,Uncapped Wicketkeepers 2,CHE,no,,,432,165,2025–2026: 10 matches · 197 runs at SR 205.2,2025–2026,10,197,65,19.7,205.2,,,,RHB,
Dishant Yagnik,Wicketkeeper,India,40,Uncapped Wicketkeepers 2,RAJ,no,,,450,,,2011–2014,25,170,34,17.0,124.1,,,,LHB,
Yogesh Takawale,Wicketkeeper,India,40,Uncapped Wicketkeepers 2,BLR,no,,,466,,,2008–2014,16,192,45,24.0,107.9,,,,RHB,
Salil Arora,Wicketkeeper,India,40,Uncapped Wicketkeepers 2,HYD,no,,,474,182,2026: 14 matches · 156 runs at SR 159.2,2026,14,156,35,22.3,159.2,,,,RHB,
Yash Dayal,Bowler,India,75,Uncapped Bowlers 2,BLR,no,,,228,79,2024–2025: 29 matches · 28 wkts at econ 9.37,2022–2025,43,4,3,1.3,44.4,41,9.58,3/20,RHB,LFM
Pravin Tambe,Bowler,India,75,Uncapped Bowlers 2,,no,,,245,,,2013–2016,33,18,7*,9.0,46.2,28,7.75,4/20,RHB,LB
Shivam Mavi,Bowler,India,75,Uncapped Bowlers 2,KOL,no,,,248,,,2018–2022,32,51,20,5.7,91.1,30,8.71,4/21,RHB,RFM
Amit Singh,Bowler,India,75,Uncapped Bowlers 2,RAJ,no,,,254,,,2009–2012,23,2,1*,0.5,20.0,28,7.86,4/19,RHB,RMF
Kartik Tyagi,Bowler,India,75,Uncapped Bowlers 2,KOL,no,,,257,130,2024–2026: 15 matches · 18 wkts at econ 9.98,2020–2026,34,24,7,3.4,92.3,33,9.98,3/22,RHB,RF
Harmeet Singh Bansal,Bowler,India,75,Uncapped Bowlers 2,PUN,no,,,263,,,2009–2013,27,18,14,4.5,150.0,26,7.97,3/24,RHB,RM
Suyash Sharma,Bowler,India,75,Uncapped Bowlers 2,BLR,no,https://upload.wikimedia.org/wikipedia/commons/a/ae/Suyash_Sharma.png,"Kolkata Knight Riders, CC BY 3.0, via Wikimedia Commons",270,124,2024–2026: 28 matches · 17 wkts at econ 9.16,2023–2026,39,,,,,27,8.89,3/17,RHB,LB
Rasikh Salam,Bowler,India,75,Uncapped Bowlers 2,BLR,no,,,275,84,2024–2026: 22 matches · 29 wkts at econ 10.15,2019–2026,25,43,10,8.6,102.4,29,10.01,4/24,RHB,RFM
Ruturaj Gaikwad,Batter,India,150,Batters 3,CHE,yes,/players/ruturaj-gaikwad.jpg,"Prime Minister's Office, GODL-India, via Wikimedia Commons",82,51,"2024–2026: 33 matches · 1,042 runs at SR 135.9",2020–2026,85,2839,108*,38.4,135.6,,,,RHB,OB
Mayank Agarwal,Batter,India,150,Batters 3,BLR,yes,https://upload.wikimedia.org/wikipedia/commons/e/ec/Mayank_agarwal_%28cropped%29.jpg,"Akshayparmar.gu, CC BY-SA 4.0, via Wikimedia Commons",84,195,2024–2025: 8 matches · 159 runs at SR 131.4,2011–2025,130,2756,106,23.0,133.5,,,,RHB,OB
Sai Sudharsan,Batter,India,150,Batters 3,GUJ,yes,,,88,3,"2024–2026: 44 matches · 2,008 runs at SR 152.6",2022–2026,57,2515,108*,48.4,149.2,,,,LHB,LB
Shaun Marsh,Batter,Australia,150,Batters 3,PUN,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/2/27/Shaun_Marsh.jpg/330px-Shaun_Marsh.jpg,"YellowMonkey/Blnguyen, CC BY-SA 4.0, via Wikimedia Commons",101,,,2008–2017,71,2477,115,40.0,132.7,,,,LHB,SLA
Murali Vijay,Batter,India,150,Batters 3,CHE,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/4/42/Murali_Vijay.jpg/330px-Murali_Vijay.jpg,"Dee03, CC BY-SA 3.0, via Wikimedia Commons",103,,,2009–2020,106,2619,127,25.9,121.9,0,8.17,0/8,RHB,OB
Steve Smith,Batter,Australia,150,Batters 3,DEL,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/1/1b/STEVE_SMITH_%2811705303043%29.jpg/330px-STEVE_SMITH_%2811705303043%29.jpg,"NAPARAZZI, CC BY-SA 2.0, via Wikimedia Commons",105,,,2012–2021,103,2485,101,34.5,128.1,0,15.00,0/5,RHB,LB
Rahul Tripathi,Batter,India,150,Batters 3,CHE,yes,,,109,174,2024–2025: 11 matches · 220 runs at SR 127.9,2017–2025,100,2291,93,26.3,137.8,0,12.00,0/12,RHB,RM
Devdutt Padikkal,Batter,India,150,Batters 3,BLR,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/a/ab/Devdutt_Padikkal.jpg/330px-Devdutt_Padikkal.jpg,"JaumeBG, CC BY-SA 4.0, via Wikimedia Commons",113,69,2024–2026: 33 matches · 749 runs at SR 152.2,2020–2026,90,2270,101*,26.7,133.1,,,,LHB,OB
Shakib Al Hasan,All-rounder,Bangladesh,150,All-rounders 3,KOL,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/c/c0/Shakib_Al_Hasan_%284%29_%28cropped%29.jpg/330px-Shakib_Al_Hasan_%284%29_%28cropped%29.jpg,"Nurunnaby Chowdhury (Hasive), CC BY-SA 4.0, via Wikimedia Commons",89,,,2011–2021,71,793,66*,19.8,124.5,63,7.44,3/17,LHB,SLA
JP Duminy,All-rounder,South Africa,150,All-rounders 3,MUM,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/5/54/JP_DUMINY_%2815681035036%29.jpg/330px-JP_DUMINY_%2815681035036%29.jpg,"NAPARAZZI, CC BY-SA 2.0, via Wikimedia Commons",93,,,2009–2018,83,2029,78*,39.8,124.0,23,7.38,4/17,LHB,OB
Moeen Ali,All-rounder,England,150,All-rounders 3,KOL,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/d/d1/2018.01.06.17.47.32-Moeen_Ali_%2838876905344%29_%28cropped%29.jpg/330px-2018.01.06.17.47.32-Moeen_Ali_%2838876905344%29_%28cropped%29.jpg,"www.davidmolloyphotography.com from Sydney, Australia, CC BY 2.0, via Wikimedia Commons",95,147,2024–2025: 14 matches · 133 runs at SR 118.8 · 8 wkts at econ 8.62,2018–2025,73,1167,93,22.0,139.8,41,7.23,4/26,LHB,OB
Shivam Dube,All-rounder,India,150,All-rounders 3,CHE,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/6/63/Shivam_Dube_in_PMO_New_Delhi.jpg/330px-Shivam_Dube_in_PMO_New_Delhi.jpg,"Prime Minister's Office, GODL-India, via Wikimedia Commons",99,38,"2024–2026: 41 matches · 1,023 runs at SR 149.6 · 2 wkts at econ 13.88",2019–2026,92,2129,95*,31.3,145.4,6,10.79,2/15,LHB,RM
Sam Curran,All-rounder,England,150,All-rounders 3,CHE,yes,/players/sam-curran.jpg,"Number 10, CC BY 2.0, via Wikimedia Commons",100,78,2024–2025: 18 matches · 384 runs at SR 126.7 · 17 wkts at econ 10.36,2019–2025,64,997,88,24.9,136.4,59,9.74,4/11,LHB,LMF
Riyan Parag,All-rounder,India,150,All-rounders 3,RAJ,yes,,,114,14,"2024–2026: 43 matches · 1,275 runs at SR 156.2 · 5 wkts at econ 8.70",2019–2026,97,1875,95,25.7,144.2,9,9.69,1/5,RHB,OB
Jason Holder,All-rounder,West Indies,150,All-rounders 3,GUJ,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/d/de/Jason_Holder.jpg/330px-Jason_Holder.jpg,"CRICKETNEXT, CC BY 3.0, via Wikimedia Commons",116,97,2026: 11 matches · 65 runs at SR 125.0 · 17 wkts at econ 7.57,2013–2026,57,324,47*,12.5,123.2,70,8.58,4/24,RHB,RMF
Moises Henriques,All-rounder,Australia,150,All-rounders 3,PUN,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/a/ad/Moises%27_Henriques_NSW.jpg/330px-Moises%27_Henriques_NSW.jpg,"paddynapper, CC BY-SA 2.0, via Wikimedia Commons",118,,,2009–2021,62,1000,74*,27.8,126.9,42,8.14,3/12,RHB,RFM
Heinrich Klaasen,Wicketkeeper,South Africa,150,Wicketkeepers 3,HYD,yes,,,91,5,"2024–2026: 45 matches · 1,590 runs at SR 167.0",2018–2026,64,2104,105*,42.1,166.7,,,,RHB,OB
Adam Gilchrist,Wicketkeeper,Australia,150,Wicketkeepers 3,PUN,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/1/1f/Adam_Gilchrist_of_Australia_%28cropped%29.jpg/330px-Adam_Gilchrist_of_Australia_%28cropped%29.jpg,"Luton Anderson, CC BY-SA 2.0, via Wikimedia Commons",111,,,2008–2013,80,2069,109*,27.2,138.4,1,0.00,1/0,LHB,
Jonny Bairstow,Wicketkeeper,England,125,Wicketkeepers 3,MUM,yes,https://upload.wikimedia.org/wikipedia/commons/5/50/Jonny_Bairstow.jpg,"Mcadge, CC BY-SA 4.0, via Wikimedia Commons",140,126,2024–2025: 13 matches · 383 runs at SR 158.9,2019–2025,52,1674,114,34.9,146.1,,,,RHB,
Kumar Sangakkara,Wicketkeeper,Sri Lanka,100,Wicketkeepers 3,HYD,yes,https://upload.wikimedia.org/wikipedia/commons/2/24/Sangakkara_%28portrait%29.jpg,"Sangakkara.jpg: TonyPatterson derivative work: Chamal N (talk), CC BY 2.0, via Wikimedia Commons",153,,,2008–2013,71,1687,94,26.0,121.2,,,,LHB,OB
Phil Salt,Wicketkeeper,England,100,Wicketkeepers 3,BLR,yes,/players/phil-salt.jpg,"Dave Morton, Public domain, via Wikimedia Commons, cropped",157,29,"2024–2026: 31 matches · 1,040 runs at SR 176.9",2023–2026,40,1258,89*,34.0,174.5,,,,RHB,OB
Naman Ojha,Wicketkeeper,India,100,Wicketkeepers 3,DEL,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/a/a9/NAMAN_OJHA_%2816192960225%29.jpg/330px-NAMAN_OJHA_%2816192960225%29.jpg,"NAPARAZZI, CC BY-SA 2.0, via Wikimedia Commons",160,,,2009–2018,113,1554,94*,20.7,118.4,,,,RHB,
Shardul Thakur,Bowler,India,200,Bowlers 3,MUM,yes,,,64,81,2024–2026: 28 matches · 30 wkts at econ 10.88,2015–2026,114,349,68,11.6,132.7,119,9.57,4/34,RHB,RM
Zaheer Khan,Bowler,India,200,Bowlers 3,DEL,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/0/06/Shri_Zaheer_Khan_%28Cricket%29%2C_in_2011_%28cropped%29.jpg/330px-Shri_Zaheer_Khan_%28Cricket%29%2C_in_2011_%28cropped%29.jpg,"Ministry of Youth Affairs and Sports, GODL-India, via Wikimedia Commons",67,,,2008–2017,99,117,23*,8.4,83.0,102,7.59,4/17,RHB,LFM
Vinay Kumar,Bowler,India,200,Bowlers 3,KOL,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/3/37/Vinay_Kumar_%28cricketer%29.jpg/330px-Vinay_Kumar_%28cricketer%29.jpg,"Kolkata Knight Riders - Official, CC BY 3.0, via Wikimedia Commons",68,,,2008–2018,104,310,26*,11.1,113.1,105,8.39,4/40,RHB,RMF
Jaydev Unadkat,Bowler,India,200,Bowlers 3,HYD,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/7/7f/2_09_Jaydev_Unadkat_1.jpg/330px-2_09_Jaydev_Unadkat_1.jpg,"Dave Morton, Public domain, via Wikimedia Commons",69,93,2024–2026: 22 matches · 23 wkts at econ 9.35,2010–2026,116,201,26,12.6,118.9,114,8.94,5/25,RHB,LM
Ashish Nehra,Bowler,India,200,Bowlers 3,HYD,yes,https://upload.wikimedia.org/wikipedia/commons/3/3f/Ashish_Nehra_%286160488612%29_%28cropped%29.jpg,"Chubby Chandru, CC BY 2.0, via Wikimedia Commons",70,,,2008–2017,88,41,22*,5.9,66.1,106,7.85,4/10,RHB,LF
Praveen Kumar,Bowler,India,200,Bowlers 3,,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/2/21/Praveen_Kumar.jpg/330px-Praveen_Kumar.jpg,"Blnguyen, CC BY-SA 3.0, via Wikimedia Commons",73,,,2008–2017,119,340,34,8.9,108.3,90,7.73,3/18,RHB,RMF
Pat Cummins,Bowler,Australia,200,Bowlers 3,HYD,yes,/players/pat-cummins.jpg,"EGilham, CC BY-SA 4.0, via Wikimedia Commons",75,26,2024–2026: 38 matches · 263 runs at SR 152.9 · 42 wkts at econ 9.27,2014–2026,80,642,66*,19.5,152.5,87,8.89,4/34,RHB,RF
Deepak Chahar,Bowler,India,200,Bowlers 3,MUM,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/7/7b/Deepak_Chahar.jpg/330px-Deepak_Chahar.jpg,"G. D. GOENKA SCHOOL, AGRA, CC BY 3.0, via Wikimedia Commons",77,86,2024–2026: 30 matches · 24 wkts at econ 9.37,2016–2026,103,142,39,14.2,137.9,96,8.30,4/13,RHB,RM
Shubham Dubey,Batter,India,40,Uncapped Batters 3,RAJ,no,,,427,163,2024–2026: 20 matches · 220 runs at SR 153.8,2024–2026,20,220,34*,22.0,153.8,,,,LHB,OB
Bharat Chipli,Batter,India,40,Uncapped Batters 3,DEL,no,,,431,,,2008–2013,23,280,61*,18.7,111.6,0,20.00,0/20,RHB,RM
Priyam Garg,Batter,India,40,Uncapped Batters 3,DEL,no,,,435,,,2020–2023,23,273,51*,15.2,113.3,,,,RHB,RM
Unmukt Chand,Batter,India,40,Uncapped Batters 3,MUM,no,https://upload.wikimedia.org/wikipedia/commons/3/35/Unmukt_Chand.jpg,"Dee03, CC BY-SA 3.0, via Wikimedia Commons",440,,,2011–2016,21,300,58,15.0,100.0,,,,RHB,OB
Sachin Baby,Batter,India,40,Uncapped Batters 3,HYD,no,https://upload.wikimedia.org/wikipedia/commons/thumb/d/d4/Sachin_baby.jpg/330px-Sachin_baby.jpg,"Adityadnair15, CC BY-SA 4.0, via Wikimedia Commons",445,305,2025: 1 match,2013–2025,20,144,33,16.0,122.0,2,4.80,2/4,LHB,OB
Mohnish Mishra,Batter,India,40,Uncapped Batters 3,,no,,,457,,,2010–2012,18,237,41,14.8,113.9,,,,RHB,OB
Abhishek Jhunjhunwala,Batter,India,40,Uncapped Batters 3,,no,,,459,,,2010–2012,21,217,53*,16.7,103.3,1,9.11,1/13,RHB,OB
Abhishek Raut,Batter,India,40,Uncapped Batters 3,RAJ,no,,,478,,,2009–2011,22,194,36*,21.6,116.2,0,8.80,0/6,RHB,LB
Ashok Menaria,All-rounder,India,50,Uncapped All-rounders 3,RAJ,no,,,343,,,2011–2013,29,401,40,19.1,112.6,3,7.85,2/20,LHB,SLA
Ajit Chandila,All-rounder,India,50,Uncapped All-rounders 3,RAJ,no,,,355,,,2012–2013,12,4,4*,,57.1,11,6.21,4/13,RHB,OB
Rajagopal Sathish,All-rounder,India,40,Uncapped All-rounders 3,KOL,no,,,383,,,2010–2016,34,270,27*,15.9,116.9,3,10.01,1/11,RHB,RM
Yogesh Nagar,All-rounder,India,40,Uncapped All-rounders 3,DEL,no,,,386,,,2009–2012,26,285,44*,20.4,110.0,4,11.36,2/20,RHB,OB
Harsh Dubey,All-rounder,India,40,Uncapped All-rounders 3,HYD,no,,,396,154,2025–2026: 11 matches · 13 runs at SR 144.4 · 13 wkts at econ 10.19,2025–2026,11,13,9*,6.5,144.4,13,10.19,3/12,LHB,SLA
Abhinav Manohar,All-rounder,India,40,Uncapped All-rounders 3,HYD,no,,,406,233,2024–2025: 10 matches · 70 runs at SR 90.9,2022–2025,27,292,43,15.4,124.3,,,,RHB,LB
Balachandra Akhil,All-rounder,India,40,Uncapped All-rounders 3,,no,,,422,,,2008–2011,15,76,27*,12.7,138.2,6,7.72,2/17,RHB,RMF
Ankeet Chavan,All-rounder,India,40,Uncapped All-rounders 3,RAJ,no,,,429,,,2011–2013,13,12,7*,6.0,109.1,8,7.89,2/23,LHB,SLA
KS Bharat,Wicketkeeper,India,40,Uncapped Wicketkeepers 3,DEL,no,,,477,,,2021–2022,10,199,78*,28.4,122.1,,,,RHB,
CM Gautam,Wicketkeeper,India,40,Uncapped Wicketkeepers 3,DEL,no,,,484,,,2013–2015,13,169,33,16.9,112.7,,,,RHB,
Narayan Jagadeesan,Wicketkeeper,India,30,Uncapped Wicketkeepers 3,KOL,no,,,530,,,2020–2023,13,162,39*,18.0,110.2,,,,RHB,
Nitin Saini,Wicketkeeper,India,30,Uncapped Wicketkeepers 3,PUN,no,,,544,,,2012,10,140,50,14.0,99.3,,,,RHB,
Pinal Shah,Wicketkeeper,India,30,Uncapped Wicketkeepers 3,RAJ,no,,,558,,,2008–2011,16,92,29,11.5,101.1,,,,RHB,
Davy Jacobs,Wicketkeeper,South Africa,30,Uncapped Wicketkeepers 3,MUM,no,,,585,,,2011–2012,7,92,32,13.1,93.9,,,,RHB,RM
Ankit Rajpoot,Bowler,India,50,Uncapped Bowlers 3,RAJ,no,,,288,,,2013–2020,29,26,8,5.2,63.4,24,9.23,5/14,RHB,RMF
Mukesh Choudhary,Bowler,India,50,Uncapped Bowlers 3,CHE,no,,,291,171,2024–2026: 11 matches · 9 wkts at econ 9.91,2022–2026,24,8,4,8.0,100.0,25,9.58,4/46,LHB,LM
Vijaykumar Vyshak,Bowler,India,50,Uncapped Bowlers 3,PUN,no,,,296,133,2024–2026: 19 matches · 17 wkts at econ 10.45,2023–2026,26,16,13*,8.0,100.0,26,10.47,3/20,RHB,RM
Basil Thampi,Bowler,India,50,Uncapped Bowlers 3,MUM,no,,,305,,,2017–2022,25,32,13*,32.0,91.4,22,9.74,3/29,RHB,RFM
Ishwar Pandey,Bowler,India,50,Uncapped Bowlers 3,CHE,no,,,306,,,2013–2015,25,0,0,0.0,0.0,18,7.68,2/23,RHB,RMF
Akash Madhwal,Bowler,India,50,Uncapped Bowlers 3,RAJ,no,,,315,180,2024–2025: 9 matches · 9 wkts at econ 11.19,2023–2025,17,8,4*,,57.1,23,10.06,5/5,RHB,RMF
Vipraj Nigam,Bowler,India,50,Uncapped Bowlers 3,DEL,no,,,323,110,2025–2026: 19 matches · 157 runs at SR 176.4 · 13 wkts at econ 9.77,2025–2026,19,157,39,19.6,176.4,13,9.77,2/18,,
Digvesh Rathi,Bowler,India,50,Uncapped Bowlers 3,LKO,no,,,329,112,2025–2026: 23 matches · 19 wkts at econ 9.08,2025–2026,23,3,2*,3.0,37.5,19,9.08,2/30,,
Sachin Tendulkar,Batter,India,125,Batters 4,MUM,yes,https://upload.wikimedia.org/wikipedia/commons/3/35/Sachin_at_Castrol_Golden_Spanner_Awards_%28crop%29.jpg,"Bollywood Hungama, CC BY 3.0, via Wikimedia Commons",122,,,2008–2013,78,2334,100*,34.8,119.8,0,9.67,0/7,RHB,LB
Prithvi Shaw,Batter,India,125,Batters 4,DEL,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/a/a8/Prithvi_shaw.png/330px-Prithvi_shaw.png,"CRICKETNEXT, CC BY 3.0, via Wikimedia Commons",123,167,2024: 8 matches · 198 runs at SR 163.6,2018–2024,79,1892,99,23.9,147.5,,,,RHB,OB
Aaron Finch,Batter,Australia,125,Batters 4,KOL,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/f/f7/Aaron_Finch.jpg/330px-Aaron_Finch.jpg,"Supun47, CC BY-SA 3.0, via Wikimedia Commons",125,,,2010–2022,92,2091,88*,25.2,128.2,1,9.35,1/11,RHB,SLA
Kane Williamson,Batter,New Zealand,125,Batters 4,GUJ,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/2/2a/Kane_Williamson_in_2019.jpg/330px-Kane_Williamson_in_2019.jpg,"Mark Lockett, CC BY-SA 2.0, via Wikimedia Commons",128,268,2024: 2 matches · 27 runs at SR 100.0,2015–2024,79,2128,89,35.5,125.6,0,10.33,0/7,RHB,OB
Travis Head,Batter,Australia,125,Batters 4,HYD,yes,/players/travis-head.jpg,"EGilham, CC BY 4.0, via Wikimedia Commons, cropped",129,9,"2024–2026: 43 matches · 1,351 runs at SR 176.1",2016–2026,53,1556,102,32.4,170.1,3,11.25,2/30,LHB,OB
Tilak Varma,Batter,India,125,Batters 4,MUM,yes,/players/tilak-varma.jpg,"Buchi Babu Sana, CC BY 4.0, via Wikimedia Commons",130,35,"2024–2026: 43 matches · 1,118 runs at SR 144.8",2022–2026,68,1858,101*,35.7,144.7,0,7.64,0/6,LHB,OB
Rajat Patidar,Batter,India,125,Batters 4,BLR,yes,,,133,20,"2024–2026: 45 matches · 1,208 runs at SR 172.6",2021–2026,57,1612,112*,33.6,164.5,,,,RHB,OB
Rahul Dravid,Batter,India,125,Batters 4,RAJ,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/2/25/Rahul_Dravid_in_PMO_New_Delhi.jpg/330px-Rahul_Dravid_in_PMO_New_Delhi.jpg,"Prime Minister's Office, GODL-India, via Wikimedia Commons",135,,,2008–2013,89,2174,75*,28.2,115.5,,,,RHB,OB
Washington Sundar,All-rounder,India,150,All-rounders 4,GUJ,yes,/players/washington-sundar.jpg,"Dee03, CC BY-SA 4.0, via Wikimedia Commons, cropped",119,89,2024–2026: 25 matches · 510 runs at SR 153.6 · 4 wkts at econ 10.72,2017–2026,83,888,55,20.7,135.4,40,7.77,3/16,LHB,OB
James Faulkner,All-rounder,Australia,150,All-rounders 4,,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/5/55/James_Faulkner.jpg/330px-James_Faulkner.jpg,"Eoin_Morgan_and_James_Faulkner.jpg: Nic Redhead from Birmingham, UK derivative w, CC BY-SA 2.0, via Wikimedia Commons",120,,,2011–2017,60,527,46,21.1,135.5,59,8.69,5/16,RHB,LFM
Venkatesh Iyer,All-rounder,India,125,All-rounders 4,BLR,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/c/c3/Venkatesh_Iyer.png/330px-Venkatesh_Iyer.png,"Kolkata Knight Riders, CC BY 3.0, via Wikimedia Commons",138,67,2024–2026: 32 matches · 721 runs at SR 161.3 · 0 wkts at econ 28.00,2021–2026,68,1677,104,31.6,142.0,3,10.59,2/29,LHB,RM
Deepak Hooda,All-rounder,India,125,All-rounders 4,CHE,yes,,,142,187,2024–2025: 18 matches · 176 runs at SR 120.5 · 0 wkts at econ 9.25,2015–2025,125,1496,64,17.6,127.6,10,8.64,2/16,RHB,OB
Cameron Green,All-rounder,Australia,125,All-rounders 4,KOL,yes,,,147,52,2024–2026: 27 matches · 577 runs at SR 144.6 · 17 wkts at econ 9.39,2023–2026,43,1029,100*,38.1,151.1,23,9.44,2/12,RHB,RFM
Ben Stokes,All-rounder,England,125,All-rounders 4,CHE,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/3/3e/BEN_STOKES_%2811704837023%29_%28cropped%29.jpg/330px-BEN_STOKES_%2811704837023%29_%28cropped%29.jpg,"NAPARAZZI, CC BY-SA 2.0, via Wikimedia Commons",149,,,2017–2023,45,935,107*,24.6,134.0,28,8.64,3/15,LHB,RFM
Stuart Binny,All-rounder,India,100,All-rounders 4,RAJ,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/0/0f/Stuart_Binny_%282019%29.jpg/330px-Stuart_Binny_%282019%29.jpg,"News18 SportsNext, CC BY 3.0, via Wikimedia Commons",156,,,2010–2019,95,880,48*,19.1,128.8,22,7.66,2/14,RHB,RMF
Liam Livingstone,All-rounder,England,100,All-rounders 4,HYD,yes,,,161,135,2024–2026: 19 matches · 238 runs at SR 127.3 · 5 wkts at econ 7.62,2019–2026,51,1066,94,25.4,155.2,13,9.02,3/27,RHB,OB
Dhruv Jurel,Wicketkeeper,India,100,Wicketkeepers 4,RAJ,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/a/a2/Dhruv_Jurel.jpg/330px-Dhruv_Jurel.jpg,"JaumeBG, CC BY-SA 4.0, via Wikimedia Commons",176,36,"2024–2026: 44 matches · 1,043 runs at SR 151.8",2023–2026,57,1195,81*,31.4,154.2,,,,RHB,
Jitesh Sharma,Wicketkeeper,India,100,Wicketkeepers 4,BLR,yes,,,183,88,2024–2026: 45 matches · 564 runs at SR 146.5,2022–2026,71,1107,85*,23.1,152.5,,,,RHB,
Devon Conway,Wicketkeeper,New Zealand,75,Wicketkeepers 4,CHE,yes,,,216,199,2025: 6 matches · 156 runs at SR 131.1,2022–2025,29,1080,92*,43.2,139.7,,,,LHB,RM
Ryan Rickelton,Wicketkeeper,South Africa,75,Wicketkeepers 4,MUM,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/9/9b/2_40_Ryan_Rickleton.jpg/330px-2_40_Ryan_Rickleton.jpg,"Dave Morton, Public domain, via Wikimedia Commons",222,49,2025–2026: 26 matches · 836 runs at SR 168.2,2025–2026,26,836,123*,34.8,168.2,,,,LHB,SLA
Josh Inglis,Wicketkeeper,Australia,75,Wicketkeepers 4,LKO,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/9/95/Josh_Inglis_The_Test_clip.png/330px-Josh_Inglis_The_Test_clip.png,"Prime Video AU & NZ, CC BY 3.0, via Wikimedia Commons",278,85,2025–2026: 17 matches · 544 runs at SR 173.2,2025–2026,17,544,85,38.9,173.2,,,,RHB,
Sam Billings,Wicketkeeper,England,50,Wicketkeepers 4,KOL,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/2/29/Sam_Billings_Kent_V_Surrey_2015_at_Kia_Oval_Cricket_Ground_%2827190750944%29.jpg/330px-Sam_Billings_Kent_V_Surrey_2015_at_Kia_Oval_Cricket_Ground_%2827190750944%29.jpg,"M.o.B 68, CC BY-SA 2.0, via Wikimedia Commons",326,,,2016–2022,30,503,56,19.3,129.6,,,,RHB,
Arshdeep Singh,Bowler,India,200,Bowlers 4,PUN,yes,/players/arshdeep-singh.jpg,"Prime Minister's Office, GODL-India, via Wikimedia Commons",79,28,2024–2026: 46 matches · 54 wkts at econ 9.67,2019–2026,97,32,10*,5.3,68.1,111,9.19,5/32,LHB,LMF
Pragyan Ojha,Bowler,India,150,Bowlers 4,MUM,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/5/5d/Pragyan_Ojha.jpg/330px-Pragyan_Ojha.jpg,"Dee03, CC BY-SA 3.0, via Wikimedia Commons",81,,,2008–2015,92,16,3,1.3,35.6,89,7.37,3/11,LHB,SLA
Ishant Sharma,Bowler,India,150,Bowlers 4,GUJ,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/3/3f/Ishant_Sharma.JPG/330px-Ishant_Sharma.JPG,"Blnguyen, CC BY-SA 3.0, via Wikimedia Commons",83,150,2024–2025: 16 matches · 14 wkts at econ 10.37,2008–2025,117,57,10*,9.5,82.6,96,8.38,5/12,RHB,RFM
Jofra Archer,Bowler,England,150,Bowlers 4,RAJ,yes,https://upload.wikimedia.org/wikipedia/commons/d/de/Jofra_Archer_%283%29.jpg,"BBC News اردو, CC BY 3.0, via Wikimedia Commons",86,53,2025–2026: 28 matches · 127 runs at SR 130.9 · 36 wkts at econ 9.38,2018–2026,68,326,32,13.0,144.9,84,8.22,3/15,RHB,RF
RP Singh,Bowler,India,150,Bowlers 4,,yes,,,87,,,2008–2016,82,52,10,3.5,68.4,90,7.90,4/22,RHB,LFM
Karn Sharma,Bowler,India,150,Bowlers 4,MUM,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/2/28/Karn_Sharma_2015.jpg/330px-Karn_Sharma_2015.jpg,"NAPARAZZI, CC BY-SA 2.0, via Wikimedia Commons",90,136,2024–2025: 15 matches · 14 wkts at econ 9.79,2009–2025,90,352,39*,13.5,119.3,83,8.38,4/16,LHB,LB
Dhawal Kulkarni,Bowler,India,150,Bowlers 4,MUM,yes,,,94,,,2008–2021,92,104,28*,11.6,96.3,86,8.31,4/14,RHB,RM
Imran Tahir,Bowler,South Africa,150,Bowlers 4,CHE,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/c/cf/Imran_Tahir.jpg/330px-Imran_Tahir.jpg,"Harrias, CC BY-SA 3.0, via Wikimedia Commons",96,,,2014–2021,59,33,13*,8.2,89.2,82,7.76,4/12,RHB,LB
MD Choudhary,Batter,India,40,Uncapped Batters 4,LKO,no,,,487,186,2026: 10 matches · 170 runs at SR 141.7,2026,10,170,54*,28.3,141.7,,,,,
Karan Goel,Batter,India,40,Uncapped Batters 4,PUN,no,,,493,,,2008–2010,22,218,38,14.5,94.4,0,8.45,0/7,LHB,RM
Faiz Fazal,Batter,India,30,Uncapped Batters 4,RAJ,no,,,515,,,2010–2011,12,183,45,18.3,105.8,0,10.00,0/6,LHB,RM
Dominic Thornely,Batter,Australia,30,Uncapped Batters 4,MUM,no,https://upload.wikimedia.org/wikipedia/commons/thumb/1/12/Dominic_Thornley.jpg/330px-Dominic_Thornley.jpg,"paddynapper, CC BY-SA 2.0, via Wikimedia Commons",524,,,2008,6,39,30,19.5,73.6,3,5.71,2/7,RHB,RM
Anirudha Srikkanth,Batter,India,30,Uncapped Batters 4,HYD,no,,,526,,,2008–2014,20,136,64,17.0,120.4,,,,RHB,
Akshath Reddy,Batter,India,30,Uncapped Batters 4,HYD,no,,,538,,,2012–2013,12,164,42,16.4,102.5,,,,RHB,LB
Anmolpreet Singh,Batter,India,30,Uncapped Batters 4,HYD,no,,,542,290,2024: 2 matches · 5 runs at SR 83.3,2021–2024,9,139,36,15.4,120.9,,,,,
Aiden Blizzard,Batter,Australia,30,Uncapped Batters 4,MUM,no,https://upload.wikimedia.org/wikipedia/commons/thumb/d/d1/Aiden_Blizzard.jpg/330px-Aiden_Blizzard.jpg,"Naparazzi, CC BY-SA 2.0, via Wikimedia Commons",551,,,2011–2012,7,120,51,17.1,133.3,,,,LHB,LM
Syed Mohammed,All-rounder,India,40,Uncapped All-rounders 4,BLR,no,,,441,,,2011–2013,11,29,13*,14.5,111.5,8,8.84,2/15,LHB,SLA
Raiphi Gomez,All-rounder,India,40,Uncapped All-rounders 4,,no,,,475,,,2011–2013,13,50,26*,10.0,98.0,5,8.06,2/14,RHB,RFM
Vidyut Sivaramakrishnan,All-rounder,India,30,Uncapped All-rounders 4,CHE,no,,,505,,,2008,9,145,54,18.1,133.0,1,11.00,1/22,LHB,SLA
Wilkin Mota,All-rounder,India,30,Uncapped All-rounders 4,PUN,no,,,508,,,2008–2009,12,56,25,9.3,74.7,4,8.08,1/6,RHB,RM
Siddharth Chitnis,All-rounder,India,30,Uncapped All-rounders 4,PUN,no,,,533,,,2008–2012,11,99,38,14.1,111.2,2,10.00,2/40,RHB,OB
Suyash Prabhudessai,All-rounder,India,30,Uncapped All-rounders 4,BLR,no,https://upload.wikimedia.org/wikipedia/commons/thumb/5/5c/Suyash_Prabhudessai.jpg/330px-Suyash_Prabhudessai.jpg,"Saaksha TV, CC BY 3.0, via Wikimedia Commons",552,263,2024: 1 match · 24 runs at SR 133.3,2022–2024,11,126,34,12.6,118.9,,,,RHB,RM
Shivam Sharma,All-rounder,India,30,Uncapped All-rounders 4,PUN,no,,,559,,,2014–2015,5,5,4,5.0,166.7,4,8.68,2/26,RHB,OB
Lee Carseldine,All-rounder,Australia,30,Uncapped All-rounders 4,RAJ,no,https://upload.wikimedia.org/wikipedia/commons/thumb/2/2d/Lee_Carseldine.jpg/330px-Lee_Carseldine.jpg,"Ltjsc77, CC BY-SA 4.0, via Wikimedia Commons",561,,,2009,5,81,39,20.2,119.1,1,6.00,1/6,LHB,LM
Vishnu Vinod,Wicketkeeper,India,30,Uncapped Wicketkeepers 4,PUN,no,,,590,276,2026: 1 match · 15 runs at SR 187.5,2017–2026,7,71,30,11.8,109.2,,,,RHB,RMF
Arun Karthik,Wicketkeeper,India,30,Uncapped Wicketkeepers 4,BLR,no,,,591,,,2010–2013,17,51,19*,10.2,100.0,,,,RHB,LB
Mahesh Rawat,Wicketkeeper,India,30,Uncapped Wicketkeepers 4,,no,,,592,,,2008–2013,18,55,23*,11.0,79.7,,,,RHB,
Sheldon Jackson,Wicketkeeper,India,30,Uncapped Wicketkeepers 4,KOL,no,,,597,,,2017–2022,9,61,16,10.2,107.0,,,,RHB,OB
Josh Philippe,Wicketkeeper,Australia,30,Uncapped Wicketkeepers 4,BLR,no,https://upload.wikimedia.org/wikipedia/commons/thumb/e/e4/20261203_Philippe_%28cropped%29.jpg/330px-20261203_Philippe_%28cropped%29.jpg,"QWisps, CC BY-SA 4.0, via Wikimedia Commons",625,,,2020,5,78,33,19.5,101.3,,,,RHB,
Amit Paunikar,Wicketkeeper,India,30,Uncapped Wicketkeepers 4,RAJ,no,,,660,,,2010–2011,5,49,20,9.8,84.5,,,,RHB,RM
Anureet Singh,Bowler,India,50,Uncapped Bowlers 4,RAJ,no,,,330,,,2009–2018,23,36,15,9.0,76.6,18,9.07,3/23,RHB,RMF
Ankit Sharma,Bowler,India,50,Uncapped Bowlers 4,RAJ,no,,,338,,,2012–2018,22,87,30,12.4,129.9,12,7.36,2/20,LHB,SLA
Alfonso Thomas,Bowler,South Africa,50,Uncapped Bowlers 4,,no,https://upload.wikimedia.org/wikipedia/commons/thumb/5/5a/Alfonso_Thomas_1.jpg/330px-Alfonso_Thomas_1.jpg,"Harrias, CC BY-SA 3.0, via Wikimedia Commons",344,,,2011–2012,15,20,12,10.0,105.3,14,7.73,3/22,RHB,RFM
Sakib Hussain,Bowler,India,50,Uncapped Bowlers 4,HYD,no,,,368,137,2026: 11 matches · 15 wkts at econ 9.45,2026,11,5,5*,,71.4,15,9.45,4/24,RHB,RFM
Abu Nechim,Bowler,India,50,Uncapped Bowlers 4,BLR,no,https://upload.wikimedia.org/wikipedia/commons/thumb/9/9b/Abu_Nechim.jpg/330px-Abu_Nechim.jpg,"GANIGHY, CC BY-SA 4.0, via Wikimedia Commons",370,,,2010–2015,17,36,18*,36.0,138.5,12,8.69,2/13,RHB,RFM
Bhargav Bhatt,Bowler,India,50,Uncapped Bowlers 4,PUN,no,,,374,,,2011–2013,17,6,6*,6.0,85.7,12,8.05,4/22,LHB,SLA
Ashwani Kumar,Bowler,India,50,Uncapped Bowlers 4,MUM,no,,,375,140,2025–2026: 10 matches · 17 wkts at econ 10.95,2025–2026,10,1,1*,,16.7,17,10.95,4/24,LHB,LMF
Shalabh Srivastava,Bowler,India,50,Uncapped Bowlers 4,PUN,no,,,378,,,2010–2011,14,5,3*,5.0,100.0,14,9.38,2/20,RHB,LFM
Aiden Markram,Batter,South Africa,125,Batters 5,LKO,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/6/6a/Aiden_Markram.jpg/330px-Aiden_Markram.jpg,"Marcel Sigg, CC0, via Wikimedia Commons",139,54,2024–2026: 36 matches · 896 runs at SR 139.3 · 4 wkts at econ 10.53,2021–2026,69,1671,68*,30.4,135.5,6,9.61,2/30,RHB,OB
Brad Hodge,Batter,Australia,125,Batters 5,RAJ,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/1/19/Brad_Hodge_2008.jpg/330px-Brad_Hodge_2008.jpg,"NAPARAZZI, CC BY-SA 2.0, via Wikimedia Commons",141,,,2008–2014,66,1400,73,33.3,125.2,17,7.77,4/13,RHB,OB
Michael Hussey,Batter,Australia,125,Batters 5,CHE,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/5/58/Mike_Hussey_3.jpg/330px-Mike_Hussey_3.jpg,"YellowMonkey/Blnguyen, CC BY-SA 4.0, via Wikimedia Commons",143,,,2008–2015,59,1977,116*,38.8,122.6,,,,LHB,RM
Shimron Hetmyer,Batter,West Indies,125,Batters 5,RAJ,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/8/8a/Shimron_Hetmyer.jpg/330px-Shimron_Hetmyer.jpg,"CRICKETNEXT, CC BY 3.0, via Wikimedia Commons",144,119,2024–2026: 34 matches · 430 runs at SR 142.4,2019–2026,94,1560,75,27.4,149.3,,,,LHB,
Karun Nair,Batter,India,125,Batters 5,DEL,yes,,,146,164,2025–2026: 10 matches · 216 runs at SR 162.4,2013–2026,86,1712,89,23.5,131.3,,,,RHB,OB
Mahela Jayawardene,Batter,Sri Lanka,125,Batters 5,DEL,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/f/f6/Mahela_Jayawardene.jpg/330px-Mahela_Jayawardene.jpg,"Hashir Milhan from Colombo, Sri Lanka, CC BY 2.0, via Wikimedia Commons",148,,,2008–2013,80,1802,110*,28.6,123.3,,,,RHB,RM
Mandeep Singh,Batter,India,125,Batters 5,KOL,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/3/35/Mandeep_Singh_2019.jpg/330px-Mandeep_Singh_2019.jpg,"Dee03, CC BY-SA 4.0, via Wikimedia Commons",150,,,2010–2023,111,1706,77*,20.8,122.9,0,13.00,0/8,RHB,RM
Manoj Tiwary,Batter,India,100,Batters 5,PUN,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/f/f3/Manoj_Tiwary_2.jpg/330px-Manoj_Tiwary_2.jpg,"Blnguyen, CC BY-SA 3.0, via Wikimedia Commons",158,,,2008–2018,98,1695,75*,28.7,117.0,1,11.86,1/11,RHB,LB
Andrew Symonds,All-rounder,Australia,100,All-rounders 5,MUM,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/a/a7/Andrew_Symonds_flickr1.jpg/330px-Andrew_Symonds_flickr1.jpg,"WYD ebenedict.org Sydney, CC BY 2.0, via Wikimedia Commons",163,,,2008–2011,39,974,117*,36.1,129.9,20,7.67,3/21,RHB,RM
Dan Christian,All-rounder,Australia,100,All-rounders 5,BLR,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/1/12/Daniel_Christian.jpg/330px-Daniel_Christian.jpg,"Naparazzi, CC BY-SA 2.0, via Wikimedia Commons",166,,,2011–2021,49,460,39,14.8,115.6,38,8.10,2/10,RHB,RFM
Vijay Shankar,All-rounder,India,100,All-rounders 5,CHE,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/0/06/Vijay_Shankar_3.jpg/330px-Vijay_Shankar_3.jpg,"Dee03, CC BY-SA 4.0, via Wikimedia Commons",168,183,2024–2025: 13 matches · 201 runs at SR 123.3,2014–2025,78,1233,69*,26.2,129.8,9,8.67,2/19,RHB,RM
Angelo Mathews,All-rounder,Sri Lanka,100,All-rounders 5,DEL,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/b/b0/Angelo_Mathews.jpg/330px-Angelo_Mathews.jpg,"paddynapper, CC BY-SA 2.0, via Wikimedia Commons",169,,,2009–2017,49,724,65*,23.4,125.9,27,8.18,4/19,RHB,RM
David Hussey,All-rounder,Australia,100,All-rounders 5,CHE,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/9/9e/David_Hussey_2.jpg/330px-David_Hussey_2.jpg,"YellowMonkey/Blnguyen, CC BY-SA 4.0, via Wikimedia Commons",170,,,2008–2014,64,1322,71,27.0,123.0,8,8.97,2/2,RHB,OB
Wanindu Hasaranga,All-rounder,Sri Lanka,100,All-rounders 5,RAJ,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/2/2c/Waniya.jpg/330px-Waniya.jpg,"04 ATM 04, CC BY-SA 4.0, via Wikimedia Commons",186,158,2025: 11 matches · 9 runs at SR 60.0 · 11 wkts at econ 9.05,2021–2025,37,81,18,5.4,92.0,46,8.41,5/18,RHB,LB
Marco Jansen,All-rounder,South Africa,100,All-rounders 5,PUN,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/a/a5/RSA_vs_AUS_Day_2_-_Marco_Jansen.jpg/330px-RSA_vs_AUS_Day_2_-_Marco_Jansen.jpg,"EGilham, CC BY-SA 4.0, via Wikimedia Commons",190,76,2024–2026: 31 matches · 144 runs at SR 119.0 · 26 wkts at econ 10.01,2021–2026,49,192,34*,12.8,110.3,45,9.63,3/17,RHB,LF
Thisara Perera,All-rounder,Sri Lanka,100,All-rounders 5,,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/d/d5/Thisara_Perera_getting_ready_to_bowl.JPG/330px-Thisara_Perera_getting_ready_to_bowl.JPG,"Amal316, CC BY-SA 4.0, via Wikimedia Commons",192,,,2010–2016,37,422,40,19.2,137.5,31,8.73,3/20,LHB,RMF
Mark Boucher,Wicketkeeper,South Africa,50,Wicketkeepers 5,KOL,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/8/8e/Markboucher.jpg/330px-Markboucher.jpg,"Harrias, CC BY-SA 3.0, via Wikimedia Commons",351,,,2008–2011,31,394,50*,28.1,127.5,,,,RHB,RM
Rahmanullah Gurbaz,Wicketkeeper,Afghanistan,50,Wicketkeepers 5,KOL,yes,,,371,203,2024–2025: 7 matches · 136 runs at SR 137.4,2023–2025,18,363,81,21.4,134.9,,,,RHB,
Shai Hope,Wicketkeeper,West Indies,40,Wicketkeepers 5,DEL,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/c/c3/Shai_Hope.jpg/330px-Shai_Hope.jpg,"CRICKETNEXT, CC BY 3.0, via Wikimedia Commons",467,177,2024: 9 matches · 183 runs at SR 150.0,2024,9,183,41,22.9,150.0,,,,RHB,LM
Kamran Akmal,Wicketkeeper,Pakistan,40,Wicketkeepers 5,RAJ,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/f/f6/Kamran_akmal.jpg/330px-Kamran_akmal.jpg,"Harrias, CC BY-SA 3.0, via Wikimedia Commons",482,,,2008,6,128,53*,25.6,164.1,,,,RHB,RM
Matthew Wade,Wicketkeeper,Australia,30,Wicketkeepers 5,GUJ,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/2/23/Matthew_Wade.jpg/330px-Matthew_Wade.jpg,"paddynapper, CC BY-SA 2.0, via Wikimedia Commons",507,291,2024: 2 matches · 4 runs at SR 66.7,2011–2024,15,183,35,13.1,103.4,,,,LHB,RM
Morné van Wyk,Wicketkeeper,South Africa,30,Wicketkeepers 5,KOL,yes,,,514,,,2009,5,167,74,55.7,126.5,,,,RHB,SLA
Morné Morkel,Bowler,South Africa,150,Bowlers 5,KOL,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/a/a3/Morne_Morkel.jpg/330px-Morne_Morkel.jpg,"YellowMonkey/Blnguyen, CC BY-SA 4.0, via Wikimedia Commons",97,,,2009–2016,70,126,23*,11.5,140.0,77,7.69,4/20,LHB,RF
Avesh Khan,Bowler,India,150,Bowlers 5,LKO,yes,,,98,61,2024–2026: 35 matches · 38 wkts at econ 10.14,2017–2026,82,68,19*,17.0,158.1,93,9.28,4/24,RHB,RFM
Khaleel Ahmed,Bowler,India,150,Bowlers 5,CHE,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/f/f8/2_29_Khaleel_mugshot.jpg/330px-2_29_Khaleel_mugshot.jpg,"Dave Morton, Public domain, via Wikimedia Commons",102,68,2024–2026: 33 matches · 34 wkts at econ 9.44,2018–2026,76,2,1*,0.4,22.2,91,8.96,3/21,RHB,LFM
Ravi Bishnoi,Bowler,India,150,Bowlers 5,RAJ,yes,,,104,75,2024–2026: 34 matches · 30 wkts at econ 9.76,2020–2026,86,45,13,3.8,65.2,83,8.36,4/41,RHB,LB
Rahul Chahar,Bowler,India,150,Bowlers 5,CHE,yes,,,106,160,2024–2026: 11 matches · 10 wkts at econ 9.28,2017–2026,80,129,25*,8.1,104.0,75,7.78,4/27,RHB,LB
Prasidh Krishna,Bowler,India,150,Bowlers 5,GUJ,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/3/3a/Prasidh_Krishna.jpg/330px-Prasidh_Krishna.jpg,"JaumeBG, CC BY-SA 4.0, via Wikimedia Commons",107,50,2025–2026: 27 matches · 41 wkts at econ 9.13,2018–2026,78,15,6*,5.0,48.4,90,8.99,4/28,RHB,RFM
Munaf Patel,Bowler,India,150,Bowlers 5,,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/0/00/Munaf_Patel_2.jpg/330px-Munaf_Patel_2.jpg,"Blnguyen, CC BY-SA 3.0, via Wikimedia Commons",110,,,2008–2017,63,39,23*,6.5,95.1,74,7.52,5/21,RHB,RFM
Lakshmipathy Balaji,Bowler,India,150,Bowlers 5,PUN,yes,,,112,,,2008–2014,73,36,15,4.5,73.5,76,8.05,5/24,RHB,RFM
Biplab Samantray,Batter,India,30,Uncapped Batters 5,HYD,no,,,564,,,2012–2013,9,125,55,25.0,110.6,,,,RHB,RM
Harpreet Singh Bhatia,Batter,India,30,Uncapped Batters 5,PUN,no,https://upload.wikimedia.org/wikipedia/commons/thumb/6/61/Harpreet_Singh_Bhatia.jpg/330px-Harpreet_Singh_Bhatia.jpg,"Dee03, CC BY-SA 4.0, via Wikimedia Commons",570,277,2024: 2 matches · 27 runs at SR 79.4,2010–2024,9,123,41,17.6,103.4,,,,LHB,RM
Paras Dogra,Batter,India,30,Uncapped Batters 5,KOL,no,,,571,,,2010–2013,13,127,41,11.5,92.0,,,,RHB,LB
Niraj Patel,Batter,India,30,Uncapped Batters 5,RAJ,no,,,575,,,2008–2009,9,121,57,30.2,101.7,,,,LHB,
Himmat Singh,Batter,India,30,Uncapped Batters 5,LKO,no,,,576,214,2025–2026: 9 matches · 92 runs at SR 133.3,2025–2026,9,92,40*,30.7,133.3,,,,RHB,OB
Manpreet Juneja,Batter,India,30,Uncapped Batters 5,DEL,no,,,579,,,2013,7,125,49,17.9,97.7,,,,RHB,OB
Daniel Harris,Batter,Australia,30,Uncapped Batters 5,,no,https://upload.wikimedia.org/wikipedia/commons/thumb/2/2d/Daniel_Harris.jpg/330px-Daniel_Harris.jpg,"YellowMonkey, CC BY-SA 3.0, via Wikimedia Commons",583,,,2012,4,111,47,27.8,109.9,0,8.67,0/11,RHB,RM
S Rana,Batter,India,30,Uncapped Batters 5,BLR,no,,,584,,,2011–2014,11,91,19*,22.8,112.3,0,6.75,0/2,,
Aman Hakim Khan,All-rounder,India,30,Uncapped All-rounders 5,DEL,no,,,567,,,2022–2023,12,115,51,12.8,110.6,0,13.00,0/13,RHB,RM
Pardeep Sahu,All-rounder,India,30,Uncapped All-rounders 5,PUN,no,,,569,,,2016,5,19,18*,19.0,146.2,3,8.34,2/18,RHB,LB
Prerak Mankad,All-rounder,India,30,Uncapped All-rounders 5,LKO,no,,,578,,,2022–2023,6,97,64*,32.3,132.9,,,,RHB,RM
Prashant Veer,All-rounder,India,30,Uncapped All-rounders 5,CHE,no,,,582,217,2026: 6 matches · 90 runs at SR 134.3 · 0 wkts at econ 12.50,2026,6,90,43,45.0,134.3,0,12.50,0/25,LHB,SLA
George Garton,All-rounder,England,30,Uncapped All-rounders 5,BLR,no,,,588,,,2021,5,2,2*,2.0,50.0,3,9.00,1/27,LHB,LFM
Vivrant Sharma,All-rounder,India,30,Uncapped All-rounders 5,HYD,no,,,602,,,2023,3,69,69,69.0,146.8,0,12.33,0/18,LHB,LB
Praveen Dubey,All-rounder,India,30,Uncapped All-rounders 5,PUN,no,,,605,262,2025: 1 match · 1 wkt at econ 10.00,2020–2025,5,23,16,23.0,69.7,2,8.54,1/19,RHB,LB
Ankit Soni,All-rounder,India,30,Uncapped All-rounders 5,,no,,,609,,,2017,7,7,7*,3.5,77.8,2,7.93,1/16,RHB,LB
Eklavya Dwivedi,Wicketkeeper,India,30,Uncapped Wicketkeepers 5,,no,,,665,,,2016,4,24,19,12.0,171.4,,,,RHB,
Nikhil Naik,Wicketkeeper,India,30,Uncapped Wicketkeepers 5,KOL,no,,,687,,,2016–2020,4,31,22,7.8,62.0,,,,RHB,
Kumar Kushagra,Wicketkeeper,India,30,Uncapped Wicketkeepers 5,GUJ,no,,,698,265,2024–2026: 5 matches · 21 runs at SR 100.0,2024–2026,5,21,18,5.2,100.0,,,,RHB,
Robin Minz,Wicketkeeper,India,30,Uncapped Wicketkeepers 5,MUM,no,,,731,281,2025–2026: 4 matches · 12 runs at SR 63.2,2025–2026,4,12,5,4.0,63.2,,,,LHB,SLA
Devraj Patil,Wicketkeeper,India,30,Uncapped Wicketkeepers 5,BLR,no,,,739,,,2008,2,13,9,6.5,100.0,,,,RHB,
Chandan Madan,Wicketkeeper,India,30,Uncapped Wicketkeepers 5,MUM,no,,,745,,,2010,1,15,15,15.0,78.9,,,,RHB,
Kumar Kartikeya,Bowler,India,40,Uncapped Bowlers 5,RAJ,no,,,384,236,2025: 4 matches · 2 wkts at econ 9.75,2022–2025,16,12,6,3.0,70.6,12,8.66,2/22,RHB,SLA
Brijesh Sharma,Bowler,India,40,Uncapped Bowlers 5,RAJ,no,,,387,149,2026: 13 matches · 14 wkts at econ 9.89,2026,13,2,1*,,50.0,14,9.89,2/18,,
Akash Singh,Bowler,India,40,Uncapped Bowlers 5,LKO,no,,,398,185,2025–2026: 5 matches · 8 wkts at econ 9.85,2021–2026,12,,,,,13,9.86,3/26,RHB,LMF
Ali Murtaza,Bowler,India,40,Uncapped Bowlers 5,,no,,,399,,,2010–2013,12,10,5,10.0,71.4,9,7.11,3/15,LHB,SLA
Karanveer Singh,Bowler,India,40,Uncapped Bowlers 5,PUN,no,,,400,,,2014–2015,9,12,5*,12.0,70.6,12,9.44,4/54,RHB,LB
Praful Hinge,Bowler,India,40,Uncapped Bowlers 5,HYD,no,,,410,159,2026: 7 matches · 14 wkts at econ 11.73,2026,7,3,3,3.0,33.3,14,11.73,4/34,RHB,RMF
KP Appanna,Bowler,India,40,Uncapped Bowlers 5,BLR,no,,,419,,,2009–2012,13,2,1*,2.0,50.0,9,7.94,4/19,RHB,SLA
Simarjeet Singh,Bowler,India,40,Uncapped Bowlers 5,HYD,no,,,420,197,2024–2025: 8 matches · 7 wkts at econ 11.91,2022–2025,14,10,3*,3.3,66.7,11,10.00,3/26,RHB,RMF
Rinku Singh,Batter,India,100,Batters 6,KOL,yes,/players/rinku-singh.jpg,"Unknown author, CC0, via Wikimedia Commons",162,74,2024–2026: 41 matches · 669 runs at SR 150.3,2018–2026,72,1394,83*,34.0,146.0,,,,LHB,OB
Tim David,Batter,Australia,100,Batters 6,BLR,yes,,,165,59,2024–2026: 41 matches · 733 runs at SR 176.6,2021–2026,66,1151,70*,32.9,177.1,0,18.00,0/18,RHB,OB
Saurabh Tiwary,Batter,India,100,Batters 6,MUM,yes,,,173,,,2008–2021,92,1494,61,28.7,120.1,,,,LHB,OB
Sourav Ganguly,Batter,India,100,Batters 6,,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/e/e8/Sourav_Ganguly_closeup.jpg/330px-Sourav_Ganguly_closeup.jpg,"Bollywood Hungama, CC BY 3.0, via Wikimedia Commons",177,,,2008–2012,59,1349,91,25.5,106.8,10,7.89,2/21,LHB,RM
Chris Lynn,Batter,Australia,100,Batters 6,MUM,yes,,,180,,,2012–2021,42,1329,93*,34.1,140.6,,,,RHB,SLA
Subramaniam Badrinath,Batter,India,100,Batters 6,CHE,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/8/83/Subramaniam_Badrinath.JPG/330px-Subramaniam_Badrinath.JPG,"Giridhar Mahadevan, CC BY-SA 3.0, via Wikimedia Commons",184,,,2008–2013,94,1441,71*,30.7,118.9,,,,RHB,OB
Eoin Morgan,Batter,England,100,Batters 6,KOL,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/4/47/Eoin_morgan.jpg/330px-Eoin_morgan.jpg,"Harrias, CC BY-SA 3.0, via Wikimedia Commons",185,,,2010–2021,83,1405,68*,22.7,122.6,,,,LHB,
Vaibhav Sooryavanshi,Batter,India,100,Batters 6,RAJ,yes,,,189,32,"2025–2026: 23 matches · 1,028 runs at SR 229.0",2025–2026,23,1028,103,44.7,229.0,,,,LHB,SLA
Kedar Jadhav,All-rounder,India,100,All-rounders 6,BLR,yes,,,193,,,2010–2023,95,1208,69,22.4,123.1,,,,RHB,OB
Shahbaz Ahmed,All-rounder,India,100,All-rounders 6,LKO,yes,,,194,101,2024–2026: 24 matches · 282 runs at SR 131.2 · 13 wkts at econ 10.64,2020–2026,63,603,59*,20.8,123.3,27,9.79,3/7,LHB,SLA
Azhar Mahmood,All-rounder,Pakistan,100,All-rounders 6,KOL,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/a/a2/Azhar_Mahmood.jpg/330px-Azhar_Mahmood.jpg,"Kolkata Knight Riders - Official, CC BY 3.0, via Wikimedia Commons",198,,,2012–2015,23,388,80,20.4,128.1,29,7.82,3/20,RHB,RMF
Johan Botha,All-rounder,South Africa,75,All-rounders 6,KOL,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/8/8d/Johan_Botha.jpg/330px-Johan_Botha.jpg,"YellowMonkey/Blnguyen, CC BY-SA 4.0, via Wikimedia Commons",203,,,2009–2015,34,409,67*,20.4,113.9,25,6.92,3/6,RHB,OB
Sanath Jayasuriya,All-rounder,Sri Lanka,75,All-rounders 6,MUM,yes,https://upload.wikimedia.org/wikipedia/commons/1/16/Sanath_jayasuriya_portrait.jpg,"User:Chamal_N, CC BY 2.0, via Wikimedia Commons",204,,,2008–2010,30,768,114*,27.4,144.4,13,7.96,3/14,LHB,SLA
Nitish Kumar Reddy,All-rounder,India,75,All-rounders 6,HYD,yes,/players/nitish-kumar-reddy.jpg,"WikiWanderer261, CC0, via Wikimedia Commons, cropped",209,44,2024–2026: 40 matches · 787 runs at SR 145.5 · 13 wkts at econ 10.64,2023–2026,42,787,76*,29.1,145.5,13,10.65,2/17,RHB,RMF
Manpreet Gony,All-rounder,India,75,All-rounders 6,,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/4/4b/Mpsgoni.jpg/330px-Mpsgoni.jpg,"SJ Jagadeesh, CC BY 2.0, via Wikimedia Commons",211,,,2008–2017,44,99,42,9.9,139.4,37,8.70,3/31,RHB,RM
Daniel Vettori,All-rounder,New Zealand,75,All-rounders 6,BLR,yes,https://upload.wikimedia.org/wikipedia/commons/0/0c/Daniel_Vettori%2C_Dunedin%2C_NZ%2C_2009.jpg,"Benchill, CC BY-SA 3.0, via Wikimedia Commons",220,,,2008–2012,34,121,29,15.1,107.1,28,6.79,3/15,LHB,SLA
Tim Seifert,Wicketkeeper,New Zealand,30,Wicketkeepers 6,KOL,yes,,,639,254,2026: 3 matches · 19 runs at SR 105.6,2021–2026,6,45,21,7.5,109.8,,,,RHB,
Ben Dunk,Wicketkeeper,Australia,30,Wicketkeepers 6,MUM,yes,,,662,,,2014,3,40,20,13.3,114.3,,,,LHB,OB
Luke Ronchi,Wicketkeeper,Australia,30,Wicketkeepers 6,MUM,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/0/0d/Luke_Ronchi_2010.jpg/330px-Luke_Ronchi_2010.jpg,"Helenabella, CC BY-SA 3.0, via Wikimedia Commons",670,,,2008–2009,5,34,13,6.8,100.0,,,,RHB,
Tatenda Taibu,Wicketkeeper,Zimbabwe,30,Wicketkeepers 6,KOL,yes,,,673,,,2008,3,31,15,10.3,119.2,,,,RHB,RM
Alex Carey,Wicketkeeper,Australia,30,Wicketkeepers 6,DEL,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/5/56/Wicket-keeper_Alex_Carey_at_Perth_Stadium%2C_First_Test_Australia_versus_West_Indies%2C_2_December_2022_05.jpg/330px-Wicket-keeper_Alex_Carey_at_Perth_Stadium%2C_First_Test_Australia_versus_West_Indies%2C_2_December_2022_05.jpg,"Calistemon, CC BY-SA 4.0, via Wikimedia Commons",677,,,2020,3,32,14*,16.0,110.3,,,,LHB,
Kusal Mendis,Wicketkeeper,Sri Lanka,30,Wicketkeepers 6,GUJ,yes,,,686,256,2025: 1 match · 20 runs at SR 200.0,2025,1,20,20,20.0,200.0,,,,RHB,LB
Muttiah Muralitharan,Bowler,Sri Lanka,150,Bowlers 6,BLR,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/d/d4/MuralitharanBust2004IMG.JPG/330px-MuralitharanBust2004IMG.JPG,"Unknown author, CC BY 3.0, via Wikimedia Commons",115,,,2008–2014,66,20,6,3.3,66.7,63,6.68,3/11,RHB,OB
Mitchell Starc,Bowler,Australia,125,Bowlers 6,DEL,yes,/players/mitchell-starc.jpg,"EGilham, CC BY-SA 4.0, via Wikimedia Commons",121,57,2024–2026: 31 matches · 42 wkts at econ 10.38,2014–2026,58,111,29,9.2,91.7,76,8.82,5/35,LHB,LF
Mitchell McClenaghan,Bowler,New Zealand,125,Bowlers 6,MUM,yes,,,126,,,2015–2019,56,85,20,6.5,121.4,71,8.49,4/21,LHB,LFM
Ashok Dinda,Bowler,India,125,Bowlers 6,,yes,,,127,,,2008–2017,78,26,7,2.6,54.2,69,8.20,4/18,RHB,RFM
Shane Warne,Bowler,Australia,125,Bowlers 6,RAJ,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/f/ff/Shane_Warne_February_2015.jpg/330px-Shane_Warne_February_2015.jpg,"Tourism Victoria from Australia, CC BY 2.0, via Wikimedia Commons",131,,,2008–2011,55,198,34*,9.9,92.5,57,7.27,4/21,RHB,LB
Josh Hazlewood,Bowler,Australia,125,Bowlers 6,BLR,yes,/players/josh-hazlewood.jpg,"EGilham, CC BY-SA 4.0, via Wikimedia Commons",132,60,2025–2026: 25 matches · 37 wkts at econ 9.21,2020–2026,52,19,7*,19.0,63.3,72,8.62,4/12,LHB,RFM
T Natarajan,Bowler,India,125,Bowlers 6,DEL,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/6/65/T_Natarajan.jpg/330px-T_Natarajan.jpg,"Dee03, CC BY-SA 4.0, via Wikimedia Commons",134,94,2024–2026: 27 matches · 25 wkts at econ 10.01,2017–2026,74,4,3*,,57.1,73,9.19,4/19,LHB,LM
Mustafizur Rahman,Bowler,Bangladesh,125,Bowlers 6,DEL,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/a/a3/Mustafizur_Rahman_%284%29_%28cropped%29.jpg/330px-Mustafizur_Rahman_%284%29_%28cropped%29.jpg,"Nurunnaby Chowdhury (Hasive), CC BY-SA 4.0, via Wikimedia Commons",136,122,2024–2025: 12 matches · 18 wkts at econ 8.93,2016–2025,60,13,8*,6.5,54.2,65,8.13,4/29,LHB,LFM
Rob Quiney,Batter,Australia,30,Uncapped Batters 6,RAJ,no,https://upload.wikimedia.org/wikipedia/commons/thumb/3/31/Rob_Quiney.jpg/330px-Rob_Quiney.jpg,"Naparazzi, CC BY-SA 2.0, via Wikimedia Commons",587,,,2009,7,103,51,14.7,101.0,,,,LHB,RM
Akshdeep Nath,Batter,India,30,Uncapped Batters 6,BLR,no,,,593,,,2016–2019,14,90,24,9.0,91.8,,,,RHB,RMF
Raj Angad Bawa,Batter,India,30,Uncapped Batters 6,MUM,no,,,596,227,2025–2026: 6 matches · 24 runs at SR 133.3 · 2 wkts at econ 12.50,2022–2026,8,35,16,11.7,109.4,2,12.50,1/11,LHB,RMF
Ripal Patel,Batter,India,30,Uncapped Batters 6,DEL,no,,,598,,,2021–2023,9,80,23,16.0,109.6,0,7.33,0/22,RHB,RM
Anustup Majumdar,Batter,India,30,Uncapped Batters 6,,no,,,599,,,2012,4,87,31,21.8,114.5,,,,RHB,LB
Shaik Rasheed,Batter,India,30,Uncapped Batters 6,CHE,no,,,620,231,2025: 5 matches · 71 runs at SR 112.7,2025,5,71,27,14.2,112.7,,,,RHB,LB
Asad Pathan,Batter,India,30,Uncapped Batters 6,BLR,no,,,628,,,2011–2012,8,39,14,7.8,169.6,0,9.69,0/14,RHB,RM
Ishank Jaggi,Batter,India,30,Uncapped Batters 6,KOL,no,,,630,,,2011–2017,7,76,28,15.2,78.4,,,,RHB,
Rajvardhan Hangargekar,All-rounder,India,30,Uncapped All-rounders 6,CHE,no,,,611,,,2023,2,,,,,3,10.00,3/36,RHB,RF
Nishant Sindhu,All-rounder,India,30,Uncapped All-rounders 6,GUJ,no,,,612,228,2026: 8 matches · 63 runs at SR 126.0,2026,8,63,22,12.6,126.0,,,,LHB,SLA
Ryan Ninan,All-rounder,India,30,Uncapped All-rounders 6,BLR,no,https://upload.wikimedia.org/wikipedia/commons/thumb/6/6c/Ryan_Ninan.jpg/330px-Ryan_Ninan.jpg,"Rohaanalex, CC BY-SA 4.0, via Wikimedia Commons",616,,,2011,2,3,3,3.0,50.0,3,10.83,2/31,RHB,OB
Graham Napier,All-rounder,New Zealand,30,Uncapped All-rounders 6,MUM,no,https://upload.wikimedia.org/wikipedia/commons/thumb/b/b1/Graham_Napier.jpg/330px-Graham_Napier.jpg,"chelmsfordblue, CC BY 2.0, via Wikimedia Commons",653,,,2009,1,15,15,15.0,93.8,1,6.75,1/27,RHB,RM
Sunil Joshi,All-rounder,India,30,Uncapped All-rounders 6,BLR,no,https://upload.wikimedia.org/wikipedia/commons/thumb/e/e5/Sunil_Joshi_in_2013.jpg/330px-Sunil_Joshi_in_2013.jpg,"Doha Stadium Plus Qatar from Doha, Qatar, CC BY 2.0, via Wikimedia Commons",664,,,2008,4,6,3,3.0,42.9,1,8.95,1/27,LHB,SLA
Sanvir Singh,All-rounder,India,30,Uncapped All-rounders 6,HYD,no,https://upload.wikimedia.org/wikipedia/commons/thumb/f/fd/Sanvir_Singh.jpg/330px-Sanvir_Singh.jpg,"Dee03, CC BY-SA 4.0, via Wikimedia Commons",672,278,2024: 4 matches · 14 runs at SR 116.7,2023–2024,6,25,8*,12.5,119.0,,,,RHB,RM
Musheer Khan,All-rounder,India,30,Uncapped All-rounders 6,PUN,no,,,707,271,2025: 1 match · 0 runs at SR 0.0 · 1 wkt at econ 13.50,2025,1,0,0,0.0,0.0,1,13.50,1/27,RHB,SLA
Gulbadin Naib,All-rounder,Pakistan,30,Uncapped All-rounders 6,DEL,no,https://upload.wikimedia.org/wikipedia/commons/thumb/f/fc/Gulbadin_Naib.jpg/330px-Gulbadin_Naib.jpg,"CRICKETNEXT, CC BY 3.0, via Wikimedia Commons",712,275,2024: 2 matches · 19 runs at SR 126.7 · 0 wkts at econ 12.00,2024,2,19,19,19.0,126.7,0,12.00,0/12,RHB,RFM
Uday Kaul,Wicketkeeper,India,30,Uncapped Wicketkeepers 6,PUN,no,,,752,,,2008,5,0,0*,,0.0,,,,LHB,
BR Sharath,Wicketkeeper,India,30,Uncapped Wicketkeepers 6,GUJ,no,,,772,298,2024: 1 match · 2 runs at SR 40.0,2024,1,2,2,2.0,40.0,,,,RHB,
Halhadar Das,Wicketkeeper,India,30,Uncapped Wicketkeepers 6,,no,,,774,,,2008,1,2,2,2.0,40.0,,,,RHB,
Pankaj Dharmani,Wicketkeeper,India,30,Uncapped Wicketkeepers 6,PUN,no,,,796,,,2008,1,,,,,,,,RHB,
Shivang Kumar,Bowler,India,40,Uncapped Bowlers 6,HYD,no,,,421,161,2026: 13 matches · 9 wkts at econ 9.62,2026,13,53,27,8.8,115.2,9,9.62,3/33,,
Veer Pratap Singh,Bowler,India,40,Uncapped Bowlers 6,,no,,,423,,,2012,9,0,0,0.0,0.0,10,8.71,2/31,RHB,RM
Kamran Khan,Bowler,India,40,Uncapped Bowlers 6,,no,,,430,,,2009–2011,9,3,3,3.0,60.0,9,8.40,3/18,LHB,LFM
Prasanth Parameswaran,Bowler,India,40,Uncapped Bowlers 6,BLR,no,,,439,,,2011–2012,8,1,1*,,50.0,9,8.73,3/30,RHB,LFM
Swapnil Singh,Bowler,India,40,Uncapped Bowlers 6,BLR,no,,,444,175,2024: 7 matches · 6 wkts at econ 8.87,2016–2024,14,51,15*,10.2,113.3,7,8.93,2/28,RHB,SLA
Manimaran Siddharth,Bowler,India,40,Uncapped Bowlers 6,LKO,no,,,448,168,2024–2026: 9 matches · 9 wkts at econ 9.13,2024–2026,9,,,,,9,9.13,2/35,RHB,SLA
Anand Rajan,Bowler,India,40,Uncapped Bowlers 6,HYD,no,,,449,,,2011–2013,8,,,,,8,8.09,3/27,RHB,RM
Yash Raj Punja,Bowler,India,40,Uncapped Bowlers 6,RAJ,no,,,451,169,2026: 8 matches · 9 wkts at econ 9.30,2026,8,,,,,9,9.30,2/35,,
Kevin Pietersen,Batter,England,100,Batters 7,,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/0/0a/Kevin_Pietersen.jpg/330px-Kevin_Pietersen.jpg,"Blnguyen, CC BY-SA 3.0, via Wikimedia Commons",199,,,2009–2016,36,1001,103*,37.1,134.7,7,7.41,2/31,RHB,OB
Tristan Stubbs,Batter,South Africa,75,Batters 7,DEL,yes,,,201,39,2024–2026: 43 matches · 953 runs at SR 155.5 · 3 wkts at econ 13.75,2022–2026,47,980,71*,39.2,151.2,4,11.50,2/11,RHB,OB
Tillakaratne Dilshan,Batter,Sri Lanka,75,Batters 7,BLR,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/4/45/Tillakaratne_Dilshan_portrait.jpg/330px-Tillakaratne_Dilshan_portrait.jpg,"TM_Dlshan_and_Kumar_Sangakkara.jpg: paddynapper derivative work: ≈ Chamal talk ¤, CC BY-SA 2.0, via Wikimedia Commons",208,,,2008–2013,51,1153,76*,26.8,114.5,5,8.10,1/3,RHB,OB
Matthew Hayden,Batter,Australia,75,Batters 7,CHE,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/5/50/Matthew_Hayden_Image.jpg/330px-Matthew_Hayden_Image.jpg,"Indian yogi and author Sadhguru, on Youtube, CC BY 3.0, via Wikimedia Commons",214,,,2008–2010,32,1107,93,36.9,137.5,,,,LHB,RFM
Venugopal Rao,Batter,India,75,Batters 7,HYD,yes,,,223,,,2008–2014,65,985,71*,22.4,117.8,6,9.36,2/23,RHB,OB
Lendl Simmons,Batter,West Indies,75,Batters 7,MUM,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/3/35/Lendl_Simmons.jpg/330px-Lendl_Simmons.jpg,"Adocentyn, CC BY-SA 3.0, via Wikimedia Commons",230,,,2014–2017,29,1079,100*,40.0,126.6,1,11.33,1/34,RHB,RFM
Ross Taylor,Batter,New Zealand,75,Batters 7,DEL,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/0/0e/Ross_Taylor_CNZM_%28cropped%29.jpg/330px-Ross_Taylor_CNZM_%28cropped%29.jpg,"New Zealand Government, Office of the Governor-General, CC BY 4.0, via Wikimedia Commons",232,,,2008–2014,55,1017,81*,25.4,123.7,0,12.00,0/11,RHB,OB
Cameron White,Batter,Australia,75,Batters 7,HYD,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/3/37/Cameron_White.jpg/330px-Cameron_White.jpg,"YellowMonkey/Blnguyen, CC BY-SA 4.0, via Wikimedia Commons",237,,,2008–2013,47,954,78,26.5,126.4,1,12.29,1/14,RHB,LB
Mitchell Santner,All-rounder,New Zealand,75,All-rounders 7,MUM,yes,,,224,100,2024–2026: 20 matches · 80 runs at SR 115.9 · 17 wkts at econ 8.03,2019–2026,35,136,22,17.0,110.6,30,7.51,3/11,LHB,SLA
Farveez Maharoof,All-rounder,Sri Lanka,75,All-rounders 7,DEL,yes,,,229,,,2008–2010,20,177,39,17.7,143.9,27,7.43,3/34,RHB,RFM
Ajit Agarkar,All-rounder,India,75,All-rounders 7,DEL,yes,https://upload.wikimedia.org/wikipedia/commons/0/03/Ajit_Agarkar.jpg,"Bollywood Hungama, CC BY 3.0, via Wikimedia Commons",235,,,2008–2013,42,179,39,17.9,116.2,29,8.83,3/25,RHB,RFM
Will Jacks,All-rounder,England,75,All-rounders 7,MUM,yes,,,236,62,2024–2026: 28 matches · 602 runs at SR 158.8 · 10 wkts at econ 9.86,2024–2026,28,602,100*,27.4,158.8,10,9.86,2/14,RHB,OB
Rishi Dhawan,All-rounder,India,75,All-rounders 7,PUN,yes,,,239,301,2024: 1 match · 0 wkts at econ 11.67,2013–2024,39,210,25*,19.1,112.3,25,8.08,2/14,RHB,RMF
Krishnappa Gowtham,All-rounder,India,75,All-rounders 7,LKO,yes,,,241,302,2024: 1 match · 0 wkts at econ 14.50,2018–2024,36,247,33*,13.7,166.9,21,8.24,2/12,RHB,OB
Abhishek Nayar,All-rounder,India,75,All-rounders 7,RAJ,yes,,,243,,,2008–2014,60,672,45*,17.7,116.5,9,8.44,3/13,LHB,RM
Sai Kishore,All-rounder,India,75,All-rounders 7,GUJ,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/1/18/Sai_Kishore.jpg/330px-Sai_Kishore.jpg,"Dee03, CC BY-SA 4.0, via Wikimedia Commons",244,83,2024–2026: 23 matches · 18 runs at SR 112.5 · 27 wkts at econ 9.37,2022–2026,28,18,13,4.5,112.5,33,8.99,4/33,LHB,SLA
Brad Haddin,Wicketkeeper,Australia,30,Wicketkeepers 7,KOL,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/f/f7/Brad_Haddin_at_Test_2010.jpg/330px-Brad_Haddin_at_Test_2010.jpg,"DXR, Public domain, via Wikimedia Commons",704,,,2011,1,18,18,18.0,163.6,,,,RHB,
Kusal Perera,Wicketkeeper,Sri Lanka,30,Wicketkeepers 7,RAJ,yes,,,732,,,2013,2,14,14,7.0,107.7,,,,LHB,RM
Tim Paine,Wicketkeeper,Australia,30,Wicketkeepers 7,,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/4/4c/Tim_Paine.jpg/330px-Tim_Paine.jpg,"paddynapper, CC BY-SA 2.0, via Wikimedia Commons",751,,,2011,2,10,8,5.0,38.5,,,,RHB,RM
Litton Das,Wicketkeeper,Bangladesh,30,Wicketkeepers 7,KOL,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/a/ab/Liton_Das_%283%29.jpg/330px-Liton_Das_%283%29.jpg,"Nurunnaby Chowdhury (Hasive), CC BY-SA 4.0, via Wikimedia Commons",765,,,2023,1,4,4,4.0,100.0,,,,RHB,OB
Mitchell Johnson,Bowler,Australia,125,Bowlers 7,KOL,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/b/b6/Mitchell_Johnson_YM.jpg/330px-Mitchell_Johnson_YM.jpg,"YellowMonkey/Blnguyen, CC BY-SA 4.0, via Wikimedia Commons",137,,,2013–2018,54,167,16*,12.8,101.8,61,8.29,3/26,LHB,LF
Noor Ahmad,Bowler,Afghanistan,125,Bowlers 7,CHE,yes,,,145,31,2024–2026: 38 matches · 45 wkts at econ 8.29,2023–2026,51,31,8,2.8,53.4,61,8.17,4/18,RHB,LWS
Anil Kumble,Bowler,India,100,Bowlers 7,BLR,yes,https://upload.wikimedia.org/wikipedia/commons/b/bd/Anil_Kumble.jpg,"shrivsa from Bangalore, India, CC BY-SA 2.0, via Wikimedia Commons",152,,,2008–2010,42,35,8,11.7,74.5,45,6.58,5/5,RHB,LB
Anrich Nortje,Bowler,South Africa,100,Bowlers 7,LKO,yes,,,154,188,2024–2026: 9 matches · 8 wkts at econ 12.61,2020–2026,49,49,23*,7.0,98.0,61,9.09,3/33,RHB,RF
Siddarth Kaul,Bowler,India,100,Bowlers 7,BLR,yes,,,155,,,2013–2022,55,20,7*,5.0,55.6,58,8.63,4/29,RHB,RM
Shahbaz Nadeem,Bowler,India,100,Bowlers 7,HYD,yes,,,159,,,2011–2021,72,39,6*,2.8,44.8,48,7.56,3/16,RHB,SLA
Nathan Coulter-Nile,Bowler,Australia,100,Bowlers 7,RAJ,yes,,,164,,,2013–2022,39,82,24*,7.5,113.9,48,7.70,4/14,RHB,RF
Ryan Harris,Bowler,Australia,100,Bowlers 7,PUN,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/b/b1/Ryan_Harris_2014.jpg/330px-Ryan_Harris_2014.jpg,"NAPARAZZI, CC BY-SA 2.0, via Wikimedia Commons",167,,,2009–2013,37,117,17,9.8,104.5,45,7.55,4/34,RHB,RF
Arjun Yadav,Batter,India,30,Uncapped Batters 7,,no,,,632,,,2008,8,49,16,9.8,125.6,,,,RHB,OB
Michael Klinger,Batter,Australia,30,Uncapped Batters 7,,no,https://upload.wikimedia.org/wikipedia/commons/thumb/2/23/Michael_Klinger.jpg/330px-Michael_Klinger.jpg,"YellowMonkey, CC BY-SA 3.0, via Wikimedia Commons",635,,,2011,4,73,29,18.2,94.8,,,,RHB,
Azhar Bilakhia,Batter,India,30,Uncapped Batters 7,,no,,,637,,,2009–2010,7,69,22,13.8,81.2,,,,RHB,RM
Sunny Singh,Batter,India,30,Uncapped Batters 7,PUN,no,,,642,,,2011,6,43,20,10.8,138.7,,,,RHB,RM
SU Parakh,Batter,India,30,Uncapped Batters 7,DEL,no,,,643,239,2026: 4 matches · 46 runs at SR 139.4,2026,4,46,24,11.5,139.4,,,,,
Anirudh Singh,Batter,India,30,Uncapped Batters 7,,no,,,645,,,2010,5,63,40,15.8,95.5,,,,LHB,
Doddapaneni Kalyankrishna,Batter,India,30,Uncapped Batters 7,,no,,,649,,,2008,3,3,3,3.0,37.5,2,10.88,1/30,RHB,RMF
Yashpal Singh,Batter,India,30,Uncapped Batters 7,KOL,no,,,658,,,2009,8,47,20,11.8,71.2,,,,RHB,
Rajesh Bishnoi,All-rounder,India,30,Uncapped All-rounders 7,BLR,no,,,713,,,2009,3,19,18,6.3,111.8,,,,RHB,RMF
Gnaneswara Rao,All-rounder,India,30,Uncapped All-rounders 7,,no,,,718,,,2011,2,19,19,19.0,111.8,0,7.00,0/7,RHB,RM
Tanush Kotian,All-rounder,India,30,Uncapped All-rounders 7,RAJ,no,,,725,280,2024: 1 match · 24 runs at SR 77.4,2024,1,24,24,24.0,77.4,,,,RHB,OB
Karan Sharma,All-rounder,India,30,Uncapped All-rounders 7,LKO,no,,,728,,,2022–2023,3,16,9,5.3,64.0,,,,RHB,OB
Reetinder Singh Sodhi,All-rounder,India,30,Uncapped All-rounders 7,PUN,no,,,750,,,2010,3,4,4*,,200.0,,,,RHB,RMF
Abdul Basith,All-rounder,India,30,Uncapped All-rounders 7,RAJ,no,,,776,,,2023,1,1,1*,,100.0,,,,RHB,OB
Manoj Bhandage,All-rounder,India,30,Uncapped All-rounders 7,BLR,no,,,779,300,2025: 1 match · 1 runs at SR 25.0,2025,1,1,1,1.0,25.0,,,,LHB,RMF
Chris Green,All-rounder,Australia,30,Uncapped All-rounders 7,KOL,no,https://upload.wikimedia.org/wikipedia/commons/thumb/4/43/Cricketer_Chris_Green_Oran_Park_26_October_2025.jpg/330px-Cricketer_Chris_Green_Oran_Park_26_October_2025.jpg,"Servite et contribuere, CC0, via Wikimedia Commons",784,,,2020,1,,,,,0,8.47,0/24,RHB,OB
KC Cariappa,Bowler,India,40,Uncapped Bowlers 7,KOL,no,https://upload.wikimedia.org/wikipedia/commons/4/45/K._C._Cariappa.jpg,"Kolkata Knight Riders - Official, CC BY 3.0, via Wikimedia Commons",455,,,2015–2019,11,24,12*,8.0,114.3,8,9.67,2/16,RHB,LB
Aavishkar Salvi,Bowler,India,40,Uncapped Bowlers 7,DEL,no,,,465,,,2009–2011,7,,,,,7,8.00,2/19,RHB,RFM
Vikramjeet Malik,Bowler,India,40,Uncapped Bowlers 7,RAJ,no,,,469,,,2009–2014,13,7,6,7.0,100.0,6,7.64,2/14,RHB,RM
Yudhvir Singh,Bowler,India,40,Uncapped Bowlers 7,RAJ,no,,,472,208,2024–2025: 6 matches · 5 wkts at econ 12.20,2023–2025,9,22,14,5.5,137.5,8,11.00,3/47,RHB,RMF
Hrithik Shokeen,Bowler,India,40,Uncapped Bowlers 7,MUM,no,,,483,,,2022–2023,13,66,25,22.0,101.5,5,9.24,2/34,RHB,OB
Rohan Raje,Bowler,India,40,Uncapped Bowlers 7,MUM,no,,,492,,,2008–2009,10,20,11*,20.0,111.1,6,9.02,2/16,RHB,
Shivil Kaushik,Bowler,India,30,Uncapped Bowlers 7,,no,,,504,,,2016–2017,10,0,0*,0.0,0.0,6,8.74,3/20,RHB,SLA
KM Asif,Bowler,India,30,Uncapped Bowlers 7,RAJ,no,,,510,,,2018–2023,7,0,0,0.0,0.0,7,10.42,2/42,RHB,RM
Sarfaraz Khan,Batter,India,75,Batters 8,CHE,yes,,,258,178,2026: 8 matches · 161 runs at SR 169.5,2015–2026,58,746,67,22.6,137.4,0,18.00,0/6,RHB,LB
Herschelle Gibbs,Batter,South Africa,75,Batters 8,MUM,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/8/8e/Herschelle_Gibbs.jpg/330px-Herschelle_Gibbs.jpg,"YellowMonkey/Blnguyen, CC BY-SA 4.0, via Wikimedia Commons",272,,,2008–2012,36,886,69*,27.7,109.8,,,,RHB,RM
Dewald Brevis,Batter,South Africa,50,Batters 8,CHE,yes,,,281,117,2024–2026: 20 matches · 445 runs at SR 147.4,2022–2026,27,606,57,25.2,146.0,1,16.00,1/8,RHB,LB
Evin Lewis,Batter,West Indies,50,Batters 8,LKO,yes,,,282,,,2018–2022,27,654,65,27.2,137.1,,,,LHB,RM
Rovman Powell,Batter,West Indies,50,Batters 8,KOL,yes,,,289,151,2024–2026: 22 matches · 298 runs at SR 139.3,2022–2026,39,555,67*,22.2,142.3,1,11.67,1/18,RHB,RMF
George Bailey,Batter,Australia,50,Batters 8,,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/b/ba/George_Bailey_2008.jpg/330px-George_Bailey_2008.jpg,"NAPARAZZI, CC BY-SA 2.0, via Wikimedia Commons",290,,,2009–2016,40,663,61*,24.6,121.9,,,,RHB,RM
Jason Roy,Batter,England,50,Batters 8,KOL,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/e/ed/Jason_Roy_with_the_Sydney_Sixers.jpg/330px-Jason_Roy_with_the_Sydney_Sixers.jpg,"Joeyjackets, CC BY-SA 4.0, via Wikimedia Commons",292,,,2017–2023,21,614,91*,32.3,138.6,,,,RHB,RM
Graeme Smith,Batter,South Africa,50,Batters 8,,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/9/94/Graeme_Smith_portrait.jpg/330px-Graeme_Smith_portrait.jpg,"GraemeSmith.jpg: TonyPatterson derivative work: Bigforrap (talk), CC BY 2.0, via Wikimedia Commons",293,,,2008–2011,29,739,91,28.4,110.6,,,,LHB,OB
Naman Dhir,All-rounder,India,75,All-rounders 8,MUM,yes,,,247,66,2024–2026: 37 matches · 710 runs at SR 164.0 · 0 wkts at econ 8.77,2024–2026,37,710,62*,27.3,164.0,0,8.77,0/9,RHB,OB
Roelof van der Merwe,All-rounder,South Africa,75,All-rounders 8,DEL,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/3/35/Roelof_van_der_Merwe.jpg/330px-Roelof_van_der_Merwe.jpg,"Ytfc23, CC BY-SA 4.0, via Wikimedia Commons",249,,,2009–2013,21,159,35,14.5,112.8,21,6.74,3/20,RHB,SLA
Chris Woakes,All-rounder,England,75,All-rounders 8,DEL,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/f/fe/Chris_Woakes_2022.jpg/330px-Chris_Woakes_2022.jpg,"Storm machine, CC BY-SA 4.0, via Wikimedia Commons",253,,,2017–2021,21,78,18,13.0,101.3,30,8.97,3/6,RHB,RFM
Jesse Ryder,All-rounder,New Zealand,75,All-rounders 8,,yes,,,255,,,2009–2012,29,604,86,21.6,131.9,8,7.70,2/14,LHB,RM
Sohail Tanvir,All-rounder,Pakistan,75,All-rounders 8,RAJ,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/7/70/Sohail_Tanvir_with_a_native_eagle_in_the_UAE.jpg/330px-Sohail_Tanvir_with_a_native_eagle_in_the_UAE.jpg,"Sophmaroc, CC BY-SA 4.0, via Wikimedia Commons",260,,,2008,11,36,13,12.0,124.1,22,6.46,6/14,LHB,LMF
James Hopes,All-rounder,Australia,75,All-rounders 8,DEL,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/8/83/James_Hopes.jpg/330px-James_Hopes.jpg,"YellowMonkey/Blnguyen, CC BY-SA 4.0, via Wikimedia Commons",265,,,2008–2011,21,417,71,26.1,136.3,14,9.13,2/2,RHB,RM
Ravi Bopara,All-rounder,England,75,All-rounders 8,HYD,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/6/62/Ravinder_Bopara.jpg/330px-Ravinder_Bopara.jpg,"Stephen Turner at English Wikipedia, CC BY-SA 3.0, via Wikimedia Commons",266,,,2009–2015,24,531,84,29.5,117.2,11,8.50,3/31,RHB,RM
Corey Anderson,All-rounder,New Zealand,75,All-rounders 8,BLR,yes,,,267,,,2014–2018,30,538,95*,24.5,127.2,11,10.46,2/18,LHB,LMF
Lockie Ferguson,Bowler,New Zealand,100,Bowlers 8,PUN,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/1/1d/Lockie_Ferguson.jpg/330px-Lockie_Ferguson.jpg,"CRICKETNEXT, CC BY 3.0, via Wikimedia Commons",172,148,2024–2026: 14 matches · 15 wkts at econ 10.79,2017–2026,52,72,24*,24.0,153.2,52,9.21,4/28,RHB,RF
Tim Southee,Bowler,New Zealand,100,Bowlers 8,KOL,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/e/e2/Tim_Southee.jpg/330px-Tim_Southee.jpg,"YellowMonkey/Blnguyen, CC BY-SA 4.0, via Wikimedia Commons",174,,,2011–2023,54,120,36*,9.2,112.1,47,8.67,3/20,RHB,RMF
Rahul Sharma,Bowler,India,100,Bowlers 8,DEL,yes,,,175,,,2010–2014,44,66,14*,4.7,88.0,40,7.02,3/13,RHB,LB
Pawan Negi,Bowler,India,100,Bowlers 8,BLR,yes,,,179,,,2012–2019,50,365,36,14.0,126.3,34,7.87,4/18,LHB,SLA
Tushar Deshpande,Bowler,India,100,Bowlers 8,RAJ,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/e/e0/Tushar_Deshpande.jpg/330px-Tushar_Deshpande.jpg,"Dee03, CC BY-SA 4.0, via Wikimedia Commons",182,77,2024–2026: 30 matches · 30 wkts at econ 10.09,2020–2026,53,54,25,13.5,150.0,55,10.11,4/27,LHB,RM
Sreenath Aravind,Bowler,India,100,Bowlers 8,BLR,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/c/ca/Arvind_S_Sreenath.jpg/330px-Arvind_S_Sreenath.jpg,"Suhani B, CC BY-SA 4.0, via Wikimedia Commons",187,,,2011–2017,38,59,14*,14.8,103.5,45,8.20,4/14,LHB,LMF
Matheesha Pathirana,Bowler,Sri Lanka,100,Bowlers 8,KOL,yes,,,191,90,2024–2026: 19 matches · 26 wkts at econ 9.24,2022–2026,33,,,,,47,8.66,4/28,RHB,RF
Andrew Tye,Bowler,Australia,100,Bowlers 8,LKO,yes,https://upload.wikimedia.org/wikipedia/commons/a/af/2018.02.03.20.38.56-AUSvNZL_T20_NZL_innings%2C_SCG-0001_%2838618205890%29_%28Tye_cropped%29.jpg,"www.davidmolloyphotography.com from Sydney, Australia, CC BY 2.0, via Wikimedia Commons",196,,,2017–2022,30,91,25,10.1,119.7,42,8.59,5/17,RHB,RMF
Tom Kohler-Cadmore,Batter,England,30,Uncapped Batters 8,RAJ,no,https://upload.wikimedia.org/wikipedia/commons/thumb/6/6f/Tom_Kohler-Cadmore.jpg/330px-Tom_Kohler-Cadmore.jpg,"Charltonkyle, CC BY-SA 4.0, via Wikimedia Commons",666,248,2024: 3 matches · 48 runs at SR 88.9,2024,3,48,20,16.0,88.9,,,,RHB,OB
Bodapati Sumanth,Batter,India,30,Uncapped Batters 8,,no,,,671,,,2010,5,35,16,35.0,94.6,,,,,
Akshat Raghuwanshi,Batter,India,30,Uncapped Batters 8,LKO,no,,,680,253,2026: 3 matches · 29 runs at SR 116.0,2026,3,29,18,14.5,116.0,,,,RHB,OB
Vijay Zol,Batter,India,30,Uncapped Batters 8,BLR,no,,,682,,,2014,3,29,16,14.5,111.5,,,,LHB,OB
AA Kulkarni,Batter,India,30,Uncapped Batters 8,LKO,no,,,701,267,2024–2026: 4 matches · 26 runs at SR 78.8,2024–2026,4,26,17,6.5,78.8,,,,,
Ravichandran Smaran,Batter,India,30,Uncapped Batters 8,HYD,no,,,705,269,2026: 6 matches · 19 runs at SR 76.0,2026,6,19,9,6.3,76.0,,,,,
J Arunkumar,Batter,India,30,Uncapped Batters 8,BLR,no,,,709,,,2008,3,23,22,7.7,100.0,,,,RHB,OB
Saurav Chauhan,Batter,India,30,Uncapped Batters 8,BLR,no,,,711,274,2024: 3 matches · 18 runs at SR 120.0,2024,3,18,9,6.0,120.0,,,,,
Jalaj Saxena,All-rounder,India,30,Uncapped All-rounders 8,PUN,no,,,786,,,2021,1,,,,,0,9.00,0/27,RHB,OB
Sanjay Yadav,All-rounder,India,30,Uncapped All-rounders 8,MUM,no,,,787,,,2022,1,0,0,0.0,0.0,0,11.50,0/23,LHB,SLA
Chandrasekar Ganapathy,All-rounder,India,30,Uncapped All-rounders 8,CHE,no,,,801,,,2010,1,,,,,0,13.00,0/13,RHB,RM
Padmanabhan Prasanth,All-rounder,India,30,Uncapped All-rounders 8,,no,,,804,,,2011,1,,,,,0,18.00,0/18,LHB,SLA
Raju Bhatkal,All-rounder,India,30,Uncapped All-rounders 8,BLR,no,,,806,,,2012,1,0,0,0.0,0.0,0,17.50,0/35,RHB,RM
Sunny Gupta,All-rounder,India,30,Uncapped All-rounders 8,DEL,no,,,808,,,2012,1,0,0,0.0,0.0,0,15.67,0/47,RHB,OB
Michael Neser,All-rounder,India,30,Uncapped All-rounders 8,PUN,no,https://upload.wikimedia.org/wikipedia/commons/thumb/4/42/4_06_Michael_Neser.jpg/330px-4_06_Michael_Neser.jpg,"Dave Morton, Public domain, via Wikimedia Commons",809,,,2013,1,,,,,0,15.50,0/62,RHB,RMF
Aniket Choudhary,Bowler,India,30,Uncapped Bowlers 8,BLR,no,,,511,,,2017,5,25,15*,25.0,125.0,5,8.55,2/17,RHB,LM
Vignesh Puthur,Bowler,India,30,Uncapped Bowlers 8,MUM,no,,,512,196,2025: 5 matches · 6 wkts at econ 9.08,2025,5,,,,,6,9.08,3/32,,LWS
Palani Amarnath,Bowler,India,30,Uncapped Bowlers 8,CHE,no,,,513,,,2008,6,,,,,7,10.73,2/29,RHB,RM
Shrikant Wagh,Bowler,India,30,Uncapped Bowlers 8,,no,,,518,,,2010–2011,8,2,2,1.0,66.7,5,8.06,3/16,LHB,LFM
Zeeshan Ansari,Bowler,India,30,Uncapped Bowlers 8,HYD,no,,,519,198,2025: 10 matches · 6 wkts at econ 9.84,2025,10,,,,,6,9.84,3/42,RHB,LB
Jaskaran Singh,Bowler,India,30,Uncapped Bowlers 8,,no,,,521,,,2009–2010,8,8,4*,8.0,72.7,6,10.06,2/18,RHB,RM
Kamlesh Nagarkoti,Bowler,India,30,Uncapped Bowlers 8,DEL,no,,,522,,,2020–2022,12,22,8*,5.5,66.7,5,9.50,2/13,RHB,RF
Aditya Dole,Bowler,India,30,Uncapped Bowlers 8,RAJ,no,,,523,,,2010,3,34,30,17.0,154.5,5,10.18,2/36,RHB,RMF
Hashim Amla,Batter,South Africa,50,Batters 9,PUN,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/d/d7/Hashim_Amla.jpg/330px-Hashim_Amla.jpg,"YellowMonkey/Blnguyen, CC BY-SA 4.0, via Wikimedia Commons",298,,,2016–2017,16,577,104*,44.4,141.8,,,,RHB,OB
Sherfane Rutherford,Batter,West Indies,50,Batters 9,MUM,yes,,,299,115,2025–2026: 21 matches · 414 runs at SR 159.2,2019–2026,31,520,71*,24.8,142.9,1,8.63,1/6,LHB,RFM
Rilee Rossouw,Batter,South Africa,50,Batters 9,PUN,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/1/16/RILEE_ROSSOUW_%2815706681502%29.jpg/330px-RILEE_ROSSOUW_%2815706681502%29.jpg,"NAPARAZZI, CC BY-SA 2.0, via Wikimedia Commons",316,162,2024: 8 matches · 211 runs at SR 181.9,2014–2024,22,473,82*,23.6,153.6,,,,LHB,OB
Ramandeep Singh,Batter,India,50,Batters 9,KOL,yes,,,321,146,2024–2026: 33 matches · 254 runs at SR 153.9,2022–2026,38,299,35,18.7,145.9,7,10.07,3/20,RHB,RM
Owais Shah,Batter,England,50,Batters 9,RAJ,yes,,,333,,,2010–2013,23,506,76,33.7,130.1,,,,RHB,OB
Jake Fraser-McGurk,Batter,Australia,50,Batters 9,DEL,yes,,,334,116,2024–2025: 15 matches · 385 runs at SR 199.5,2024–2025,15,385,84,25.7,199.5,,,,RHB,LB
Finn Allen,Batter,New Zealand,50,Batters 9,KOL,yes,,,346,128,2026: 11 matches · 349 runs at SR 214.1,2026,11,349,100*,34.9,214.1,,,,RHB,OB
Marlon Samuels,Batter,West Indies,50,Batters 9,DEL,yes,https://upload.wikimedia.org/wikipedia/commons/6/6c/Chicago_Tornadoes_Marlon_Samuels.jpg,"Evadb, Public domain, via Wikimedia Commons",367,,,2012–2017,15,161,46,12.4,93.6,9,7.96,3/39,RHB,OB
Brad Hogg,All-rounder,Australia,75,All-rounders 9,KOL,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/1/1d/BradleyHogg_%28cropped%29.jpg/330px-BradleyHogg_%28cropped%29.jpg,"BradleyHogg.jpg: Deon Maritz from Cape Town, South Africa derivative work: Ignor, CC BY 2.0, via Wikimedia Commons",271,,,2012–2016,21,22,13,7.3,100.0,23,7.47,4/29,LHB,LWS
Romario Shepherd,All-rounder,West Indies,75,All-rounders 9,BLR,yes,,,274,95,2024–2026: 29 matches · 210 runs at SR 189.2 · 14 wkts at econ 11.92,2022–2026,33,268,53*,24.4,175.2,17,11.77,3/54,RHB,RFM
Mohammad Nabi,All-rounder,Afghanistan,75,All-rounders 9,MUM,yes,https://upload.wikimedia.org/wikipedia/commons/4/49/Mohammad_Nabi-Australia.jpg,"K Popal, CC BY-SA 3.0, via Wikimedia Commons",277,219,2024: 7 matches · 35 runs at SR 112.9 · 2 wkts at econ 8.84,2017–2024,24,215,31,13.4,143.3,15,7.44,4/11,RHB,OB
Gurkeerat Singh,All-rounder,India,50,All-rounders 9,BLR,yes,,,284,,,2012–2020,41,511,65,21.3,121.1,5,7.46,2/15,RHB,OB
David Wiese,All-rounder,Namibia,50,All-rounders 9,KOL,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/e/e0/DAVID_WIESE_%2815702924581%29.jpg/330px-DAVID_WIESE_%2815702924581%29.jpg,"NAPARAZZI, CC BY-SA 2.0, via Wikimedia Commons",301,,,2015–2023,18,148,47*,29.6,146.5,16,8.92,4/33,RHB,RMF
Cooper Connolly,All-rounder,Australia,50,All-rounders 9,PUN,yes,,,302,96,2026: 14 matches · 491 runs at SR 163.1,2026,14,491,107*,44.6,163.1,,,,LHB,SLA
Daren Sammy,All-rounder,West Indies,50,All-rounders 9,BLR,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/3/3d/DARREN_SAMMY.jpg/330px-DARREN_SAMMY.jpg,"paddynapper, CC BY-SA 2.0, via Wikimedia Commons",308,,,2013–2015,22,295,60,19.7,122.4,11,8.90,4/22,RHB,RMF
Ben Cutting,All-rounder,Australia,50,All-rounders 9,MUM,yes,,,310,,,2014–2019,21,238,39*,21.6,168.8,10,9.16,2/20,RHB,RFM
Varun Aaron,Bowler,India,100,Bowlers 9,GUJ,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/7/77/Varun_Aaron.jpg/330px-Varun_Aaron.jpg,"Dee03, CC BY-SA 3.0, via Wikimedia Commons",197,,,2011–2022,52,50,17*,10.0,69.4,44,8.94,3/16,RHB,RF
Doug Bollinger,Bowler,Australia,100,Bowlers 9,CHE,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/4/41/Doug_Bollinger.jpg/330px-Doug_Bollinger.jpg,"paddynapper, CC BY 2.0, via Wikimedia Commons",200,,,2010–2012,27,21,16*,21.0,91.3,37,7.22,4/13,LHB,LF
S Sreesanth,Bowler,India,75,Bowlers 9,RAJ,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/0/08/Sreesanth_1.jpg/330px-Sreesanth_1.jpg,"Harrias, CC BY-SA 3.0, via Wikimedia Commons",202,,,2008–2013,44,34,15*,8.5,61.8,40,8.14,3/29,RHB,RFM
Lungi Ngidi,Bowler,South Africa,75,Bowlers 9,DEL,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/f/f0/Lungi_Ngidi.jpg/330px-Lungi_Ngidi.jpg,"Starc99, CC BY-SA 4.0, via Wikimedia Commons",205,121,2025–2026: 14 matches · 17 wkts at econ 8.53,2018–2026,28,4,3,2.0,44.4,42,8.41,4/10,RHB,RFM
Murali Kartik,Bowler,India,75,Bowlers 9,PUN,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/6/6c/Murali_kartik_bowling.jpg/330px-Murali_kartik_bowling.jpg,"Harrias, CC BY-SA 3.0, via Wikimedia Commons",210,,,2008–2014,56,113,21,16.1,104.6,31,7.25,3/17,LHB,SLA
Parvinder Awana,Bowler,India,75,Bowlers 9,PUN,yes,,,213,,,2012–2014,33,5,4*,2.5,35.7,39,8.27,4/34,RHB,
Wayne Parnell,Bowler,South Africa,75,Bowlers 9,BLR,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/a/ad/Wayne_Parnell.jpg/330px-Wayne_Parnell.jpg,"YellowMonkey/Blnguyen, CC BY-SA 4.0, via Wikimedia Commons",215,,,2011–2023,33,65,16,6.5,81.2,35,7.78,3/10,LHB,LMF
Maheesh Theekshana,Bowler,Sri Lanka,75,Bowlers 9,RAJ,yes,,,225,141,2024–2025: 16 matches · 13 wkts at econ 8.94,2022–2025,38,17,7*,5.7,50.0,36,8.27,4/33,RHB,OB
Baba Indrajith,Batter,India,30,Uncapped Batters 9,KOL,no,,,719,,,2022,3,21,15,7.0,70.0,,,,RHB,LB
Sumit Kumar,Batter,India,30,Uncapped Batters 9,DEL,no,,,720,279,2024: 4 matches · 18 runs at SR 75.0,2024,4,18,9*,9.0,75.0,0,11.40,0/19,RHB,RMF
Tanmay Srivastava,Batter,India,30,Uncapped Batters 9,PUN,no,,,721,,,2008–2009,7,8,7,8.0,72.7,,,,LHB,RM
Yash Dhull,Batter,India,30,Uncapped Batters 9,DEL,no,,,723,,,2023,4,16,13,5.3,69.6,,,,RHB,OB
Virat Singh,Batter,India,30,Uncapped Batters 9,HYD,no,,,730,,,2021,3,15,11,7.5,57.7,,,,LHB,OB
Siddhesh Lad,Batter,India,30,Uncapped Batters 9,MUM,no,https://upload.wikimedia.org/wikipedia/commons/thumb/7/74/Siddhesh_Lad.jpg/330px-Siddhesh_Lad.jpg,"Dee03, CC BY-SA 4.0, via Wikimedia Commons",733,,,2019,1,15,15,15.0,115.4,,,,RHB,OB
Taruwar Kohli,Batter,India,30,Uncapped Batters 9,PUN,no,,,734,,,2008–2009,4,11,7,3.7,57.9,,,,RHB,RM
Ricky Bhui,Batter,India,30,Uncapped Batters 9,DEL,no,,,738,292,2024: 2 matches · 3 runs at SR 33.3,2018–2024,4,10,7,2.5,38.5,,,,RHB,LB
Sumit Narwal,Bowler,India,30,Uncapped Bowlers 9,KOL,no,,,528,,,2010–2013,7,37,23,12.3,137.0,5,11.43,3/36,LHB,RM
Saurabh Dubey,Bowler,India,30,Uncapped Bowlers 9,KOL,no,,,529,200,2026: 4 matches · 5 wkts at econ 8.26,2026,4,4,4*,,200.0,5,8.26,2/28,,
Darshan Nalkande,Bowler,India,30,Uncapped Bowlers 9,GUJ,no,,,532,221,2024: 3 matches · 3 wkts at econ 9.31,2022–2024,6,12,12,6.0,100.0,6,10.57,2/21,RHB,RFM
Shoaib Ahmed,Bowler,India,30,Uncapped Bowlers 9,,no,,,535,,,2009,8,1,1*,0.5,16.7,5,8.94,2/20,RHB,RFM
Kulwant Khejroliya,Bowler,India,30,Uncapped Bowlers 9,GUJ,no,,,539,264,2025–2026: 2 matches · 1 wkt at econ 12.00,2018–2026,9,,,,,6,11.01,2/33,LHB,LMF
Domnic Muthuswami,Bowler,India,30,Uncapped Bowlers 9,DEL,no,,,540,,,2015,6,1,1,1.0,33.3,4,7.21,2/18,RHB,RMF
Madhav Tiwari,Bowler,India,30,Uncapped Bowlers 9,DEL,no,,,543,209,2025–2026: 5 matches · 4 wkts at econ 9.18,2025–2026,5,21,18*,21.0,175.0,4,9.18,2/27,,
Rahul Shukla,Bowler,India,30,Uncapped Bowlers 9,DEL,no,,,546,,,2012–2014,7,19,14,19.0,82.6,5,10.40,2/28,RHB,RM
Pathum Nissanka,Batter,Sri Lanka,40,Batters 10,DEL,yes,,,393,153,2026: 10 matches · 278 runs at SR 158.9,2026,10,278,62,27.8,158.9,,,,RHB,
Cheteshwar Pujara,Batter,India,40,Batters 10,PUN,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/3/3e/CHETESHWAR_PUJARA_%2816007168057%29.jpg/330px-CHETESHWAR_PUJARA_%2816007168057%29.jpg,"NAPARAZZI, CC BY-SA 2.0, via Wikimedia Commons",394,,,2010–2014,30,390,51,20.5,99.7,,,,RHB,LB
Bhanuka Rajapaksa,Batter,Sri Lanka,40,Batters 10,PUN,yes,,,403,,,2022–2023,13,277,50,23.1,145.0,,,,LHB,RM
Michael Lumb,Batter,England,40,Batters 10,,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/5/57/Michael_Lumb_cricketer.jpg/330px-Michael_Lumb_cricketer.jpg,"Ytfc23, CC BY-SA 4.0, via Wikimedia Commons",407,,,2010–2011,12,278,83,23.2,143.3,,,,LHB,RM
Luke Pomersbach,Batter,Australia,40,Batters 10,PUN,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/1/1a/Luke_Pomersbach_2010.jpg/330px-Luke_Pomersbach_2010.jpg,"Helenabella, CC BY-SA 3.0, via Wikimedia Commons",413,,,2008–2013,17,302,79*,27.5,122.8,,,,LHB,OB
Martin Guptill,Batter,New Zealand,40,Batters 10,HYD,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/6/62/Martin_Guptill_MNZM_%28cropped%29.jpg/330px-Martin_Guptill_MNZM_%28cropped%29.jpg,"Government House, Department of the Prime Minister and Cabinet, CC0, via Wikimedia Commons",416,,,2016–2019,13,270,50*,22.5,137.8,,,,RHB,OB
VVS Laxman,Batter,India,40,Batters 10,,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/8/8b/VVS_Laxman99.jpg/330px-VVS_Laxman99.jpg,"Kalyan Chakravarthy, CC BY 2.0, via Wikimedia Commons",442,,,2008–2011,20,282,52,15.7,105.6,,,,RHB,OB
Simon Katich,Batter,Australia,40,Batters 10,PUN,yes,https://upload.wikimedia.org/wikipedia/commons/b/b8/Katich2.jpg,"Theannaconda at English Wikipedia, Public domain, via Wikimedia Commons",447,,,2008–2009,11,241,75,24.1,129.6,,,,LHB,SLA
Carlos Brathwaite,All-rounder,West Indies,50,All-rounders 10,KOL,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/2/20/Carlos_Brathwaite.jpg/330px-Carlos_Brathwaite.jpg,"CRICKETNEXT, CC BY 3.0, via Wikimedia Commons",312,,,2016–2019,16,181,43*,13.9,163.1,13,8.95,3/47,RHB,RFM
Azmatullah Omarzai,All-rounder,Afghanistan,50,All-rounders 10,PUN,yes,,,317,107,2024–2026: 20 matches · 151 runs at SR 149.5 · 15 wkts at econ 9.63,2024–2026,20,151,38,15.1,149.5,15,9.63,2/27,RHB,RFM
Shaun Pollock,All-rounder,South Africa,50,All-rounders 10,MUM,yes,https://upload.wikimedia.org/wikipedia/commons/3/3e/Shaun_Pollock.JPG,"The original uploader was Jguk at English Wikipedia., CC BY-SA 3.0, via Wikimedia Commons",318,,,2008,13,147,33,18.4,132.4,11,6.54,3/12,RHB,RFM
Jamie Overton,All-rounder,England,50,All-rounders 10,CHE,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/b/ba/Jamie_Overton.jpg/330px-Jamie_Overton.jpg,"Harrias, CC BY-SA 3.0, via Wikimedia Commons",327,111,2025–2026: 13 matches · 151 runs at SR 162.4 · 14 wkts at econ 9.76,2025–2026,13,151,43,30.2,162.4,14,9.76,4/18,RHB,RF
James Franklin,All-rounder,New Zealand,50,All-rounders 10,MUM,yes,,,328,,,2011–2012,20,327,79,29.7,108.6,9,8.74,2/18,LHB,LM
Colin de Grandhomme,All-rounder,New Zealand,50,All-rounders 10,BLR,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/8/8d/2018.02.03.20.52.20-AUSvNZL_T20_NZL_innings%2C_SCG_%2838618201470%29_%28de_Grandhomme_cropped%29.jpg/330px-2018.02.03.20.52.20-AUSvNZL_T20_NZL_innings%2C_SCG_%2838618201470%29_%28de_Grandhomme_cropped%29.jpg,"www.davidmolloyphotography.com from Sydney, Australia, CC BY 2.0, via Wikimedia Commons",340,,,2017–2019,25,303,40,18.9,134.7,6,8.86,3/4,RHB,RMF
Rachin Ravindra,All-rounder,New Zealand,50,All-rounders 10,CHE,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/3/39/Rachin_Ravindra.jpg/330px-Rachin_Ravindra.jpg,"JaumeBG, CC BY-SA 4.0, via Wikimedia Commons",345,127,2024–2025: 18 matches · 413 runs at SR 143.9 · 0 wkts at econ 3.50,2024–2025,18,413,65*,24.3,143.9,0,3.50,0/3,LHB,SLA
Donovan Ferreira,All-rounder,South Africa,50,All-rounders 10,RAJ,yes,,,347,129,2024–2026: 18 matches · 326 runs at SR 170.7 · 1 wkt at econ 13.67,2024–2026,18,326,69,27.2,170.7,1,13.67,1/14,RHB,OB
Harshit Rana,Bowler,India,75,Bowlers 10,KOL,yes,,,227,65,2024–2025: 25 matches · 34 wkts at econ 9.64,2022–2025,33,59,34,9.8,105.4,40,9.51,3/24,RHB,RF
Mayank Markande,Bowler,India,75,Bowlers 10,MUM,yes,,,231,189,2024–2026: 10 matches · 8 wkts at econ 12.41,2018–2026,40,48,18*,16.0,114.3,37,9.16,4/15,RHB,LB
Mukesh Kumar,Bowler,India,75,Bowlers 10,DEL,yes,,,233,73,2024–2026: 32 matches · 35 wkts at econ 10.62,2023–2026,42,10,6*,10.0,55.6,42,10.59,4/33,RHB,RM
Brett Lee,Bowler,Australia,75,Bowlers 10,KOL,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/0/01/Brett_lee.JPG/330px-Brett_lee.JPG,"Unknown author, CC BY-SA 2.5, via Wikimedia Commons",240,,,2008–2013,38,124,25,12.4,127.8,25,7.51,3/15,RHB,RF
Dirk Nannes,Bowler,Australia,75,Bowlers 10,CHE,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/7/70/Dirk_nannes.jpg/330px-Dirk_nannes.jpg,"Harrias, CC BY-SA 3.0, via Wikimedia Commons",242,,,2009–2013,29,4,3,4.0,30.8,28,7.29,3/27,RHB,LFM
Adam Zampa,Bowler,Australia,75,Bowlers 10,HYD,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/5/51/Adam_Zampa_2023.jpg/330px-Adam_Zampa_2023.jpg,"Storm machine, CC BY-SA 4.0, via Wikimedia Commons",246,244,2025: 2 matches · 2 wkts at econ 11.75,2016–2025,22,15,7,3.0,62.5,31,8.38,6/19,RHB,LB
Eshan Malinga,Bowler,Sri Lanka,75,Bowlers 10,HYD,yes,,,250,70,2025–2026: 22 matches · 33 wkts at econ 9.20,2025–2026,22,7,5,7.0,41.2,33,9.20,4/32,LHB,RFM
Chris Jordan,Bowler,England,75,Bowlers 10,MUM,yes,,,256,,,2016–2023,34,81,30,8.1,105.2,30,9.61,4/11,RHB,RFM
Dhruv Shorey,Batter,India,30,Uncapped Batters 10,CHE,no,,,740,,,2018–2019,2,13,8,6.5,76.5,,,,RHB,OB
Prashant Chopra,Batter,India,30,Uncapped Batters 10,RAJ,no,,,744,,,2018–2019,2,8,8,8.0,133.3,,,,RHB,LB
T Dahiya,Batter,India,30,Uncapped Batters 10,KOL,no,,,746,284,2026: 2 matches · 12 runs at SR 80.0,2026,2,12,11,6.0,80.0,,,,,
Kedar Devdhar,Batter,India,30,Uncapped Batters 10,,no,,,747,,,2011,1,,,,,,,,RHB,
Ankit Bawne,Batter,India,30,Uncapped Batters 10,DEL,no,,,749,,,2017,1,12,12*,,100.0,,,,RHB,OB
Thalaivan Sargunam,Batter,India,30,Uncapped Batters 10,HYD,no,https://upload.wikimedia.org/wikipedia/commons/thumb/1/17/Casual_look_of_Thalaivan_2014-02-10_00-07.jpg/330px-Casual_look_of_Thalaivan_2014-02-10_00-07.jpg,"User:Thalawiki, CC BY-SA 3.0, via Wikimedia Commons",753,,,2013,1,10,10,10.0,58.8,,,,RHB,
Arindam Ghosh,Batter,India,30,Uncapped Batters 10,KOL,no,,,755,,,2009,2,7,7,3.5,87.5,,,,RHB,RM
Udit Birla,Batter,India,30,Uncapped Batters 10,,no,,,756,,,2013,2,7,7,7.0,50.0,,,,RHB,RM
Sarabjit Ladda,Bowler,India,30,Uncapped Bowlers 10,,no,,,547,,,2010–2016,9,0,0*,0.0,0.0,5,9.74,2/44,RHB,LB
Paidikalva Vijaykumar,Bowler,India,30,Uncapped Bowlers 10,,no,,,548,,,2008,9,1,1*,,100.0,4,7.86,1/17,,
Arjun Tendulkar,Bowler,India,30,Uncapped Bowlers 10,LKO,no,,,553,250,2024–2026: 2 matches · 1 wkt at econ 9.16,2023–2026,6,18,13,18.0,128.6,4,9.28,1/9,LHB,LMF
Dillon du Preez,Bowler,South Africa,30,Uncapped Bowlers 10,BLR,no,,,555,,,2009,2,10,10,10.0,76.9,4,8.00,3/32,RHB,RFM
Gurjapneet Singh,Bowler,India,30,Uncapped Bowlers 10,CHE,no,,,566,211,2026: 8 matches · 4 wkts at econ 9.26,2026,8,,,,,4,9.26,1/7,RHB,LFM
Prashant Solanki,Bowler,India,30,Uncapped Bowlers 10,CHE,no,,,606,,,2022,2,,,,,2,6.33,2/20,RHB,LB
Gagandeep Singh,Bowler,India,30,Uncapped Bowlers 10,PUN,no,,,607,,,2008,4,,,,,3,10.07,1/33,,
MA Khote,Bowler,India,30,Uncapped Bowlers 10,MUM,no,,,613,,,2008,4,24,9,12.0,109.1,2,10.20,2/29,,
Ben Rohrer,Batter,Australia,40,Batters 11,DEL,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/a/ad/Ben_Rohrer.jpg/330px-Ben_Rohrer.jpg,"paddynapper, CC BY-SA 2.0, via Wikimedia Commons",473,,,2013,8,193,64*,32.2,137.9,0,12.00,0/12,LHB,RM
Colin Ingram,Batter,South Africa,40,Batters 11,DEL,yes,,,486,,,2011–2019,15,205,47,17.1,113.9,,,,LHB,LB
Luke Wright,Batter,England,40,Batters 11,,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/c/c3/Luke_Wright_in_2008.JPG/330px-Luke_Wright_in_2008.JPG,"The Eternal Optimist (talk), CC BY-SA 3.0, via Wikimedia Commons",489,,,2012–2013,7,106,44,21.2,176.7,2,10.48,1/12,RHB,RM
Harry Brook,Batter,England,40,Batters 11,HYD,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/4/49/Harry_Brook_%2851225504151%29_%28cropped%29.jpg/330px-Harry_Brook_%2851225504151%29_%28cropped%29.jpg,"Dave Morton, PDM-owner, via Wikimedia Commons",491,,,2023,11,190,100*,21.1,123.4,,,,RHB,RM
Stephen Fleming,Batter,New Zealand,40,Batters 11,CHE,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/f/f2/Stephen_Fleming_captain.jpg/330px-Stephen_Fleming_captain.jpg,"Oliver Brown, CC BY-SA 3.0, via Wikimedia Commons",494,,,2008,10,196,45,21.8,118.8,,,,LHB,RM
Colin Munro,Batter,New Zealand,40,Batters 11,DEL,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/4/4d/Colin_Munro_with_the_Sydney_Sixers.jpg/330px-Colin_Munro_with_the_Sydney_Sixers.jpg,"Joeyjackets, CC BY-SA 4.0, via Wikimedia Commons",497,,,2016–2019,13,177,40,14.8,125.5,0,7.50,0/7,LHB,RMF
Adam Voges,Batter,Australia,40,Batters 11,RAJ,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/f/f0/Adam_Voges.jpg/330px-Adam_Voges.jpg,"The-Pope, CC BY-SA 3.0, via Wikimedia Commons",498,,,2010,9,181,45*,45.2,126.6,0,8.44,0/5,RHB,SLA
Salman Butt,Batter,Pakistan,30,Batters 11,KOL,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/8/8c/Salman_Butt_%282019%29_1.jpg/330px-Salman_Butt_%282019%29_1.jpg,"AapNewsPK, CC BY 3.0, via Wikimedia Commons",501,,,2008,7,193,73,27.6,119.9,,,,LHB,OB
Kyle Jamieson,All-rounder,New Zealand,50,All-rounders 11,DEL,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/d/d9/Kyle_Jamieson_2015_%28cropped%29.jpg/330px-Kyle_Jamieson_2015_%28cropped%29.jpg,"Photographer - David Hollander, CC BY 3.0 nz, via Wikimedia Commons",348,194,2025–2026: 6 matches · 12 runs at SR 66.7 · 7 wkts at econ 10.77,2021–2026,15,77,16*,15.4,105.5,16,10.12,3/41,RHB,RFM
Corbin Bosch,All-rounder,South Africa,50,All-rounders 11,MUM,yes,,,349,131,2025–2026: 9 matches · 97 runs at SR 154.0 · 13 wkts at econ 9.20,2025–2026,9,97,32*,32.3,154.0,13,9.20,4/26,RHB,RFM
Ryan ten Doeschate,All-rounder,Netherlands,50,All-rounders 11,KOL,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/2/27/Ryan_ten_doeschate.jpg/330px-Ryan_ten_doeschate.jpg,"Kroome111, CC BY-SA 3.0, via Wikimedia Commons",352,,,2011–2015,29,326,70*,23.3,138.7,2,7.23,1/7,RHB,RMF
Ryan McLaren,All-rounder,South Africa,50,All-rounders 11,KOL,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/9/96/RYAN_MCLAREN_%2815519878577%29.jpg/330px-RYAN_MCLAREN_%2815519878577%29.jpg,"NAPARAZZI, CC BY-SA 2.0, via Wikimedia Commons",353,,,2010–2013,18,159,51*,19.9,93.0,12,9.19,2/28,LHB,RMF
Daniel Sams,All-rounder,Australia,50,All-rounders 11,MUM,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/1/1c/Daniel_Sams_Batting.jpg/330px-Daniel_Sams_Batting.jpg,"Neb, CC BY-SA 4.0, via Wikimedia Commons",356,,,2020–2022,16,44,15,4.9,100.0,14,8.72,4/30,RHB,LFM
Andrew McDonald,All-rounder,Australia,50,All-rounders 11,BLR,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/f/ff/Andrew_McDonald_2010.jpg/330px-Andrew_McDonald_2010.jpg,"Helenabella, CC BY-SA 3.0, via Wikimedia Commons",357,,,2009–2013,10,123,33*,24.6,123.0,11,8.42,2/25,RHB,RFM
Kyle Mayers,All-rounder,West Indies,50,All-rounders 11,LKO,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/3/3b/Kyle_Mayers_batting_at_Perth_Stadium%2C_First_Test_Australia_versus_West_Indies%2C_2_December_2022_11.jpg/330px-Kyle_Mayers_batting_at_Perth_Stadium%2C_First_Test_Australia_versus_West_Indies%2C_2_December_2022_11.jpg,"Calistemon, CC BY-SA 4.0, via Wikimedia Commons",358,,,2023,13,379,73,29.2,144.1,0,8.43,0/4,LHB,RM
Tom Curran,All-rounder,England,50,All-rounders 11,DEL,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/2/2a/Tom_Curran_cricketer.jpg/330px-Tom_Curran_cricketer.jpg,"Ytfc23, CC BY-SA 4.0, via Wikimedia Commons",362,,,2018–2021,13,127,54*,25.4,118.7,13,10.84,3/29,RHB,RFM
Anshul Kamboj,Bowler,India,75,Bowlers 11,CHE,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/a/a5/Anshul_Kamboj.jpg/330px-Anshul_Kamboj.jpg,"JaumeBG, CC BY-SA 4.0, via Wikimedia Commons",259,71,2024–2026: 25 matches · 31 wkts at econ 9.97,2024–2026,25,74,19*,24.7,142.3,31,9.97,3/13,RHB,RM
Umran Malik,Bowler,India,75,Bowlers 11,HYD,yes,https://upload.wikimedia.org/wikipedia/commons/9/93/Umran_Malik_in_GGM.jpg,"Gorav Sharma, CC BY-SA 4.0, via Wikimedia Commons",269,303,2024: 1 match · 0 wkts at econ 15.00,2021–2024,26,23,19*,11.5,143.8,29,9.40,5/25,RHB,RF
Dimitri Mascarenhas,Bowler,England,75,Bowlers 11,PUN,yes,,,279,,,2008–2013,13,79,27,8.8,101.3,19,6.94,5/25,RHB,RMF
Shaun Tait,Bowler,Australia,75,Bowlers 11,RAJ,yes,https://upload.wikimedia.org/wikipedia/commons/9/90/Shaun_Tait_3.jpg,"YellowMonkey/Blnguyen, CC BY-SA 4.0, via Wikimedia Commons",280,,,2010–2013,21,23,11,7.7,88.5,23,8.12,3/13,RHB,RF
Ben Hilfenhaus,Bowler,Australia,50,Bowlers 11,CHE,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/2/2d/Ben_Hilfenhaus_2009.jpg/330px-Ben_Hilfenhaus_2009.jpg,"Chris Brown, CC BY 2.0, via Wikimedia Commons",283,,,2012–2014,17,,,,,22,7.73,3/27,RHB,RFM
Navdeep Saini,Bowler,India,50,Bowlers 11,KOL,yes,,,286,295,2026: 2 matches · 0 wkts at econ 12.33,2019–2026,34,33,12*,8.2,89.2,23,8.97,3/40,RHB,RF
Naveen-ul-Haq,Bowler,Afghanistan,50,Bowlers 11,LKO,yes,,,287,152,2024: 10 matches · 14 wkts at econ 10.19,2023–2024,18,18,13,18.0,72.0,25,9.16,4/38,RHB,RMF
Chaminda Vaas,Bowler,Sri Lanka,50,Bowlers 11,,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/b/be/Chaminda_Vaas.jpg/330px-Chaminda_Vaas.jpg,"Sampath_s, CC BY-SA 3.0, via Wikimedia Commons",294,,,2008–2010,13,81,20,10.1,111.0,18,7.55,3/21,LHB,LFM
Shoaib Shaikh,Batter,India,30,Uncapped Batters 11,KOL,no,,,758,,,2009,2,6,6,6.0,85.7,,,,RHB,RM
Ravi Singh,Batter,India,30,Uncapped Batters 11,RAJ,no,,,761,289,2026: 1 match · 4 runs at SR 200.0,2026,1,4,4,4.0,200.0,,,,,
Danish Malewar,Batter,India,30,Uncapped Batters 11,MUM,no,,,763,293,2026: 2 matches · 2 runs at SR 40.0,2026,2,2,2,1.0,40.0,,,,,
Abhijeet Tomar,Batter,India,30,Uncapped Batters 11,KOL,no,,,767,,,2022,1,4,4,4.0,50.0,,,,,
Shivam Singh,Batter,India,30,Uncapped Batters 11,PUN,no,,,773,299,2024: 1 match · 2 runs at SR 66.7,2024,1,2,2*,,66.7,,,,,
Kunal Singh Rathore,Batter,India,30,Uncapped Batters 11,RAJ,no,,,792,309,2025: 1 match · 0 runs at SR 0.0,2025,1,0,0,0.0,0.0,,,,,
Mayank Rawat,Batter,India,30,Uncapped Batters 11,MUM,no,,,794,311,2026: 1 match,2026,1,,,,,,,,,
RA Shaikh,Batter,India,30,Uncapped Batters 11,MUM,no,,,800,,,2009,1,,,,,0,11.00,0/11,,
Chetanya Nanda,Bowler,India,30,Uncapped Bowlers 11,MUM,no,,,614,,,2009,3,0,0,0.0,0.0,2,7.12,1/4,RHB,LB
Love Ablish,Bowler,India,30,Uncapped Bowlers 11,PUN,no,,,615,,,2010–2011,3,0,0*,,0.0,3,10.71,2/17,RHB,RM
Abhinandan Singh,Bowler,India,30,Uncapped Bowlers 11,BLR,no,,,618,230,2026: 3 matches · 3 wkts at econ 12.62,2026,3,,,,,3,12.62,2/30,,
Dinesh Salunkhe,Bowler,India,30,Uncapped Bowlers 11,RAJ,no,,,619,,,2008,6,33,26*,16.5,137.5,1,9.96,1/21,RHB,LB
Mayank Dagar,Bowler,India,30,Uncapped Bowlers 11,BLR,no,,,622,251,2024: 5 matches · 1 wkt at econ 10.14,2023–2024,8,0,0,0.0,0.0,2,8.89,1/23,RHB,SLA
Nayan Doshi,Bowler,England,30,Uncapped Bowlers 11,RAJ,no,,,629,,,2010–2011,4,0,0,0.0,0.0,2,8.46,1/15,RHB,SLA
Pawan Suyal,Bowler,India,30,Uncapped Bowlers 11,MUM,no,,,634,,,2013–2015,5,,,,,2,9.44,1/21,RHB,LFM
Javon Searles,Bowler,West Indies,30,Uncapped Bowlers 11,KOL,no,,,636,,,2018,4,8,6*,8.0,133.3,2,12.71,1/24,RHB,RFM
Michael Clarke,Batter,Australia,30,Batters 12,,yes,,,516,,,2012,6,98,41,16.3,104.3,2,6.09,1/12,RHB,SLA
D'Arcy Short,Batter,Australia,30,Batters 12,RAJ,yes,,,534,,,2018,7,115,44,16.4,116.2,1,6.33,1/10,LHB,LWS
Alex Hales,Batter,England,30,Batters 12,HYD,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Alex_Hales_2.JPG/330px-Alex_Hales_2.JPG,"Amal316, CC BY-SA 4.0, via Wikimedia Commons",536,,,2018,6,148,45,24.7,125.4,,,,RHB,RM
Misbah-ul-Haq,Batter,Pakistan,30,Batters 12,BLR,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/f/fd/Misbah-ul-Haq_%28cropped%29.jpg/330px-Misbah-ul-Haq_%28cropped%29.jpg,"NAPARAZZI, CC BY-SA 2.0, via Wikimedia Commons",545,,,2008,8,117,47*,16.7,144.4,,,,RHB,LB
Usman Khawaja,Batter,Australia,30,Batters 12,,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/2/27/USMAN_KHAWAJA_%286631350471%29.jpg/330px-USMAN_KHAWAJA_%286631350471%29.jpg,"NAPARAZZI, CC BY-SA 2.0, via Wikimedia Commons",554,,,2016,6,127,30,21.2,127.0,,,,LHB,OB
Wasim Jaffer,Batter,India,30,Batters 12,BLR,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/e/e1/Waseem_Jaffer.jpg/330px-Waseem_Jaffer.jpg,"Doha Stadium Plus Qatar, CC BY 2.0, via Wikimedia Commons",565,,,2008–2009,8,130,50,16.2,107.4,,,,RHB,OB
Travis Birt,Batter,Australia,30,Batters 12,DEL,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/6/63/Tasmanian_Cricketer_Travis_Birt_-_NSW_v_Tasmania%2C_Hurstville_Oval._Saturday_29_November_2008..jpg/330px-Tasmanian_Cricketer_Travis_Birt_-_NSW_v_Tasmania%2C_Hurstville_Oval._Saturday_29_November_2008..jpg,"paddynapper, CC BY-SA 2.0, via Wikimedia Commons",600,,,2011,5,75,27,15.0,129.3,,,,LHB,RM
Richard Levi,Batter,South Africa,30,Batters 12,MUM,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/d/d5/Richard_levi.jpg/330px-Richard_levi.jpg,"Harrias, CC BY-SA 3.0, via Wikimedia Commons",601,,,2012,6,83,50,13.8,113.7,,,,RHB,RM
Shahid Afridi,All-rounder,Pakistan,50,All-rounders 12,,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/a/a8/Shahid_Afridi_in_2017.jpg/330px-Shahid_Afridi_in_2017.jpg,"Shehbaz Sharif, CC BY 2.0, via Wikimedia Commons",366,,,2008,10,81,33,10.1,176.1,9,7.50,3/28,RHB,LB
Dushmantha Chameera,All-rounder,Sri Lanka,50,All-rounders 12,DEL,yes,,,369,213,2024–2026: 9 matches · 10 runs at SR 58.8 · 4 wkts at econ 12.00,2022–2026,21,53,17,13.2,117.8,13,9.82,2/17,RHB,RF
Daryl Mitchell,All-rounder,New Zealand,50,All-rounders 12,CHE,yes,,,373,142,2024: 13 matches · 318 runs at SR 142.6 · 1 wkt at econ 11.67,2022–2024,15,351,63,27.0,131.5,1,12.12,1/18,RHB,RM
Paul Collingwood,All-rounder,England,50,All-rounders 12,DEL,yes,https://upload.wikimedia.org/wikipedia/commons/f/f5/Paul_Collingwood.jpg,"Blnguyen, CC BY-SA 3.0, via Wikimedia Commons",377,,,2010,8,203,75*,40.6,130.1,5,6.81,2/19,RHB,RM
Scott Styris,All-rounder,New Zealand,40,All-rounders 12,CHE,yes,https://upload.wikimedia.org/wikipedia/commons/5/5e/Scott_Styris_11.jpg,"Avenue, GFDL 1.2, via Wikimedia Commons",385,,,2008–2011,12,131,36*,18.7,98.5,8,7.67,3/32,RHB,RM
Jacob Oram,All-rounder,New Zealand,40,All-rounders 12,MUM,yes,,,389,,,2008–2013,18,106,41*,13.2,98.1,9,8.84,3/32,LHB,RFM
Joginder Sharma,All-rounder,India,40,All-rounders 12,CHE,yes,,,390,,,2008–2011,16,36,16*,9.0,120.0,12,9.82,2/27,RHB,RFM
Jayant Yadav,All-rounder,India,40,All-rounders 12,GUJ,yes,,,392,,,2015–2023,20,40,23,10.0,111.1,8,6.85,1/8,RHB,OB
Yash Thakur,Bowler,India,50,Bowlers 12,PUN,yes,,,297,156,2024–2026: 13 matches · 14 wkts at econ 11.65,2023–2026,22,,,,,27,10.60,5/30,,RFM
Mujeeb Ur Rahman,Bowler,Afghanistan,50,Bowlers 12,MUM,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/e/e1/Mujeeb_Ur_Rahman_celebrating.jpg/330px-Mujeeb_Ur_Rahman_celebrating.jpg,"Afghanistan Cricket Board, CC BY 3.0, via Wikimedia Commons",303,270,2025: 1 match · 1 wkt at econ 14.00,2018–2025,20,12,10*,4.0,80.0,20,8.34,3/27,RHB,OB
Chetan Sakariya,Bowler,India,50,Bowlers 12,KOL,yes,,,307,304,2025: 1 match · 0 wkts at econ 13.00,2021–2025,20,20,7,3.3,64.5,20,8.62,3/31,LHB,LMF
Kane Richardson,Bowler,Australia,50,Bowlers 12,BLR,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/f/fc/Kane_Richardson_2.jpg/330px-Kane_Richardson_2.jpg,"YellowMonkey, CC BY-SA 3.0, via Wikimedia Commons",313,,,2013–2021,15,36,26,12.0,92.3,19,8.45,3/13,RHB,RFM
Alzarri Joseph,Bowler,West Indies,50,Bowlers 12,BLR,yes,,,314,258,2024: 3 matches · 1 wkt at econ 11.90,2019–2024,22,27,15*,27.0,84.4,21,9.55,6/12,RHB,RF
Nandre Burger,Bowler,South Africa,50,Bowlers 12,RAJ,yes,,,319,109,2024–2026: 18 matches · 21 wkts at econ 9.67,2024–2026,18,14,10*,14.0,155.6,21,9.67,2/21,LHB,LFM
Nathan Ellis,Bowler,Australia,50,Bowlers 12,CHE,yes,,,320,234,2024–2025: 2 matches · 2 wkts at econ 7.75,2021–2025,17,19,12,4.8,76.0,19,8.67,4/30,RHB,RFM
Dilhara Fernando,Bowler,Sri Lanka,50,Bowlers 12,MUM,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/b/b8/Dilhara_Fernando.jpg/330px-Dilhara_Fernando.jpg,"paddynapper, CC BY-SA 2.0, via Wikimedia Commons",324,,,2008–2010,10,4,2*,,133.3,17,7.64,4/18,RHB,RF
Kuldip Yadav,Bowler,India,30,Uncapped Bowlers 12,RAJ,no,,,640,,,2021–2023,3,0,0*,,0.0,2,9.33,1/18,LHB,LFM
Vidwath Kaverappa,Bowler,India,30,Uncapped Bowlers 12,PUN,no,,,644,240,2024: 1 match · 2 wkts at econ 9.00,2024,1,,,,,2,9.00,2/36,RHB,RFM
Amit Uniyal,Bowler,India,30,Uncapped Bowlers 12,RAJ,no,,,651,,,2010,2,4,4*,4.0,57.1,2,11.00,2/41,LHB,LFM
Sushant Mishra,Bowler,India,30,Uncapped Bowlers 12,RAJ,no,,,652,243,2026: 2 matches · 2 wkts at econ 10.58,2026,2,1,1*,,33.3,2,10.58,2/21,LHB,LMF
Nathu Singh,Bowler,India,30,Uncapped Bowlers 12,,no,,,657,,,2017,2,,,,,1,3.75,1/7,RHB,RF
Shrikant Mundhe,Bowler,India,30,Uncapped Bowlers 12,,no,,,659,,,2011,1,,,,,1,6.00,1/6,RHB,RMF
Vijayakanth Viyaskanth,Bowler,India,30,Uncapped Bowlers 12,HYD,no,,,661,245,2024: 3 matches · 1 wkt at econ 8.60,2024,3,7,7*,,140.0,1,8.60,1/37,RHB,LB
Raghu Sharma,Bowler,India,30,Uncapped Bowlers 12,MUM,no,,,663,247,2026: 6 matches · 1 wkt at econ 8.67,2026,6,,,,,1,8.67,1/36,RHB,LB
Callum Ferguson,Batter,Australia,30,Batters 13,,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/5/5b/Callum_Ferguson.jpg/330px-Callum_Ferguson.jpg,"Naparazzi, CC BY-SA 2.0, via Wikimedia Commons",604,,,2011–2012,9,98,23,16.3,83.8,,,,RHB,RM
Ricky Ponting,Batter,Australia,30,Batters 13,MUM,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/4/49/Ricky_Ponting_2015.jpg/330px-Ricky_Ponting_2015.jpg,"Tourism Victoria, CC BY 2.0, via Wikimedia Commons",610,,,2008–2013,10,91,28,10.1,71.1,,,,RHB,RM
Ramnaresh Sarwan,Batter,West Indies,30,Batters 13,PUN,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/9/93/Ramnaresh_Sarwan.jpg/330px-Ramnaresh_Sarwan.jpg,"BIFF Cricket TV, CC BY 3.0, via Wikimedia Commons",633,,,2008,4,73,31,18.2,97.3,,,,RHB,LB
Chamara Silva,Batter,Sri Lanka,30,Batters 13,,yes,,,650,,,2008,3,40,23*,20.0,153.8,0,21.00,0/21,RHB,LB
Aakash Chopra,Batter,India,30,Batters 13,KOL,yes,,,654,,,2008–2009,7,53,24,8.8,74.6,,,,RHB,RM
Adrian Barath,Batter,West Indies,30,Batters 13,PUN,yes,,,669,,,2010,3,42,33,21.0,100.0,,,,RHB,OB
Ashton Turner,Batter,Australia,30,Batters 13,LKO,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/4/47/ASHTON_TURNER_%2815520068750%29.jpg/330px-ASHTON_TURNER_%2815520068750%29.jpg,"NAPARAZZI, CC BY-SA 2.0, via Wikimedia Commons",690,273,2024: 2 matches · 21 runs at SR 116.7,2019–2024,6,24,16,4.8,85.7,,,,RHB,OB
Sediqullah Atal,Batter,Afghanistan,30,Batters 13,DEL,yes,,,700,266,2025: 1 match · 22 runs at SR 137.5,2025,1,22,22,22.0,137.5,,,,LHB,
James Neesham,All-rounder,New Zealand,40,All-rounders 13,RAJ,yes,,,417,,,2014–2022,14,92,22,10.2,98.9,8,9.28,3/12,LHB,RMF
Keemo Paul,All-rounder,West Indies,40,All-rounders 13,DEL,yes,,,433,,,2019,8,18,7,3.6,75.0,9,8.72,3/17,RHB,RFM
Sikandar Raza,All-rounder,Zimbabwe,40,All-rounders 13,PUN,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/2/2c/Sikandar_Raza_2022.jpg/330px-Sikandar_Raza_2022.jpg,"Storm machine, CC BY-SA 4.0, via Wikimedia Commons",436,246,2024: 2 matches · 43 runs at SR 113.2 · 0 wkts at econ 11.00,2023–2024,9,182,57,26.0,133.8,3,10.07,1/19,RHB,OB
Hanuma Vihari,All-rounder,India,40,All-rounders 13,DEL,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/0/0e/Hanuma_Vihari.png/330px-Hanuma_Vihari.png,"Cricket OTT, CC BY 3.0, via Wikimedia Commons",437,,,2013–2019,24,284,46,14.2,88.5,1,6.71,1/5,RHB,OB
Mohammad Kaif,All-rounder,India,40,All-rounders 13,BLR,yes,,,446,,,2008–2012,29,259,34*,14.4,103.6,,,,RHB,OB
David Willey,All-rounder,England,40,All-rounders 13,BLR,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/0/0c/David_WIlley.JPG/330px-David_WIlley.JPG,"Whatisthefrequencykenneth, CC BY 3.0, via Wikimedia Commons",452,,,2018–2023,11,53,20*,26.5,85.5,6,7.56,2/16,LHB,LFM
Abhimanyu Mithun,All-rounder,India,40,All-rounders 13,BLR,yes,,,458,,,2009–2013,16,34,11,6.8,130.8,7,9.83,2/37,RHB,RFM
Isuru Udana,All-rounder,Sri Lanka,40,All-rounders 13,BLR,yes,,,460,,,2020,10,15,10*,5.0,136.4,8,9.72,2/41,RHB,LM
Ravi Rampaul,Bowler,West Indies,50,Bowlers 13,BLR,yes,https://upload.wikimedia.org/wikipedia/commons/2/27/Ravi_Rampaul.jpg,"The Madras, CC BY-SA 3.0, via Wikimedia Commons",325,,,2013–2014,12,51,23*,10.2,102.0,14,6.82,3/31,LHB,RFM
Jason Behrendorff,Bowler,Australia,50,Bowlers 13,MUM,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/8/80/Jason_behrendorff.jpg/330px-Jason_behrendorff.jpg,"CRICKETNEXT, CC BY 3.0, via Wikimedia Commons",331,,,2019–2023,17,6,3*,,66.7,19,9.05,3/23,RHB,LFM
Prince Yadav,Bowler,India,50,Bowlers 13,LKO,yes,,,332,113,2025–2026: 20 matches · 19 wkts at econ 9.14,2025–2026,20,5,4*,,45.5,19,9.14,3/32,RHB,RF
Ramesh Powar,Bowler,India,50,Bowlers 13,PUN,yes,,,335,,,2008–2012,27,67,28*,22.3,104.7,13,7.42,2/11,RHB,OB
Riley Meredith,Bowler,Australia,50,Bowlers 13,MUM,yes,,,339,,,2021–2023,18,0,0*,,0.0,19,9.46,2/24,RHB,RF
Barinder Sran,Bowler,India,50,Bowlers 13,MUM,yes,,,341,,,2015–2019,24,10,3*,10.0,71.4,18,9.40,3/28,LHB,LFM
Glenn McGrath,Bowler,Australia,50,Bowlers 13,DEL,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/b/b9/Glenn_McGrath_Portrait%2C_2011%2C_jjron.jpg/330px-Glenn_McGrath_Portrait%2C_2011%2C_jjron.jpg,"jjron, GFDL 1.2, via Wikimedia Commons",350,,,2008,14,4,4*,4.0,80.0,12,6.61,4/29,RHB,RFM
Charl Langeveldt,Bowler,South Africa,50,Bowlers 13,BLR,yes,,,354,,,2009–2011,7,8,8,4.0,88.9,13,7.19,3/15,RHB,RFM
Sourav Sarkar,Bowler,India,30,Uncapped Bowlers 13,KOL,no,,,674,,,2009,2,,,,,1,8.16,1/15,RHB,RMF
Sarvesh Kumar,Bowler,India,30,Uncapped Bowlers 13,,no,,,675,,,2008,2,1,1*,,50.0,1,8.40,1/18,RHB,RM
RS Ghosh,Bowler,India,30,Uncapped Bowlers 13,CHE,no,,,679,252,2026: 1 match · 1 wkt at econ 8.00,2026,1,,,,,1,8.00,1/24,,
Harmeet Singh,Bowler,India,30,Uncapped Bowlers 13,RAJ,no,,,681,,,2013,1,,,,,1,8.50,1/34,LHB,SLA
Ronit More,Bowler,India,30,Uncapped Bowlers 13,CHE,no,,,684,,,2015,2,2,2*,,100.0,1,10.11,1/31,RHB,RMF
TP Sudhindra,Bowler,India,30,Uncapped Bowlers 13,,no,https://upload.wikimedia.org/wikipedia/commons/thumb/7/70/T_Sudhindra.jpg/330px-T_Sudhindra.jpg,"Tapoorva5, CC BY-SA 3.0, via Wikimedia Commons",689,,,2012,3,,,,,1,11.66,1/46,LHB,RF
Ishan Porel,Bowler,India,30,Uncapped Bowlers 13,PUN,no,,,692,,,2021,1,,,,,1,9.75,1/39,RHB,RM
Satyanarayana Raju,Bowler,India,30,Uncapped Bowlers 13,MUM,no,,,693,259,2025: 2 matches · 1 wkt at econ 13.25,2025,2,1,1*,,100.0,1,13.25,1/40,RHB,RMF
Sridharan Sriram,Batter,India,30,Batters 14,DEL,yes,,,703,,,2010–2011,2,31,27,15.5,86.1,0,16.33,0/24,LHB,SLA
Shivnarine Chanderpaul,Batter,West Indies,30,Batters 14,BLR,yes,,,710,,,2008,3,25,16,8.3,80.6,,,,LHB,LB
Dawid Malan,Batter,England,30,Batters 14,PUN,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/f/f2/Dawid_Malan.jpg/330px-Dawid_Malan.jpg,"Harrias, CC BY-SA 3.0, via Wikimedia Commons",714,,,2021,1,26,26,26.0,100.0,,,,LHB,LB
Rassie van der Dussen,Batter,South Africa,30,Batters 14,RAJ,yes,,,715,,,2022,3,22,12*,11.0,91.7,,,,RHB,LB
Nic Maddinson,Batter,Australia,30,Batters 14,BLR,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/2/24/Nic_Maddinson.jpg/330px-Nic_Maddinson.jpg,"Naparazzi, CC BY-SA 2.0, via Wikimedia Commons",716,,,2014–2015,3,20,12,6.7,95.2,,,,LHB,SLA
Chamara Kapugedera,Batter,Sri Lanka,30,Batters 14,CHE,yes,,,717,,,2008,5,16,8,5.3,69.6,0,17.29,0/8,RHB,RM
Abhinav Mukund,Batter,India,30,Batters 14,BLR,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/e/e7/Abhinav_Mukund.jpg/330px-Abhinav_Mukund.jpg,"Harrias, CC BY-SA 3.0, via Wikimedia Commons",722,,,2008–2013,3,19,19,9.5,86.4,,,,LHB,LB
Darren Lehmann,Batter,Australia,30,Batters 14,RAJ,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/b/b3/DARREN_LEHMANN_%2811705311686%29.jpg/330px-DARREN_LEHMANN_%2811705311686%29.jpg,"NAPARAZZI, CC BY-SA 2.0, via Wikimedia Commons",726,,,2008,2,18,17,9.0,100.0,,,,LHB,SLA
Michael Bracewell,All-rounder,New Zealand,40,All-rounders 14,BLR,yes,,,462,,,2023,5,58,26,29.0,123.4,6,8.64,2/13,LHB,OB
Suryansh Shedge,All-rounder,India,40,All-rounders 14,PUN,yes,,,464,176,2025–2026: 12 matches · 165 runs at SR 163.4 · 0 wkts at econ 13.33,2025–2026,12,165,57,23.6,163.4,0,13.33,0/40,RHB,RM
Dwaine Pretorius,All-rounder,South Africa,40,All-rounders 14,CHE,yes,,,471,,,2022–2023,7,44,22,11.0,157.1,6,9.52,2/30,RHB,RMF
Glenn Phillips,All-rounder,New Zealand,40,All-rounders 14,GUJ,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/7/7b/Glenn_Phillips.jpg/330px-Glenn_Phillips.jpg,"JaumeBG, CC BY-SA 4.0, via Wikimedia Commons",481,229,2026: 6 matches · 67 runs at SR 124.1,2021–2026,14,132,25,12.0,121.1,2,8.00,1/10,RHB,OB
Suraj Randiv,All-rounder,Sri Lanka,40,All-rounders 14,CHE,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/a/a9/Suraj_Randiv.jpg/330px-Suraj_Randiv.jpg,"paddynapper, CC BY-SA 2.0, via Wikimedia Commons",485,,,2011,8,2,2,2.0,50.0,6,7.69,2/24,RHB,OB
Jacob Bethell,All-rounder,England,40,All-rounders 14,BLR,yes,,,499,191,2025–2026: 9 matches · 163 runs at SR 140.5,2025–2026,9,163,55,18.1,140.5,,,,LHB,SLA
Odean Smith,All-rounder,West Indies,30,All-rounders 14,PUN,yes,,,503,,,2022,6,51,25*,17.0,115.9,6,11.87,4/30,RHB,RFM
Matthew Short,All-rounder,Australia,30,All-rounders 14,CHE,yes,,,506,237,2026: 3 matches · 60 runs at SR 117.6 · 0 wkts at econ 12.32,2023–2026,9,177,36,19.7,123.8,0,8.93,0/1,RHB,OB
Yusuf Abdulla,Bowler,South Africa,50,Bowlers 14,PUN,yes,,,360,,,2009–2010,11,0,0*,,0.0,15,8.81,4/31,LHB,LFM
Umar Gul,Bowler,Pakistan,50,Bowlers 14,KOL,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/7/7e/Umer_Gul.jpg/330px-Umer_Gul.jpg,"the junes, CC BY 2.0, via Wikimedia Commons",365,,,2008,6,39,24,13.0,205.3,12,8.18,4/23,RHB,RFM
Gerald Coetzee,Bowler,South Africa,50,Bowlers 14,GUJ,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/5/51/RSA_vs_AUS_Day_2_-_Gerald_Coetzee.jpg/330px-RSA_vs_AUS_Day_2_-_Gerald_Coetzee.jpg,"EGilham, CC BY-SA 4.0, via Wikimedia Commons",372,139,2024–2025: 14 matches · 15 wkts at econ 10.37,2024–2025,14,31,12,5.2,93.9,15,10.37,4/34,RHB,RF
Sandeep Lamichhane,Bowler,Nepal,50,Bowlers 14,DEL,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/a/a7/Sandeep_Lamichhane_in_2018.png/330px-Sandeep_Lamichhane_in_2018.png,"Deshsanchar, CC BY 3.0, via Wikimedia Commons",376,,,2018–2019,9,0,0,0.0,0.0,13,8.34,3/36,RHB,LB
Samuel Badree,Bowler,West Indies,50,Bowlers 14,BLR,yes,,,380,,,2013–2017,12,13,8,2.6,56.5,11,7.42,4/9,RHB,LB
Allah Ghazanfar,Bowler,Afghanistan,40,Bowlers 14,MUM,yes,,,381,144,2026: 11 matches · 15 wkts at econ 10.02,2026,11,2,2*,,66.7,15,10.02,2/17,RHB,OB
Kuldeep Sen,Bowler,India,40,Bowlers 14,RAJ,yes,,,382,205,2024: 3 matches · 6 wkts at econ 10.17,2022–2024,12,0,0*,,0.0,14,9.63,4/20,RHB,RF
VRV Singh,Bowler,India,40,Bowlers 14,PUN,yes,,,388,,,2008–2010,19,4,4,2.0,133.3,12,9.03,3/29,RHB,RFM
Prithvi Raj,Bowler,India,30,Uncapped Bowlers 14,KOL,no,,,695,,,2019,2,0,0*,,0.0,1,11.40,1/29,LHB,LM
Shubham Agarwal,Bowler,India,30,Uncapped Bowlers 14,,no,,,699,,,2017,1,,,,,1,10.50,1/42,RHB,LB
Lukman Meriwala,Bowler,India,30,Uncapped Bowlers 14,DEL,no,,,702,,,2021,1,,,,,1,10.67,1/32,LHB,LFM
Duan Jansen,Bowler,India,30,Uncapped Bowlers 14,MUM,no,,,706,,,2023,1,,,,,1,13.25,1/53,RHB,LF
Krishnakant Upadhyay,Bowler,India,30,Uncapped Bowlers 14,,no,,,724,,,2012–2013,3,12,11*,,133.3,0,9.00,0/19,RHB,RM
Prayas Ray Barman,Bowler,India,30,Uncapped Bowlers 14,BLR,no,,,735,,,2019,1,19,19,19.0,79.2,0,14.00,0/56,RHB,LB
Krish Bhagat,Bowler,India,30,Uncapped Bowlers 14,MUM,no,,,742,283,2026: 3 matches · 0 wkts at econ 10.50,2026,3,10,7,10.0,47.6,0,10.50,0/10,,
Ishan Malhotra,Bowler,India,30,Uncapped Bowlers 14,,no,,,748,,,2011,1,7,7*,,175.0,0,23.00,0/23,RHB,RMF
Tom Banton,Batter,England,30,Batters 15,KOL,yes,,,729,,,2020,2,18,10,9.0,90.0,,,,RHB,OB
Damien Martyn,Batter,Australia,30,Batters 15,RAJ,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/7/7d/Damien_martyn.jpg/330px-Damien_martyn.jpg,"Taken with Nikon D100 by Wayne McLean archive copy at the Wayback Machine ( jgri, CC BY-SA 2.5, via Wikimedia Commons",736,,,2010,1,19,19,19.0,79.2,,,,RHB,RM
Matthew Breetzke,Batter,South Africa,30,Batters 15,LKO,yes,,,737,282,2025: 1 match · 14 runs at SR 116.7,2025,1,14,14,14.0,116.7,,,,RHB,RM
Joe Root,Batter,England,30,Batters 15,RAJ,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/1/19/England_captain_Joe_Root_2019.jpg/330px-England_captain_Joe_Root_2019.jpg,"Ben Sutherland, CC BY 2.0, via Wikimedia Commons",741,,,2023,3,10,10,10.0,66.7,0,7.00,0/14,RHB,OB
Lhuan-dre Pretorius,Batter,South Africa,30,Batters 15,RAJ,yes,,,754,287,2026: 2 matches · 7 runs at SR 87.5,2026,2,7,7,3.5,87.5,,,,,
Peter Handscomb,Batter,Australia,30,Batters 15,,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/5/5b/Peter_Handscomb.jpg/330px-Peter_Handscomb.jpg,"Naparazzi, CC BY-SA 2.0, via Wikimedia Commons",759,,,2016,2,6,6,6.0,50.0,,,,RHB,OB
Darren Bravo,Batter,West Indies,30,Batters 15,KOL,yes,,,760,,,2017,1,6,6*,,120.0,,,,LHB,RM
Rohan Gavaskar,Batter,India,30,Batters 15,KOL,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/2/21/Rohan_Gavaskar.jpg/330px-Rohan_Gavaskar.jpg,"News18 SportsNext, CC BY 3.0, via Wikimedia Commons",764,,,2010,2,2,2,2.0,25.0,0,8.00,0/8,LHB,SLA
Sanjay Bangar,All-rounder,India,30,All-rounders 15,KOL,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/8/82/Sanjay_Bangar_%28Indian_Cricket_team_training_SCG_2015%29.jpg/330px-Sanjay_Bangar_%28Indian_Cricket_team_training_SCG_2015%29.jpg,"NAPARAZZI, CC BY-SA 2.0, via Wikimedia Commons",520,,,2008–2009,12,49,17*,7.0,84.5,4,8.76,2/34,RHB,RM
Kamindu Mendis,All-rounder,Sri Lanka,30,All-rounders 15,HYD,yes,,,531,201,2025: 5 matches · 92 runs at SR 133.3 · 2 wkts at econ 8.57,2025,5,92,32*,30.7,133.3,2,8.57,1/4,LHB,SLA
Parvez Rasool,All-rounder,India,30,All-rounders 15,BLR,yes,,,537,,,2013–2016,11,17,10,8.5,85.0,4,8.21,1/20,RHB,OB
Justin Kemp,All-rounder,South Africa,30,All-rounders 15,CHE,yes,,,556,,,2010,5,26,22,13.0,108.3,3,7.36,3/12,RHB,RM
Mohammad Hafeez,All-rounder,Pakistan,30,All-rounders 15,KOL,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/5/50/Mohammad_hafeez.jpg/330px-Mohammad_hafeez.jpg,"Harrias, CC BY-SA 3.0, via Wikimedia Commons",557,,,2008,8,64,16,9.1,77.1,2,6.80,1/8,RHB,OB
Dasun Shanaka,All-rounder,Sri Lanka,30,All-rounders 15,RAJ,yes,,,560,216,2026: 7 matches · 63 runs at SR 137.0 · 1 wkt at econ 10.00,2023–2026,10,89,29,12.7,123.6,1,10.00,1/29,RHB,RM
Liam Plunkett,All-rounder,England,30,All-rounders 15,DEL,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/a/ab/Liam_Plunkett_2017_%28cropped%29.jpg/330px-Liam_Plunkett_2017_%28cropped%29.jpg,"Strength & Conditioning Education, CC BY 3.0, via Wikimedia Commons",563,,,2018,7,1,1*,1.0,33.3,4,9.00,3/17,RHB,RFM
Robin Peterson,All-rounder,South Africa,30,All-rounders 15,MUM,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/2/22/Robin_Peterson.jpg/330px-Robin_Peterson.jpg,"paddynapper, CC BY-SA 2.0, via Wikimedia Commons",568,,,2012,5,32,16*,10.7,106.7,3,8.75,3/37,LHB,SLA
Sachithra Senanayake,Bowler,Sri Lanka,40,Bowlers 15,KOL,yes,,,391,,,2013,8,10,7*,10.0,58.8,9,6.53,2/26,RHB,OB
Ish Sodhi,Bowler,New Zealand,40,Bowlers 15,RAJ,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/5/52/2018.02.03.20.52.20-AUSvNZL_T20_NZL_innings%2C_SCG_%2838618201470%29_%28Sodhi_cropped%29.jpg/330px-2018.02.03.20.52.20-AUSvNZL_T20_NZL_innings%2C_SCG_%2838618201470%29_%28Sodhi_cropped%29.jpg,"www.davidmolloyphotography.com from Sydney, Australia, CC BY 2.0, via Wikimedia Commons",395,,,2018–2019,8,7,6,3.5,41.2,9,6.70,3/26,RHB,LB
James Pattinson,Bowler,Australia,40,Bowlers 15,MUM,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/3/32/James_Pattinson_2010.jpg/330px-James_Pattinson_2010.jpg,"Helenabella, CC BY-SA 3.0, via Wikimedia Commons",402,,,2020,10,15,11,15.0,115.4,11,9.01,2/19,LHB,RFM
Pankaj Singh,Bowler,India,40,Bowlers 15,RAJ,yes,,,408,,,2008–2012,17,7,4*,3.5,58.3,11,9.36,2/18,RHB,RMF
Mark Wood,Bowler,England,40,Bowlers 15,LKO,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/1/17/Mark_Wood_cricketer.jpg/330px-Mark_Wood_cricketer.jpg,"Ytfc23, CC BY-SA 4.0, via Wikimedia Commons",409,,,2018–2023,5,12,10*,6.0,150.0,11,8.95,5/14,RHB,RF
Josh Little,Bowler,Ireland,40,Bowlers 15,GUJ,yes,,,411,223,2024: 1 match · 4 wkts at econ 11.25,2023–2024,11,,,,,11,8.92,4/45,RHB,LF
Shane Bond,Bowler,New Zealand,40,Bowlers 15,KOL,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/e/e1/Shane_Bond%2C_Dunedin%2C_NZ%2C_2009_2.jpg/330px-Shane_Bond%2C_Dunedin%2C_NZ%2C_2009_2.jpg,"Benchill, CC BY-SA 3.0, via Wikimedia Commons",412,,,2010,8,1,1,1.0,50.0,9,7.23,2/24,RHB,RF
Obed McCoy,Bowler,West Indies,40,Bowlers 15,RAJ,yes,,,414,,,2022–2023,8,8,8,8.0,160.0,11,9.32,3/23,LHB,LFM
VS Yeligati,Bowler,India,30,Uncapped Bowlers 15,MUM,no,,,762,,,2008,2,2,2,2.0,100.0,0,11.80,0/16,,
Shams Mulani,Bowler,India,30,Uncapped Bowlers 15,MUM,no,,,768,294,2024: 2 matches · 0 wkts at econ 11.40,2024,2,1,1*,,100.0,0,11.40,0/24,LHB,SLA
Himanshu Sharma,Bowler,India,30,Uncapped Bowlers 15,BLR,no,,,770,306,2024: 1 match · 0 wkts at econ 14.50,2023–2024,2,,,,,0,11.40,0/28,RHB,LB
Nathan Rimmington,Bowler,Australia,30,Uncapped Bowlers 15,PUN,no,,,777,,,2011,1,1,1*,,100.0,0,6.33,0/19,RHB,RFM
Mohit Rathee,Bowler,India,30,Uncapped Bowlers 15,PUN,no,,,778,,,2023,1,1,1*,,50.0,0,14.50,0/29,,
Tejas Baroka,Bowler,India,30,Uncapped Bowlers 15,,no,,,780,,,2017,1,,,,,0,9.43,0/33,RHB,LB
Sudhesan Midhun,Bowler,India,30,Uncapped Bowlers 15,RAJ,no,,,782,,,2019,1,,,,,0,13.50,0/27,RHB,LB
Monu Kumar,Bowler,India,30,Uncapped Bowlers 15,CHE,no,,,785,,,2020,1,,,,,0,10.00,0/20,RHB,RM
Younis Khan,Batter,Pakistan,30,Batters 16,RAJ,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/2/2d/Younus_Khan_2010.jpg/330px-Younus_Khan_2010.jpg,"Harrias, CC BY-SA 3.0, via Wikimedia Commons",769,,,2008,1,3,3,3.0,42.9,,,,RHB,RM
Mohammad Ashraful,Batter,Bangladesh,30,Batters 16,MUM,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/9/92/Mohammad_Ashraful_%283%29.jpg/330px-Mohammad_Ashraful_%283%29.jpg,"Nurunnaby Chowdhury (Hasive), CC BY-SA 4.0, via Wikimedia Commons",775,,,2009,1,2,2,2.0,20.0,,,,RHB,OB
Joe Denly,Batter,England,30,Batters 16,KOL,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/e/e7/Joe_Denly.jpg/330px-Joe_Denly.jpg,"Harrias, CC BY-SA 3.0, via Wikimedia Commons",783,,,2019,1,0,0,0.0,0.0,,,,RHB,LB
Karim Janat,Batter,Afghanistan,30,Batters 16,GUJ,yes,,,791,308,2025: 1 match,2025,1,,,,,0,30.00,0/30,RHB,RMF
Tanmay Mishra,Batter,Kenya,30,Batters 16,,yes,,,807,,,2012,1,,,,,,,,RHB,RMF
John Hastings,All-rounder,Australia,30,All-rounders 16,KOL,yes,,,572,,,2014–2016,3,,,,,3,6.83,2/6,RHB,RFM
Andrew Flintoff,All-rounder,England,30,All-rounders 16,CHE,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/6/6c/Andrew_Flintoff.jpg/330px-Andrew_Flintoff.jpg,"Blnguyen, CC BY-SA 3.0, via Wikimedia Commons",574,,,2009,3,62,24,31.0,117.0,2,9.55,1/11,RHB,RFM
Shoaib Malik,All-rounder,Pakistan,30,All-rounders 16,DEL,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/9/95/Shoaib_Malik_answering_RAPID_FIRE_questions_%28PCB%29_01.jpg/330px-Shoaib_Malik_answering_RAPID_FIRE_questions_%28PCB%29_01.jpg,"Pakistan Cricket Board on Youtube, CC BY 3.0, via Wikimedia Commons",580,,,2008,7,52,24,13.0,110.6,2,10.00,1/6,RHB,OB
Doug Bracewell,All-rounder,New Zealand,30,All-rounders 16,DEL,yes,,,581,,,2012,1,12,12*,,133.3,3,8.00,3/32,RHB,RMF
Johan van der Wath,All-rounder,South Africa,30,All-rounders 16,BLR,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/1/14/VDWath.JPG/330px-VDWath.JPG,"Steelback at English Wikipedia, CC BY 3.0, via Wikimedia Commons",594,,,2011,3,18,14*,9.0,112.5,3,10.75,2/49,RHB,RFM
Fabian Allen,All-rounder,West Indies,30,All-rounders 16,MUM,yes,,,617,,,2021–2022,5,14,8,7.0,73.7,2,9.07,1/22,RHB,SLA
George Linde,All-rounder,South Africa,30,All-rounders 16,LKO,yes,,,626,232,2026: 3 matches · 31 runs at SR 147.6 · 1 wkt at econ 8.92,2026,3,31,16,10.3,147.6,1,8.92,1/18,LHB,SLA
Scott Kuggeleijn,All-rounder,New Zealand,30,All-rounders 16,CHE,yes,,,638,,,2019,2,,,,,2,8.88,2/37,RHB,RFM
Akeal Hosein,Bowler,West Indies,40,Bowlers 16,CHE,yes,,,418,166,2026: 7 matches · 8 wkts at econ 8.03,2023–2026,8,21,16*,,161.5,9,8.30,4/17,LHB,SLA
Tymal Mills,Bowler,England,40,Bowlers 16,MUM,yes,,,424,,,2017–2022,10,8,6,2.0,57.1,11,9.85,3/35,RHB,LF
Rusty Theron,Bowler,South Africa,40,Bowlers 16,RAJ,yes,,,425,,,2010–2015,10,10,7*,5.0,83.3,9,8.14,2/17,RHB,RFM
Ajantha Mendis,Bowler,Sri Lanka,40,Bowlers 16,,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/4/45/Mendis_bowling.jpg/330px-Mendis_bowling.jpg,"Harrias, CC BY-SA 3.0, via Wikimedia Commons",426,,,2008–2013,10,3,2,1.5,50.0,8,7.12,2/19,RHB,OB
Thilan Thushara,Bowler,Sri Lanka,40,Bowlers 16,CHE,yes,,,428,,,2009–2010,6,12,8,6.0,66.7,8,7.16,2/16,LHB,LFM
Akash Deep,Bowler,India,40,Bowlers 16,LKO,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/b/bf/Akash_Deep.jpg/330px-Akash_Deep.jpg,"JaumeBG, CC BY-SA 4.0, via Wikimedia Commons",434,212,2024–2025: 7 matches · 4 wkts at econ 12.62,2022–2025,14,25,17,8.3,178.6,10,11.83,3/45,RHB,RFM
Makhaya Ntini,Bowler,South Africa,40,Bowlers 16,CHE,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/3/37/Makhaya_Ntini_4.jpg/330px-Makhaya_Ntini_4.jpg,"YellowMonkey/Blnguyen, CC BY-SA 4.0, via Wikimedia Commons",438,,,2008,9,11,11,11.0,61.1,7,6.91,4/21,RHB,RF
Ben Laughlin,Bowler,Australia,40,Bowlers 16,RAJ,yes,,,443,,,2013–2018,9,5,4*,2.5,38.5,10,10.07,2/15,RHB,RFM
Gurnoor Brar,Bowler,India,30,Uncapped Bowlers 16,PUN,no,,,788,,,2023,1,,,,,0,14.00,0/42,LHB,RF
Raghav Goyal,Bowler,India,30,Uncapped Bowlers 16,MUM,no,,,789,,,2023,1,,,,,0,8.25,0/33,LHB,LWS
Tripurana Vijay,Bowler,India,30,Uncapped Bowlers 16,DEL,no,,,795,312,2026: 1 match · 0 wkts at econ 14.50,2026,1,,,,,0,14.50,0/29,,
Rajesh Pawar,Bowler,India,30,Uncapped Bowlers 16,MUM,no,,,797,,,2008,1,,,,,,,,LHB,SLA
Ranadeb Bose,Bowler,India,30,Uncapped Bowlers 16,PUN,no,,,799,,,2009,1,,,,,0,12.00,0/24,RHB,RFM
Monish Parmar,Bowler,India,30,Uncapped Bowlers 16,KOL,no,https://upload.wikimedia.org/wikipedia/commons/thumb/0/0f/Mohnishparmar.jpg/330px-Mohnishparmar.jpg,"Dhawal85, CC BY-SA 4.0, via Wikimedia Commons",802,,,2010,1,,,,,0,11.00,0/33,,
Abrar Kazi,Bowler,India,30,Uncapped Bowlers 16,BLR,no,,,803,,,2011,1,,,,,0,10.50,0/21,LHB,SLA
Jeevan Mendis,All-rounder,Sri Lanka,30,All-rounders 17,DEL,yes,,,646,,,2013,3,23,12,7.7,85.2,1,7.20,1/16,LHB,LB
Manav Suthar,All-rounder,India,30,All-rounders 17,GUJ,yes,,,647,241,2024–2026: 5 matches · 1 runs at SR 50.0 · 2 wkts at econ 11.75,2024–2026,5,1,1,1.0,50.0,2,11.75,1/19,LHB,SLA
Sean Abbott,All-rounder,Australia,30,All-rounders 17,HYD,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/a/a4/Sean_Abbott.jpg/330px-Sean_Abbott.jpg,"Naparazzi, CC BY-SA 2.0, via Wikimedia Commons",655,,,2015–2022,3,22,14,7.3,122.2,1,11.56,1/47,RHB,RFM
Ashley Noffke,All-rounder,Australia,30,All-rounders 17,BLR,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/d/d6/Ashley_Noffke_2010.jpg/330px-Ashley_Noffke_2010.jpg,"Helenabella, CC BY-SA 3.0, via Wikimedia Commons",678,,,2008,1,9,9,9.0,90.0,1,10.00,1/40,RHB,RFM
Nathan McCullum,All-rounder,New Zealand,30,All-rounders 17,,yes,,,691,,,2011,2,26,15,26.0,118.2,0,6.80,0/12,RHB,OB
Farhaan Behardien,All-rounder,South Africa,30,All-rounders 17,PUN,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/0/07/FARHAAN_BERHARDIEN_%2815681095246%29.jpg/330px-FARHAAN_BERHARDIEN_%2815681095246%29.jpg,"NAPARAZZI, CC BY-SA 2.0, via Wikimedia Commons",727,,,2016,3,14,9*,7.0,107.7,,,,RHB,RM
Wiaan Mulder,All-rounder,South Africa,30,All-rounders 17,HYD,yes,,,757,288,2025: 1 match · 9 runs at SR 81.8 · 0 wkts at econ 16.00,2025,1,9,9,9.0,81.8,0,16.00,0/16,RHB,RM
Akila Dananjaya,All-rounder,Sri Lanka,30,All-rounders 17,MUM,yes,,,766,,,2018,1,4,4*,,80.0,0,11.75,0/47,LHB,OB
Nuwan Thushara,Bowler,Sri Lanka,40,Bowlers 17,BLR,yes,,,453,170,2024–2025: 8 matches · 9 wkts at econ 9.43,2024–2025,8,,,,,9,9.43,3/28,RHB,RMF
Beuran Hendricks,Bowler,South Africa,40,Bowlers 17,PUN,yes,,,454,,,2014–2015,7,1,1*,1.0,33.3,9,9.40,3/36,LHB,LFM
Mayank Yadav,Bowler,India,40,Bowlers 17,LKO,yes,,,456,172,2024–2026: 10 matches · 9 wkts at econ 10.15,2024–2026,10,5,5,5.0,100.0,9,10.15,3/14,RHB,RF
Sandeep Warrier,Bowler,India,40,Bowlers 17,GUJ,yes,,,461,207,2024: 5 matches · 6 wkts at econ 10.82,2019–2024,10,,,,,8,9.04,3/15,RHB,RMF
Mohammad Asif,Bowler,Pakistan,40,Bowlers 17,DEL,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/9/92/Mohammad_Asif.jpg/330px-Mohammad_Asif.jpg,"Ngb at English Wikipedia, CC BY-SA 3.0, via Wikimedia Commons",463,,,2008,8,3,3,1.5,50.0,8,9.25,2/19,LHB,
Billy Stanlake,Bowler,Australia,40,Bowlers 17,HYD,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/5/5d/2018.02.03.19.47.57-Billy_Stanlake_%2840429028151%29.jpg/330px-2018.02.03.19.47.57-Billy_Stanlake_%2840429028151%29.jpg,"www.davidmolloyphotography.com from Sydney, Australia, CC BY 2.0, via Wikimedia Commons",468,,,2017–2018,6,5,5*,,250.0,7,8.33,2/21,LHB,RF
Xavier Bartlett,Bowler,Australia,40,Bowlers 17,PUN,yes,,,470,179,2025–2026: 13 matches · 7 wkts at econ 11.13,2025–2026,13,40,18*,20.0,142.9,7,11.13,2/9,RHB,RFM
Adam Milne,Bowler,New Zealand,40,Bowlers 17,RAJ,yes,,,476,296,2026: 1 match · 0 wkts at econ 12.30,2016–2026,11,25,15,6.2,80.6,7,9.73,2/21,RHB,RF
Mitchell Owen,All-rounder,Australia,30,All-rounders 18,PUN,yes,,,793,310,2025: 1 match · 0 runs at SR 0.0,2025,1,0,0,0.0,0.0,,,,RHB,RM
Jacob Duffy,Bowler,New Zealand,40,Bowlers 18,BLR,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/f/f2/Jacob_Duffy.jpg/330px-Jacob_Duffy.jpg,"JaumeBG, CC BY-SA 4.0, via Wikimedia Commons",479,184,2026: 6 matches · 9 wkts at econ 10.96,2026,6,,,,,9,10.96,3/22,RHB,RFM
Harry Gurney,Bowler,England,40,Bowlers 18,KOL,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/7/78/3_03_Harry_Gurney.jpg/330px-3_03_Harry_Gurney.jpg,"Dave Morton, Public domain, via Wikimedia Commons",480,,,2019,8,1,1*,,20.0,7,8.81,2/25,RHB,LFM
Sudeep Tyagi,Bowler,India,40,Bowlers 18,CHE,yes,,,488,,,2009–2010,14,3,3*,3.0,75.0,6,8.47,2/18,RHB,RFM
Fidel Edwards,Bowler,West Indies,40,Bowlers 18,,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/b/b5/Fidel_Edwards_%281%29.jpg/330px-Fidel_Edwards_%281%29.jpg,"NAPARAZZI, CC BY-SA 2.0, via Wikimedia Commons",490,,,2009,6,4,3*,4.0,80.0,5,6.60,2/27,RHB,RF
Jerome Taylor,Bowler,West Indies,40,Bowlers 18,,yes,https://upload.wikimedia.org/wikipedia/commons/3/3e/Jerome_Taylor_%281%29.jpg,"BIFF Cricket TV, CC BY 3.0, via Wikimedia Commons",495,,,2011,5,3,2,3.0,100.0,6,8.05,3/30,RHB,RF
Spencer Johnson,Bowler,Australia,40,Bowlers 18,CHE,yes,,,496,190,2024–2026: 12 matches · 7 wkts at econ 10.33,2024–2026,12,8,5*,8.0,66.7,7,10.33,2/25,LHB,LF
Hardus Viljoen,Bowler,South Africa,40,Bowlers 18,PUN,yes,,,500,,,2019,6,3,2*,1.5,42.9,7,9.65,2/39,RHB,RF
Nuwan Kulasekara,Bowler,Sri Lanka,30,Bowlers 18,CHE,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/6/61/Nuwan_Kulasekara.jpg/330px-Nuwan_Kulasekara.jpg,"paddynapper, CC BY-SA 2.0, via Wikimedia Commons",502,,,2011–2012,5,5,5*,,166.7,5,7.06,2/10,RHB,RFM
Sheldon Cottrell,Bowler,West Indies,30,Bowlers 19,PUN,yes,,,509,,,2020,6,0,0,0.0,0.0,6,8.80,2/17,RHB,LFM
Fazalhaq Farooqi,Bowler,Afghanistan,30,Bowlers 19,RAJ,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/2/2a/Fazalhaq_Farooqi.jpg/330px-Fazalhaq_Farooqi.jpg,"Afghanistan Cricket Board Official, CC BY 3.0, via Wikimedia Commons",517,285,2025: 5 matches · 0 wkts at econ 12.35,2022–2025,12,5,2*,,33.3,6,10.32,2/32,RHB,LF
Shoaib Akhtar,Bowler,Pakistan,30,Bowlers 19,KOL,yes,https://upload.wikimedia.org/wikipedia/commons/2/28/Shoaib_Akhtar_cropped.jpg,"Geoff_lawson_&_Shoaib_Akhtar.jpg: Imran IQBAL from Sialkot, Pakistan derivative , CC BY-SA 2.0, via Wikimedia Commons",525,,,2008,3,2,2,2.0,28.6,5,7.71,4/11,RHB,RF
Oshane Thomas,Bowler,West Indies,30,Bowlers 19,RAJ,yes,,,527,,,2019,4,,,,,5,7.90,2/6,LHB,RF
Ashok Sharma,Bowler,India,30,Bowlers 19,GUJ,yes,,,541,206,2026: 6 matches · 6 wkts at econ 10.86,2026,6,1,1*,,25.0,6,10.86,2/32,,
Marchant de Lange,Bowler,South Africa,30,Bowlers 19,MUM,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/c/c6/MARCHANT_DE_LANGE_%2815706712732%29.jpg/330px-MARCHANT_DE_LANGE_%2815706712732%29.jpg,"NAPARAZZI, CC BY-SA 2.0, via Wikimedia Commons",549,,,2012–2015,5,1,1,1.0,50.0,5,9.39,3/34,RHB,RF
Will O'Rourke,Bowler,New Zealand,30,Bowlers 19,LKO,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/7/74/2_14_Will_O%27Rourke_mugshot.jpg/330px-2_14_Will_O%27Rourke_mugshot.jpg,"Dave Morton, Public domain, via Wikimedia Commons",550,210,2025: 3 matches · 6 wkts at econ 12.77,2025,3,,,,,6,12.77,3/27,RHB,RF
Reece Topley,Bowler,England,30,Bowlers 19,MUM,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/c/c4/Reece_Topley.png/330px-Reece_Topley.png,"Kyle Andrews, CC BY-SA 4.0, via Wikimedia Commons",562,218,2024–2025: 5 matches · 4 wkts at econ 11.56,2023–2025,6,3,3*,,50.0,5,11.10,2/27,RHB,LFM
Shane Harwood,Bowler,Australia,30,Bowlers 20,RAJ,yes,,,573,,,2009,3,9,6*,,64.3,3,7.30,2/25,RHB,RFM
Matt Henry,Bowler,New Zealand,30,Bowlers 20,CHE,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/c/cf/Matt_Henry_%28second_photo%29.jpg/330px-Matt_Henry_%28second_photo%29.jpg,"JaumeBG, CC BY-SA 4.0, via Wikimedia Commons",577,224,2024–2026: 7 matches · 3 wkts at econ 10.91,2017–2026,9,7,5,3.5,70.0,4,11.52,2/54,RHB,RFM
Blessing Muzarabani,Bowler,Zimbabwe,30,Bowlers 20,KOL,yes,,,586,220,2026: 2 matches · 4 wkts at econ 10.71,2026,2,,,,,4,10.71,4/41,RHB,RFM
Tabraiz Shamsi,Bowler,South Africa,30,Bowlers 20,RAJ,yes,,,589,,,2016–2021,5,2,2*,,50.0,3,9.05,1/21,RHB,LWS
Jhye Richardson,Bowler,Australia,30,Bowlers 20,DEL,yes,,,595,297,2024: 1 match · 0 wkts at econ 10.00,2021–2024,4,17,15,5.7,65.4,3,10.47,2/41,RHB,RF
Adil Rashid,Bowler,England,30,Bowlers 20,HYD,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/5/5a/Adil_Rashid_sharp.jpg/330px-Adil_Rashid_sharp.jpg,"Harrias, CC BY-SA 3.0, via Wikimedia Commons",603,,,2021–2023,3,22,18,11.0,137.5,2,9.10,2/23,RHB,LB
Keshav Maharaj,Bowler,South Africa,30,Bowlers 20,RAJ,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/f/fa/New_face_6-_Keshav_Maharaj.jpg/330px-New_face_6-_Keshav_Maharaj.jpg,"Dave Morton, Public domain, via Wikimedia Commons",608,226,2024: 2 matches · 2 wkts at econ 6.50,2024,2,1,1,1.0,50.0,2,6.50,2/23,RHB,SLA
Nuwan Zoysa,Bowler,Sri Lanka,30,Bowlers 20,,yes,,,621,,,2008,3,11,10*,11.0,122.2,2,9.00,1/30,LHB,LFM
Kyle Abbott,Bowler,South Africa,30,Bowlers 21,PUN,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/4/4a/KYLE_ABBOTT_%2815085178894%29.jpg/330px-KYLE_ABBOTT_%2815085178894%29.jpg,"NAPARAZZI, CC BY-SA 2.0, via Wikimedia Commons",623,,,2016,5,13,12*,13.0,162.5,2,11.06,1/38,RHB,RFM
Krishmar Santokie,Bowler,West Indies,30,Bowlers 21,MUM,yes,,,624,,,2014,2,,,,,3,11.25,2/50,,
Scott Boland,Bowler,Australia,30,Bowlers 21,,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/c/c9/Scott_boland_fielder_%28cropped%29.jpg/330px-Scott_boland_fielder_%28cropped%29.jpg,"Neb, CC BY-SA 4.0, via Wikimedia Commons",627,,,2016,2,,,,,2,7.71,2/31,RHB,RFM
Kwena Maphaka,Bowler,South Africa,30,Bowlers 21,RAJ,yes,,,631,235,2024–2025: 4 matches · 2 wkts at econ 13.00,2024–2025,4,8,8*,,400.0,2,13.00,1/23,LHB,LF
Richard Gleeson,Bowler,England,30,Bowlers 21,MUM,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/3/30/Richard_Gleeson.jpg/330px-Richard_Gleeson.jpg,"Charltonkyle, CC BY-SA 4.0, via Wikimedia Commons",641,238,2024–2025: 3 matches · 2 wkts at econ 9.71,2024–2025,3,2,2*,,100.0,2,9.71,1/30,RHB,RFM
David Payne,Bowler,England,30,Bowlers 21,HYD,yes,,,648,242,2026: 2 matches · 2 wkts at econ 14.00,2026,2,6,6*,,120.0,2,14.00,2/35,RHB,LFM
Tyron Henderson,Bowler,South Africa,30,Bowlers 21,RAJ,yes,,,656,,,2009,2,11,11,5.5,68.8,1,6.67,1/30,RHB,RFM
Luke Wood,Bowler,England,30,Bowlers 21,MUM,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/2/28/2_16_Luke_Wood_sequence_%28cropped%29.jpg/330px-2_16_Luke_Wood_sequence_%28cropped%29.jpg,"Dave Morton, Public domain, via Wikimedia Commons",667,249,2024: 2 matches · 1 wkt at econ 15.50,2024,2,9,9*,,300.0,1,15.50,1/68,LHB,LFM
Clint McKay,Bowler,Australia,30,Bowlers 22,MUM,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/d/d1/Clint_McKay.jpg/330px-Clint_McKay.jpg,"Naparazzi, CC BY-SA 2.0, via Wikimedia Commons",668,,,2012,2,8,8,8.0,53.3,1,8.57,1/36,RHB,RFM
Sisanda Magala,Bowler,South Africa,30,Bowlers 22,CHE,yes,,,676,,,2023,2,,,,,1,8.50,1/37,RHB,RFM
Gurinder Sandhu,Bowler,Australia,30,Bowlers 22,DEL,yes,,,683,,,2015,3,,,,,1,10.25,1/33,LHB,RFM
Dilshan Madushanka,Bowler,Sri Lanka,30,Bowlers 22,HYD,yes,,,685,255,2026: 1 match · 1 wkt at econ 9.00,2026,1,,,,,1,9.00,1/36,RHB,LFM
Auqib Nabi,Bowler,India,30,Bowlers 22,DEL,yes,,,688,257,2026: 5 matches · 0 wkts at econ 11.46,2026,5,14,10*,14.0,350.0,0,11.46,0/17,RHB,RM
Lizaad Williams,Bowler,South Africa,30,Bowlers 22,DEL,yes,,,694,260,2024: 2 matches · 1 wkt at econ 12.00,2024,2,1,1*,,50.0,1,12.00,1/38,LHB,RMF
Brett Geeves,Bowler,Australia,30,Bowlers 22,DEL,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/b/b0/Brett_Geeves.jpg/330px-Brett_Geeves.jpg,"paddynapper, CC BY-SA 2.0, via Wikimedia Commons",696,,,2008,2,,,,,1,11.38,1/50,RHB,RFM
André Nel,Bowler,South Africa,30,Bowlers 22,MUM,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/d/de/Andre_Nel_Bfdefence.jpg/330px-Andre_Nel_Bfdefence.jpg,"The original uploader was Hamedog at English Wikipedia., CC BY-SA 3.0, via Wikimedia Commons",697,,,2008,1,,,,,1,10.33,1/31,RHB,RFM
Ben Dwarshuis,Bowler,Australia,30,Bowlers 23,PUN,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/b/be/20261111_Dwarshuis.jpg/330px-20261111_Dwarshuis.jpg,"QWisps, CC BY-SA 4.0, via Wikimedia Commons",708,272,2026: 1 match · 1 wkt at econ 12.75,2026,1,,,,,1,12.75,1/51,LHB,LFM
Kemar Roach,Bowler,West Indies,30,Bowlers 23,,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/b/b1/Kemar_Roach_%28cropped%29.jpg/330px-Kemar_Roach_%28cropped%29.jpg,"paddynapper, CC BY-SA 2.0, via Wikimedia Commons",743,,,2010,2,10,10,10.0,111.1,0,10.00,0/32,RHB,RFM
Mashrafe Mortaza,Bowler,Bangladesh,30,Bowlers 23,KOL,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/d/db/Mashrafe_2016_%285%29.jpg/330px-Mashrafe_2016_%285%29.jpg,"Ahmed Salahuddin BD, CC BY-SA 4.0, via Wikimedia Commons",771,,,2009,1,2,2*,,100.0,0,14.50,0/58,RHB,RF
Junior Dala,Bowler,South Africa,30,Bowlers 23,DEL,yes,,,781,,,2018,1,,,,,0,11.33,0/34,RHB,RM
Shamar Joseph,Bowler,West Indies,30,Bowlers 23,LKO,yes,,,790,307,2024: 1 match · 0 wkts at econ 11.75,2024,1,,,,,0,11.75,0/47,LHB,RF
Abdur Razzak,Bowler,Bangladesh,30,Bowlers 23,BLR,yes,https://upload.wikimedia.org/wikipedia/commons/thumb/a/a5/Adbur_Razzak_bowling_2010.jpg/330px-Adbur_Razzak_bowling_2010.jpg,"Nev1, CC BY-SA 3.0, via Wikimedia Commons",798,,,2008,1,0,0*,,0.0,0,14.50,0/29,LHB,SLA
Ray Price,Bowler,Zimbabwe,30,Bowlers 23,MUM,yes,,,805,,,2011,1,,,,,0,11.00,0/33,RHB,SLA`;
