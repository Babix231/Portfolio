// The lists behind the page. Longer texts are in index.html.

// Photos: where and when
export const PHOTOS = [
  { id: 'midi', src: 'assets/p-midi.webp', r: 1000 / 1303, where: 'Aiguille du Midi, 3,775 m', when: 'February 2026' },
  { id: 'tokyo', src: 'assets/p-tokyo.webp', r: .75, where: 'Tokyo, in a shop mirror', when: 'January 2026' },
  { id: 'algiers', src: 'assets/p-algiers.webp', r: 1000 / 1280, where: 'Algiers, Martyrs’ Memorial', when: 'November 2025' },
  { id: 'shanghai', src: 'assets/p-shanghai.webp', r: .75, where: 'Shanghai, Pudong', when: 'June 2025' },
  { id: 'kl', src: 'assets/p-kl.webp', r: .75, where: 'Kuala Lumpur', when: 'June 2025' },
];

// Things on the desk. wide and tall = [x %, y %, width, turn]. to = section, photo = opens the photo.
export const THINGS = [
  { img: 'o-jersey', ratio: 780 / 957, name: 'My jersey', wide: [-4, -13, 21, -13], tall: [-22, -7, 50, -14] },
  { img: 'o-arm', ratio: 1.12, name: 'Robot arm', to: 'robot-arm', wide: [47, -7, 26, 0], tall: [40, -4, 62, 4] },
  { img: 'o-headphones', ratio: 900 / 929, name: 'What I listen to', to: 'music', wide: [80, -5, 21, 14], tall: [68, 56, 46, 12] },
  { photo: 'midi', wide: [5.5, 29, 17.5, -4], tall: [6, 60, 37, -5] },
  { photo: 'shanghai', wide: [84.5, 39, 12, 6], tall: [40, 66, 28, 5] },
  { photo: 'algiers', wide: [25.5, 69, 11.5, 5], tall: null },
  { img: 'o-scarf', ratio: 800 / 807, name: 'SABR', to: 'sabr', wide: [37.5, 72, 17, -7], tall: [-8, 85, 38, -8] },
  { img: 'o-handheld', ratio: 922 / 1164, name: 'Snake', to: 'arcade', wide: [-1.5, 71, 14, 11], tall: [72, 78, 36, 9] },
  { img: 'o-cube', ratio: 620 / 632, name: 'Ray tracer', to: 'raytracer', wide: [16.5, 80, 10.5, -8], tall: [34, 89, 27, 0] },
  { img: 'o-deck', ratio: 1019 / 808, name: 'What I listen to', to: 'music', wide: [68, 70, 27, -3], tall: null },
  { phone: 'assets/w-startjobs-phone.webp', name: 'Start&Jobs', to: 'start-jobs', wide: [57, 66, 9.5, 4], tall: null },
  { img: 'o-glasses', ratio: 760 / 489, name: 'My glasses', wide: [30, 1, 15.5, 7], tall: [0, 45, 36, -8] },
  { img: 's-llama', ratio: .77, name: 'Loco Llama', to: 'games', wide: [23.5, 16, 7, -9], tall: [38, 48, 21, 7] },
  { img: 's-gorp', ratio: .79, name: 'Crop Circle', to: 'games', wide: [74, 24, 7, 8], tall: null },
];

export const GAMES = [
  { id: 'loco-llama', name: 'Loco Llama', sheet: { src: 'assets/llama.webp', w: 220, idle: 4, re: 1.3 } },
  { id: 'just-a-grump', name: 'Just a Grump', sheet: { src: 'assets/grump.webp', w: 341, idle: 4, re: 1.5 } },
  { id: 'dinky-arcade', name: 'Dinky Arcade', sheet: { src: 'assets/dinky.webp', w: 303, idle: 4, re: 2 } },
  { id: 'crop-circle', name: 'Crop Circle', sheet: { src: 'assets/gorp.webp', w: 312, idle: 8, re: 2 } },
];

// My records. video = the artist's or label's own upload on YouTube.
// The cover and the 30 s extract are found on Apple's catalogue from the artist and title (js/player.js),
// or from apple, its number there, when the search does not find it.
export const RECORDS = [
  { artist: 'Camila Cabello', title: 'I LUV IT', color: '#8fc7e8', video: 'rDG-6Ue_Qbw' },
  { artist: 'Don Toliver', title: 'VOGUE', color: '#1c1c1f', ink: '#fff', video: '3WRzO0nFX4A' },
  { artist: 'earfzilla', title: 'vintage vuitton', color: '#8a5a34', ink: '#fff', video: 'oR30PyN0CPg', apple: '6813270355' },
  { artist: 'campthehills', title: 'freedom', color: '#5f7f5a', ink: '#fff', video: 'hPakgCdTGAA' },
  { artist: 'daine', title: 'PQC', color: '#e85c9b', video: 'PuQJ4XEKpoU' },
  { artist: 'fakemink', title: 'Night, Blooming Jasmine.', color: '#26345c', ink: '#fff', video: 'o3HWW9wxRWE', apple: '6804862326,6804863659' },
  { artist: 'Tove Lo', title: 'Blood In Your Eyes', color: '#c0202b', ink: '#fff', video: 'UqdOZmMQfSk', apple: '6839092005,6831700338' },
];
