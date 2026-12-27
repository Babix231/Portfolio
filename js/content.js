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
  { img: 'o-headphones', wear: 'headphones', ratio: 900 / 929, name: 'Music', open: 'music', wide: [81, -6, 20, 14], tall: [-20, -5, 46, -16] },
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
  { img: 'o-glasses', wear: 'glasses', ratio: 760 / 489, name: 'About me', open: 'about', wide: [29, 2, 15.5, 7], tall: [22, 49, 30, -7] },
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

// About me, told while you scroll. at = date under the needle (to = it keeps moving while you read, end = the red line on the ruler goes further).
// cut = [picture, height, where my eyes are across it]: I stay in the same place, the rest changes. bg, ink, big = colours.
export const LIFE = [
  { word: 'Sabri', at: '2019-07', bg: '#1f46a8', ink: '#ffffff', big: '#f3ead2', title: 'I did not start with code', text: 'Scroll, and I will show you how I got here.' },
  { word: 'Metz', at: '2019-09', to: '2021-06', bg: '#f0b72a', ink: '#171b3c', big: '#fff3cf', scene: 'school', title: 'High school, in sales', text: 'I learned to sell, and passed my vocational baccalaureate in sales with honours. In 2020 I also drew flyers for an agency in town, and looked after its website.' },
  { word: 'Nancy', at: '2021-10', bg: '#171b3c', ink: '#ffffff', big: '#4560f0', scene: 'code', title: 'Epitech', text: 'From sales to C. No lectures, just projects, one after the other.' },
  { word: 'Tokyo', at: '2023-05', bg: '#f2583e', ink: '#ffffff', big: '#ffd3c4', cut: ['shibuya', 82.7, .492], photo: 'shibuya', title: 'First time in Japan', text: 'Shibuya at night. I am very serious about it.' },
  { word: 'Foyer', at: '2024-03', to: '2024-09', bg: '#dfe3e4', ink: '#171b3c', big: '#d11b28', scene: 'badge', badge: 'Software engineer intern', title: 'Into a real company', text: 'Software engineer intern in Luxembourg, working with Angular. Four months in spring, then two more at the end of summer.' },
  { word: 'Malaysia', at: '2024-10', to: '2025-06', bg: '#ffd02b', ink: '#171b3c', big: '#1c46c4', cut: ['kl', 72.8, .355], photo: 'kl', title: 'Fourth year, far away', text: 'I spent it at a university in Kuala Lumpur, studying data and artificial intelligence.' },
  { word: 'Singapore', at: '2025-06-21', bg: '#0d1130', ink: '#ffffff', big: '#6f5cff', cut: ['singapore', 65.5, .35], photo: 'singapore', title: 'Next door', text: 'Same shirt, same headphones, another country.' },
  { word: 'Shanghai', at: '2025-06-26', bg: '#43217f', ink: '#ffffff', big: '#ff9cc2', cut: ['shanghai', 81.2, .585], photo: 'shanghai', title: 'Five days later', text: 'Pudong, with all its lights on.' },
  { word: 'Foyer', at: '2025-09', to: '2025-10', end: '2026-02', bg: '#c9c4f8', ink: '#171b3c', big: '#d11b28', scene: 'badge', badge: 'Software engineer intern, again', title: 'Back at Foyer', text: 'Six months this time, with a few trips in between.' },
  { word: 'Algiers', at: '2025-11-19', bg: '#eef4ef', ink: '#10301f', big: '#0c7d49', cut: ['algiers', 80, .314], photo: 'algiers', title: 'Martyrs’ Memorial', text: 'In November, once the sun was down.' },
  { word: 'Tokyo', at: '2026-01-12', bg: '#f8bccd', ink: '#3a0a1c', big: '#cf1430', cut: ['tokyo', 76.7, .447], photo: 'tokyo', title: 'Tokyo, again', text: 'Three years on, with a lot more hair. That is a shop mirror.' },
  { word: '3,775 m', at: '2026-02-01', bg: '#7db9ef', ink: '#0d2447', big: '#ffffff', cut: ['midi', 88.3, .379], photo: 'midi', snow: true, title: 'Aiguille du Midi', text: 'Up where it is cold. I ski, freestyle and freeride, so I was happy.' },
  { word: 'Hanoi', at: '2026-04-25', bg: '#c5161d', ink: '#ffffff', big: '#ffd21f', cut: ['hanoi', 72.7, .505], photo: 'hanoi', title: 'Vietnam', text: 'The shirt came back too. One street, and more scooters than I could count.' },
  { word: 'Belval', at: '2026-06', to: '2026-11', bg: '#17483c', ink: '#ffffff', big: '#a9e0c4', scene: 'badge', badge: 'DevSecOps and AI intern', title: 'The last one before graduating', text: 'Six months in Luxembourg at CACEIS, a bank, where I worked on the platform that tests its software.' },
  { word: 'Now', at: '2026-12', bg: '#f3ead2', ink: '#171b3c', big: '#1f46a8', cut: ['me', 94, 0], scene: 'now', title: 'A bit of everything', text: 'Games with my studio, robots, 3D, websites. And the next trip.', mail: true },
];
