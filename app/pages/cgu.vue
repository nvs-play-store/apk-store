<script setup lang="ts">
const siteUrl = 'https://apk-store.nicolas-choquet.fr'
const seoTitle = 'Conditions Générales d’Utilisation — APK Store'
const seoDescription = 'Conditions Générales d’Utilisation de la plateforme APK Store.'
useSeoMeta({
  title: seoTitle,
  description: seoDescription,
  ogTitle: seoTitle,
  ogDescription: seoDescription,
  ogType: 'website',
  ogUrl: siteUrl + '/cgu',
  ogSiteName: 'APK Store',
  ogLocale: 'fr_FR',
  ogImage: siteUrl + '/pwa-512x512.png',
  ogImageAlt: 'Logo APK Store',
  twitterCard: 'summary_large_image',
  twitterTitle: seoTitle,
  twitterDescription: seoDescription,
  twitterImage: siteUrl + '/pwa-512x512.png',
})
useHead({
  link: [{ rel: 'canonical', href: siteUrl + '/cgu' }],
  meta: [{ name: 'theme-color', content: '#0f172a' }],
})

const { isAuthenticated } = useAuth()
</script>

<template>
  <NuxtLayout>
      <div :class="$style.container">
      <div :class="$style.card">
      <h1 :class="$style.title">Conditions Générales d’Utilisation (CGU)</h1>
      <p :class="$style.updateDate">Dernière mise à jour : 19 Janvier 2026</p>
      <section :class="$style.section">
      <h2 :class="$style.sectionTitle">1. Objet</h2>
      <p> Les présentes Conditions Générales d’Utilisation (ci-après les « CGU ») ont pour objet de définir les modalités et conditions d’accès et d’utilisation de la plateforme <strong>APK Store</strong> (ci-après la « Plateforme »). </p>
      <p> La Plateforme a pour vocation de permettre la <strong>distribution, le téléchargement et le test d’applications en cours de développement, en version alpha, bêta ou expérimentale</strong>. </p>
      </section>
      <section :class="$style.section">
      <h2 :class="$style.sectionTitle">2. Acceptation des CGU</h2>
      <p> L’accès à la Plateforme et son utilisation impliquent l’acceptation pleine et entière des présentes CGU. En cas de désaccord avec tout ou partie des CGU, l’utilisateur est invité à ne pas utiliser la Plateforme. </p>
      </section>
      <section :class="$style.section">
      <h2 :class="$style.sectionTitle">3. Définitions</h2>
      <ul>
      <li>
      <strong>Utilisateur</strong> : toute personne accédant à la Plateforme.</li>
      <li>
      <strong>Développeur</strong> : tout utilisateur publiant une application sur la Plateforme.</li>
      <li>
      <strong>Application</strong> : logiciel mis à disposition sur la Plateforme, à des fins de test.</li>
      <li>
      <strong>Contenu</strong> : ensemble des éléments publiés sur la Plateforme (applications, descriptions, médias, commentaires, etc.).</li>
      </ul>
      </section>
      <section :class="$style.section">
      <h2 :class="$style.sectionTitle">4. Accès à la Plateforme</h2>
      <p> L’accès à la Plateforme peut nécessiter la création d’un compte utilisateur. L’utilisateur s’engage à fournir des informations exactes et à les maintenir à jour. </p>
      <p>La Plateforme peut être :</p>
      <ul>
      <li>indisponible temporairement ou définitivement,</li>
      <li>modifiée à tout moment,</li>
      <li>réservée à certains utilisateurs (accès restreint, bêta privée, etc.).</li>
      </ul>
      <p>Aucune garantie de disponibilité n’est fournie.</p>
      </section>
      <section :class="$style.section">
      <h2 :class="$style.sectionTitle">5. Nature expérimentale des applications</h2>
      <p> Les applications proposées sur la Plateforme sont <strong>par nature instables, incomplètes et susceptibles de contenir des erreurs</strong>, notamment : </p>
      <ul>
      <li>bugs critiques,</li>
      <li>pertes de données,</li>
      <li>failles de sécurité,</li>
      <li>comportements imprévus.</li>
      </ul>
      <p>L’utilisateur reconnaît utiliser ces applications <strong>à ses propres risques</strong>.</p>
      </section>
      <section :class="$style.section">
      <h2 :class="$style.sectionTitle">6. Absence de garantie</h2>
      <p> La Plateforme et les applications sont fournies <strong>« en l’état » et « selon disponibilité »</strong>, sans aucune garantie, expresse ou implicite, notamment : </p>
      <ul>
      <li>garantie de performance,</li>
      <li>garantie de compatibilité,</li>
      <li>garantie de sécurité,</li>
      <li>garantie d’adéquation à un usage particulier.</li>
      </ul>
      </section>
      <section :class="$style.section">
      <h2 :class="$style.sectionTitle">7. Responsabilité</h2>
      <p>La responsabilité de l’éditeur de la Plateforme ne saurait être engagée en cas de :</p>
      <ul>
      <li>perte de données,</li>
      <li>dysfonctionnement matériel ou logiciel,</li>
      <li>atteinte à la sécurité des systèmes,</li>
      <li>dommages directs ou indirects résultant de l’utilisation des applications.</li>
      </ul>
      <p>L’utilisateur est seul responsable de la protection de ses données et de ses équipements.</p>
      </section>
      <section :class="$style.section">
      <h2 :class="$style.sectionTitle">8. Rôle des développeurs</h2>
      <p> Chaque développeur est <strong>seul responsable</strong> des applications qu’il publie, notamment concernant : </p>
      <ul>
      <li>leur contenu,</li>
      <li>leur conformité légale,</li>
      <li>les données collectées,</li>
      <li>les éventuels dommages causés.</li>
      </ul>
      <p>La Plateforme agit uniquement en tant qu’<strong>hébergeur technique</strong>.</p>
      </section>
      <section :class="$style.section">
      <h2 :class="$style.sectionTitle">9. Données personnelles</h2>
      <p> La Plateforme peut collecter des données personnelles nécessaires à son fonctionnement. Le traitement de ces données est décrit dans la <strong>Politique de confidentialité</strong>. </p>
      <p> Les applications publiées peuvent également collecter des données, sous la seule responsabilité des développeurs. </p>
      </section>
      <section :class="$style.section">
      <h2 :class="$style.sectionTitle">10. Sécurité et permissions</h2>
      <p>Certaines applications peuvent demander des autorisations étendues (accès fichiers, réseau, capteurs, etc.).</p>
      <p>L’utilisateur est invité à :</p>
      <ul>
      <li>vérifier les permissions demandées,</li>
      <li>ne pas installer une application s’il n’en comprend pas les implications.</li>
      </ul>
      </section>
      <section :class="$style.section">
      <h2 :class="$style.sectionTitle">11. Propriété intellectuelle</h2>
      <p>La Plateforme, son interface et ses éléments graphiques sont protégés par le droit de la propriété intellectuelle.</p>
      <p>Les droits sur les applications restent la propriété exclusive de leurs développeurs respectifs.</p>
      <p>Toute reproduction ou exploitation non autorisée est interdite.</p>
      </section>
      <section :class="$style.section">
      <h2 :class="$style.sectionTitle">12. Suspension et suppression de compte</h2>
      <p>L’éditeur se réserve le droit de :</p>
      <ul>
      <li>suspendre ou supprimer un compte,</li>
      <li>retirer une application,</li>
      <li>restreindre l’accès à la Plateforme,</li>
      </ul>
      <p>sans préavis, notamment en cas de :</p>
      <ul>
      <li>violation des CGU,</li>
      <li>comportement abusif,</li>
      <li>risque juridique ou technique.</li>
      </ul>
      </section>
      <section :class="$style.section">
      <h2 :class="$style.sectionTitle">13. Évolution des CGU</h2>
      <p> Les présentes CGU peuvent être modifiées à tout moment. La version applicable est celle publiée sur la Plateforme à la date d’utilisation. </p>
      </section>
      <section :class="$style.section">
      <h2 :class="$style.sectionTitle">14. Droit applicable</h2>
      <p> Les présentes CGU sont soumises au <strong>droit français</strong>. Tout litige relève de la compétence des tribunaux français, sauf disposition légale contraire. </p>
      </section>
      <section :class="$style.section">
      <h2 :class="$style.sectionTitle">15. Contact</h2>
      <p>Pour toute question relative aux présentes CGU :</p>
      <ul>
      <li>Email : contact@nicolas-choquet.fr</li>
      <li>Site : <a href="https://apk-store.nicolas-choquet.fr">https://apk-store.nicolas-choquet.fr</a>
      </li>
      </ul>
      </section>
      </div>
      <footer :class="$style.footer">
      <div :class="$style.footerInner">
      <div :class="$style.footerBrand">
      <div :class="$style.footerLogo">APK Store</div>
      <div :class="$style.footerText">Distribution d’APKs de développement, multi-org, versionnée et traçable.</div>
      </div>
      <div :class="$style.footerCols">
      <div :class="$style.footerCol">
      <div :class="$style.footerTitle">Produit</div>
        <NuxtLink :class="$style.footerLink" to="/apps">
          Catalogue
        </NuxtLink>
        <NuxtLink :class="$style.footerLink" to="/docs">
          Docs
        </NuxtLink>
      </div>
      <div v-if="!isAuthenticated" :class="$style.footerCol">
        <div :class="$style.footerTitle">
          Compte
        </div>
        <NuxtLink :class="$style.footerLink" to="/signup">
          Créer un compte
        </NuxtLink>
        <NuxtLink :class="$style.footerLink" to="/login">
          Se connecter
        </NuxtLink>
      </div>
      <div :class="$style.footerCol">
        <div :class="$style.footerTitle">
          Légal
        </div>
        <NuxtLink :class="$style.footerLink" to="/cgu">
          CGU
        </NuxtLink>
        <NuxtLink :class="$style.footerLink" to="/contact">
          Contact
        </NuxtLink>
      </div>
    </div>
    </div>
  </footer>
    </div>
  </NuxtLayout>
</template>

<style module>
.container {
  margin:0 auto;
  max-width:1000px;
  padding:40px 20px 0;
}
.card {
  background:var(--card-bg);
  border:1px solid var(--border-color);
  border-radius:16px;
  box-shadow:0 4px 20px #0000000d;
  color:var(--text-color);
  margin-bottom:60px;
  padding:40px;
}
.title {
  font-size:2rem;
  font-weight:850;
  letter-spacing:-.5px;
  margin-bottom:8px;
}
.updateDate {
  color:var(--text-muted);
  font-size:.9rem;
  margin-bottom:32px;
}
.section {
  margin-bottom:32px;
}
.sectionTitle {
  color:var(--primary-color);
  font-size:1.25rem;
  font-weight:750;
  margin-bottom:16px;
}
.section p {
  color:var(--text-color);
  line-height:1.6;
  margin-bottom:12px;
}
.section ul {
  margin-bottom:16px;
  padding-left:20px;
}
.section li {
  color:var(--text-color);
  line-height:1.6;
  margin-bottom:8px;
}
.section strong {
  font-weight:700;
}
.footer {
  border-top:1px solid var(--border-color);
  margin-top:60px;
  padding:60px 0;
}
.footerInner {
  display:flex;
  gap:40px;
  justify-content:space-between;
  margin:0 auto;
  max-width:1100px;
  padding:0 24px;
}
@media(max-width:768px) {
  .footerInner {
    flex-direction:column;
  }
}
.footerBrand {
  max-width:300px;
}
.footerLogo {
  font-size:20px;
  font-weight:850;
  margin-bottom:12px;
}
.footerText {
  color:var(--text-muted);
  font-size:14px;
  line-height:1.5;
}
.footerCols {
  display:flex;
  gap:60px;
}
@media(max-width:640px) {
  .footerCols {
    flex-wrap:wrap;
    gap:30px;
  }
}
.footerTitle {
  color:var(--text-color);
  font-size:13px;
  font-weight:750;
  letter-spacing:.5px;
  margin-bottom:16px;
  text-transform:uppercase;
}
.footerLink {
  color:var(--text-muted);
  display:block;
  font-size:14px;
  margin-bottom:10px;
  text-decoration:none;
  transition:color .2s;
}
.footerLink:hover {
  color:var(--primary-color);
}
@media(max-width:640px) {
  .card {
    padding:24px;
  }
  .title {
    font-size:1.5rem;
  }
}
</style>
