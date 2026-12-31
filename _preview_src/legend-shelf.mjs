// A display collection for the review host only. Keys are editorial slugs, never merchandise IDs.
// A blank symbol means the existing shop card must be present and keep its own availability.
// Aliases are only used by local search. Do not put search text in markup, history, storage or requests.
export function legendRoster(){
  const series={
    veil:["Veil Breakers","Ruptura del velo","Ruptura do Véu","jjk jujutsu kaisen"],
    tide:["Grand Tide","Gran Marea","Grande Maré","one piece"],
    sun:["Solar Strikers","Guerreros solares","Guerreiros solares","dragon ball dbz super"],
    sky:["Skybound","Alto vuelo","Nas alturas","invincible invencible invencivel"],
    storm:["Spiral Force","Fuerza espiral","Força espiral","naruto shippuden"],
    ember:["Ember Blades","Filos de brasa","Lâminas em brasa","demon slayer kimetsu no yaiba"],
    dusk:["After Midnight","Tras la medianoche","Após a meia-noite","dandadan dan da dan"],
    night:["Nightfall","Caída de la noche","Anoitecer","solo leveling"],
    pocket:["Pocket Series","Serie de bolsillo","Série de bolso","mini"]
  };
  // Editorial order, not a sales ranking. Series membership is explicit and never guessed from a price or title.
  const rows=[
    ["infinity","veil","","","Infinity Sorcerer","Hechicero Infinito","Feiticeiro Infinito","satoru gojo infinite honored blindfold vendas gafas oculos gray grey black espiral red"],
    ["solar","sun","","","Solar Striker","Guerrero Solar","Guerreiro Solar","goku son kakarot ssj super saiyan golden fighter martial"],
    ["captain","tide","wave","blue","Straw Captain","Capitán de Paja","Capitão de Palha","monkey d luffy straw hat pirata pirate",
      "One foot on the rail, eyes on the next island.","Un pie en la borda y la vista en la siguiente isla.","Um pé na amurada e os olhos na próxima ilha."],
    ["spiral","storm","vortex","orange","Spiral Runner","Corredor Espiral","Corredor Espiral","naruto uzumaki rasengan ninja",
      "A sprint across the rooftops ends in a spiral of wind.","Una carrera por los tejados termina en un remolino de viento.","Uma corrida pelos telhados termina num redemoinho de vento."],
    ["apex","sky","","","Apex Vanguard","Vanguardia Apex","Vanguarda Apex","mark grayson indestructible caped hero capa"],
    ["three-blades","tide","trident","mint","Three Blades","Tres Espadas","Três Espadas","roronoa zoro zorro swordsman espadachin espadachim",
      "Three blades, one clean arc above the deck.","Tres espadas dibujan un solo arco sobre la cubierta.","Três espadas traçam um único arco sobre o convés."],
    ["king","veil","crown","scarlet","Cursed King","Rey Maldito","Rei Amaldiçoado","ryomen sukuna king of curses",
      "Four sharp points crown the rival who rules the ruins.","Cuatro puntas coronan al rival que domina las ruinas.","Quatro pontas coroam o rival que domina as ruínas."],
    ["summoner","veil","","","Shadow Summoner","Invocador Sombra","Invocador das Sombras","megumi fushiguro megumifushig dark uniform"],
    ["sun-blade","ember","ember","coral","Sun Blade","Filo Solar","Lâmina Solar","tanjiro kamado",
      "A bright trail follows every sweep of the blade.","Cada tajo deja una estela de luz.","Cada golpe deixa um rastro de luz."],
    ["hunter","night","dagger","violet","Shadow Hunter","Cazador de Sombras","Caçador de Sombras","sung jin woo jinwoo son gin wu",
      "A pair of blades glints just before the lights go out.","Dos hojas brillan justo antes del apagón.","Duas lâminas brilham antes de as luzes se apagarem."],
    ["rival","storm","bolt","indigo","Storm Rival","Rival del Trueno","Rival do Trovão","sasuke uchiha chidori ninja",
      "A flash of lightning answers the runner’s whirlwind.","Un relámpago responde al torbellino del corredor.","Um raio responde ao redemoinho do corredor."],
    ["commander","sky","wing","coral","Sky Commander","Comandante del Cielo","Comandante do Céu","omni man omniman nolan grayson",
      "The commander dives from the clouds, cape streaming behind.","El comandante baja en picada, con la capa al viento.","O comandante mergulha das nuvens com a capa ao vento."],
    ["silent","veil","sword","teal","Silent Hunter","Cazador Silencioso","Caçador Silencioso","toji fushiguro sorcerer killer",
      "The quietest hunter gets the first move.","El cazador más sigiloso da el primer paso.","O caçador mais silencioso faz o primeiro movimento."],
    ["instinct","sun","sun","ice","Silver Instinct","Instinto de Plata","Instinto de Prata","goku ultra instinct instinto superior silver ui",
      "A silver flash marks the moment a strike misses.","Un destello plateado marca el instante en que falla el golpe.","Um brilho prateado marca o instante em que o golpe erra."],
    ["navigator","tide","compass","orange","Navigator","Navegante","Navegante","nami navigator weather",
      "She reads a storm before the first wave hits.","Lee la tormenta antes de que llegue la primera ola.","Ela lê a tempestade antes da primeira onda."],
    ["guardian","veil","halo","ice","Wheel Guardian","Guardián del Aro","Guardião do Aro","mahoraga divine general shikigami",
      "With each turn of the wheel the guardian learns a new defense.","Con cada giro del aro aprende una nueva defensa.","A cada volta do aro o guardião aprende uma nova defesa."],
    ["flame","tide","comet","gold","Flame Captain","Capitán de Fuego","Capitão de Fogo","portgas d ace fire fist flame",
      "A burst of fire cuts through the sea mist.","Una ráfaga de fuego atraviesa la bruma marina.","Uma rajada de fogo atravessa a névoa do mar."],
    ["frost","ember","crystal","ice","Frost Rival","Rival de Hielo","Rival de Gelo","akaza",
      "The challenger holds steady as sparks scatter across the ice.","El rival se planta firme mientras las chispas cruzan el hielo.","O rival se firma enquanto faíscas cruzam o gelo."],
    ["hammer","veil","hammer","gold","Hammer Striker","Martillo Relámpago","Martelo Relâmpago","nobara kugisaki nobarakugi",
      "One precise swing sends a tremor down the street.","Un golpe preciso hace temblar toda la calle.","Uma batida certeira faz a rua inteira tremer."],
    ["psychic","dusk","iris","violet","Mind Weaver","Tejedora Mental","Tecelã Mental","momo ayase ayasemomo psychic",
      "An invisible thread pulls the whole scene into orbit.","Un hilo invisible pone la escena entera en órbita.","Um fio invisível coloca a cena inteira em órbita."],
    ["conqueror","sky","helmet","gold","Iron Conqueror","Conquistador de Hierro","Conquistador de Ferro","conquest conqueror",
      "The veteran meets his rival high above the city.","El veterano se enfrenta a su rival por encima de la ciudad.","O veterano encara o rival bem acima da cidade."],
    ["night","dusk","fang","scarlet","Night Chaser","Cazador Nocturno","Caçador Noturno","okarun ken takakura dantalian",
      "Even the last train can’t outrun this midnight sprinter.","Ni el último tren alcanza a este velocista de medianoche.","Nem o último trem acompanha este corredor da meia-noite."],
    ["monarch","night","moon","indigo","Shadow Hunter · Eclipse","Cazador de Sombras · Eclipse","Caçador de Sombras · Eclipse","sung jinwoo jin woo deluxe monarch",
      "An alternate design for the hunter, under a violet eclipse.","Otro diseño del cazador bajo un eclipse violeta.","Outro visual do caçador sob um eclipse violeta."],
    ["vessel","veil","claw","orange","Vessel","Receptáculo","Receptáculo","yuji itadori sukuna mode vessel sorcerer",
      "Two wills fight for control of a single strike.","Dos voluntades se disputan el control de un solo golpe.","Duas vontades disputam o controle de um só golpe."],
    ["pocket","pocket","","","Pocket Striker","Striker Compacto","Lutador de Bolso","compact mini"]
  ];
  return rows.map(([key,group,symbol,tone,en,es,pt,aliases,...story],i)=>({
    key,group,symbol,tone,number:i+1,names:[en,es,pt],story,series:series[group].slice(0,3),
    aliases:aliases+" "+series[group][3]
  }));
}
export function foldLegend(s){
  return String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim();
}
export function matchLegend(row,input,fold){
  const words=fold(input);
  if(!words)return !String(input||"").trim();
  const text=fold([...row.names,...row.series,row.aliases].join(" "));
  return words.split(" ").every(w=>text.includes(w)||text.replaceAll(" ","").includes(w));
}
export function previewLineup(list,quote,setAmount,dec){
  if(!Array.isArray(list)||list.length<1||list.length>3||!list[0]?.group||
    list.some(row=>!row||row.group!==list[0].group)||new Set(list.map(r=>r.key)).size!==list.length)return null;
  const quotes=list.map(quote);
  if(quotes.some(q=>!q||!Number.isFinite(q.regular)||q.regular<=0||!Number.isFinite(q.finalPrice)||q.finalPrice<=0||!Array.isArray(q.rows)))return null;
  // A set must use one active offer and membership state. Hide an inconsistent quote.
  if(quotes.some(q=>!!q.emailApplied!==!!quotes[0].emailApplied||
    q.rows.map(x=>x.pct).join()!==quotes[0].rows.map(x=>x.pct).join()))return null;
  const bill=setAmount(quotes,quotes.length>1,dec);
  if(!Number.isSafeInteger(bill?.total)||bill.total<=0)return null;
  const amounts=quotes.map(({finalPrice},i)=>Math.ceil(Math.round(finalPrice*10**dec)/(i?2:1)));
  let diff=bill.total-amounts.reduce((a,b)=>a+b,0);
  for(let i=amounts.length-1;i>0&&diff;i--){
    const adj=Math.trunc(diff/i);amounts[i]+=adj;diff-=adj;
  }
  return diff||amounts.some(v=>!Number.isSafeInteger(v)||v<0)?null:{total:bill.total,amounts};
}

// Original illustration set from the multilingual shop. Emblems are identified as such.
export function legendArt(){
  const palettes={
    scarlet:['#ff143a','#99121a','#ff9c78'],violet:['#a86cff','#531cd7','#eac4ff'],
    blue:['#3694ff','#164dc0','#7deaff'],gold:['#ffbd35','#c95a11','#ffef98'],
    coral:['#ff5053','#a90e38','#ffb078'],teal:['#00ddc7','#14708b','#94ffea'],
    ice:['#acebff','#457199','#fff'],indigo:['#6877fc','#3626c8','#cfbbff'],
    orange:['#ff7827','#ca310b','#ffe097'],mint:['#9bec57','#2b9668','#e5ffaf']
  };
  let index=0;
  const ink='#090914',white='#fffcf3',mid='#9694a6',stone='#444557';
  const path=(d,fill=ink,stroke='none',w=0)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" stroke-linejoin="round"/>`;
  const circ=(r,fill,stroke='none',w=0,x=0,y=0)=>`<circle r="${r}" cx="${x}" cy="${y}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
  const tx=(t,a)=>`<g transform="${t}">${a}</g>`;
  const radial=(n,f)=>Array.from({length:n},(_,i)=>tx('rotate('+360*i/n+')',f(i))).join('');
  const twin=(a)=>a+tx('scale(-1 1)',a);
  const ribs=(n,y)=>Array.from({length:n},(_,i)=>path(`M-4 ${y+i*7}l-13 -4 4 5 9 3z`,ink)).join('');
  function art(name,c,b,h,steel){
    const plate=(d)=>path(d,steel,ink,5);
    const sword=plate('M0 -102L13 -74L10 34L44 25L39 40L10 49L8 82L14 90L0 100L-14 90L-8 82L-10 49L-39 40L-44 25L-10 34L-13 -74Z')+path('M0 -92V36H-6V-70Z',white)+path('M0 -88L9 -70L5 29L0 35Z',stone)+path('M-35 34L0 41L35 34L0 49Z',ink)+circ(7,c,ink,3,0,42)+path('M-6 57L7 54L6 60L-6 64ZM-6 69L6 65L6 71L-6 76Z');
    const core=path('M0 -52L43 -25L43 22L0 50L-43 22L-43 -25Z',ink,white,4)+path('M0 -40L31 -19L31 18L0 37L-31 18L-31 -19Z',c)+path('M0 -39L28 -18L0 26L-28 -18Z',white)+path('M-30 -18L0 24L30 -18V18L0 37L-30 18Z',b)+path('M-25 -17H25L0 -34Z',h);
    const helm=twin(path('M1 -91L-38 -80L-57 -61L-68 -28L-68 19L-57 52L-31 78L1 95Z',ink,ink,7)+
      path('M0 -88L-35 -77L-54 -58L-64 -23L-36 -37L-19 -55L0 -51Z',steel)+
      path('M0 -88L-34 -76L-47 -60L-19 -72L0 -62Z',white)+
      path('M-10 -60L-35 -52L-52 -37L-23 -42Z',stone)+
      path('M-17 -68L-27 -63L-14 -67L-10 -72Z',ink)+
      path('M-103 -91L-92 -47L-72 -15L-6 11L-12 -18L-64 -41Z',steel,ink,4)+
      path('M-101 -86L-61 -39L-14 -17L-18 -10L-72 -34Z',white)+
      path('M-92 -60L-69 -26L-15 -6L-9 5L-69 -17Z',stone)+
      path('M-62 -19L-46 -8L-17 -1L-13 16L-52 8Z',b)+
      path('M-58 -10L-27 1L-14 12L-43 4Z',c)+
      path('M-52 -7L-28 3L-19 10L-37 4Z',white)+
      path('M-11 19L-48 12L-59 1L-62 19L-45 52L-33 34Z',steel)+
      path('M-61 13L-24 22L-43 29Z',white)+
      path('M-44 34L-29 28L-44 45Z',stone)+
      path('M-68 2L-79 -3L-73 34L-50 58L-66 19Z',stone,ink,4)+
      path('M-78 4L-65 33L-71 31Z',h)+
      path('M-52 48L-32 56L-13 32L1 35V88L-27 74Z',steel)+
      path('M-45 54L-31 61L-20 52L-19 72Z',stone)+
      path('M0 27L-19 38L-15 67L0 79Z',ink)+ribs(3,50)+
      path('M-4 42L-12 48L-10 62L-5 70Z',stone)+path('M-9 7L-19 26L-4 24Z',white))+
      path('M0 -109L18 -59L11 -26L0 9L-11 -26L-18 -59Z',ink,ink,4)+
      path('M0 -105L14 -59L0 -12L-14 -59Z',c)+path('M0 -102L-9 -59L0 -28Z',h)+path('M0 -87L8 -59L0 -33Z',b)+
      path('M0 -68L5 -59L0 -49L-5 -59Z',white)+path('M0 -1L9 21L0 27L-9 21Z',steel)+path('M0 28L4 34L0 74L-4 34Z',c);
    switch(name){
      case 'helmet':return helm;
      case 'sword':return tx('rotate(35)',sword)+tx('rotate(-35)',sword)+tx('scale(.46)',core);
      case 'dagger':return tx('rotate(42)',twin(path('M-4 -111L-35 -59L-31 12L-60 -3L-31 33L-10 35L-9 84L-15 93L-4 103L0 80V-1Z',steel,ink,4)+path('M-6 -93L-26 -56L-14 16Z',ink)+path('M-30 -54L-26 12L-16 21Z',white))+path('M0 -82L8 10L0 27L-8 10Z',c)+circ(9,c,ink,4,0,26));
      case 'iris':return tx('rotate(-12)',radial(3,()=>path('M-45 -13Q-91 -85 11 -89Q-66 -65 -19 -23L-26 -1Z',ink,white,2))+path('M-113 -17Q-34 -72 17 -52L100 -71L83 -49L111 -39L61 13Q-12 92 -96 14L-77 9Z',ink)+path('M-94 -12Q-13 -64 82 -29L59 -28Q-5 58 -80 1L-64 -5Z',steel)+path('M-77 -9Q-10 -46 76 -23L50 -16Q-4 47 -69 0L-44 -7Z',white)+circ(38,b,ink,6,0,-9)+circ(28,c,ink,2,0,-9)+circ(17,ink,h,4,0,-9)+circ(8,white,'none',0,-11,-21)+path('M-92 5Q-25 84 70 17Q-8 98 -92 5Z',white,ink,4));
      case 'sun':return tx('rotate(-9)',radial(12,i=>i%2?path('M-12 -50L17 -82L7 -39Z',h,ink,4):plate('M-20 -54L0 -106L17 -55L-4 -26Z'))+circ(58,ink)+circ(51,c,white,3)+core);
      case 'halo':return radial(8,()=>plate('M-8 -55V-76L-17 -89L0 -103L17 -89L8 -76V-55Z')+circ(6,c,ink,2,0,-86))+circ(73,'none',ink,15)+circ(73,'none',white,5)+circ(48,ink,ink,4)+radial(6,()=>path('M0 -40L13 -28L4 -6L-4 -6Z',steel))+circ(12,c,white,4);
      case 'vortex':return radial(5,()=>path('M-8 -15Q-132 -38 -29 -96Q-68 -55 10 -47Q32 -38 13 -10Z',steel,ink,4)+path('M-9 -18Q-93 -31 -46 -77Q-62 -40 9 -42Z',h))+circ(27,ink)+circ(16,c,white,4);
      case 'trident':return tx('rotate(18)',plate('M-6 92L-8 26L-50 9L-65 -77L-31 -39L-43 -37L-36 -4L-10 6L-10 -60L-25 -45L0 -107L25 -45L10 -60L10 6L36 -4L43 -37L31 -39L65 -77L50 9L8 26L6 92L0 104Z')+path('M0 -82L5 10L0 81L-5 10Z',ink)+circ(10,c,ink,4,0,12));
      case 'anchor':return tx('rotate(19)',plate('M-10 -44H-46V-31H-10V49L-47 34L-33 27L-86 -6L-72 53L-61 43L0 90L61 43L72 53L86 -6L33 27L47 34L10 49V-31H46V-44H10V-65H-10Z')+circ(24,steel,ink,5,0,-71)+circ(11,ink,'none',0,0,-71)+circ(9,c,ink,4,0,-38)+path('M-50 43L0 65L50 43L0 80Z',ink));
      case 'wave':return tx('rotate(-15)',path('M-105 19Q-89 -66 -32 -78Q26 -97 77 -47L102 -12L73 -16L85 6L53 -2L63 22L40 9Q1 -41 -18 0Q-27 55 100 31Q31 102 -53 74L-40 66L-98 46L-57 43Z',steel,ink,5)+path('M-93 16Q-49 -100 52 -50L22 -53L45 -30Q-68 -49 -1 24Q37 50 85 40Q-43 102 -74 5Z',b)+path('M-64 7Q-17 89 72 46Q-5 99 -74 39L-50 44Z',h)+path('M-93 3Q-17 -133 86 -24L25 -60L35 -48L-15 -56Z',white)+circ(11,white,ink,3,65,-78)+circ(6,h,ink,3,91,-59));
      case 'ember':return path('M2 100Q-108 78 -64 -42L-41 -3Q-45 -70 14 -106Q-4 -63 32 -31L46 -59Q131 57 2 100Z',steel,ink,5)+path('M3 90Q-79 72 -56 -13L-31 19Q-26 -10 -2 -62Q12 -33 41 1L46 -22Q103 49 3 90Z',ink)+path('M0 83Q-46 58 -12 10L-8 -14L21 24L29 7Q63 53 0 83Z',c)+path('M0 82L-8 44L3 25L20 54Z',white);
      case 'bolt':return tx('rotate(10)',path('M-10 -90H81L18 -18L68 -21L-41 106L-25 21L-79 32Z',ink,ink,7)+path('M-8 -85H65L0 -12L57 -17L-35 88L-16 13L-70 22Z',steel)+path('M26 -82L-34 6L2 1L-34 88L57 -17L0 -12L65 -85Z',white)+path('M26 -77L-41 13L-9 7L-11 15L-61 20L-5 -76Z',h));
      case 'moon':return path('M43 -89Q-114 -52 -4 30Q44 59 89 -15Q66 102 -31 78Q-131 39 -76 -49Q-32 -103 43 -89Z',steel,ink,5)+path('M-57 -60Q-89 69 60 43Q-69 124 -82 -2Z',b)+tx('translate(28 -26) scale(.68)',core);
      case 'web':return radial(8,()=>path('M0 -103V-25M0 -83Q9 -54 58 -58M0 -59Q14 -39 42 -42M0 -38Q10 -27 27 -27','none',ink,10)+path('M0 -99V-26M0 -83Q9 -54 58 -58M0 -59Q14 -39 42 -42M0 -38Q10 -27 27 -27','none',white,4))+tx('scale(.58)',core);
      case 'claw':return tx('rotate(22)',[-42,0,42].map((x,i)=>tx('translate('+x+' '+(i===1?-7:6)+')',plate('M-8 87Q-32 -44 27 -101L5 -38L16 -42L4 61L-2 32Z')+path('M-5 35Q-9 -47 12 -72L0 -33L8 -34Z',b))).join(''));
      case 'comet':return tx('rotate(37)',path('M-58 49L-44 -82L-18 -44L5 -110L22 -27L54 -67L53 40Z',steel,ink,4)+path('M-29 0L-29 -37L-9 -9L4 -67L14 -5L40 -27L31 6Z',b)+tx('translate(0 34)',circ(56,ink,white,3)+core));
      case 'wing':return twin(plate('M0 -8L-108 -82L-76 -10L-58 -12L-45 13L-31 15L-12 51L0 81Z')+path('M-98 -68L-62 -22L-29 -14L-24 8L-6 23L-5 5Z',stone)+path('M-72 -30L-29 -14L-90 -60Z',h))+core;
      case 'fang':return twin(path('M0 -66L-42 -48L-84 -91L-73 -12L-92 17L-47 29L-23 70L0 96Z',steel,ink,5)+path('M0 -54L-36 -41L-73 -75L-58 -13L-72 8L-26 21L0 84Z',ink)+path('M-71 -70L-38 -36L-60 -5Z',b)+path('M-49 -24L-14 -5L-8 9L-32 -2Z',c)+path('M-21 58L-53 2L-28 19Z',white)+path('M0 30L-17 20L0 15Z',stone))+path('M0 -63L11 -40L0 -12L-11 -40Z',c);
      case 'compass':return circ(71,ink,steel,7)+radial(24,i=>path('M-1 -68h2v'+(i%3?5:12)+'h-2Z',h))+tx('rotate(22)',radial(4,i=>plate('M0 -101L17 -17L0 0L-17 -17Z')+path('M0 -98L15 -18L0 0Z',i%2?b:c)))+circ(10,ink,h,3);
      case 'crown':return plate('M-89 -60L-34 -22L0 -91L34 -22L89 -60L62 41L-61 41Z')+path('M-72 -32L-31 -9L0 -70L32 -9L72 -32L52 29H-51Z',b)+path('M-46 22L0 -45L46 22Z',c)+plate('M0 -28L18 0L0 23L-18 0Z')+plate('M-64 49H64L55 70H-55Z');
      case 'crystal':return radial(6,()=>plate('M-7 -24L-7 -48L-32 -66L-27 -77L-7 -64L-7 -89L0 -99L7 -89L7 -64L27 -77L32 -66L7 -48L7 -24Z'))+core;
      case 'hammer':return tx('rotate(38)',plate('M-11 -43H11V83L0 98L-11 83Z')+plate('M-65 -84H50L75 -61L51 -26H-65L-77 -41V-69Z')+path('M-57 -76H43L62 -60L42 -36H-56Z',b)+path('M-47 -65H40L27 -48H-47Z',c)+path('M-11 -18H12V27L-11 38Z',stone));
      default:throw new Error('Unknown emblem');
    }
  }
  function svg(symbol,tone,hero=false,offset=0){
    const id='m13-lg-'+(++index),[c,b,h]=palettes[tone],f=t=>'url(#'+id+t+')';
    const gradient=`<defs>
      <linearGradient id="${id}m" x2="20%" y2="95%"><stop stop-color="#fff"/><stop offset=".27" stop-color="#eae7e4"/><stop offset=".31" stop-color="#acaec1"/><stop offset=".54" stop-color="#fcfbec"/><stop offset=".55" stop-color="#817e97"/><stop offset=".91" stop-color="#b9b8c6"/><stop offset="1" stop-color="${h}"/></linearGradient>
      <linearGradient id="${id}d" x1="0" y1="1" x2=".7" y2="0"><stop stop-color="${b}"/><stop offset=".7" stop-color="${c}"/><stop offset="1" stop-color="${h}"/></linearGradient>
      <radialGradient id="${id}r"><stop stop-color="${b}" /><stop offset="1" stop-color="#08080c" stop-opacity="0" /></radialGradient>
      <pattern id="${id}p" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(23)"><circle r="1.6" cx="3" cy="3" fill="#0b0b10"/></pattern>
      </defs>`;
    const streaks=Array.from({length:22},(_,i)=>{const x=-246+(i*133+offset*7)%410,y=-125+(i*49)%246,len=14+(i*56)%117;return path(`M${x} ${y}l${len} -${len*.28} -${len*.62} ${len*.21}Z`,i%4===0?white:i%3===0?c:ink)}).join('');
    const sparks=Array.from({length:22},(_,i)=>{const x=-158+(i*47+offset*29)%316,y=-111+(i*21)%223;return path(`M${x} ${y}l${i%7+2} -6 -1 5Z`,i%2?white:c)}).join('');
    const disk=circ(190,f('r'))+circ(97,f('d'))+circ(108,'none',b,1.6)+circ(114,'none',c,0.6)+`<g opacity=".45">${circ(97,f('p'))}</g>`;
    const burst=path('M-171 82L-67 8L-152 4L-45 -18L-111 -50L-8 -31L86 -118L62 -64L182 -101L118 -36L221 -53L65 34L146 45L53 64L7 117L-23 74L-105 116L-85 75Z',ink);
    const rays=hero?path('M-330 107L-137 -2L-310 53L-136 -25L-246 -51L-35 -87L87 -157L40 -90L269 -126L169 -63L350 -74L103 -10L246 17L107 40L280 107L-140 20Z',b):'';
    const main=tx(hero?'translate(12 12) rotate(-9) scale(1.17)':`rotate(${offset%3*4-4}) scale(.9)`,art(symbol,c,b,h,f('m')));
    return `<svg aria-hidden="true" focusable="false" viewBox="-164 -120 328 240" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">${gradient}${rays}${disk}${burst}${streaks}${sparks}${main}</svg>`;
  }
  return {svg,palettes};
}

// The preview slate is deliberately separate from the orderable cart. There is no SKU, payment
// URL, shipping calculation or cart persistence for a hypothetical mixed-character set.
export function legendStudio({catalog,art,fold,match,calc,locale,quote,format,decimals,available,showReal,showDesign}){
  const index=new Map(catalog.map(r=>[r.key,r])),names=r=>r.names[locale()],line=r=>r.series[locale()];
  const t=(en,es,pt)=>[en,es,pt][locale()];
  const label=()=>t("Legends","Leyendas","Lendas");
  const design=()=>t("Design concept","Diseño conceptual","Conceito");
  const limited=()=>t("Not for sale","No está a la venta","Fora de venda");
  const artLabel=()=>t("Character emblem","Emblema del personaje","Emblema do personagem");
  const teamPrice=()=>t("Lineup total","Total del equipo","Total da equipe");
  const unitLabel=()=>t("Preview price","Precio de referencia","Preço de referência");
  const ready=r=>r&&!!(r.symbol||available(r));
  const list=()=>catalog.filter(ready);
  const amount=n=>format(n/(10**decimals()));
  const asPrice=r=>{const v=quote(r);return v&&v.finalPrice>0?format(v.finalPrice):""};
  const media=(r,big=false)=>{
    if(!r.symbol){
      const photo=available(r)?.photo;
      if(!photo)return "";
      const src=String(photo).replaceAll("&","&amp;").replaceAll('"',"&quot;").replaceAll("<","&lt;");
      return '<img src="'+src+'" alt="" decoding="async" loading="lazy">';
    }
    return '<span class="ls-mark">'+art.svg(r.symbol,r.tone,big,r.number)+'</span>';
  };
  const sign=(r,hero=false)=>'<span class="ls-art">'+media(r,hero)+
    '<span class="ls-caption">'+artLabel()+'</span></span>';
  const icon='<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"><circle cx="10.4" cy="10.4" r="6.8"/><path d="m16 16 5 5"/></svg>';
  const priceTag=r=>{
    const price=asPrice(r);
    return price?'<div class="ls-price"><strong>'+price+'</strong><span>'+unitLabel()+'</span></div>':"";
  };
  let query="";
  function candidate(r){
    const el=document.createElement("article");
    el.className="ls-design";
    const name=names(r),more=t("View design","Ver diseño","Ver conceito");
    el.innerHTML='<button class="card" type="button" data-ls-view="'+r.key+'" aria-label="'+name+' · '+design()+'">'+
      '<span class="picture">'+sign(r)+'</span><span class="desc"><small>'+line(r)+'</small><strong>'+name+'</strong><span>'+design()+' · '+limited()+'</span></span></button>'+
      '<div class="tile">'+priceTag(r)+'<button type="button" class="cta wide ls-open" data-ls-view="'+r.key+'" aria-label="'+more+' · '+name+'">'+more+'<span aria-hidden="true">↗</span></button></div>';
    return el;
  }
  function shelf(cards,section,row,measure){
    const originals=new Map(),other=[];
    for(const el of cards){
      const r=catalog.find(r=>!r.symbol&&available(r)?.element===el);
      if(r)originals.set(r.key,el);else other.push(el);
    }
    const all=catalog.flatMap(r=>{
      const el=r.symbol?candidate(r):originals.get(r.key);
      if(!el)return [];
      el.dataset.lsKey=r.key;
      return [{r,el}];
    });
    const field=document.createElement("div");
    field.className="ls-find";
    const prompt=t("Search Legends by name","Buscar leyendas por nombre","Buscar lendas por nome");
    const clear=t("Clear search","Borrar búsqueda","Limpar busca");
    field.innerHTML='<div role="search" class="ls-input" aria-label="'+label()+'">'+icon+
      '<input type="search" enterkeyhint="search" autocorrect="off" maxlength="62" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="'+prompt+'" placeholder="'+prompt+'">'+
      '<button type="button" aria-label="'+clear+'" hidden>×</button></div><span role="status" aria-live="polite" class="ls-summary"></span>';
    const input=field.querySelector("input"),cancel=field.querySelector("button"),summary=field.querySelector(".ls-summary");
    const empty=document.createElement("div");empty.className="ls-none";
    empty.innerHTML='<strong>'+t("No Legends found","No hay coincidencias","Nenhuma lenda encontrada")+'</strong>'+
      '<span>'+t("Try a shorter name or search for a series.","Prueba con un nombre más corto o busca una serie.","Tente um nome mais curto ou procure uma série.")+'</span>'+
      '<button type="button">'+t("Show all","Mostrar todo","Mostrar tudo")+'</button>';
    row.before(field);row.after(empty);
    input.value=query;
    function update(first=false){
      query=input.value;
      const filtered=all.filter(({r})=>match(r,query,fold)).map(x=>x.el);
      if(!query.trim())filtered.push(...other);
      cancel.hidden=!query;
      empty.hidden=filtered.length>0;
      summary.textContent=query.trim()?filtered.length+" / "+(all.length+other.length):"";
      row.hidden=!empty.hidden;
      if(first)cards.splice(0,cards.length,...filtered);
      else{row.replaceChildren(...filtered);row.scrollLeft=0;measure()}
    }
    function reset(){input.value="";update();input.focus({preventScroll:true})}
    cancel.onclick=empty.querySelector("button").onclick=reset;
    input.oninput=()=>update();
    input.onkeydown=e=>{
      if(e.isComposing)return;
      if(e.key==="Escape"&&input.value){e.preventDefault();e.stopPropagation();reset()}
      if(e.key==="Enter"||e.key==="ArrowDown"){
        e.preventDefault();
        const btn=row.querySelector("button.card")||empty.querySelector("button");
        btn?.focus();
      }
    };
    update(true);
    if(row.id==="shelf-anime"){
      const count=document.querySelector('#filters [data-filter="anime"][aria-pressed="true"]')&&document.querySelector("#heading h2 sup");
      if(count)count.textContent=String(all.length+other.length);
    }
    section.addEventListener("click",e=>{
      const b=e.target.closest("[data-ls-view]");
      if(b){e.preventDefault();e.stopPropagation();view(b.dataset.lsView)}
    });
  }
  function view(key){
    const r=index.get(key);
    if(!ready(r))return false;
    if(!r.symbol){showReal(r);return true}
    const about=t("This design uses the collector series price for comparison. It stays out of your shopping bag.",
      "Este diseño usa el precio de la serie coleccionista como referencia. No se añade a tu bolsa.",
      "Este conceito usa o preço da série de colecionador como referência. Não entra na sua sacola.");
    const html='<div class="gallery ls-cover">'+sign(r,true)+'</div><div class="inner product ls-product"><small>'+line(r)+'</small>'+
      '<h2 id="panel-title">'+names(r)+'</h2><div class="ls-eyebrow">'+line(r)+'</div><p class="ls-story">'+r.story[locale()]+'</p>'+
      '<div class="ls-note"><span>'+design()+' · '+limited()+'</span>'+priceTag(r)+'<p>'+about+'</p></div></div>';
    const root=showDesign(r,html);
    if(root)related(r,root);
    return true;
  }
  function related(r,root){
    if(!root||!r)return;
    root.querySelector(".ls-related")?.remove();
    const others=list().filter(x=>x.group===r.group&&x.key!==r.key);
    if(!others.length)return;
    const block=document.createElement("section");
    block.className="ls-related";
    const title=t("More from","Más de","Mais de")+" "+line(r);
    block.setAttribute("aria-label",title);
    const team=t("Compare a lineup","Compara un equipo","Compare uma equipe");
    const action=t("Try together","Combinar","Combinar");
    const next=t("Next","Siguiente","Próximo"),prev=t("Previous","Anterior","Anterior");
    const range=t("Try a team with figures 2 and 3 at half the sale price.","Combina figuras. La segunda y la tercera se calculan a mitad del precio de oferta.","Combine figuras. A segunda e a terceira ficam pela metade do preço promocional.");
    const hint=t("For comparison only. This team stays out of your bag.","Solo para comparar. El equipo no se añade a tu bolsa.","Só para comparar. A equipe não entra na sua sacola.");
    const selectOne=t("Choose 1 figure above to compare with other characters.","Elige 1 figura arriba para compararla con otros personajes.","Escolha 1 figura acima para comparar com outros personagens.");
    const canMix=!!calc([r,others[0]],quote,decimals());
    const heading='<div class="ls-heading"><h3>'+title+'</h3><div class="ls-arrows"><button type="button" data-ls-shift="-1" aria-label="'+prev+'">‹</button><button type="button" data-ls-shift="1" aria-label="'+next+'">›</button></div></div>';
    const rail=others.map(x=>'<div class="ls-mini"><button type="button" data-ls-view="'+x.key+'" aria-label="'+names(x)+' · '+(x.symbol?design():t("Details","Detalles","Detalhes"))+'">'+
      '<span class="ls-thumb">'+media(x)+'</span><strong>'+names(x)+'</strong><span>'+(x.symbol?design():t("View details","Ver detalles","Ver detalhes"))+' ↗</span></button>'+
      (canMix&&calc([r,x],quote,decimals())?'<button class="ls-toggle" type="button" data-ls-pick="'+x.key+'"></button>':"")+'</div>').join("");
    block.innerHTML=heading+(canMix?'<div class="ls-offer"><b>−50%</b><span>'+range+'</span></div><p class="ls-switch" hidden>'+selectOne+'</p>':"")+
      '<div class="ls-rail" tabindex="0" role="group" aria-label="'+title+'">'+rail+'</div>'+
      (canMix?'<div class="ls-compare"><h4>'+team+'</h4><div class="ls-math" aria-live="polite"></div><p>'+hint+'</p></div>':"");
    const actions=root.querySelector(".actions");
    const nativeButton=actions?.querySelector("button[data-add]"),addText=nativeButton?.querySelector("span");
    const originalText=addText?.textContent,oldLabel=nativeButton?.getAttribute("aria-label");
    if(actions)actions.before(block);else root.append(block);
    const railBox=block.querySelector(".ls-rail");
    const shift=dir=>railBox.scrollBy({left:dir*(railBox.firstElementChild.getBoundingClientRect().width+10),behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"});
    const measure=()=>{
      const max=railBox.scrollWidth-railBox.clientWidth;
      block.querySelector(".ls-arrows").hidden=max<2;
      block.querySelector('[data-ls-shift="-1"]').disabled=railBox.scrollLeft<2;
      block.querySelector('[data-ls-shift="1"]').disabled=railBox.scrollLeft>max-2;
    };
    railBox.addEventListener("scroll",measure,{passive:true});
    railBox.onkeydown=e=>{
      if(e.target===railBox&&["ArrowLeft","ArrowRight"].includes(e.key)){
        e.preventDefault();shift(e.key==="ArrowLeft"?-1:1);
      }
    };
    requestAnimationFrame(measure);
    const chosen=[r];
    // An actual multi-quantity pack and a comparison must never share a total
    // or an action. Only observe the existing planner's visibility, not its data.
    const orderPack=actions?.querySelector(".mix-pay");
    function draw(){
      if(!canMix)return;
      const packActive=!!orderPack&&!orderPack.hidden;
      if(packActive)chosen.splice(1);
      block.querySelector(".ls-switch").hidden=!packActive;
      block.querySelector(".ls-offer").hidden=packActive;
      block.querySelector(".ls-compare").hidden=chosen.length===1;
      block.querySelectorAll("[data-ls-pick]").forEach(btn=>btn.hidden=packActive);
      const result=calc(chosen,quote,decimals());
      if(!result){block.querySelector(".ls-compare").hidden=true;return}
      for(const b of block.querySelectorAll("[data-ls-pick]")){
        const x=index.get(b.dataset.lsPick),active=chosen.includes(x);
        b.disabled=!active&&chosen.length===3;
        b.setAttribute("aria-pressed",String(active));
        b.setAttribute("aria-label",(active?t("Deselect","Deseleccionar","Desmarcar"):action)+" · "+names(x));
        b.textContent=active?"✓ "+t("Selected","Elegida","Selecionada"):"+ "+action;
      }
      if(addText&&originalText){
        const solo=t("Add "+names(r)+" only","Solo "+names(r)+" a la bolsa","Só "+names(r)+" na sacola");
        addText.textContent=chosen.length>1?solo:originalText;
        if(chosen.length>1||oldLabel)nativeButton.setAttribute("aria-label",chosen.length>1?solo:oldLabel);
        else nativeButton.removeAttribute("aria-label");
        nativeButton.classList.toggle("ls-one",chosen.length>1);
      }
      const summary=block.querySelector(".ls-math");
      const remove=t("Remove","Quitar","Remover");
      summary.innerHTML=chosen.map((row,i)=>'<div><span>'+(i+1)+' · '+names(row)+'</span><strong>'+amount(result.amounts[i])+'</strong>'+
        (i?'<button type="button" data-ls-remove="'+row.key+'" aria-label="'+remove+' · '+names(row)+'">×</button>':'<i></i>')+'</div>').join("")+
        '<div class="ls-total"><span>'+teamPrice()+' · '+chosen.length+'</span><strong>'+amount(result.total)+'</strong></div>';
    }
    block.onclick=e=>{
      const b=e.target.closest("button");if(!b||b.disabled)return;
      e.stopPropagation();e.preventDefault();
      const d=b.dataset;
      if(d.lsShift){shift(Number(d.lsShift));return}
      if(d.lsView){view(d.lsView);return}
      if(orderPack&&!orderPack.hidden)return;
      const x=index.get(d.lsPick||d.lsRemove);
      if(!x||!others.includes(x))return;
      const pos=chosen.indexOf(x);
      if(pos>0)chosen.splice(pos,1);
      else if(d.lsPick&&chosen.length<3&&calc([...chosen,x],quote,decimals()))chosen.push(x);
      draw();
      if(d.lsRemove)block.querySelector('[data-ls-pick="'+x.key+'"]')?.focus({preventScroll:true});
    };
    if(canMix&&orderPack){
      new MutationObserver(draw).observe(orderPack,{attributes:true,attributeFilter:["hidden"]});
    }
    draw();
  }
  return {shelf,view,related:(key,root)=>related(index.get(key),root),get:key=>index.get(key),clear:()=>{query=""}};
}

function bindHosted(api,create,rows,art,fold,match,calc){
  const {byId,dialog,panel}=api;
  const kind=(id,code)=>({
    "new-ref-01":"infinity","new-ref-02":code==="dark"?"summoner":"infinity","new-ref-03":"solar","new-ref-04":"apex","new-ref-05":"pocket"
  })[id];
  const fallback={
    infinity:[["new-ref-02","grey"],["new-ref-02","black"],["new-ref-02","black1"],["new-ref-02","split"],["new-ref-01",""]],
    summoner:[["new-ref-02","dark"]],solar:[["new-ref-03",""]],apex:[["new-ref-04",""]],pocket:[["new-ref-05",""]]
  };
  const options=new Map();
  function resolve(id,code){
    const p=byId.get(id);
    if(!p||p.type!=="anime"||p.separateTab||p.conceptOnly||p.group==="drafts")return;
    const choice=p.choices.find(c=>c.code===code);
    if((p.choices.length&&!choice)||!(api.lineLimit(p,code)>0))return;
    return {p,code,photo:choice?.photo||p.photo};
  }
  function available(r){
    const stored=options.get(r.key);
    if(stored&&resolve(stored.p.id,stored.code))return stored;
    for(const [id,c] of fallback[r.key]||[]){
      const v=resolve(id,c);
      if(v)return v;
    }
  }
  const decimals=()=>api.setup.rates[api.currency()][2];
  const ui=create({catalog:rows,art,fold,match,calc,format:api.money,
    locale:()=>api.lang()==="es"?1:0,decimals,available,
    quote(r){
      const v=r.symbol?resolve("new-ref-03","")||resolve("new-ref-04",""):available(r);
      return v?api.quoteItem(v.p,v.code||undefined):null;
    },
    showReal(r){
      const v=available(r);
      if(v)api.openLegendProduct(v.p,v.code);
    },
    showDesign(r,body){
      api.openLegendStudy("new-legend-"+r.key,body);
      return panel.querySelector(".ls-product");
    }
  });
  let lastFocus="";
  const focusTitle=()=>{const h=panel.querySelector("#panel-title");if(h){h.tabIndex=-1;h.focus({preventScroll:true})}};
  function track(el){
    if(!dialog.open)lastFocus=el.closest("[data-ls-key]")?.dataset.lsKey||"";
    else if(el.closest(".ls-related"))queueMicrotask(focusTitle);
  }
  dialog.addEventListener("close",()=>{
    if(dialog.open||!lastFocus)return;
    const link=document.querySelector('#shelf-anime [data-ls-key="'+lastFocus+'"] button.card');
    if(link?.isConnected)link.focus({preventScroll:true});
    lastFocus="";
  });
  panel.addEventListener("click",e=>{if(e.target.closest("[data-ls-view]"))track(e.target)},true);
  return {
    shelf(cards,section,row,measure){
      options.clear();
      for(const el of cards){
        const btn=el.querySelector("button.card");
        const id=btn?.dataset.detail||el.dataset.savedItem||el.id;
        const code=(btn?.dataset.edition||btn?.dataset.openChoice||"").split("~")[1]||el.dataset.character||"";
        const k=kind(id,code);
        if(!k)continue;
        const data=resolve(id,code);
        if(data)options.set(k,{...data,element:el});
      }
      ui.shelf(cards,section,row,measure);
      section.addEventListener("click",e=>{if(e.target.closest("button.card,[data-ls-view]"))track(e.target)},true);
    },
    restore(id){
      if(!id?.startsWith("new-legend-"))return false;
      const key=id.slice(11);
      return !!ui.get(key)?.symbol&&ui.view(key);
    },
    related(p,code,root){
      const key=kind(p.id,code);
      if(!key||!root||!resolve(p.id,code))return;
      const latest=resolve(p.id,code);
      options.set(key,{...latest,element:options.get(key)?.element});
      ui.related(key,root);
    }
  };
}

// Serialize the module only into the ordinary, non-debug preview. No change to
// the shared production renderer or the comparison and alternate gallery URLs.
export function withLegendPreview(view,setAmount){
  const original=view.adaptCatalog;
  const mount="row.append(...cards);";
  if(view.client.split(mount).length!==2)return view;
  const client=view.client.replace(mount,()=>`if(id==="anime"&&!core.isDebug())api.legendShelf?.shelf(cards,section,row,()=>measureShelf(row));
    ${mount}`);
  return {...view, styles:view.styles+legendStyle,
    client:`api=>{
      const legendShelf=(${bindHosted})(api,(${legendStudio}),(${legendRoster})(),(${legendArt})(),(${foldLegend}),(${matchLegend}),
        (arr,q,d)=>(${previewLineup})(arr,q,(${setAmount}),d));
      const base=(${client})({...api,legendShelf});
      return {...base,legendShelf};
    }`,
    adaptCatalog(start){
      let src=original(String(start).replace(/\r\n/g,"\n"));
      const adapt=[
        ['refreshDetail:()=>dialog.open&&panel.querySelector(".checkout")?review():selected&&detail(selected,false),',`openLegendStudy:(slug,html)=>{selected=null;resetLink(slug,true);show(html)},
          openLegendProduct:(p,code)=>{if(code)sizes.set(p.id,code);detail(p)},
          refreshDetail:()=>dialog.open&&panel.querySelector(".checkout")?review():selected&&detail(selected,false),`],
        ["if(ext?.renderAccountPage?.())return;",'if(ext?.renderAccountPage?.())return;if(!ext?.isDebug?.()&&ext?.legendShelf?.restore(id))return;'],
        ['if(!ext?.isDebug?.())ext?.mountPlanner?.(p,selection,panel.querySelector(".inner.product"));',
          'if(!ext?.isDebug?.()){ext?.mountPlanner?.(p,selection,panel.querySelector(".inner.product"));ext?.legendShelf?.related(p,selection,panel.querySelector(".inner.product"))}']
      ];
      for(const [a,b] of adapt){
        if(src.split(a).length!==2)throw Error("Legends renderer needs review " + a + " #"+src.split(a).length);
        src=src.replace(a,()=>b);
      }
      return src;
    }
  };
}

export const legendStyle=`
[data-shelf=anime] .ls-find{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;margin:4px 0 12px}
.ls-find .ls-input{display:flex;align-items:center;gap:10px;padding-left:14px;border:1px solid var(--border-hi);border-radius:14px;color:var(--muted);background:var(--surface);width:100%;max-width:460px;min-height:46px}
.ls-input svg{flex:none;color:var(--text)}
.ls-input:focus-within{color:var(--text);box-shadow:0 0 0 2px var(--red-hi)}
.ls-input input[type=search]{min-width:0;flex:1;color:var(--text);font:500 16px/1.35 Inter,sans-serif;padding:10px 0;border:0;border-radius:0;background:transparent;outline:none;box-shadow:none}
.ls-input input::-webkit-search-cancel-button{display:none}
.ls-input input::placeholder{color:var(--muted);font-size:14px;opacity:1}
.ls-input button,.ls-math button,.ls-arrows button{min-width:44px;min-height:44px;color:var(--text);font:500 24px/1 Inter,sans-serif;padding:0;border:none;border-radius:12px;background:transparent}
.ls-input button:hover,.ls-math button:hover,.ls-arrows button:enabled:hover{background:var(--surface-2);color:var(--hot)}
.ls-summary{font:620 13px/1.2 Inter,sans-serif;color:var(--muted);font-variant-numeric:tabular-nums}
.ls-summary:empty{display:none}
.ls-none{background:var(--surface);border:1px solid var(--border);border-radius:16px;padding:25px 18px;display:grid;justify-items:start;gap:8px}
.ls-none span,.ls-note p,.ls-compare p{font-size:13px;line-height:1.48;color:var(--muted);margin:0}
.ls-none button,.ls-toggle{background:var(--surface-2);color:var(--text);border:1px solid var(--border-hi);padding:9px 14px;border-radius:12px;min-height:44px;font:650 14px/1.1 Inter,sans-serif}
.ls-none[hidden],.ls-arrows[hidden],.ls-input button[hidden],#grid.shelves #shelf-anime[hidden]{display:none!important}
#grid.shelves [data-shelf=anime] .ls-design .picture{position:relative;padding:0;overflow:hidden;display:block;background:#08080c}
.ls-art,.ls-mark,.ls-mark>svg{display:block;position:relative;width:100%;height:100%;overflow:hidden}
.ls-art{isolation:isolate;aspect-ratio:1;background:#08080c;color:#fff}
.ls-caption{position:absolute;bottom:10px;left:10px;color:#f9f9fc;background:#0d0d16ed;border:1px solid #ffffff33;border-radius:7px;padding:5px 8px;font:640 11px/1.1 Inter,sans-serif;letter-spacing:.01em}
.ls-design .tile{display:grid;gap:10px}
.ls-price{display:flex;align-items:center;flex-wrap:wrap;gap:4px 9px;text-align:left}
.ls-price strong{font:720 20px/1.25 Chakra,Inter,sans-serif;color:var(--text);letter-spacing:-.02em;font-variant-numeric:tabular-nums}
.ls-price span{font:520 12px/1.25 Inter,sans-serif;color:var(--muted)}
#grid.shelves .ls-design .tile .ls-open{display:flex;align-items:center;justify-content:space-between;background:var(--surface-2);border:1px solid var(--border-hi);color:var(--text)}
#grid.shelves .ls-design .ls-open:hover{border-color:var(--red-hi)}
#grid.shelves .ls-design .ls-open span{font-size:18px}
#panel .ls-cover{padding:0;align-self:start}
#panel .ls-cover .ls-art{height:auto;max-height:min(45dvh,405px);border-radius:0}
#panel .ls-cover .ls-mark>svg{object-fit:cover}
#panel .ls-eyebrow{font:740 13px/1.2 Chakra,Inter,sans-serif;text-transform:uppercase;color:var(--hot);letter-spacing:.055em}
#panel .ls-story{color:var(--text);font:540 17px/1.45 Inter,sans-serif;margin:5px 0 17px}
.ls-note,.ls-compare{padding:12px 14px;background:var(--surface-2);border-radius:13px}
.ls-note>span{font:630 13px/1.4 Inter,sans-serif}
.ls-note .ls-price{margin-block:6px}
.ls-note .ls-price strong{font-size:24px}
.ls-related{margin:19px 0 14px;border-top:1px solid var(--border-hi);padding-top:14px;max-width:100%;min-width:0;text-align:left}
.ls-heading,.ls-offer,.ls-arrows,.ls-math>div{display:flex;align-items:center;gap:8px}
.ls-heading{justify-content:space-between}
#panel .ls-related h3,#panel .ls-related h4{margin:0;color:var(--text);text-transform:none;letter-spacing:-.02em;font:710 20px/1.2 Chakra,Inter,sans-serif;text-wrap:balance}
.ls-arrows{gap:5px}
.ls-arrows button{border:1px solid var(--border-hi);border-radius:50%}
.ls-arrows button:disabled{opacity:.35}
.ls-offer{margin:9px 0;color:var(--text);font:550 13px/1.35 Inter,sans-serif}
.ls-related [hidden]{display:none!important}
.ls-related .ls-switch{font:500 13px/1.45 Inter,sans-serif;color:var(--muted);margin:7px 0 12px}
.ls-offer b{background:#c81830;color:white;padding:7px 9px;border-radius:9px;font:760 17px/1 Chakra,Inter,sans-serif}
.ls-rail{display:grid;grid-auto-columns:clamp(140px,43%,174px);grid-auto-flow:column;gap:10px;overflow-x:auto;overscroll-behavior-inline:contain;touch-action:pan-x pan-y pinch-zoom;scroll-snap-type:x mandatory;scrollbar-width:thin;scrollbar-color:var(--border-hi) transparent;padding:4px 0 10px}
.ls-rail:focus-visible,.ls-rail button:focus-visible{outline:2px solid var(--red-hi);outline-offset:-3px}
.ls-mini{scroll-snap-align:start;background:var(--surface);display:flex;flex-direction:column;border:1px solid var(--border-hi);border-radius:13px;overflow:hidden}
.ls-mini [data-ls-view]{color:var(--text);display:flex;flex-direction:column;align-items:stretch;background:none;padding:0 0 10px;border:0;flex:1;text-align:left}
.ls-mini [data-ls-view]>strong{font:700 16px/1.15 Chakra,Inter,sans-serif;padding:10px 9px 4px;overflow-wrap:anywhere}
.ls-mini [data-ls-view]>span:last-child{color:var(--muted);padding:0 9px;margin-top:auto;font:550 12px/1.3 Inter,sans-serif}
.ls-thumb{display:block;aspect-ratio:1.2;background:#090a0e;overflow:hidden;position:relative}
.ls-thumb img{display:block;object-fit:contain;width:100%;height:100%}
.ls-toggle{margin:0 6px 7px;border-radius:9px;padding:6px 2px;font-size:13px}
.ls-toggle[aria-pressed=true]{background:#bb162e;border-color:transparent;color:white}
.ls-toggle:disabled{opacity:.52}
.ls-compare{margin-top:7px;padding:13px}
#panel .ls-related h4{font-size:17px}
.ls-math>div{gap:6px;min-height:38px;font-size:13px;margin-top:3px}
.ls-math strong{margin-left:auto;white-space:nowrap;font-variant-numeric:tabular-nums}
.ls-math button,.ls-math i{display:block;min-width:42px;margin-right:-7px}
.ls-math .ls-total{border-top:1px solid var(--border-hi);font:730 17px/1.3 Chakra,Inter,sans-serif;min-height:44px;justify-content:space-between;flex-wrap:wrap}
.ls-compare p{font-size:12px}
#panel .inner.product:has(.ls-related){min-width:0}
#panel .actions .cta.ls-one span{white-space:normal;overflow-wrap:anywhere;font-size:14px;line-height:1.2;text-align:left}
#panel .actions .cta.ls-one span:before{display:none}
.ls-find .ls-input input[type=search]:focus-visible{outline:none}
.ls-find .ls-input:has(input:focus-visible){box-shadow:0 0 0 2px var(--gold,#ffbd64)}
@media(min-width:741px){
 [data-shelf=anime]{container:legends / inline-size}
 #shelf-anime{--ls-w:min(304px,100%)}
 @container legends (min-width:464px){#shelf-anime{--ls-w:calc((100% - 16px)/2)}}
 @container legends (min-width:704px){#shelf-anime{--ls-w:calc((100% - 32px)/3)}}
 @container legends (min-width:944px){#shelf-anime{--ls-w:calc((100% - 48px)/4)}}
 @container legends (min-width:1184px){#shelf-anime{--ls-w:calc((100% - 64px)/5)}}
 @container legends (min-width:1424px){#shelf-anime{--ls-w:calc((100% - 80px)/6)}}
 body[data-page=shop] #grid.shelves #shelf-anime.shelf-grid{display:grid;grid-template-columns:none;grid-auto-flow:column;grid-auto-columns:min(304px,var(--ls-w,244px));overflow-x:auto;overflow-y:hidden;scroll-snap-type:x mandatory;gap:16px;padding-bottom:12px}
 #panel .ls-cover .ls-art{max-height:none}
}
@media(max-width:520px){
 [data-shelf=anime] .ls-find{gap:4px;margin-bottom:9px}
 .ls-find .ls-input{flex:1;min-width:0}
 .ls-find:has(.ls-summary:not(:empty)){flex-wrap:wrap}
 .ls-find .ls-summary:not(:empty){padding:3px 0;min-width:48px;text-align:right}
}
`;
