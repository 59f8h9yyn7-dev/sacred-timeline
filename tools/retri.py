#!/usr/bin/env python3
"""I retro delle carte dell'album: ritaglia i loghi dalle foto mandate dall'utente (26/12/2026), li ripulisce e li colora.
   python3 tools/retri.py <cartella con B.webp C.webp D.webp F.webp P.jpg>  ->  retro/<chiave>-v1.webp e i colori in data/retri.json
   Cache-first: cambiando un'immagine alzare V. Le regole (chi prende quale logo) stanno in data/retri.json e si scrivono qui sotto."""
import json, os, sys, cv2, numpy as np
from PIL import Image
V = 2; S = 880; src = sys.argv[1]; os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
G = {k: cv2.cvtColor(np.array(Image.open(f'{src}/{f}').convert('RGB')), cv2.COLOR_RGB2GRAY) for k, f in dict(B='B.webp', C='C.webp', D='D.webp', F='F.webp', P='P.jpg').items()}
c = lambda x, y: ('C', x * 100 + 6, y * 100 + 6, 88, 88)
# chiave: (dove sta, tinta, colore del segno, colore dentro, colore dei particolari piccoli)
L = {
 'iron': (('F',337,60,111,111),'c3151b','570709','ffd02e',None), 'arco': (('D',300,198,296,296),'a8141a','10242f','8fe9ff',None),
 'cap': (('B',314,101,145,145),'1c3fae','c81e2b','ffffff',None), 'thor': (('F',472,60,111,111),'1f69ab','0b1d38','cdeaff',None),
 'loki': (('D',297,1184,295,346),'1c6e36','08240f','f3c63e',None), 'hulk': (('F',606,60,111,111),'3d9a2b','103a11','b9ea4a',None),
 'gamma': (('D',633,1206,300,300),'5c9c1c','15300a','dcff5e',None), 'widow': (('B',468,100,145,147),'1b1c20','da1d24','0c0c0e',None),
 'hawk': (('F',68,234,111,111),'5b2b88','1c0b30','d9b6ff',None), 'falcon': (('F',741,60,111,111),'b01f29','2b0609','ffffff',None),
 'war': (('F',875,60,111,111),'59626d','14171b','e6ebf0',None), 'ant': (('F',203,232,111,113),'b3141a','1b0405','f5f3f0',None),
 'wasp': (('D',300,869,296,296),'dc9d17','221805','ffe47d',None), 'panther': (('F',472,234,111,111),'44227c','0c0617','c0a5ff',None),
 'vision': (('F',741,234,111,111),'8f1a3b','230611','f6d94c',None), 'strange': (('F',876,236,111,111),'20408f','0a1230','ffb740',None),
 'spider': (('D',639,533,296,297),'c5161d','13070a','ffffff','d61d26'), 'ragno': (('D',300,534,296,296),'26358c','0a0d26','e2262e',None),
 'miles': (('F',203,408,111,111),'1a1b20','0a0a0c','e3222b','ffffff'), 'gwen': (('F',340,406,111,113),'e85a9c','2c0f42','ffffff',None),
 'venom': (('B',785,596,149,149),'4b5260','08090c','ffffff',None), 'carnage': (('B',785,596,149,149),'c4141b','1c0305','ff8a5c',None),
 'fury': (c(4,0),'3a3f47','0d0e11','e9e3d6',None), 'shield': (('D',953,198,296,296),'24456f','0b1a2d','cfe2f6',None),
 'hydra': (('B',620,594,146,145),'1e6130','081c0d','a8e36d',None), 'ave': (('B',618,412,152,176),'2a3585','ffffff','6c7ff0',None),
 'guard': (('F',203,582,111,111),'5b2578','1a0828','ffb43f',None), 'lord': (c(6,3),'94331d','1e0906','ffa246',None),
 'gamora': (c(8,3),'2f8a4a','0a2413','c9f7a6',None), 'drax': (c(10,3),'5d8f8a','0d2321','d7f2ec',None), 'groot': (c(1,4),'7a5230','20120a','e8c48c',None), 'rocket': (c(3,4),'c8661c','241005','ffe0b0',None),
 'nova': (('F',875,582,111,111),'16357c','ffd23f','0b1c47',None), 'ravager': (c(6,4),'7d1b1b','210505','ffb762',None),
 'xmen': (('D',953,869,296,296),'2350c0','100e08','ffd91f',None), 'wolv': (('P',1008,30,146,160),'f0c30f','0c0b08','ffffff',None), 'fenice': (('D',1268,868,304,284),'a5170f','ffc531','ffc531',None),
 'dead': (('B',314,594,145,145),'c1121a','0d090a','d81a22','ffffff'), 'ff': (('B',147,101,146,145),'1d72d6','ffffff','0c3f8e',None),
 'cm': (('B',314,265,145,145),'1d429b','f8c72f','b71926',None), 'msm': (('F',741,582,111,111),'c62a31','14204f','ffd23f',None),
 'pun': (('D',639,198,296,296),'34373d','08080a','f5f2ea',None), 'dd': (('B',314,429,145,146),'8f1015','1b0204','e4272e',None),
 'luke': (('F',203,756,111,111),'d5961a','1d1405','ffe58a',None), 'jess': (('F',337,756,111,111),'50307c','120a1f','cdb0ff',None), 'elek': (('F',472,756,111,111),'a2121a','120304','ff6a5c',None), 'fist': (('F',741,756,111,111),'1f7d3e','08230f','ffd544',None),
 'moon': (('D',1280,534,296,296),'343944','f7f4ea','12151b',None), 'ghost': (('F',337,582,111,111),'b43c0b','1a0803','ffcb3f',None), 'inverno': (('D',639,869,296,296),'4a525d','101216','dfe5ec',None),
 'witch': (('D',1280,1211,296,296),'a3132e','29030c','ff7a93',None), 'quick': (c(9,4),'2b8cc2','08202f','dbf4ff',None), 'anelli': (('D',949,530,288,292),'8f1b15','ffd46c','8f1b15',None),
}
DISCO = {'ant', 'venom', 'carnage', 'fury', 'lord', 'cm'} # il disegno tocca il bordo: dentro è tutto il cerchio
rgb = lambda h: np.array([int(h[i:i+2], 16) for i in (0, 2, 4)], float)
for k, (r, bg, ink, fill, small) in L.items():
    g, x, y, w, h = r; p = max(2, w // 40); a = G[g]; a = cv2.copyMakeBorder(a, 20, 20, 20, 20, cv2.BORDER_REPLICATE)[y + 20 - p:y + h + 20 + p, x + 20 - p:x + w + 20 + p]
    f = S / max(a.shape); big = cv2.resize(a.astype('f4'), None, fx=f, fy=f, interpolation=cv2.INTER_CUBIC if f > 1 else cv2.INTER_AREA); z = max(0.8, f * 0.42); big = cv2.GaussianBlur(big, (0, 0), z)
    th = 62 if g == 'P' else 128; m = np.clip((th - big) / (14 if f > 3 else 34) + 0.5, 0, 1)
    hard = (m > 0.5).astype('u1'); n, lb, st, _ = cv2.connectedComponentsWithStats(hard)
    for i in range(1, n):
        if st[i][4] < (1200 if g == 'P' else 34): m[lb == i] = 0; hard[lb == i] = 0
    pad = np.pad(hard, 1); ff = pad.copy(); cv2.floodFill(ff, None, (0, 0), 2, flags=4); inn = ((ff[1:-1, 1:-1] == 0)).astype('u1')
    if k in DISCO:
        ys, xs = np.nonzero(hard); q = (xs.max() + xs.min()) / 2, ys.max() - (xs.max() - xs.min()) / 2, (xs.max() - xs.min()) / 2 - 3; yy, xx = np.mgrid[:m.shape[0], :m.shape[1]]; inn = (((xx - q[0]) ** 2 + (yy - q[1]) ** 2 < q[2] ** 2) & (hard == 0)).astype('u1') | inn
    col = np.zeros((*m.shape, 3)) + rgb(ink); fa = np.zeros(m.shape); n, lb, st, _ = cv2.connectedComponentsWithStats(inn, connectivity=4)
    F = np.zeros((*m.shape, 3)) + rgb(fill); tot = inn.sum() or 1
    if small:
        for i in range(1, n):
            if st[i][4] < tot * 0.09: F[cv2.dilate((lb == i).astype('u1'), np.ones((7, 7))) > 0] = rgb(small)
    fa = cv2.dilate(inn, np.ones((3, 3))).astype(float); al = np.maximum(m, fa); out = F * (1 - m[..., None]) + col * m[..., None]; out[fa == 0] = rgb(ink)
    im = Image.fromarray(np.dstack([out, al * 255]).round().clip(0, 255).astype('u1'), 'RGBA'); im = im.crop(im.getbbox()); im.save(f'retro/{k}-v{V}.webp', quality=88, method=6); L[k] = [bg, round(im.width / im.height, 3)]
# la grana dei poster: macchie e graffi in grigio, da stendere sopra la tinta
rs = np.random.default_rng(616); T = np.zeros((1120, 800), 'f4')
for s, q in ((140, 1.0), (52, .8), (18, .55), (4, .35), (1.2, .22)): n = cv2.GaussianBlur(rs.normal(size=T.shape).astype('f4'), (0, 0), s); T += n / n.std() * q
T = 128 + T * 24
for _ in range(70):
    x, y, t, l = rs.uniform(0, 800), rs.uniform(0, 1120), rs.normal(1.5, .5), rs.uniform(20, 180); cv2.line(T, (int(x), int(y)), (int(x + l * np.cos(t)), int(y + l * np.sin(t))), float(rs.choice([60, 205])), 1, cv2.LINE_AA)
Image.fromarray(T.clip(0, 255).astype('u1')).save(f'retro/grana-v{V}.webp', quality=70, method=6)
# chi prende quale logo: prima l'alias (o il nome), poi l'affiliazione, poi il titolo del debutto; altrimenti il logo del suo titolo
NOME = [
 ['iron', r'^(iron man|superior iron man|mech.?iron man|ironheart|rescue|iron monger|iron lad|iron legion)'], ['war', r'^(war machine|iron patriot|mecha.?war machine)'], ['arco', r'^(whiplash|crimson dynamo|j\.a\.r\.v\.i\.s|f\.r\.i\.d\.a\.y|jarvis|friday|d\.u\.m|dum-e|howard stark|harold .*hogan|happy hogan|virginia .*potts|pepper potts|justin hammer|madame masque|blizzard|living laser|mandarino|il mandarino|mandarin|ho yinsen|morgan stark|maria stark|edwin jarvis)'],
 ['inverno', r'^(winter soldier|soldato d.inverno|white wolf|bucky|james .*barnes)'], ['falcon', r'^(falcon|joaquin torres|sam wilson)'], ['cap', r'^(captain america|capitan america|nomad|captain carter|capitan carter|u\.?s\.? agent|patriot$|peggy carter|steve rogers|hydra stomper|isaiah bradley|sharon carter|john walker)'], ['hydra', r'^(red skull|teschio rosso|crossbones|barone (zemo|strucker)|baron (zemo|strucker)|arnim zola|madame hydra|viper$|hive$)'],
 ['thor', r'^(thor|mighty thor|dio del tuono|valchiria|valkyrie|odin|heimdall|lady sif|sif$|beta ray bill|enchantress|incantatrice|esecutore|executioner|malekith|surtur|skurge|volstagg|fandral|hogun|frigga|korg|miek|fenris|gorr|jane foster|erik selvig|darcy lewis|hela|dea della morte)'], ['loki', r'^(loki|sylvie|.*\bloki\b|dio degli inganni|dio delle storie)'],
 ['hulk', r'^(hulk|smart hulk|she-hulk|a-bomb|skaar|joe fixit|bruce banner|robert bruce banner|david bruce banner|jennifer walters|rick jones|betty ross|elizabeth ross)'], ['gamma', r'^(abomin|leader$|il capo|red hulk|hulk rosso|doc samson|absorbing man|uomo assorbente|wendigo|general.* ross|thaddeus)'],
 ['widow', r'^(black widow|vedova nera|natasha romanoff|yelena|red guardian|melina|mecha.?(black widow|red guardian)|dreykov|taskmaster)'], ['hawk', r'^(hawkeye|occhio di falco|ronin|clint barton|kate bishop|mockingbird|swordsman)'],
 ['ant', r'^(ant-man|giant-man|yellowjacket|goliath|scott lang|hank pym|cassie lang|stature|stinger)'], ['wasp', r'^(wasp|hope van dyne|janet van dyne)'], ['panther', r'^(black panther|killmonger|golden jaguar|shuri|t.challa|okoye|klaw|m.baku|man-ape|white wolf|dora milaje|nakia|t.chaka)'],
 ['vision', r'^(vision|visione|white vision|ultron|infinity ultron|jocasta)'], ['witch', r'^(scarlet witch|scarlet$|wanda maximoff|agatha|wiccan|wanda)'], ['quick', r'^(quicksilver|pietro maximoff|speed$)'], ['strange', r'^(doctor strange|dottor strange|strange|supreme strange|.*stephen strange|wong$|clea|barone mordo|baron mordo|mordo|dormammu|antico|the ancient one|america chavez|miss america|.*sorcerer supreme|brother voodoo|christine palmer|zelma|nightmare)'],
 ['miles', r'^(miles morales|prowler|aaron davis|kid arachnid|jefferson davis|rio morales|spot$)'], ['gwen', r'^(spider-gwen|ghost-spider|spider-woman \(gwen|gwen stacy)'], ['carnage', r'^(carnage|cletus kasady|toxin|shriek|scream$)'], ['venom', r'^(venom|eddie brock|agent venom|anti-venom|riot|knull|.*symbiot|.*simbiot)'],
 ['spider', r'^(spider-man|\(chibi\) peter parker|peter parker|.*spider-man|spider-ham|scarlet spider|ben reilly|peni parker|spider-punk|spider-man 2099|iron spider)'],
 ['ragno', r'^(spider-|rocket racer|mysterio|kingpin of spider|rhino|shocker|green goblin|goblin|hobgoblin|harry osborn|norman osborn|electro|kraven|sandman|uomo sabbia|lizard|black cat|gatta nera|felicia hardy|silver sable|vulture|avvoltoio|scorpion|scorpione|tombstone|tinkerer|camaleonte|chameleon|silvermane|doctor octopus|doc ock|dottor octopus|boomerang|beetle|madame web|morbius|hammerhead|hydro-man|molten man|silk$|jackal|mary jane|michelle jones|ned leeds|may parker|zia may|ben parker|j\. jonah|flash thompson|.*otto octavius|robbie robertson|betty brant|white rabbit|big wheel|big man|smythe|spider)'],
 ['dead', r'^(deadpool|wade wilson|headpool|lady deadpool|kidpool|dogpool|nicepool|.*pool$|blind al|vanessa carlysle|dopinder|weasel|negasonic|peter wisdom)'], ['wolv', r'^(wolverine|arma x|weapon x|x-23|laura$|laura (kinney|howlett)|james logan|logan|james howlett|sabretooth|victor creed|lady deathstrike|omega red|daken|.*wolverine)'],
 ['fenice', r'^(phoenix|dark phoenix|fenice|jean grey|marvel girl|madelyne)'], ['xmen', r'^(professor x|professore x|magneto|gambit|rogue|storm|tempesta|cyclops|ciclope|beast$|la bestia|bestia|iceman|uomo ghiaccio|nightcrawler|colossus|colosso|jubilee|psylocke|mystica|mystique|juggernaut|fenomeno|toad|pyro|blob|avalanche|emma frost|white queen|bishop|cable|domino|shadowcat|kitty pryde|havok|polaris|angel$|angelo|archangel|warren worthington|forge|apocalisse|apocalypse|mister sinister|sinistro|sauron|sunfire|dazzler|wolfsbane|cannonball|multiple man|banshee|longshot|mojo|sentinel|.*sentinella|bolivar trask|mastermind|sunspot|magma|magik|boom-boom|callisto|leech|x-man|nimrod|master mold|charles xavier|erik lehnsherr|moira|lockheed|morph|william stryker|deathbird|lilandra)'],
 ['ff', r'^(mister fantastic|mr\.? fantastic|invisible woman|donna invisibile|human torch|torcia umana|the thing|la cosa|ben grimm|reed richards|sue storm|susan storm|johnny storm|doctor doom|dottor destino|destino|silver surfer|galactus|uomo talpa|mole man|super-skrull|alicia masters|puppet master|h\.?e\.?r\.?b\.?i\.?e|terrax|annihilus|franklin richards|trapster|wizard$|il mago|victor von doom|blastaar|nova \(frankie|frankie raye|firelord|diablo)'],
 ['cm', r'^(captain marvel|capitan marvel|binary|photon|carol danvers|monica rambeau|maria rambeau|mar-vell|goose|ronan|l.accusatore)'], ['msm', r'^(ms\.? marvel|kamala|bruno carrelli|muneeba|nakia bahadir)'],
 ['lord', r'^(star-lord|starlord|peter quill)'], ['gamora', r'^gamora'], ['drax', r'^(drax|il distruttore|the destroyer)'], ['groot', r'^(groot|king groot|baby groot|teen groot)'], ['rocket', r'^(rocket|lylla|cosmo)'], ['ravager', r'^(yondu|kraglin|taserface)'], ['guard', r'^(mantis|nebula|adam warlock|ego$|ayesha|phyla|high evolutionary|alto evoluzionario|collezionista|il collezionista|howard the duck|.*guardiani)'], ['nova', r'^(nova$|kid nova|richard rider|sam alexander|nova prime|rhomann|irani)'], [None, r'^(thanos|il titano folle|corvus glaive|proxima midnight|ebony maw|cull obsidian|black dwarf|fauce d.ebano|supergiant)'],
 ['pun', r'^(punisher|the punisher|frank castle|jigsaw|microchip|micro$)'], ['elek', r'^(elektra|stick)'], ['dd', r'^(daredevil|matt murdock|kingpin|wilson fisk|bullseye|karen page|.*foggy|vanessa (fisk|marianna)|echo|muse|gladiator|white tiger|maya lopez)'], ['luke', r'^(luke cage|power man|claire temple|misty knight|cottonmouth|black mariah|diamondback|shades|bushmaster)'], ['jess', r'^(jessica jones|jewel|kilgrave|purple man|patricia|trish walker|hellcat|jeri hogarth|malcolm ducasse)'], ['fist', r'^(iron fist|danny rand|colleen wing|davos|steel serpent|figlia del drago)'],
 ['moon', r'^(moon knight|marc spector|steven grant|jake lockley|mr\. knight|khonshu|scarlet scarab|layla|arthur harrow)'], ['ghost', r'^(ghost rider|johnny blaze|robbie reyes|mephisto|mefisto|blackheart|zarathos|carter slade)'], ['anelli', r'^(shang-chi|wenwu|xialing|katy chen|razor fist|death dealer|trevor slattery|morris)'], ['shield', r'^(nick fury|sir nicholas fury|phil coulson|maria hill|quake|daisy johnson|melinda may|leo fitz|jemma simmons|jasper sitwell|graviton|deathlok|slingshot|la cavalleria|timothy .*dugan|dum dum|gabe jones|alexander pierce|grant ward)'],
]
AFF = [
 ['xmen', r'x-men|mutant|x-force|confraternita|morlock|genosha|summerland|hellfire|club infernale|generation x|cavalieri di apocalisse|shi.ar|circolo interno|team x|arma x'], ['dead', r'deadpool'], ['thor', r'asgard|tre guerrieri|valchirie|jotun'], ['strange', r'kamar-taj|dimensione oscura|illuminati'], ['panther', r'wakanda|dora milaje'], ['ff', r'fantastic|latveria|baxter'], ['guard', r'guardiani della galassia'], ['ravager', r'ravager'], [None, r'ordine nero|black order'], ['nova', r'nova corps'], ['cm', r'kree|starforce|skrull'], ['msm', r'clandestini'],
 ['ragno', r'oscorp|spider|daily bugle|midtown|sinistri sei|f\.e\.a\.s\.t'], ['arco', r'stark industries|a\.i\.m'], ['widow', r'stanza rossa'], ['witch', r'congrega|westview'], ['elek', r'la mano'], ['fist', r'rand enterprises|k.un'], ['dd', r'nelson|kingpin|wilson fisk|famiglia lopez'], ['anelli', r'dieci anelli|ta lo'], ['jess', r'\bigh\b'], ['moon', r'ennead'], ['hydra', r'hydra'], ['cap', r's\.s\.r|howling commandos|flag smashers'], ['shield', r's\.?h\.?i\.?e\.?l\.?d|consiglio mondiale|s\.w\.o\.r\.d'], ['ave', r'avengers|thunderbolts|defenders'],
]
TIT = [
 ['dead', r'deadpool'], ['wolv', r'wolverine|^logan|^x2'], ['xmen', r'x-men|new mutants|mutant x|generation x|the gifted|legion'], ['iron', r'iron man|ironheart'], ['cap', r'captain america|agent carter|falcon and'], ['thor', r'thor'], ['loki', r'loki'], ['hulk', r'hulk'], ['widow', r'black widow'], ['hawk', r'hawkeye'], ['ant', r'ant-man'], ['panther', r'black panther|wakanda'], ['witch', r'wandavision|agatha'], ['vision', r'visionquest'], ['strange', r'doctor strange|dr\. strange'], ['venom', r'venom|carnage'], ['spider', r'spider|friend or foe|web of shadows|shattered dim|edge of time'], ['guard', r'guardiani|guardians|groot'], ['cm', r'captain marvel|the marvels|secret invasion'], ['msm', r'ms\. marvel'], ['anelli', r'shang-chi'], ['ff', r'fantastic|silver surfer'], ['pun', r'punisher'], ['dd', r'daredevil|echo'], ['elek', r'elektra'], ['luke', r'luke cage'], ['jess', r'jessica jones'], ['fist', r'iron fist'], ['moon', r'moon knight'], ['ghost', r'ghost rider'], ['shield', r's\.h\.i\.e\.l\.d|nick fury|item 47'], ['ave', r'avengers|vendicatori|ultimate alliance|defenders|thunderbolts|super hero squad|super heroes'],
]
json.dump({'v': V, 'f': L, 'nome': NOME, 'aff': AFF, 'tit': TIT}, open('data/retri.json', 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
print(len(L), 'loghi')
