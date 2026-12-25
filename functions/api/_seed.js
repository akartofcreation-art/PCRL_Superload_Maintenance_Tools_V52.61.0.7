/* First start only: tools list + users. After that, change everything in Control Room
   (TOOL OPTIONS = tools, USERS = people). */
export const SEED_TOOLS = { tools: [
 {
  "name": "Address Search V52.0.7",
  "file": "Address_Search_V52.0.7.xlsm",
  "was": ["List_Search_1_V52.0.7.xlsm", "Address_Search_1_V52.0.7.xlsm", "List_Search_1_V54.0.7.xlsm", "List_Search_1_V73.0.7.xlsm"],
  "wasName": [],
  "force": true,
  "status": "live",
  "lock": "24H",
  "icon": "",
  "tags": "",
  "desc": "MPIN and TIN in, every address out.",
  "add": true
 },
 {
  "name": "Reinstated C&S V53.0.7",
  "file": "Reinstated_CS_V53.0.7.xlsm",
  "was": ["Quick_Search_2_V53.0.7.xlsm", "Quick_Search_2_V54.0.7.xlsm", "Quick_Search_2_V74.0.7.xlsm"],
  "wasName": [],
  "force": true,
  "status": "live",
  "lock": "24H",
  "icon": "",
  "tags": "",
  "desc": "MPIN and TIN in, every LOB out.",
  "add": true
 },
 {
  "name": "BSAR UHN Load V54.0.7",
  "file": "BSAR_UHN_Load_V54.0.7.xlsm",
  "was": ["Quick_Search_3_V54.0.7.xlsm", "Quick_Search_3_V75.0.7.xlsm"],
  "wasName": [],
  "force": true,
  "status": "live",
  "lock": "24H",
  "icon": "",
  "tags": "",
  "desc": "Extract and load BSAR and UHN.",
  "add": true
 },
 {
  "name": "EMP ID and DBA Name Change V55.0.7",
  "file": "EMP_ID_DBA_V55.0.7.xlsm",
  "was": ["List_Search_4_V55.0.7.xlsm", "List_Search_4_V54.0.7.xlsm", "List_Search_4_V76.0.7.xlsm"],
  "wasName": [],
  "force": true,
  "status": "live",
  "lock": "24H",
  "icon": "",
  "tags": "",
  "desc": "E&I and M&R EMP ID, DBA name add and remove.",
  "add": true
 },
 {
  "name": "Quick Search 5 V56.0.7",
  "file": "Quick_Search_5_V56.0.7.xlsm",
  "was": ["Quick_Search_5_V54.0.7.xlsm", "Quick_Search_5_V77.0.7.xlsm"],
  "wasName": ["Quick Search 5 V54.0.7", "Quick Search 5 V77.0.7"],
  "status": "live",
  "lock": "24H",
  "icon": "",
  "tags": "",
  "desc": "Every address on its own card.",
  "add": true
 },
 {
  "name": "List Search 6 V57.0.7",
  "file": "List_Search_6_V57.0.7.xlsm",
  "was": ["List_Search_6_V54.0.7.xlsm", "List_Search_6_V78.0.7.xlsm"],
  "wasName": ["List Search 6 V54.0.7", "List Search 6 V78.0.7"],
  "status": "live",
  "lock": "24H",
  "icon": "",
  "tags": "",
  "desc": "Big crystal buttons and live counts on the left.",
  "add": true
 },
 {
  "name": "Quick Search 7 V58.0.7",
  "file": "Quick_Search_7_V58.0.7.xlsm",
  "was": ["Quick_Search_7_V54.0.7.xlsm", "Quick_Search_7_V79.0.7.xlsm"],
  "wasName": ["Quick Search 7 V54.0.7", "Quick Search 7 V79.0.7"],
  "status": "live",
  "lock": "24H",
  "icon": "",
  "tags": "",
  "desc": "One box, results under each city.",
  "add": true
 },
 {
  "name": "List Search 8 V59.0.7",
  "file": "List_Search_8_V59.0.7.xlsm",
  "was": ["List_Search_8_V54.0.7.xlsm", "List_Search_8_V80.0.7.xlsm"],
  "wasName": ["List Search 8 V54.0.7", "List Search 8 V80.0.7"],
  "status": "live",
  "lock": "24H",
  "icon": "",
  "tags": "",
  "desc": "Three steps: paste, search, check.",
  "add": true
 },
 {
  "name": "Quick Search 9 V60.0.7",
  "file": "Quick_Search_9_V60.0.7.xlsm",
  "was": ["Quick_Search_9_V54.0.7.xlsm", "Quick_Search_9_V81.0.7.xlsm"],
  "wasName": ["Quick Search 9 V54.0.7", "Quick Search 9 V81.0.7"],
  "status": "live",
  "lock": "24H",
  "icon": "",
  "tags": "",
  "desc": "Map on the right, list on the left.",
  "add": true
 },
 {
  "name": "List Search 10 V61.0.7",
  "file": "List_Search_10_V61.0.7.xlsm",
  "was": ["List_Search_10_V54.0.7.xlsm", "List_Search_10_V82.0.7.xlsm"],
  "wasName": ["List Search 10 V54.0.7", "List Search 10 V82.0.7"],
  "status": "live",
  "lock": "24H",
  "icon": "",
  "tags": "",
  "desc": "Buttons on the right, rows to check first.",
  "add": true
 }
] };

export const SEED_VER = 'as54-3';
/* other teams: taken off once if they were already loaded */
export const SEED_REMOVE = ["djc", "rkb", "km78", "prachana", "ppatil31", "nsc", "dnaraya5", "ps66", "cdm", "sbh1", "rraghav8", "apyati", "ag15", "skum1543", "ps128", "vr64", "hv5", "ksb1", "snagapp1", "shariva2", "ahp", "bpavith1", "skarth33", "hballwa", "vp46", "a1056", "smamatha", "cjk", "akuma427", "se31", "md4", "ngr1", "ds3", "schand72", "bt8", "pn29", "lc9", "sm206", "rms6", "s15", "dkuma148", "dnanjapp", "ms17", "lpradhan", "pvanith2", "bsanabam", "npongene", "pkuma279", "rs72", "rsiddara", "gr23", "jhentinl", "ps119", "odivya", "ymehra1", "szabiul", "vprachet", "bpavan1", "scharan3", "ppapolu1", "hmanchal", "sms9", "jdatta1", "yn5", "klal10", "b107", "stomar9", "srawat8", "syadav75", "skumar31"];
/* PCRL Superload team: one line = one person. role: Employee / SME / Manager / Admin.
   After adding people here change SEED_VER above (as54-4, as54-5 ...) so the live link takes them. */
export const SEED_USERS = { users: [
  {"msid": "aranja14", "name": "AKSHAY", "id": "001328467", "pcname": "", "role": "Admin", "active": true},
  {"msid": "srenukar", "name": "SHRUTHI RENUKARADHYA", "id": "0000967087", "pcname": "LHTU05CG2122TDC", "op": "SH4", "pr": "CSP Sheet maintenance", "ml": "shruthi.renukaradhya@optum.com", "role": "Employee", "active": true},
  {"msid": "dkuma332", "name": "KRISHNA KUMAR DESAI", "id": "0001511002", "pcname": "LHTU05CG2303236", "op": "D K", "pr": "CSP Sheet maintenance", "ml": "d.k.kumar@optum.com", "role": "Employee", "active": true},
  {"msid": "bshreen", "name": "BHAVYA SHREE N", "id": "0001954632", "pcname": "LHTU05CG2303230", "op": "K4W", "pr": "CSP Sheet maintenance", "ml": "bhavya.s@optum.com", "role": "Employee", "active": true},
  {"msid": "pbutte", "name": "PRAKASH BUTTE", "id": "0001954595", "pcname": "LHTU05CG5321MS9", "op": "PBU", "pr": "CSP Sheet maintenance", "ml": "prakash.butte@optum.com", "role": "Employee", "active": true},
  {"msid": "ar43", "name": "ANUSHREE R", "id": "0001954752", "pcname": "LHTU05CG230323J", "op": "ARN", "pr": "CSP Sheet maintenance", "ml": "anushree.r@optum.com", "role": "Employee", "active": true},
  {"msid": "kkuma243", "name": "KIRAN KUMAR S", "id": "0001267099", "pcname": "LHTU05CG5331DJW", "op": "KK9", "pr": "CSP Sheet maintenance", "ml": "kiran.kumar.s@optum.com", "role": "Employee", "active": true},
  {"msid": "kkr2", "name": "KAVYA K R", "id": "0002134151", "pcname": "LHTU05CG2122RMW", "op": "KKR", "pr": "BSAR/UHN Bulk Load", "ml": "kavya_kr@optum.com", "role": "Employee", "active": true},
  {"msid": "sat1", "name": "SHWETHA A T", "id": "0001462933", "pcname": "LHTU05CG5331DLL", "op": "UNA", "pr": "BSAR/UHN Bulk Load", "ml": "shwetha.at@optum.com", "role": "Employee", "active": true},
  {"msid": "dgirish", "name": "GIRISH D", "id": "0900056580", "pcname": "LHTU05CG51935LL", "op": "DGI", "pr": "BSAR/UHN Bulk Load", "ml": "d_girish@optum.com", "role": "Employee", "active": true},
  {"msid": "mpratap2", "name": "MANJUSHA PRATAP", "id": "0001593154", "pcname": "LHTU05CG62577YM", "op": "FL#", "pr": "BSAR/UHN Bulk Load", "ml": "manjusha_pratap@optum.com", "role": "Employee", "active": true},
  {"msid": "cravi2", "name": "CHETHAN HONNAL GR", "id": "0001267446", "pcname": "LHTU05CG5321M44", "op": "CR8", "pr": "BSAR/UHN Bulk Load", "ml": "chethan.ravi@optum.com", "role": "Employee", "active": true},
  {"msid": "gkoti", "name": "GEETA R KOTI", "id": "0001462897", "pcname": "LHTU05CG5331DS9", "op": "WAO", "pr": "BSAR/UHN Bulk Load", "ml": "geeta_koti@optum.com", "role": "Employee", "active": true},
  {"msid": "ls23", "name": "LIKHITHA S", "id": "0002187966", "pcname": "LHTU05CG2122TXT", "op": "6ZU", "pr": "BSAR/UHN Bulk Load", "ml": "likhitha.shankaranarayana@optum.com", "role": "Employee", "active": true},
  {"msid": "amujeeb", "name": "ABDUL VASEEM", "id": "0000791158", "pcname": "LHTU05CG5331D94", "op": "TZ7", "pr": "BSAR/UHN Bulk Load", "ml": "abdul.vaseem@optum.com", "role": "Employee", "active": true},
  {"msid": "smustak", "name": "SYED MUSTAK", "id": "0001472943", "pcname": "LHTU05CG5331DR0", "op": "SMU", "pr": "BSAR/UHN Bulk Load", "ml": "syed.mustak@optum.com", "role": "Employee", "active": true},
  {"msid": "jjayar5", "name": "JEETHESH JAYARAMAIAH", "id": "0000812117", "pcname": "LHTU05CG5321MJS", "op": "JJ9", "pr": "BSAR/UHN Bulk Load", "ml": "jeethesh.jayaramaiah@optum.com", "role": "Employee", "active": true},
  {"msid": "skj2", "name": "SHALINI K J", "id": "0002103260", "pcname": "LHTU05CG2122SFQ", "op": "SKJ", "pr": "BSAR/UHN Bulk Load", "ml": "shalini.kj@optum.com", "role": "Employee", "active": true},
  {"msid": "sbalaj10", "name": "BALAJI S", "id": "0001954631", "pcname": "LHTU05CG5321MKC", "op": "SBA", "pr": "BSAR/UHN Bulk Load", "ml": "balaji.s@optum.com", "role": "Employee", "active": true},
  {"msid": "ljanardh", "name": "LIKITH SULLYKODI JANARDHANA", "id": "0002257298", "pcname": "LHTU05CG5331DKC", "op": "KYM", "pr": "BSAR/UHN Bulk Load", "ml": "likith.janardhana@optum.com", "role": "Employee", "active": true},
  {"msid": "ak94", "name": "ANJALI K", "id": "0002134172", "pcname": "LHTU05CG5321MKG", "op": "1X8", "pr": "BSAR/UHN Bulk Load", "ml": "anjali.-.k@optum.com", "role": "Employee", "active": true},
  {"msid": "tprasa34", "name": "TIWARI TEJA PRASAD", "id": "0002261654", "pcname": "LHTU05CG4200SM2", "op": "OV0", "pr": "BSAR/UHN Bulk Load", "ml": "tiwari.prasad@optum.com", "role": "Employee", "active": true},
  {"msid": "shk1", "name": "SRI RANGA ARUN H K", "id": "0001182991", "pcname": "LHTU05CG2303237", "op": "SHK", "pr": "BSAR/UHN Bulk Load", "ml": "sriranga.arunhk@optum.com", "role": "Employee", "active": true},
  {"msid": "st1013", "name": "SURESH T", "id": "0001038395", "pcname": "LHTU05CG5331DHY", "op": "033", "pr": "BSAR/UHN Bulk Load", "ml": "t.suresh@optum.com", "role": "SME", "active": true},
  {"msid": "0001345231", "name": "DIVYA V", "id": "0001345231", "pcname": "LHTU05CG230322N", "op": "DV3", "pr": "BSAR/UHN Bulk Load", "ml": "divya.v1@optum.com", "role": "SME", "active": true},
  {"msid": "esushmit", "name": "ELIZA SUSHMITHA", "id": "0001484336", "pcname": "LHTU05CG5321MH1", "op": "7GF", "pr": "BSAR/UHN Bulk Load", "ml": "eliza.sushmitha@optum.com", "role": "Employee", "active": true},
  {"msid": "0001252723", "name": "SANDEEP RAMAKRISHNAREDDY", "id": "0001252723", "pcname": "LHTU05CG2122TDH", "op": "RS9", "pr": "BSAR/UHN Bulk Load", "ml": "sandeep.ramakrishnareddy@optum.com", "role": "Employee", "active": true},
  {"msid": "ssheash", "name": "SANKETH M S", "id": "0000791043", "pcname": "LHTU05CG2122NJN", "op": "R1J", "pr": "BSAR/UHN Bulk Load", "ml": "sanketh.sheashadri@optum.com", "role": "Manager", "active": true}
] };
