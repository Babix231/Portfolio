// The lists behind the page. Longer texts are in index.html.

// Photos, in the order of the trip. at = latitude, longitude
export const PHOTOS = [
  { id: 'shibuya', src: 'assets/p-shibuya.webp', r: .75, where: 'Shibuya', when: 'Tokyo, May 2023', at: [35.66, 139.7] },
  { id: 'kl', src: 'assets/p-kl.webp', r: .75, where: 'Kuala Lumpur', when: 'June 2025', at: [3, 101.7] },
  { id: 'singapore', src: 'assets/p-singapore.webp', r: .75, where: 'Singapore', when: 'June 2025', at: [1.3, 103.8] },
  { id: 'shanghai', src: 'assets/p-shanghai.webp', r: .75, where: 'Shanghai', when: 'June 2025', at: [31.2, 121.5] },
  { id: 'algiers', src: 'assets/p-algiers.webp', r: 1000 / 1280, where: 'Algiers', when: 'November 2025', at: [36.7, 3.1] },
  { id: 'tokyo', src: 'assets/p-tokyo.webp', r: .75, where: 'Tokyo', when: 'January 2026', at: [35.7, 139.8] },
  { id: 'midi', src: 'assets/p-midi.webp', r: 1000 / 1303, where: 'Aiguille du Midi', when: 'February 2026, 3,775 m up', at: [45.9, 6.9] },
  { id: 'hanoi', src: 'assets/p-hanoi.webp', r: .75, where: 'Hanoi', when: 'April 2026', at: [21, 105.9] },
];

// Things on the desk. open = the world it opens. wide and tall = [x %, y %, width, turn].
export const THINGS = [
  { img: 'o-arm', ratio: 1.12, name: 'Robot arm', open: 'robot-arm', wide: [46, -7, 27, 0], tall: [42, -3, 62, 4] },
  { img: 'o-headphones', ratio: 900 / 929, name: 'Music', open: 'music', wide: [81, -6, 20, 14], tall: [-20, -5, 46, -16] },
  { photo: 'tokyo', wide: [-1.5, -9, 13.5, -9], tall: null },
  { photo: 'midi', wide: [6, 27, 17.5, -4], tall: [5, 55, 35, -5] },
  { photo: 'shanghai', wide: [85, 40, 12, 6], tall: [57, 57, 24, 6] },
  { photo: 'algiers', wide: [27.5, 74, 11.5, 5], tall: null },
  { photo: 'hanoi', wide: [91.5, 67, 11, -7], tall: null },
  { img: 's-dinky', ratio: .7, name: 'Dinky Arcade', open: 'games', arg: 'dinky-arcade', wide: [92.500, 24, 6, 8], tall: null },
  { img: 'o-handheld', ratio: 922 / 1164, name: 'Snake', open: 'snake', wide: [-1.5, 71, 14, 11], tall: [73, 77, 34, 9] },
  { img: 'o-cube', ratio: 620 / 632, name: 'Ray tracer', open: 'raytracer', wide: [16, 80, 10.5, -8], tall: [62, 90, 21, 0] },
  { img: 'o-skis', ratio: .255, name: 'Skiing', open: 'ski', wide: [74.500, 9, 8.2, 11], tall: [84, 44, 12.5, 7] },
  { sleeve: true, ratio: 1, name: 'Now playing', open: 'music', wide: [40.500, 73, 14, -5], tall: [12, 77, 27, -5] },
  { plush: true, ratio: 1, name: 'Don’t touch', wide: [55, 70.5, 12, 0], tall: [41, 74, 25, 0] },
  { img: 's-me', ratio: 0.572, name: 'About me', open: 'about', wide: [70.500, 64, 8.8, -4], tall: [39.500, 61, 15, 4] },
  { img: 'o-glasses', ratio: 760 / 489, name: 'About me', open: 'about', wide: [29, 2, 15.5, 7], tall: null },
  { img: 's-llama', ratio: .77, name: 'Loco Llama', open: 'games', arg: 'loco-llama', wide: [19.5, 11, 7, -9], tall: [60, 45, 16, 7] },
  { img: 's-grump', ratio: .82, name: 'Just a Grump', open: 'games', arg: 'just-a-grump', wide: [80, 77, 9.5, 7], tall: null },
  { img: 's-gorp', ratio: .79, name: 'Crop Circle', open: 'games', arg: 'crop-circle', wide: [64, 17, 7, 8], tall: null },
];

// The rigs come from the games themselves, with only the animations used here. view = the part of the scenery to show.
export const GAMES = [
  { id: 'loco-llama', name: 'Loco Llama', text: 'A piñata llama, dressed up for the Day of the Dead. Win on a cell and it lights up. Win on it again and it doubles.', motes: 'petals', view: [-1024, -573, 2048, 1146],
    back: [{ rig: 'fond-jour-nuit', play: ['jour', 'palmiers', 'fumee'] }], host: { rig: 'lama', h: 712, w: 430, idles: ['idle-regard', 'idle-oreille'], react: ['petit-gain', 'big-win', 'bonus', 'case-multipliee'] } },
  { id: 'just-a-grump', name: 'Just a Grump', text: 'Christmas, hosted by someone who came to steal it. He keeps his multipliers in a sack, and the sack only fills up.', motes: 'snow', view: [-1344, -760, 2688, 1520],
    back: [{ rig: 'just-a-grump-background', play: ['idle', 'neige', 'ambiance'] }], host: { rig: 'just-a-grump-mascotte', h: 690, w: 560, dx: -30, idles: ['idle-jongle', 'idle-eternue'], react: ['gain-danse', 'rire', 'gain-saut', 'gain-coucou', 'surpris'] } },
  { id: 'dinky-arcade', name: 'Dinky Arcade', text: 'A rubber hose cartoon runs his own seaside theatre. The slot keeps turning into a shooting gallery, a strength tester, a boss fight.', motes: 'confetti', view: [0, 0, 1920, 1080],
    back: [{ img: 'dinky-fond.webp', box: [-30, -17, 1980, 1114] }, { rig: 'theatre-jour', play: ['passages'] }, { rig: 'theatre-passages', play: ['passages-jour'] }], host: { rig: 'dinky', h: 420, w: 270, idles: ['idle-noeud', 'idle-moulinet'], react: ['gain', 'danse', 'surprise', 'gros-gain', 'victoire'] } },
  { id: 'crop-circle', name: 'Crop Circle', text: 'Gorp landed in a farmer’s field and stayed on holiday. Each win flattens the crop, and the circle doubles.', motes: 'fireflies', view: [0, 0, 1920, 1080],
    back: [{ img: 'crop-fond.webp', box: [0, 0, 1920, 1080] }], host: { rig: 'gorp', h: 650, w: 470, idles: ['gorgee'], react: ['salut-v', 'gorgee'] } },
];

// My music. video = the artist's or label's own upload on YouTube.
// apple = the song's number on Apple Music, where the cover and the 30 s extract come from. color, ink = the player's colours.
export const RECORDS = [
  { artist: 'Camila Cabello', title: 'I LUV IT', color: '#a9d3ea', ink: '#10202e', video: 'rDG-6Ue_Qbw', apple: 1745258030 },
  { artist: 'Don Toliver', title: 'VOGUE', color: '#26262a', ink: '#fff', video: '3WRzO0nFX4A', apple: 6842594052 },
  { artist: 'earfzilla', title: 'vintage vuitton', color: '#6d4527', ink: '#fff', video: 'oR30PyN0CPg', apple: 6813270355 },
  { artist: 'campthehills', title: 'freedom', color: '#f3d23c', ink: '#231d05', video: 'hPakgCdTGAA', apple: 1839328591 },
  { artist: 'daine', title: 'PQC', color: '#8fb6e6', ink: '#0f1d33', video: 'PuQJ4XEKpoU', apple: 6769934424 },
  { artist: 'fakemink', title: 'Night, Blooming Jasmine.', color: '#22305a', ink: '#fff', video: 'o3HWW9wxRWE', apple: 6804862326 },
  { artist: 'Tove Lo', title: 'Blood In Your Eyes', color: '#a51724', ink: '#fff', video: 'UqdOZmMQfSk', apple: 6839092005 },
];
