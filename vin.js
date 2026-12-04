// Dekoder VIN działający offline (bez internetu, bez kosztów).
// Z numeru VIN odczytuje: producenta (WMI, znaki 1–3), kraj wg WMI, rok modelowy (znak 10)
// oraz sprawdza cyfrę kontrolną (znak 9). Model, silnik i wersji VIN nie koduje w sposób jednolity,
// więc tych danych dekoder nie podaje.
(function(){
// Producenci – najpierw szukane są prefiksy 3-znakowe, potem 2-znakowe.
const WMI={
 // Niemcy
 WVW:'Volkswagen',WVG:'Volkswagen (SUV)',WV1:'Volkswagen Samochody Dostawcze',WV2:'Volkswagen Samochody Dostawcze',WV3:'Volkswagen (ciężarowe)',
 WAU:'Audi',WA1:'Audi (SUV)',WUA:'Audi Sport',TRU:'Audi (Węgry)',
 WBA:'BMW',WBS:'BMW M',WBY:'BMW i',WBX:'BMW (SUV)',WB1:'BMW Motorrad',WMW:'MINI',
 WDB:'Mercedes-Benz',WDD:'Mercedes-Benz',WDC:'Mercedes-Benz (SUV)',WDF:'Mercedes-Benz (dostawcze)',WD3:'Mercedes-Benz (dostawcze)',WD4:'Mercedes-Benz (dostawcze)',
 W1K:'Mercedes-Benz',W1N:'Mercedes-Benz (SUV)',W1V:'Mercedes-Benz (dostawcze)',W1W:'Mercedes-Benz (dostawcze)',W1T:'Mercedes-Benz (ciężarowe)',WMX:'Mercedes-AMG',WME:'smart',
 WP0:'Porsche',WP1:'Porsche (SUV)',W0L:'Opel',W0V:'Opel',WF0:'Ford (Niemcy)',WMA:'MAN',WKK:'Setra / Kässbohrer',
 // Francja, Hiszpania, Rumunia
 VF1:'Renault',VF2:'Renault',VF6:'Renault Trucks',VF3:'Peugeot',VR3:'Peugeot',VF7:'Citroën',VR7:'Citroën',VR1:'DS Automobiles',
 VF8:'Matra',VNK:'Toyota (Francja)',VNV:'Nissan (Francja)',UU1:'Dacia',UU2:'Dacia',VSS:'SEAT / Cupra',VS6:'Ford (Hiszpania)',VSK:'Nissan (Hiszpania)',VWV:'Volkswagen (Hiszpania)',VS7:'Citroën (Hiszpania)',VSX:'Opel (Hiszpania)',
 // Włochy
 ZFA:'Fiat',ZFC:'Fiat Professional',ZAR:'Alfa Romeo',ZLA:'Lancia',ZFF:'Ferrari',ZAM:'Maserati',ZHW:'Lamborghini',ZCF:'Iveco',ZAC:'Jeep / Fiat (Melfi)',ZDM:'Ducati',
 // Czechy, Słowacja, Węgry, Polska, Turcja
 TMB:'Škoda',TMP:'Škoda',TMA:'Hyundai (Czechy)',TMK:'Karosa / Iveco Bus',U5Y:'Kia (Słowacja)',TSM:'Suzuki (Węgry)',SUP:'FSO / Daewoo-FSO',SUF:'Fiat Auto Poland',SUL:'FSC Lublin',SUU:'Solaris',
 NMT:'Toyota (Turcja)',NLH:'Hyundai (Turcja)',NM0:'Ford (Turcja)',NM4:'Tofaş / Fiat (Turcja)',NMA:'MAN (Turcja)',
 // Wielka Brytania
 SAJ:'Jaguar',SAL:'Land Rover',SAD:'Jaguar (SUV)',SAR:'Rover',SCC:'Lotus',SCF:'Aston Martin',SCB:'Bentley',SCA:'Rolls-Royce',SFD:'Alexander Dennis',SHH:'Honda (UK)',SHS:'Honda (UK)',SJN:'Nissan (UK)',SB1:'Toyota (UK)',SAT:'Triumph',
 // Skandynawia, Benelux
 YV1:'Volvo',YV4:'Volvo (SUV)',YV2:'Volvo Trucks',YV3:'Volvo Buses',YS3:'Saab',YS2:'Scania',YK1:'Saab-Valmet',XLR:'DAF',XL9:'Spyker',YAR:'Toyota (Belgia)',
 // Japonia
 JTH:'Lexus',JTJ:'Lexus',JHM:'Honda',JHL:'Honda (SUV)',JH2:'Honda (motocykle)',JMZ:'Mazda',JM1:'Mazda',JM3:'Mazda (SUV)',JN1:'Nissan',JN8:'Nissan (SUV)',JNK:'Infiniti',
 JMB:'Mitsubishi',JMY:'Mitsubishi',JA3:'Mitsubishi',JA4:'Mitsubishi',JF1:'Subaru',JF2:'Subaru',JS2:'Suzuki',JS3:'Suzuki',JSA:'Suzuki',JYA:'Yamaha',JKA:'Kawasaki',JAL:'Isuzu',JAA:'Isuzu',
 // Korea
 KMH:'Hyundai',KM8:'Hyundai (SUV)',KNA:'Kia',KNC:'Kia',KND:'Kia (SUV)',KNM:'Renault Samsung',KPT:'SsangYong / KGM',KL1:'Chevrolet / Daewoo',KLA:'Daewoo / Chevrolet',KLY:'Daewoo / Chevrolet',
 // USA, Kanada, Meksyk
 '5YJ':'Tesla','7SA':'Tesla',XP7:'Tesla (Niemcy)',LRW:'Tesla (Chiny)','1HG':'Honda (USA)','4T1':'Toyota (USA)','4T3':'Toyota (USA)','5TD':'Toyota (USA)',
 '1J4':'Jeep','1J8':'Jeep','1C4':'Chrysler / Jeep / Dodge','1C3':'Chrysler','2C3':'Chrysler (Kanada)','1D7':'Dodge / RAM','3D7':'Dodge / RAM (Meksyk)','1B3':'Dodge','2B3':'Dodge (Kanada)',
 '1FA':'Ford (USA)','1FM':'Ford (USA, SUV)','1FT':'Ford (USA, pickup)','1ZV':'Ford (USA)','3FA':'Ford (Meksyk)','1G1':'Chevrolet','1GC':'Chevrolet (ciężarowe)','1GN':'Chevrolet (SUV)','1G6':'Cadillac','1GY':'Cadillac','1GT':'GMC','1G4':'Buick',
 '5UX':'BMW (USA, SUV)','4US':'BMW (USA)','4JG':'Mercedes-Benz (USA, SUV)','55S':'Mercedes-Benz (USA)','5N1':'Nissan (USA)','3N1':'Nissan (Meksyk)','5FN':'Honda (USA)','19X':'Honda (USA)','3VW':'Volkswagen (Meksyk)','1VW':'Volkswagen (USA)','WAU':'Audi',
 '5XY':'Kia / Hyundai (USA)','5NP':'Hyundai (USA)','5NM':'Hyundai (USA)','3KP':'Kia (Meksyk)','2T1':'Toyota (Kanada)','2HG':'Honda (Kanada)','2G1':'Chevrolet (Kanada)','2FM':'Ford (Kanada)',
 // Chiny
 LSJ:'MG / SAIC',LVV:'Chery',LGX:'BYD',LC0:'BYD',LB3:'Geely',LYV:'Volvo (Chiny)',LPS:'Polestar',LBV:'BMW (Chiny)',LFV:'FAW-Volkswagen',LSV:'SAIC-Volkswagen',LDC:'Dongfeng',LZW:'SAIC-GM-Wuling',LUR:'Chery / Omoda',LNB:'BAIC',
 // inne
 MA3:'Suzuki (Indie)',MAL:'Hyundai (Indie)',MAJ:'Ford (Indie)',MR0:'Toyota (Tajlandia)',MMB:'Mitsubishi (Tajlandia)',MNT:'Nissan (Tajlandia)',MPA:'Isuzu (Tajlandia)',
 '9BW':'Volkswagen (Brazylia)','9BG':'Chevrolet (Brazylia)','93H':'Honda (Brazylia)',VR8:'Opel / Vauxhall (PSA)',ADD:'Mercedes-Benz (RPA)',AHT:'Toyota (RPA)'
};
const WMI2={JT:'Toyota',WD:'Mercedes-Benz',WB:'BMW',WV:'Volkswagen',WA:'Audi',W0:'Opel',VF:'producent francuski',ZF:'Fiat',TM:'producent czeski',KM:'Hyundai',KN:'Kia',JN:'Nissan',JM:'Mazda',JH:'Honda',JS:'Suzuki',YV:'Volvo',SA:'producent brytyjski',
 '1G':'General Motors','2G':'General Motors (Kanada)','1F':'Ford (USA)','1C':'Chrysler / Stellantis','1J':'Jeep','5Y':'Tesla',LS:'SAIC',LF:'FAW'};

// kraj wg pierwszych dwóch znaków (ISO 3779)
const AZ='ABCDEFGHJKLMNPRSTUVWXYZ1234567890';
function inR(c,a,b){const i=AZ.indexOf(c);return i>=AZ.indexOf(a)&&i<=AZ.indexOf(b)}
function country(v){const a=v[0],b=v[1];
 const R=(f,t,n)=>inR(b,f,t)?n:null;
 switch(a){
  case 'A':return R('A','H','RPA')||'Afryka';
  case 'B':case 'C':case 'D':case 'E':case 'F':case 'G':case 'H':return 'Afryka';
  case 'J':return 'Japonia';
  case 'K':return R('L','R','Korea Płd.')||R('5','0','Izrael')||'Azja';
  case 'L':return 'Chiny';
  case 'M':return R('A','E','Indie')||R('F','K','Indonezja')||R('L','R','Tajlandia')||R('S','0','Mjanma')||'Azja';
  case 'N':return R('L','R','Turcja')||'Azja';
  case 'P':return 'Azja (Filipiny / Malezja)';
  case 'R':return R('F','K','Tajwan')||'Azja';
  case 'S':return R('A','M','Wielka Brytania')||R('N','T','Niemcy')||R('U','Z','Polska')||R('1','4','Łotwa')||'Europa';
  case 'T':return R('A','H','Szwajcaria')||R('J','P','Czechy')||R('R','V','Węgry')||R('W','1','Portugalia')||'Europa';
  case 'U':return R('H','M','Dania')||R('N','T','Irlandia')||R('U','Z','Rumunia')||R('5','7','Słowacja')||'Europa';
  case 'V':return R('A','E','Austria')||R('F','R','Francja')||R('S','W','Hiszpania')||R('X','2','Serbia')||R('3','5','Chorwacja')||R('6','0','Estonia')||'Europa';
  case 'W':return 'Niemcy';
  case 'X':return R('A','E','Bułgaria')||R('F','K','Grecja')||R('L','R','Holandia')||R('S','W','Rosja')||R('X','2','Luksemburg')||R('3','0','Rosja')||'Europa';
  case 'Y':return R('A','E','Belgia')||R('F','K','Finlandia')||R('L','R','Malta')||R('S','W','Szwecja')||R('X','2','Norwegia')||R('3','5','Białoruś')||R('6','0','Ukraina')||'Europa';
  case 'Z':return R('A','R','Włochy')||R('X','2','Słowenia')||R('3','5','Litwa')||'Europa';
  case '1':case '4':case '5':return 'USA';
  case '2':return 'Kanada';
  case '3':return R('A','W','Meksyk')||'Ameryka Płn.';
  case '6':return 'Australia';
  case '7':return 'Nowa Zelandia';
  case '8':return 'Ameryka Płd.';
  case '9':return R('A','E','Brazylia')||'Ameryka Płd.';
 }return ''}

const YC='ABCDEFGHJKLMNPRSTVWXY123456789';// 1980…2009, cykl 30 lat
function modelYear(v){const c=v[9];const i=YC.indexOf(c);if(i<0)return null;
 const lim=new Date().getFullYear()+1;let y=1980+i;while(y+30<=lim)y+=30;return y}

const TR={A:1,B:2,C:3,D:4,E:5,F:6,G:7,H:8,J:1,K:2,L:3,M:4,N:5,P:7,R:9,S:2,T:3,U:4,V:5,W:6,X:7,Y:8,Z:9};
const WG=[8,7,6,5,4,3,2,10,0,9,8,7,6,5,4,3,2];
function check(v){const c=v[8];if(!/[0-9X]/.test(c))return 'n/d';
 let s=0;for(let i=0;i<17;i++){const ch=v[i];s+=(/\d/.test(ch)?+ch:TR[ch])*WG[i]}
 const r=s%11;return (r===10?'X':String(r))===c?'ok':'bad'}

function decode(v){v=String(v||'').toUpperCase();if(!/^[A-HJ-NPR-Z0-9]{17}$/.test(v))return null;
 const maker=WMI[v.slice(0,3)]||WMI2[v.slice(0,2)]||'';
 const eu=/^[S-Z]/.test(v);
 let ck=check(v);if(eu&&ck==='bad')ck='n/d';// w Europie cyfra kontrolna nie jest obowiązkowa
 return {maker,country:country(v),year:modelYear(v),yearSure:!eu,check:ck,serial:v.slice(11)}}

window.VIN={decode};
})();
