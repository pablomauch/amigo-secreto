/**
 * Amigo Secreto 🎁 — v1.2
 * Backend en Google Apps Script. Se instala en la cuenta Gmail de quien organiza.
 * Pegar este archivo completo en "Código.gs" del proyecto.
 */

const APP_VERSION = '1.2';
const FOLDER_NAME = 'Amigo Secreto - no tocar';
const DATA_FILE = 'amigo-secreto-datos.json';

/* ------------------------------------------------------------------ */
/* Web                                                                 */
/* ------------------------------------------------------------------ */

function doGet() {
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle('Amigo Secreto 🎁 v' + APP_VERSION)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1, maximum-scale=1, viewport-fit=cover')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

/** API para la página en GitHub Pages (pablomauch.github.io/amigo-secreto). */
function doPost(e) {
  let r;
  try {
    const b = JSON.parse(e.postData.contents);
    r = api(b.pin, b.action, b.payload);
  } catch (err) {
    r = { ok: false, error: String(err && err.message ? err.message : err) };
  }
  return ContentService.createTextOutput(JSON.stringify(r)).setMimeType(ContentService.MimeType.JSON);
}

/** Ejecutar una vez desde el editor si Google pide autorizar permisos. */
function autorizar() {
  getFolder_();
  MailApp.getRemainingDailyQuota();
  GmailApp.getInboxUnreadCount();
  UrlFetchApp.fetch('https://www.google.com', { muteHttpExceptions: true });
  if (typeof Gmail !== 'undefined') Gmail.Users.getProfile('me');
  Logger.log('Listo. Permisos autorizados. Correos disponibles hoy: ' + MailApp.getRemainingDailyQuota() +
    (typeof Gmail !== 'undefined' ? '. Borrado definitivo de Enviados: ACTIVADO.' : '. Ojo: falta agregar el servicio Gmail API (paso 3).'));
}

/* ------------------------------------------------------------------ */
/* Punto de entrada único para el panel                                */
/* ------------------------------------------------------------------ */

function api(pin, action, payload) {
  try {
    if (action === 'estado') return ok_({ tienePin: !!props_().getProperty('PIN_HASH'), version: APP_VERSION });
    if (action === 'crearPin') return crearPin_(payload);
    checkPin_(pin);

    const lock = LockService.getScriptLock();
    lock.waitLock(30000);
    try {
      switch (action) {
        case 'cargar': return ok_(publico_(load_()));
        case 'guardarConfig': return guardarConfig_(payload);
        case 'guardarParticipante': return guardarParticipante_(payload);
        case 'eliminarParticipante': return eliminarParticipante_(payload);
        case 'subirImagen': return subirImagen_(payload);
        case 'vistaPrevia': return ok_(vistaPrevia_(payload));
        case 'validar': return validar_();
        case 'correoPrueba': return correoPrueba_();
        case 'sortearYEnviar': return sortearYEnviar_();
        case 'reenviar': return reenviar_(payload);
        case 'marcarWhatsapp': return marcarWhatsapp_(payload);
        case 'reiniciarSorteo': return reiniciarSorteo_();
        case 'cambiarPin': return cambiarPin_(payload);
        default: throw new Error('Acción desconocida: ' + action);
      }
    } finally {
      lock.releaseLock();
    }
  } catch (e) {
    return { ok: false, error: String(e && e.message ? e.message : e) };
  }
}

function ok_(data) { return { ok: true, data: data }; }

/* ------------------------------------------------------------------ */
/* PIN de administrador                                                */
/* ------------------------------------------------------------------ */

function props_() { return PropertiesService.getScriptProperties(); }

function hash_(s) {
  const bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, 'amigo-secreto:' + s);
  return Utilities.base64Encode(bytes);
}

function crearPin_(pin) {
  if (props_().getProperty('PIN_HASH')) throw new Error('Ya existe un PIN.');
  if (!pin || String(pin).length < 4) throw new Error('El PIN debe tener al menos 4 dígitos.');
  props_().setProperty('PIN_HASH', hash_(String(pin)));
  return ok_(true);
}

function checkPin_(pin) {
  const h = props_().getProperty('PIN_HASH');
  if (!h) throw new Error('Primero creá un PIN.');
  if (hash_(String(pin || '')) !== h) throw new Error('PIN_INCORRECTO');
}

function cambiarPin_(p) {
  if (!p || String(p.nuevo || '').length < 4) throw new Error('El PIN nuevo debe tener al menos 4 dígitos.');
  props_().setProperty('PIN_HASH', hash_(String(p.nuevo)));
  return ok_(true);
}

/* ------------------------------------------------------------------ */
/* Almacenamiento (archivo JSON en Drive de la cuenta dedicada)        */
/* ------------------------------------------------------------------ */

function getFolder_() {
  const id = props_().getProperty('FOLDER_ID');
  if (id) { try { return DriveApp.getFolderById(id); } catch (e) {} }
  const it = DriveApp.getFoldersByName(FOLDER_NAME);
  const f = it.hasNext() ? it.next() : DriveApp.createFolder(FOLDER_NAME);
  props_().setProperty('FOLDER_ID', f.getId());
  return f;
}

function defaults_() {
  return {
    config: {
      titulo: 'Amigo Secreto Navidad ' + new Date().getFullYear(),
      presupuesto: '',
      fecha: '',
      mensaje: '',
      correoAdmin: ''
    },
    participantes: [],
    sorteo: null
  };
}

function load_() {
  const folder = getFolder_();
  const it = folder.getFilesByName(DATA_FILE);
  if (!it.hasNext()) return defaults_();
  const d = JSON.parse(it.next().getBlob().getDataAsString('UTF-8'));
  const base = defaults_();
  d.config = Object.assign(base.config, d.config || {});
  d.participantes = d.participantes || [];
  return d;
}

function save_(d) {
  const folder = getFolder_();
  const it = folder.getFilesByName(DATA_FILE);
  const json = JSON.stringify(d);
  if (it.hasNext()) it.next().setContent(json);
  else folder.createFile(DATA_FILE, json, 'application/json');
}

/** Lo que ve el panel: NUNCA incluye quién le regala a quién. */
function publico_(d) {
  const out = JSON.parse(JSON.stringify(d));
  if (out.sorteo) {
    out.sorteo = {
      fecha: d.sorteo.fecha,
      envios: d.sorteo.envios || {},
      whatsapp: d.sorteo.whatsapp || {}
    };
  }
  out.cuotaCorreos = MailApp.getRemainingDailyQuota();
  return out;
}

/* Las asignaciones se guardan ofuscadas para que nadie las lea por accidente al abrir el archivo. */
function secret_() {
  let k = props_().getProperty('SECRET_KEY');
  if (!k) { k = Utilities.getUuid() + Utilities.getUuid(); props_().setProperty('SECRET_KEY', k); }
  return k;
}
function encode_(obj) {
  const k = secret_();
  const s = Utilities.newBlob(JSON.stringify(obj)).getBytes();
  const kb = Utilities.newBlob(k).getBytes();
  const x = s.map(function (b, i) { return (b ^ kb[i % kb.length]); });
  return Utilities.base64Encode(x);
}
function decode_(str) {
  const k = secret_();
  const s = Utilities.base64Decode(str);
  const kb = Utilities.newBlob(k).getBytes();
  const x = s.map(function (b, i) { return (b ^ kb[i % kb.length]); });
  return JSON.parse(Utilities.newBlob(x).getDataAsString('UTF-8'));
}

/* ------------------------------------------------------------------ */
/* Configuración y participantes                                       */
/* ------------------------------------------------------------------ */

function guardarConfig_(c) {
  const d = load_();
  ['titulo', 'presupuesto', 'fecha', 'mensaje', 'correoAdmin'].forEach(function (k) {
    if (c && c[k] !== undefined) d.config[k] = String(c[k]).slice(0, 2000);
  });
  save_(d);
  return ok_(publico_(d));
}

function limpiarTexto_(v, max) { return String(v == null ? '' : v).trim().slice(0, max || 500); }

function guardarParticipante_(p) {
  const d = load_();
  if (!p || !limpiarTexto_(p.nombre)) throw new Error('El participante necesita un nombre.');
  const esNuevo = !p.id || !d.participantes.some(function (x) { return x.id === p.id; });
  if (d.sorteo && esNuevo) throw new Error('El sorteo ya se hizo. Para agregar a alguien, primero reiniciá el sorteo.');

  const id = p.id || Utilities.getUuid().slice(0, 8);
  const limpio = {
    id: id,
    nombre: limpiarTexto_(p.nombre, 60),
    correo: limpiarTexto_(p.correo, 120).toLowerCase(),
    telefono: limpiarTexto_(p.telefono, 30),
    gestionadoPor: limpiarTexto_(p.gestionadoPor, 20),
    excluidos: (p.excluidos || []).map(String).filter(function (x) { return x && x !== id; }),
    regalaFijo: limpiarTexto_(p.regalaFijo, 20),
    wishlist: (p.wishlist || []).slice(0, 30).map(function (w) {
      return {
        id: w.id || Utilities.getUuid().slice(0, 8),
        titulo: limpiarTexto_(w.titulo, 120),
        link: limpiarTexto_(w.link, 1000),
        detalle: limpiarTexto_(w.detalle, 500),
        precio: limpiarTexto_(w.precio, 40),
        imagenId: limpiarTexto_(w.imagenId, 100),
        imagenUrl: limpiarTexto_(w.imagenUrl, 1000),
        top: !!w.top
      };
    }).filter(function (w) { return w.titulo || w.link; })
  };
  if (limpio.gestionadoPor === id) limpio.gestionadoPor = '';
  if (limpio.regalaFijo === id) limpio.regalaFijo = '';

  if (d.sorteo) {
    // Después del sorteo solo se puede editar datos de contacto y wishlist (no las reglas).
    const viejo = d.participantes.find(function (x) { return x.id === id; });
    limpio.excluidos = viejo.excluidos || [];
    limpio.regalaFijo = viejo.regalaFijo || '';
    limpio.gestionadoPor = viejo.gestionadoPor || '';
  }

  // Borrar imágenes que se quitaron de la wishlist
  const viejoP = d.participantes.find(function (x) { return x.id === id; });
  if (viejoP) {
    const nuevas = limpio.wishlist.map(function (w) { return w.imagenId; });
    (viejoP.wishlist || []).forEach(function (w) {
      if (w.imagenId && nuevas.indexOf(w.imagenId) < 0) {
        try { DriveApp.getFileById(w.imagenId).setTrashed(true); } catch (e) {}
      }
    });
  }

  if (esNuevo) d.participantes.push(limpio);
  else d.participantes = d.participantes.map(function (x) { return x.id === id ? limpio : x; });

  // Exclusiones simétricas: "no se sortean entre sí"
  if (!d.sorteo) {
    d.participantes.forEach(function (x) {
      if (x.id === id) return;
      const loExcluyo = limpio.excluidos.indexOf(x.id) >= 0;
      x.excluidos = (x.excluidos || []).filter(function (e) { return e !== id; });
      if (loExcluyo) x.excluidos.push(id);
    });
  }

  save_(d);
  return ok_(publico_(d));
}

function eliminarParticipante_(id) {
  const d = load_();
  if (d.sorteo) throw new Error('El sorteo ya se hizo. Para quitar a alguien, primero reiniciá el sorteo.');
  const p = d.participantes.find(function (x) { return x.id === id; });
  if (!p) return ok_(publico_(d));
  (p.wishlist || []).forEach(function (w) {
    if (w.imagenId) { try { DriveApp.getFileById(w.imagenId).setTrashed(true); } catch (e) {} }
  });
  d.participantes = d.participantes.filter(function (x) { return x.id !== id; });
  d.participantes.forEach(function (x) {
    x.excluidos = (x.excluidos || []).filter(function (e) { return e !== id; });
    if (x.gestionadoPor === id) x.gestionadoPor = '';
    if (x.regalaFijo === id) x.regalaFijo = '';
  });
  save_(d);
  return ok_(publico_(d));
}

/* ------------------------------------------------------------------ */
/* Imágenes y vista previa de links                                    */
/* ------------------------------------------------------------------ */

function subirImagen_(p) {
  if (!p || !p.base64) throw new Error('No llegó la imagen.');
  const bytes = Utilities.base64Decode(p.base64);
  if (bytes.length > 4 * 1024 * 1024) throw new Error('La imagen es muy pesada.');
  const blob = Utilities.newBlob(bytes, p.mime || 'image/jpeg', 'regalo-' + Date.now() + '.jpg');
  const file = getFolder_().createFile(blob);
  try { file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW); } catch (e) {}
  return ok_({ imagenId: file.getId() });
}

function vistaPrevia_(url) {
  url = String(url || '').trim();
  if (!/^https?:\/\//i.test(url)) throw new Error('El link debe empezar con http:// o https://');
  let html = '';
  try {
    const r = UrlFetchApp.fetch(url, {
      muteHttpExceptions: true, followRedirects: true,
      headers: { 'User-Agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148', 'Accept-Language': 'es-CL,es;q=0.9' }
    });
    html = r.getContentText().slice(0, 400000);
  } catch (e) {
    return { titulo: '', imagenUrl: '', precio: '' };
  }
  function meta(names) {
    for (let i = 0; i < names.length; i++) {
      const n = names[i].replace(/[:]/g, '\\:');
      const re1 = new RegExp('<meta[^>]+(?:property|name|itemprop)=["\']' + n + '["\'][^>]*content=["\']([^"\']+)["\']', 'i');
      const re2 = new RegExp('<meta[^>]+content=["\']([^"\']+)["\'][^>]*(?:property|name|itemprop)=["\']' + n + '["\']', 'i');
      const m = html.match(re1) || html.match(re2);
      if (m) return decodeHtml_(m[1]);
    }
    return '';
  }
  let titulo = meta(['og:title', 'twitter:title']);
  if (!titulo) { const t = html.match(/<title[^>]*>([^<]+)<\/title>/i); if (t) titulo = decodeHtml_(t[1]); }
  let img = meta(['og:image', 'og:image:secure_url', 'twitter:image', 'image']);
  if (img && img.indexOf('//') === 0) img = 'https:' + img;
  let precio = meta(['product:price:amount', 'og:price:amount', 'price']);
  const moneda = meta(['product:price:currency', 'og:price:currency', 'priceCurrency']);
  if (precio) precio = (moneda ? moneda + ' ' : '$') + precio;
  return { titulo: titulo.trim().slice(0, 120), imagenUrl: img.slice(0, 1000), precio: precio.slice(0, 40) };
}

function decodeHtml_(s) {
  return String(s).replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#x27;/g, "'").replace(/&nbsp;/g, ' ');
}

/* ------------------------------------------------------------------ */
/* Sorteo                                                              */
/* ------------------------------------------------------------------ */

/**
 * Reglas:
 *  - nadie se regala a sí mismo
 *  - "no se sortean entre sí" (exclusiones, en ambos sentidos)
 *  - asignaciones fijas definidas por el administrador
 *  - alguien gestionado (ej. la Omi) no le regala a quien lo gestiona (el Alex),
 *    porque el Alex recibe ese correo y se enteraría de quién le regala.
 */
function puede_(g, r, porId) {
  if (g.id === r.id) return false;
  if ((g.excluidos || []).indexOf(r.id) >= 0) return false;
  if ((r.excluidos || []).indexOf(g.id) >= 0) return false;
  if (g.gestionadoPor && g.gestionadoPor === r.id) return false;
  return true;
}

function problemas_(d) {
  const ps = d.participantes;
  const errores = [], avisos = [];
  const porId = {};
  ps.forEach(function (p) { porId[p.id] = p; });
  if (ps.length < 3) errores.push('Se necesitan al menos 3 participantes.');
  ps.forEach(function (p) {
    const destino = p.gestionadoPor ? porId[p.gestionadoPor] : p;
    if (p.gestionadoPor && !porId[p.gestionadoPor]) errores.push(p.nombre + ': la persona que lo gestiona ya no existe.');
    else if (!destino.correo) errores.push(p.gestionadoPor ? (p.nombre + ': ' + destino.nombre + ' (quien lo gestiona) no tiene correo.') : (p.nombre + ' no tiene correo.'));
    else if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(destino.correo)) errores.push(destino.nombre + ': el correo no parece válido.');
    if (!(p.wishlist || []).length) avisos.push(p.nombre + ' todavía no tiene wishlist.');
  });
  const fijos = {};
  ps.forEach(function (p) {
    if (!p.regalaFijo) return;
    const r = porId[p.regalaFijo];
    if (!r) { errores.push(p.nombre + ': la asignación fija apunta a alguien que ya no está.'); return; }
    if (fijos[r.id]) errores.push(r.nombre + ' está asignado fijo a dos personas (' + fijos[r.id] + ' y ' + p.nombre + ').');
    fijos[r.id] = p.nombre;
    if (!puede_(p, r, porId)) errores.push(p.nombre + ' → ' + r.nombre + ' choca con una exclusión o con quién lo gestiona.');
  });
  return { errores: errores, avisos: avisos };
}

function shuffle_(a) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const t = a[i]; a[i] = a[j]; a[j] = t;
  }
  return a;
}

/** Devuelve { giverId: receiverId } o null si es imposible. */
function sortear_(ps) {
  const porId = {};
  ps.forEach(function (p) { porId[p.id] = p; });
  const asign = {}, usado = {};
  ps.forEach(function (p) { if (p.regalaFijo) { asign[p.id] = p.regalaFijo; usado[p.regalaFijo] = true; } });

  const libres = ps.filter(function (p) { return !p.regalaFijo; });
  const opciones = {};
  libres.forEach(function (g) {
    opciones[g.id] = ps.filter(function (r) { return !usado[r.id] && puede_(g, r, porId); }).map(function (r) { return r.id; });
  });
  // Primero los más restringidos, con desempate al azar
  const orden = shuffle_(libres.slice()).sort(function (a, b) { return opciones[a.id].length - opciones[b.id].length; });

  let pasos = 0;
  function bt(i) {
    if (++pasos > 200000) return false;
    if (i === orden.length) return true;
    const g = orden[i];
    const ops = shuffle_(opciones[g.id].slice());
    for (let k = 0; k < ops.length; k++) {
      const r = ops[k];
      if (usado[r]) continue;
      usado[r] = true; asign[g.id] = r;
      if (bt(i + 1)) return true;
      usado[r] = false; delete asign[g.id];
    }
    return false;
  }
  return bt(0) ? asign : null;
}

function validar_() {
  const d = load_();
  const pr = problemas_(d);
  if (!pr.errores.length && !sortear_(d.participantes)) {
    pr.errores.push('Con estas reglas (exclusiones y asignaciones fijas) no hay forma de sortear. Sacá alguna regla.');
  }
  return ok_(pr);
}

function sortearYEnviar_() {
  const d = load_();
  if (d.sorteo) throw new Error('El sorteo ya se hizo.');
  const pr = problemas_(d);
  if (pr.errores.length) throw new Error(pr.errores.join('\n'));
  const cuota = MailApp.getRemainingDailyQuota();
  if (cuota < d.participantes.length) throw new Error('Hoy Gmail solo permite ' + cuota + ' correos más. Probá mañana.');
  const asign = sortear_(d.participantes);
  if (!asign) throw new Error('Con estas reglas no hay forma de sortear. Sacá alguna exclusión o asignación fija.');

  d.sorteo = { fecha: new Date().toISOString(), datos: encode_(asign), envios: {}, whatsapp: {} };
  save_(d);

  d.participantes.forEach(function (g) {
    d.sorteo.envios[g.id] = enviarResultado_(d, g, asign[g.id]);
  });
  save_(d);
  limpiarEnviados_();
  return ok_(publico_(d));
}

function reenviar_(id) {
  const d = load_();
  if (!d.sorteo) throw new Error('Todavía no hay sorteo.');
  const asign = decode_(d.sorteo.datos);
  const g = d.participantes.find(function (p) { return p.id === id; });
  if (!g) throw new Error('No encontré a ese participante.');
  d.sorteo.envios[id] = enviarResultado_(d, g, asign[id]);
  save_(d);
  limpiarEnviados_();
  return ok_(publico_(d));
}

function marcarWhatsapp_(id) {
  const d = load_();
  if (!d.sorteo) return ok_(publico_(d));
  d.sorteo.whatsapp = d.sorteo.whatsapp || {};
  d.sorteo.whatsapp[id] = new Date().toISOString();
  save_(d);
  return ok_(publico_(d));
}

function reiniciarSorteo_() {
  const d = load_();
  d.sorteo = null;
  save_(d);
  return ok_(publico_(d));
}

/* ------------------------------------------------------------------ */
/* Correos                                                             */
/* ------------------------------------------------------------------ */

const FRASES_ = [
  '🎅 ¡Jo jo jo! Los duendes ya hicieron el sorteo…',
  '🦌 Rodolfo voló toda la noche para traerte esta noticia…',
  '🎄 Redoble de tambores… el sorteo ya habló…',
  '✨ La magia de la Navidad ya decidió…',
  '🍪 Entre galletas y leche, Papá Noel abrió el sobre…'
];

function esc_(s) {
  return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function fechaBonita_(iso) {
  if (!iso) return '';
  const p = String(iso).split('-');
  if (p.length !== 3) return iso;
  const meses = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
  return Number(p[2]) + ' de ' + meses[Number(p[1]) - 1];
}

function enviarResultado_(d, giver, receiverId) {
  try {
    const porId = {};
    d.participantes.forEach(function (p) { porId[p.id] = p; });
    const r = porId[receiverId];
    const gestor = giver.gestionadoPor ? porId[giver.gestionadoPor] : null;
    const para = gestor ? gestor.correo : giver.correo;
    if (!para) throw new Error('Sin correo');
    const asunto = gestor
      ? '🎁 Amigo secreto de ' + giver.nombre + ' (lo gestionás vos)'
      : '🎁 ' + giver.nombre + ', ¡ya tenés tu amigo secreto!';
    const m = armarCorreo_(d, giver, r, gestor);
    GmailApp.sendEmail(para, asunto, m.texto, { htmlBody: m.html, inlineImages: m.imagenes, name: 'Amigo Secreto 🎅' });
    return { ok: true, fecha: new Date().toISOString(), para: para };
  } catch (e) {
    return { ok: false, fecha: new Date().toISOString(), error: String(e.message || e) };
  }
}

function armarCorreo_(d, giver, r, gestor) {
  const c = d.config;
  const frase = FRASES_[Math.floor(Math.random() * FRASES_.length)];
  const imagenes = {};
  let items = '';
  let texto = '';

  const lista = (r.wishlist || []).slice().sort(function (a, b) { return (b.top ? 1 : 0) - (a.top ? 1 : 0); });
  lista.forEach(function (w, i) {
    let img = '';
    if (w.imagenId) {
      try {
        const cid = 'img' + i;
        imagenes[cid] = DriveApp.getFileById(w.imagenId).getBlob();
        img = '<img src="cid:' + cid + '" width="120" style="width:120px;max-width:120px;height:auto;border-radius:10px;display:block" alt="">';
      } catch (e) {}
    } else if (w.imagenUrl) {
      img = '<img src="' + esc_(w.imagenUrl) + '" width="120" style="width:120px;max-width:120px;height:auto;border-radius:10px;display:block" alt="">';
    }
    items +=
      '<tr><td style="padding:12px;border-bottom:1px solid #f0e6d8">' +
      '<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>' +
      (img ? '<td width="132" valign="top" style="padding-right:12px">' + img + '</td>' : '') +
      '<td valign="top" style="font-family:Georgia,serif;color:#3a2a1a">' +
      (w.top ? '<div style="font:bold 11px Arial,sans-serif;color:#b8860b;letter-spacing:1px;margin-bottom:4px">⭐ LO QUE MÁS QUIERE</div>' : '') +
      '<div style="font-size:17px;font-weight:bold;margin-bottom:4px">' + esc_(w.titulo || 'Regalo') + '</div>' +
      (w.detalle ? '<div style="font:14px Arial,sans-serif;color:#6b5a48;margin-bottom:4px">' + esc_(w.detalle) + '</div>' : '') +
      (w.precio ? '<div style="font:14px Arial,sans-serif;color:#6b5a48;margin-bottom:6px">Aprox. ' + esc_(w.precio) + '</div>' : '') +
      (w.link ? '<a href="' + esc_(w.link) + '" style="display:inline-block;background:#1f5f3f;color:#fff;text-decoration:none;font:bold 13px Arial,sans-serif;padding:8px 14px;border-radius:20px">Ver producto →</a>' : '') +
      '</td></tr></table></td></tr>';
    texto += '- ' + (w.top ? '⭐ ' : '') + (w.titulo || 'Regalo') + (w.detalle ? ' (' + w.detalle + ')' : '') + (w.precio ? ' — aprox. ' + w.precio : '') + (w.link ? '\n  ' + w.link : '') + '\n';
  });
  if (!items) {
    items = '<tr><td style="padding:16px;font:15px Arial,sans-serif;color:#6b5a48">Todavía no cargó su wishlist… ¡momento de ser creativo! 😄</td></tr>';
    texto = '(Todavía no cargó su wishlist)\n';
  }

  const saludo = gestor
    ? 'Hola ' + esc_(gestor.nombre) + ' 👋<br>Este es el amigo secreto de <b>' + esc_(giver.nombre) + '</b>, que gestionás vos:'
    : 'Hola ' + esc_(giver.nombre) + ' 👋';
  const quien = gestor ? 'A ' + esc_(giver.nombre) + ' le toca regalarle a' : 'Tu amigo secreto es';

  const datos = [];
  if (c.presupuesto) datos.push('💰 Presupuesto: <b>' + esc_(c.presupuesto) + '</b>');
  if (c.fecha) datos.push('📅 Intercambio: <b>' + esc_(fechaBonita_(c.fecha)) + '</b>');

  const html =
    '<div style="background:#f6efe4;padding:24px 12px">' +
    '<table role="presentation" align="center" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#fffaf2;border-radius:16px;overflow:hidden;border:1px solid #ead9c0">' +
    '<tr><td style="background:#a8201a;padding:22px 20px;text-align:center;font:bold 22px Georgia,serif;color:#fff">' + esc_(c.titulo || 'Amigo Secreto') + ' 🎁</td></tr>' +
    '<tr><td style="padding:22px 20px 8px;font:16px Arial,sans-serif;color:#3a2a1a">' + saludo + '<br><br><i style="color:#6b5a48">' + esc_(frase) + '</i></td></tr>' +
    '<tr><td style="padding:10px 20px 20px;text-align:center">' +
    '<div style="font:13px Arial,sans-serif;color:#6b5a48;text-transform:uppercase;letter-spacing:1.5px">' + quien + '</div>' +
    '<div style="font:bold 38px Georgia,serif;color:#1f5f3f;margin-top:6px">' + esc_(r.nombre) + '</div>' +
    '</td></tr>' +
    (datos.length ? '<tr><td style="padding:0 20px 16px;text-align:center;font:14px Arial,sans-serif;color:#3a2a1a">' + datos.join(' &nbsp;·&nbsp; ') + '</td></tr>' : '') +
    (c.mensaje ? '<tr><td style="padding:0 20px 16px;font:14px Arial,sans-serif;color:#3a2a1a;text-align:center">' + esc_(c.mensaje).replace(/\n/g, '<br>') + '</td></tr>' : '') +
    '<tr><td style="padding:8px 20px 4px;font:bold 15px Arial,sans-serif;color:#a8201a">🎄 Su wishlist</td></tr>' +
    '<tr><td style="padding:0 8px 8px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0">' + items + '</table></td></tr>' +
    '<tr><td style="padding:16px 20px 22px;font:12px Arial,sans-serif;color:#9a8670;text-align:center">🤫 Es secreto: no se lo cuentes a nadie.<br>Si algo no se ve bien, pedile al organizador que te lo reenvíe.</td></tr>' +
    '</table></div>';

  const textoPlano =
    (gestor ? 'Hola ' + gestor.nombre + '. Amigo secreto de ' + giver.nombre + ':\n' : 'Hola ' + giver.nombre + '.\n') +
    frase + '\n\n' + (gestor ? 'A ' + giver.nombre + ' le toca regalarle a: ' : 'Tu amigo secreto es: ') + r.nombre + '\n\n' +
    (c.presupuesto ? 'Presupuesto: ' + c.presupuesto + '\n' : '') + (c.fecha ? 'Intercambio: ' + fechaBonita_(c.fecha) + '\n' : '') +
    '\nSu wishlist:\n' + texto + '\n🤫 Es secreto.';

  return { html: html, texto: textoPlano, imagenes: imagenes };
}

function correoPrueba_() {
  const d = load_();
  const para = d.config.correoAdmin;
  if (!para) throw new Error('Primero poné tu correo en Ajustes → "Correo del organizador".');
  const giver = { id: 'x', nombre: 'Persona de Prueba' };
  const r = {
    id: 'y', nombre: 'Tía Inventada', wishlist: [
      { titulo: 'Una taza gigante', detalle: 'Ojalá roja', precio: '$8.000', top: true, link: 'https://www.google.com/search?q=taza+gigante' },
      { titulo: 'Un libro de recetas', detalle: 'De cocina chilena' }
    ]
  };
  const m = armarCorreo_(d, giver, r, null);
  GmailApp.sendEmail(para, '🧪 PRUEBA — así se verá el correo del Amigo Secreto', m.texto, { htmlBody: m.html, inlineImages: m.imagenes, name: 'Amigo Secreto 🎅' });
  limpiarEnviados_();
  return ok_({ para: para });
}

/**
 * Borra de "Enviados" las copias de los correos de la app, para que quien instaló el motor
 * no vea los resultados. Solo toca correos de esta app (asunto con "amigo secreto") y nunca
 * los que se mandó a sí mismo (si participa, su propio resultado le queda en la bandeja).
 * Si está activado el servicio avanzado "Gmail API", los borra para siempre; si no, a la papelera.
 */
function limpiarEnviados_() {
  try {
    Utilities.sleep(2000);
    const yo = Session.getEffectiveUser().getEmail();
    const q = 'in:sent subject:"amigo secreto" newer_than:1d' + (yo ? ' -to:' + yo : '');
    const hilos = GmailApp.search(q, 0, 100);
    hilos.forEach(function (h) {
      let borrado = false;
      try {
        if (typeof Gmail !== 'undefined') { Gmail.Users.Threads.remove('me', h.getId()); borrado = true; }
      } catch (e) {}
      if (!borrado) { try { h.moveToTrash(); } catch (e) {} }
    });
  } catch (e) {}
}
