// The lists behind the page. Longer texts are in index.html.

// Photos: where and when
export const PHOTOS = [
  { id: 'midi', src: 'assets/p-midi.webp', r: 1000 / 1303, where: 'Aiguille du Midi, 3,775 m', when: 'February 2026' },
  { id: 'tokyo', src: 'assets/p-tokyo.webp', r: .75, where: 'Tokyo, in a shop mirror', when: 'January 2026' },
  { id: 'algiers', src: 'assets/p-algiers.webp', r: 1000 / 1280, where: 'Algiers, Martyrs’ Memorial', when: 'November 2025' },
  { id: 'shanghai', src: 'assets/p-shanghai.webp', r: .75, where: 'Shanghai, Pudong', when: 'June 2025' },
  { id: 'kl', src: 'assets/p-kl.webp', r: .75, where: 'Kuala Lumpur', when: 'June 2025' },
];

// Things on the desk. open = the window it opens. wide and tall = [x %, y %, width, turn].
export const THINGS = [
  { img: 'o-arm', ratio: 1.12, name: 'Robot arm', open: 'robot-arm', wide: [46, -7, 27, 0], tall: [42, -3, 62, 4] },
  { img: 'o-headphones', ratio: 900 / 929, name: 'Music', open: 'music', wide: [80, -5, 21, 14], tall: [-20, -5, 46, -16] },
  { photo: 'tokyo', wide: [-1.5, -9, 13.5, -9], tall: null },
  { photo: 'midi', wide: [6, 27, 17.5, -4], tall: [5, 55, 35, -5] },
  { photo: 'shanghai', wide: [85, 40, 12, 6], tall: [66, 54, 29, 7] },
  { photo: 'algiers', wide: [27.5, 75, 11, 5], tall: null },
  { print: 'assets/p-wordle.webp', name: 'About me', open: 'about', wide: [71.500, 67, 13, -5], tall: [-6, 82, 29, -8] },
  { tablet: 'assets/w-recre.webp', name: 'Récré, party games', open: 'recre', wide: [39.5, 76, 21, -3], tall: null },
  { img: 'o-handheld', ratio: 922 / 1164, name: 'Snake', open: 'snake', wide: [-1.5, 71, 14, 11], tall: [73, 77, 34, 9] },
  { img: 'o-cube', ratio: 620 / 632, name: 'Ray tracer', open: 'raytracer', wide: [16, 80, 10.5, -8], tall: [50, 88, 24, 0] },
  { player: true, name: 'Music', open: 'music', wide: [61.5, 65.5, 9.4, 4], tall: [23, 76, 25, 4] },
  { img: 'o-glasses', ratio: 760 / 489, name: 'About me', open: 'about', wide: [29, 2, 15.5, 7], tall: null },
  { img: 's-llama', ratio: .77, name: 'Loco Llama', open: 'games', wide: [19.5, 11, 7, -9], tall: [40, 49, 20, 7] },
  { img: 's-grump', ratio: .82, name: 'Just a Grump', open: 'games', wide: [87, 78, 9.5, 8], tall: null },
  { img: 's-gorp', ratio: .79, name: 'Crop Circle', open: 'games', wide: [73.5, 24, 7, 8], tall: null },
];

export const GAMES = [
  { id: 'loco-llama', name: 'Loco Llama', sheet: { src: 'assets/llama.webp', w: 220, idle: 4, re: 1.3 } },
  { id: 'just-a-grump', name: 'Just a Grump', sheet: { src: 'assets/grump.webp', w: 341, idle: 4, re: 1.5 } },
  { id: 'dinky-arcade', name: 'Dinky Arcade', sheet: { src: 'assets/dinky.webp', w: 303, idle: 4, re: 2 } },
  { id: 'crop-circle', name: 'Crop Circle', sheet: { src: 'assets/gorp.webp', w: 312, idle: 8, re: 2 } },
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
