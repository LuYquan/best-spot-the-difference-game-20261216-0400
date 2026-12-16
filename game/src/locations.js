// The 12 places the developing photo album visits, 10 levels each.
// Each place owns a sky/ground palette, a backdrop silhouette style and the
// pool of object kinds that belong there, so every location reads at a glance
// and neighbouring screenshots never share a dominant colour.

export const LOCATIONS = [
  {
    name: 'Night Market', sky: ['#2b1b4d', '#5b2a6e'], ground: '#3a2350', band: '#241239',
    silhouette: 'stalls', accent: '#ffb347',
    kinds: ['lantern', 'stall', 'signboard', 'jar', 'crate', 'umbrella', 'teapot', 'cake', 'flag', 'bottle', 'hat', 'bell', 'balloon', 'chair'],
  },
  {
    name: 'Harbor Dawn', sky: ['#f7c873', '#f28c6b'], ground: '#2e6f8e', band: '#1d4e63',
    silhouette: 'harbor', accent: '#fff3d6',
    kinds: ['boat', 'anchor', 'crate', 'streetLamp', 'flag', 'bird', 'bottle', 'signboard', 'bell', 'hat', 'chair', 'kite', 'jar', 'cat'],
  },
  {
    name: 'Tea House', sky: ['#f3e2c2', '#e8c99a'], ground: '#8a5a3b', band: '#6e4529',
    silhouette: 'shelves', accent: '#a63d2f',
    kinds: ['teapot', 'jar', 'bookStack', 'chair', 'window', 'wallClock', 'pottedPlant', 'lantern', 'cake', 'bottle', 'signboard', 'cat', 'bell', 'door'],
  },
  {
    name: 'Botanical Glasshouse', sky: ['#cdeac0', '#8fd0a0'], ground: '#3f7a4a', band: '#2c5a36',
    silhouette: 'arches', accent: '#ff8fab',
    kinds: ['pottedPlant', 'tree', 'mushroom', 'bird', 'chair', 'jar', 'umbrella', 'tree', 'window', 'signboard', 'cat', 'hat', 'bottle', 'lantern'],
  },
  {
    name: 'Old Town Alley', sky: ['#f6d8a8', '#e8a87c'], ground: '#9c6644', band: '#7c4f33',
    silhouette: 'houses', accent: '#b23a48',
    kinds: ['window', 'door', 'streetLamp', 'bicycle', 'pottedPlant', 'signboard', 'cat', 'crate', 'flag', 'chair', 'lantern', 'hat', 'bookStack', 'wallClock'],
  },
  {
    name: 'Seaside Pier', sky: ['#aee3f5', '#5fb8d9'], ground: '#e8cf9a', band: '#c9a86a',
    silhouette: 'pier', accent: '#e4572e',
    kinds: ['umbrella', 'boat', 'balloon', 'kite', 'chair', 'crate', 'bird', 'hat', 'bottle', 'flag', 'anchor', 'cake', 'signboard', 'streetLamp'],
  },
  {
    name: 'Mountain Village', sky: ['#bcd9ea', '#7fb2d9'], ground: '#5d8a5a', band: '#456b44',
    silhouette: 'peaks', accent: '#d1495b',
    kinds: ['tree', 'door', 'window', 'crate', 'streetLamp', 'flag', 'mushroom', 'bicycle', 'cat', 'signboard', 'jar', 'chair', 'pottedPlant', 'bell'],
  },
  {
    name: 'Bookshop Lane', sky: ['#e6d7f2', '#b79ddb'], ground: '#6b4f8a', band: '#523a6b',
    silhouette: 'shelves', accent: '#f2c14e',
    kinds: ['bookStack', 'signboard', 'window', 'door', 'streetLamp', 'wallClock', 'chair', 'cat', 'lantern', 'jar', 'hat', 'teapot', 'pottedPlant', 'bicycle'],
  },
  {
    name: 'Festival Square', sky: ['#ffd9a0', '#ff9e7d'], ground: '#b5654d', band: '#8f4c38',
    silhouette: 'houses', accent: '#2a9d8f',
    kinds: ['flag', 'balloon', 'lantern', 'stall', 'cake', 'kite', 'bell', 'umbrella', 'hat', 'signboard', 'chair', 'crate', 'bird', 'bottle'],
  },
  {
    name: 'Desert Oasis', sky: ['#fbe3ae', '#f4b860'], ground: '#e0aa5e', band: '#c48a3f',
    silhouette: 'dunes', accent: '#1d7874',
    kinds: ['tree', 'jar', 'umbrella', 'crate', 'hat', 'bottle', 'signboard', 'chair', 'bird', 'teapot', 'flag', 'cat', 'mushroom', 'lantern'],
  },
  {
    name: 'Snowy Station', sky: ['#dfeef7', '#a8c8e0'], ground: '#eef4f8', band: '#c3d5e2',
    silhouette: 'houses', accent: '#c0392b',
    kinds: ['streetLamp', 'signboard', 'crate', 'wallClock', 'window', 'door', 'chair', 'hat', 'bookStack', 'bell', 'lantern', 'bicycle', 'cat', 'jar'],
  },
  {
    name: 'Coral Cove', sky: ['#b8f0e8', '#4fc3b8'], ground: '#f2dfae', band: '#d9be7f',
    silhouette: 'pier', accent: '#ef476f',
    kinds: ['boat', 'anchor', 'umbrella', 'kite', 'balloon', 'bird', 'bottle', 'hat', 'crate', 'flag', 'chair', 'cake', 'signboard', 'jar'],
  },
];
