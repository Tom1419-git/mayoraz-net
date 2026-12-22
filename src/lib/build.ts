// Numéro de version des fichiers de public/ (CSS, JS), identique sur toutes les
// pages d'un même build. Une valeur différente par page ferait recharger le CSS et
// réexécuter les scripts communs sur chaque nouvelle page (écouteurs en double).
export const buildHash = Date.now().toString(36);
