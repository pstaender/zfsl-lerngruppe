'use strict';

// Miro-Boards der Gruppen (Mindmaps). Entspricht miroboards.json, liegt aber als JS vor,
// weil JSON-Dateien unter file:// nicht per fetch() geladen werden können.
// Wird vor mindmaps.js geladen.
const MIRO_BOARDS = {
  'Gruppe 1': 'https://miro.com/app/board/uXjVHIRxMLA=/?share_link_id=598485967295',
  'Gruppe 2': 'https://miro.com/app/board/uXjVHIQ2fo8=/?share_link_id=675191405831',
  'Gruppe 3': 'https://miro.com/app/board/uXjVHIQ0F7I=/?share_link_id=427623653954',
  'Gruppe 4': 'https://miro.com/app/board/uXjVHIQloSE=/?share_link_id=39441434231',
};
