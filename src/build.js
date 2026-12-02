const fs = require('fs'), path = require('path');
const { SITE, SECT, C, RING, S, B } = require('./data.js');
const OUT = path.join(__dirname, '..', 'dist');
const urls = [];
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const jl = o => `<script type="application/ld+json">${JSON.stringify(o)}</script>`;
const abs = p => SITE.url + p;
const cBy = Object.fromEntries(C.map(c => [c[0], c]));
const sBy = Object.fromEntries(S.map(s => [s.slug, s]));
const PAGES = {
  elagage: ['blois', 'vineuil', 'saint-gervais-la-foret', 'chambord', 'cheverny', 'cour-cheverny', 'contres', 'onzain', 'mer', 'bracieux', 'amboise', 'vendome', 'romorantin-lanthenay', 'beaugency', 'orleans', 'chateaudun', 'meung-sur-loire', 'chateau-renault', 'montrichard-val-de-cher', 'saint-aignan', 'selles-sur-cher', 'saint-laurent-nouan', 'chaumont-sur-loire', 'nazelles-negron', 'herbault', 'marchenoir', 'clery-saint-andre', 'la-chaussee-saint-victor', 'villebarou', 'saint-sulpice-de-pommeray', 'fosse', 'chailles', 'saint-denis-sur-loire', 'menars', 'muides-sur-loire', 'saint-dye-sur-loire', 'cellettes', 'fougeres-sur-bievre', 'neung-sur-beuvron', 'pontlevoy', 'thenay', 'noyers-sur-cher', 'chenonceaux', 'francueil', 'blere', 'limeray', 'auzouer-en-touraine', 'ouzouer-le-marche'],
  'abattage-arbres': ['blois', 'vineuil', 'chambord', 'cheverny', 'contres', 'amboise', 'vendome', 'romorantin-lanthenay'],
  'traitement-toiture': ['blois', 'vineuil', 'chambord', 'cheverny', 'contres', 'amboise'],
};
const bBy = Object.fromEntries(B.map(b => [b.slug, b]));
const IM = {
  hero: ['ABE+1', "Élagueur-grimpeur ABE Élagage en intervention dans un arbre, tronçonneuse à la main", 'Élagage en grimpe'],
  abe1: ['ABE+1', "Élagueur grimpeur au sommet d'un bouleau, taille en hauteur par ABE Élagage", 'Taille en hauteur dans un bouleau'],
  abe2: ['ABE+2-b29b0bda', "Élagage d'un bouleau en grimpe par ABE Élagage", 'Élagage en grimpe'],
  abe3: ['ABE3', 'Muret et portail envahis de mousse avant nettoyage', 'Avant nettoyage'],
  abe5: ['ABE5', 'Muret nettoyé et repeint après intervention ABE Élagage', 'Après nettoyage et peinture'],
  andy3: ['andy+3', 'Arbre de jardin avant taille par ABE Élagage', 'Avant taille'],
  andy5: ['ANDY5', 'Arbre de jardin après taille par ABE Élagage', 'Après taille'],
  p18: ['18', 'Conifère avant abattage dans un jardin', 'Avant abattage'],
  p19: ['19', "Emplacement après abattage du conifère", 'Après abattage'],
};
const CDN = 'https://le-de.cdn-website.com/5d6e7f48a96a47e6801d28db21e56706/dms3rep/multi/opt/';
const imgx = (k, cls = '', eager = false) => k === 'hero' ? `<img src="/img/hero-abe.jpg" alt="${esc(IM[k][1])}" fetchpriority="high" width="690" height="1170">` : `<img src="/img/${k}.jpg" alt="${esc(IM[k][1])}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} width="900" height="1200" onerror="this.onerror=null;this.src='${CDN}${IM[k][0]}-1920w.jpg'"${cls ? ` class="${cls}"` : ''}>`;
const img = (k, cls = '') => imgx(k, cls);
const fig = (k, cls = '') => `<figure>${img(k)}<figcaption${cls ? ` class="${cls}"` : ''}>${esc(IM[k][2])}</figcaption></figure>`;
const pair = (a, b) => `<div class="ba">${fig(a)}${fig(b, 'ap')}</div>`;
const gal = keys => `<div class="gal">${keys.map(k => fig(k)).join('')}</div>`;
const svcPair = sl => { const m = { elagage: ['andy3', 'andy5'], 'taille-arbres-fruitiers': ['andy3', 'andy5'], 'abattage-arbres': ['p18', 'p19'], dessouchage: ['p18', 'p19'], 'nettoyage-exterieur': ['abe3', 'abe5'], 'traitement-toiture': ['abe3', 'abe5'], 'nettoyage-terrasse-dalles': ['abe3', 'abe5'], 'nettoyage-facade-pignon': ['abe3', 'abe5'] }[sl]; return m ? `<h2>Avant / après</h2><div style="max-width:560px">${pair(m[0], m[1])}</div>` : ''; };
const FICHE = SITE.fiche;
const star = '<svg class="st" viewBox="0 0 20 20" width="13" height="13" aria-hidden="true"><path fill="currentColor" d="M10 1.5l2.6 5.5 6 .8-4.4 4.2 1.1 6L10 15.1 4.7 18l1.1-6L1.4 7.8l6-.8z"/></svg>';
const stars = star.repeat(5);

const trim = (t, n = 62) => t.length <= n ? t : t.slice(0, n - 1).replace(/\s+\S*$/, '') + '…';
function write(p, html) { const f = path.join(OUT, p === '/' ? 'index.html' : p.replace(/\/$/, '') + '/index.html'); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, html); }

const lb = {
  '@context': 'https://schema.org', '@type': 'LocalBusiness', '@id': abs('/#entreprise'), name: SITE.name, url: abs('/'), telephone: SITE.telRaw, email: SITE.email,
  image: abs('/img/logo.png'), logo: abs('/img/logo.png'), description: SITE.canon, priceRange: '€€',
  address: { '@type': 'PostalAddress', streetAddress: SITE.street, postalCode: SITE.zip, addressLocality: SITE.city, addressCountry: 'FR' },
  geo: { '@type': 'GeoCoordinates', latitude: SITE.lat, longitude: SITE.lng },
  areaServed: C.map(c => ({ '@type': 'City', name: c[1] })), sameAs: [SITE.fb, SITE.fiche],
  hasOfferCatalog: { '@type': 'OfferCatalog', name: 'Prestations', itemListElement: S.map(s => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: s.n, url: abs('/' + s.slug + '/') } })) },
};

const svcMenu = S.map(s => `<a href="/${s.slug}/">${esc(s.n)}</a>`).join('');
const zoneMenu = ['blois', 'sologne', 'loire', 'cher', 'amboise', 'beauce', 'orleans'].map(k => `<a href="/zones/#${k}">${esc(SECT[k].label)}</a>`).join('');
const HP = ['abe2', 'andy5', 'p18', 'abe5', 'andy3', 'abe1', 'p19'];
const hpk = t => HP[[...String(t)].reduce((a, c) => a + c.charCodeAt(0), 0) % HP.length];
const heroStd = (kick, h1, lead, form_ = '') => cr => `<section class="hero sm"><div class="tx">${cr}<span class="kick">${kick}</span><h1>${h1}</h1>${lead ? `<p class="lead">${lead}</p>` : ''}<div class="cta"><a class="btn or" href="tel:${SITE.telRaw}">Appeler le ${SITE.tel}</a><a class="btn ln" href="/contact/">Devis gratuit</a></div></div><div class="ph">${imgx(hpk(h1), '', true)}</div></section>`;

function layout({ p, title, desc, h1, hero, body, schema = [], crumbs = [], og = 'website' }) {
  title = trim(title); const canon = abs(p);
  urls.push(p);
  const bc = crumbs.length ? jl({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ name: 'Accueil', u: '/' }, ...crumbs].map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: abs(c.u) })) }) : '';
  const cr = crumbs.length ? `<div class="crumbs"><a href="/">Accueil</a> › ${crumbs.map((c, i) => i < crumbs.length - 1 ? `<a href="${c.u}">${esc(c.name)}</a>` : esc(c.name)).join(' › ')}</div>` : '';
  return `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${canon}">
<meta name="theme-color" content="#171717"><link rel="icon" href="/favicon.png"><meta name="robots" content="index,follow,max-image-preview:large">
<meta property="og:type" content="${og}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${canon}"><meta property="og:image" content="${abs('/img/logo.png')}"><meta property="og:locale" content="fr_FR">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:ital,wght@0,700;1,800;1,900&family=Barlow:wght@400;500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/style.css">${jl(lb)}${bc}${schema.map(jl).join('')}</head><body>
<div class="top"><div class="wrap"><a href="tel:${SITE.telRaw}"><b>${SITE.tel}</b> · Devis gratuit</a><span class="tpr"><a href="${FICHE}" target="_blank" rel="noopener">${stars} 5,0 · 84 avis Google</a></span></div></div>
<header class="hd"><div class="wrap"><a class="brand" href="/"><img src="/img/logo-abe-blanc.png" alt="ABE Élagage, l'expertise des arbres" width="683" height="528"></a>
<div class="hact"><a class="hcall" href="tel:${SITE.telRaw}" aria-label="Appeler ABE Élagage"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/></svg></a>
<button class="burger" aria-label="Menu" onclick="document.querySelector('nav.mn').classList.toggle('open')"><i></i><i></i><i></i></button></div>
<nav class="mn"><div class="dd"><a href="/#services">Services</a><div class="mm cols">${svcMenu}</div></div><div class="dd"><a href="/zones/">Zones</a><div class="mm">${zoneMenu}</div></div><a href="/realisations/">Réalisations</a><a href="/blog/">Blog</a><a href="/a-propos/">À propos</a><a href="/contact/">Contact</a><a class="btn or" href="tel:${SITE.telRaw}">Appeler maintenant</a></nav></div></header>
${hero ? hero(cr) : heroStd('Blois · Loir-et-Cher', h1, '')(cr)}
${body}
<footer><div class="wrap"><div class="fg"><div><h4>ABE Élagage</h4><a class="big" href="tel:${SITE.telRaw}">${SITE.tel}</a><p style="margin-top:14px">${SITE.street}<br>${SITE.zip} ${SITE.city}</p><a href="mailto:${SITE.email}">${SITE.email}</a><a href="${FICHE}" target="_blank" rel="noopener">Nos avis Google</a></div>
<div><h4>Services</h4>${S.slice(0, 7).map(s => `<a href="/${s.slug}/">${esc(s.n)}</a>`).join('')}</div><div><h4>Nettoyage</h4>${S.slice(7).map(s => `<a href="/${s.slug}/">${esc(s.n)}</a>`).join('')}</div>
<div><h4>Informations</h4><a href="/zones/">Zones d'intervention</a><a href="/realisations/">Réalisations</a><a href="/blog/">Blog et conseils</a><a href="/faq/">Questions fréquentes</a><a href="/a-propos/">À propos</a><a href="/contact/">Contact</a><a href="/plan-du-site/">Plan du site</a><a href="/mentions-legales/">Mentions légales</a><a href="${SITE.fb}" rel="noopener">Facebook</a></div></div>
<div class="bt"><span>© ${new Date().getFullYear()} ABE Élagage, Blois</span><span>Élagage · Abattage · Espaces verts · Nettoyage extérieur</span></div></div></footer>
<div class="fab"><a class="btn or" href="tel:${SITE.telRaw}">Appeler</a><a class="btn ln" href="/contact/">Devis gratuit</a></div>
<script>document.querySelectorAll(".dd>a").forEach(function(a){a.addEventListener("click",function(e){if(innerWidth<=900){e.preventDefault();a.parentNode.classList.toggle("o")}})});document.querySelectorAll(".cmp input").forEach(function(i){i.addEventListener("input",function(){var c=i.parentNode;c.querySelector(".cut").style.width=i.value+"%";c.querySelector(".hdl").style.left=i.value+"%"})});</script>
<script>function wa(f){var d=new FormData(f),t='Bonjour ABE Élagage, demande de devis.%0ANom : '+encodeURIComponent(d.get('nom')||'')+'%0ATéléphone : '+encodeURIComponent(d.get('tel')||'')+'%0ACommune : '+encodeURIComponent(d.get('commune')||'')+'%0AService : '+encodeURIComponent(d.get('service')||'')+'%0AMessage : '+encodeURIComponent(d.get('msg')||'');window.open('https://wa.me/${SITE.wa}?text='+t,'_blank');return false}</script></body></html>`;
}

const form = (commune = '', service = '') => `<form class="form" onsubmit="return wa(this)"><h3>Devis gratuit</h3><p>Réponse rapide. Une photo de l'arbre aide beaucoup.</p>
<label>Nom</label><input name="nom" required autocomplete="name"><label>Téléphone</label><input name="tel" type="tel" required autocomplete="tel"><label>Commune</label><input name="commune" value="${esc(commune)}" required>
<label>Service</label><select name="service">${S.map(s => `<option${s.n === service ? ' selected' : ''}>${esc(s.n)}</option>`).join('')}</select><label>Votre projet</label><textarea name="msg" rows="3"></textarea>
<button class="btn or" type="submit">Envoyer ma demande</button><small>Ou appelez le <a href="tel:${SITE.telRaw}"><b>${SITE.tel}</b></a>. Votre demande s'ouvre dans WhatsApp, prête à envoyer.</small></form>`;

const faqHtml = list => `<div class="faq">${list.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div>`;
const faqSchema = list => ({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: list.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });
const cta = (t = 'Un arbre à élaguer ou à abattre ? Obtenez votre devis gratuit.') => `<section class="sec" style="padding:0 0 100px"><div class="wrap"><div class="cta-band"><h2>${esc(t)}</h2><div class="a"><a class="btn or" href="tel:${SITE.telRaw}">Appeler le ${SITE.tel}</a><a class="btn ln" href="/contact/">Devis gratuit</a></div></div></div></section>`;
const svcCards = (list, all = false) => `<div class="cards">${list.map(s => `<a class="card" href="/${s.slug}/"><h3>${esc(s.n)}</h3><p>${esc(s.short)}</p><ul>${s.what.slice(0, 3).map(w => `<li>${esc(w)}</li>`).join('')}</ul><span class="go">En savoir plus →</span></a>`).join('')}${all ? `<a class="card all" href="/zones/"><h3>Toutes nos zones</h3><p>Blois et 60 km autour : 47 communes desservies.</p><span class="go" style="margin-top:18px">Voir les communes →</span></a>` : ''}</div>`;
const cmp = (a, b) => `<div class="cmp"><img src="/img/${b}.jpg" alt="${esc(IM[b][1])}" loading="lazy" onerror="this.onerror=null;this.src='${CDN}${IM[b][0]}-1920w.jpg'"><div class="cut"><img src="/img/${a}.jpg" alt="${esc(IM[a][1])}" loading="lazy" onerror="this.onerror=null;this.src='${CDN}${IM[a][0]}-1920w.jpg'"></div><span class="lb a">Avant</span><span class="lb b">Après</span><span class="hdl">↔</span><input type="range" min="0" max="100" value="50" aria-label="Comparer avant et après"></div>`;
const tags = list => `<div class="tags">${list.map(c => `<a href="/zones/${c[0]}/">${esc(c[1])}</a>`).join('')}</div>`;

// ---------- ACCUEIL ----------
const homeFaq = [
  ["Intervenez-vous uniquement à Blois ?", "Non. Notre adresse est à Blois et nous intervenons dans un rayon de 60 km : Chambord, Cheverny, Contres, Pontlevoy, Montrichard, Amboise, Herbault, mais aussi Vendôme, Orléans et Châteaudun selon les chantiers."],
  ["Le devis est-il gratuit ?", "Oui, le devis est gratuit et sans engagement. Pour un chantier important, nous nous déplaçons ; une photo peut suffire pour un premier avis."],
  ["Quel délai d'intervention ?", "Nous annonçons des interventions sous 48 h dans la plupart des cas. Pour un arbre dangereux ou tombé, appelez-nous directement."],
  ["Élagage ou abattage ?", "Si l'arbre est sain, l'élagage suffit généralement. L'abattage est réservé aux arbres morts, malades ou dangereux. Nous vous le disons honnêtement."],
  ["Faut-il une autorisation pour abattre un arbre ?", "Cela dépend de la commune et du terrain (plan local d'urbanisme, espace boisé classé, abords de monument historique). Renseignez-vous en mairie ; nous vous aidons à vérifier les points clés."],
  ["Évacuez-vous les déchets verts ?", "Oui, évacuation ou broyage selon votre choix, précisé au devis. Le chantier est nettoyé en fin d'intervention."],
  ["Comment se passe la démonstration de nettoyage ?", "Pour le nettoyage extérieur et le démoussage, nous nettoyons gratuitement une petite parcelle de votre propriété avant tout engagement."],
  ["Travaillez-vous pour les professionnels ?", "Oui : particuliers, copropriétés, entreprises, collectivités et grands domaines."],
];
function blogCard(b) { return `<a class="post" href="/blog/${b.slug}/"><small>${esc(b.cat)}</small><h3>${esc(b.t)}</h3><p>${esc(b.d)}</p><span>Lire l'article</span></a>`; }
const homeHero = cr => `<section class="hero home"><div class="ph"><div class="ring"><span class="arc"></span><div class="circ">${imgx('hero', '', true)}</div></div><div class="bd rate"><span class="st">${stars}</span><b>5,0 · 84 avis Google</b></div><div class="bd off"><b>-10%</b><small>nvx clients</small></div></div><div class="tx"><span class="kick">ABE Élagage · L'expertise des arbres</span><h1>Élagage et abattage d'arbres à <em>Blois</em> et dans un rayon de 60 km</h1><p class="lead">Entreprise familiale de plus de 20 ans d'expérience. Élagage en grimpe, abattage, entretien d'espaces verts et nettoyage extérieur. Devis gratuit, intervention sous 48 h.</p><div class="cta"><a class="btn or" href="tel:${SITE.telRaw}">Appeler le ${SITE.tel}</a><a class="btn ln" href="#devis">Demander un devis gratuit</a></div><ul class="pts"><li>Devis gratuit</li><li>Intervention sous 48 h</li><li>Blois et 60 km autour</li></ul><div class="rt"><span class="st">${stars}</span><b>5,0 sur Google</b><span>84 avis</span><a href="${FICHE}" target="_blank" rel="noopener">Voir notre fiche Google</a></div></div></section>`;
const mqItems = ['Élagage', 'Abattage', 'Dessouchage', 'Taille de haies', 'Entretien d’espaces verts', 'Débroussaillage', 'Nettoyage de toiture', 'Nettoyage de terrasse', 'Nettoyage de pignon'];
const mqHtml = `<div class="mq"><div>${[...mqItems, ...mqItems, ...mqItems, ...mqItems].map(x => `<span>${x}</span>`).join('')}</div></div>`;
const rvc = (t, who, ini, src) => `<blockquote><span class="stars">★★★★★</span><p>${t}</p><cite><i>${ini}</i><span>${who}<br>${src}</span></cite></blockquote>`;
const revBlock = `<section class="rev"><div class="wrap"><div class="hd2"><div><span class="kick">Avis clients</span><h2>Ils nous recommandent sur Google</h2></div><div class="sc"><b>5,0</b><div><span class="st">${stars}</span><p>84 avis Google</p></div><a class="btn or" href="${FICHE}" target="_blank" rel="noopener">Voir tous les avis Google</a></div></div>
<div class="rv">${rvc('« Professionnel très sympathique et à l\'écoute. Travail soigné et rapide […] Je recommande. »', 'Florence O.', 'FO', 'Avis Google · abattage de haie, nettoyage de façade et de toiture')}${rvc('« Travail sérieux. »', 'Gilles F.', 'GF', 'Avis Google · novembre 2026')}${rvc('« Prestation réalisée 2 jours après visionnage du travail à faire. Très professionnel. Je recommande. »', 'Client PagesJaunes', 'PJ', 'Débroussaillage du toit d\'un garage')}</div></div></section>`;
const zoneList = `<div class="zl">${['blois', 'sologne', 'loire', 'cher', 'amboise', 'beauce', 'orleans'].map(k => `<div><h4>${esc(SECT[k].label)}</h4>${C.filter(c => c[2] === k).map(c => `<a href="/zones/${c[0]}/">${esc(c[1])}</a>`).join('')}</div>`).join('')}</div>`;
const mapEmb = `<div class="map"><iframe title="ABE Élagage à Blois sur Google Maps" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q=${encodeURIComponent(SITE.street + ' ' + SITE.zip + ' ' + SITE.city)}&output=embed"></iframe></div>`;
const promoBlock = `<section class="promo"><div class="wrap"><div class="pcard"><span class="pill">Une offre pour votre prochain projet !</span><div class="p1">Offre de décembre</div><div class="p2">-10%</div><div class="p3">Pour les nouveaux clients</div><div class="p4"><span>Offre valable du 1<sup>er</sup> au 31 décembre 2026</span><a class="btn or" href="tel:${SITE.telRaw}">J'en profite</a></div></div>
<div class="nums"><span class="kick">ABE Élagage en chiffres</span><div class="ng"><div><b>5,0</b><span>Note Google</span></div><div><b>84</b><span>Avis clients</span></div><div><b>60 km</b><span>Autour de Blois</span></div><div><b>${S.length}</b><span>Prestations</span></div></div></div></div></section>`;
const homeBody = `${mqHtml}${promoBlock}${revBlock}
<section class="sec"><div class="wrap ft"><div class="im">${img('abe2')}<span>Équipe de grimpeurs</span></div><div><span class="kick">L'entreprise</span><h2>Une équipe qui grimpe, une nacelle pour les accès difficiles</h2><p>${esc(SITE.canon)}</p><p>Du matériel professionnel (partenaires STIHL) et une règle simple : vous expliquer ce qui est vraiment nécessaire avant de commencer.</p><div class="a"><a class="btn or" href="/contact/">Demander un devis</a><a class="btn ln" href="/a-propos/">Découvrir l'entreprise</a></div></div></div></section>
<section class="sec iv"><div class="wrap"><span class="kick">Pourquoi nous</span><h2>Un artisan local, des arguments concrets</h2><div class="why"><div><h3>Entreprise familiale</h3><p>Plus de 20 ans d'expérience autour de Blois. Vous parlez toujours à la personne qui intervient.</p></div><div><h3>Rapide</h3><p>Intervention sous 48 h dans la plupart des cas, urgence arbre tombé : appelez-nous.</p></div><div><h3>Tous types de chantiers</h3><p>Élagage, abattage, haies, espaces verts, nettoyage de toiture, de dallage et de pignon.</p></div><div><h3>Chantier propre</h3><p>Évacuation ou broyage des déchets verts, terrain nettoyé en fin d'intervention.</p></div></div></div></section>
<section class="sec dk"><div class="wrap"><span class="kick">Notre méthode</span><h2>Quatre étapes, sans mauvaise surprise</h2><div class="proc"><div><b>01</b><h3>Contact</h3><p>Un appel ou un message avec une photo, nous vous répondons vite.</p></div><div><b>02</b><h3>Devis gratuit</h3><p>Visite si nécessaire, devis clair, prestations et prix détaillés.</p></div><div><b>03</b><h3>Intervention</h3><p>Grimpe, nacelle ou démontage : l'équipe travaille en sécurité.</p></div><div><b>04</b><h3>Chantier propre</h3><p>Évacuation ou broyage, nettoyage du terrain, vérification avec vous.</p></div></div></div></section>
<section class="sec" id="services"><div class="wrap"><span class="kick">Nos prestations</span><h2>Tout pour vos arbres et votre extérieur</h2><p class="lead">Élagage, abattage, entretien d'espaces verts et nettoyage extérieur : une entreprise de Blois, des interventions rapides, un chantier laissé propre.</p>${svcCards(S, true)}</div></section>
<section class="sec iv"><div class="wrap"><span class="kick">Avant / après</span><h2>Nos réalisations</h2><p class="lead">Glissez pour comparer. Chantiers réalisés par l'équipe.</p><div class="rl"><div>${cmp('andy3', 'andy5')}<h3>Taille d'un arbre de jardin</h3><p>Même arbre, avant et après l'intervention.</p></div><div>${cmp('p18', 'p19')}<h3>Abattage d'un conifère</h3><p>Le terrain retrouve sa place.</p></div><div>${cmp('abe3', 'abe5')}<h3>Nettoyage et peinture d'un muret</h3><p>Mousses retirées, façade remise à neuf.</p></div></div><p style="margin-top:44px"><a class="btn ln" href="/realisations/">Voir toutes les réalisations</a></p></div></section>
<section class="sec dk"><div class="wrap zn"><div><span class="kick">Zones d'intervention</span><h2>Blois et dans un rayon de 60 km</h2><p class="lead">Nous intervenons dans toutes les communes autour de Blois, en Loir-et-Cher et dans les départements voisins.</p>${zoneList}<p style="margin-top:30px"><a class="btn or" href="/zones/">Voir toutes les communes</a></p></div>${mapEmb}</div></section>
<section class="sec iv"><div class="wrap fq"><div class="l"><span class="kick">Questions fréquentes</span><h2>Vos questions, nos réponses</h2><p class="lead" style="margin-bottom:28px">Une autre question ? Appelez-nous, nous répondons volontiers.</p><a class="btn or" href="/faq/">Voir toutes les questions</a></div><div>${faqHtml(homeFaq)}</div></div></section>
<section class="sec"><div class="wrap"><span class="kick">Conseils</span><h2>Le blog de l'élagueur</h2><div class="blog">${B.slice(0, 3).map(blogCard).join('')}</div><p style="margin-top:40px"><a class="btn ln" href="/blog/">Tous les conseils</a></p></div></section>
<section class="sec" style="padding-top:0"><div class="wrap"><div class="cta-band"><h2>Un arbre à élaguer ou à abattre ? Obtenez votre devis gratuit.</h2><div class="a"><a class="btn or" href="tel:${SITE.telRaw}">Appeler le ${SITE.tel}</a><a class="btn ln" href="#devis">Devis gratuit</a></div></div></div></section>
<section id="devis"><div class="ct"><div class="l"><span class="kick">Contact</span><h2>Parlons de votre chantier</h2><p style="margin:14px 0 30px">Devis gratuit. Réponse rapide, par téléphone ou par message.</p><p><a style="font-family:'Barlow Condensed',sans-serif;font-style:italic;font-size:2.8rem;font-weight:900;text-decoration:none" href="tel:${SITE.telRaw}">${SITE.tel}</a></p><p style="margin-top:22px">${SITE.street}<br>${SITE.zip} ${SITE.city}<br><a href="mailto:${SITE.email}">${SITE.email}</a></p><p style="margin-top:22px"><a class="txtlink" href="${FICHE}" target="_blank" rel="noopener">Voir notre fiche et nos avis Google</a></p></div><div class="r">${form()}</div></div></section>`;
write('/', layout({ p: '/', title: 'Élagueur à Blois (41) : élagage, abattage, jardin | ABE', desc: "ABE Élagage, élagueur à Blois : élagage, abattage, entretien d'espaces verts et nettoyage extérieur dans un rayon de 60 km. Devis gratuit, intervention sous 48 h.", hero: homeHero, body: homeBody, schema: [faqSchema(homeFaq)] }));

// ---------- SERVICES ----------
const nearby = (c, n = 8) => C.filter(x => x[0] !== c[0] && (x[2] === c[2])).concat(C.filter(x => x[0] !== c[0] && x[2] !== c[2] && x[3] <= c[3])).slice(0, n);
S.forEach((s, i) => {
  const p = '/' + s.slug + '/', related = S.filter(x => x.slug !== s.slug).slice(0, 4);
  const localLinks = ['elagage', 'abattage-arbres', 'traitement-toiture'].includes(s.slug) ? (PAGES[s.slug] || []).map(k => C.find(c => c[0] === k)).filter(Boolean).map(c => `<a href="/${s.slug}-${c[0]}/">${esc(s.n)} à ${esc(c[1])}</a>`).join('') : '';
  const body = `<section class="sec"><div class="wrap side"><div class="prose"><div class="ans"><b>Réponse rapide.</b> ${esc(s.ans)}</div><h2>Ce que comprend le service</h2><ul>${s.what.map(w => `<li>${esc(w)}</li>`).join('')}</ul><h2>Notre méthode</h2><p>${esc(s.how)}</p>
<table class="t"><tr><th>Zone d'intervention</th><td>Blois et 60 km autour</td></tr><tr><th>Devis</th><td>Gratuit, après visite ou photos</td></tr><tr><th>Délai</th><td>Intervention sous 48 h dans la plupart des cas</td></tr><tr><th>Publics</th><td>Particuliers, copropriétés, entreprises, collectivités</td></tr></table>
${svcPair(s.slug)}
<h2>Questions fréquentes sur ${esc(s.n.toLowerCase())}</h2>${faqHtml(s.faq)}
<h2>Où intervenons-nous ?</h2><p>Depuis Blois, dans tout le Loir-et-Cher et les départements voisins :</p>${tags(C.slice(0, 24))}${localLinks ? `<div class="tags">${localLinks}</div>` : ''}
<h2>Nos autres services</h2><div class="tags">${related.map(r => `<a href="/${r.slug}/">${esc(r.n)}</a>`).join('')}</div></div><aside>${form('', s.n)}</aside></div></section>${cta()}`;
  write(p, layout({ p, title: `${s.n} à Blois et alentours | ABE Élagage`, desc: `${s.n} à Blois et dans un rayon de 60 km : ${s.short} Devis gratuit, intervention sous 48 h. Appelez ABE Élagage.`, h1: `${esc(s.n)} à Blois et dans un rayon de 60 km`, hero: heroStd(esc(s.n), `${esc(s.n)} à <em>Blois</em> et alentours`, esc(s.short), ''), body, crumbs: [{ name: s.n, u: p }], schema: [faqSchema(s.faq), { '@context': 'https://schema.org', '@type': 'Service', name: s.n, provider: { '@id': abs('/#entreprise') }, areaServed: 'Blois et 60 km autour', description: s.ans }] }));
});

// ---------- COMMUNES ----------
function faqCommune(c) {
  const [slug, name, sec, ring, dep] = c, se = SECT[sec];
  return [[`ABE Élagage intervient-elle à ${name} ?`, `Oui. Basés à Blois, nous intervenons à ${name} (${dep}), dans le ${RING[ring]}. Nous annonçons une intervention sous 48 h dans la plupart des cas, et nous répondons vite en cas d'urgence.`],
  [`Quand faut-il élaguer un arbre à ${name} ?`, `La plupart des arbres se taillent de l'automne à la fin de l'hiver. Autour de ${name}, on rencontre surtout ${se.trees}. On évite les grosses coupes pendant la nidification, de mars à juillet environ.`],
  [`Faut-il une autorisation pour abattre un arbre à ${name} ?`, `Cela dépend du plan local d'urbanisme de ${name}, d'un éventuel espace boisé classé et de la proximité d'un monument historique. Renseignez-vous auprès de la mairie avant de couper ; nous vous aidons à vérifier les points clés.`],
  [`Pouvez-vous nettoyer ma toiture ou ma terrasse à ${name} ?`, `Oui. Nous proposons à ${name} le démoussage de toiture et le nettoyage de terrasses, façades et dalles, avec une démonstration gratuite sur une petite parcelle avant devis.`]];
}
C.forEach(c => {
  const [slug, name, sec, ring, dep, mark] = c, se = SECT[sec], p = `/zones/${slug}/`, fq = faqCommune(c), nb = nearby(c, 10);
  const loc = PAGES.elagage.includes(slug) ? `<a href="/elagage-${slug}/">Élagage à ${esc(name)}</a>` : '';
  const body = `<section class="sec"><div class="wrap side"><div class="prose"><div class="ans"><b>Réponse rapide.</b> ABE Élagage, entreprise de Blois, intervient à ${esc(name)} (${esc(dep)}) pour l'élagage, l'abattage, l'entretien d'espaces verts et le nettoyage extérieur. Devis gratuit, intervention sous 48 h dans la plupart des cas.</div>
<h2>Élagueur à ${esc(name)} : ce que nous voyons ici</h2><p>${esc(name)} est ${esc(mark)}. Dans le secteur ${esc(se.label)}, nous intervenons sur ${esc(se.trees)}, souvent dans ${esc(se.acc)}.</p><p>${esc(se.stone)}</p>
<table class="t"><tr><th>Commune</th><td>${esc(name)} (${esc(dep)})</td></tr><tr><th>Secteur</th><td>${esc(se.label)}</td></tr><tr><th>Éloignement de Blois</th><td>${esc(RING[ring])}</td></tr><tr><th>Devis</th><td>Gratuit, sans engagement</td></tr><tr><th>Délai</th><td>Intervention sous 48 h dans la plupart des cas</td></tr></table>
<h2>Nos services à ${esc(name)}</h2><ul>${S.map(s => `<li><a href="/${s.slug}/">${esc(s.n)}</a> : ${esc(s.short)}</li>`).join('')}</ul>${loc ? `<p>Page dédiée : ${loc}.</p>` : ''}
<h2>Questions fréquentes à ${esc(name)}</h2>${faqHtml(fq)}<h2>Communes proches de ${esc(name)}</h2>${tags(nb)}</div><aside>${form(name)}</aside></div></section>${cta(`Un chantier à ${name} ? Devis gratuit.`)}`;
  write(p, layout({ p, title: `Élagueur à ${name} (${dep === 'Loir-et-Cher' ? '41' : dep === 'Indre-et-Loire' ? '37' : dep === 'Loiret' ? '45' : '28'}) : élagage, abattage | ABE`, desc: `Élagage, abattage, entretien d'espaces verts et nettoyage extérieur à ${name} par ABE Élagage, entreprise de Blois. Devis gratuit, intervention sous 48 h.`, h1: `Élagueur à ${esc(name)}`, hero: heroStd(esc(se.label), `Élagueur à <em>${esc(name)}</em> : élagage, abattage et espaces verts`, `ABE Élagage, de Blois, intervient à ${esc(name)} et dans les communes voisines.`, ''), body, crumbs: [{ name: 'Zones', u: '/zones/' }, { name, u: p }], schema: [faqSchema(fq)] }));
});

// ---------- SERVICE x COMMUNE ----------
Object.entries(PAGES).forEach(([ss, list]) => list.forEach(cs => {
  const s = sBy[ss], c = cBy[cs], [slug, name, sec, ring, dep] = c, se = SECT[sec], p = `/${ss}-${slug}/`;
  const ver = { elagage: 'élagueur', 'abattage-arbres': "abattage d'arbres", 'traitement-toiture': 'démoussage de toiture' }[ss];
  const fq = [[`Combien de temps pour une intervention à ${name} ?`, `Pour ${s.n.toLowerCase()} à ${name}, nous fixons un rendez-vous après votre appel et visons une intervention sous 48 h dans la plupart des cas.`], [`Le devis est-il gratuit à ${name} ?`, `Oui, le devis est gratuit. Pour un chantier important nous nous déplaçons à ${name} ; une photo peut suffire pour un premier avis.`], [`Quels arbres et quels supports rencontrez-vous à ${name} ?`, `Dans le secteur ${se.label}, nous travaillons surtout sur ${se.trees}.`]];
  const body = `<section class="sec"><div class="wrap side"><div class="prose"><div class="ans"><b>Réponse rapide.</b> ${esc(s.ans.replace('à Blois et dans un rayon de 60 km', `à ${name} et alentours`).replace('à Blois et alentours', `à ${name}`))}</div>
<h2>${esc(s.n)} à ${esc(name)} : notre approche</h2><p>${esc(s.how)}</p><p>Autour de ${esc(name)}, ${esc(se.acc)}. ${esc(ss === 'traitement-toiture' ? se.stone : 'Nous adaptons la technique à chaque arbre : ' + se.trees + '.')}</p>
<table class="t"><tr><th>Service</th><td>${esc(s.n)}</td></tr><tr><th>Commune</th><td>${esc(name)} (${esc(dep)})</td></tr><tr><th>Éloignement de Blois</th><td>${esc(RING[ring])}</td></tr><tr><th>Devis</th><td>Gratuit</td></tr></table>
<h2>Questions fréquentes</h2>${faqHtml(fq)}<h2>Aller plus loin</h2><div class="tags"><a href="/${ss}/">${esc(s.n)} : tout savoir</a><a href="/zones/${slug}/">Tous nos services à ${esc(name)}</a></div></div><aside>${form(name, s.n)}</aside></div></section>${cta(`${s.n} à ${name} : devis gratuit.`)}`;
  write(p, layout({ p, title: `${s.n} à ${name} : devis gratuit | ABE Élagage`, desc: `${s.n} à ${name} (${dep}) par ABE Élagage, entreprise de Blois. Devis gratuit, intervention sous 48 h, chantier laissé propre.`, h1: `${esc(s.n)} à ${esc(name)}`, hero: heroStd(esc(s.n), `${esc(s.n)} à <em>${esc(name)}</em>`, `Devis gratuit et intervention rapide à ${esc(name)}.`, ''), body, crumbs: [{ name: s.n, u: `/${ss}/` }, { name, u: p }], schema: [faqSchema(fq)] }));
}));

// ---------- ZONES ----------
const zbody = `<section class="sec"><div class="wrap"><p class="lead">Notre entreprise est basée à Blois. Nous intervenons dans un rayon de 60 km, en priorité autour de Blois, puis vers Vendôme, Orléans et Châteaudun selon les chantiers.</p>${['blois', 'sologne', 'loire', 'cher', 'amboise', 'beauce', 'orleans'].map(k => `<h2 id="${k}" style="margin-top:44px">${esc(SECT[k].label)}</h2>${tags(C.filter(c => c[2] === k))}`).join('')}</div></section>${cta()}`;
write('/zones/', layout({ p: '/zones/', title: 'Zones d\'intervention : élagueur autour de Blois (60 km)', desc: "Communes desservies par ABE Élagage autour de Blois : Chambord, Cheverny, Contres, Amboise, Vendôme, Orléans et plus. Devis gratuit.", h1: "Zones d'intervention autour de Blois", body: zbody, crumbs: [{ name: 'Zones', u: '/zones/' }] }));

// ---------- RÉALISATIONS ----------
write('/realisations/', layout({ p: '/realisations/', title: 'Réalisations avant / après | ABE Élagage Blois', desc: "Chantiers avant et après d'ABE Élagage : nettoyage de pignons, façades, murets, travaux extérieurs autour de Blois.", h1: 'Nos réalisations avant / après', body: `<section class="sec"><div class="wrap"><p class="lead">Quelques chantiers réalisés par ABE Élagage. Chaque photo montre le résultat réel de l'intervention.</p><div style="max-width:900px"><div class="ba" style="margin-bottom:12px">${fig('abe1')}${fig('abe2')}</div>${pair('andy3', 'andy5')}<div style="height:12px"></div>${pair('p18', 'p19')}<div style="height:12px"></div>${pair('abe3', 'abe5')}</div></div></section>${cta()}`, crumbs: [{ name: 'Réalisations', u: '/realisations/' }] }));

// ---------- À PROPOS ----------
write('/a-propos/', layout({ p: '/a-propos/', title: 'À propos d\'ABE Élagage : élagueur familial à Blois', desc: "ABE Élagage, entreprise familiale de Blois : plus de 20 ans d'expérience, élagueurs grimpeurs, nacelle, matériel STIHL. Découvrez notre équipe.", h1: 'À propos d\'ABE Élagage', body: `<section class="sec"><div class="wrap two"><div class="prose"><span class="kick">Notre histoire</span><h2>Une entreprise familiale d'élagueurs à Blois</h2><p>${esc(SITE.canon)}</p><p>Nous avons plus de 20 ans d'expérience et un savoir-faire familial transmis sur le terrain. Notre équipe grimpe aux arbres et utilise une nacelle pour les accès difficiles, afin de travailler en sécurité sans abîmer votre jardin.</p><h3>Nos engagements</h3><ul><li>Devis gratuit et clair</li><li>Interventions sous 48 h dans la plupart des cas</li><li>Démonstration gratuite avant un nettoyage extérieur</li><li>Chantier laissé propre</li><li>Matériel professionnel (partenaire STIHL)</li></ul><p><a class="btn or" href="/contact/">Demander un devis</a></p></div><div>${img('abe2')}</div></div></section>${cta()}`, crumbs: [{ name: 'À propos', u: '/a-propos/' }] }));

// ---------- FAQ ----------
const allFaq = homeFaq.concat(S.slice(0, 4).map(s => s.faq[0]));
write('/faq/', layout({ p: '/faq/', title: 'Questions fréquentes élagage et abattage | ABE Élagage', desc: "Réponses d'un élagueur de Blois : devis, délais, autorisation d'abattage, évacuation, démonstration de nettoyage.", h1: 'Questions fréquentes', body: `<section class="sec"><div class="wrap prose">${faqHtml(allFaq)}</div></section>${cta()}`, crumbs: [{ name: 'FAQ', u: '/faq/' }], schema: [faqSchema(allFaq)] }));

// ---------- CONTACT ----------
write('/contact/', layout({ p: '/contact/', title: 'Contact et devis gratuit | ABE Élagage Blois', desc: `Contactez ABE Élagage à Blois : ${SITE.tel}, ${SITE.email}. Devis gratuit pour élagage, abattage, espaces verts et nettoyage.`, h1: 'Contact et devis gratuit', body: `<section class="sec"><div class="wrap side"><div class="prose"><h2>Parlons de votre chantier</h2><p>Appelez-nous, écrivez-nous ou envoyez une photo : nous vous répondons vite.</p><table class="t"><tr><th>Téléphone</th><td><a href="tel:${SITE.telRaw}">${SITE.tel}</a></td></tr><tr><th>E-mail</th><td><a href="mailto:${SITE.email}">${SITE.email}</a></td></tr><tr><th>Adresse</th><td>${SITE.street}, ${SITE.zip} ${SITE.city}</td></tr><tr><th>Zone</th><td>Blois et 60 km autour</td></tr><tr><th>Avis Google</th><td><a href="${FICHE}" target="_blank" rel="noopener">5,0 sur 84 avis : voir la fiche</a></td></tr></table><iframe title="Carte ABE Élagage Blois" src="https://www.google.com/maps?q=${SITE.lat},${SITE.lng}&hl=fr&z=12&output=embed" width="100%" height="340" style="border:0;border-radius:16px" loading="lazy"></iframe></div><aside>${form()}</aside></div></section>`, crumbs: [{ name: 'Contact', u: '/contact/' }] }));

// ---------- BLOG ----------
write('/blog/', layout({ p: '/blog/', title: "Blog élagage : conseils d'un élagueur de Blois | ABE", desc: "Quand élaguer, abattre, tailler, démousser : les conseils d'ABE Élagage, élagueur à Blois.", h1: "Conseils d'élagueur", body: `<section class="sec"><div class="wrap"><p class="lead">Élagage, abattage, haies, fruitiers, nettoyage : des réponses claires pour entretenir vos arbres et votre extérieur.</p><div class="blog">${B.map(blogCard).join('')}</div></div></section>${cta()}`, crumbs: [{ name: 'Blog', u: '/blog/' }] }));
B.forEach(b => {
  const p = `/blog/${b.slug}/`, rel = b.links.map(l => sBy[l]);
  const body = `<section class="sec"><div class="wrap side"><article class="prose"><div class="ans"><b>Réponse rapide.</b> ${esc(b.ans)}</div>${b.body.map(([h, t]) => `<h2>${esc(h)}</h2><p>${esc(t)}</p>`).join('')}<h2>Questions fréquentes</h2>${faqHtml(b.faq)}<h2>Nos services liés</h2><div class="tags">${rel.map(r => `<a href="/${r.slug}/">${esc(r.n)}</a>`).join('')}<a href="/zones/">Zones d'intervention</a></div><p style="margin-top:26px">Un doute sur un arbre ? <a href="/contact/"><b>Demandez un avis gratuit à ABE Élagage</b></a> ou appelez le <a href="tel:${SITE.telRaw}">${SITE.tel}</a>.</p><p style="color:var(--mut);font-size:.9rem;margin-top:18px">Article rédigé par l'équipe d'ABE Élagage, Blois. Informations générales : en cas de doute sur un point réglementaire, rapprochez-vous de votre mairie.</p></article><aside>${form()}</aside></div></section>${cta()}`;
  write(p, layout({ p, title: b.t, desc: b.d, h1: esc(b.t), body, og: 'article', crumbs: [{ name: 'Blog', u: '/blog/' }, { name: b.t, u: p }], schema: [faqSchema(b.faq), { '@context': 'https://schema.org', '@type': 'Article', headline: b.t, description: b.d, inLanguage: 'fr', author: { '@type': 'Organization', name: SITE.name }, publisher: { '@id': abs('/#entreprise') }, mainEntityOfPage: abs(p), datePublished: '2026-12-01', dateModified: '2026-12-01' }] }));
});

// ---------- MENTIONS, PLAN ----------
write('/mentions-legales/', layout({ p: '/mentions-legales/', title: 'Mentions légales | ABE Élagage', desc: "Mentions légales du site abeelagage.fr.", h1: 'Mentions légales', body: `<section class="sec"><div class="wrap prose"><h2>Éditeur</h2><p>ABE Élagage, ${SITE.street}, ${SITE.zip} ${SITE.city}. Téléphone : ${SITE.tel}. E-mail : ${SITE.email}. SIRET : [À COMPLÉTER]. Responsable de la publication : [À COMPLÉTER].</p><h2>Hébergement</h2><p>[À COMPLÉTER]</p><h2>Données personnelles</h2><p>Les informations saisies dans les formulaires servent uniquement à répondre à votre demande de devis.</p></div></section>`, crumbs: [{ name: 'Mentions légales', u: '/mentions-legales/' }] }));
write('/plan-du-site/', layout({ p: '/plan-du-site/', title: 'Plan du site | ABE Élagage Blois', desc: "Toutes les pages du site ABE Élagage.", h1: 'Plan du site', body: `<section class="sec"><div class="wrap prose"><h2>Services</h2><ul>${S.map(s => `<li><a href="/${s.slug}/">${esc(s.n)}</a></li>`).join('')}</ul><h2>Zones</h2>${tags(C)}<h2>Blog</h2><ul>${B.map(b => `<li><a href="/blog/${b.slug}/">${esc(b.t)}</a></li>`).join('')}</ul></div></section>`, crumbs: [{ name: 'Plan du site', u: '/plan-du-site/' }] }));

// ---------- FICHIERS TECHNIQUES ----------
const skip = ['/mentions-legales/', '/plan-du-site/'];
fs.writeFileSync(path.join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${[...new Set(urls)].map(u => `<url><loc>${abs(u)}</loc><lastmod>2026-12-01</lastmod></url>`).join('')}</urlset>`);
fs.writeFileSync(path.join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\n\nUser-agent: GPTBot\nAllow: /\nUser-agent: OAI-SearchBot\nAllow: /\nUser-agent: ClaudeBot\nAllow: /\nUser-agent: PerplexityBot\nAllow: /\n\nSitemap: ${abs('/sitemap.xml')}\n`);
fs.writeFileSync(path.join(OUT, 'llms.txt'), `# ABE Élagage\n> ${SITE.canon}\n\nTéléphone : ${SITE.tel}\nAdresse : ${SITE.street}, ${SITE.zip} ${SITE.city}\n\n## Services\n${S.map(s => `- [${s.n}](${abs('/' + s.slug + '/')}): ${s.short}`).join('\n')}\n\n## Zones\n${abs('/zones/')}\n\n## Blog\n${B.map(b => `- [${b.t}](${abs('/blog/' + b.slug + '/')})`).join('\n')}\n`);
fs.writeFileSync(path.join(OUT, '_redirects'), `/copie-de-abattage-d-arbres-blois /zones/chambord/ 301\n/a-propos /a-propos/ 301\n`);
fs.writeFileSync(path.join(OUT, '404.html'), layout({ p: '/404', title: 'Page introuvable | ABE Élagage', desc: 'Page introuvable.', h1: 'Page introuvable', body: `<section class="sec"><div class="wrap"><p class="lead">Cette page n'existe pas. <a href="/">Retour à l'accueil</a> ou appelez le <a href="tel:${SITE.telRaw}">${SITE.tel}</a>.</p></div></section>` }));
fs.copyFileSync(path.join(__dirname, 'style.css'), path.join(OUT, 'style.css'));
console.log('pages:', urls.length);
