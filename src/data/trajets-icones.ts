// Icônes au trait des trajets, dessinées dans un carré de 24.
export const icones = {
  telephone: '<rect x="7" y="2.5" width="10" height="19" rx="2"/><path d="M11 18.5h2"/>',
  demande: '<path d="M4 5h16v11H9l-5 4z"/><path d="M12 7.8v5.4M9.3 10.5h5.4"/>',
  loupe: '<circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5.5 5.5"/>',
  liste: '<path d="M9 6h11M9 12h11M9 18h11"/><path d="M4 6h1M4 12h1M4 18h1"/>',
  arrivee: '<path d="M12 3v11M7.5 10 12 14.5 16.5 10"/><path d="M4 15v5h16v-5"/>',
  soustitres: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M6.5 15h6M15 15h2.500M6.5 11.500h3M12 11.500h5.5"/>',
  lecture: '<circle cx="12" cy="12" r="9"/><path d="M10 8.500v7l5.5-3.500z"/>',
  tele: '<rect x="2.5" y="4.5" width="19" height="12.5" rx="1.5"/><path d="M8 20.500h8"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c5 5.5 5 12.5 0 18M12 3c-5 5.5-5 12.5 0 18"/>',
  nuage: '<path d="M7 18.500a4.5 4.5 0 0 1-.4-9A6 6 0 0 1 18 10.700a4 4 0 0 1-.5 7.800z"/>',
  aiguillage: '<path d="M3 12h5l5-6h7M8 12l5 6h7"/><path d="m17.5 3.5 2.5 2.5-2.5 2.500M17.5 15.500l2.5 2.5-2.5 2.5"/>',
  cle: '<circle cx="7.5" cy="15.5" r="4.5"/><path d="m11 12 8.5-8.500M16 7l3 3"/>',
  tunnel: '<path d="M3 20v-7a9 9 0 0 1 18 0v7"/><path d="M8 20v-6.500a4 4 0 0 1 8 0V20M2 20h20"/>',
  serveur: '<rect x="3" y="4" width="18" height="7" rx="1.5"/><rect x="3" y="13" width="18" height="7" rx="1.5"/><path d="M7 7.500h.01M7 16.500h.01M11 7.500h6M11 16.500h6"/>',
  page: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 8.500h18M8.5 14.500l2.5 2.5 4.5-5"/>',
  base: '<ellipse cx="12" cy="5.5" rx="8" ry="3"/><path d="M4 5.500v13c0 1.7 3.6 3 8 3s8-1.3 8-3v-13M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
  cubes: '<rect x="3" y="13" width="8" height="8" rx="1"/><rect x="13" y="13" width="8" height="8" rx="1"/><rect x="8" y="3" width="8" height="8" rx="1"/>',
  lune: '<path d="M20 14.500A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.500z"/>',
  relais: '<path d="M4 9h13l-3.5-3.500M20 15H7l3.5 3.5"/>',
  soleil: '<circle cx="12" cy="12" r="4"/><path d="M12 2.500v2.500M12 19v2.500M2.5 12H5M19 12h2.500M5.3 5.3 7 7M17 17l1.7 1.700M18.7 5.3 17 7M7 17l-1.7 1.7"/>',
  cadenas: '<rect x="4.5" y="10.5" width="15" height="10.5" rx="1.5"/><path d="M8 10.500V7.500a4 4 0 0 1 8 0v3M12 14.500v2.5"/>',
};
export type NomIcone = keyof typeof icones;

// Affiches (120 × 160) : elles se colorent au fil du trajet. Le film est inventé.
export const affiches = {
  film: '<path fill="#17233F" d="M0 0h120v160H0z"/><circle cx="32" cy="32" r="15" fill="#F6E4BD"/><path fill="#2C3F69" d="M0 92 30 54l20 24 26-36 44 56v62H0z"/><path fill="#E9EEF7" d="m76 42 11 14-7 4-5-4-7 1z"/><path fill="#0D1529" d="M0 160V142L120 82v78z"/><path stroke="#FF6A3D" stroke-width="3" d="M0 138 120 78"/><path fill="#FF6A3D" d="m36 92 42-21v24l-42 21z"/><path fill="#FFE2A0" d="m41 95 9-4.500v10L41 105zM53 89l9-4.500v10L53 99zM65 83l9-4.500v10L65 93z"/><path stroke="#F6E4BD" stroke-width="3" stroke-linecap="round" d="M14 146h50M14 153h30"/>',
  service: '<path fill="#F6E4BD" d="M0 0h120v160H0z"/><rect x="12" y="24" width="96" height="112" rx="5" fill="#fff"/><path fill="#17233F" d="M12 29a5 5 0 0 1 5-5h86a5 5 0 0 1 5 5v11H12z"/><circle cx="20" cy="32" r="2.5" fill="#FF6A3D"/><path stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".5" d="M32 32h66"/><path fill="#FF6A3D" d="M20 48h80v30H20z"/><path fill="#17233F" d="M20 86h24v18H20zM48 86h24v18H48zM76 86h24v18H76z"/><path stroke="#B8B4AA" stroke-width="4" stroke-linecap="round" d="M22 114h74M22 124h48"/>',
  nuit: '<path fill="#17233F" d="M0 0h120v160H0z"/><path fill="#F6E4BD" d="M92 50a20 20 0 0 1-24-26 20 20 0 1 0 24 26z"/><g fill="#F6E4BD"><circle cx="24" cy="26" r="1.5"/><circle cx="38" cy="50" r="1.5"/><circle cx="102" cy="22" r="1.5"/><circle cx="18" cy="70" r="1.5"/></g><path fill="#0D1529" d="M0 134h120v26H0z"/><path fill="#2C3F69" d="M28 98h64v40H28z"/><path fill="#FF6A3D" d="M20 100 60 70l40 30z"/><path fill="#FFE2A0" d="M38 108h13v13H38z"/><path fill="#0D1529" d="M66 108h14v30H66z"/>',
};
